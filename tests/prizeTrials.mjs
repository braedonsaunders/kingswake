// Same delayed orders as the Cutwardens. Observe a 10 Hz update, wait
// 250 ms, then send what the helmsman decided two ticks and a half ago.
import {setTimeout as wait} from 'node:timers/promises'
import {encounter} from './prizeFixture.mjs'
import {offset,bearing,wrap,clamp,specs,vessel,range} from '../shared/navy.js'
import {prizeOffer,targetOf} from '../shared/seaPrizes.js'
const {LIVE,TRACE,TRIALS,MODE,BOAT,PERFECT}=process.env
const delay=250+Number(process.env.LAG||0),ticks=Math.floor(delay/100)
export const boats={ox:['liner',1080],warden:['frigate',720],match:['scow',900],bellows:['frigate',740],needle:['scow',330],queen:['brig',1140],raid:['swift',122],assize:['crown',1790]}
const round=Math.round
export function decide(c,e,f,t){
 const s=c.p.ship,q=e.ruse,orders=[]
 if(!q)return orders
 const {at,open}=targetOf(f,e,t)
 const hooks=['tongs','needle'].includes(e.hunt)
 const send=(op,extra)=>orders.push({type:'navy',op,id:e.id,...extra})
 if(q.broken&&c.board&&range(s,e)<68){
  if(s.board)return [{type:'boarders',op:'storm'}]
  // Keep the marines on the lines when crossing a hook crew’s rail.
  if((hooks||s.hull==='frigate')&&s.order!=='steel')send('order',{order:'steel'})
  send('board')
  return orders
 }
 const d=range(s,at),close=!q.left&&!q.broken||q.broken&&c.board||specs(s).oared
 const angle=bearing(s,at),rel=wrap(angle-s.yaw)
 const line=e.hunt==='warden'&&q.stage===2&&!close&&Math.abs(Math.cos(bearing(e,s)-e.yaw))<.62
 const stern=e.hunt==='assize'&&q.stage===2&&!close&&(d>92||Math.cos(bearing(e,s)-e.yaw)>-.36)
 const fall=e.hunt==='bellows'&&e.aimAt>t&&q.falls.find(o=>o.id===s.id&&range(o,s)<33)
 if(e.hunt==='warden'&&q.stage===2&&!close&&d<38&&Math.abs(s.speed)<1.4&&Math.abs(rel)<1.6)c.reverse=t+4
 const wedged=c.reverse>t&&d<56&&!close
 const course=wedged?angle:line?bearing(s,offset(e,0,Math.cos(bearing(e,s)-e.yaw)>0?-72:72)):fall?bearing(s,fall)-c.sign*1.45:stern?bearing(s,offset(e,0,d>92?31:68)):close?angle:angle-c.sign*clamp(Math.PI/2-(d-79)*.013,.3,2.12)
 send('helm',{helm:clamp(wrap(course-s.yaw-s.turn*.68)*2,-1,1),oars:wedged?-1:1})
 const sail=wedged?0:line?2:fall?3:stern?2:close?d>53?3:1:d>130?3:d>90?2:1
 if(s.sail!==sail)send('canvas',{sail})
 if(e.hunt==='needle'&&q.stage===1&&!q.pinned&&!s.shroud&&s.ready.stern<=t)send('stern')
 const defence=hooks&&q.strike-t<2.5
 const crew=s.fire?'pump':defence?'steel':close?'sheet':'gun'
 if(s.order!==crew)send('order',{order:crew})
 if(e.aimAt>t&&e.aimAt-t<.61&&c.seen!==e.aimAt&&!s.brace){
  c.seen=e.aimAt
  if(++c.warnings%3===2&&!c.perfect)c.misses++
  else send('brace')
 }
 const offer=prizeOffer(f,s,t)
 if(offer)send(offer.op)
 if(close||!open&&!q.broken||!q.broken&&q.scored[s.id]===q.pass)return orders
 const target=at.yaw==null?at:offset(at,0,-at.speed*(.25+d/specs(s).shot.v))
 const bank=rel>0?'right':'left'
 if(s.ready[bank]<=t&&Math.abs(Math.abs(rel)-Math.PI/2)<.53)send('fire',{bank,target})
 if(s.ready.deck<=t)send('fire',{bank:'deck',target})
 return orders
}
export async function trial(id,mode,i,{boat=BOAT,perfect=PERFECT,without,observe}={}){
 const count=mode==='pair'?2:1,hull=boat||boats[id]?.[0]||(id==='night'?'swift':'brig')
 const {w:g,p,s,e,f,act}=encounter(id,{winter:id==='ox',time:(boats[id]?.[1]??(id==='night'?1497:86))+i*27,hull,side:(i-1)*34,distance:176+i*21})
 const {w}=g,hands=[]
 for(let j=0;j<count;j++){
  const player=j?g.add('two','Hannah'):p,o=player.ship
  Object.assign(player,{shipless:false,atYard:false,travel:null})
  if(j)Object.assign(o,vessel(player.id,{id:'west',...s},hull),offset(s,67,0))
  Object.assign(o,{active:true,anchor:mode==='idle',sail:mode==='idle'?0:2,canvas:mode==='idle'?0:.67,crew:specs(o).hands,total:12000,grace:0,ambush:0})
  hands.push({p:player,board:mode==='board'||specs(o).oared,perfect,sign:j?-1:1,low:o.hp,warnings:0,misses:0,queue:[]})
 }
 act('pursue')
 for(const o of hands.slice(1))g.action(o.p,{type:'navy',op:'pursue',id:e.id,rev:o.p.ship.rev})
 const start=performance.now(),time=w.time,due=[]
 let state='',result='timeout'
 for(let j=0;j<4000;j++){
  const q=e.ruse
  if(!q){result=e.dead?'sunk':'escaped';break}
  observe?.({g,p,s,e,f,j})
  const next=[q.stage,q.left,q.pass,...hands.map(c=>round(c.p.ship.hp))].join(' ')
  if(TRACE&&state!==next)console.error(id,mode,j/10,next,'d',round(range(s,e)),round(s.speed),s.fire.toFixed(1),s.order,s.aground?'aground':'')
  state=next
  if(LIVE)due.push(performance.now()+delay)
  for(const c of hands)c.queue.push(mode==='idle'||mode==='straight'?[]:decide(c,e,f,w.time))
  if(LIVE&&j>=ticks)await wait(Math.max(0,Math.ceil(due.shift()-performance.now())))
  if(j>=ticks)for(const c of hands)for(const a of c.queue.shift())if(a.op!==without)g.action(c.p,{...a,rev:c.p.ship.rev})
  if(LIVE)await wait(Math.max(0,start+100*(j+1)-performance.now()))
  g.tick()
  if(TRACE&&f.events.some(o=>o.kind==='hit'&&o.id===s.id&&o.t===w.time))console.error('source',s.last,f.enemies.find(o=>o.id===s.last)?.name,f.events.find(o=>o.kind==='hit'&&o.id===s.id&&o.t===w.time)?.kindOf)
  for(const c of hands)c.low=Math.min(c.low,c.p.ship.hp)
  if(hands.some(c=>c.low<=0||c.p.ship.lost||!c.p.ship.active)){result='lost';break}
  if(p.travel?.deck){result='captain';break}
  if(hands.every(c=>c.p.seaPrizes?.[id])){result='won';break}
 }
 return {g,p,s,e,f,stats:{id,hull,mode,i,result,seconds:round((w.time-time)*10)/10,wall:round(performance.now()-start),loss:hands.map(c=>round(100*(1-Math.max(0,c.low)/c.p.ship.rating))),warnings:hands.map(c=>[c.warnings,c.misses])}}
}
if(import.meta.main)for(const id of process.argv.slice(2))for(const mode of MODE?MODE.split(','):['solo','pair','idle','straight'])for(let i=0;i<+(TRIALS||1);i++)console.log(JSON.stringify((await trial(id,mode,i)).stats))
