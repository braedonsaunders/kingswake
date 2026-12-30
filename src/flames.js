import * as T from 'three/webgpu'
import {plate} from './foliage.js'
import {fire} from './webgpu/lightFire.js'
export {lampSight} from './webgpu/lightFire.js'

// Every fire in the game. Flames, wicks, sparks, woodsmoke and the glow in the
// air around them share one material and are drawn as one batch per place. The
// colour is premultiplied, so a flame can add light while smoke hides what is
// behind it. The shader animates everything from the shared clock.
const kinds={cresset:-1,flame:0,wick:1,spark:2,smoke:3,halo:4}
let material
const substance=()=>material??=fire(plate('flame'))

const quad=new T.PlaneGeometry(1,1)
// Each entry is [kind,x,y,z,width,height]. For sparks those are the spread and
// the climb, for smoke the size of the flue and how much fire lights it.
export function burning(list){
 const site=[],habit=[],box=new T.Box3(),p=new T.Vector3()
 const add=(kind,x,y,z,w,h,u,seed)=>{site.push(x,y,z,w);habit.push(kinds[kind],seed,u,h)}
 for(const [kind,x,y,z,w,h=0] of list){
  const seed=Math.abs(Math.sin(x*12.9+y*3.7+z*78.2)*437.5)%1
  const n=kind==='spark'?9:kind==='smoke'?(w>1?9:24):1
  for(let i=0;i<n;i++){
   // Overlap the narrow foot of each plume more closely than the wide top.
   const u=i/n
   add(kind,x,y,z,w,h,kind==='smoke'?u*(.32+.68*u):u,kind==='spark'?(seed+i*.137)%1:seed)
  }
  const r=kind==='smoke'?9+5*w:kind==='halo'?w*.5:Math.max(w,h)
  box.expandByPoint(p.set(x-r,y-(kind==='halo'?r:.1),z-r)).expandByPoint(p.set(x+r,y+(kind==='smoke'?9+4*w:r*1.4),z+r))
 }
 const g=new T.InstancedBufferGeometry()
 g.index=quad.index;g.attributes={...quad.attributes}
 g.setAttribute('site',new T.InstancedBufferAttribute(new Float32Array(site),4))
 g.setAttribute('habit',new T.InstancedBufferAttribute(new Float32Array(habit),4))
 g.instanceCount=site.length/4
 g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere())
 const m=new T.Mesh(g,substance())
 m.name='Fire';m.renderOrder=5;m.userData.burning=true
 if(list.some(q=>q[0]==='halo'))register(m)
 return m
}
// Merge static burning() meshes into one cell-local batch with per-bay spans.
export function mergeFires(list,ox=0,oz=0){
 let total=0
 for(const {m} of list)total+=m.geometry.instanceCount
 if(!total)return null
 const site=new Float32Array(total*4),habit=new Float32Array(total*4)
 const box=new T.Box3(),p=new T.Vector3(),spans=new Map()
 let n=0,hasHalo=false
 for(const {m,id} of list){
  const s=m.geometry.attributes.site.array,h=m.geometry.attributes.habit.array
  const count=m.geometry.instanceCount,e=m.matrixWorld.elements,start=n
  for(let i=0;i<count;i++,n++){
   const k=i*4,o=n*4,x=s[k],y=s[k+1],z=s[k+2],w=s[k+3]
   const wx=e[0]*x+e[4]*y+e[8]*z+e[12]-ox,wy=e[1]*x+e[5]*y+e[9]*z+e[13],wz=e[2]*x+e[6]*y+e[10]*z+e[14]-oz
   site[o]=wx;site[o+1]=wy;site[o+2]=wz;site[o+3]=w
   habit[o]=h[k];habit[o+1]=h[k+1];habit[o+2]=h[k+2];habit[o+3]=h[k+3]
   const kind=h[k],hh=h[k+3]
   if(kind===4)hasHalo=true
   const r=kind===3?9+5*w:kind===4?w*.5:Math.max(w,hh)
   box.expandByPoint(p.set(wx-r,wy-(kind===4?r:.1),wz-r)).expandByPoint(p.set(wx+r,wy+(kind===3?9+4*w:r*1.4),wz+r))
  }
  const prev=spans.get(id)
  if(prev)prev.push([start,count]);else spans.set(id,[[start,count]])
 }
 const g=new T.InstancedBufferGeometry()
 g.index=quad.index;g.attributes={...quad.attributes}
 g.setAttribute('site',new T.InstancedBufferAttribute(site,4))
 g.setAttribute('habit',new T.InstancedBufferAttribute(habit,4))
 g.instanceCount=total
 g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere())
 const m=new T.Mesh(g,substance())
 m.name='Fire';m.renderOrder=5;m.userData.burning=true
 if(hasHalo)register(m)
 return {mesh:m,site:site.slice(),habit:habit.slice(),spans}
}
// Whatever is alight anywhere, for the light it throws.
const lit=[]
export let fireRevision=0
function register(m){lit.push(new WeakRef(m));fireRevision++}
export function* fires(){for(let i=lit.length-1;i>=0;i--){const m=lit[i].deref();if(m&&m.geometry.attributes.site)yield m;else lit.splice(i,1)}}

// A wood fire: tongues rooted in a round bed of width w, reaching height h.
export function blaze(x,y,z,w,h,{n=5,depth=1,sparks=true,smoke=0,halo=0,street=false}={}) {
 const list=[]
 for(let i=0;i<n;i++){
  const a=i*2.4,r=i?w*.36*Math.sqrt(i/n):0,tall=h*(i?.55+.35*Math.abs(Math.sin(i*5.1)):1)
  list.push([street?'cresset':'flame',x+r*Math.cos(a),y,z+r*Math.sin(a)*depth,Math.max(w*.42,tall*.55),tall])
 }
 if(sparks)list.push(['spark',x,y+h*.35,z,w*.4,h*2.1])
 if(smoke)list.push(['smoke',x,y+h*.8,z,smoke,1])
 if(halo)list.push(['halo',x,y+h*.4,z,halo])
 return list
}

// The same fire, for something big enough to be seen from the far shore. It
// can be turned down, and it has its own copy of the shader for that.
const great={}
export function inferno(list,key='fire'){
 great[key]??=fire(plate('flame'),true)
 const m=burning(list)
 m.material=great[key];m.name='Great fire';m.userData.burning=false
 return m
}
