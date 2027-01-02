import {crowns,plusCoin} from '../shared/purse.js'
import {roadMeeting} from '../shared/encounters.js'
import {roadCompany,riderAt} from '../shared/roadPeople.js'
import {absent} from '../shared/citizens.js'
import {crossings,clearSpan,roadLines} from '../shared/roads.js'
import {around,whereAt,craft} from '../shared/traffic.js'
import {escapeTime} from '../shared/marine.js'
import {galleyAt,ships,hull as galley} from '../shared/galleys.js'
import {hull as skiff} from '../shared/skiffs.js'
import {hulls} from '../shared/navy.js'
import {shipsOf} from './flotilla.js'
import {airDraft} from '../shared/fending.js'
import {opening,liftRoom,passage,position,raised,bridgeStates,setBridges} from '../shared/bridgePlan.js'
import {reportCrime} from './reputation.js'
import {leaveLoot} from './loot.js'
import {armed} from '../shared/justice.js'
import {give,exchange} from './goods.js'
import {seasonAt} from '../shared/season.js'
import {travellers,wares,waiting,elapsed,byRoad,walkingLane,roadsHere,progress,station,livery} from '../shared/wayfarers.js'
import {machines,wrap,travelSeat,vehicle} from '../shared/transport.js'
import {overlap} from '../shared/bodies.js'
import {siteBlocked} from '../shared/sites.js'
const {abs,sin,cos,min,max,sqrt}=Math
const near=(p,q,r)=>abs(p.x-q.x)<r&&abs(p.z-q.z)<r&&(p.x-q.x)**2+(p.z-q.z)**2<r*r
const body=v=>v.kind==='walk'?{...v,kind:'horse'}:v
const blocked=(v,others,skip)=>others.some(o=>o!==skip&&o!==v&&near(v,o,10)&&abs(v.y-o.y)<3&&overlap(body(v),body(o),.08))
export function start(j,t,delay=0){
 const phase=progress(j,t,delay),lane=walkingLane(j,t-delay),v=station(j,phase,lane)
 Object.assign(v,{id:j.id,kind:j.kind,look:livery(j),v:waiting(j,t-delay)?0:j.speed,stop:waiting(j,t-delay),turn:0})
 return {j,v,phase,delay,lane,pass:0}
}
export const traffic=world=>Array.from(world.traffic?.values()||[],a=>a.v)
export function saveTraffic(world){
 for(const [id,a] of world.traffic||[])remember(world.w,id,a)
}
function remember(w,id,a){
 ;(w.roadTime??={})[id]=a.delay
 if(a.lane!==1)(w.roadSide??={})[id]=[a.lane,w.time]
 else if(w.roadSide)delete w.roadSide[id]
}
function scout(world,eyes,vehicles){
 const live=world.traffic,w=world.w
 const roads=new Set(),hidden=new Set()
 for(const p of eyes)for(const road of roadsHere(p))roads.add(road)
 for(const road of roads)for(const j of byRoad.get(road)){
  if(live.has(j.id))continue
  const b=w.roadBook?.[j.id]
  if(b?.gone>w.time)continue
  if(b?.gone&&b.hp===0)continue
  if(b?.gone)delete w.roadBook[j.id]
  const delay=w.roadTime?.[j.id]||0
  const a=start(j,w.time,delay),v=a.v
  if(crossings.some(o=>road===o.road&&abs(v.at-o.at-o.mid)<o.radius+10&&opening(w,o).blocked))continue
  if(!roadMeeting(j,w.time,v,eyes))continue
  const side=w.roadSide?.[j.id]
  if(side){
   a.lane=1+(side[0]-1)*max(0,1-(w.time-side[1])/2)
   station(j,a.phase,a.lane,v)
  }
  // A late change of weather cannot put a new cart under someone's nose.
  if(world.hiddenTraffic?.has(j.id)&&eyes.some(p=>near(v,p,235))||blocked(v,vehicles)||siteBlocked(v.x,v.y,v.z,w.province.sites)){
   hidden.add(j.id);continue
  }
  sync(a,w)
  live.set(j.id,a);vehicles.push(v)
 }
 world.hiddenTraffic=hidden
}
const ahead={},next={}
export function advance(a,others,feet,w,dt){
 const {v,j}=a,s=sin(v.yaw),c=cos(v.yaw),spec=machines[v.kind]||machines.horse
 const local=w.time-dt-a.delay
 const wait=waiting(j,local)
 v.stop=wait
 if(wait>.001||a.pause>w.time||v.need&&j.role==='axle'){
  v.turn=v.v=0
  v.roll=v.broken?.075:0
  if(wait<=.001)a.delay+=dt
  return
 }
 station(j,a.phase+max(9,v.v*1.6),1,ahead)
 let speed=j.speed*min((v.bridge||ahead.bridge)?.68:1,.29+v.end*.08,1/(1+1.9*abs(wrap(ahead.yaw-v.yaw))))
 if(a.run>w.time||v.need&&j.role==='bolted')speed=min(v.kind==='walk'?3.6:16,speed*2.1)
 let clear=true,slower=false,room=Infinity,shy=false
 for(const o of crossings)if(j.road===o.road){
  room=min(room,liftRoom(o,v.at-o.at,v.dir,w)-spec.front-1)
 }
 for(const o of others){
  if(o===v||!near(v,o,78)||abs(o.y-v.y)>7)continue
  const dx=o.x-v.x,dz=o.z-v.z,f=dx*s-dz*c,r=dx*c+dz*s
  if(f< -10||abs(r)>5)continue
  if(r< -1.05||cos(o.yaw-v.yaw)<0&&f>0)clear=false
  if(f<0)continue
  if(v.kind==='walk'&&o.kind!=='walk'&&f<15&&(o.v||0)>.5)shy=true
  if(abs(r)>spec.width+(machines[o.kind]?.width||1)+.12)continue
  const gap=f-spec.front-(machines[o.kind]?.back||2)-1
  if(gap<room){
   room=gap;slower=gap<21&&(o.v||0)<speed-.7&&cos(o.yaw-v.yaw)>.72
  }
 }
 if(!v.bridge&&!ahead.bridge&&roadLines[j.road][2]>3&&clear&&slower&&v.end>45)a.pass=w.time+5
 if(!clear||v.bridge||ahead.bridge)a.pass=0
 for(const o of feet){
  if(!near(v,o,28)||abs(o.y-v.y)>3)continue
  const x=o.x-v.x,z=o.z-v.z,f=x*s-z*c
  if(f>0&&abs(x*c+z*s)<spec.width+.53)room=min(room,f-spec.front-1.5)
 }
 if(room<1.8){
  if(!v.call||w.time-v.call>14)v.call=w.time
 }
 speed=min(speed,sqrt(max(0,room)*6))
 const pace=max(0,v.v+min(2*dt,max(-5*dt,speed-v.v)))
 const d=min(pace*dt,max(0,room),j.period?max(0,elapsed(j,local+dt)-elapsed(j,local))*j.speed:Infinity)
 const lane=a.pass>w.time?-1:shy?v.kind==='walk'?1.75:1.28:walkingLane(j,local+d/j.speed)
 const side=a.lane+min(1.35*dt,max(-1.35*dt,lane-a.lane))
 station(j,a.phase+d,side,next)
 next.kind=v.kind
 if(blocked(next,others,v)||siteBlocked(next.x,next.y,next.z,w.province.sites)){
  // On foot there is always the ditch.
  if(v.kind==='walk'&&!a.v.stop){station(j,a.phase,side,next);if(!blocked(next,others,v)){a.lane=side;Object.assign(v,next)}}
  v.v=0;v.turn=0;a.delay+=dt;return
 }
 v.turn=wrap(next.yaw-v.yaw)/dt;v.steer=max(-.44,min(.44,v.turn*.5))
 Object.assign(v,next);v.v=d/dt
 a.phase+=d;a.delay+=dt-d/j.speed;a.lane=side
}
// The local fishing craft are drawn from the same timetable at both
// ends of the wire. Their mastheads are measured above the waterline.
const spars={yawl:8.1,barge:9.22,raft:7.6,racer:7.6,packet:10.2,trader:14.6}
const keepers=new WeakMap(),notice=20
export function tickBridges(world){
 const w=world.w,now=w.time
 let keep=keepers.get(world)
 if(!keep){
  keep=crossings.map(o=>({o,clear:0,boats:[],next:0}))
  keepers.set(world,keep)
  setBridges(w,{})
 }
 // Traffic and the navy can advance together or separately. Run the
 // keeper once at this instant, before the first of them moves.
 if(keep.time===now)return
 keep.time=now
 const motors=bridgeStates(w)
 for(const k of keep)k.eta=Infinity
 function vessel(s){
  const h=hulls[s.hull]
  if(!h||s.hp<=0||s.waiting)return
  for(const k of keep){
   const o=k.o
   if(!near(s,o,80+max(42,abs(s.speed||0)*(s.warp||1))*notice))continue
   k.eta=min(k.eta,passage(o,s,h,airDraft(h)))
  }
 }
 for(const [,s] of shipsOf(world)){
  vessel(s)
  const calls=world.deliveries?.[s.uid]?.calls
  if(calls)for(const c of calls)if(now<=c.until)for(const k of keep){
   if(k.o.id===c.id)k.eta=min(k.eta,max(0,c.at-now))
  }
 }
 for(const s of w.fleet?.enemies||[])vessel(s)
 for(const k of keep){
  const {o}=k,id=o.id,m=motors[id]
  const t=position(m,now)
  // No need to generate boat routes across the province for a remote
  // bridge. Look well past the distance where a ship can first be seen.
  if(now>=k.next){
   k.next=now+.5
   k.boats.length=0
   if(world.atlas?.ports&&[...world.active.values()].some(p=>(p.travel||p.ship)&&near(p.travel||p.ship,o,1350)))around(world.atlas,now,o.x,o.z,235,k.boats)
  }
  for(const boat of k.boats){
   const h=craft[boat.k],d=w.province.damageAtSea?.['t'+boat.id]
   if(!spars[boat.k]||d?.seized||d?.plundered||d?.sunk!=null)continue
   const q=w.province.yielding?.[boat.id]||whereAt(boat,escapeTime(d,now))
   if(!q.gone&&near(q,o,215))k.eta=min(k.eta,passage(o,q,h,spars[boat.k]))
  }
  // The scheduled galleys are independent of packet traffic. Look
  // ahead around their bends, including a late or commandeered ship.
  if(world.atlas?.ports&&now>=(k.check??0)){
   k.check=now+.5
   k.arrival=Infinity
   for(const s of ships){
    if(w.province.damageAtSea?.['s'+s.id]?.sunk!=null)continue
    const state=w.province.galley?.[s.id],q=galleyAt(world.atlas,s,now,state)
    if(!near(q,o,500))continue
    for(let d=0;d<=notice;d+=2){
     if(d)galleyAt(world.atlas,s,now+d,state,q)
     const eta=passage(o,q,galley,15)
     if(eta<=2||d===0&&state?.drive){
      k.arrival=min(k.arrival,now+d+eta)
      break
     }
    }
   }
  }
  k.eta=min(k.eta,max(0,(k.arrival??Infinity)-now))
  // Even a skiff may need headroom at a low crossing.
  if(o.clearance<1.45)for(const q of Object.values(w.province.skiffs||{})){
   if(!q.y&&near(q,o,245))k.eta=min(k.eta,passage(o,{...q,speed:q.v},skiff,1.45))
  }
  const call=k.eta<=notice
  if(!m&&!call)continue
  if(call)k.clear=now+4
  // Keep the motor on its brake after the first arm comes down. Even
  // a late snapshot cannot predict an opening with a horse on the deck.
  const state=opening(w,o)
  let hold=false
  function passenger(q,a){
   if(!q||!near(q,o,60)||q.ride)return
   const spot=clearSpan(o,q,state,a&&q.at)
   if(!spot)return
   if(a){
    // A scheduled carriage must resume at its new place on the road.
    const step=(spot-q.at)*q.dir
    a.phase+=step;a.delay-=step/a.j.speed
    station(a.j,a.phase,a.lane,q)
    q.v=q.turn=0
   }
   hold=true
  }
  for(const p of world.active.values())passenger(p.travel)
  for(const v of Object.values(w.province.vehicles||{}))passenger(v)
  for(const a of world.traffic?.values()||[])passenger(a.v,a)
  if(hold)for(const p of world.active.values()){
   const q=p.travel,v=q?.ride&&w.province.vehicles?.[q.ride]
   if(v&&near(v,o,60))Object.assign(q,travelSeat(v,q.passenger))
  }
  hold=hold&&t<1&&(now<k.clear||!!m?.hold)
  let rate=hold||now<k.clear?1:-1
  if(rate>0&&call&&!hold&&t>=1){
   // A turn into the cut, or a ship newly visible after a clock jump,
   // can give the keeper less warning than a straight approach.
   rate=max(1,(raised-t)/max(.15,k.eta-.6))
  }
  if(rate<0&&t===0){delete motors[id];continue}
  if(!m||m.hold!==hold||Math.sign(m.rate)!==Math.sign(rate)||rate>m.rate+.05){
   motors[id]={at:t,since:now,rate,hold}
   if(rate>0&&(!m||m.rate<0))for(const p of world.active.values()){
    if((p.travel||p.ship)&&near(p.travel||p.ship,o,620))world.msg('Bridge opening for ships','bell-ship',p.id)
   }
  }
 }
}
export function tickTraffic(world){
 tickBridges(world)
 const w=world.w,live=world.traffic??=new Map(),eyes=[],feet=[]
 for(const p of world.active.values())if(p.travel){
  eyes.push(p.travel)
  if(!p.travel.ride)feet.push(p.travel)
 }
 if(world.beats%10===0&&w.roadBook&&!world.alone){
  for(const id in w.roadBook){
   const b=w.roadBook[id]
   if(!b.gone||b.hp!==0)continue
   const body=w.province.bodies?.find(o=>o.actor===Number(id))
   if(body&&b.gone>w.time&&eyes.some(q=>near(q,body,110)))continue
   if(body){
    w.province.bodies.splice(w.province.bodies.indexOf(body),1)
    const bag=w.province.loot?.find(o=>o.id===body.id)
    if(bag){delete bag.body;bag.until=b.gone}
   }
   // Someone may have ridden off on it. Never take it back.
   const ride=w.province.vehicles?.[b.parked]
   if(ride?.roadside&&!ride.owner&&!occupied(world,ride)&&!eyes.some(q=>near(q,ride,110)))delete w.province.vehicles[b.parked]
   if(b.gone<=w.time)delete w.roadBook[id]
   else{b.hp=57;delete b.gone;delete b.parked}
  }
 }
 if(!live.size&&!eyes.length)return
 const vehicles=Object.values(w.province.vehicles||{})
 for(const [id,a] of live){
  if(!eyes.some(p=>near(a.v,p,300))){
   remember(w,id,a);live.delete(id);continue
  }
  vehicles.push(a.v)
 }
 for(const a of live.values()){
  const v=a.v
  if(crossings.some(o=>a.j.road===o.road&&abs(v.at-o.at-o.mid)<o.radius+5&&bridgeStates(w)?.[o.id]?.hold)){
   v.turn=v.v=0;a.delay+=.1;continue
  }
  sync(a,w)
  advance(a,vehicles,feet,w,.1)
 }
 if(world.beats%5===0)scout(world,eyes,vehicles)
 const snow=seasonAt(w).snow>.55
 for(const {v,j} of live.values()){
  v.onIce=snow&&!!machines[v.kind]?.team
  v.snow=snow
 }
 for(const p of world.active.values())if(p.travel?.ride<0){
  const v=live.get(p.travel.ride)?.v
  if(v)Object.assign(p.travel,travelSeat(v,p.travel.passenger))
  else{delete p.travel.ride;delete p.travel.passenger}
 }
}

export function wayAction(world,p,m){
 const a=world.traffic?.get(m.id),q=p.travel
 if(!a||!q||p.down||q.ride||q.swim||p.hp<=0||p.flight||p.soar||!near(a.v,q,6)||abs(q.y-a.v.y)>3)return
 const {v,j}=a,w=world.w,who=travellers.get(j.role)
 if(['hold','rob','take'].includes(m.op))return robbed(world,p,a,m.op)
 if(v.need&&(m.op==='mend'&&j.role==='axle'||m.op==='calm'&&j.role==='bolted')){
  const b=record(w,j)
  if(b.helped)return
  if(!exchange(p,m.op==='mend'?{wood:1}:{},{gold:3}))return world.msg('You need one timber.','',p.id)
  b.helped=true;v.need=false;a.run=0;a.pause=w.time+3
  return world.msg((m.op==='mend'?'Axle mended':'Mare settled')+' · +'+crowns(3),m.op==='mend'?'hammer':'horse',p.id)
 }
 if(m.op==='talk'){
  if(v.talking&&v.talking.at+9>w.time&&v.talking.by!==p.id)return world.msg(who.name+' is already speaking to someone.','',p.id)
  v.talking={by:p.id,at:w.time}
  if(j.role!=='carrier'){a.pause=w.time+9;v.v=0}
  return
 }
 if(m.op==='buy'&&wares[j.role]&&v.v<.3){
  const [item,gold]=wares[j.role]
  const b=record(w,j)
  if(!b.goods[item])return world.msg('Sold out.','',p.id)
  if(!exchange(p,{gold},{[item]:1}))return world.msg('Check your purse and pack.','',p.id)
  b.goods.gold=plusCoin(b.goods.gold,gold);b.goods[item]--;sync(a,w)
  world.msg(who.name+' · '+item+' · −'+crowns(gold),'coin',p.id)
 }
}

// One purse and one load. A sale, a robbery and a search of the body
// all draw from the same account, even after the lake is put away.
function record(w,j){
 const book=w.roadBook??={}
 if(!book[j.id]){
  const item=wares[j.role]?.[0]||({hunter:'furs',timber:'wood',hay:'grain',milk:'food',eggs:'food',healer:'dressing',laundry:'cloth'})[j.role]
  const goods={gold:j.seed%7+2}
  if(item)goods[item]=wares[j.role]?5:2
  book[j.id]={goods,hp:57}
 }
 return book[j.id]
}
function sync(a,w){
 const {j,v}=a,b=w.roadBook?.[j.id]
 if(v.talking&&v.talking.at+9<=w.time)delete v.talking
 v.hurt=b?.hp<57
 if(v.hurt)v.hp=b.hp;else delete v.hp
 v.empty=!!b?.robbed
 v.short=!!(wares[j.role]&&b&&!b.goods[wares[j.role][0]])
 v.need=!b?.helped&&(j.role==='axle'||j.role==='bolted')
 v.broken=v.need&&j.role==='axle'
 v.hands=a.hands>w.time
 if(!v.hands)delete v.heldBy
}
function report(world,p,a,crime){
 const {v,j}=a,w=world.w
 const witnessed=j.role==='pair'||j.role==='patrol'||j.role==='minstrels'||j.role==='children'||
  [...world.traffic.values()].some(o=>o!==a&&near(o.v,v,55))||
  [...world.active.values()].some(o=>o!==p&&o.travel&&near(o.travel,v,45))||
  w.province.justice?.guards?.some(o=>near(v,o,45))
 if(crime!=='killing'||witnessed){
  reportCrime(world,p,v,crime,crime==='killing'?32:crime==='threat'?6:12,crime==='killing'?3:2)
  if(witnessed&&p.justice){p.justice.pursuit=true;p.justice.grace=w.time+2.4}
 }
}
function robbed(world,p,a,op){
 const {w}=world,{v,j}=a
 if(!near(v,p.travel,4.8)||op==='hold'&&!armed(p))return
 const b=record(w,j)
 if(op==='hold'){
  if(a.hands>w.time&&a.by)return
  delete v.talking
  a.pause=a.hands=w.time+18
  a.by=v.heldBy=p.id;v.v=0;v.hands=true
  report(world,p,a,'threat')
  return
 }
 if(!(a.hands>w.time)||a.by!==p.id)return
 if(op==='rob'&&!b.robbed){
  if(!give(p,b.goods))return world.msg('Make room in your pack.','',p.id)
  const list=Object.entries(b.goods).map(([k,n])=>k==='gold'?crowns(n):n+' '+k)
  b.goods={};b.robbed=v.empty=true
  report(world,p,a,'assault')
  world.msg('Taken · '+list.join(' · '),'coin',p.id)
 }
 if(op==='take'&&machines[v.kind]){
  if(occupied(world,v))return world.msg('There are still passengers aboard.','',p.id)
  report(world,p,a,'assault')
  abandon(world,a,b,p.id)
  world.msg('Taken · '+machines[v.kind].name,'',p.id)
 }
}
const occupied=(world,v)=>[...world.active.values()].some(p=>p.travel?.ride===v.id)
function abandon(world,a,b,owner){
 const {w}=world,{j,v}=a
 b.gone=w.time+2400
 world.traffic.delete(j.id)
 if(!machines[v.kind])return
 const id=++w.serial,parked=vehicle(id,v.kind,owner,v)
 Object.assign(parked,{look:v.look,name:travellers.get(j.role).title,roadside:!owner})
 if(!owner)b.parked=id
 w.province.vehicles[id]=parked
 for(const p of world.active.values())if(p.travel?.ride===v.id){
  p.travel.ride=id
  world.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:false})
 }
}
export function roadTargets(world,p,part='drivers'){
 const out=[]
 for(const {j,v} of world?.traffic?.values()||[]){
  if(!near(v,p,240))continue
  for(const [i,o] of roadCompany(j).entries()){
   if(absent(world.w,o.key))continue
   if(i||o.kid){
    if(part!=='drivers')out.push(riderAt(v,o))
   }else if(part!=='company')out.push({...riderAt(v,o),id:j.id,roadParty:true,hp:min(57,world.w.roadBook?.[j.id]?.hp??57),kind:'settler'})
  }
 }
 return out
}
export function fright(world,q){
 for(const a of world?.traffic?.values()||[])if(near(a.v,q,68)){
  if(a.hands>world.w.time)continue
  delete a.v.talking
  a.pause=0
  if(a.j.seed%4===0&&a.j.kind!=='horse')a.pause=a.hands=world.w.time+6
  else a.run=world.w.time+8
 }
}
export function hitRoad(world,e,source,n,wound,kind,warning){
 const p=world.active.get(source.id),a=world.traffic?.get(e.id)
 if(!p||!a||!(n>0))return
 const {v,j}=a,w=world.w,b=record(w,j)
 if(!b.hp)return
 delete v.talking
 e.hp=v.hp=b.hp=max(0,min(57,b.hp)-n)
 if(wound)v.wound=wound
 if(!warning&&kind!=='ram')report(world,p,a,b.hp?'assault':'killing')
 if(b.hp){a.run=w.time+8;v.hurt=true;return}
 const who=travellers.get(j.role)
 leaveLoot(world,{id:j.id,wound,x:v.x,y:v.y,z:v.z,angle:-v.yaw,name:who.name,civilian:true,seed:j.seed,as:who.sex==='f'?'goodwife':'docker'},b.goods)
 b.goods={}
 abandon(world,a,b,0)
}
