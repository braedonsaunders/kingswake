import {rescued,castaways} from './clanWars.js'
import {muster,station,passengerAt} from '../shared/galleyCrew.js'
import {roster,floorY} from '../shared/galleyLife.js'
import {shipsOf} from './flotilla.js'
import {berthKey} from '../shared/flotilla.js'
import {district} from '../shared/streets.js'
import {craftOf,around,whereAt,boatById,day} from '../shared/traffic.js'
import {ships,galleyAt,shipOf} from '../shared/galleys.js'
import {vesselOf} from '../shared/barges.js'
import {near as skiffs} from '../shared/skiffs.js'
import {specs} from '../shared/navy.js'
import {wreck,escapeTime,hullHit,survivors} from '../shared/marine.js'
import {peopleNear} from './citizens.js'
import {reportCrime} from './reputation.js'
import {getaways,hurtBoat} from './getaway.js'

const {hypot,abs,sin,cos,ceil}=Math
const cache=new WeakMap()
export function trafficNear(world,q){
 const {w,atlas}=world,v=w.province
 let recent=cache.get(world)
 if(recent&&recent.time===w.time&&hypot(q.x-recent.x,q.z-recent.z)<210)return recent.list
 const list=[],add=(key,s,type,c,extra={})=>{
  if(!s||hypot(q.x-s.x,q.z-s.z)>880)return
  const d=wreck(v,key)
  if(d?.sunk!=null||d?.seized||d?.plundered)return
  list.push({key,type,speed:s.speed??s.v??0,x:s.x,y:s.y||0,z:s.z,yaw:s.yaw,L:c.L,B:c.B,H:c.H||Math.min(4,.9+c.B*.45),name:c.name,crew:c.crew||0,leg:s.leg,...extra})
 }
 const boats=around(atlas,w.time,q.x,q.z,860)
 for(const h of v.holds||[])for(const [id,line] of Object.entries(v.hearths[h.id].lines||{}))if(line.go)boats.push(vesselOf(id,line))
 // Detours can leave a boat several cells behind its timetable.
 for(const id in v.yielding){
  const at=v.yielding[id]
  if(hypot(q.x-at.x,q.z-at.z)>880)continue
  const o=boatById(atlas,+id)
  if(o)boats.push(o)
 }
 const ids=new Set()
 for(const o of boats){
  if(ids.has(o.id))continue
  ids.add(o.id)
  const key='t'+o.id
  add(key,Object.assign(whereAt(o,escapeTime(wreck(v,key),w.time)),v.yielding?.[o.id]),o.k,craftOf(o),{own:o.own,seed:o.seed,home:o.a})
 }
 for(const o of ships)add('s'+o.id,galleyAt(atlas,o,w.time,v.galley?.[o.id]),'galley',{L:46,B:12,H:8,name:o.name,crew:12},{id:o.id})
 for(const {s,id} of skiffs(atlas,v,q,900))add('r'+id,s,'rowboat',{L:4.5,B:1.72,H:1.02,name:'Rowing skiff'},{id,of:s.of})
 if(v.hearths)for(const s of getaways(world))if(hypot(q.x-s.x,q.z-s.z)<=880)list.push({...s,H:s.H,leg:undefined})
 const port=atlas.nearest(q.x,q.z)
 if(port&&!port.own&&hypot(q.x-port.x,q.z-port.z)<1100){
  const site=district(atlas.source||atlas,port)
  site.boats.forEach(({x,z,side,rig},i)=>{
   add('p'+port.id+'.'+i,{...site.world(x,z),yaw:site.yaw+(side===1?Math.PI:0)},'harbour',rig?{name:'Fishing yawl',L:7.7,B:2.2}:{name:'Ferry',L:6,B:2.1})
  })
 }
 const occupied=new Set()
 for(const [owner,s] of shipsOf(world)){
  if(!s||s.active||s.hp<=0||occupied.has(berthKey(s)))continue
  occupied.add(berthKey(s))
  add('m'+s.id,s,'moored',{...specs(s),name:s.name},{id:s.id,of:owner.id,hull:s.hull})
 }
 cache.set(world,{time:w.time,x:q.x,z:q.z,list})
 return list
}
export function boatTrace(world,p,a,b,pad=0,galley=true){
 if(!world?.atlas||!world.w.province||!p)return
 let best
 for(const s of trafficNear(world,a)){
  if(!galley&&s.type==='galley'||wreck(world.w.province,s.key)?.sunk!=null)continue
  if(s.type==='rowboat'&&p.travel?.row===s.id||s.type==='moored'&&!s.hull&&p.travel?.aboard&&p.ship?.id===s.id)continue
  if(abs(s.x-a.x)>abs(b.x-a.x)+s.L+pad||abs(s.z-a.z)>abs(b.z-a.z)+s.L+pad)continue
  const u=hullHit(a,b,s,pad)
  if(u!=null&&(!best||u<best.u))best={s,u,x:a.x+(b.x-a.x)*u,y:(a.y||0)+((b.y||0)-(a.y||0))*u,z:a.z+(b.z-a.z)*u}
 }
 return best
}
function cargo(world,s){
 // Private holds and consignments never spill into public salvage.
 if(s.own||s.type==='moored'||s.type==='rowboat')return
 const {w}=world,goods=s.type==='raft'?{wood:12}:s.type==='galley'?{cloth:4,tools:2,food:5}:
  ['trader','pedlar','barge','packet'].includes(s.type)?{cloth:2,grain:4,oil:1}:{fish:2,food:1}
 const off=s.B*.5+1.4
 ;(w.province.loot??=[]).push({id:++w.serial,x:s.x+cos(s.yaw)*off,z:s.z+sin(s.yaw)*off,y:s.y||0,wet:true,by:s.name,goods,until:w.time+day})
}
function aboardAtLoss(world,s,d){
 const {time,province:v}=world.w,id=s.id,b=v.galley?.[id],people=[]
 const add=(key,as,seed,q)=>{
  if(!b?.lost?.includes(key))people.push({as,seed,x:q.x,z:q.z,y:q.y??floorY[q.l]})
 }
 const ship=ships.find(o=>o.id===id)
 if(!ship)return
 for(const [i,m]of muster(id).entries())add(m.key,m.as,ship.n*61+11+i*17,station(id,m,b,time))
 const at=galleyAt(world.atlas,ship,time,b)
 for(const p of roster(id,at,time,{loud:b?.alarm?.until>time}))add(p.i+'/'+p.key,p.as,p.seed,passengerAt(id,p,b,time))
 for(const e of v.enemies)if(e.deck?.id===id&&e.hp>0)people.push({as:'sailor',seed:e.id,x:e.deck.x,z:e.deck.z,y:e.deck.y})
 d.people=people;d.crew=people.length
}
export function abandon(world,s){
 if(!s.crew||!world.w.province)return
 const h=specs(s),now=world.w.time,losses=world.w.province.damageAtSea??={}
 losses['crew'+s.id]={...castaways(world.w,s),type:'crew',crew:s.crew,x:s.x,z:s.z,B:h.B,L:h.L,H:h.H,yaw:s.yaw,side:s.id%2?1:-1,sunk:now,returns:now+90}
}
function evacuate(world,s){
 for(const p of world.active.values()){
  const q=p.travel
  if(!q)continue
  if(!(s.type==='rowboat'&&q.row===s.id||s.type==='galley'&&!q.deck?.hull&&q.deck?.id===s.id||s.type==='moored'&&(q.aboard&&s.id===p.ship.id||q.deck?.visitor===s.id)))continue
  delete q.row;delete q.seat;delete q.deck;delete q.aboard;delete q.gang
  const gap=s.B*.5+2
  Object.assign(q,{x:s.x+cos(s.yaw)*gap,y:(s.y||0)-.59,z:s.z+sin(s.yaw)*gap,swim:true,depth:0})
  p.safe=q.safe=world.w.time+15
  world.emit({type:'expedition',only:p.id,travel:q,district:p.district,atYard:false})
 }
}
function witnessed(world,p,s){
 if(s.crew)return true
 const v=world.w.province
 const close=q=>hypot(s.x-q.x,s.z-q.z)<68
 return s.type==='harbour'&&peopleNear(world,s,48).some(o=>!o.friend&&!o.foe)||
  v.justice?.guards?.some(q=>q.hp>0&&close(q))||trafficNear(world,s).some(q=>q.crew&&close(q))||
  [...world.active.values()].some(o=>o!==p&&close(o.travel||o.ship))
}
// raw: what the same shot does to a person, for the boats where that matters.
export function damageBoat(world,p,hit,n,fire=false,raw,arrow){
 if(!p&&!hit?.pirate||world.alone||!hit||!(n>0))return false
 if(hit.s.type==='raider')return hurtBoat(world,p,hit,n,{raw,fire,arrow,ball:raw===undefined&&n>15})
 const {s}=hit,{w}=world,v=w.province,now=w.time
 const all=v.damageAtSea??={},max=s.type==='galley'?495:s.type==='moored'?225:Math.round(18+s.L*3.8)
 const d=all[s.key]??={max,damage:0,type:s.type,name:s.name,crew:s.crew}
 if(d.sunk!=null)return false
 const first=!(d.hit>now-9)
 if(!(d.fled>now-80))d.fled=now
 Object.assign(d,{x:s.x,y:s.y,z:s.z,yaw:s.yaw,L:s.L,B:s.B,id:s.id,own:s.own,side:(hit.x-s.x)*cos(s.yaw)+(hit.z-s.z)*sin(s.yaw)>0?1:-1,hit:now,by:p?.id||0,returns:now+600})
 if(fire){d.burn=now+12;d.next=now+1}
 d.damage=Math.min(max,d.damage+ceil(n))
 const sink=d.damage>=max
 if(sink){
  d.sunk=now;d.returns=now+(s.type==='rowboat'||s.type==='moored'?120:2*day)
  if(s.type==='galley')aboardAtLoss(world,s,d)
  else d.H=s.H||.9
  cargo(world,s);evacuate(world,s)
 }
 // One volley per gunner. A scrape or another hand's first shot never
 // suppresses a real hit, and the helmsman never inherits a gunner's shot.
 if(p&&!hit.ram&&!hit.accident&&!s.own&&s.type!=='moored'&&!s.of&&
    (sink||!(d.reports?.[p.id]>now-9))&&witnessed(world,p,s)){
  ;(d.reports??={})[p.id]=now
  const victim=s.type==='galley'?{...s,people:shipOf.get(s.id)?.round.people}:s
  reportCrime(world,p,victim,sink?'sinking':'piracy',sink?22:6,sink?3:2)
 }
 if(p&&(first||sink))world.msg(s.name+' · '+(sink?'Sinking':s.crew?'“Get down!”':'Hull hit')+' · '+(max-d.damage)+' / '+max,sink?'splash':'wood',p.id)
 return true
}
export function seaShot(world,shot){
 const p=world.active.get(shot.gunner||shot.id)
 if(!p||!shot.gunner)return false
 const a={x:shot.x,y:shot.alt,z:shot.z}
 const contact=boatTrace(world,p,a,a,.55,false)
 return damageBoat(world,p,contact,shot.dmg,shot.kind==='hot'||shot.kind==='pot')
}
export function tickWrecks(world){
 const {w}=world,all=w.province?.damageAtSea
 if(!all)return
 for(const k in all){
  const d=all[k]
  if(d.seized){
   if(w.fleet.enemies.some(e=>e.hp>0&&e.id===d.seized&&e.merchant===k))continue
   delete d.seized
   if(!d.plundered&&!d.damage){delete all[k];continue}
  }
  if(d.sunk!=null&&d.crew&&!d.rescued&&!d.drowned){
   const age=w.time-d.sunk
   if(age>85)d.drowned=d.crew
   else if(age>(d.people?4:1)){
    const at=survivors(d,w.time)
    for(const p of world.active.values()){
     const s=p.ship
     if(!s?.active||p.travel&&!p.travel.deck?.hull||s.hp<=0||Math.hypot(s.speed,s.sway)>2)continue
     const x=at.x-s.x,z=at.z-s.z,h=specs(s)
     if(abs(x*cos(s.yaw)+z*sin(s.yaw))>h.B*.5+4||abs(z*cos(s.yaw)-x*sin(s.yaw))>h.L*.5+3)continue
     d.rescued=d.crew
     const j=p.justice,t=j?.towns?.[j.port]
     if(t?.level&&!t.word&&d.by!==p.id&&d.type!=='crew'){
      t.word=true;t.witness='crew'
      world.msg('The rescued crew will speak for you. Take their word to the watch.','success',p.id)
     }
     rescued(world,p,d)
     world.msg('Rescued '+d.crew+' from the water.','success',p.id)
     break
    }
   }
  }
  if(d.returns<=w.time){delete all[k];continue}
  if(d.sunk!=null||!d.burn||world.alone)continue
  if(d.burn<=w.time){delete d.burn;continue}
  if(w.time>=d.next){
   d.next=w.time+1
   const p=world.active.get(d.by)
   if(!p)continue
   const s=trafficNear(world,d).find(o=>o.key===k)
   if(s)damageBoat(world,p,{s,x:d.x,z:d.z,accident:true},4)
  }
 }
}
