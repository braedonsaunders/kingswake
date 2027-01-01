import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {initWaterMeetings,tickWaterMeetings,waterMeetings,meetingAction} from '../server/waterMeetings.js'
import {oddities,kettleAt} from '../shared/lakeOddities.js'
import {boatById,whereAt} from '../shared/traffic.js'
import {ACTIVE_MEETING_KINDS,meetingAt,meetingPrompt} from '../shared/waterMeetings.js'

function pass(q){
 const events=[],w=new World(null,e=>events.push(e)),a=w.add('one','One'),b=w.add('two','Two')
 w.w.time=1500
 initWaterMeetings(w)
 w.waterMeetings.newUntil.clear()
 if(q.id==='breakfast')q=kettleAt(whereAt(boatById(w.atlas,999508),w.w.time+21))
 for(const p of [a,b]){
  p.travel=null
  // Nobody knocks under the keel here: only the small sights are looked at.
  p.skyRest=1e9
  Object.assign(p.ship,{x:q.x,z:q.z+(p===a?265:340),yaw:0,speed:14,active:true,anchor:false})
 }
 const advance=n=>{for(let j=0;j<n;j++){w.w.time++;tickWaterMeetings(w)}}
 return {w,a,b,events,advance}
}
for(const q of Object.values(oddities))test(q.id+' belongs to its stretch and both crews get the same single reply',()=>{
 const {w,a,b,events,advance}=pass(q)
 assert.ok(!ACTIVE_MEETING_KINDS.includes(q.id))
 advance(21)
 const [m]=waterMeetings(w)
 assert.equal(m?.kind,q.id)
 assert.equal(meetingPrompt(m,true,a.id,w.w.time),q.ask)
 meetingAction(w,a,{id:m.id})
 assert.equal(waterMeetings(w)[0].state,'idle')
 advance(20)
 const at=meetingAt(m,w.w.time)
 for(const p of [a,b]){
  p.ship.x=at.x;p.ship.z=at.z
 }
 for(const p of [b,a])meetingAction(w,p,{id:m.id})
 assert.deepEqual(events.filter(e=>e.text===q.reply).map(e=>e.only).sort(),[a.id,b.id].sort())
 assert.equal(meetingPrompt(waterMeetings(w)[0],true,a.id,w.w.time),'')
 for(const p of [a,b])p.ship.z=q.z+265
 advance(55)
 assert.equal(waterMeetings(w).length,0)
 assert.equal([...w.waterMeetings.groups.values()][0].quiet,96)
})
test('A fight keeps even the small meetings off the course',()=>{
 const {w,a,advance}=pass(oddities.laundry)
 w.w.fleet.enemies.push({x:a.ship.x,z:a.ship.z,hp:50})
 advance(70)
 assert.equal(waterMeetings(w).length,0)
})

test('Breakfast follows the working raft and goes away if she sinks',()=>{
 const {w,advance}=pass(oddities.breakfast)
 advance(36)
 const [m]=waterMeetings(w)
 assert.equal(m?.raft,999508)
 const at=meetingAt(m,w.w.time),q=kettleAt(whereAt(boatById(w.atlas,m.raft),w.w.time))
 assert.ok(Math.hypot(at.x-q.x,at.z-q.z)<.01)
 const v=w.w.province
 ;(v.damageAtSea??={})['t'+m.raft]={sunk:w.w.time}
 advance(1)
 assert.equal(waterMeetings(w).length,0)
})

test('A late tug cannot pay the kettle line back out',()=>{
 const {w,a,advance,events}=pass(oddities.breakfast)
 advance(21)
 const [start]=waterMeetings(w)
 assert.equal(meetingAt(start,w.w.time).tow,20)
 advance(144)
 const [end]=waterMeetings(w)
 const at=meetingAt(end,w.w.time)
 assert.ok(at.tow<12)
 Object.assign(a.ship,{x:at.x,z:at.z})
 meetingAction(w,a,{id:start.id})
 assert.equal(meetingAt(waterMeetings(w)[0],w.w.time).tow,at.tow)
 advance(7)
 meetingAction(w,a,{id:start.id})
 assert.equal(waterMeetings(w).length,0)
 assert.equal(events.filter(e=>e.only===a.id&&e.text===oddities.breakfast.reply).length,1)
})
