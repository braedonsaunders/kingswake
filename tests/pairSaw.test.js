import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {siteAction} from '../server/places.js'
import {doingAction,tickDoing} from '../server/doing.js'
import {siteById,markAt} from '../shared/sites.js'
import {sawPos,sawRiderLocal,MAX_PAIR_WAIT} from '../shared/pair.js'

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

test('The Fallen Pine crosscut saw: two unrelated players pull alternating strokes, deepen the kerf, split the pine, and earn one-time wedge',()=>{
 const {world,msgs}=setup()
 const site=siteById.get('fallen-pine-saw')
 const mark=site.marks.find(m=>m.id==='do.saw-pine')
 assert.ok(site&&mark,'fallen-pine-saw site and mark exist')
 const at=markAt(site,mark,world.w.time,world.w)

 const a=addPlayer(world,1,'Rowan',at)
 const b=addPlayer(world,2,'Clara',{x:at.x+2.4,y:at.y,z:at.z+.8})
 const c=addPlayer(world,3,'Bram',{x:at.x-1.2,y:at.y,z:at.z+1.0})

 // 1. Rowan offers -> waits <= 10 s.
 siteAction(world,a,{site:site.id,mark:mark.id})
 assert.ok(a.pair&&a.pair.s===site.id)
 assert.ok(a.pair.u-world.w.time<=MAX_PAIR_WAIT)

 // 2. Clara joins -> both grip opposite handles of the crosscut saw (role 0 & role 1).
 siteAction(world,b,{site:site.id,mark:mark.id})
 assert.equal(a.doing?.k,'saw')
 assert.equal(b.doing?.k,'saw')
 assert.equal(a.doing.track.role,0)
 assert.equal(b.doing.track.role,1)

 // Third player cannot hijack occupied saw and does not leak p.pair.
 siteAction(world,c,{site:site.id,mark:mark.id})
 assert.equal(c.doing,undefined)
 assert.equal(c.pair,undefined)
 assert.ok(msgs.some(m=>m.only===c.id&&/already on the saw/i.test(m.text)))

 // 3. Pulling twice on the same side barely nibbles and drops sync.
 doingAction(world,a,{k:'pull'})
 world.w.time+=.35;tickDoing(world)
 const c1=world.w.province.sites.state['fallen-pine-saw.saw'].c
 doingAction(world,a,{k:'pull'})
 world.w.time+=.35;tickDoing(world)
 const stSame=world.w.province.sites.state['fallen-pine-saw.saw']
 assert.equal(stSame.sync,0,'pulling same side twice drops sync')
 assert.ok(stSame.c-c1<.03,'out-of-step pull barely nibbles')

 // Verify riders stand directly opposite each other across the fallen pine.
 const r0=sawRiderLocal(stSame,world.w.time,0)
 const r1=sawRiderLocal(stSame,world.w.time,1)
 assert.ok(Math.abs((r1.x-r0.x)-2.64)<.05,'sawyers stand opposite each other across the trunk')

 // 4. Alternating pulls in rhythm bite deep and split the pine cleanly!
 let turn=1
 for(let step=0;step<14;step++){
  const who=turn++%2?b:a
  doingAction(world,who,{k:'pull'})
  world.w.time+=.42;tickDoing(world)
  if(world.w.province.sites.state['fallen-pine-saw.saw'].split)break
 }
 const stDone=world.w.province.sites.state['fallen-pine-saw.saw']
 assert.equal(stDone.split,1,'alternating pulls split the pine cleanly')
 assert.equal(stDone.c,1,'kerf reaches 100%')
 assert.equal(a.doing,undefined,'Rowan freed cleanly on split')
 assert.equal(b.doing,undefined,'Clara freed cleanly on split')
 assert.ok(a.tales.includes('fallen-pine-saw-won')&&b.tales.includes('fallen-pine-saw-won'))
 assert.equal(a.goods.wedge,1,'Rowan receives one-time steel timber wedge')
 assert.equal(b.goods.wedge,1,'Clara receives one-time steel timber wedge')

 // Compact wire state check.
 const wireSize=JSON.stringify(stDone).length
 assert.ok(wireSize<140,'wire saw state stays compact: '+wireSize+' bytes')

 // Trunk resets after ~14 s unoccupied so the next pair can saw fresh.
 world.w.time+=15;tickDoing(world)
 const stReset=sawPos(world.w.province.sites.state['fallen-pine-saw.saw'],world.w.time)
 assert.equal(stReset.split,0,'fresh log ready after cooldown')
 assert.equal(stReset.c,0)
})

test('The Fallen Pine crosscut saw: solo fallback with Henri Beaudoin, counter-pulls, freeing both at once, and dismount rule',()=>{
 const {world,msgs}=setup()
 const site=siteById.get('fallen-pine-saw')
 const mark=site.marks.find(m=>m.id==='do.saw-pine')
 const at=markAt(site,mark,world.w.time,world.w)

 const a=addPlayer(world,10,'Rowan',at)
 const b=addPlayer(world,11,'Maren',{x:at.x+2.2,y:at.y,z:at.z+1.0})

 // Dismount rule.
 a.travel.ride=1
 siteAction(world,a,{site:site.id,mark:mark.id})
 assert.equal(a.pair,undefined)
 assert.ok(msgs.some(m=>m.only===a.id&&/Dismount first/i.test(m.text)))
 a.travel.ride=0
 world.w.time+=1

 // Wait runs out after 10 s -> solo fallback with Henri Beaudoin.
 siteAction(world,a,{site:site.id,mark:mark.id})
 assert.ok(a.pair)
 world.w.time+=MAX_PAIR_WAIT+.1
 tickDoing(world)
 assert.equal(a.doing?.k,'saw')
 assert.equal(a.doing.track.solo,'henri')

 // Pulling triggers Henri's opposite counter-pull ~0.5 s later!
 doingAction(world,a,{k:'pull'})
 const cAfterRowan=world.w.province.sites.state['fallen-pine-saw.saw'].c
 for(let i=0;i<7;i++){world.w.time+=.1;tickDoing(world)}
 const stSolo=world.w.province.sites.state['fallen-pine-saw.saw']
 assert.ok(stSolo.c>cAfterRowan+.04,'Henri answered with opposite pull stroke')
 assert.ok(stSolo.x>0,'blade pulled across to Henri side')

 // Step off -> then test paired disconnect frees partner on the exact same tick!
 doingAction(world,a,{})
 assert.equal(a.doing,undefined)
 world.w.time+=1
 siteAction(world,a,{site:site.id,mark:mark.id})
 siteAction(world,b,{site:site.id,mark:mark.id})
 assert.equal(a.doing?.k,'saw')
 assert.equal(b.doing?.k,'saw')
 world.remove(a)
 assert.equal(b.doing,undefined,'disconnecting frees partner on the exact same tick')
 assert.ok(msgs.some(m=>m.only===b.id&&/left the saw/i.test(m.text)))
})
