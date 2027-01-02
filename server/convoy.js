import {maxHealth} from '../shared/growth.js'
import {hulls,bearing,wrap,clamp,offset,specs,range,nearest,draught,channel,plot,boardable,flagship} from '../shared/navy.js'
import {rank,talent,learn} from '../shared/officers.js'
import {cloakPower,focusPower} from '../shared/ladder.js'
import {will} from '../shared/will.js'
import {refuge} from '../shared/encounters.js'
import {pilotCourse} from './rightOfWay.js'
import {trafficNear} from './marine.js'
import {anchorEscort,castEscort,layEscort,limpHome} from './flotilla.js'

// Record the lead ship's keel, including the approach to each bend. Distance
// along it works even when ships of very different lengths round the same point.
const wakes=new WeakMap(),pilots=new WeakMap()
function wake(s){
 let path=wakes.get(s)
 if(!path||path.uid!==s.uid||range(path.at(-1),s)>80){
  path=[];path.uid=s.uid;wakes.set(s,path)
 }
 const last=path.at(-1),d=last?range(s,last):0
 if(!last||d>=3){
  path.push({x:s.x,z:s.z,yaw:s.yaw,run:(last?.run||0)+d})
  if(path.length>800)path.shift()
 }
 return path
}
function station(path,s,gap){
 const last=path.at(-1),at=last.run+range(s,last)-gap
 let i=path.length-1
 while(i&&path[i-1].run>at)i--
 const a=path[i]
 if(!i)return {...offset(a,0,a.run-at),yaw:a.yaw}
 const b=path[i-1],k=(a.run-at)/(a.run-b.run)
 return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,yaw:bearing(b,a)}
}
function clearWay(chart,s,dest,h,job,now){
 const {path}=job
 const need=draught(h)
 if(channel(chart,s,dest,need,4)){job.route=null;return dest}
 // Take the furthest visible mark on the same wake. Never follow a
 // shallow pilot across a bar that this ship cannot cross.
 let best,score=Infinity
 for(let i=path.length-1;i>=0;i--){
  const q=path[i],d=range(s,q)
  if(d<5||d>88||range(q,dest)>=Math.min(score,range(s,dest)))continue
  if(channel(chart,s,q,need,3)){best=q;score=range(q,dest)}
 }
 if(best)return best
 // A deep ship can have a different fairway from the boat ahead.
 // Reuse the chart's pilot, and wait if even that passage is closed.
 if(job.route&&range(job.route.at(-1),dest)>100)job.route=null
 if(!job.route&&!(job.retry>now)&&range(s,dest)<900){
  job.retry=now+9
  if(chart.height(dest.x,dest.z)<=-need){
   const route=plot(chart,s,dest,h)
   if(route.length)job.route=route
  }
 }
 const route=job.route
 if(!route)return
 while(route.length>1&&range(route[0],s)<12&&channel(chart,s,route[1],need,3))route.shift()
 if(channel(chart,s,route[0],need,3))return route[0]
 job.route=null
}
const wait=(s,why)=>{anchorEscort(s);s.tactic=why}
export function flotilla(world,players){
 const boats=[]
 for(const p of world.active.values()){
  const s=p.ship
  if(!p.ships?.length)continue
  let path,gap=0
  for(const o of p.ships){
   if(!o.escort)continue
   if(p.mate||!players.includes(s)||p.travel||s.lost||p.down||p.soar){
    if(o.board){
     const enemy=world.w.fleet.enemies.find(e=>e.lock===o.id)
     if(enemy)enemy.lock=0
     o.board=null
    }
    wait(o,'At anchor');continue
   }
   if(!path){gap=hulls[s.hull].L/2;path=wake(s)}
   const h=hulls[o.hull]
   const station=gap+h.L/2+(talent(o,'captain',5)===0?10:talent(o,'captain',5)===1?24:16)
   gap=station+h.L/2
   let job=pilots.get(o)
   if(!job){job={};pilots.set(o,job)}
   if(!o.active){
    if(job.again>world.w.time)continue
    job.again=world.w.time+3
    if(!castEscort(world,p,o,station)){o.tactic='Waiting';continue}
   }
   Object.assign(job,{lead:s,path,gap:station})
   boats.push(o)
  }
 }
 return boats
}
export function beaten(world,s){
 if(!s.escort||s.hp>0)return
 const p=world.active.get(s.escort)
 const foe=s.board&&world.w.fleet.enemies.find(e=>e.lock===s.id)
 if(foe)foe.lock=0
 s.board=null
 layEscort(s)
 Object.assign(s,{limp:true,hp:1,rig:12,fire:0,flood:0,repair:0,crew:Math.max(1,s.crew)})
 limpHome(world,p,s)
}
// All captains see the same state of an enemy before she moves.
const targets=new WeakMap()
function target(w,e){
 let value=targets.get(e)
 if(value?.time!==w.w.time){
  value={time:w.w.time,sheltered:refuge(w,e,true),struck:boardable(e)}
  targets.set(e,value)
 }
 return value
}
export function escortOrders(w,s){
 const job=pilots.get(s),{lead,path,gap}=job,now=w.w.time
 const action=s.signal,board=action==='Board',attack=action==='Attack',defend=action==='Defend'
 const chart=w.atlas
 let dest,pace=lead.speed
 s.tactic=action
 if(s.fire&&talent(s,'captain',10)===0&&action!=='Retreat'){s.signal='Retreat';delete s.mark}
 if(s.aimAt&&s.aimAt<now-1)s.aimAt=0
 if(action==='Hold'||action==='Retreat'){
  if(!s.mark&&action==='Retreat'){
   const foe=nearest(s,w.w.fleet.enemies.filter(e=>!e.quiet&&e.hp>0))
   s.mark=offset(foe?{...s,yaw:bearing(s,foe)}:lead,0,gap+160)
  }
  if(!s.mark||range(s,s.mark)<6)return wait(s,'At anchor')
  dest=s.mark;pace=0
 }
 const enemies=w.w.fleet.enemies
 const cover=defend&&s.mark||lead
 const foe=(attack||board||defend)&&!refuge(w,s,true)&&!refuge(w,lead,true)&&nearest(s,enemies.filter(e=>
  e.hp>0&&!e.merchant&&!e.iced&&!e.lock&&!e.passed&&range(lead,e)<560&&!target(w,e).sheltered&&
  (!s.quarry||e.id===s.quarry)&&(!defend||range(e,cover)<205&&!e.quiet)&&
  (board?target(w,e).struck&&!flagship(e):!target(w,e).struck)&&(!e.quiet||s.quarry===e.id)))
 if(foe&&!board){s.anchor=false;return foe}
 s.aimAt=0
 if(foe){dest=foe;pace=0}
 else if((attack||board||defend)&&s.mark){dest=s.mark;pace=0}
 if(foe&&range(s,foe)<55){wait(s,'Hooks ready');return foe}
 const at=dest?null:station(path,lead,gap)
 dest??=at
 if(range(s,dest)<4&&pace<.5)return wait(s,'At anchor')
 const h=specs(s)
 if(dest===at&&range(s,at)>45){
  // Lead through bends by a few seconds, without cutting straight
  // from the inside bank to the outside of the next reach.
  let best=range(s,at)
  for(let i=path.length-1;i>=0;i--){
   const q=path[i],d=range(q,s)
   if(q.run>path.at(-1).run-gap||d>40||d<14)continue
   const score=range(q,at)
   if(score<best){best=score;dest=q;pace=12}
  }
 }
 const mark=clearWay(chart,s,dest,h,job,now)
 if(!mark)return wait(s,'Waiting for depth')
 const d=range(s,mark),slow=mark===at&&d<12
 const course=slow?at.yaw:bearing(s,mark)
 const speed=slow?pace+Math.cos(bearing(s,mark)-course)*d*.45:Math.max(0,pace)+d*.38
 s.sail=speed<.55?0:Math.min(3,Math.ceil(speed*3/h.speed))
 s.anchor=false;s.oars=0
 return {course,speed,h}
}
// Both watches use the pier pilot's passing rule. Ships following the
// same keel slow in line instead of overtaking at a bend.
export function escortHelm(w,s,h,course,speed,ships){
 const need=draught(h),traffic=w.atlas.source?trafficNear(w,s):[]
 const avoid=pilotCourse(w.atlas,s,h,course,traffic,need)
 let limit=Math.min(speed,avoid?.limit??Infinity)
 const yaw=course+(avoid?.turn||0)
 for(const b of ships){
  if(b===s||b.hp<=0||range(s,b)>110)continue
  const r=(h.L+hulls[b.hull].L)*.5+4,d=range(s,b),a=wrap(bearing(s,b)-s.yaw)
  if(Math.cos(a)<0||Math.abs(d*Math.sin(a))>r)continue
  const other=b.speed*Math.cos(b.yaw-s.yaw)
  limit=Math.min(limit,Math.max(0,Math.max(0,other)+.48*(d-r)))
 }
 const error=wrap(yaw-s.yaw)
 const cap=Math.max(0,1.1-Math.abs(error)*1.1)
 const {lead,gap}=pilots.get(s)
 // Fast passage compresses open water for the whole line. Never jump
 // past a turn, the stern ahead or a boat waiting in the channel.
 let warp=1
 if(s.signal==='Follow'&&lead.warp>1&&!avoid&&Math.abs(error)<.2){
  const slack=Math.max(0,range(s,lead)-gap)
  let room=slack+5
  for(const b of ships)if(b!==s&&b.hp>0&&Math.cos(bearing(s,b)-s.yaw)>0)
   room=Math.min(room,range(s,b)-(h.L+hulls[b.hull].L)/2-4)
  warp=Math.max(1,Math.min(lead.warp*1.25,room*10/Math.max(1,s.speed+1)))
 }
 return {warp,helm:clamp(error*2.35-.62*s.turn,-1,1),limit:Math.min(limit,h.speed*cap),traffic}
}
export function watchWork(w,s,h,dt){
 const o=s.officers
 if(!o)return
 const now=w.w.time
 if(o.captain){
  if(!s.anchor&&s.speed>0)learn(s,'captain',s.speed*dt/130)
  if(talent(s,'captain',10)===1&&!s.brace&&w.w.fleet.enemies.some(e=>e.chasing===s.id&&e.aimAt>now&&e.aimAt<now+.42))s.brace=9
 }
 if(o.quartermaster&&s.goods&&s.speed>0&&!s.anchor&&(s.bill||Object.values(s.goods).some(n=>n>0)))learn(s,'quartermaster',s.speed*dt/100)
 if(o.bosun){
  const before=s.rig+s.hp+s.fire+s.flood,choice=talent(s,'bosun',5),chief=talent(s,'bosun',10)
  if(chief===0)s.fire=Math.max(0,s.fire-dt)
  if(chief===1&&s.flood){const n=Math.min(s.flood,dt);s.flood-=n;s.hp=Math.min(h.hp,s.hp+n)}
  if(now-(s.hitAt||0)>7&&!s.fire){
   const work=dt*(.14+o.bosun.level*.05)
   if(choice!==0||s.rig>=100)s.hp=Math.min(h.hp,s.hp+work)
   if(choice!==1||s.hp>=h.hp)s.rig=Math.min(100,s.rig+work)
  }
  learn(s,'bosun',Math.abs(before-s.rig-s.hp-s.fire-s.flood)*.7)
 }
 if(!o.mage||s.fire||s.hitAt>now-5||Math.floor(now/7)===Math.floor((now-dt)/7))return
 const captain=w.active.get(s.id),heal=p=>{
  if(!p||p.travel||p.hp<=0||p.hp>=maxHealth(p))return false
  p.hp=Math.min(maxHealth(p),p.hp+rank(s,'mage')+2);learn(s,'mage',2);return true
 }
 if(talent(s,'mage',5)===0&&s.crew<h.hands||!heal(captain)&&s.crew<h.hands){s.crew++;learn(s,'mage',4)}
 if(talent(s,'mage',10)===1)for(const p of w.active.values())if(p!==captain&&p.ship===s)heal(p)
 if(captain&&!captain.travel){
  const pool=will(captain)
  if(pool.awake&&pool.now<pool.max){
   const focus=focusPower(captain),cloak=cloakPower(captain)
   const restored=1+rank(s,'mage')*.35+(talent(s,'mage',10)===0?4:0)
   captain.will=Math.min(pool.max,pool.now+restored*(1+cloak.power)/focus.thrift)
   learn(s,'mage',1)
  }
 }
}
