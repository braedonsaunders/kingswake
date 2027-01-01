// Stock patterns and moving furniture, in centimetres at the right hand.
// Preserve the eye, muzzle, support hand and socket used by the firing poses.
import * as T from 'three'
import {smith,thread,soot,finish} from './armourSmith.js'
import {sides,arc,bronze} from './armourCuts.js'
import {finishOf,metalwork} from './blades.js'
import {tiers} from '../../shared/ladder.js'
import cast from '../gunCast.js'
const {sin,cos,PI}=Math,cache=new Map()
export const flintlock=k=>k==='musket'||k==='scatter'||k==='pistol'
function cut(k,t,far){
 const small=k==='pistol',bell=k==='scatter',dwarf=t===13,orc=t===10
 const {face,rim,hollow}=finishOf(t),stock=tiers[t].wood,wood=finish(stock.colour,.03,stock.roughness)
 const dark=finish(orc?0x6d3023:0x39241b,.02,.72),brass=orc?rim:bronze
 const {muzzle,front,rear}=cast[k].points,y=100*muzzle[1],end=100*muzzle[2],r=small?.94:1.44
 const breech=small?-3:-4,pan=small?-8.9:-13.6,pin=small?-3.9:-6.9,w=small?1.68:2.23
 const models={}
 let b
 function start(name,x=0,y=0,z=0){
  b=smith(null,far)
  b.bind('',0,0,0,.1,.1,.1)
  models[name]={b,home:new T.Vector3(x,y,z).multiplyScalar(.01)}
 }
 start('body')
 // Cross sections along the wrist and fore-end. Continue the grain over
 // the comb and round the heel of the pistol.
 const back=bell?36:27
 const butt=small?[[3.6,-5.88,.08,.08],[3.76,-5.4,1.74,1.85],[3.21,-4,2.01,2.24],[1.86,-2.4,1.91,2.23],[.69,-.35,1.77,2.12],[-.35,1.81,1.64,2.11],[-1.63,3.26,1.68,2.26]]:
  [[back,-6,.1,.1],[back-.35,-6,2.18,5.4],[back-2,-6,2.48,5.93],[back*.67,-4.8,2.52,5.28],[back*.47,-3,2.26,4.13],[back*.35,-2.81,1.95,2.51],[4,-1.3,1.83,2.19],[0,.04,1.85,2.19]]
 const nose=end+(small?3.4:bell?18:9)
 const pattern=[...butt,[breech,y-1.89,w,2.13],[pan,y-1.91,w,2.16],[pan-3,y-2,w*.89,1.93],[nose+2,y-1.73,r*1.16,r*1.17],[nose,y-1.73,r,r*1.09],[nose-.2,y-1.73,.1,.1]]
 const rows=pattern.map(([z,h,d,l],i)=>{
  if(i<butt.length){
   d*=orc?1.22:dwarf?1.1:1
   if(small)z+=i<4?(orc?1.76:dwarf?-.71:0)*(4-i)/4:0
   else if(i<5){h+=dwarf?1.8:orc?-1.5:0;l*=orc?1.17:dwarf?.86:1}
  }
  return [z,h,d,l]
 })
 const n=dwarf?8:far?10:24
 function section(i,a,extra=0){
  const [z,h,d,l]=rows[i],shape=v=>Math.sign(v)*Math.abs(v)**(dwarf?.5:.81)
  const pitch=small&&i<7?[1.24,1.24,1.22,1.13,1.03,.82,.5][i]:0
  const up=(l+extra)*shape(cos(a))
  return [(d+extra)*shape(sin(a)),h+up*cos(pitch),z+up*sin(pitch)]
 }
 b.grid(wood,n,rows.length,(u,i)=>[...section(i,2*PI*u),.74+.17*cos(u*132+i*.43)+.1*sin(u*31-i*.8)])
 for(const i of [0,rows.length-3])b.grid(brass,n,3,(u,j)=>section(i+j,2*PI*u,.11))
 if(!far)for(const s of sides)for(let j=0;j<7;j++){
  b.wire(j===3?brass:dark,rows.slice(1,-1).map((_,i)=>section(i+1,s*(.92+j*.21+.068*sin(i+j)),.014)),j===3?.084:.039,4)
 }
 if(orc||dwarf)for(let i=0;i<3;i++){
  const j=small?i+1:i+2
  b.wire(orc?dark:brass,arc(n,u=>section(j,2*PI*u,.12)),orc?.46:.28,5)
 }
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
 b.wire(brass,[[0,y-3.52,-1],[0,y-5.81,-2.83],[0,y-6.18,-5.4],[0,y-5.78,-7.11],[0,y-3.72,-7.64]],.32)
 if(k==='musket')start('rod',0,y-3.8,nose)
 const rod=y-(small?2.98:3.76)
 b.line(wood,[0,rod,pan-1],[0,rod,nose-2],.32)
 b.line(brass,[0,rod,nose],[0,rod,nose-2],.5)
 for(const z of [nose+2,(pan+nose)/2])b.line(brass,[0,rod+.23,z],[0,rod+.23,z+1.28],.78)
 if(!far)start('trigger',0,y-3.45,-4.1)
 b.wire(face,[[0,y-3.45,-4.1,.33],[0,y-4.41,-4.41,.26],[0,y-5.3,-4.11,.18],[0,y-5.53,-3.5,.07]])
 if(!far)start('cock',x,y-1.23,pin)
 const h=y+(small?2.81:4.16),jaw=pin-.83
 b.ball(face,x,y-1.23,pin,.47,.8,.8)
 b.wire(face,[[x,y-1.27,pin,.72],[x,y-.39,pin-.38,.49],[x,y+.1,pin-.19,.42],[x,h-1.8,pin+.84,.37],[x,h-1.24,pin+1.04,.36],[x,h-.67,pin+.93,.39],[x,h-.21,pin+.34,.41],[x,h,jaw,.39],[x,h,jaw-1,.18]],1,9)
 b.line(rim,[x,h+.94,jaw+1.43],[x,h+.94,jaw-.82],.3,6)
 b.line(soot,[x,h+.48,jaw+.36,.52],[x,h+.48,jaw-1.99,.14],1,5)
 b.line(brass,[x,h-.34,jaw+.57],[x,h+1.81,jaw+.57],.28)
 b.ball(rim,x,h+1.84,jaw+.57,.42,.21,.46)
 if(!far)start('frizzen',x,y-.34,pan-.82)
 b.wire(face,[[x,y,pan+1,.35],[x,y,pan-1,.65],[x,y+1,pan-1,.51],[x,h-1,pan-.49,.42],[x,h+.33,pan+.26,.24]],1,6)
 b.line(rim,[x,y+.18,pan-.37],[x,h-.03,pan+.44],.23,4)
 if(k==='musket'){
  start('blade',0,y,end)
  b.line(face,[0,y,end+4],[0,y,end+.46],r*1.26,12)
  b.line(face,[0,y,end+2],[3,y,end],.61)
  b.wire(rim,[[3,y,end,1.1],[3,y,end-12,.84],[3,y,end-32,.02]],1,3)
 }
 if(!far){
  start('charge')
  b.line(thread,[0,0,-2],[0,0,2],.69,8)
  b.ball(dark,0,0,-1.9,.69)
 }
 return Object.entries(models).map(([name,{b,home}])=>({name,home,geometry:b.done()}))
}
export function lockModel(k,far,tier){
 const group=new T.Group(),parts={},meshes=[]
 group.name=k
 group.fitTier=t=>{
  const key=k+'/'+t+'/'+far
  if(!cache.has(key))cache.set(key,cut(k,t,far))
  for(const {name,home,geometry} of cache.get(key)){
   if(parts[name]){parts[name].children[0].geometry=geometry;continue}
   const pin=parts[name]=new T.Group(),m=new T.Mesh(geometry,metalwork)
   m.castShadow=m.receiveShadow=far;m.frustumCulled=far
   pin.position.copy(home);pin.userData.home=home;pin.name=name
   pin.visible=name!=='blade'&&name!=='charge'
   m.position.copy(home).negate();pin.add(m);group.add(pin);meshes.push(m)
  }
 }
 group.fitTier(tier)
 const {box,points}=cast[k]
 return {k,group,parts,meshes,points:Object.fromEntries(Object.entries(points).map(([n,p])=>[n,new T.Vector3(...p)])),length:box[1][2]-box[0][2],blade:parts.blade||new T.Group()}
}
