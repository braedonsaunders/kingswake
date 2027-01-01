import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {tickJobs} from '../server/jobs.js'
import {tendHouse} from '../server/redwake.js'
import {readJob,stepTarget} from '../shared/jobs.js'
import {orders,rankOf} from '../shared/orders.js'
import {iceClock} from '../shared/ice.js'
import {yearStartFor} from '../shared/season.js'
import {range,plot} from '../shared/navy.js'
import {townAt,walkable} from '../shared/lakeside.js'
import {bridgeClock} from '../shared/bridgePlan.js'
import {attend} from '../shared/attend.js'
import {district} from '../shared/streets.js'
import {tickCards} from '../server/cards.js'
import {think} from '../shared/cards.js'
import {isNight} from '../shared/talk.js'
import {fogAt} from '../shared/fog.js'
import {pause} from '../shared/shoal.js'

// A single journey with server movement and jobs. Fast-forward the clock
// between inputs. No simulated fleet, hunger, wildlife or unrelated NPC AI.
const world=new World(),{w,atlas}=world,p=world.add('boots','Wren')
w.time=1600
w.yearStart=yearStartFor(w.time,1,4)
const day=()=>{iceClock(atlas,w,plot);bridgeClock(w);tendHouse(world)}
day()
const job=(id,op,choice)=>world.action(p,{type:'job',op,id,rev:p.jobs.rev,choice})
job('redwake','joinOrder')
const quiet=process.argv.includes('--quiet')
let metres=0,moves=0,id='red.sole'
const read=()=>readJob(id,p.jobs)
const get=()=>{
 const who=(read().step?.who||read().job.giver).split('.')[0]
 const port=atlas.ports.find(o=>o.id===who)
 if(port)attend(district(atlas,port),w.time)
 return stepTarget(read(),w.time,w,p.id)
}
const spawn=get()
p.ship.active=p.atYard=false
p.travel={x:spawn.x,z:spawn.z,y:spawn.y,yaw:0,pitch:0,steps:0}
function move(x,z,input={},dt=.1){
 const {x:u,z:v}=p.travel
 w.time=Math.round((w.time+dt)*10)/10
 day()
 const yaw=Math.atan2(x-u,v-z)
 world.action(p,{type:'expedition',op:'move',x,z,yaw,pitch:0,tool:'hands',...input})
 const d=Math.hypot(p.travel.x-u,p.travel.z-v)
 assert.ok(d<=Math.hypot(x-u,z-v)+.55)
 metres+=d;moves++
 tickJobs(world)
 return d
}
// Find a walkable detour through a door or round a fence. The server
// validates every proposed leg again including the space between samples.
function detour(goal,r,grid){
 const start=p.travel,front=[{q:start,cost:0,i:0,j:0,score:0}],seen=new Map()
 const init=range(start,goal)
 for(let n=0;n<3500&&front.length;n++){
  let best=0
  for(let k=1;k<front.length;k++)if(front[k].score<front[best].score)best=k
  const a=front[best];front[best]=front.at(-1);front.pop()
  const left=range(a.q,goal)
  if(left<r||left<init-8){
   const path=[]
   for(let h=a;h.prev;h=h.prev)path.unshift(h.q)
   return path
  }
  for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){
   if(!di&&!dj)continue
   const i=a.i+di,j=a.j+dj,key=i*1e5+j
   const cost=a.cost+Math.hypot(di,dj)*grid
   if(cost>=(seen.get(key)??Infinity))continue
   const q={...a.q},steps=Math.ceil(6*grid*Math.hypot(di,dj))
   let ok=true
   for(let m=1;m<=steps;m++){
    const x=start.x+(a.i+di*m/steps)*grid,z=start.z+(a.j+dj*m/steps)*grid
    if(!walkable(atlas,q,x,z,w.province)||q.fall){ok=false;break}
   }
   if(!ok)continue
   seen.set(key,cost)
   front.push({q,cost,i,j,score:cost+1.38*range(q,goal),prev:a})
  }
 }
}
function travel(goal,r,index){
 let path=[],stuck=0
 for(let n=0;n<16000;n++){
  const q=p.travel
  if(read().index!==index||read().done)return
  if(range(q,goal)<r)return
  const aim=path.shift()||goal,d=range(q,aim)
  const length=Math.min(d,d>14?5.6:1.25)
  const walked=move(q.x+(aim.x-q.x)*length/d,q.z+(aim.z-q.z)*length/d,{},Math.max(.1,Math.ceil(length/(q.swim?3:6)*10)/10))
  if(walked<.02){
   path=detour(goal,r,1.3)||detour(goal,r,.45)
   if(!path||stuck++>16)throw Error('No path from '+JSON.stringify(q)+' to '+JSON.stringify([goal.x,goal.z,r]))
  }else if(!path.length)stuck=0
 }
 throw Error('Walk limit')
}
const command=a=>world.action(p,{type:'cards',...a})
function cards(){
 command({op:'sit',rival:'elm'})
 const t=world.tables?.get(p.id)
 assert.ok(t,'at the card table')
 for(let i=0;i<500&&!t.m.over;i++){
  if(!t.m.turn){
   const a=think(t.m,0,.6,()=>.4,4)
   command(a?{op:'play',u:a.u,w:a.w}:{op:'enough'})
  }
  w.time++;tickCards(world)
 }
 assert.ok(t.m.over&&!t.m.over.left)
}
function perform(k,index){
 if(k==='annis')cards()
 if(k==='scuttle'||k==='trail'||k==='heels'||k==='stitch')while(!isNight(w.time))w.time++
 if(k==='oar')while(fogAt(w.time,p.travel.x,p.travel.z).inside<.4)w.time++
 for(let i=0;i<270&&read().index===index&&!read().done;i++){
  const q=p.travel
  const low=['catch','wax','seal','dip','seam','bung','scuttle','pennant','smear'].includes(k)?2:1
  const posture=['lift','shoes','papers','inspect','bind','duel','muster','ports'].includes(k)?0:low
  const tool=['resin','burn','muster','ports'].includes(k)?'lantern':['duel','bind'].includes(k)?'sword':'hands'
  const drift=k==='stroke'&&!pause(w.time)?.09:k==='well'&&!q.swim?.014:0
  const depth=k==='well'||k==='pennant'||k==='dip'?1.45:0
  const rung=q.rung?Math.min(1,q.y+.18):undefined
  move(q.x+drift,q.z,{posture,tool,depth,rung,guard:tool==='sword'})
 }
 if(!read().done&&read().index===index)throw Error(k+' stalled '+JSON.stringify([p.travel,p.tool,read().record]))
}
for(id of orders.redwake.quests){
 const start=metres
 for(let i=0;i<25&&!read().done;i++){
  const {step,index,offer}=read(),k=step?.trick
  const goal=get()
  const radius=k==='well'?.16:k==='annis'?1.2:k?goal.r*.71:goal.r*.79
  console.log(id,index,k||step?.do||'offer',Math.round(range(p.travel,goal)),Math.round(w.time))
  travel(goal,radius,index)
  if(read().done||read().index!==index)continue
  if(p.travel.swim&&(!k&&goal.personKey||['shoes','tally','inspect','muster','count','bind','clay','sheets','hymn'].includes(k))){
   // The ice road can leave the pier in open water. Take the ramp.
   const town=townAt(atlas,goal.x,goal.z)
   if(town){travel(town.world(0,6),1.3,index);continue}
  }
  if(range(get(),p.travel)>goal.r)continue
  if(offer){
   job(id,'accept');assert.ok(read().record,id+' offer')
  }else if(k)perform(k,index)
  else{
   const choice=Number(id==='red.measure'||id==='red.black'||!quiet&&(id==='red.decline'||id==='red.mist'))
   job(id,'step',choice)
   assert.ok(read().done||read().index!==index,id+' step '+index)
  }
 }
 assert.ok(read().done,id)
 console.log('DONE',id,Math.round(metres-start),read().done.e||'-',rankOf(p,'redwake'))
}
assert.equal(p.jobs.done['red.decline'].e,quiet?'refuse':'disarm')
assert.equal(p.jobs.done['red.mist'].e,quiet?'fog':'steel')
assert.equal(rankOf(p,'redwake'),5)
assert.equal(orders.redwake.quests.length,21)
console.log('FINISH',moves,'movement inputs',Math.round(metres),'metres',Math.round((w.time-1600)*10)/10,'lake seconds')
