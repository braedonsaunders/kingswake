import {crowns} from '../shared/purse.js'
import {fogAt} from '../shared/fog.js'
import {weatherAt} from '../shared/skies.js'
import {hazardPoint,meetsTimber,crossesNet} from '../shared/lakeHazards.js'
import {hulls} from '../shared/navy.js'
import {seaPosts} from '../shared/rovers.js'
import {moored} from './flotilla.js'
import {reward} from './goods.js'

export function inSeason(kind,boat,time){
 if(!boat.isShip||boat.x<4200)return false
 const now=weatherAt(time,boat.x,boat.z).storm
 if(kind==='net')return now<.3&&boat.p.ship.victories>=2&&fogAt(time,boat.x,boat.z).inside<.25
 if(kind==='wagon')return now<.65&&weatherAt(time-100,boat.x,boat.z).storm>=.8
 return now>=.8
}
// Room to turn outside either flag, even for a ship already rounding
// the bend. Check all the berths, including owners who have logged off.
export function roomFor(world,x,z,open){
 const near=(q,r)=>Math.hypot(x-q.x,z-q.z)<r
 if(seaPosts.some(q=>near(q,420))||moored(world,null,true).some(q=>near(q,240)))return false
 for(const p of world.active.values())if(p.ship?.active&&near(p.ship,210))return false
 for(const q of Object.values(world.w.province.skiffs||{}))if(near(q,120))return false
 for(let k=0;k<12;k++){
  const a=k*Math.PI/6
  if(!open(world,x+90*Math.sin(a),z+90*Math.cos(a)))return false
 }
 return true
}
const snagged=new WeakMap()
const atRisk=(s,p)=>!p.travel&&s?.active&&!s.anchor&&s.hp>0&&!s.pilotage&&!s.board&&!p.race&&s.victories>=2&&s.speed>=6
export function brushTimber(world,m,t){
 if(m.state==='safe'||t-m.t0<6||t>m.t0+m.ttl-5)return
 for(const p of world.active.values()){
  const s=p.ship
  if(!atRisk(s,p))continue
  if(snagged.get(s)===m.id||!meetsTimber(m,s,hulls[s.hull],t))continue
  // A glancing blow costs speed once. The helm and reverse always work.
  s.speed*=.55
  snagged.set(s,m.id)
  world.msg('Logs across the bow! Steer round the flags.','creak',p.id)
 }
}
export function help(world,p,pos,m,st,notify){
 const t=world.w.time,at=hazardPoint(m,pos,t)
 const update=(change,text,sound)=>{
  st.live.set(m.id,{...m,...change,actAt:t})
  st.dirty=true
  notify(world,at.x,at.z,{type:'meeting',id:m.id,kind:m.kind,op:change.state,by:p.id,text,sound,x:at.x,z:at.z},180)
 }
 if(m.kind==='net')return update({state:'safe',cut:true,ttl:t-m.t0+36},'Net cut. Here comes the owner.','splash')
 if(m.kind==='wagon'){
  if(m.state==='idle'){
   const soaked=Math.abs(pos.v)>4
   return update({state:'lifting',lift:t,by:p.id,soaked,ttl:Math.max(m.ttl,t-m.t0+35)},
    soaked?'Too fast! The mail went over. Hold the axle.':'The line is tight. The wagon’s coming round.','creak')
  }
  const first=world.active.get(m.by),pay=m.soaked?8:20
  if(first&&first!==p)reward(world,first,{gold:pay/2})
  reward(world,p,{gold:first&&first!==p?pay/2:pay})
  const port=world.atlas.ports.reduce((a,b)=>Math.hypot(a.x-at.x,a.z-at.z)<Math.hypot(b.x-at.x,b.z-at.z)?a:b)
  update({state:'safe',ttl:t-m.t0+24},'“I was down to my last breath. Next stop, '+port.name+'!” '+(m.soaked?'Driver safe.':'Driver and mail safe.')+' '+crowns(pay)+'.','bell')
  return
 }
 if(!m.held)return update({state:'holding',held:at.side,holdAt:t,by:p.id},'One end fast. Take the other flag.','creak')
 const first=world.active.get(m.by)
 const pair=first&&first!==p
 if(pair)reward(world,first,{wood:4})
 reward(world,p,{wood:pair?4:8})
 update({state:'safe',ttl:t-m.t0+24},pair?'Boom secure. Four timber apiece.':'Boom secure. Eight timber for the drive.','bell')
 world.rumour?.('The boom broke in the gale. '+p.name+' brought the logs back.')
}
// The floats ride up and the cork line pays out. No rope ever holds a
// player in place. Backing water is enough, even without touching Use.
export function tendNet(world,st,m,t,notify){
 if(t>=m.t0+m.ttl||t<m.t0+6)return
 function change(values,text,sound){
  st.live.set(m.id,{...m,...values})
  st.dirty=true
  notify(world,m.x0,m.z0,{type:'meeting',kind:m.kind,id:m.id,op:values.state,text,sound,x:m.x0,z:m.z0},125)
 }
 if(m.state==='safe'){
  if(m.said||t-m.actAt<7)return
  change({said:true,state:'safe'},m.cut?'Ned Cork · I put out one net and you’ve made me two. Clever.':'Ned Cork · Did you catch anything? Apart from my living?','row')
  return
 }
 if(m.state==='snag'){
  const s=world.active.get(m.by)?.ship
  if(!s||s.oars<0||s.speed<0||t-m.actAt>=3)
   change({state:'safe',actAt:t,ttl:t-m.t0+36},'The line slipped free.','splash')
  return
 }
 if(m.ttl-(t-m.t0)<5)return
 for(const p of world.active.values()){
  const s=p.ship
  if(!atRisk(s,p)||!crossesNet(m,s,hulls[s.hull],t))continue
  if(world.w.fleet.enemies.some(e=>e.hp>0&&Math.hypot(e.x-s.x,e.z-s.z)<550))continue
  s.speed*=.74
  change({state:'snag',by:p.id,actAt:t},'Net on the bow! Cut it, back up or let it slip.','creak')
  return
 }
}
