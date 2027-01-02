// Two players at the actual card starts. The same driver can follow a
// private browser game, or run just the ordinary action/tick loop here.
import {starts,buildStart} from '../server/starts.js'
import {huntPlan} from './greatHunts.mjs'
import {decide} from './prizeTrials.mjs'
import {bearing,range,wrap,offset,specs,clamp} from '../shared/navy.js'
import {prizeOffer} from '../shared/seaPrizes.js'
import {haulTask,haul,pegs,pegSide,lineEnd} from '../shared/lastHaul.js'
import {millTask,mill,plug,braces,witness} from '../shared/millwright.js'
import {dens} from '../shared/greatBeasts.js'
const {round,abs,min,sin,cos,PI}=Math
export const cards=[...starts.values()].filter(c=>['Great beasts','Boss ships'].includes(c.group)).map(c=>c.id)
function help(p,k,id,w,i){
 const q=p.travel,s=w.province.encounters?.[id],ice=id==='lasthaul',t=w.time
 if(!q||!s?.here||s.home)return []
 const out=[],op=a=>out.push({type:'blood',[ice?'net':'mill']:a})
 let to=ice?haul:witness
 if(!s.hands.includes(p.id)){
  if(range(q,to)<3)op('join')
 }else if(!ice&&i<91){
  // Walk around her nose before splitting up to open the dam.
  if(!k)to=i<65?{x:mill.x+2.9,z:mill.z-15.8}:{x:mill.x+.8,z:mill.z-7}
 }else if(ice){
  const task=haulTask(s,p,t)
  to=k?pegs[pegSide(s)]:lineEnd
  if(task?.ready&&range(q,task.at)<2&&k===+(task.op==='hitch'))op(task.op)
 }else{
  const task=millTask(s,{...q,id:p.id},t)
  to=k?plug:braces[s.turn===3?2:s.turn]
  if(!k&&s.swing)to={x:to.x,z:to.z-4}
  if(k&&q.x<plug.x+.3&&q.z>plug.z+3)to={x:plug.x+1.4,z:plug.z+10}
  if(!k&&!s.swing)to={x:to.x,z:to.z-1}
  if(task?.ready&&k===+['pry','wedge'].includes(task.op)&&range(q,task.at)<2)op(task.op)
 }
 const yaw=bearing(q,to),d=clamp(range(q,to)-.83,0,.4)
 out.unshift({type:'expedition',op:'move',tool:'hands',x:q.x+sin(yaw)*d,z:q.z-cos(yaw)*d,yaw,pitch:-.28})
 if(!ice&&!k&&i>=42&&i<65){
  out[0].yaw=bearing(q,{x:mill.x+5.64,z:mill.z-13.8})
  out[0].pitch=.13
 }
 return out
}
function steer(c,e,f,t){
 const s=c.p.ship
 if(!s.active||s.lost||c.p.travel||!e||e.hp<=0)return []
 const offer=prizeOffer(f,s,t)
 if(offer?.op==='pursue')return [{type:'navy',op:'pursue',id:offer.id}]
 if(e.ruse)return decide(c,e,f,t)
 const out=[],send=(op,opts)=>out.push({type:'navy',op,id:e.id,...opts})
 const d=range(s,e),angle=bearing(s,e),rel=wrap(angle-s.yaw),bank=rel>0?'right':'left'
 const course=angle-c.sign*clamp(PI/2-(d-88)*.009,.44,2.11)
 send('helm',{helm:clamp(wrap(course-s.yaw-s.turn*.69)*2,-1,1),oars:0})
 const sail=d>139?3:d>88?2:1
 if(s.sail!==sail)send('canvas',{sail})
 if(e.aimAt>t&&e.aimAt-t<.6&&c.seen!==e.aimAt){
  c.seen=e.aimAt
  if(++c.warnings%3!==2)send('brace')
 }
 const target=offset(e,0,-e.speed*(.23+d/specs(s).shot.v))
 if(s.ready[bank]<=t&&abs(abs(rel)-PI/2)<.53)send('fire',{bank,target})
 if(s.ready.deck<=t)send('fire',{bank:'deck',target})
 return out
}
export function drive(world,id){
 const {w}=world,v=w.province,f=w.fleet,sea=id.startsWith('ship-'),hunt=id.slice(5),start=w.time
 const team=[...world.active.values()].map((p,k)=>({p,sign:k?-1:1,warnings:0,misses:0,low:sea?p.ship.hp:p.hp,board:false,crew:p.ship.crew}))
 if(team.length!==2||team.some(c=>c.p.god))throw Error('Expected two ordinary players')
 const plan=!sea&&huntPlan(id,w,{stone:[0,0],mistakes:3})
 let i=0,finish,boss,high=0,low=Infinity,steps=0,warnings=0,hits=0,last,stage=-1
 const trace=[],seen=new Set(),moves=new Set(),combatants=new Set()
 const target=()=>sea?f.enemies.find(o=>o.hunt===hunt&&!o.post):v.tracks['den:'+id+'/0']
 const queue=[]
 function step(){
  const e=target(),s=v.encounters?.[id],t=w.time
  if(e){
   high=Math.max(high,e.hp);low=min(low,e.hp);boss=e
   if(last)steps+=range(e,last)
   last={x:e.x,z:e.z}
   const tell=(who,at,move)=>{
    const key=who.id+'/'+at
    if(at>t&&!seen.has(key)){seen.add(key);warnings++;moves.add(move)}
   }
   if(sea){
    for(const ship of f.enemies)if(ship.hunt===hunt){
     tell(ship,ship.aimAt,ship.ruse?.stage??(ship.post?'escort':'guns'))
     tell(ship,ship.hookAt,'hooks')
     tell(ship,ship.lowerAt,'lower')
    }
   }else tell(e,e.wind,e.move)
   stage=e.ruse?.stage??e.stage??stage
   if(e.ruse)for(const hand of e.ruse.hands)combatants.add(hand)
  }
  if(i%100===0)trace.push([round(t-start),round(e?.hp??-1),e?.move??stage,s?.turn,...team.map(({p})=>[round(sea?p.ship.hp:p.hp),round(range(p.travel||p.ship,e||boss||dens[id]||p.ship)),p.travel?.tool||p.ship.hull])])
  if(!finish&&(boss&&boss.hp<=0||s?.home||team.every(c=>sea?c.p.seaPrizes?.[hunt]:c.p.gifts?.[dens[id]?.gift])))finish=round(t-start)||1
  if(i>=8&&!finish){
   const packets=team.map((c,k)=>sea?steer(c,e,f,t):dens[id].work?help(c.p,k,id,w,i):plan(c.p,k,i,e))
   queue.push(packets)
   if(queue.length>1)queue.shift().forEach((orders,k)=>{
    const p=team[k].p
    for(const a of orders)world.action(p,a.type==='navy'?{...a,rev:p.ship.rev}:a)
   })
  }
  for(const c of team){
   const h=sea?c.p.ship.hp:c.p.hp
   if(h<c.low)hits++
   c.low=min(h,c.low)
   if(sea)c.crew=min(c.crew,c.p.ship.crew)
  }
  i++
 }
 const result=()=>({
  id,seconds:round(w.time-start),finish,stage,high,left:boss?round(low):null,
  low:team.map(c=>round(c.low)),hits,warnings,travel:round(steps),moves:[...moves],
  hands:combatants.size,crew:sea?team.map(c=>c.crew):undefined,turn:v.encounters?.[id]?.turn,
  won:team.map(({p})=>!!(sea?p.seaPrizes?.[hunt]:p.gifts?.[dens[id].gift])),trace
 })
 return {step,result,start,get finished(){return !!finish}}
}
if(import.meta.main)for(const id of process.argv.length>2?process.argv.slice(2):cards){
 const world=buildStart(starts.get(id),[{key:'one',name:'Rowan'},{key:'two',name:'Iris'}],()=>{})
 const run=drive(world,id)
 for(let i=0;i<1800&&!run.finished;i++){world.tick();run.step()}
 console.log(JSON.stringify(run.result()))
}
