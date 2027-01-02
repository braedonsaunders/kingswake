import * as T from 'three/webgpu'
import {skin} from './surfaces.js'
import {mix,vec3,attribute,cameraPosition,vec4,smoothstep,varyingProperty,texture,positionPrevious} from 'three/tsl'
import {matrix} from './webgpu/land.js'
import {read} from './webgpu/water.js'
import {iceState,plate,plateSize,plateFreeze,hash,iceHeight,frostRadius} from '../shared/ice.js'
// Where a ship has been through, the edges have ridden up on one another: slabs
// as long as a man, tipped on end or lying across each other, with snow on their
// backs and green ice in their broken sides. They lie on the plates that hold,
// along the plates that do not, so whoever stands before them knows where the
// ice ends. All of it belongs to its place in the world.
const {sin,cos,PI,floor,hypot,min,max}=Math
const across=8,span=across*plateSize,kinds=3,most=1500
const chance=(i,j,k)=>(hash(i+k*131,j-k*977)>>>8)/16777216
// A broken slab: an uneven outline, thick as the ice of midwinter, with a worn
// heap of snow on its back.
// Split across the grain. Separate vertices at the lip keep the
// snow flat and the cut face in shadow even under a low moon.
function cleaved(){
 const p=[],c=[]
 const edge=[[-.5,-.41],[-.08,-.51],[.49,-.32],[.46,.24],[.18,.49],[-.5,.35]]
 const face=(a,b,d,colour)=>{
  for(const v of [a,b,d]){p.push(...v);c.push(...colour)}
 }
 for(let i=0;i<edge.length;i++){
  const at=(j,y,r=1)=>[edge[j][0]*r,y,edge[j][1]*r],j=(i+1)%edge.length
  const a=at(i,.3),b=at(j,.3),u=at(i,-.61),v=at(j,-.61)
  const top=at(i,.42,.96),next=at(j,.42,.96)
  face([0,.47,0],next,top,[.77,.85,.91])
  face(top,next,a,[.52,.65,.74]);face(a,next,b,[.51,.64,.71])
  face(a,b,u,[.13,.29,.34]);face(u,b,v,[.08,.21,.26])
  face([0,-.61,0],u,v,[.08,.18,.21])
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.computeVertexNormals()
 return g
}
function slab(kind){
 if(!kind)return cleaved()
 const n=11,p=[],c=[],index=[],snow=new T.Color(.84,.87,.915),ice=new T.Color(.27,.42,.46),deep=new T.Color(.13,.235,.275),tone=new T.Color()
 const roll=(i,k)=>chance(i+kind*31,k*17+5,3),corners=4+kind
 // Straight broken sides between a few corners, and those bitten into.
 const out=Array.from({length:n},(_,i)=>{const a=i/n*2*PI,side=2*PI/corners,turn=a+kind,off=turn-side*Math.round(turn/side),r=.42/max(.62,cos(off))*(.86+.24*roll(i,1));return [r*1.2*sin(a),r*.86*cos(a)]})
 const add=(x,y,z,o,k=1)=>{p.push(x,y,z);tone.copy(o).multiplyScalar(k);c.push(tone.r,tone.g,tone.b);return p.length/3-1}
 const ring=(y,k,o,rough,t)=>out.map(([x,z],i)=>add(x*(k+rough*(roll(i,t)-.5)),y+rough*(roll(i,t+1)-.5),z*(k+rough*(roll(i,t+2)-.5)),o,.84+.32*roll(i,t+3)))
 const fan=(r,y,o,up)=>{const m=add(.05,y,-.03,o);r.forEach((a,i)=>{const b=r[(i+1)%n];index.push(m,...up?[a,b]:[b,a])})}
 const wall=(a,b)=>a.forEach((_,i)=>{const j=(i+1)%n;index.push(a[i],b[i],b[j],a[i],b[j],a[j])})
 const crown=ring(.86,.5,snow,.1,2),brow=ring(.6,.88,snow,.09,6),lip=ring(.3,1,ice,.05,10),foot=ring(-.5,.93,deep,.1,14)
 fan(crown,.95,snow,true);wall(crown,brow);wall(brow,lip);wall(lip,foot);fan(foot,-.5,deep,false)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(index)
 // The snow is a soft heap, and what is broken has edges.
 g.computeVertexNormals();const soft=g.toNonIndexed(),flat=soft.clone();flat.computeVertexNormals()
 const a=soft.attributes.normal,b=flat.attributes.normal,y=soft.attributes.position
 for(let i=0;i<a.count;i+=3)if(Math.min(y.getY(i),y.getY(i+1),y.getY(i+2))<.45)for(let k=i;k<i+3;k++)a.setXYZ(k,b.getX(k),b.getY(k),b.getZ(k))
 g.dispose();flat.dispose();return soft
}
// Fixed pressure ice uses the same granular surface as the loose rafts.
// Keep coordinates local so the frost stays sharp out on the open lake.
function frostColour(frost,at,colour){
 const bits=frost.sample(at.xz.mul(1.1).add(at.y.mul(.7))).g.mul(.6).add(frost.sample(at.zx.mul(.31)).b.mul(.4))
 return colour.mul(bits.mul(.4).add(.8))
}
// Two depths of inclusions in one repeat. Fractures travel out from a
// point of impact. Air collects in strings behind the advancing frost line.
function inclusions(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=768
 const c=canvas.getContext('2d')
 let seed=109
 const r=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 c.fillStyle='black';c.fillRect(0,0,768,768)
 c.globalCompositeOperation='lighter'
 function split(x,y,a,n,size){
  for(let j=0;j<n;j++){
   const l=7+r()*32,b=a+.56*(r()-.5),u=x+cos(b)*l,v=y+sin(b)*l
   const w=size*(n-j)/n
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v)
   c.strokeStyle='rgb(215,0,0)';c.lineWidth=w+.26;c.stroke()
   c.lineTo(u-l*.24,v+l*r()*.82);c.lineTo(x-3,y+l*r()*.36)
   c.fillStyle='rgb(0,'+(5+Math.floor(49*r()))+',0)';c.fill()
   if(size>1&&r()<.29)split(u,v,b+1.13,4,.8)
   a+=.35*(r()-.5);x=u;y=v
  }
 }
 for(let i=0;i<13;i++){
  const x=r()*768,y=r()*768
  for(let j=0;j<3;j++)split(x,y,i+2.1*j,9,1.8)
 }
 for(let i=0;i<97;i++){
  const x=r()*768,y=r()*768,s=.4+3*r()**3
  for(let j=0;j<13;j++){
   const u=x+j*4+13*r(),v=y+j*1.3+r()*17,l=s*(.37+r())
   c.beginPath();c.ellipse(u,v,l,l*.72,-.31,0,2*PI)
   c.fillStyle='rgb(0,0,78)';c.fill()
   c.strokeStyle='blue';c.lineWidth=.84;c.stroke()
  }
 }
 const m=new T.CanvasTexture(canvas)
 m.wrapS=m.wrapT=T.RepeatWrapping
 return texture(m)
}
export function packedIce(grain){
 const frost=texture(grain),inside=inclusions()
 const material=skin(new T.MeshStandardMaterial({name:'Pressure ice',vertexColors:true}),'cliff',
  {unit:2.15,own:0,bump:.64,rough:.51,tone:[1,1,1]})
 material.kw={key:'Pressure ice',colour:({colour,uv,at,normal})=>{
  const tint=attribute('color','vec3'),eye=cameraPosition.sub(at).normalize()
  const face=uv.mul(.58),deep=inside.sample(face.add(eye.xy.mul(.026))).rgb
  const lip=inside.sample(face).r
  const fleck=frost.sample(face.mul(2.43)).g
  const bare=smoothstep(.06,.33,tint.b.sub(tint.r))
  const rim=normal.dot(eye).abs().oneMinus().pow(3)
  const vein=lip.mul(.84).add(deep.g.mul(1.84),deep.b,deep.r.mul(.17),rim.mul(.34))
  const crystals=smoothstep(.57,.84,fleck).mul(smoothstep(.23,.53,tint.r))
  const white=vein.add(crystals).mul(bare).clamp()
  // Vertex colour is applied after this hook. Scatter white light even
  // where the clear part of the plate passes very little red.
  const scatter=vec3(.86,.98,1).div(tint.max(.017))
  return mix(colour.mul(.54).add(.45),scatter,white).mul(fleck.mul(.29).add(.86))
 }}
 return material
}
// Black ice. A narrow lip, fern-like fans where crystals meet air
// and a few long fractures that change direction between the fans.
function frazil(){
 const p=[],c=[],idx=[]
 function vertex(x,y,z,k){
  p.push(x,y,z);c.push(.024+.86*k,.067+.87*k,.076+.91*k)
  return p.length/3-1
 }
 const at=(a,d,h,k)=>vertex(sin(a)*d,h,cos(a)*d,k)
 const core=at(0,0,0,.037)
 let last
 for(let i=0;i<=90;i++){
  const a=i*PI/45,n=i%90,d=.97+.06*chance(n,4,3)
  const row=[at(a,d*.71,0,.016+.036*chance(n,3,8)),at(a,d-.043,0,.06+.11*chance(n,4,9)),
   at(a,d,.009,.58+.42*chance(n,4,1)),at(a,d,-.096,.12)]
  if(i){
   idx.push(core,last[0],row[0])
   for(let j=0;j<3;j++)idx.push(last[j],last[j+1],row[j],row[j],last[j+1],row[j+1])
  }
  last=row
 }
 function split(x,z,a,d,w,k,h){
  const dx=sin(a),dz=cos(a),l=vertex(x-dz*w,h,z+dx*w,k),r=vertex(x+dz*w,h,z-dx*w,k)
  idx.push(l,vertex(x+dx*d,h+.001,z+dz*d,k),r)
 }
 for(let i=0;i<55;i++){
  const a=i*2.4,d=.72+.21*chance(i,1,1),x=d*sin(a),z=d*cos(a)
  for(let j=-4;j<=4;j++){
   const l=chance(i,j,2)
   const b=a+j*.23+.09*l,len=(1-d)*(.55+l*.64),h=.004+l*.019
   split(x,z,b,len,.0011+l*.0028,.36+l*.6,h)
   // Particularly long crystals carry pairs of tapering barbs.
   if(l>.46)for(let n=1;n<=5;n++){
    const u=n*.14,base=len*u
    for(const sign of [-1,1])split(x+sin(b)*base,z+cos(b)*base,b+sign*(.57+.14*l),
     len*(1-u)*(.24+.18*chance(n,j,i+4)),.00135,.53+l*.45,h+.001*u)
   }
  }
 }
 for(let i=0;i<8;i++){
  const a=i*2.4,x=.07*sin(i),z=.08*cos(i)
  let u=x,v=z
  for(let j=0;j<10;j++){
   const b=a+(chance(i,j,4)-.5)*.77,w=.004*(1-.065*j)
   split(u,v,b,.126,w,.67,.004)
   if(j%3===1)split(u,v,b+.75,.09,w*.47,.46,.004)
   u+=sin(b)*.093;v+=cos(b)*.093
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
export function iceRafts(scene,chart,quality,grain){
 const reach=quality==='low'?90:quality==='high'?260:190,cells=new Map(),want=[]
 const seen={value:new T.Vector4()},meshes=[]
 let net,level=-1,thaw=-1,cx=1e9,cz=1e9,dirty=false
 const M=new T.Matrix4(),Q=new T.Quaternion(),R=new T.Quaternion(),P=new T.Vector3(),S=new T.Vector3(),axis=new T.Vector3(),up=new T.Vector3(0,1,0)
 const material=new T.MeshStandardMaterial({name:'Rafted ice',vertexColors:true,roughness:.72,flatShading:false})
 // They sink into the snow with distance instead of going out all at once.
 const eye=read(seen),at=varyingProperty('vec3'),frost=texture(grain)
 material.kw={key:'rafted ice',place:({position})=>{
  const transform=matrix(),centre=transform.element(3).xyz
  at.assign(transform.mul(vec4(position,0)).xyz)
  const p=position.mul(smoothstep(eye.w.mul(.62),eye.w,centre.distance(eye.xyz)).oneMinus())
  positionPrevious.assign(p)
  return p
 },colour:({colour})=>frostColour(frost,at,colour)}
 function build(){
  for(let k=0;k<kinds;k++){
   const m=new T.InstancedMesh(slab(k),material,most);m.name='Rafted ice';m.count=0;m.frustumCulled=false
   m.castShadow=quality!=='low';m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);meshes.push(m)
  }
 }
 const q={},o={}
 // The slabs of one square of the lake, as matrices, one list for each shape.
 function square(ice,a,b){
  const list=[[],[],[]]
  const holds=(i,j,out)=>{plate(i,j,out);return ice.level>=plateFreeze(chart,ice,out)&&chart.water(out.x,out.z)}
  for(let j=b*across;j<(b+1)*across;j++)for(let i=a*across;i<(a+1)*across;i++){
   if(!holds(i,j,q))continue
   const x=q.x,z=q.z
   for(let e=0;e<8;e++){
    const k=e<4?e:e+1,u=k%3-1,v=floor(k/3)-1
    // Broken water beside it, not the thin edge of a shore lead.
    if(holds(i+u,j+v,o))continue
    const free=plateFreeze(chart,ice,o);if(free<ice.level+.09)continue
    const dx=o.x-x,dz=o.z-z,d=hypot(dx,dz);if(d>plateSize*1.35)continue
    const many=floor(1+13*chance(i*3+u,j*3+v,1)**2.2)
    for(let n=0;n<many;n++){
     const r=k=>chance(i*9+e,j*9+n,k),big=r(2)**4,L=.16+.3*r(13)+1.5*big,thick=min(L*.55,.09+.1*r(3)+.14*big),along=(r(4)-.5)*4.6,back=.08+r(5)**2*1.7
     const X=x+dx*.5-dx/d*back-dz/d*along,Z=z+dz*.5-dz/d*back+dx/d*along
     // It has to lie on something that holds.
     const tip=(r(6)<.2?.45+.5*r(7):.04+.3*r(7))*(1+.12*big),turn=Math.atan2(dx,dz)+(r(8)-.5)*1.5
     R.setFromAxisAngle(up,turn);Q.setFromAxisAngle(axis.set(1,0,0),r(9)<.7?-tip:tip);R.multiply(Q)
     Q.setFromAxisAngle(axis.set(0,1,0),r(10)*6.3);R.multiply(Q)
     const y=iceHeight+sin(tip)*L*.3+thick*.2
     M.compose(P.set(X,y,Z),R,S.set(L,thick,L*(.6+.4*r(11))));list[floor(r(12)*kinds)].push(...M.elements)
    }
   }
  }
  return list.map(l=>Float32Array.from(l))
 }
 // The underside and frost lines share one instance of the raft surface.
 let magic
 // Wick's runners kick out the broken edges of the channel. Reuse the
 // three existing slabs. Each piece stays where it fell in lake space.
 const scour=[],foot=[0,0]
 let lastIce=0
 function ridges(ship,now){
  if(!ship&&!scour.length)return
  if(now<lastIce)scour.length=0
  lastIce=now
  for(let i=scour.length-1;i>=0;i--)if(now-scour[i].at>15)scour.splice(i,1)
  if(ship&&hypot(ship.x-seen.value.x,ship.z-seen.value.z)<reach+30){
   const {x,z,yaw}=ship,c=cos(yaw),s=sin(yaw)
   const step=hypot(foot[0]-x,foot[1]-z)
   if(!scour.length||step>1.12){
    const fresh=!scour.length||step>12
    if(fresh)scour.length=0
    // A ragged, overlapping lip. Tilt the inside edge up against
    // the runner. Snow and slivers spill over the outside edge.
    for(let j=fresh?-12:6;j<=6;j+=1.5)for(const side of [-1,1]){
     const seed=floor((x+j*s)*17+z-j*c),r=k=>chance(seed,j+side,k)
     for(let n=0;n<3;n++){
      const w=n===0?1.48+r(0)*1.35:n===1?1+r(1):.3+.92*r(2)
      const tip=n===0?.13+.37*r(3):n===1?.07+.22*r(4):.46+.58*r(5)
      const b=side*(n===0?4.85:n===1?5.83+r(6)*.54:4.42+r(7)*.46)
      const along=j+.39*r(8+n)+(n===1?.66:0),X=x+b*c+along*s,Z=z+b*s-along*c
      R.setFromAxisAngle(up,-yaw+(r(11+n)-.5)*.58).multiply(Q.setFromAxisAngle(axis.set(0,0,1),-side*tip))
      const m=M.compose(P.set(X,iceHeight+.12*w*sin(tip),Z),R,S.set(w,n===0?.23:.13,n===2?.71+r(14):2.31+.87*r(15+n)))
      scour.push({at:now,matrix:m.clone()})
     }
    }
    foot[0]=x;foot[1]=z
    if(scour.length>136)scour.splice(0,scour.length-136)
   }
  }
  for(const piece of scour){
   const m=meshes[0]
   if(m.count>=most)continue
   M.copy(piece.matrix)
   M.elements[13]-=max(0,now-piece.at-13)*.43
   m.setMatrixAt(m.count++,M)
  }
 }
 return (camera,on,ships)=>{
  const water=iceState(chart),fields=water?.waterfront?.fields
  if(magic)magic.visible=false
  if(fields?.some(f=>(f.plate||f.spell==='breakwater')&&f.until>water.time)){
   if(!magic){
    magic=new T.InstancedMesh(frazil(),material,96)
    magic.frustumCulled=false;magic.receiveShadow=true;scene.add(magic)
   }
   const {x,y,z}=camera.position;seen.value.set(x,y,z,reach)
   magic.count=0
   for(const f of fields)if(f.plate&&f.until>water.time&&hypot(x-f.x,z-f.z)<reach&&magic.count<96){
    const r=frostRadius(f,water.time),h=.063+min(0,f.until-water.time-.62)*.24
    if(r>0)magic.setMatrixAt(magic.count++,M.compose(P.set(f.x,h,f.z),Q.setFromAxisAngle(up,f.id),S.set(r,1,r)))
   }
   // Raise a fan of overlapping lake plates along the same curve that
   // stops incoming shots. Leave the ordinary ice underfoot untouched.
   for(const f of fields)if(f.spell==='breakwater'&&f.until>water.time&&hypot(x-f.x,z-f.z)<reach){
    const s=sin(f.yaw),c=cos(f.yaw),k=min(1,(water.time-f.land)*6)
    for(let j=-4;j<=4&&magic.count<96;j++){
     const dx=j*.39,dz=-.17*dx*dx,h=k*(1.94-.11*dx*dx+.09*sin(j*71))
     Q.setFromAxisAngle(up,-f.yaw-Math.atan(.34*dx)).multiply(R.setFromAxisAngle(axis.set(1,0,0),1.51))
     magic.setMatrixAt(magic.count++,M.compose(P.set(f.x+c*dx+s*dz,f.y+h*.43,f.z+s*dx-c*dz),Q,S.set(.42,2.61,h*.6)))
    }
   }
   magic.instanceMatrix.needsUpdate=true;magic.visible=magic.count>0
  }
  const ice=on&&iceState(chart)
  if(!ice){scour.length=0;for(const m of meshes)m.visible=false;return}
  if(!meshes.length)build()
  const {x,y,z}=camera.position;seen.value.set(x,y,z,reach)
  // The season moves slowly. Another fiftieth of it, and the edges are gone over again.
  const lv=Math.round(ice.level*50),th=Math.round(ice.thaw*30)
  if(net!==ice.net||lv!==level||th!==thaw){net=ice.net;level=lv;thaw=th;cells.clear();cx=1e9}
  if(y>reach){cx=1e9;for(const m of meshes)m.visible=false;return}
  if(hypot(x-cx,z-cz)>12){
   cx=x;cz=z;want.length=0;dirty=true
   const n=Math.ceil(reach/span),a=floor(x/span),b=floor(z/span)
   for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){
    const d=hypot(max(0,Math.abs((a+i+.5)*span-x)-span/2),max(0,Math.abs((b+j+.5)*span-z)-span/2))
    if(d<reach)want.push({a:a+i,b:b+j,k:a+i+4096*(b+j),d})
   }
   want.sort((p,q)=>p.d-q.d)
   if(cells.size>900)cells.clear()
  }
  const wick=ships?.find(e=>e.pale&&e.hp>0)
  if(!dirty){
   if((scour.length||wick)&&ice.time!==lastIce){
    for(const m of meshes)m.count=m.userData.still
    ridges(wick,ice.time)
    for(const m of meshes)if(m.count!==m.userData.still){
     const start=m.userData.still
     m.instanceMatrix.clearUpdateRanges()
     m.instanceMatrix.addUpdateRange(16*start,16*(m.count-start))
     m.instanceMatrix.needsUpdate=true
    }
   }
   for(const m of meshes)m.visible=m.count>0
   return
  }
  const until=performance.now()+.8;let whole=true
  for(const w of want){
   if(cells.has(w.k))continue
   if(performance.now()>until){whole=false;break}
   cells.set(w.k,square(ice,w.a,w.b))
  }
  for(const m of meshes)m.count=0
  for(const w of want){
   const lists=cells.get(w.k);if(!lists)continue
   lists.forEach((l,k)=>{const m=meshes[k],n=min(l.length/16,most-m.count);if(n<=0)return;m.instanceMatrix.array.set(n*16<l.length?l.subarray(0,n*16):l,m.count*16);m.count+=n})
  }
  for(const m of meshes)m.userData.still=m.count
  ridges(wick,ice.time)
  for(const m of meshes){m.visible=m.count>0;m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.needsUpdate=true}
  dirty=!whole
 }
}
