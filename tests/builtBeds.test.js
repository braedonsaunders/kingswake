import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {firstSpace} from '../shared/workshop.js'
import {rooms,roomMap,buildName,mattress,seatOf,stepOf} from '../shared/rooms.js'
import {census,goalsOf,hours,whereIs} from '../shared/holds.js'
import {plans} from '../shared/rules.js'

function closedDeck(g,p,x,z){
 const y=Math.max(1,g.atlas.height(x,z)+.15)
 const b={
  id:++g.w.serial,kind:'deck',x,z,y,r:0,owner:p.id,done:true,paid:{wood:4},
  joinRev:1,
  joinery:{
   e00:{kind:'door',open:false},
   e01:{kind:'wall'},
   e02:{kind:'wall'},
   e03:{kind:'wall'},
   roof:{kind:'gable',r:0}
  }
 }
 g.w.province.builds.push(b)
 return b
}

function townWithCottage(){
 const g=new World(),p=g.add('one','Tess')
 // Dry ground near Last Light coordinates from playtest
 const hx=-20362,hz=-827.5
 const hy=g.atlas.height(hx,hz)
 const hold={id:++g.w.serial,name:'Last Light',x:hx,z:hz,y:hy,owner:p.id,grade:0,with:[],born:0}
 ;(g.w.province.holds??=[]).push(hold)
 g.w.province.builds.push({id:hold.id,kind:'camp',x:hx,z:hz,y:hy,r:0,owner:p.id,done:true,paid:{wood:2}})
 g.w.province.builds.push({id:++g.w.serial,kind:'store',x:hx+6.5,z:hz-8.5,y:g.atlas.height(hx+6.5,hz-8.5),r:0,owner:p.id,done:true,paid:{wood:6}})
 const folk=[
  {id:1,n:'Wren Marsh',k:'goodwife',s:11,t:'cheery',w:'lamp',g:0,j:0,h:0,m:70,x:hx+2,z:hz+2,a:'idle',at:0},
  {id:2,n:'Ignace Birchall',k:'docker',s:22,t:'quick',w:'view',g:0,j:0,h:0,m:70,x:hx+3,z:hz+2,a:'idle',at:0}
 ]
 ;(g.w.province.hearths??={})[hold.id]={stock:{wood:40,stone:20,ore:10,food:30,gold:20},folk,log:[]}
 const deck=closedDeck(g,p,hx+13,hz-12.5)
 p.travel={x:deck.x+1,y:deck.y,z:deck.z+1}
 Object.assign(p.goods,{wood:20,food:10})
 const pos=firstSpace(deck,'cot',[p.travel])
 g.action(p,{type:'workshop',op:'place',base:deck.id,kind:'cot',source:'make',...pos})
 return {g,p,hold,deck,folk,cot:deck.furniture[0]}
}

test('Built bed offers sleep until morning (town and standalone) while keeping rest-for-health',()=>{
 const {g,p,hold,deck,cot}=townWithCottage()
 g.w.time=1400 // evening
 p.hp=40
 // Second choice: rest for health still works
 g.action(p,{type:'workshop',op:'craft',base:deck.id,id:cot.id,kind:'rest'})
 assert.ok(p.hp>40,'rest for health heals')
 // First choice: sleep until morning
 p.hp=55
 g.action(p,{type:'workshop',op:'sleep',base:deck.id,id:cot.id})
 assert.equal(p.hp,100)
 assert.equal(p.resting,hold.id)
 assert.ok(g.rest,'world enters rest state')
 assert.equal(g.rest.hold,hold.id)
 assert.equal(g.rest.till,2434)
 // Waking early via hold up clears rest
 g.action(p,{type:'hold',hold:hold.id,op:'up'})
 assert.equal(p.resting,undefined)
 assert.equal(g.rest,null)
 // Near morning refuses cleanly
 g.w.time=2380
 g.action(p,{type:'workshop',op:'sleep',base:deck.id,id:cot.id})
 assert.equal(g.rest,null)

 // Standalone cottage outside any town uses bed:<id>
 const g2=new World(),p2=g2.add('one','Solo')
 const solo=closedDeck(g2,p2,-20349,-840)
 p2.travel={x:solo.x+1,y:solo.y,z:solo.z+1}
 Object.assign(p2.goods,{wood:10,food:10})
 g2.action(p2,{type:'workshop',op:'place',base:solo.id,kind:'cot',source:'make',...firstSpace(solo,'cot',[p2.travel])})
 g2.w.time=1500
 g2.action(p2,{type:'workshop',op:'sleep',base:solo.id,id:solo.furniture[0].id})
 assert.equal(p2.resting,'bed:'+solo.id)
 assert.equal(g2.rest?.hold,'bed:'+solo.id)
 g2.action(p2,{type:'inn',op:'up'})
 assert.equal(g2.rest,null)
})

test('Furnished cottage counts at once as Cottage across rooms, outposts/map helper, and town checklist even when bed is kept',()=>{
 const {g,p,hold,deck,folk,cot}=townWithCottage()
 const opts={ground:(x,z)=>g.atlas.height(x,z),wet:(x,z)=>g.atlas.height(x,z)<-.45}
 const byBay=roomMap(g.w.province.builds,opts)
 assert.equal(byBay.get(deck.id)?.name,'Cottage')
 assert.equal(buildName(g.w.province.builds,deck,plans,opts),'Cottage')
 let t=census(g.w.province,hold,folk,g.w.province.hearths[hold.id].stock,g.atlas)
 assert.equal(t.count('cabin'),1)
 const cabinGoal=goalsOf(t,0).find(o=>o.kind==='cabin')
 assert.equal(cabinGoal.ok,true)
 assert.match(cabinGoal.text,/cottage/i)

 // Keeping the bed for yourself preserves cottage recognition & checklist tick
 g.action(p,{type:'workshop',op:'bed',base:deck.id,id:cot.id,keep:true})
 assert.equal(cot.keep,true)
 t=census(g.w.province,hold,folk,g.w.province.hearths[hold.id].stock,g.atlas)
 assert.equal(t.beds,0)
 assert.equal(t.count('cabin'),1)
 assert.equal(buildName(g.w.province.builds,deck,plans,opts),'Cottage')
})

test('Keep bed or give bed to a specific resident updates assignment immediately and persists',()=>{
 const {g,p,hold,deck,folk,cot}=townWithCottage()
 const roomId=-deck.id
 // Give cot specifically to Ignace (folk[1])
 g.action(p,{type:'workshop',op:'bed',base:deck.id,id:cot.id,for:folk[1].id})
 assert.equal(cot.for,folk[1].id)
 assert.equal(folk[1].h,roomId)
 assert.equal(folk[0].h,0)

 const opts={ground:(x,z)=>g.atlas.height(x,z),wet:(x,z)=>g.atlas.height(x,z)<-.45}
 const room=rooms(g.w.province.builds,opts).find(r=>r.id===roomId)
 const m=mattress(room,0,folk[1],[folk[1]])
 assert.equal(m.id,cot.id)
 const seat=seatOf(room,folk[1])
 assert.ok(seat&&Number.isFinite(seat.x)&&Number.isFinite(seat.z),'seatOf returns indoor sitting spot')

 // Keep bed for yourself unassigns resident
 g.action(p,{type:'workshop',op:'bed',base:deck.id,id:cot.id,keep:true})
 assert.equal(cot.keep,true)
 assert.equal(cot.for,undefined)
 assert.equal(folk[1].h,0)

 // Give back and save/load
 g.action(p,{type:'workshop',op:'bed',base:deck.id,id:cot.id,for:folk[1].id})
 const loaded=new World(JSON.parse(JSON.stringify(g.save())))
 const ldeck=loaded.w.province.builds.find(b=>b.id===deck.id)
 assert.equal(ldeck.furniture[0].for,folk[1].id)
})

test('Resident given a bed comes home in the evening, sits inside, sleeps at night, and leaves in the morning',()=>{
 const {g,p,hold,deck,folk,cot}=townWithCottage()
 const roomId=-deck.id
 g.action(p,{type:'workshop',op:'bed',base:deck.id,id:cot.id,for:folk[1].id})
 const q=folk[1]
 assert.equal(q.h,roomId)

 // Start in evening (~8:00 PM) and step simulation
 g.w.time=hours.rest+10
 let sawHomeWalk=false,sawSitInside=false
 for(let i=0;i<600;i++){
  g.tick()
  if(q.a==='home')sawHomeWalk=true
  if(q.a==='sit'&&Math.hypot(q.x-deck.x,q.z-deck.z)<1.6){sawSitInside=true;break}
 }
 assert.ok(sawHomeWalk,'resident walks home in evening')
 assert.ok(sawSitInside,'resident sits inside cottage in evening')

 // Advance into night: resident sleeps in their cottage
 g.w.time=hours.bed+5
 let sawSleep=false
 for(let i=0;i<400;i++){
  g.tick()
  if(q.a==='sleep'&&q.in===roomId){sawSleep=true;break}
 }
 assert.ok(sawSleep,'resident sleeps in assigned cottage at night')

 // Advance to morning rise: resident wakes and walks out the door
 const opts={ground:(x,z)=>g.atlas.height(x,z),wet:(x,z)=>g.atlas.height(x,z)<-.45}
 const room=rooms(g.w.province.builds,opts).find(r=>r.id===roomId)
 const step=stepOf(room)
 g.w.time=hours.rise+35
 let sawOutDoor=false
 for(let i=0;i<400;i++){
  g.tick()
  const at=whereIs(q,g.w.time)
  if(!q.in&&Math.hypot(at.x-step.x,at.z-step.z)<1.2){sawOutDoor=true;break}
 }
 assert.ok(sawOutDoor,'resident leaves through the door in the morning')
})
