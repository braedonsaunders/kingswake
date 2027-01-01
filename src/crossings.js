import {stock} from './props.js'
import * as T from 'three'
import {seeded} from '../shared/rules.js'
import {windAt} from '../shared/navy.js'
import {puntAt,wreckers} from '../shared/crossings.js'
import {Mason} from './portsMason.js'
import {yard} from './shipwright.js'
import {openBoat,dispose} from './boatwright.js'
import {makePerson} from './people.js'
import {dyed,wear} from './figures.js'
import {outfit} from './wardrobe.js'

const {sin,cos,min,max,PI}=Math
function hull(broken){
 const b=new Mason()
 if(broken){
  const {at}=openBoat(b,{wreck:true,L:13,B:3.8,D:1,F:1.31,rise:.85,stern:.83,strakes:12,paint:0x3c5460,trim:0xbb8546,ribs:.63})
  // Weed hangs from stranded seams, with broken planks above the waterline.
  const r=seeded(263)
  for(const s of [-1,1]){
   for(let j=0;j<14;j++){
    const t=r()*1.72-.84,u=.75+r()*.23
    for(let k=0;k<6;k++){
     const [x,y,a]=at(s,t+k*.009,u,.035),h=.14+r()*.65,c=[0x565121,0x424d25,0x777238][k%3]
     const w=.023+r()*.063
     const leaf=(q,v)=>[x+s*(.073*sin(q*PI)+.083*q),y-h*q,a+v*w*(1-q*.92)+q*.085+.044*sin(q*8+j)]
     for(let l=0;l<4;l++)b.face('flag',c,leaf(l/4,0),leaf(l/4,1),leaf((l+1)/4,1),leaf((l+1)/4,0))
    }
   }
   for(let i=0;i<7;i++){
    const t=-.79+i*.24,u=.83+i%3*.047
    const [x,y,z]=at(s,t,u,.04)
    b.tube('oak',0x796247,[[x,y,z],[x+s*.147,y+.035,z+.53],[x+s*.29,y-.16+r()*.39,z+.91]],a=>.079-.073*a,5)
   }
  }
  b.tube('oak',0x61492e,[[0,.1,-1],[.3,4.6,-1],[.45,5.35,-1.26]], i=>[.21,.14,.03][i*2],10)
  b.tube('oak',0x655035,[[-2,3.42,-1],[.27,4.18,-1],[3,5.14,-1]],.093)
  for(let i=0;i<17;i++){
   const x=i*.29-2,y=4.1+x*.35,h=1.8+sin(i*3)*.5+sin(i*.43)
   if(i===7||i===14)continue
   b.face('flag',i%4?0xbdb191:0x984637,[x,y,-1],[x+.29,y+.1,-1],[x+.35,y-h*.78,-.48],[x+.16,y-h,-.55])
  }
  for(const z of [-6,5])b.tube('hemp',0x92816b,[[.3,4.6,-1],[.38,2.6,z*.55],[0,1.67,z]],.038,5)
  for(let i=-2;i<4;i++)b.tube('oak',0x745439,[[-1.68,1,i],[.6,1,i],[1.62,1.3+sin(i)*.32,i]],.11,5)
  for(const z of [2,3,4])b.put('barrel',-.83,1,z,.3,.98)
  b.put('crate',-.4,1.08,-2,1,1.2)
  b.put('shiplamp',-.53,1.82,-2,.4,1)
 }else{
  openBoat(b,{L:4.9,B:1.45,D:.23,F:.36,rise:.18,stern:.75,strakes:6,paint:0x355c51,trim:0xcb9831,floor:.08,ribs:.42,bench:[[.26,.35,.28]]})
  b.put('coil',-.1,.11,-1.25,.33,.63)
  b.put('fishbasket',.13,.11,1.33,.5,.8)
  b.put('shiplamp',0,.13,-1.68,.2,.66)
  b.tube('oak',0x857149,[[.61,.42,-1.73],[.62,.42,1.86]],.033,6)
 }
 const cargo=b.goods.splice(0)
 const shape=b.finish(yard())
 return {shape,cargo}
}
function brake(){
 const b=new Mason(),r=seeded(35)
 for(let j=0;j<85;j++){
  const cluster=j%3,x=(cluster-1)*1.78+(r()-.5)*1.7,z=r()*1.3+sin(cluster*8),h=.31+r()**.7*(cluster===1?1.55:.93),t=x+r()*.55-.11
  b.tube('oak',0x7d7738,[[x,-.3,z],[x,h*.62,z],[t,h,z]],i=>[.019,.014,.008][i*2],4)
  b.tube('oak',0x673d23,[[t,h,z],[t+.046,h+.17,z]],.033,5)
  for(const s of [-1,1])b.face('flag',j%3?0x697938:0xa49449,[x,.05,z],[x+.06,.05,z],[x+s*.31,h*.8,z+.07],[x+s*.2,h*.72,z+.08])
 }
 return b.finish(yard())
}
// Cut the planks, dress the crew and bind the gear while the lake loads.
export function boatyard(){
 const clothes=new Map()
 for(const [people,seed] of [['vesk',1],['vesk',18],['vesk',32],['gral',4],['orc',2],['human',3],['dwarf',1]]){
  const look=outfit('sailor',seeded(seed),people)
  dyed('sailor',look)
  clothes.set(people==='vesk'?seed%3:people,look)
 }
 const forms=[hull(false),hull(true),{shape:brake()}]
 for(const {shape} of forms)shape.traverse(o=>{if(o.geometry)o.geometry.userData.shared=true})
 return function buildCrossing(m){
  const root=new T.Group(),boats=[],hulk=m.kind==='hulk',ambush=m.kind==='reeds'
  for(let i=0;i<(ambush?2:1);i++){
   const {shape,cargo}=forms[+hulk],craft=shape.clone(),seed=m.seed+17*i,people=hulk?wreckers[seed%4][0]:m.kind==='diving'?'gral':'vesk'
   const actor=makePerson('settler','sailor')
   wear(actor,seed,clothes.get(people==='vesk'?seed%3:people))
   craft.add(stock(cargo))
   const reeds=ambush?forms[2].shape.clone():null
   root.add(craft,actor.group)
   if(reeds)root.add(reeds)
   if(m.kind==='fishing'&&seed%4===0){
    const b=new Mason()
    b.tube('oak',0x9d7747,[[.3,.73,.32],[.3,1.09,.05],[.44,1.83,-2.82]],i=>[.026,.022,.009][i*2],5)
    b.tube('hemp',0xb89f71,[[.44,1.83,-2.82],[.47,-.12,-2.91]],.006,4)
    craft.add(b.finish(yard()))
   }
   if(m.kind==='diving'){
    const b=new Mason()
    b.tube('hemp',0xd7ba82,[[.6,.41,0],[1,.1,.01],[1.06,-3,.03]],.019,6)
    b.tube('oak',0xda6633,[[1,.09,-.22],[1,.1,.23]],.108,8)
    craft.add(b.finish(yard()))
   }
   boats.push({actor,craft,reeds,seed})
  }
  return {root,boats,dispose(){root.removeFromParent();dispose(root)}}
 }
}
export function updateCrossing({vis,m},at,t,wave,sample,eye){
 const hulk=m.kind==='hulk',age=t-m.t0
 for(const [i,{craft,reeds,actor,seed}] of vis.boats.entries()){
  const q=hulk?at:puntAt(m,t,i),y=sample(wave,q.x,q.z),a=t*.91+seed
  if(reeds){
   const start=puntAt({...m,state:'idle'},m.t0,i),wind=windAt(t).yaw
   reeds.position.set(start.x,y,start.z)
   reeds.rotation.set(-.29*cos(wind),0,-.29*sin(wind)+.09*sin(a*4))
  }
  const sink=reeds?min(1,max(0,(4-age)/1.65,m.state==='left'?(t-m.actAt-5)*.44:0)):0
  craft.position.set(q.x,y-(hulk?.74+.18*sin(a*.6):.03)-sink*2,q.z)
  craft.rotation.set(.023*sin(a),-q.yaw,(hulk?.36:0)+.04*cos(a*.83),'YXZ')
  actor.update(t,0,0,false,{id:seed,tool:'hands'},t)
  const b=actor.bones,g=actor.group,duty=seed%4
  if(hulk||m.kind==='diving'){
   const afloat=!hulk||!duty
   const dive=afloat&&m.state==='idle'?max(0,sin(a*.59))*2.2:0
   g.position.set(afloat?hulk?2.41:1.48:1.14,afloat?y-craft.position.y-1.14-dive:1.55,afloat?0:1).applyAxisAngle(T.Object3D.DEFAULT_UP,-q.yaw)
   g.position.add(craft.position)
   g.rotation.y=-q.yaw+(afloat?1.42:-1.42)
   if(eye&&m.state==='acted'){
    const f=min(1,max(0,(t-m.actAt)*1.6)),angle=Math.atan2(g.position.x-eye.x,g.position.z-eye.z)-g.rotation.y
    g.rotation.y+=Math.atan2(sin(angle),cos(angle))*f
   }
   b.chest.rotation.x=m.state==='acted'?.07:.28+.27*sin(a*2)
   for(const s of [-1,1])b['arm'+s].rotation.x=m.state==='acted'?.38+.15*sin(a+s):.94+.43*sin(2*a+s)
   continue
  }
  g.position.set(0,reeds?.135:.3,.62).applyQuaternion(craft.quaternion).add(craft.position)
  g.quaternion.copy(craft.quaternion)
  const sit=!reeds&&duty!==3
  if(sit)b.hips.position.y=.5
  b.chest.rotation.x=sit?(duty===2?-.38:duty===1?.31+.16*sin(a*2):.12):0
  b.head.rotation.y=.45*sin(a*.76)
  for(const s of [-1,1]){
   if(sit){b['thigh'+s].rotation.x=1.51;b['calf'+s].rotation.x=-1.64}
   b['arm'+s].rotation.x=sit?.6+.22*sin(a*2+s):s===1?1.9+.1*sin(a*3):.24
   b['elbow'+s].rotation.x=sit?duty===1?1.21+s*.46*sin(3*a):.76:.32
  }
 }
}
