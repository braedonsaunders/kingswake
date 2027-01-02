import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {inTurn} from '../server/fairway.js'
import {vessel,hulls,specs,beamOf,draught,offset,drive,sailing,windAt} from '../shared/navy.js'
import {mooring} from '../shared/harbours.js'
import {castOff,end,lasts,canvasOf} from '../shared/pilotage.js'

// Include Snow Goose's departure from Still Water and the busy packet crossing at Veil.
// Replay on the game tick, independently of the hands' coarser forecast.
test('every port gives every hull a clear run in four winds',{timeout:120000},t=>{
 const world=new World(),{atlas,w}=world
 for(const time of [19102.6,200,1050,0]){
  let count=0,waited=0,total=0,longest=0
  const blocked=[]
  for(const port of atlas.ports)for(const hull in hulls){
   w.time=time;w.province.galley={}
   const s=vessel(1,port,hull),h=specs(s),what=hull+' at '+port.id+' at '+time
   Object.assign(s,mooring(port,s,atlas))
   const tryNow=()=>inTurn(world,s,port,(wait,foul)=>castOff(atlas,port,s,w.time,{wait,foul,land:w.province}))
   let {plan,first}=tryNow()
   if(!plan){
    // Timetabled traffic can hold a ship at her lines for the whole
    // thirty seconds. Check the same departure again on the next watch.
    assert.ok(first?.ship||first?.packet,what)
    for(let n=0;n<3&&!plan;n++){w.time+=90;plan=tryNow().plan}
    if(!plan){blocked.push(what);continue}
   }
   const delay=plan.wait||0
   count++;total+=delay;longest=Math.max(delay,longest)
   if(delay)waited++
   assert.ok(delay<=30,what)
   Object.assign(s,end(plan),{sail:2,canvas:.5,anchor:false,rudder:0,turn:0})
   const half=beamOf(h)/2,need=draught(h)
   for(let d=-h.L*.45;d<=150+h.L/2;d++)for(const side of [-half,0,half]){
    const q=offset(s,side,-d)
    assert.ok(atlas.height(q.x,q.z)<-need,what+' at '+d+' m')
   }
   if(plan.still){
    assert.equal(end(plan).speed,0,what)
    assert.equal(canvasOf(plan,1e6),0,what)
    continue
   }
   const at=w.time+lasts(plan)
   // Ships gather way faster than they did, so this is as far as two minutes used to be.
   for(let i=1;i<=1100;i++){
    Object.assign(s,drive(s,h,sailing(s,at+i/10,h),0,.1))
    assert.ok(atlas.height(s.x,s.z)<-need,what+' after '+i/10+' s')
   }
  }
  t.diagnostic(Math.round(windAt(time).yaw*180/Math.PI)+' degrees, '+waited+' of '+count+' waited, '+total+' s total, '+longest+' s longest')
  assert.deepEqual(blocked,[])
 }
})

test('the helm stays at the pier until the crossing is clear, and stays there if the channel is shut',()=>{
 const world=new World(),{atlas}=world,port=atlas.ports.find(p=>p.id==='elm'),s=vessel(1,port,'swift')
 Object.assign(s,mooring(port,s,atlas))
 const p=castOff(atlas,port,s,0,{foul:q=>(q.wait||0)<12})
 assert.equal(p.wait,12)
 assert.equal(p.runs[0][0],2)
 assert.equal(p.runs[0][1],12)
 assert.equal(castOff(atlas,port,s,0,{foul:()=>true}),null)
})
