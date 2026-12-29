import * as T from 'three'
import {treeStrikes} from '../shared/woods.js'
import {canopyBuffer,trimTree} from './canopy.js'

// The mouth an axe opens in a standing trunk: flat below, slanting above, on the
// side it is worked from and at the height where the tree will go over. The bark
// is really taken away there, and what is seen inside is wood.
export const kerf=.74
const above=1.1,below=.24
// Rings of the close trunk between which the mouth lies, twelve sides each.
const first=2*72,last=4*72

function reader(g){
 const list=Object.entries(g.attributes).filter(([k])=>k!=='branchRoom')
 return {list,at:i=>list.map(([,a])=>{const v=[];for(let c=0;c<a.itemSize;c++)v.push(a.array[i*a.itemSize+c]);return v})}
}
const blend=(a,b,t)=>a.map((v,i)=>v.map((x,c)=>x+(b[i][c]-x)*t))
// Keeps the part of a polygon where f is not below nought.
function clip(poly,f){
 const out=[]
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],p=f(a),q=f(b)
  if(p>=0)out.push(a)
  if(p>=0!==q>=0)out.push(blend(a,b,p/(p-q)))
 }
 return out.length>2?out:[]
}
// wood: a close trunk. angle: which way the mouth faces, in the tree's own frame.
// gone: how far through it is, from nought to one.
export function carve(wood,angle,gone){
 const {list,at}=reader(wood),P=list.findIndex(([k])=>k==='position'),index=wood.index.array
 const dx=Math.sin(angle),dz=Math.cos(angle),centre=new T.Vector3(),ring=[]
 for(let i=last-72;i<last;i++){const v=at(index[i])[P];if(Math.abs(v[1]-kerf)<.004)ring.push(v)}
 for(const v of ring){centre.x+=v[0]/ring.length;centre.z+=v[2]/ring.length}
 const r=ring.reduce((s,v)=>s+Math.hypot(v[0]-centre.x,v[2]-centre.z),0)/ring.length,k=r*(1-1.3*gone)
 const out=v=>(v[P][0]-centre.x)*dx+(v[P][2]-centre.z)*dz-k
 const roof=v=>v[P][1]-kerf-above*out(v),floor=v=>kerf-v[P][1]-below*out(v)
 const kept=[],faces=[[],[]]
 for(let i=first;i<last;i+=3){
  const tri=[at(index[i]),at(index[i+1]),at(index[i+2])]
  const inside=clip(tri,v=>-roof(v)),mouth=clip(inside,v=>-floor(v))
  if(!mouth.length){kept.push(tri);continue}
  for(const p of [clip(tri,roof),clip(inside,floor)])for(let j=2;j<p.length;j++)kept.push([p[0],p[j-1],p[j]])
  for(let j=0;j<mouth.length;j++){
   const a=mouth[j],b=mouth[(j+1)%mouth.length]
   for(const [n,f] of [roof,floor].entries())if(Math.abs(f(a))<1e-5&&Math.abs(f(b))<1e-5)faces[n].push([a[P],b[P]])
  }
 }
 // The trunk without the mouth: everything else by its old numbers, and new bark round the rim.
 const trunk=new T.BufferGeometry(),old=wood.attributes.position.count
 for(const [i,[key,a]] of list.entries()){
  const data=new a.array.constructor(a.array.length+kept.length*3*a.itemSize);data.set(a.array)
  let n=a.array.length
  for(const t of kept)for(const v of t)for(const x of v[i])data[n++]=x
  trunk.setAttribute(key,new T.BufferAttribute(data,a.itemSize,a.normalized))
 }
 trunk.setIndex([...index.subarray(0,first),...index.subarray(last),...Array.from({length:kept.length*3},(_,i)=>old+i)])
 // What the axe has laid bare.
 const pos=[],nor=[],uv=[],col=[],heart=[centre.x+dx*k,kerf,centre.z+dz*k]
 for(const [n,edges] of faces.entries()){
  const slope=n?below:above,l=Math.hypot(slope,1),normal=[dx*slope/l,(n?1:-1)/l,dz*slope/l]
  for(const [a,b] of edges){
   const ux=a[0]-heart[0],uy=a[1]-heart[1],uz=a[2]-heart[2],vx=b[0]-heart[0],vy=b[1]-heart[1],vz=b[2]-heart[2]
   const way=(uy*vz-uz*vy)*normal[0]+(uz*vx-ux*vz)*normal[1]+(ux*vy-uy*vx)*normal[2]
   for(const p of way>0?[heart,a,b]:[heart,b,a]){
    pos.push(...p);nor.push(...normal)
    uv.push(.5+(p[0]-centre.x)/(2.1*r),.5+(p[2]-centre.z)/(2.1*r))
    const c=(p===heart?.5:1)*(n?1.12:.86);col.push(c*1.04,c,c*.93)
   }
  }
 }
 const bare=new T.BufferGeometry()
 for(const [key,data,size] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['color',col,3]])bare.setAttribute(key,new T.Float32BufferAttribute(data,size))
 return {trunk,bare}
}

export function axeCuts(root,sections,rings,shade){
 const stuff=new T.MeshLambertMaterial({map:rings,vertexColors:true,side:T.DoubleSide}),open=new Map(),tone=new T.Color(),turn=new T.Vector3(),back=new T.Matrix4()
 const drop=(id,o)=>{root.remove(o.trunk,o.bare);o.trunk.geometry.dispose();o.bare.geometry.dispose();o.trunk.dispose();open.delete(id)}
 return {
  begin(){for(const o of open.values())o.seen=false},
  // Stands in for the trunk of a tree somebody is cutting.
  show(n,hits){
   let o=open.get(n.id)
   if(o&&o.hits!==hits){drop(n.id,o);o=null}
   if(!o){
    const {wood,material}=sections[n.form]
    turn.set(Math.sin(n.cut),0,Math.cos(n.cut)).transformDirection(back.copy(n.pose).invert())
    const g=carve(wood,Math.atan2(turn.x,turn.z),Math.min(.86,hits/treeStrikes(n)))
    o={hits,room:canopyBuffer(g.trunk,1),trunk:new T.InstancedMesh(g.trunk,material,1),bare:new T.Mesh(g.bare,stuff)}
    o.trunk.setMatrixAt(0,n.pose);o.trunk.setColorAt(0,tone.setScalar(n.tone))
    for(const m of [o.trunk,o.bare]){m.name='Trunk being cut';m.frustumCulled=false;m.matrixAutoUpdate=false;m.receiveShadow=shade;root.add(m)}
    o.bare.matrix.copy(n.pose);o.bare.matrixWorldNeedsUpdate=true
    open.set(n.id,o)
   }
   trimTree(o.room,0,n.prune)
   o.seen=true
  },
  end(){for(const [id,o] of open)if(!o.seen)drop(id,o)},
 }
}
