import {quarrels,iceCalls,replies,sides,musterPoint,battleOffer,freight,sideName} from '../shared/clanWars.js'
import {roverById} from '../shared/rovers.js'
import {factions} from '../shared/factions.js'
import {range,nearest,boardable,bearing,offset,clamp} from '../shared/navy.js'
import {day} from '../shared/traffic.js'
import {refuge} from '../shared/encounters.js'
import {weatherAt} from '../shared/skies.js'
import {bearingIce,iceHeight} from '../shared/ice.js'
import {isNight} from '../shared/talk.js'
import {moveStock} from '../shared/market.js'
import {havenById} from '../shared/anchorages.js'
import {reward} from './goods.js'
import {believe} from './colours.js'
import {putFighter} from './muster.js'
import {helmsman} from './mates.js'

function shout(world,b,side,p,text){
 const hunt=quarrels[b.kind].columns[side][0]
 world.emit({type:'notice',only:p.id,text:roverById.get(hunt).name+' · '+text,call:{hunt,text}})
}
const point=p=>p.air||p.travel||p.ship
const hands=(b,p)=>b.hands[p.id]??={}
const reach=b=>b.ice?240:2050
const losses=(b,i)=>b.roster.filter(r=>r.side===i&&r.lost).length
function credit(world,p,id,n){
 const r=world.w.factions[id].ties['p'+p.id]??={mood:0,step:0}
 r.sea=clamp((r.sea||0)+n,-100,100)
}
function deed(world,p,b,i,n,m,what){
 credit(world,p,b.sides[i],n)
 credit(world,p,b.sides[1-i],m)
 world.rumour(p.name+' '+what+'.')
}
function hostile(world,p,b,i){
 const h=hands(b,p)
 h.wanted=(h.wanted||0)|(1<<i)
 h.ready??=world.w.time+5
 if(!b.ice)h.ship=p.ship.id
}
export function struck(world,e,p){
 const b=world.w.fleet.battle
 if(!b||!p||!e.battle)return
 const i=e.battle.side,h=hands(b,p)
 if(h.fired&1<<i)return
 h.fired=(h.fired||0)|(1<<i)
 hostile(world,p,b,i)
 if(h.side===i)delete h.side
 deed(world,p,b,i,-12,5,(b.ice?'crossed blades with ':'opened fire on ')+e.name+' for '+sideName(b,1-i))
 shout(world,b,i,p,b.ice?replies.blade:replies.fire)
}
export function rescued(world,p,d){
 if(!d.fromWing)return
 credit(world,p,d.fromWing,8)
 credit(world,p,d.rival,1)
 world.rumour(p.name+' fished '+d.crew+' of '+d.boat+'’s hands out of the water. '+factions[d.fromWing].leader+' owes a round.')
}
export function castaways(w,e){
 const b=w.fleet.battle
 return e.battle&&b?{fromWing:e.faction,rival:b.sides[1-e.battle.side],boat:e.name}:{}
}
export function battleLoss(world,e,killer,prize){
 const b=world.w.fleet.battle
 if(!b||!e.battle)return
 const r=b.roster.find(r=>r.hunt===e.hunt&&r.post===e.post)
 r.lost=true
 const p=killer&&world.active.get(helmsman(world,killer))
 if(!p||!prize||r.slot)return
 hands(b,p).papers=true
 deed(world,p,b,r.side,-6,4,'took the papers aboard '+e.name)
 world.msg('Two sheets in the logbook. Hold them up for both crews to see.','bell',p.id)
}
function release(b,f,h){
 if(h.rope==='boat'){delete b.thief;b.loose=true}
 else{
  const e=f.enemies.find(e=>e.id===h.rope&&e.battle)
  if(e)delete e.battle.tug
 }
 delete h.from
 delete h.rope
}
export function answer(world,p,id){
 const {fleet:f}=world.w,b=f.battle
 if(!b||p.down||p.air||b.ice&&(!p.travel||p.travel.deck||p.travel.swim)||!b.ice&&helmsman(world,p.ship)!==p.id)return
 const offer=battleOffer(f,p,world.w.province.enemies)
 if(!offer||offer.id!==id)return
 const h=hands(b,p),[,op,num]=id.split('/'),s=point(p)
 if(op==='peace'){
  b.result='peace'
  deed(world,p,b,0,12,12,'read both sheets aloud and stopped the fighting at '+quarrels[b.kind].boat)
  return
 }
 if(op==='drop')return release(b,f,h)
 if(op==='hail'){
  h.side=+num
  hostile(world,p,b,1-h.side)
  deed(world,p,b,h.side,6,-5,'flew the colours of '+sideName(b,h.side))
  shout(world,b,h.side,p,b.ice?replies.runners:replies.hail)
  return
 }
 if(!b.ice&&Math.hypot(s.speed,s.sway)>3)return world.msg('Slow almost to a stop to take the line.','toll',p.id)
 h.from={x:s.x,z:s.z}
 if(op==='tow'){
  const e=f.enemies.find(e=>e.id===+num)
  e.battle.tug=p.id;h.rope=e.id
  hostile(world,p,b,1-e.battle.side)
 }else{
  h.rope='boat';b.thief=p.id
  h.ship=p.ship?.id
 }
 world.msg('Line fast! Pull '+(b.ice?'40':'240')+' m clear of the fighting.','anchor',p.id)
}
// The length belongs to the two boats. Both private prizes and disabled
// company ships use the same swept-keel test before taking up the slack.
export function pullLine(s,o,slack,step=3){
 const d=range(o,s)
 if(d<=slack)return
 const yaw=bearing(o,s)
 return {...offset({...o,yaw},0,-Math.min(step,d-slack)),yaw:o.yaw+clamp(Math.atan2(Math.sin(yaw-o.yaw),Math.cos(yaw-o.yaw)),-.08,.08)}
}
export function battleTows(world,clear){
 const {w}=world,f=w.fleet,b=f.battle
 if(!b?.visible)return
 for(const [id,h] of Object.entries(b.hands)){
  if(!h.rope)continue
  const p=world.active.get(+id),s=p&&point(p),boat=h.rope==='boat'
  const o=boat?b.boat:f.enemies.find(e=>e.id===h.rope&&e.hp>0&&e.battle&&!e.lock)
  if(!s||!o||p.down||p.air||(b.ice?!p.travel||s.swim:!s.active||s.board||s.hp<=0||s.tow||s.hawser||s.pilotage||helmsman(world,s)!==p.id)||range(o,s)>(b.ice?9:92)){
   release(b,f,h);continue
  }
  const to=pullLine(s,o,b.ice?3:boat?24:41,b.ice?.85:3)
  if(to){
   if(b.ice?!bearingIce(world.atlas,to.x,to.z):!clear(s,o,to,boat)){release(b,f,h);continue}
   Object.assign(o,to)
  }
  if(range(b,o)<(b.ice?40:240)||range(h.from,s)<(b.ice?14:75))continue
  if(boat){
   b.taken=true
   reward(world,p,{[quarrels[b.kind].goods]:4})
   deed(world,p,b,0,-14,-14,'made off with '+quarrels[b.kind].boat+' under both crews’ noses')
   hostile(world,p,b,0);hostile(world,p,b,1)
  }else{
   o.battle.saved=true
   deed(world,p,b,o.battle.side,14,-7,'towed '+o.name+' clear under fire')
  }
  if(boat)world.msg('Prize clear. Four crates are yours.','success',p.id)
  else shout(world,b,o.battle.side,p,replies.clear)
  release(b,f,h)
 }
}
function enlist(world,q){
 const f=world.w.fleet,roster=[]
 for(const [side,column] of q.columns.entries()){
  let slot=0
  for(const hunt of column){
   const state=f.hunts[hunt],r=roverById.get(hunt)
   if(f.enemies.some(e=>e.hunt===hunt)||state?.lost[0]||Object.values(state?.saved||{}).some(m=>m.haul))return
   for(let post=0;post<=(r.wing.length||Number(!!state?.grudge));post++){
    if(state?.lost[post]||slot>=4||roster.length>=8)continue
    roster.push({hunt,post,side,slot:slot++})
   }
  }
  if(slot<2)return
 }
 return roster
}
function muster(world,ice){
 const {w,atlas}=world,f=w.fleet,d=Math.floor(w.time/day),hour=w.time%day
 if(d%2!==1||f.battleDay===d||hour<650||hour>1260||!world.companyStanding)return
 f.battleDay=d
 for(let k=0;k<quarrels.length;k++){
  const kind=((d-1)/2+k)%quarrels.length,q=quarrels[kind],ids=sides(q)
  const pact=world.companyStanding(...ids)
  if(!pact.grudge||pact.truce>w.time||ids.some(id=>w.factions[id].gone)||weatherAt(w.time,q.x,q.z).storm>.75||
   refuge(world,q,true)||w.province.holds?.some(o=>range(o,q)<820)||w.province.builds.some(o=>range(o,q)<820)||bearingIce(atlas,q.x,q.z)!==ice)continue
  const roster=enlist(world,q)
  if(!roster)continue
  const b=f.battle={kind,x:q.x,z:q.z,start:w.time,ice,sides:ids,roster,hands:{},age:0}
  b.boat=freight(musterPoint(b,roster[0],0),ice)
  world.rumour(q.news+' Look for '+q.boat+' '+['east of the Strongbox','east of the Broken Keel','north of the Last Drop'][kind]+'.')
  return b
 }
}
// The winner gets the signal yard at Penny Island until its next watch.
// Never change the men ashore, an unopened chest, or a player's holding.
function takeLanding(world,winner){
 const c=havenById.get('haven-penny'),{fleet:f,province:v}=world.w
 if(refuge(world,c,true)||v.encounters[c.id]?.retired||v.builds.some(q=>range(q,c)<400)||
  [...world.active.values()].some(p=>point(p)&&range(point(p),c)<2300))return
 const post=(f.havens??={})[c.id]??={round:0,lost:{}}
 if(post.colours===winner)return
 post.colours=winner
 world.rumour(factions[winner].leader+' has the signal yard on '+c.name+'. Look between the lamps.')
}
function finish(world,b,reason){
 const {w}=world,f=w.fleet,q=quarrels[b.kind]
 const strength=[0,1].map(i=>b.roster.filter(r=>r.side===i&&!r.lost).length+Object.values(b.hands).filter(h=>h.side===i).length)
 const winner=strength[0]===strength[1]?Math.floor(b.start/day/2)%2:Number(strength[0]<strength[1])
 const broken=reason==='break',safe=reason==='peace'||broken&&winner===1&&!b.taken
 // No spectator needed for a loss. Leave the same single-claim wreck
 // and three-day absence a close encounter would have produced.
 if(broken&&!b.ice&&!losses(b,1-winner)){
  const r=b.roster.findLast(o=>o.side!==winner&&!o.lost&&o.slot)
  const e=r&&f.enemies.find(e=>e.hunt===r.hunt&&e.post===r.post)
  if(r&&!e&&!b.visible){
   const a=f.hunts[r.hunt],at=musterPoint(b,r,230)
   a.lost[r.post]=true;a.due??=w.time+3*day
   const id=a.saved[r.post]?.id||-++f.seq
   delete a.saved[r.post]
   f.wrecks.push({x:at.x,z:at.z,id,sunk:w.time,until:w.time+210,pay:16,shot:'chain'})
   ;(w.province.damageAtSea??={})['crew'+id]={type:'crew',crew:4,x:at.x,z:at.z,B:5,L:18,H:2,yaw:at.yaw,side:1,sunk:w.time,returns:w.time+90,
    fromWing:b.sides[r.side],rival:b.sides[winner],boat:roverById.get(r.hunt).wing[r.post-1]||roverById.get(r.hunt).name}
  }
 }
 for(const e of f.enemies)if(e.battle){
  delete e.battle;e.free=true;e.run=true;e.nextRaid=w.time+100;e.retreat=w.time+60
 }
 f.shots=f.shots.filter(o=>!o.battle)
 if(b.ice)w.province.enemies=w.province.enemies.filter(e=>!e.battle)
 if(broken)takeLanding(world,b.sides[winner])
 if(reason==='peace')world.companyEvent(...b.sides,'peace')
 moveStock(w,'tarn',q.goods,400,safe?-1:1)
 const word=broken?sideName(b,1-winner)+' broke. '+sideName(b,winner)+' held the field.':
  reason==='peace'?'The crews called a truce.':reason==='night'?'Night parted the crews.':'Weather drove both crews home.'
 world.rumour(q.boat+' · '+word+' Silt-Fang '+(safe?'took delivery of':'is short of')+' '+q.goods+'.')
 for(const p of world.active.values())if(point(p)&&range(point(p),b)<reach(b))world.msg(word,'bell',p.id)
 delete f.battle
}
function footMuster(world,b){
 const v=world.w.province
 for(const [i,r] of b.roster.entries()){
  const e=v.enemies.find(e=>e.battle?.index===i)
  if(e?.hp<=0)r.lost=true
  if(!b.visible&&e){r.hp=e.hp;continue}
  if(!b.visible||e||r.lost)continue
  const at=musterPoint(b,r,b.age),id=b.sides[r.side],captain=roverById.get(r.hunt)
  const man=putFighter(world,r.slot?'bandit':'captain',{x:at.x,z:at.z,y:iceHeight},'ice-'+id,i,{
   battle:{index:i,side:r.side,slot:r.slot},name:(captain.wing[r.post-1]||captain.name)+' · '+(r.slot?'Guard':'Mate')})
  if(r.hp)man.hp=r.hp
 }
 if(!b.visible)v.enemies=v.enemies.filter(e=>!e.battle)
}
export function battleClock(world,people,ice){
 const {w}=world,f=w.fleet,b=f.battle||muster(world,ice)
 if(!b)return
 b.age=w.time-b.start
 const pact=world.companyStanding(...b.sides)
 const reason=b.result||(pact.truce>w.time||!pact.grudge?'peace':isNight(w.time)?'night':
  b.ice!==ice||weatherAt(w.time,b.x,b.z).storm>.83||b.sides.some(id=>w.factions[id].gone)?'weather':
  b.age>=252||[0,1].some(i=>losses(b,i)*2>=b.roster.filter(r=>r.side===i).length)?'break':'')
 if(reason&&!f.enemies.some(e=>e.battle&&e.lock))return finish(world,b,reason)
 const witnesses=people.filter(p=>range(point(p),b)<reach(b))
 // Close ranks over twenty seconds once a witness can see the sheets.
 // Keep the tighter formation through the fight to avoid boundary jitter.
 if(!b.ice&&b.closeAt==null&&witnesses.some(p=>range(point(p),b)<=600))b.closeAt=b.age
 const was=b.visible
 b.visible=!!witnesses.length||f.enemies.some(e=>e.battle&&e.lock)
 if(b.ice&&(b.visible||was))footMuster(world,b)
 if(!b.started&&b.age>=60){world.companyEvent(...b.sides,'fight');b.started=true}
 if(!b.visible){
  if(was)for(const h of Object.values(b.hands))if(h.rope)release(b,f,h)
  return
 }
 const q=quarrels[b.kind]
 b.open=b.age>=162
 const calls=b.ice?iceCalls[b.kind]:q.calls
 const i=calls.findLastIndex(([t])=>b.age>=t)
 if(i>=0&&b.call!==i){
  b.call=i
  const [,side,line]=calls[i]
  for(const p of witnesses)shout(world,b,side,p,line)
 }
 if(b.ice&&!b.taken&&!b.thief&&!b.loose){
  const e=w.province.enemies.find(e=>e.battle?.index===0&&e.hp>0)
  if(e)Object.assign(b.boat,freight({...e,yaw:-e.angle},true))
 }
}
export function mark(world,b,e,p){
 const h=b.hands[p.id],s=point(p),i=e.battle.side
 if(!s||p.down||p.air||range(s,e)>(b.ice?25:335)||refuge(world,s,true))return false
 if(!b.ice&&(!s.active||s.board||s.hp<=0||s.shroud||s.lift||s.pilotage||helmsman(world,s)!==p.id))return false
 if(h?.rope==='boat'&&!(h.wanted&1<<i)&&range(s,e)<(b.ice?8:152)){
  if(!b.ice&&(e.smokeUntil>world.w.time||believe(world,e,p).believed))return false
  hostile(world,p,b,i)
  shout(world,b,i,p,replies.thief)
 }
 return !!(h?.wanted&1<<i)&&h.ready<=world.w.time&&(b.ice||h.ship===s.id)
}
export function exchange(world,e,players,fire,sail){
 const {w}=world,f=w.fleet,b=f.battle,r=e.battle,t=w.time-b.start
 const at=musterPoint(b,r,t)
 if(!r.slot&&!r.side&&!b.thief&&!b.taken&&!b.loose)Object.assign(b.boat,freight(e,false))
 if(boardable(e)||r.tug||r.saved){e.anchor=true;e.speed=e.sway=e.turn=e.sail=e.canvas=0;return}
 sail(e,at,at)
 e.tactic='Guarding '+quarrels[b.kind].boat
 const targets=players.filter(s=>{
  const p=world.active.get(helmsman(world,s))
  return p&&p.ship===s&&mark(world,b,e,p)
 })
 if(r.next>w.time||t<60+r.slot*1.6&&t>=60)return
 const rivals=f.enemies.filter(o=>o.battle&&o.battle.side!==r.side&&o.hp>0&&!o.lock&&!o.battle.tug&&!o.battle.saved)
 const warn=t<60
 if(warn&&(t<6||!r.side||r.slot||r.warned||!rivals.length))return
 const chain=r.side?r.slot===2&&t>=108:r.slot===1&&t>=102&&t<154
 const target=(!warn&&nearest(e,targets))||rivals.find(v=>v.battle.slot===(chain&&r.side?0:r.slot))||nearest(e,rivals)
 if(!target||range(e,target)>480)return
 const player=target.id>0,cut=!player&&chain&&!boardable(target)
 fire(world,e,target,false,{kind:cut?'chain':'round',warning:warn,damage:player?16:cut?9:t>=201?126:target.battle.slot?23:13})
 r.warned=true
 r.next=w.time+(warn?60-t:cut?9:12+r.slot)
 if(t>=166&&t<192)e.smokeUntil=w.time+7
 e.tactic=warn?'Across the bow':'Firing on '+target.name
}
