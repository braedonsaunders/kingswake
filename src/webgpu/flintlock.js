// Stock patterns and moving furniture, in centimetres at the right hand.
// Preserve the eye, muzzle, support hand and socket used by the firing poses.
import * as T from 'three'
import {smith,soot,finish} from './armourSmith.js'
import {sides,arc,bronze} from './armourCuts.js'
import {finishOf,metalwork} from './blades.js'
import cast from '../gunCast.js'
const {sin,cos,PI}=Math,cache=new Map()
export const flintlock=k=>k==='musket'||k==='scatter'||k==='pistol'
// One set of templates for the fore-end, its cap and the inlay.
function blank(k){
 const small=k==='pistol',y=100*cast[k].points.muzzle[1],end=100*cast[k].points.muzzle[2]
 const r=small?.94:1.44,breech=small?-3:-4,pan=small?-8.9:-13.6,w=small?1.68:2.23
 const nose=end+(small?3.4:18),rod=y-(small?2.98:3.76)
 const rows=[[breech+.9,y-1.86,w*.62,1.91],[breech,y-1.89,w,2.13],[pan,y-1.91,w,2.16],[pan-3,y-2,w*.89,1.93],[nose+2,y-1.73,r*1.16,r*1.17],[nose,y-1.73,r,r*1.09],[nose-.2,y-1.73,.1,.1]]
 function section(i,a,extra=0){
  const [z,h,d,l]=rows[i]
  return [(d+extra)*sin(a),h+(l+extra)*cos(a),z]
 }
 return {rows,section,r,w,end,breech,pan,nose,rod,y}
}

// Cut out of the original 2048-square colour, oil, relief and metal sheets.
// Centre in pixels, unit grain direction, pixels/cm and usable half-length.
// The pistol grip was baked on a slant. The long stock runs down the page.
const grain={
 pistol:[1005,714,.835,.55,50,65],
 scatter:[1742,217,.058,.998,11.5,85]
}
export function foreEnd(k,n){
 const {rows,rod,pan,nose,y}=blank(k)
 const [u,v,du,dv,density,half]=grain[k],step=2*half/density
 const pos=[],uv=[],ix=[]
 function point(x,h,z,along){
  const across=(h-y+1.91)*density
  pos.push(x*.01,h*.01,z*.01)
  uv.push((u+du*along-dv*across)/2048,(v+dv*along+du*across)/2048)
 }
 function turn(profile,sides,cap=false){
  // Reflect at the ends of the sample, splitting only where the UV
  // changes direction. Hold the grain parallel to the bore as it tapers.
  const start=profile[0][0]
  let next=start-step,previous
  function ring([z,h,w,d]){
   const first=pos.length/3,along=half-Math.abs((start-z)*density%(4*half)-2*half)
   for(let i=0;i<sides;i++){
    const a=i*2*PI/sides,j=(i+1)%sides
    point(w*sin(a),h+d*cos(a),z,along)
    if(previous!==undefined)ix.push(previous+i,previous+j,first+i,previous+j,first+j,first+i)
    else if(cap)ix.push(first-1,first+j,first+i)
   }
   previous=first
  }
  if(cap)point(0,profile[0][1],start,-half)
  for(const [i,row] of profile.entries()){
   while(next>row[0]){
    const last=profile[i-1],f=(next-last[0])/(row[0]-last[0])
    ring(last.map((x,j)=>x+(row[j]-x)*f))
    next-=step
   }
   ring(row)
  }
 }
 turn(rows,n,true)
 turn([[pan-1,rod,.32,.32],[nose-2,rod,.32,.32]],n===20?8:5)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ix);g.computeVertexNormals()
 return g
}
function cut(k,t,far){
 const small=k==='pistol',bell=k==='scatter',dwarf=t===13,orc=t===10
 const {face,rim,hollow}=finishOf(t)
 const dark=finish(orc?0x6d3023:0x39241b,.02,.72),brass=orc?rim:bronze
 const {muzzle,front,rear}=cast[k].points,y=100*muzzle[1]
 const pin=small?-3.9:-6.9
 const b=smith(null,far)
 b.bind('',0,0,0,.1,.1,.1)
 // Leave the carved grip, trigger bow and butt plate exposed. Fit
 // leather or brass shoes over the stock behind the shooter's hand.
 if(dwarf||orc){
  const trim=orc?dark:brass
  if(small){
   for(let j=0;j<2;j++)b.oval(trim,-3.86+j*1.09,1.68-j*.08,2.95-j*.26,1.8-j*.2,.28)
  }else{
   const short=k==='musket',back=short?24:33
   for(let i=0;i<3;i++){
    const z=back-3*i,h=(short?-5.05:-6.55)+i*(short?.46:.6)
    const w=short?2-.14*i:1.75,l=(short?6.02:7.15)-i*(short?.52:.4)
    const shape=a=>Math.sign(a)*Math.abs(a)**(dwarf?.59:.76)
    b.wire(trim,arc(far?12:20,u=>[w*shape(sin(2*PI*u)),h+l*shape(cos(2*PI*u)),z+(orc?.85*cos(2*PI*u):0)]),orc?.43:.27,5)
    if(!far)for(const side of sides)b.ball(rim,side*w,h,z,.41,.41,.41,6)
   }
  }
 }
 if(k==='musket'){
  // No change to the bore, sights, working rod or socket.
  b.line(brass,[0,y,-105.3],[0,y,-105.82],1.31,24)
  if(!far)for(const s of sides)for(let j=0;j<4;j++){
   const z=-24-j*2.2
   b.wire(rim,[[s*1.24,y+.88,z],[s*.67,y+1.4,z-1.4],[s*1.24,y+.88,z-2.08]],.068,4)
  }
  return b.done()
 }
 const n=dwarf?8:far?10:24
 const {rows,section,r,w,end,breech,pan,nose,rod}=blank(k)
 // The breech plug and tang cover the old hammer slot.
 b.ball(face,0,y-.46,breech+.34,r*1.08,r*1.22,1.24,far?6:10)
 b.wire(face,[[0,y-.25,breech,.91],[0,y-.83,breech+1.7,.72],[0,y-2.11,breech+3.06,.42]],1,7)
 if(!far)b.ball(brass,0,y-.18,breech+1.7,.26,.12,.26,6)
 b.grid(brass,n,3,(u,j)=>section(rows.length-3+j,2*PI*u,.11))
 // Keep the fine inlay. The grain underneath comes from the stock itself.
 if(!far)for(const s of sides)b.wire(brass,rows.slice(1,-1).map((_,i)=>section(i+1,s*1.73,.014)),.072,4)
 // One open bore. Drop the bell below the bore axis to keep the bead clear.
 const lip=bell?4.86:r*1.06,drop=lip-r
 const tube=[[breech,.04],[breech,r*1.13],[pan-2,r*1.1],[nose+2,r],[end+(bell?15:2),r],[end+3,lip*.9],[end+1.2,lip],[end,lip],[end,lip*.81],[end+2,lip*.77],[end+14,.67*r],[end+15,0]]
 const barrel=(u,j)=>{
  const [z,d]=tube[j],a=u*2*PI
  return [d*sin(a),y+d*cos(a)-Math.max(0,d-r)*(j<8?1:0)-(j===8?drop:j===9?drop*.86:0),z,j>8?.17:1]
 }
 b.grid(bell?brass:face,far?10:20,8,barrel)
 b.grid(rim,20,2,(u,j)=>barrel(u,j+7))
 b.grid(soot,20,4,(u,j)=>barrel(u,j+8))
 for(const z of [breech-.2,pan-1,nose+2])b.line(brass,[0,y,z],[0,y,z-.54],r*(z===nose+2?1.08:1.19),dwarf?8:16)
 for(const [x,h,z] of [front,rear]){
  b.line(face,[x*100,y+r*.84,z*100,.34],[x*100,h*100-.11,z*100,.16],1,6)
  b.ball(brass,x*100,h*100-.12,z*100,.17,.14,.37)
 }
 if(!far)for(const s of sides){
  // Small side nails and scrollwork let the stamped side plate catch light.
  const at=(u,d)=>[s*(w+.13),y-1.82+d,pin-1.44+u]
  if(s<0)b.ball(brass,-w,y-1.8,pin-1.44,.19,.96,3.35,14)
  b.ball(rim,...at(0,0),.27,.38,.38)
  for(const j of sides)b.wire(dwarf?hollow:brass,arc(13,u=>{
   const a=8*u,r=.68*(1-.82*u)
   return [s*(w+(s>0?.405:.22)),y-1.65+j*r*sin(a),pin-1.44+j*(1.4-r*cos(a))]
  }),.079,4)
 }
 // Lock plate with screws, fence and pan. Right side only.
 const x=w+.37
 b.ball(face,w,y-1.39,(pin+pan)/2,.38,1.34,(pin-pan)*.5+3.22,far?8:16)
 b.ball(brass,x,y-.51,pan,.99,.42,1.21)
 for(const z of [pin+1.8,pan-1.57,pin])b.ball(rim,x,y-1.23,z,.23,.35,.35)
 b.line(brass,[0,rod,nose],[0,rod,nose-2],.5)
 for(const z of [nose+2,(pan+nose)/2])b.line(brass,[0,rod+.23,z],[0,rod+.23,z+1.28],.78)
 return b.done()
}
export function furniture(group,k,far,tier){
 const shape=t=>{
  const key=k+'/'+t+'/'+far
  if(!cache.has(key))cache.set(key,cut(k,t,far))
  return cache.get(key)
 }
 const m=new T.Mesh(shape(tier),metalwork)
 m.castShadow=m.receiveShadow=far;m.frustumCulled=far
 group.add(m)
 return t=>{m.geometry=shape(t)}
}
