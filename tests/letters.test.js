import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {
 DAY,INLAND_BASE_DAYS,inlandDays,bridgePlanks,
 wildLetters,wildLetterById,carriedLetterJobs,
 mailFor,renderLetter,letterConsequence
} from '../shared/wildLetters.js'
import {notices} from '../shared/notices.js'
import {siteById} from '../shared/sites.js'
import {jobById,resolvePerson} from '../shared/jobs.js'
import {World} from '../server/world.js'
import {innAction} from '../server/keepers.js'
import {doWonder} from '../server/wonders.js'
import {jobAction} from '../server/jobs.js'

test('all 9 letters have valid ids, towns, jobs, and zero em dashes',()=>{
 assert.equal(wildLetters.length,6)
 assert.equal(Object.keys(carriedLetterJobs).length,3)
 const world=new World()
 const portById=new Map(world.atlas.ports.map(p=>[p.id,p]))

 // Verify all 6 town-post letters.
 const seen=new Set()
 for(const l of wildLetters){
  assert.ok(!seen.has(l.id),`duplicate letter id ${l.id}`)
  seen.add(l.id)
  assert.equal(wildLetterById.get(l.id),l)
  assert.ok(siteById.has(l.site),`unknown site ${l.site}`)
  assert.ok(l.towns.length>=1&&l.towns.length<=2)
  for(const tid of l.towns)assert.ok(portById.has(tid),`unknown town ${tid}`)
  const rendered=renderLetter(l,{id:1,tales:[],oddDays:[]},{time:0,province:{sites:{state:{}}}})
  for(const str of [l.from,l.place,l.head,l.summary,rendered.title,rendered.over,rendered.html]){
   assert.ok(str&&!str.includes('\u2014'),`${l.id} contains em dash`)
  }
 }

 // Verify all 3 hand-carried delivery letter jobs.
 for(const [siteId,jobId] of Object.entries(carriedLetterJobs)){
  assert.ok(siteById.has(siteId),`unknown carried letter site ${siteId}`)
  const job=jobById(jobId)
  assert.ok(job,`missing job ${jobId}`)
  assert.equal(job.kind,'delivery')
  assert.equal(job.steps[0].do,'carry')
  assert.ok(job.changes&&typeof job.changes==='object',`missing changes on ${jobId}`)
  const blob=JSON.stringify(job)
  assert.ok(!blob.includes('\u2014'),`${jobId} contains em dash`)
 }

 // Source files also contain zero em dashes.
 for(const rel of ['../shared/wildLetters.js','../src/wonders/postMarks.js']){
  const src=readFileSync(new URL(rel,import.meta.url),'utf8')
  assert.ok(!src.includes('\u2014'),`${rel} contains em dash`)
 }
})

test('Inland Light day counter agrees with 19 years (~6,940 days) and increments daily',()=>{
 assert.equal(INLAND_BASE_DAYS,6940)
 assert.equal(DAY,2400)
 assert.equal(inlandDays({time:0}),6940)
 assert.equal(inlandDays({time:2399}),6940)
 assert.equal(inlandDays({time:2400}),6941)
 assert.equal(inlandDays({time:2400*5+100}),6945)

 const l=wildLetterById.get('inland-light')
 const r=renderLetter(l,{id:1},{time:2400*5+100,province:{sites:{state:{}}}})
 assert.ok(r.html.includes('6,945'),`expected 6,945 in letter body, got: ${r.html}`)
 assert.ok(r.html.includes('nineteen years'))
})

test('Standing Argument recount letter is written by whichever brother is trailing',()=>{
 const l=wildLetterById.get('standing-argument')
 const rWestLeads=renderLetter(l,{id:1},{
  time:0,
  province:{sites:{state:{'standing-argument.do.vote-west':5,'standing-argument.do.vote-east':2}}}
 })
 assert.ok(rWestLeads.html.includes('Ambrose Pratt'))
 assert.ok(rWestLeads.html.includes('Phineas has been strutting'))

 const rEastLeads=renderLetter(l,{id:1},{
  time:0,
  province:{sites:{state:{'standing-argument.do.vote-west':1,'standing-argument.do.vote-east':4}}}
 })
 assert.ok(rEastLeads.html.includes('Phineas Pratt'))
 assert.ok(rEastLeads.html.includes('Ambrose has been strutting'))
})

test('town-post letters stay locked until visited, open only in valid towns, and share per-lake consequences',()=>{
 const world=new World()
 const p1=world.add('k1','Alice')
 const p2=world.add('k2','Bob')
 const portById=new Map(world.atlas.ports.map(p=>[p.id,p]))

 // Before visiting mr-amory, no mail waits and server refuses op:'letter'.
 const salt=portById.get('salt')
 p1.travel={x:salt.x,y:0,z:salt.z}
 assert.deepEqual(mailFor('salt',p1,world.w),[])
 assert.equal(notices(world.w,'salt',{x:salt.x,z:salt.z},p1).mail.length,0)
 assert.ok(!innAction(world,p1,{op:'letter',id:'mr-amory'}))
 assert.equal(letterConsequence('mr-amory',world.w),false)

 // Visit all 5 visit-triggered sites as p1.
 p1.oddDays.push(['mr-amory',1],['inland-light',1],['grand-nipissing',1],['hatch-and-dispatch',1],['standing-argument',1])

 // Wrong town is refused even when unlocked.
 const crown=portById.get('crown')
 p1.travel={x:crown.x,y:0,z:crown.z}
 assert.ok(!innAction(world,p1,{op:'letter',id:'mr-amory'}))
 assert.equal(letterConsequence('mr-amory',world.w),false)

 // Right towns unlock mail on noticeboard and persist consequence in province.sites.state.
 for(const id of ['mr-amory','inland-light','grand-nipissing','hatch-and-dispatch','standing-argument']){
  const l=wildLetterById.get(id)
  const port=portById.get(l.towns[0])
  p1.travel={x:port.x,y:0,z:port.z}
  const board=notices(world.w,port.id,{x:port.x,z:port.z},p1)
  assert.ok(board.mail.some(m=>m.id===id&&!m.read),`expected unread ${id} at ${port.id}`)
  assert.equal(innAction(world,p1,{op:'letter',id}),true)
  assert.ok(p1.tales.includes('letter.'+id))
  // Immediately visible to every player on the lake (including p2 who never visited).
  assert.equal(letterConsequence(id,world.w),true)
  assert.equal(world.w.province.sites.state['letter.'+id],true)
  const boardAfter=notices(world.w,port.id,{x:port.x,z:port.z},p1)
  assert.ok(boardAfter.mail.some(m=>m.id===id&&m.read),`expected read ${id} at ${port.id}`)
 }
 assert.equal(p2.tales?.includes('letter.mr-amory')||false,false)
})

test('Half-Bridge stays unfinished for ever: 1 plank per player up to 3, then old plank disappears at 4+',()=>{
 const world=new World()
 const hb=siteById.get('half-bridge')
 const fundMark=hb.marks.find(m=>m.id==='do.fund-half')
 const portElm=world.atlas.ports.find(p=>p.id==='elm')
 const hooks={say:()=>{},fail:msg=>{throw new Error(msg)},tell:()=>{}}

 assert.deepEqual(bridgePlanks(world.w.province.sites.state),{givers:0,added:0,missingOld:false})
 assert.deepEqual(letterConsequence('half-bridge',world.w),{box:false,givers:0,added:0,missingOld:false})

 const players=['u1','u2','u3','u4','u5'].map((k,i)=>{
  const p=world.add(k,'Walker'+i)
  p.gold=10
  p.tales=['bridge-inspected']
  p.travel={x:hb.x,y:hb.y,z:hb.z}
  return p
 })

 // Player 1 donates twice -> still counts as only 1 new plank.
 doWonder(world,players[0],hb,fundMark,hooks)
 assert.deepEqual(bridgePlanks(world.w.province.sites.state),{givers:1,added:1,missingOld:false})
 doWonder(world,players[0],hb,fundMark,hooks)
 assert.deepEqual(bridgePlanks(world.w.province.sites.state),{givers:1,added:1,missingOld:false})

 // Player 1 reads Receipt #412 at Elm -> brass receipt box appears.
 players[0].travel={x:portElm.x,y:0,z:portElm.z}
 assert.ok(mailFor('elm',players[0],world.w).some(m=>m.id==='half-bridge'))
 const receipt1=renderLetter(wildLetterById.get('half-bridge'),players[0],world.w)
 assert.ok(receipt1.html.includes('Receipt #412'))
 assert.ok(receipt1.html.includes('1 fresh pine plank'))
 assert.equal(innAction(world,players[0],{op:'letter',id:'half-bridge'}),true)
 assert.deepEqual(letterConsequence('half-bridge',world.w),{box:true,givers:1,added:1,missingOld:false})

 // Players 2 and 3 donate -> 2 then 3 new planks, old plank still intact.
 doWonder(world,players[1],hb,fundMark,hooks)
 assert.deepEqual(bridgePlanks(world.w.province.sites.state),{givers:2,added:2,missingOld:false})
 doWonder(world,players[2],hb,fundMark,hooks)
 assert.deepEqual(bridgePlanks(world.w.province.sites.state),{givers:3,added:3,missingOld:false})

 // Player 4 donates -> capped at 3 new planks AND old plank disappears.
 doWonder(world,players[3],hb,fundMark,hooks)
 assert.deepEqual(bridgePlanks(world.w.province.sites.state),{givers:4,added:3,missingOld:true})
 const receipt4=renderLetter(wildLetterById.get('half-bridge'),players[3],world.w)
 assert.ok(receipt4.html.includes('borrowed an older board'))

 // Player 5 donates -> still capped at 3 new planks and old plank missing.
 doWonder(world,players[4],hb,fundMark,hooks)
 assert.deepEqual(bridgePlanks(world.w.province.sites.state),{givers:5,added:3,missingOld:true})
 assert.deepEqual(letterConsequence('half-bridge',world.w),{box:true,givers:5,added:3,missingOld:true})
})

test('all 3 carried letters run end-to-end and all 9 consequences survive a server restart',()=>{
 const world=new World()
 const p=world.add('carrier','Carrier')
 const portById=new Map(world.atlas.ports.map(o=>[o.id,o]))
 const act=(op,id)=>jobAction(world,p,{type:'job',op,id,rev:p.jobs?.rev||0})

 // Complete all 3 hand-carried letter jobs via real jobAction.
 for(const [siteId,jobId] of Object.entries(carriedLetterJobs)){
  assert.equal(letterConsequence(siteId,world.w),false)
  const job=jobById(jobId)
  const giver=resolvePerson(job.giver,job._place,world.w.time)
  const recipient=resolvePerson(job.steps[0].to,job._place,world.w.time)
  assert.ok(giver&&recipient,`failed to resolve giver/recipient for ${jobId}`)

  // Stand beside giver and accept.
  p.travel={x:giver.x,y:giver.y,z:giver.z}
  act('accept',jobId)
  assert.ok(p.jobs?.open?.[jobId],`failed to accept ${jobId}`)

  // Carry letter to recipient and complete step 0.
  p.travel={x:recipient.x,y:recipient.y,z:recipient.z}
  act('step',jobId)
  assert.equal(p.jobs.open[jobId].s,1,`step 0 did not advance for ${jobId}`)

  // Return reply to giver and finish.
  p.travel={x:giver.x,y:giver.y,z:giver.z}
  act('step',jobId)
  assert.ok(p.jobs.done[jobId],`${jobId} not marked done`)
  assert.equal(letterConsequence(siteId,world.w),true,`consequence not set for ${siteId}`)
 }

 // Also trigger all 6 town-post letters and 4 donors on half-bridge.
 p.oddDays.push(['mr-amory',1],['inland-light',1],['grand-nipissing',1],['hatch-and-dispatch',1],['standing-argument',1])
 for(const id of ['mr-amory','inland-light','grand-nipissing','hatch-and-dispatch','standing-argument']){
  const port=portById.get(wildLetterById.get(id).towns[0])
  p.travel={x:port.x,y:0,z:port.z}
  assert.equal(innAction(world,p,{op:'letter',id}),true)
 }
 const hb=siteById.get('half-bridge'),fundMark=hb.marks.find(m=>m.id==='do.fund-half')
 for(let i=0;i<4;i++){
  const d=world.add('donor'+i,'Donor'+i)
  d.gold=5;d.tales=['bridge-inspected'];d.travel={x:hb.x,y:hb.y,z:hb.z}
  doWonder(world,d,hb,fundMark,{say:()=>{},fail:m=>{throw new Error(m)},tell:()=>{}})
 }
 const elm=portById.get('elm')
 const d0=world.people.donor0
 d0.travel={x:elm.x,y:0,z:elm.z}
 assert.equal(innAction(world,d0,{op:'letter',id:'half-bridge'}),true)

 // Advance lake clock by 3 days to verify Inland Light day count survives too.
 world.w.time=DAY*3+50

 // Simulate full server restart through JSON serialization.
 const saved=JSON.parse(JSON.stringify(world.save()))
 const restarted=new World(saved)
 const newcomer=restarted.add('fresh','Newcomer')
 assert.ok(newcomer)

 // Verify every single one of the 9 per-lake consequences survived the restart.
 for(const siteId of [
  'after-you','miss-pells-school','the-hermits',
  'mr-amory','inland-light','grand-nipissing','hatch-and-dispatch','standing-argument'
 ]){
  assert.equal(letterConsequence(siteId,restarted.w),true,`consequence lost after restart for ${siteId}`)
 }
 assert.deepEqual(letterConsequence('half-bridge',restarted.w),{box:true,givers:4,added:3,missingOld:true})
 assert.equal(inlandDays(restarted.w),6943)
})
