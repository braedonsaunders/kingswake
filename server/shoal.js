import {bay,beam,inspection,lee,nightBoat,pause,sight,turning} from '../shared/shoal.js'
import {posture} from '../shared/posture.js'
import {range} from '../shared/navy.js'
import {isNight} from '../shared/talk.js'
import {weatherAt} from '../shared/skies.js'
import {mount} from '../shared/ladders.js'
import {pay} from './goods.js'
import {notice} from './outlaws.js'
import {ring} from './anchorages.js'

// Never trust a reported duration, stance, depth or target. Accumulate only
// consecutive server ticks. Disconnects and sleeping through a watch buy no time.
const watches=new WeakMap()
function clock(r,t){
 let c=watches.get(r)
 if(!c||c.step!==r.s||Math.abs(t-c.time-.1)>.01){
  c={step:r.s,work:0,heat:0}
  watches.set(r,c)
 }
 c.time=t
 return c
}
function seize(world,p,r,cost,line){
 const fine=Math.min(p.gold||0,cost)
 if(fine)pay(p,{gold:fine})
 world.msg((fine?'Lost '+fine+' crowns. ':'')+line,'bell',p.id)
 delete r.warn
 p.jobs.rev++
}
function wet(world,p){
 const q=p.travel
 if(q?.rung?.e==='lee'){
  delete q.rung
  Object.assign(q,{swim:true,y:-.59,depth:0})
  world.emit({type:'expedition',only:p.id,travel:q,atYard:false,district:''})
 }
}
export function dropLine(world,p,id){
 if(id==='shoal.supper')wet(world,p)
 const r=p.jobs?.open?.[id]
 if(r?.shutter){
  if(r.shutter===p.ship.id)delete p.ship.unlit
  delete r.shutter
 }
}
// The tray is a sealed story parcel. Never mint saleable fish when a job
// is abandoned. A packed hold squeezes it back into view on the next look.
export function answerHail(world,p,entry,choice,target){
 const r=entry.record,s=p.ship
 if(entry.step.trick!=='quay'||r.impound||r.paid||p.travel||!s?.active||p.own)return
 const say=text=>world.msg(text,'',p.id)
 const look=inspection(world.w,s)
 if(choice===0){
  if(!look.quiet)return say('Slow below 5 mph to open the floor.')
  if(look.room<6)return say('Clear six spaces in the hold first.')
  r.stowed=s.id
  say('Ice over the loose tray. The floor lies flat.')
 }else if(choice===1){
  if(!r.warn||range(s,target)>target.r)return
  if(!pay(p,{gold:4}))return say('The duty hand wants four crowns.')
  r.paid=true
  say('Four crowns. A thumb on the scale. They let you through.')
 }else if(choice===2){
  if(!look.quiet)return say('Ease below 5 mph to reach the stern light.')
  if(r.shutter)dropLine(world,p,entry.id)
  else if(!s.unlit){r.shutter=s.id;s.unlit=true}
 }else return
 p.jobs.rev++
}
export function workTrick(world,p,entry,target){
 const {step,record:r}=entry,k=step.trick,{w}=world,t=w.time
 const q=p.travel||p.ship
 if(r.shutter&&(p.travel||!q?.active||p.hp<=0||p.down||k==='shutter'&&(!isNight(t)||range(q,target)>target.r)))dropLine(world,p,entry.id)
 if(!q||!p.travel&&!q.active||p.hp<=0||p.down||p.justice?.until>t||p.soar)return false
 const d=range(q,target),near=d<=target.r
 if(d>target.r+50){
  if(r.warn){delete r.warn;p.jobs.rev++}
  return false
 }
 const c=clock(r,t),foot=p.travel&&!q.swim&&!q.row&&!q.ride&&!q.rung&&!q.aboard&&!q.deck
 const low=foot&&posture(q),moving=c.x!=null&&Math.hypot(q.x-c.x,q.z-c.z)>.025
 c.x=q.x;c.z=q.z
 const hold=(ok,n)=>{c.work=ok?c.work+1:0;return c.work>=n}
 const tell=(line,sound='')=>world.msg(line,sound,p.id)
 const heat=(risk,limit,line)=>{
  c.heat=Math.max(0,c.heat+(risk?1:-2))
  const warn=c.heat>=4
  if(warn!==!!r.warn){
   if(warn){r.warn=true;tell(line,'wood')}else delete r.warn
   p.jobs.rev++
  }
  return c.heat>=limit
 }
 switch(k){
  case 'scale':case 'pole':case 'lamp':case 'wheel':{
   // The work belongs to this player, not whoever last used the site.
   if(!foot||!near||!(p.wonders?.[step.use]>r.visits))return false
   if(k!=='wheel')return true
   const grip=p.doing?.track
   return hold(grip?.site===step.at&&grip.mark==='do.mill-grapple-winch'&&pause(t),8)
  }
  case 'nets':case 'ice':return hold(near&&low&&!moving,16)
  case 'corks':case 'tags':{
   if(heat(!low||moving&&turning(t)||q.tool==='lantern',17,'A cork rattles. Down, and keep still!')){
    r.s=0;r.t=t;delete r.warn;p.jobs.rev++
    tell('The alderman flew back to his perch. Try again behind the nets.','wood')
    return false
   }
   return hold(near&&low&&!moving&&!r.warn,7)
  }
  case 'stern':case 'rope':case 'lace':{
   if(r.cut)return hold(near&&q.swim&&q.depth>1.1,15)
   if(!p.travel||q.row||q.ride)return false
   const lamp=beam(w,r),submerged=q.depth>.44
   const rain=weatherAt(t,q.x,q.z).rain
   // Use the same hearing as the shore sentry. At the foot of the rope
   // the hull screens the swimmer. A gun still carries across the bay.
   const heard=lamp.lit&&!submerged&&!q.rung&&notice({...lamp,angle:lamp.angle+Math.PI,task:'lookout'},
    {...q,gunAt:p.gunAt,moving:moving?t:-1},t,rain,()=>false)
   if(heard&&!(r.heard>t-3)){
    r.heard=t+2.5;p.jobs.rev++
    tell('A splash. The lookout swings the light round.','wood')
   }
   if(heat(sight(w,r,q)||lamp.lit&&!submerged&&q.tool==='lantern',23,'In the light! Dive or slide down. Eight crowns at risk.')){
    r.cut=true;r.s=2;delete r.grip
    wet(world,p)
    seize(world,p,r,8,'They cut the sail loose! Follow the red float down.')
    ring(world,bay)
    return false
   }
   if(k==='stern')return hold(near&&q.swim&&submerged,5)
   if(q.rung)c.climbed=true
   if(c.climbed&&!q.rung){
    if(!near||submerged)c.climbed=false
    return false
   }
   if(!q.rung&&near&&q.swim&&!submerged){
    const {s,rope,h}=lee(w)
    r.grip=rope
    mount(q,{...rope,b:{id:bay},e:'lee',y0:-.59,y1:h.floorY+.6})
    q.yaw=s.yaw-Math.PI/2+.48;q.pitch=.28
    world.emit({type:'expedition',only:p.id,travel:q,atYard:false,district:''})
    p.jobs.rev++
    return k==='rope'
   }
   if(k==='lace'&&hold(near&&q.rung?.e==='lee'&&q.y>=.6&&!r.warn&&!sight(w,r,q),20)){
    wet(world,p)
    return true
   }
   return false
  }
  case 'quay':{
   if(p.travel||!near)return false
   const paper=p.jobs.done['shoal.alderman']?.e,look=inspection(w,q)
   if(r.impound)return hold(look.quiet,22)
   if(r.stowed&&look.room<6){delete r.stowed;p.jobs.rev++;tell('Cargo lifted the loose floor. Make room or turn away.')}
   const pass=look.covered||look.quiet&&(r.paid||r.stowed===q.id||paper==='receipt'||paper==='berth'&&d>75)
   if(heat(!pass,Math.round(120+look.conceal*50),'Customs hail! Answer in Quests. Six crowns and the tray at risk.')){
    dropLine(world,p,entry.id)
    r.impound=true
    seize(world,p,r,6,'Tray seized. Find the duplicate at the red float.')
    return false
   }
   if(!hold(pass,24))return false
   dropLine(world,p,entry.id)
   return true
  }
  case 'wake':{
   if(p.travel||!isNight(t))return false
   const boat=nightBoat(w,t)
   if(hold(near&&range(q,boat)>115&&q.speed>1&&Math.cos(q.yaw-boat.yaw)>.3,28)){
    r.hail={x:q.x,z:q.z,yaw:q.yaw}
    tell('A cradle in the skiff! Slow down to close the shutter.','wood')
    return true
   }
   return false
  }
  case 'shutter':{
   if(p.travel||!near||!isNight(t))return false
   const slow=Math.abs(q.speed)<2.4
   if(slow&&!q.unlit&&!p.own){q.unlit=true;r.shutter=q.id}
   if(!slow&&r.shutter)dropLine(world,p,entry.id)
   if(hold(slow,p.jobs.done['shoal.supper']?.e==='own'?65:36)){
    if(r.shutter)dropLine(world,p,entry.id)
    return true
   }
   return false
  }
  case 'bolts':case 'legs':return hold(near&&q.swim&&q.depth>1.25,13)
  case 'hat':return hold(near&&low&&!p.worn?.head&&!q.worn?.head,9)

 }
 return false
}
