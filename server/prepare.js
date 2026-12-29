import {district} from '../shared/streets.js'
import {coves} from '../shared/anchorages.js'
import {hunts,patrolAt} from '../shared/patrols.js'
import {around,boatsOf,size} from '../shared/traffic.js'
import {nearbyGrove} from '../shared/grove.js'
import {herds} from '../shared/wildlife.js'
import {survey} from './citizens.js'
import {rounds} from '../shared/rounds.js'
import {prepareHolds} from './holds.js'

// These tables depend on geography. Fill them before starting the clock,
// without ticking a copy of the lake or advancing anybody's journey.
export function prepare(world){
 const {atlas,w,people}=world
 const towns=[]
 for(const port of atlas.ports){
  const d=district(atlas,port),day=rounds(d)
  if(port.id==='west'||Object.values(people).some(p=>p.travel&&Math.hypot(p.travel.x-port.x,p.travel.z-port.z)<650))survey(d,true)
  else towns.push(d)
  for(const {k} of day.who)day.at(k,w.time,w.shops)
 }
 // Street furniture away from a landing can be surveyed a street at
 // a time. The schedule and its ground graph are already complete.
 function streets(){
  if(world.safe('streets',()=>!!survey(towns[0]).plan)!==false)towns.shift()
  if(towns.length)setImmediate(streets)
 }
 if(towns.length)setImmediate(streets)
 prepareHolds(world)
 const west=atlas.ports.find(p=>p.id==='west')
 if(west)preparePlace(world,west)
 for(const e of [...w.fleet.enemies,...coves.flatMap(c=>c.berths),...hunts.map(r=>patrolAt(r,w.time))])around(atlas,w.time,e.x,e.z,860)
 for(const p of Object.values(people).sort((a,b)=>(b.left?.at||0)-(a.left?.at||0)).slice(0,12)){
  const q=p.travel||p.ship
  if(q)preparePlace(world,q)
 }
}
// around() visits all adjacent cells. Include both sides of an edge
// even when the saved boat is only a fraction of a metre from crossing.
function* channels(atlas,x,z,margin){
 for(let i=Math.floor((x-margin)/size)-1;i<=Math.floor((x+margin)/size)+1;i++)
  for(let j=Math.floor((z-margin)/size)-1;j<=Math.floor((z+margin)/size)+1;j++){
   boatsOf(atlas,i,j);yield
  }
}
function preparePlace({atlas},q){
 for(const _ of channels(atlas,q.x,q.z,120)){}
 herds(atlas,q.x,q.z,650)
 nearbyGrove(atlas.source,q.x,q.z,60)
}

// Townsfolk can wait for a path. A player at the helm cannot. Take a
// millisecond at a time, yielding to the socket between searches too.
export function paths(world){
 const queue=[]
 function next(){
  const task=queue[0],until=performance.now()+1
  try{
   while(!task.cancel){
    const step=task.run.next()
    if(step.done){task.done=true;task.way=step.value;break}
    if(performance.now()>=until)return setImmediate(next)
   }
  }catch(e){task.done=true;task.error=e}
  queue.shift()
  if(queue.length)setImmediate(next)
 }
 return function*(feet,q,to,short){
  for(;;){
   const task={run:feet.plan(q,to,short),revision:feet.revision}
   if(queue.push(task)===1)setImmediate(next)
   try{while(!task.done)yield world.w.time+.1}
   finally{task.cancel=true}
   if(task.error)throw task.error
   if(task.revision===feet.revision)return task.way
  }
 }
}

// Survey a strip beyond what a fast rider can reach before the next
// report. Work cell by cell so a new shore cannot monopolize a turn.
export function scouting(world){
 const last=new WeakMap(),queue=[]
 function step(){
  const start=performance.now()
  while(queue.length){
   const it=queue[0]
   if(world.safe('scouting',()=>it.next().done)!==false)queue.shift()
   if(performance.now()-start>=.7)break
  }
  if(queue.length)setImmediate(step)
 }
 function* strip(x,z){
  const {atlas}=world
  for(let a=-800;a<=800;a+=400)for(let b=-800;b<=800;b+=400){
   herds(atlas,x+a,z+b,0);yield
  }
  yield* channels(atlas,x,z,200)
 }
 return (people=world.active.values())=>{
  for(const p of people){
   const q=p.travel||p.ship,old=last.get(p)
   if(!q||old&&Math.hypot(q.x-old.x,q.z-old.z)<110)continue
   last.set(p,{x:q.x,z:q.z})
   if(queue.push(strip(q.x,q.z))===1)setImmediate(step)
  }
 }
}
