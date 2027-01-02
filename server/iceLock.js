import {legendary} from '../shared/legendParts.js'
import {crowns} from '../shared/purse.js'
import {dayOfYear,lakeDay} from '../shared/season.js'
import {iceBoarders} from './boarders.js'
import {bearingIce} from '../shared/ice.js'
import {reserveAt} from '../shared/reserves.js'
import {winterWild,winterOf} from '../shared/winter.js'
import {iceTrim,freezeWatch,breakerFare,watchSeconds,winterLine} from '../shared/iceLock.js'
import {iceLanding,hulls,offset,range,vessel,maxDock,channel} from '../shared/navy.js'
import {pay,reward} from './goods.js'
import {hands,tell} from './mates.js'
import {shipsOf} from './flotilla.js'
import {haven,pullUp} from './navy.js'
import {sleepAboard} from './cabins.js'

const awakeAboard=(world,p)=>p&&world.active.has(p.id)&&!p.travel&&!p.down&&p.hp>0&&!p.resting&&!p.preview&&!world.still.has(p.id)&&!world.helms.get(p.id)?.paused
function portage(world,p,s,port,why){
 const old={x:s.x,z:s.z},crew=hands(world,s)
 pullUp(world,s,port)
 const message=why+' · '+s.name+' at '+port.name
 for(const o of crew){
  if(o.travel&&o.travel.y===.075&&range(o.travel,old)<36&&!o.travel.ride)o.travel=null
  if(!o.travel){
   o.atYard=true
   world.emit({type:'expedition',only:o.id,travel:null,district:'',atYard:true})
  }
  world.msg(message,'anchor',o.id)
 }
 if(!crew.includes(p))(p.winterMail??=[]).push(message)
}
function pin(s){
 Object.assign(s,{anchor:true,passage:false,pilot:false,warp:1,turn:0,heel:0,rudder:0,sail:0,canvas:0,speed:0,sway:0,oars:0,burst:false})
}
function camp(world,s,until){
 pin(s)
 s.winterCamp={...iceTrim(s,world.w.time),until,x:s.x,z:s.z,yaw:s.yaw,work:3*watchSeconds}
 s.boundUntil=until
 tell(world,s,'The ice holds. Sails down for the tent. Open winter orders to sleep or saw free.','haul')
}
function finish(world,s){
 delete s.boundUntil
 delete s.winterCamp
 s.cutUntil=world.w.time+100
}
function tend(world,p,s){
 const c=s.winterCamp,now=world.w.time
 if(now>=c.until||!s.active){
  finish(world,s)
  tell(world,s,'Open water under the keel. The spring watch has the sails up.','slap')
  return
 }
 const crew=hands(world,s).filter(o=>awakeAboard(world,o))
 const dusk=now%lakeDay,day=Math.floor(now/lakeDay)
 if(c.visitor?.end<=now)delete c.visitor
 if(crew.length&&dusk>=1160&&dusk<1370&&(day+s.id)%3===0&&c.call!==day&&winterWild(world.atlas,world.w.province,s.x,s.z,50)){
  c.call=day
  const x=hulls[s.hull].B/2+2.8
  if([0,2,4,6,8,10,12].every(d=>{const q=offset(s,x+d,0);return bearingIce(world.atlas,q.x,q.z)})){
   c.visitor={at:now,end:now+100,x}
   tell(world,s,'A lantern off the starboard side. A fisher has brought tea. Invite them in from Winter orders.','bell')
  }
 }
 iceBoarders(world,s,crew)
 if(c.cutting&&crew.length&&!c.crack&&!c.fighting){
  c.work--
  if(c.work%watchSeconds===0){
   delete c.cutting
   if(c.work)tell(world,s,'One cut through. Rest or start the next watch.','haul')
  }
 }
 if(!c.work||c.tow?.at<=now){
  const port=haven(world,s),why=c.tow?'The ironclad brought us in':'Sawn free and home'
  finish(world,s)
  portage(world,p,s,port,why)
 }
}
// Once a second, including a standing lake with nobody signed in.
// Consent belongs to this watch. Reconnecting cannot silently opt in.
export function watchLake(world){
 const {w,atlas:t}=world,day=dayOfYear(w),now=w.time
 if(world.lastWinter===Math.floor(now))return
 world.lastWinter=Math.floor(now)
 if(day>=49&&day<134&&!world.wintering)return
 world.wintering=false
 world.towing=false
 for(const [p,s] of shipsOf(world)){
  if(s.winterCamp){world.wintering=true;tend(world,p,s);if(s.winterCamp?.tow)world.towing=true;continue}
  if(!s.active&&!s.waiting||s.eta||s.lift||s.hp<=0||s.escort||hulls[s.hull]?.breaker||legendary(s,'ram')||p.shipless||p.preview){
   delete s.freezeWatch
   continue
  }
  const winter=winterOf(w)
  if(day<134&&!s.freezeWatch||s.closedWinter===winter){delete s.freezeWatch;continue}
  // A previously seaworthy ship can enter a channel after freeze-up.
  // Only a crossing of the season, never an ordinary ice collision, counts.
  const f=s.freezeWatch||freezeWatch(t,w,s)
  if(!f||now<f.at-2*lakeDay)continue
  const port=haven(world,s)
  if(!s.freezeWatch){
   s.freezeWatch=f
   f.port=port.name
   if(now<f.at)tell(world,s,'Skim on the planks. '+winterLine(s,now)+'. The hands will bring her in unless you choose to stay.','slap')
  }
  f.port=port.name
  if(!awakeAboard(world,p)||p.ship!==s||!world.staying?.has(s))delete f.stay
  if(now<f.at){
   if(!f.last&&f.at-now<=600){
    f.last=true
    tell(world,s,'Last watch. '+winterLine(s,now)+'. Winter orders at the helm.','bell')
   }
   continue
  }
  if(s.board||s.hawser||s.pilotage||s.fire)continue
  delete s.freezeWatch
  s.closedWinter=winter
  if(s.boundUntil){
   delete s.boundUntil
   w.province.floes=w.province.floes?.filter(o=>o.id!==s.id)
  }
  if(f.stay&&s.active&&range(s,port)>maxDock&&!reserveAt(s.x,s.z)&&f.until>now){
   // A late course change can leave her in the packet track. Warp
   // across to the ice edge, never block the centre of the track.
   const stop=iceEdge(t,s)
   if(stop){s.x=stop.x;s.z=stop.z;camp(world,s,f.until);continue}
  }
  portage(world,p,s,port,'The hands beat the freeze')
 }
}
function iceEdge(t,s){
 if(bearingIce(t,s.x,s.z)&&iceLanding(t,s))return s
 for(let d=8;d<=144;d+=8)for(let i=0;i<12;i++){
  const q={...s,...offset({...s,yaw:i*Math.PI/6},0,d)}
  if(!reserveAt(q.x,q.z)&&bearingIce(t,q.x,q.z)&&iceLanding(t,q)&&channel(t,s,q,hulls[s.hull].draft||1.3))return q
 }
}
// The ironclad makes the last approach along a surveyed stretch of
// water. Nobody can shoot at it or take its wheel.
function towCourse(t,s,now){
 let best
 for(let i=0;i<24;i++){
  const yaw=i*Math.PI/12,a=offset({...s,yaw},0,55)
  for(const d of [620,310,150,65]){
   if(d<=(best?.d||0))break
   const b=offset({...a,yaw},0,d)
   if(channel(t,a,b,1.8,6)){best={...a,yaw,d};break}
  }
  if(best?.d===620)break
 }
 // A shoal-draft boat can be up a narrow creek. Run the hawser out
 // from the closest deep reach instead of taking the ironclad aground.
 for(let gap=90;!best&&gap<1500;gap+=45)for(let i=0;i<32;i++){
  const yaw=i*Math.PI/16,a=offset({...s,yaw},0,gap)
  if(channel(t,a,offset({...a,yaw},0,65),1.8,3)){best={...a,yaw,d:65};break}
 }
 return {...best,at:now+180}
}
export function breakers(world){
 const list=[]
 if(!world.towing)return list
 for(const [,s] of shipsOf(world)){
  const r=s.winterCamp?.tow
  if(!r?.d)continue
  const k=Math.max(0,(r.at-world.w.time)/180)
  const tug=vessel(800000000+s.id,{...r,id:s.port},'liner')
  Object.assign(tug,offset(r,0,r.d*k),{active:true,anchor:false,name:'Hearth Bell',speed:r.d/180,relief:true})
  tug.fit.paint='dwarf'
  list.push(tug)
 }
 return list
}
export function winterOrder(world,p,a){
 const {w}=world,s=p.ship,c=s?.winterCamp,op=a.op,say=text=>world.msg(text,'',p.id)
 if(!s||p.down||p.hp<=0||p.preview||p.resting||s.board||p.fishing)return
 if(op==='hire'&&c&&!p.mate&&!c.tow){
  if(!p.travel||p.travel.swim||range(p.travel,haven(world,p.travel))>420)return say('Hire an ice-breaker in any harbour.')
  const gold=breakerFare(s)
  const course=towCourse(world.atlas,s,w.time)
  if(!course.d)return say('No deep approach. The ironclad cannot reach this inlet.')
  if(!pay(p,{gold}))return say('The ice-breaker costs '+crowns(gold)+'.')
  world.towing=true
  c.tow=course
  delete c.cutting
  return say('Hearth Bell is coming. Three minutes to the ship.')
 }
 if(!awakeAboard(world,p))return
 const f=s.freezeWatch
 if(f&&op==='stay'&&!p.mate&&s.active&&f.at>w.time){
  f.stay=!f.stay
  ;(world.staying??=new WeakSet()).add(s)
  return tell(world,s,f.stay?'We will winter out here. Choose again to come home.':'Make for harbour before the freeze.')
 }
 if(!c)return
 if(op==='tea'&&c.visitor&&c.visitor.end>w.time){
  delete c.visitor
  for(const o of hands(world,s))if(awakeAboard(world,o)){
   reward(world,o,{peasoup:1})
   o.fed=Math.max(o.fed||0,w.time+360)
   world.msg('Tea and a story by the stove. The fisher leaves you a bowl of hot pea soup.','food',o.id)
  }
  return
 }
 if(op==='sleep')return sleepAboard(world,p)
 if(op==='cut'&&!c.tow){
  c.cutting=!c.cutting
  tell(world,s,c.cutting?'Saw along the keel. Burn the wedges clear.':'Sawing stopped. The cut will keep.','haul')
 }
}
export function holdFast(s){
 const c=s.winterCamp
 pin(s)
 s.x=c.x;s.z=c.z;s.yaw=c.yaw
}
