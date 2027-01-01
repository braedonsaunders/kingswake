// Bake both lengths of wain and the high riding saddle. Run with node from the root.
// The centres of the wheels, the traces and seats also drive the ride animation.
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {writeFileSync} from 'node:fs'
import {fits} from '../../src/rides.js'

globalThis.FileReader=class{
 async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}
}
const {sin,cos,PI}=Math,tau=2*PI
const dark=0x492818,oak=0x895333,end=0xad7547,iron=0x42434a,rim=0x646065,gold=0xc8984d,ox=0x762d22
const v=a=>new T.Vector3(...a)
function bench(parent,lod){
 const parts=[[],[]]
 function add(g,c,metal=false){
  const p=g.attributes.position,a=[]
  const base=new T.Color(c)
  for(let i=0;i<p.count;i++){
   const grain=.81+.19*sin(p.getX(i)*171+p.getY(i)*326+sin(5*p.getZ(i)))
   a.push(...base.clone().multiplyScalar(grain).toArray())
  }
  g.deleteAttribute('uv')
  g.setAttribute('color',new T.Float32BufferAttribute(a,3))
  parts[+metal].push(g.index?g.toNonIndexed():g)
 }
 function block(c,x,y,z,w,h,d,angle=0){
  add(new T.BoxGeometry(w,h,d,1,!lod&&d>1&&h>.12?9:1,!lod&&d>1?4:1).rotateX(angle).translate(x,y,z),c)
 }
 function rod(c,a,b,r,s=r,n=lod?6:9){
  const axis=v(b).sub(v(a)),mid=v(a).lerp(v(b),.5)
  const g=new T.CylinderGeometry(s,r,axis.length(),n)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v([0,1,0]),axis.normalize()))
  add(g.translate(...mid.toArray()),c)
 }
 function panel(c,n,m,f,metal=false){
  const pos=[],idx=[]
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const k=pos.length/3
   pos.push(...f(i/n,j/m))
   if(i&&j)idx.push(k-m-2,k-1,k,k-m-2,k,k-m-1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx)
  g.computeVertexNormals();add(g,c,metal)
 }
 function finish(){
  for(const [i,lot] of parts.entries())if(lot.length){
   const geometry=mergeVertices(mergeGeometries(lot),.00001)
   const material=new T.MeshStandardMaterial({vertexColors:true,metalness:i?.51:.08,roughness:i?.51:.84,side:T.DoubleSide})
   parent.add(new T.Mesh(geometry,material))
  }
 }
 return {block,rod,panel,finish}
}
function wain(kind,lod){
 const long=kind==='carriage',spec=fits[kind],root=new T.Group()
 const {block,rod,finish}=bench(root,lod)
 const node=(name,x,y,z)=>{
  const part=new T.Group()
  part.name=name;part.position.set(x,y,z);root.add(part)
  return bench(part,lod)
 }
 const w=.54,front=long?-1.69:-1.04,back=long?1.84:1.31,mid=(front+back)/2,len=back-front
 const floor=long?1:.89
 for(let i=-3;i<=3;i++)block(i%2?oak:end,i*.16,floor-.052,mid,.156,.1,len)
 for(const s of [-1,1]){
  block(dark,.37*s,floor-.17,mid,.134,.153,len)
  for(let i=0;i<(long?4:3);i++)block([oak,0x72402a,0x975834,oak][i],s*(w+.013*i),floor+.082+.16*i,mid,.068,.151,len)
  const cap=floor+(long?.64:.48)
  block(dark,s*(w+.035),cap,mid,.099,.051,len)
  for(const z of [front+.09,mid-.16,back-.09]){
   block(iron,s*(w+.083),cap-.28,z,.042,.66,.09)
   block(rim,s*(w+.045),cap+.03,z,.13,.031,.096)
   if(!lod)for(let i=0;i<3;i++)rod(gold,[s*.64,cap-.07-.163*i,z],[s*.66,cap-.07-.163*i,z],.023,.016,6)
  }
  if(lod<2){
   for(const [a,b] of [[front+.14,mid-.21],[mid-.11,back-.14]])rod(dark,[s*.602,cap-.42,a],[s*.609,cap-.05,b],.037,.037,5)
   const z=back-.09
   block(iron,s*.37,floor+.21,z+.119,.075,.53,.04)
   rod(rim,[s*.29,floor,z+.13],[s*.45,floor,z+.13],.037)
  }
 }
 for(const z of [back,front])for(let j=0;j<(z===front?1:3);j++)block(j===1?oak:0x79462a,0,floor+.08+.16*j,z,1.08,.148,.065)
 // Trestles carry the seat. The mail wain has a second thwart aft.
 for(const [,y,z] of [spec.hip,...long?[[0,1.36,.75]]:[]]){
  for(const s of [-1,1])block(dark,.395*s,(floor+y-.15)/2,z,.092,y-floor-.15,.33)
  block(end,0,y-.16,z,1.09,.09,.415)
  block(ox,0,y-.095,z,1.02,.062,.372)
  block(oak,0,y+.04,z+.225,1.04,.29,.069,-.12)
  for(const s of [-1,1])block(iron,.411*s,y-.042,z+.259,.06,.44,.051,-.12)
  if(y>1.7)block(oak,0,y-.56,z-.39,1,.096,.32)
 }
 for(const [x,y,z] of [spec.wheels[0],spec.wheels[2]]){
  rod(iron,[x,y,z],[-x,y,z],.074)
  block(dark,0,(y+floor-.11)/2,z,1.14,floor-y-.11,.18)
 }
 for(const [i,[x,r,z,s]] of spec.wheels.entries()){
  const wheel=node(['wheel_fl','wheel_fr','wheel_rl','wheel_rr'][i],x,r,z)
  const spokes=long?10:8
  for(let j=0;j<spokes;j++){
   const a=j*tau/spokes
   wheel.rod(j%2?oak:end,[0,.07*cos(a),.07*sin(a)],[0,(r-.061)*cos(a),(r-.061)*sin(a)],.059,.044,5)
   if(!lod)wheel.rod(iron,[s*.047,(r-.07)*cos(a),(r-.07)*sin(a)],[s*.068,(r-.07)*cos(a),(r-.07)*sin(a)],.026,.016,6)
  }
  for(const [radius,thick,c] of [[r-.063,.052,oak],[r-.014,.016,iron]]){
   const h=c===iron?.068:.054
   const ring=[[-h,-thick],[h,-thick],[h,thick],[-h,thick],[-h,-thick]]
   for(let j=0;j<4;j++)wheel.panel(c,lod?20:36,1,(u,t)=>{
    const [ax,dy]=ring[j+t]
    return [ax,(radius+dy)*cos(tau*u),(radius+dy)*sin(tau*u)]
   })
  }
  wheel.rod(dark,[-.127,0,0],[.127,0,0],.138)
  wheel.rod(rim,[s*.095,0,0],[s*.155,0,0],.147,.124)
  wheel.rod(gold,[s*.155,0,0],[s*.178,0,0],.065,.054,8)
  wheel.finish()
 }
 const {pivot,horse,hook}=spec.shafts,arm=node('shafts',0,0,pivot)
 arm.rod(oak,[-.49,hook[1],hook[2]-pivot],[.49,hook[1],hook[2]-pivot],.057)
 for(const s of [-1,1]){
  const z=horse+.06-pivot
  arm.rod(dark,[s*.419,spec.wheels[0][1],0],[s*.3745,1.01,z+.13],.058,.038,8)
  arm.rod(oak,[s*.3745,1.01,z+.15],[s*.3745,1.01,z-.23],.038,.038,8)
  arm.rod(iron,[s*.3745,1.01,z-.2],[s*.3745,1.01,z-.25],.043)
 }
 arm.finish()
 for(const [x,y,z] of spec.lamps){
  rod(iron,[x,y-.17,z],[x,y+.122,z],.066)
  rod(gold,[x,y+.08,z],[x,y+.185,z],.126,.033)
  rod(rim,[x,y-.13,z],[x,y-.085,z],.109)
 }
 finish()
 return root
}
function saddle(lod){
 const root=new T.Group(),{panel,rod,finish}=bench(root,lod),n=[22,12,7][lod]
 const cloth=(u,t,h=0)=>[.36*sin(u),1.19+(.432+h)*cos(u),.19+t]
 // Dyed wool numnah bound in a double braid.
 panel(ox,n,4,(a,b)=>cloth((a-.5)*3.64,(b-.5)*.69))
 for(const s of [-1,1]){
  for(const u of [1.61,1.74])panel(gold,1,2,(a,b)=>cloth(s*(u+a*.042),(b-.5)*.69,.007))
  panel(gold,n,1,(a,b)=>cloth((a-.5)*3.64,s*(.31+b*.017),.007))
  const bow=(a,t)=>{
   const x=2*a-1
   return [x*.226*(1-.1*t),1.58-.12*x*x+t*(s>0?.27:.227),.17+s*(.24+.07*t-.077*x*x)]
  }
  panel(oak,n,3,bow)
  panel(iron,n,1,(u,t)=>bow(u,1-.166*t),true)
  for(let j=0;j<n;j++)rod(end,bow(j/n,1),bow((j+1)/n,1),.019)
  if(!lod)for(let j=0;j<7;j++){
   const [x,y,z]=bow((j+1)/8,.924)
   rod(gold,[x,y,z-.017],[x,y,z+.017],.012)
  }
  panel(dark,12,1,(u,t)=>[s*.341*cos(1.57*u),1.18-.364*sin(1.57*u),.118+.097*t])
  for(const z of [.034,.075]){
   rod(dark,[s*.21,1.643,z+.12],[s*.344,1.436,z+.08],.015)
   rod(dark,[s*.344,1.436,z+.08],[s*.416,.963,z],.015)
  }
  const loop=t=>[s*.415,.865+.102*cos(t),.055+.09*sin(t)]
  const steps=[14,9,6][lod]
  for(let j=0;j<steps;j++)rod(iron,loop(j*tau/steps),loop((j+1)*tau/steps),.014)
 }
 panel(dark,n,8,(a,b)=>[(a-.5)*.48,1.673-.086*(2*a-1)**2+.078*(b*2-1)**2,.17+(b-.5)*.518])
 finish()
 return root
}
for(const kind of ['buggy','carriage','saddle'])for(let lod=0;lod<3;lod++){
 const root=kind==='saddle'?saddle(lod):wain(kind,lod)
 const bytes=await new GLTFExporter().parseAsync(root,{binary:true,onlyVisible:false})
 writeFileSync('public/rides/'+kind+(lod?'.'+lod:'')+'.glb',Buffer.from(bytes))
}
