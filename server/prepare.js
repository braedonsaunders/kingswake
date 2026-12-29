import {district} from '../shared/streets.js'
import {around} from '../shared/traffic.js'
import {nearbyGrove} from '../shared/grove.js'
import {herds} from '../shared/wildlife.js'
import {survey} from './citizens.js'
import {prepareHolds} from './holds.js'

// These tables depend on geography. Fill them before starting the clock,
// without ticking a copy of the lake or advancing anybody's journey.
export function prepare(world){
 const {atlas,w,people}=world
 for(const port of atlas.ports){
  const {day}=survey(district(atlas,port),true)
  for(const {k} of day.who)day.at(k,w.time,w.shops)
 }
 prepareHolds(world)
 const west=atlas.ports.find(p=>p.id==='west')
 if(west)preparePlace(world,west)
 for(const p of Object.values(people).sort((a,b)=>(b.left?.at||0)-(a.left?.at||0)).slice(0,12)){
  const q=p.travel||p.ship
  if(q)preparePlace(world,q)
 }
}
export function preparePlace({atlas,w},q){
 around(atlas,w.time,q.x,q.z,860)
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
