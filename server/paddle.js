import {atHelm,bridge,paddleDrive,afloat} from '../shared/paddle.js'
import {homeward,forget,note} from './homeward.js'
import {lagOf,shipOf,galleyAt} from '../shared/galleys.js'
import {standOn} from './decks.js'
import {holdTool} from '../shared/kit.js'

const rest={fwd:0,right:0,stop:true}
const controls=new WeakMap()
export function pilotOf(world,p){
 const id=p.travel?.deck?.id
 return !!id&&world.w.province.galley?.[id]?.drive?.pilot===p.id
}
function release(b){
 const d=b.drive
 delete d.pilot;controls.delete(d)
 d.returning=true
}
export function galleyHelm(world,p,a){
 const {w}=world,q=p.travel,d=q?.deck,id=d?.id
 if(!shipOf.has(id)||d.hull||p.down||p.hp<=0||w.province.damageAtSea?.['s'+id]?.sunk!=null)return
 const b=(w.province.galley??={})[id]??={},pilot=b.drive?.pilot,now=w.time
 const fail=text=>world.msg(text,'',p.id)
 if(a.op==='steer'){
  if(pilot!==p.id||![a.fwd,a.right].every(n=>Number.isFinite(n)&&Math.abs(n)<=1))return
  controls.set(b.drive,{fwd:a.fwd,right:a.right,stop:a.stop===true,until:now+.48})
  return
 }
 if(a.op==='release'){
  if(pilot!==p.id)return
  release(b);return fail('The crew is taking the galley back to her route.')
 }
 if(a.op!=='pilot'||!atHelm(d))return
 if(pilot)return fail('Someone is already at the wheel.')
 if(b.wheel>now)return fail('The paddle wheel needs repairs.')
 if(b.alarm&&w.province.enemies.some(e=>e.group==='galley:'+id&&e.hp>0))return fail('Defeat the guards before taking the wheel.')
 const s=galleyAt(world.atlas,shipOf.get(id),now,b)
 if(!b.drive){
  const v=s.speed
  b.drive={x:s.x,z:s.z,yaw:s.yaw,v,turn:0,rudder:0,from:s.port||s.from,to:s.to,time:now,began:now,routeTime:now-lagOf(b,now)}
  world.galleyTracks[id]=[[s.x,s.z,s.yaw]]
 }
 Object.assign(b.drive,{pilot:p.id,returning:false});forget(b.drive)
 controls.set(b.drive,{...rest,until:now+.4})
 holdTool(p,'hands');p.aim=p.guard=false
 Object.assign(d,bridge,{yaw:0});q.pitch=-.14
 standOn(p,s)
 world.emit({type:'expedition',only:p.id,travel:q,district:'',atYard:false})
 world.msg('You have the wheel of the '+s.ship.name+'.','wood',p.id)
}
export function pilotTick(world){
 const {time:now,province:v}=world.w
 for(const [id,b] of Object.entries(v.galley||{})){
  const d=b.drive;if(!d)continue
  const p=world.active.get(d.pilot),track=world.galleyTracks[id]
  if(!track||v.damageAtSea?.['s'+id]?.sunk!=null){delete b.drive;delete world.galleyTracks[id];continue}
  if(d.pilot&&(!p||p.travel?.deck?.id!==id||!atHelm(p.travel.deck)||p.down||p.hp<=0||!controls.has(d)||now-controls.get(d).until>10||world.still.has(p.id)||b.wheel>now))release(b)
  if(b.wheel>now){d.v=d.turn=d.rudder=0;d.time=now;continue}
  if(d.returning){
   const home=homeward(world,id,d,track,.1)
   if(home){
    // From here the timetable has her again, later or earlier than she was.
    // Come in under way she keeps her way; back at the very place she left,
    // she gathers it again, or finishes her stay at the pier.
    delete b.ahead;delete b.from;delete b.rush
    if(home.joined!=null)Object.assign(b,{at:now-34,until:now-20,lag:now-home.joined-17})
    else Object.assign(b,{at:now-14,until:Math.max(now,b.wheel||0),lag:now-d.routeTime-7})
    delete b.drive;delete world.galleyTracks[id]
   }
  }else{
   const order=controls.get(d)
   const next=paddleDrive(d,order?.until>now?order:rest,.1)
   if(afloat(world.atlas,next)){
    Object.assign(d,next);delete d.shallow
    note(d,track)
   }else{
    if(!d.shallow)world.msg('Shallow water. Reverse or turn away.','',d.pilot)
    d.shallow=true;d.turn=0;d.v=0
   }
  }
  d.time=now
 }
}
