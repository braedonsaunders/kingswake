import {setRank} from '../shared/growth.js'
// Live server controls, no hit, damage, spawn or victory commands. Each
// leg starts on a saved objective. Sailing between marks is not timed.
// Use LIVE=1 for wall-clock play. The fast pass uses the same input queue.
import {World} from './sailors.js'
import {setTimeout as wait} from 'node:timers/promises'
import {orders} from '../shared/orders.js'
import {stepTarget,readJob} from '../shared/jobs.js'
import {armour} from '../shared/armour.js'
import {launch} from '../shared/skiffs.js'
import {supply,offset,bearing,boardable,boardCheck,range,wrap,clamp,specs} from '../shared/navy.js'
import {build} from '../server/flotilla.js'
const {sin,cos,abs,PI,round}=Math
const stages={1:[0],3:[1],4:[1],5:[1],9:[0,1],11:[0],13:[0],17:[3],18:[0,2],19:[0,1]}
const live=!!process.env.LIVE,trace=!!process.env.TRACE
function load(n,index,count,attempt,still){
 const g=new World(),{w}=g,id=orders.cutwardens.quests[n-1],crew=[]
 w.time=(n===5?1600:620)+attempt*19
 for(let i=0;i<count;i++){
  const p=g.add('watch'+i,i?'Jon':'May')
  p.district='';p.atYard=false;p.safe=0
  p.jobs.orders={cutwardens:{state:'joined',standing:n-1}}
  for(const key of orders.cutwardens.quests.slice(0,n-1))p.jobs.done[key]=1
  p.jobs.open[id]={s:index,b:n===17?[index===2?1:0]:[],n:0}
  if(n===17&&index===4)p.jobs.done['bell.weight']={e:'print'}
  p.jobs.track=id
  const entry=readJob(id,p.jobs),step=entry.step,t=stepTarget(entry,w.time,w,p.id)
  if(!step.ship&&!step.den&&step.do!=='clear')throw Error(id+' '+step.do)
  const tier=n>=17?7:n>=9?4:1
  setRank(p,'oneHanded',Math.min(100,1+6*(tier-1)))
  p.gear.sword=tier
  if(tier>1)for(const [key,item] of Object.entries(armour))if(item.make===(tier===7?'hide':'quilt')){
   p.gear[key]=tier;(p.worn??={})[item.at]=key
  }
  const s=p.ship
  if(step.ship){
   p.travel=null
   s.hull=n===4?'swift':n===13?'schooner':'brig'
   if(n===18)s.fit.frame='iron'
   supply(s)
   Object.assign(s,{x:t.x+23*i,z:t.z,active:true,anchor:still,sail:still?0:1,yaw:0,grace:0,victories:n===4?0:5})
   if(step.convoy&&!i){
    const rescue=build(p,{hull:'mackinaw',name:'Second Bell'},g.atlas.ports.find(o=>o.id==='veil'))
    p.ships.push(rescue)
    Object.assign(rescue,{escort:p.id,signal:'Defend'})
   }
  }else{
   s.active=false
   const x=t.x+i*2,z=t.z+(still?7:n===1?19:n===5?9:n===11?9:n===19?6:n===17?9:19)
   p.travel={x,z,y:g.atlas.height(x,z),yaw:0,pitch:-.15,steps:0}
   if(n===11){
    const row='punt'+i
    ;(w.province.skiffs??={})[row]={...launch(x,z,0),of:p.id}
    Object.assign(p.travel,{row,seat:0,y:-.5})
   }
  }
  crew.push({p,step,queue:[],low:step.ship?s.hp:p.hp,guard:0,miss:0,last:0,seen:new Map()})
 }
 if(count===2)w.clans=[{id:++w.serial,name:'Watch',lead:crew[0].p.id,with:crew.map(o=>o.p.id),asked:[]}]
 if(trace){const emit=g.emit;g.emit=o=>{if(o.kind==='hurt'||o.fatal||o.fell||o.type==='hurt')console.error('hurt',o.type,o.kind,o.enemy,o.n,o.move,o.id,o.fatal);return emit.call(g,o)}}
 return {g,id,crew}
}
function notice(c,id,end){
 if(!c.seen.has(id)){
  c.guard++
  // Miss the middle one in each group of three warnings.
  const miss=c.guard%3===2
  if(miss)c.miss++
  c.seen.set(id,!miss)
 }
 return c.seen.get(id)&&end
}
function foot(c,w,id){
 const {p,step}=c,q=p.travel
 if(!q)return []
 const enemies=step.den?[w.province.tracks['den:'+step.den+'/0']]:w.province.enemies.filter(e=>e.jobSpawn?.jobId===id)
 const list=enemies.filter(e=>e?.hp>0).sort((a,b)=>range(q,a)-range(q,b))
 const e=list[0]
 if(!e)return []
 const d=range(q,e),yaw=bearing(q,e),pitch=Math.atan2(e.y-q.y-(step.den?.9:.45),d)
 const incoming=list.filter(o=>o.wind>w.time&&o.target===p.id&&range(q,o)<22)
 const guard=incoming.some(o=>notice(c,o.id+'/'+o.wind,o.wind-w.time<=.6))
 const speed=guard?0:d>2.4?.44:0
 const move={type:'expedition',op:'move',tool:'sword',guard,yaw,pitch}
 const out=[move]
 if(q.row&&speed)out.push({type:'skiff',op:'move',yaw,look:yaw,pitch,tool:'sword'})
 if(!guard&&d<2.85&&w.time>=c.last){
  out.push({type:'combat',move:e.guard?'heavy':'attack'})
  c.last=w.time+(e.guard?1:.6)
 }
 if(trace&&Number.isInteger(w.time))console.error(w.time,p.id,p.hp,p.tool,round(q.x),round(q.z),e.kind,e.hp,d.toFixed(1),e.move,!!e.wind,guard)
 return out.map(a=>({a,dx:speed*sin(yaw),dz:-speed*cos(yaw)}))
}
function sea(c,w,id){
 const {p}=c,s=p.ship,e=w.fleet.enemies.find(o=>o.contract?.id===id&&o.hp>0),out=[]
 if(!e)return out
 const send=(op,o={})=>out.push({a:{type:'navy',op,...o}})
 if(s.board){
  if(!s.board.how)send('marines')
  else if(c.last<=w.time){send('fight',{choice:s.board.stance});c.last=w.time+1}
  return out
 }
 const d=range(s,e),angle=bearing(s,e),rel=wrap(angle-s.yaw),bank=rel>0?'right':'left'
 const ready=boardable(e)
 const course=ready&&c.step.prize?angle:angle-Math.sign(rel)*clamp(PI/2-(d-93)*.006,.72,1.96)
 send('helm',{helm:clamp(wrap(course-s.yaw-s.turn*.69)*2,-1,1),oars:0})
 const sail=ready&&c.step.prize?d>55?3:1:d>135?2:1
 if(s.sail!==sail)send('canvas',{sail})
 if(trace&&Number.isInteger(w.time))console.error(w.time,p.id,s.hp,s.hull,round(d),e.hull,e.hp,e.rig,e.crew,e.tactic,ready,s.aground)
 if(ready&&c.step.prize){
  if(boardCheck(s,e,w.time).ok)send('board',{id:e.id})
  return out
 }
 if(e.aimAt>w.time&&notice(c,e.id+'/'+e.aimAt,e.aimAt-w.time<.55)&&!s.brace)send('brace')
 const target=offset(e,0,-e.speed*(.25+d/specs(s).shot.v))
 if(s.ready[bank]<=w.time&&abs(abs(rel)-PI/2)<.53){
  send('ammo',{ammo:c.step.prize?'chain':'round'})
  send('fire',{bank,target})
 }
 if(s.ready.deck<=w.time)send('fire',{bank:'deck',target})
 return out
}
async function run(n,index,count,still,attempt){
 const {g,id,crew}=load(n,index,count,attempt,still),{w}=g,seaFight=!!crew[0].step.ship
 let outcome='timeout',ticks=0
 const start=performance.now(),due=[]
 for(;ticks<1500;){
  if(trace&&still&&seaFight&&ticks%100===0)console.error(ticks,crew[0].p.ship.hp,w.fleet.enemies.filter(e=>e.contract).map(o=>[o.hp,o.crew,o.rig,round(range(o,crew[0].p.ship)),o.tactic]),crew[0].p.ships.map(o=>[o.hp,o.active]))
  if(live)due.push(performance.now()+250)
  if(!still)for(const c of crew)c.queue.push((seaFight?sea:foot)(c,w,id))
  // Observe at the tick boundary. Deliver that input a quarter second
  // later, between the second and third 100 ms server updates.
  if(live)await wait(Math.max(0,(ticks<2?start+100*ticks+50:due.shift())-performance.now()))
  if(!still&&ticks>=2)for(const c of crew)for(const {a,dx,dz} of c.queue.shift()){
   const {p}=c
   if(a.type==='navy')a.rev=p.ship.rev
   else if(a.type==='skiff'){
    const boat=w.province.skiffs[p.travel.row]
    Object.assign(a,{x:boat.x+dx,z:boat.z+dz})
   }
   else if(a.op==='move'&&p.travel)Object.assign(a,{x:p.travel.x+dx,z:p.travel.z+dz})
   g.action(p,a)
  }
  if(live)await wait(Math.max(0,start+100*(ticks+1)-performance.now()))
  g.tick();ticks++
  for(const c of crew)c.low=Math.min(c.low,seaFight?c.p.ship.hp:c.p.hp)
  if(crew.some(c=>c.low<=0||c.p.down||c.p.safe>w.time||!c.p.travel&&!seaFight)){outcome='lost';break}
  if(crew.every(c=>c.p.jobs.open[id]?.s>index)){outcome='won';break}
 }
 const result={n,index,count,still,attempt:attempt+1,outcome,time:ticks/10,wall:round(performance.now()-start),full:seaFight?crew[0].p.ship.rating:100,low:crew.map(c=>Math.max(0,c.low)),guards:crew.map(c=>[c.guard,c.miss])}
 console.log(JSON.stringify(result))
 return result
}
for(const arg of process.argv.slice(2)){
 const [n,k]=arg.split('.').map(Number)
 for(const count of (process.env.COUNT?[+process.env.COUNT]:[1,2]))for(const i of k==null?stages[n]:[k]){
  for(let a=0;a<+(process.env.TRIES||1);a++){
   const o=await run(n,i,count,!!process.env.STILL,a)
   if(o.outcome==='won'||process.env.STILL)break
  }
 }
}
