// The chase uses the same helm offer, on both sides of the crossing.
import {isNight} from './talk.js'
import {day} from './traffic.js'
import {range,offset,hulls,boardable} from './navy.js'
export const seaPrizes={
 night:{name:'Wick’s cage',end:'bow',use:'Mark wakes for every ship nearby.'},
 tongs:{name:'Bell’s shears',end:'stern',use:'Cut nearby nets and hooks. If clear, release your prize tow.'}
}
const onWatch=(e,t)=>e.hunt==='night'?isNight(t):t%day<400
export const bellLine=e=>offset(e,0,hulls[e.hull].L*.5+18)
export function falseLight(e,t){
 const f=Math.min(1,Math.max(0,(t-e.ruse.start)/6))
 return offset(e,Math.sin(e.ruse.start)>0?65*f:-65*f,-f*13)
}
export function netEnds(f,e){
 const wing=i=>f.enemies.find(q=>q.hunt===e.hunt&&q.post===i&&q.hp>0&&!q.lock)
 return [wing(1)||e,wing(2)||e]
}
export function targetOf(f,e,t){
 const age=t-e.ruse.start,cycle=e.hunt==='night'?12:16
 const phase=age%cycle
 const night=e.hunt==='night'
 if(e.ruse.keyUntil>t)return {at:e,open:true,phase,lock:true,remaining:Math.ceil(e.ruse.keyUntil-t)}
 const start=night?3:7,end=night?9:12,open=phase>=start&&phase<end
 const next=open?end:phase<start?start:cycle+start
 return {at:night?bellLine(e):netEnds(f,e)[0],open,phase,remaining:Math.ceil(next-phase)}
}
export function prizeOffer(f,s,t){
 if(!s||s.racing||s.shroud||s.lift||s.ballast||s.board||s.lost||s.pilotage||s.mast||s.winterCamp||s.boundUntil>t)return
 for(const e of f.enemies){
  if(e.post||!seaPrizes[e.hunt]||e.hp<=0||e.iced||e.lock||e.struck||e.dead||boardable(e))continue
  const night=e.hunt==='night'
  if(!e.ruse){
   if(!onWatch(e,t)||range(s,e)>310)continue
   return {id:e.id,op:'pursue',text:night?'Hail Wick’s Lantern':'Challenge The Tongs'}
  }
  const {at,open,lock}=targetOf(f,e,t)
  if(open&&range(s,at)<=(night?20:lock?32:36)&&!(s.snaredUntil>t)){
   return {id:e.id,op:lock?'unlock':'snatch',text:night?'Pull the bell rope':lock?'Open the prison hatches':'Hook the key from the yard'}
  }
 }
}
export const rigged=(s,k)=>s?.relics?.[seaPrizes[k].end]===k
