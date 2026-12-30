import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {siteAction} from '../server/places.js'
import {doingAction,tickDoing} from '../server/doing.js'
import {siteById,markAt} from '../shared/sites.js'
import {handcarPos,handcarRiderLocal,MAX_PAIR_WAIT} from '../shared/pair.js'

function setup(){
 const world=new World({save:false})
 const msgs=[]
 const orig=world.msg.bind(world)
 world.msg=(text,sound='',only)=>{msgs.push({text,sound,only});return orig(text,sound,only)}
 return {world,msgs}
}

function addPlayer(world,id,name,at){
 const p=world.add(id,{name,clan:''})
 p.travel={x:at.x,y:at.y,z:at.z,yaw:0,pitch:0,posture:0,swim:0,row:0,ride:0,cart:null,deck:null,aboard:false}
 p.hp=100
 return p
}

test('The High Trestle handcar: two unrelated players pump in opposite rhythm, reach bent twelve, coast back, and brake',()=>{
 const {world,msgs}=setup()
 const site=siteById.get('trestle-handcar')
 const mark=site.marks.find(m=>m.id==='do.handcar-ride')
 assert.ok(site&&mark,'trestle-handcar site and mark exist')
 const at=markAt(site,mark,world.w.time,world.w)

 const a=addPlayer(world,1,'Rowan',at)
 const b=addPlayer(world,2,'Clara',{x:at.x+2.2,y:at.y,z:at.z+1.1})
 const c=addPlayer(world,3,'Bram',{x:at.x+1.0,y:at.y,z:at.z-1.5})

 // 1. Rowan boards -> waits <= 10 s for nearby friend.
 siteAction(world,a,{site:site.id,mark:mark.id})
 assert.ok(a.pair&&a.pair.s===site.id,'Rowan offers to pair')
 assert.ok(a.pair.u-world.w.time<=MAX_PAIR_WAIT,'wait never exceeds 10 s')

 // 2. Clara joins -> both board the exact same handcar on opposite handles (role 0 & role 1).
 siteAction(world,b,{site:site.id,mark:mark.id})
 assert.equal(a.doing?.k,'handcar')
 assert.equal(b.doing?.k,'handcar')
 assert.equal(a.doing.track.role,0)
 assert.equal(b.doing.track.role,1)
 assert.equal(a.doing.track.pair,b.id)
 assert.equal(b.doing.track.pair,a.id)

 // Verify third player cannot hijack occupied car and does not leak p.pair.
 siteAction(world,c,{site:site.id,mark:mark.id})
 assert.equal(c.doing,undefined)
 assert.equal(c.pair,undefined)
 assert.ok(msgs.some(m=>m.only===c.id&&/out on the trestle/i.test(m.text)))

 // 3. Out-of-step (same player twice) builds much less speed than alternating opposite strokes.
 doingAction(world,a,{k:'pump'})
 world.w.time+=.35;tickDoing(world)
 const vSingle=world.w.province.sites.state['trestle-handcar.car'].v
 doingAction(world,a,{k:'pump'})
 world.w.time+=.35;tickDoing(world)
 const carAfterSame=world.w.province.sites.state['trestle-handcar.car']
 assert.equal(carAfterSame.sync,0,'pumping same side twice drops sync')

 // 4. Alternate opposite strokes in rhythm all the way to bent twelve!
 let turn=0
 for(let step=0;step<28;step++){
  const who=turn++%2?b:a
  doingAction(world,who,{k:'pump'})
  for(let sub=0;sub<4;sub++){world.w.time+=.12;tickDoing(world)}
  if(world.w.province.sites.state['trestle-handcar.car'].peak)break
 }
 const carPeak=world.w.province.sites.state['trestle-handcar.car']
 assert.equal(carPeak.peak,1,'paired opposite pumping reaches bent twelve lookout')
 assert.ok(carPeak.u>=.94,'handcar reached far end of trestle')
 assert.ok(a.tales.includes('trestle-handcar-won')&&b.tales.includes('trestle-handcar-won'),'both riders earn paired tale')
 assert.equal(a.goods.tools,1,'Rowan receives one-time rail tools bonus')
 assert.equal(b.goods.tools,1,'Clara receives one-time rail tools bonus')

 // Verify shared wire state stays compact (< 140 bytes).
 const wireSize=JSON.stringify(carPeak).length
 assert.ok(wireSize<140,'wire car state stays compact: '+wireSize+' bytes')

 // Verify both riders sit on opposite ends of the exact same moving car.
 const r0=handcarRiderLocal(carPeak,world.w.time,0)
 const r1=handcarRiderLocal(carPeak,world.w.time,1)
 assert.ok(Math.abs((r1.z-r0.z)-2.04)<.05,'riders stand opposite each other across walking beam')

 // 5. Release pumping -> gravity coasts the car smoothly back down the trestle!
 const uBeforeCoast=carPeak.u
 for(let i=0;i<25;i++){world.w.time+=.15;tickDoing(world)}
 const carCoast=world.w.province.sites.state['trestle-handcar.car']
 assert.ok(carCoast.u<uBeforeCoast-.05,'handcar coasts back down the grade when pump released')
 assert.ok(carCoast.v<-1.0,'negative velocity while coasting back')

 // 6. Hold iron brake -> decelerates cleanly to a full stop mid-trestle!
 doingAction(world,b,{k:'brake',on:1})
 for(let i=0;i<15;i++){world.w.time+=.1;tickDoing(world)}
 const carBraked=world.w.province.sites.state['trestle-handcar.car']
 assert.equal(carBraked.b,1,'brake state active')
 assert.ok(Math.abs(carBraked.v)<.25,'iron brake brings car to a halt mid-trestle')
 doingAction(world,b,{k:'brake',on:0})

 // 7. Stepping off frees BOTH riders on the exact same tick!
 doingAction(world,a,{})
 assert.equal(a.doing,undefined,'Rowan freed')
 assert.equal(b.doing,undefined,'Clara freed on same tick')
 assert.ok(msgs.some(m=>m.only===b.id&&/stepped off the handcar/i.test(m.text)))
})

test('The High Trestle handcar: solo fallback with Gord McAllister, counter-strokes, disconnect/attack freeing, and dismount rule',()=>{
 const {world,msgs}=setup()
 const site=siteById.get('trestle-handcar')
 const mark=site.marks.find(m=>m.id==='do.handcar-ride')
 const at=markAt(site,mark,world.w.time,world.w)

 const a=addPlayer(world,10,'Rowan',at)
 const b=addPlayer(world,11,'Maren',{x:at.x+3,y:at.y,z:at.z+1})

 // Dismount rule: cannot board from horseback.
 a.travel.ride=1
 siteAction(world,a,{site:site.id,mark:mark.id})
 assert.equal(a.pair,undefined)
 assert.ok(msgs.some(m=>m.only===a.id&&/Dismount first/i.test(m.text)))
 a.travel.ride=0
 world.w.time+=1

 // Wait runs out after 10 s -> starts solo with Gord McAllister automatically!
 siteAction(world,a,{site:site.id,mark:mark.id})
 assert.ok(a.pair)
 world.w.time+=MAX_PAIR_WAIT+.1
 tickDoing(world)
 assert.equal(a.doing?.k,'handcar')
 assert.equal(a.doing.track.solo,'gord')
 assert.equal(world.w.province.sites.state['trestle-handcar.car'].solo,'gord')

 // Pumping once triggers Gord's automatic opposite counter-stroke ~0.46 s later!
 doingAction(world,a,{k:'pump'})
 const p0=world.w.province.sites.state['trestle-handcar.car'].p
 for(let i=0;i<8;i++){world.w.time+=.1;tickDoing(world)}
 const carSolo=world.w.province.sites.state['trestle-handcar.car']
 assert.ok(carSolo.u>0&&carSolo.p>p0+3.0,'Gord answered with opposite counter-stroke and drove car forward')

 // Attack frees solo rider cleanly; unoccupied car coasts back to platform.
 a.hp=75
 tickDoing(world)
 assert.equal(a.doing,undefined,'attack frees rider immediately')
 for(let i=0;i<60;i++){world.w.time+=.2;tickDoing(world)}
 const carReset=handcarPos(world.w.province.sites.state['trestle-handcar.car'],world.w.time)
 assert.ok(carReset.u<.02,'unoccupied car returns cleanly to boarding deck')
})
