import {learn,perk} from '../shared/growth.js'
import {practice} from '../shared/life.js'
import {collect} from './livestock.js'
import {landOf} from '../shared/stores.js'
import {frozenFields,lakeDay} from '../shared/season.js'
import {cleanName} from './crew.js'
import {pay} from './goods.js'
import {ANIMAL_KINDS} from '../shared/animals.js'
import {bond,earshot,saddleHorse,temper,horseRack,warmStable,horsePace,horseMood} from '../shared/saddle.js'
import {closeTo,driverOf,fitsOnLand,wrap,ahead} from '../shared/transport.js'
import {iceMargin} from '../shared/ice.js'
import {crossesGate} from '../shared/roads.js'

const {min,max,atan2,hypot,abs}=Math
const gap=(v,q)=>hypot(v.x-q.x,v.z-q.z)
const stop=v=>{delete v.coming;v.v=v.turn=0}
export function saddleAction(world,p,a){
 const {w}=world,t=w.time,q=p.travel,whistle=a.op==='callHorse'
 const v=w.province.vehicles[whistle?p.mount:a.id]
 if(!q||q.swim||q.ride||!saddleHorse(v)||p.id!==v.owner||driverOf(v,world.active.values()))return
 const say=(line,sound)=>world.msg(line,sound,p.id)
 if(whistle){
  if(v.called>t)return
  v.called=t+.65
  if(v.coming){stop(v);return say(v.name+' waits.','guard-whistle')}
  if(gap(v,q)>earshot(v))return say(v.name+' is too far away to hear. Try the livery.')
  if(gap(v,q)<2.5)return say(v.name+' noses your sleeve.','horse')
  v.coming=t+32
  return say(v.name+' pricks up both ears.','guard-whistle')
 }
 if(!closeTo(q,v)||!Number.isSafeInteger(a.id))return
 if(a.op==='nameHorse'){
  const name=cleanName(a.name)
  if(!name)return say('Give your horse a name.')
  const old=w.province.vehicles[p.mount]
  if(old?.coming&&old.owner===p.id)stop(old)
  v.name=name;p.mount=v.id;v.care??=4
  return say(name+' knows your whistle.  ·  Minus or the wheel to call.','horse')
 }
 const winter=frozenFields(w),known=v.care&&p.mount===v.id
 if(!known&&!winter||v.nuzzle>t)return
 stop(v)
 if(a.op!=='feedHorse'&&a.op!=='brushHorse')return
 const grain=a.op==='feedHorse',next=grain?'fedAt':'brushedAt'
 if(v[next]>t)return say(grain?(v.name||'Your horse')+' has had enough.':'The coat is smooth already.')
 if(grain&&a.rack!=null){
  const b=winter&&horseRack(w,p,v)
  if(!b||a.rack!==b.id||v.meal>t)return say('Check the rack at the gate.')
  collect(w,landOf(w.province,b),b)
  if(!(b.rack>=2))return say('Leave a full day of feed in the rack first.')
  b.rack-=2
 }else if(grain&&!pay(p,{grain:1}))return say('Bring a handful of grain.')
 if(winter){
  if(grain)v.meal=t+lakeDay
  if(warmStable(w,p,v)||!grain&&perk(p,'stableHand'))v.warm=t+lakeDay
 }
 learn(world,p,'survival',practice.care,next+v.id)
 v[next]=t+(grain?180:85)
 if(known)v.care=min(100,v.care+(grain?15:10))
 v.nuzzle=t+3.2;v.grazing=grain
 const mood=winter?'  ·  '+horseMood(w,v):''
 say((v.name||'Horse')+mood+(known?'  ·  '+temper(v)+'  ·  Bond '+bond(v)+'/100':''),grain?'feed':'cloth')
}

// Never call through a fence, a locked crossing, thin ice or a swimmer.
// At a dead end the livery can still fetch this exact saddle and its gear.
export function comeToHand(world,v){
 const p=world.active.get(v.owner),q=p?.travel,t=world.w.time
 if(driverOf(v,world.active.values())){delete v.coming;return}
 if(!q||q.ride||q.row||q.gang||q.aboard||q.swim||q.deck||p.down||p.soar||p.flight||p.mount!==v.id||v.coming<=t)return stop(v)
 const d=gap(q,v)
 if(d<2.3){stop(v);return world.msg(v.name+' comes to hand.','horse',p.id)}
 const speed=min(ANIMAL_KINDS.horse.run,(2.65+bond(v)*.045)*horsePace(world.w,v),(d-1.72)*1.65)
 const turn=wrap(atan2(q.x-v.x,v.z-q.z)-v.yaw)
 const yaw=wrap(v.yaw+max(-.35,min(.35,turn)))
 for(const angle of [0,.24,-.24]){
  const step=abs(turn)>1.1?0:speed*.1
  const at={...ahead({...v,yaw:yaw+angle},step),y:v.y,yaw:yaw+angle}
  if(crossesGate(v,at,world.w)||!fitsOnLand(world.atlas,world.w.province,v,at))continue
  if(at.y<.11&&world.atlas.water(at.x,at.z)&&iceMargin(world.atlas,at.x,at.z)<.12)continue
  Object.assign(v,at,{turn:wrap(at.yaw-v.yaw)*10,v:step*10})
  return
 }
 stop(v);world.msg(v.name+' cannot find a safe way through.','horse',p.id)
}
