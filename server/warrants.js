// The Line's cutter and the watch share the same dispatch. No second
// pursuit clock follows a character from one ship to the next.
import {pastChain,territory,watches} from '../shared/justice.js'
import {hulls,range,supply,liveries,draught} from '../shared/navy.js'
import {officer,muster,learn,tales} from '../shared/officers.js'
import {beset} from '../shared/iceHull.js'
import {refuge,inReeds} from '../shared/encounters.js'
import {bearingIce} from '../shared/ice.js'
import {fogAt} from '../shared/fog.js'
import {isNight} from '../shared/talk.js'
import {passes} from './colours.js'

const wings=[
 [],
 ['skiff'],
 ['swift','skiff'],
 ['schooner','swift','mackinaw'],
 ['frigate','brig','swift','mackinaw'],
 ['crown','frigate','heron','brig','swift'],
 ['crown','sovereign','frigate','heron','brig']
]
const names=['The Long Account','Ink Well','Second Bell','Blotter','Fine Print']
const signal=['','One bell','Blue pennant','Yellow pennant','Red pennant','Orange pennant','White pennant']
const cloth=['','','Defend','Hold','Attack','Board','Retreat']
export const frozen=(w,s)=>!!(s.winterCamp||s.boundUntil>w.w.time||bearingIce(w.atlas,s.x,s.z)||beset(w.atlas,hulls[s.hull],s).fast)
function atSea(world,p,s){
 return p&&p.ship===s&&(!p.travel||p.travel.deck?.hull)&&s.active&&s.hp>0&&p.hp>0&&!p.down&&!p.soar&&!p.flight&&
  !s.lift&&!s.pilotage&&!s.racing&&!s.winterCamp&&!p.resting&&!world.alone&&
  pastChain(p)&&!(world.helms.get(s.id)?.calm>world.w.time)
}
export function dispatch(world,players,spawn){
 const {time,fleet}=world.w
 for(const p of world.active.values()){
  const j=p.justice,s=p.ship
  if(!j?.level||world.still.has(p.id)||!s||!players.includes(s)||!atSea(world,p,s)||s.shroud||s.board)continue
  const t=j.towns?.[j.port]
  if(!t?.fine||time<(t.nextSail??j.offenseAt+80)||time<j.grace||s.outsailed?.next>time||
     t.level!==6&&territory(s).id!==t.region||refuge(world,s,true)||frozen(world,s))continue
  const wing=wings[j.level]
  let count=0,waiting=false
  for(const e of fleet.enemies)if(e.hp>0&&range(s,e)<780){
   count++
   if(e.warrant||!e.quiet&&!e.struck)waiting=true
  }
  if(waiting||count>=5)continue
  const port=territory(s),size=Math.min(wing.length,5-count)
  let lead
  for(let i=0;i<size;i++){
   const e=spawn(world,s,false,5,wing[i],null,{i,level:j.level})
   if(!e)continue
   const folk=Object.keys(tales),people=folk[(Math.max(0,folk.indexOf(port.people[0]))+i)%folk.length]
   const name=tales[people][0][0]
   Object.assign(e,{warrant:p.id,quarry:s.id,issuer:j.port,stars:j.level,wing:i,skipper:name,
    name:names[i],quiet:true,hoist:cloth[j.level],flagAt:time+i*.45,signalAt:time,searchAt:time,active:true})
   // A captain can come from any of the seven peoples. Paint comes from a yard.
   e.fit.paint=liveries[people]?people:hulls[e.hull].people
   if(j.level>=4)e.fit.battery='basilisk'
   const officers=muster(e)
   officers.captain=officer(name,people,'Watch')
   learn(e,'captain',j.level*12)
   supply(e)
   lead??=e
  }
  // No deep approach here. The same patrol tries farther along the lane.
  t.nextSail=time+(lead?(j.level===6?65:180):8)
  if(lead)world.msg(signal[j.level]+' · '+lead.skipper+' aboard '+lead.name+' · '+watches[port.id].name,'bell',p.id)
 }
}
// A lookout has to see the right ship. After losing sight, hold the
// last bearing for a few seconds, then stand down the whole watch.
export function warrantSight(world,e,s){
 const p=world.active.get(e.warrant),j=p?.justice,now=world.w.time
 if(!s||s.id!==e.quarry||!atSea(world,p,s)||!j?.level||j.port!==e.issuer||e.withdraw||
   j.level!==6&&territory(s).id!==j.towns[j.port].region||refuge(world,s,true)||frozen(world,s))return 'leave'
 if(!e.checkAt||now>=e.checkAt){
  e.checkAt=now+.4
  const d=range(e,s),fog=fogAt(now,s.x,s.z).inside
  const night=isNight(now),chart=world.atlas
  const reach=(night&&s.unlit?65:e.stars<3?385:e.stars===3?325:night?480:560)*(1-.88*fog)
  // Check the actual line across a point of land. A cutter may pass
  // a bar which turns a frigate back, even under a clear sky.
  const lee=chart.height(s.x,s.z)>-draught(hulls[e.hull])||inReeds(chart,s)
  e.lost=d>reach||lee||passes(world,e,p)||bearingIce(chart,e.x,e.z)
  for(let i=1,n=Math.ceil(d/14);!e.lost&&i<n;i++){
   const u=i/n,x=e.x+(s.x-e.x)*u,z=e.z+(s.z-e.z)*u
   if(chart.height(x,z)>1.5+(1-u)*3)e.lost=true
  }
 }
 if(e.lost||s.shroud&&range(s,e)>28){
  if(now-e.searchAt>(e.stars===6?9:7))return 'leave'
  return 'search'
 }
 j.seaSeen=e.searchAt=now
 // Leave time to heave to or answer with colours.
 if(now-e.signalAt<(e.stars>=5?3:8))return 'hail'
 return 'fight'
}
export function quarter(world,e,s,spared){
 const p=world.active.get(e.warrant),j=p?.justice,t=j?.towns?.[e.issuer]
 if(!p||!t?.fine||s?.id!==e.quarry||j.port!==e.issuer)return
 for(const q of world.w.fleet.enemies)if(q.warrant===p.id)q.withdraw=true
 t.nextSail=world.w.time+120
 if(spared){
  t.word=true;t.witness='captain'
  world.msg(e.skipper+' will speak for you. Take the pardon to the watch.','success',p.id)
 }else world.msg('The watch turns back to pick up survivors. Two minutes clear.','bell',p.id)
}
