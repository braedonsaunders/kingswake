import {roadsideKeys} from './roadsideKeys.js'
import {few} from './few.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {hitAnimal} from '../server/hunt.js'
import {tickJobs,hurtEscort} from '../server/jobs.js'
import {absent} from '../shared/citizens.js'
import {carried,cargoNames} from '../shared/goods.js'
import {places as settlePlaces} from '../shared/settle/index.js'
import {setPlaces,addPlaces,allJobs,jobById,readJob,allBranches,flattenSteps,stepTarget,jobEffort,normalizeBundle,resolvePerson,placeById,stepWorldPos,guideLine,bundleText,personMark,emptyJobs,stepCost,parcelOf,escortOf,placeChanges,hasChange,sameCompany} from '../shared/jobs.js'

// Three invented test jobs covering find, ask, bring, carry, choose + branches,
// and persistent world changes, in the exact shape shared/settle/* uses.
const samplePlaces=[
 {
  id:'alder',name:'Alder Cove',kind:'village',x:400,z:300,r:65,yaw:0,
  buildings:[
   {id:'pier',kind:'wharf',x:0,z:-24,a:0},
   {id:'hall',kind:'cottage',x:12,z:8,a:0},
   {id:'shed',kind:'storehouse',x:-14,z:6,a:0}
  ],
  props:[{id:'well',type:'well',x:2,z:2}],
  people:[
   {id:'maren',name:'Maren',trade:'wharf clerk',home:'pier',day:[[6,'pier','tallies crates'],[19,'home','rests']]},
   {id:'bram',name:'Bram',trade:'cooper',home:'shed',day:[[6,'shed','binds staves'],[19,'home','rests']]},
   {id:'nora',name:'Nora',trade:'elder',home:'hall',day:[[6,'hall','keeps accounts'],[19,'home','rests']]},
   {id:'tomas',name:'Tomas',trade:'woodsman',home:'shed',day:[[6,'shed','splits pine'],[19,'home','rests']]}
  ],
  jobs:[
   {
    id:'test_ledger',giver:'maren',kind:'mystery',title:'The Missing Ledger',
    offer:'Someone lifted my tally book off the wharf before dawn. Check the well and ask Bram if he saw a stranger.',
    ask:'I will look into it.',
    steps:[
     {do:'find',at:'alder',x:2,z:2,r:4.5,label:'Check the well',text:'Wet ink stains the stone rim beside the bucket.',log:'Found fresh ink on the well stones.'},
     {do:'ask',who:'bram',text:'Bram admits he took the ledger by mistake with his hoop tally, and begs you to keep it quiet.',log:'Bram admitted he had the ledger.'},
     {do:'choose',who:'maren',label:'Report to Maren',text:'Maren holds out her hand for the ledger and asks who took it.',options:[
      {
       say:'Hand it back and name Bram.',
       log:'You told Maren that Bram took it.',
       end:'named',
       reward:{marks:18,cloth:2},
       after:'Maren nods stiffly and docks Bram a crate of staves.',
       changes:{docked:'bram'}
      },
      {
       say:'Say you found it beside the well.',
       log:'You covered for Bram.',
       end:'covered',
       then:[
        {do:'ask',who:'bram',text:'Bram slips you a bundle of seasoned wood in gratitude.',log:'Bram thanked you quietly.'}
       ],
       reward:{marks:12,wood:3},
       after:'Maren is relieved to have her ledger back; Bram owes you a favour.',
       changes:{owed:'bram'}
      }
     ]}
    ],
    reward:{marks:10},
    after:'The wharf tallies are back in order.'
   },
   {
    id:'test_cask',giver:'bram',kind:'delivery',title:'Salt for the Shed',
    offer:'Bring me three timber and two cloth, then carry this sealed cask over to Nora at the hall.',
    ask:'I can haul it.',
    steps:[
     {do:'bring',to:'bram',good:{wood:3,cloth:2},text:'Bram checks the planks and folds the canvas.',log:'Delivered timber and cloth to Bram.'},
     {do:'carry',to:'nora',parcel:'sealed cask',text:'Nora signs for the cask and taps the lid.',log:'Carried the sealed cask to Nora.'}
    ],
    reward:{marks:22,stew:2},
    after:'Nora has the provisions stowed before the squall.'
   },
   {
    id:'test_pegs',giver:'nora',kind:'collection',title:'Pegs for the Hall',
    offer:'I need four wood pegs for the shutters before the wind rises.',
    ask:'I will bring them.',
    steps:[
     {do:'bring',to:'nora',good:'peg',n:4,text:'Nora pockets the pegs and nods.',log:'Brought four wood pegs to Nora.'}
    ],
    reward:{marks:14,whitefish:2},
    after:'The shutters will hold through the night.'
   }
   ,{
    id:'test_hunt',giver:'tomas',kind:'hunt',title:'Wolves in the Pines',
    offer:'Three wolves have been prowling the timber north of the landing.',
    ask:'I will hunt them.',
    steps:[
     {do:'hunt',animal:'wolves',n:3,x:-22150,z:-445,r:60,log:'Cleared the wolves from the timber.'}
    ],
    reward:{marks:25,hide:2},
    after:'The timber road is quiet again.'
   },
   {
    id:'test_clear',giver:'bram',kind:'bandits',title:'Toll on the Ridge',
    offer:'Armed men set up a blockade on the ridge. Drive off all three.',
    ask:'I will clear the ridge.',
    steps:[
     {do:'clear',who:'Ridge raiders',n:3,x:-22160,z:-455,grade:2,log:'Drove off the ridge raiders.'}
    ],
    reward:{marks:35,ammo:3},
    after:'Carters can use the ridge road again.',
    changes:{ridgeClear:true}
   },
   {
    id:'test_race',giver:'nora',kind:'race',title:'Run to the Beacon',
    offer:'Make it to the headland mark in twenty seconds.',
    ask:'Start the clock.',
    steps:[
     {do:'reach',x:480,z:300,within:20,r:10,label:'Headland mark',log:'Made the headland in time.'}
    ],
    reward:{marks:16},
    after:'Quick feet.'
   },
   {
    id:'test_mend',giver:'bram',kind:'build',title:'Mend the Footbridge',
    offer:'The creek planks rotted out. Bring five wood and two iron to mend them.',
    ask:'I will mend it.',
    steps:[
     {do:'mend',at:'alder',x:10,z:-10,r:5,good:{wood:5,ore:2},label:'Mend the footbridge',changes:{bridge:'mended'},log:'Planked and bolted the footbridge.'}
    ],
    reward:{marks:20},
    after:'The footbridge holds a laden cart now.',
    changes:{bridgeDone:true}
   }
   ,{
    id:'test_escort',giver:'tomas',kind:'escort',title:'Safe Passage to the Point',
    offer:'Walk me safely up to the headland camp.',
    ask:'Stay close.',
    steps:[
     {do:'escort',who:'tomas',x:-22110,z:-445,r:10,label:'Headland camp',log:'Brought Maren safely to the headland.'}
    ],
    reward:{marks:30,cloth:1},
    after:'Made it in one piece.'
   }
  ]
 }
]

function fixture(){
 setPlaces(samplePlaces)
 const messages=[],game=new World(undefined,m=>messages.push(m))
 const p=game.add('birch','Birch'),b=game.add('poppy','Poppy')
 p.travel={x:400,y:2,z:300,yaw:0,steps:0}
 b.travel={x:400,y:2,z:300,yaw:0,steps:0}
 return {game,p,b,messages,w:game.w}
}
const pkt=(p,id,op,extra={})=>({type:'job',rev:p.jobs?.rev||0,id,op,...extra})
function standAt(p,at){
 p.travel={x:at.x,y:2,z:at.z,yaw:0,swim:false,steps:10}
}
function moveToJob(game,p,id){
 const e=readJob(id,p.jobs||emptyJobs())
 const t=stepTarget(e,game.w.time,game.w,p.id)
 assert(t&&!t.anywhere,'expected world target for '+id)
 standAt(p,t)
 return t
}
function reject(game,p,a){
 const before=JSON.stringify({jobs:p.jobs,gold:p.gold,goods:p.goods,parcels:game.w.province.jobs.parcels,changes:game.w.province.jobs.changes})
 game.action(p,a)
 const after=JSON.stringify({jobs:p.jobs,gold:p.gold,goods:p.goods,parcels:game.w.province.jobs.parcels,changes:game.w.province.jobs.changes})
 assert.equal(after,before,'expected rejection for '+JSON.stringify(a))
}

test('Play find, ask, and choose on every branch with world changes and goods accounting',()=>{
 const {game,p,w}=fixture()
 const job=jobById('test_ledger')
 const branches=allBranches(job)
 assert.deepEqual(branches,[[0],[1]])

 for(const path of branches){
  p.jobs=emptyJobs()
  w.province.jobs.changes={}
  const beforeGold=p.gold,beforeGoods={...carried(p)}

  // Overhead mark shows offer on Maren before accept.
  assert.equal(personMark('alder','maren',p.jobs,w,p.id),'offer')
  assert.equal(personMark('alder','bram',p.jobs,w,p.id),'offer')

  // Decline does not mutate state and allows returning later.
  moveToJob(game,p,'test_ledger')
  game.action(p,pkt(p,'test_ledger','decline'))
  assert.equal(p.jobs.rev,0)
  assert(!p.jobs.open.test_ledger)

  // Accept at Maren.
  game.action(p,pkt(p,'test_ledger','accept'))
  assert.equal(p.jobs.rev,1)
  assert.equal(p.jobs.track,'test_ledger')
  assert.equal(personMark('alder','maren',p.jobs,w,p.id),'')

  // Guide line reads in plain words: what to do, how far, what for.
  const guide=guideLine(readJob('test_ledger',p.jobs),p,w)
  assert.match(guide.text,/Check the well/)
  assert.match(guide.text,/For 100 silver/)

  // Step 0: find at the well.
  moveToJob(game,p,'test_ledger')
  game.action(p,pkt(p,'test_ledger','step'))
  assert.equal(p.jobs.open.test_ledger.s,1)
  assert.equal(personMark('alder','bram',p.jobs,w,p.id),'step')
  const targets=new Set([stepTarget(readJob('test_ledger',p.jobs),w.time,w,p.id).personKey])
  assert.equal(personMark('alder','bram',p.jobs,w,p.id,targets),'step')
  assert.equal(personMark('alder','maren',p.jobs,w,p.id,targets),'')

  // Step 1: ask Bram.
  moveToJob(game,p,'test_ledger')
  game.action(p,pkt(p,'test_ledger','step'))
  assert.equal(p.jobs.open.test_ledger.s,2)
  assert.equal(personMark('alder','maren',p.jobs,w,p.id),'step')

  // Step 2: choose at Maren.
  moveToJob(game,p,'test_ledger')
  game.action(p,pkt(p,'test_ledger','step',{choice:path[0]}))

  if(path[0]===0){
   assert(!p.jobs.open.test_ledger)
   assert.deepEqual(p.jobs.done.test_ledger,{b:[0],e:'named'})
   assert.equal(p.gold,beforeGold+18)
   assert.equal(carried(p).cloth,(beforeGoods.cloth||0)+2)
   assert.equal(w.province.jobs.changes.test_ledger.docked,'bram')
  }else{
   // Branch 1 adds an extra ask step before finishing.
   assert.equal(p.jobs.open.test_ledger.s,3)
   moveToJob(game,p,'test_ledger')
   game.action(p,pkt(p,'test_ledger','step'))
   assert(!p.jobs.open.test_ledger)
   assert.deepEqual(p.jobs.done.test_ledger,{b:[1],e:'covered'})
   assert.equal(p.gold,beforeGold+12)
   assert.equal(carried(p).wood,(beforeGoods.wood||0)+3)
   assert.equal(w.province.jobs.changes.test_ledger.owed,'bram')
  }
  assert.equal(p.jobs.track,'')
  assert.equal(personMark('alder','maren',p.jobs,w,p.id),'')
 }
})

test('Bring deducts real goods, carry creates droppable/pickable parcel, and rewards use goods.js',()=>{
 const {game,p,w}=fixture()
 p.goods.wood=5;p.goods.cloth=4
 const startGold=p.gold,startStew=carried(p).stew||0

 // Accept Bram's job.
 moveToJob(game,p,'test_cask')
 game.action(p,pkt(p,'test_cask','accept'))
 assert.equal(p.jobs.open.test_cask.s,0)

 // Step 0: bring 3 wood + 2 cloth to Bram.
 moveToJob(game,p,'test_cask')
 game.action(p,pkt(p,'test_cask','step'))
 assert.equal(p.goods.wood,2)
 assert.equal(p.goods.cloth,2)
 assert.equal(p.jobs.open.test_cask.s,1)

 // Parcel should now be live and carried by player.
 const bag=parcelOf(w,p.id,'test_cask')
 assert(bag&&!bag.dropped&&bag.carrier===p.id)

 // Drop the parcel mid-way and verify delivery fails without it.
 standAt(p,{x:405,z:305})
 game.action(p,pkt(p,'test_cask','dropParcel'))
 assert.equal(bag.dropped,true)
 assert.equal(bag.carrier,0)
 assert.deepEqual(p.jobs.open.test_cask.d,[405,305])

 // Target now points back to the dropped parcel.
 const dropTarget=stepTarget(readJob('test_cask',p.jobs),w.time,w,p.id)
 assert.equal(dropTarget.kind,'parcel')

 // Standing at Nora without the parcel must fail.
 const noraSpot=stepTarget({job:jobById('test_cask'),step:{do:'ask',who:'nora'}},w.time,w,p.id)
 standAt(p,noraSpot)
 reject(game,p,pkt(p,'test_cask','step'))

 // Picking up from too far fails, moving back to the parcel succeeds.
 reject(game,p,pkt(p,'test_cask','pickupParcel'))
 standAt(p,{x:405,z:305})
 game.action(p,pkt(p,'test_cask','pickupParcel'))
 assert.equal(bag.dropped,false)
 assert.equal(bag.carrier,p.id)
 assert.equal(p.jobs.open.test_cask.d,undefined)

 // Deliver to Nora.
 moveToJob(game,p,'test_cask')
 game.action(p,pkt(p,'test_cask','step'))
 assert(!p.jobs.open.test_cask)
 assert.equal(p.jobs.done.test_cask,1)
 assert.equal(parcelOf(w,p.id,'test_cask'),null)
 assert.equal(p.gold,startGold+22)
 assert.equal(carried(p).stew,startStew+2)
})

test('Abandon cleans up parcel and allows restart',()=>{
 const {game,p,w}=fixture()
 p.goods.wood=3;p.goods.cloth=2

 moveToJob(game,p,'test_cask')
 game.action(p,pkt(p,'test_cask','accept'))
 assert.equal(p.jobs.track,'test_cask')

 // Advance to carry so a parcel is spawned, then abandon.
 moveToJob(game,p,'test_cask')
 game.action(p,pkt(p,'test_cask','step'))
 assert(parcelOf(w,p.id,'test_cask'))
 game.action(p,pkt(p,'test_cask','abandon'))
 assert(!p.jobs.open.test_cask)
 assert(!p.jobs.done.test_cask)
 assert.equal(p.jobs.track,'')
 assert.equal(parcelOf(w,p.id,'test_cask'),null)

 // Can accept again cleanly after abandoning.
 moveToJob(game,p,'test_cask')
 game.action(p,pkt(p,'test_cask','accept'))
 assert.equal(p.jobs.open.test_cask.s,0)

})

test('Anti-cheat validation rejects stale rev, remote interaction, missing goods, bad choice, absent NPC, and swimming',()=>{
 const {game,p,w}=fixture()

 // Remote accept rejected.
 standAt(p,{x:0,z:0})
 reject(game,p,pkt(p,'test_pegs','accept'))

 // Absent NPC rejected.
 moveToJob(game,p,'test_pegs')
 w.province.casualties??={};w.province.casualties['alder.nora']={back:w.time+500}
 reject(game,p,pkt(p,'test_pegs','accept'))
 delete w.province.casualties['alder.nora']

 // Swimming rejected.
 p.travel.swim=true
 reject(game,p,pkt(p,'test_pegs','accept'))
 p.travel.swim=false

 // Accept at Nora.
 const acceptPkt=pkt(p,'test_pegs','accept')
 game.action(p,acceptPkt)
 // Stale rev replay rejected.
 reject(game,p,acceptPkt)

 // Missing goods (need 4 peg, have 0) rejected.
 reject(game,p,pkt(p,'test_pegs','step'))

 // Give 4 pegs and complete.
 p.goods.peg=4
 game.action(p,pkt(p,'test_pegs','step'))
 assert.equal(p.goods.peg,0)
 assert.equal(p.jobs.done.test_pegs,1)
 assert.equal(carried(p).whitefish,2)

 // Out-of-range choice index rejected on choose step.
 moveToJob(game,p,'test_ledger')
 game.action(p,pkt(p,'test_ledger','accept'))
 moveToJob(game,p,'test_ledger');game.action(p,pkt(p,'test_ledger','step'))
 moveToJob(game,p,'test_ledger');game.action(p,pkt(p,'test_ledger','step'))
 moveToJob(game,p,'test_ledger')
 reject(game,p,pkt(p,'test_ledger','step',{choice:9}))
 reject(game,p,pkt(p,'test_ledger','step',{choice:-1}))
})

test('Save and reload preserves jobs, restores dropped parcels, and tolerates old saves and edited or removed jobs',()=>{
 const {game,p,w}=fixture()
 p.goods.wood=3;p.goods.cloth=2
 moveToJob(game,p,'test_cask')
 game.action(p,pkt(p,'test_cask','accept'))
 moveToJob(game,p,'test_cask')
 game.action(p,pkt(p,'test_cask','step'))
 standAt(p,{x:408,z:302})
 game.action(p,pkt(p,'test_cask','dropParcel'))

 // Inject a removed job id into open/done/track and an old-style save without p.jobs.
 p.jobs.open.deleted_job={s:5,b:[2]}
 p.jobs.done.deleted_done=1
 const snap=game.save()
 delete snap.people.poppy.jobs

 const game2=new World(snap)
 const p2=game2.add('birch','Birch')
 const b2=game2.add('poppy','Poppy')

 // Rejoined player gets their dropped parcel restored cleanly.
 const bag2=parcelOf(game2.w,p2.id,'test_cask')
 assert(bag2&&bag2.dropped&&bag2.x===408&&bag2.z===302)
 // Removed jobs return null without throwing.
 assert.equal(readJob('deleted_job',p2.jobs),null)
 assert.equal(readJob('deleted_done',p2.jobs),null)
 // Player from old save without p.jobs can accept jobs normally.
 moveToJob(game2,b2,'test_pegs')
 game2.action(b2,pkt(b2,'test_pegs','accept'))
 assert.equal(b2.jobs.open.test_pegs.s,0)
})

test('Hunt spawns quarry on approach, cleans up on leave, counts kills and completes',()=>{
 const {game,p,w}=fixture()
 const startGold=p.gold
 moveToJob(game,p,'test_hunt')
 game.action(p,pkt(p,'test_hunt','accept'))
 assert.equal(p.jobs.open.test_hunt.s,0)

 // Far away: nothing spawned yet.
 standAt(p,{x:0,z:0})
 tickJobs(game)
 assert.equal(Object.values(game.marches.hunt.animals).filter(e=>e.jobSpawn).length,0)

 // Approach the hunting ground: 3 wolves spawn and appear in w.province.tracks.
 standAt(p,{x:-22150,z:-445})
 tickJobs(game)
 const spawned=Object.values(game.marches.hunt.animals).filter(e=>e.jobSpawn?.jobId==='test_hunt')
 assert.equal(spawned.length,3)
 assert(spawned.every(e=>e.kind==='wolf'&&w.province.tracks[e.id]===e))

 // Leave the area: job spawns clean up cleanly.
 standAt(p,{x:0,z:0})
 tickJobs(game)
 assert.equal(Object.values(game.marches.hunt.animals).filter(e=>e.jobSpawn).length,0)

 // Return, respawn, and kill all 3 through hitAnimal.
 standAt(p,{x:-22150,z:-445})
 tickJobs(game)
 const live=Object.values(game.marches.hunt.animals).filter(e=>e.jobSpawn?.jobId==='test_hunt')
 assert.equal(live.length,3)
 hitAnimal(game.marches,live[0],p,999)
 assert.equal(p.jobs.open.test_hunt.n,1)
 hitAnimal(game.marches,live[1],p,999)
 assert.equal(p.jobs.open.test_hunt.n,2)
 hitAnimal(game.marches,live[2],p,999)
 assert(!p.jobs.open.test_hunt)
 assert.equal(p.jobs.done.test_hunt,1)
 assert.equal(p.gold,startGold+25)
 assert.equal(carried(p).hide,2)
 assert.equal(Object.values(game.marches.hunt.animals).filter(e=>e.jobSpawn).length,0)
})

test('Whoever shoots one wolf, walks away and comes back finds only wolves that can still be shot',()=>{
 const {game,p}=fixture(),pack=()=>Object.values(game.marches.hunt.animals).filter(e=>e.jobSpawn?.jobId==='test_hunt'&&e.hp>0)
 moveToJob(game,p,'test_hunt')
 game.action(p,pkt(p,'test_hunt','accept'))
 standAt(p,{x:-22150,z:-445});tickJobs(game)
 hitAnimal(game.marches,pack()[0],p,999)
 standAt(p,{x:0,z:0});tickJobs(game)
 standAt(p,{x:-22150,z:-445});tickJobs(game)
 assert.equal(pack().length,2)
 for(const e of pack())hitAnimal(game.marches,e,p,999)
 assert.equal(p.jobs.done.test_hunt,1)
})

test('Clear spawns armed enemies on approach, cleans up on leave, counts combat kills and records changes',()=>{
 const {game,p,w}=fixture()
 const startGold=p.gold
 moveToJob(game,p,'test_clear')
 game.action(p,pkt(p,'test_clear','accept'))

 // Far away: no job enemies.
 standAt(p,{x:0,z:0})
 tickJobs(game)
 assert.equal(w.province.enemies.filter(e=>e.jobSpawn).length,0)

 // Approach ridge: 3 armed raiders spawn.
 standAt(p,{x:-22160,z:-455})
 tickJobs(game)
 const raiders=w.province.enemies.filter(e=>e.jobSpawn?.jobId==='test_clear')
 assert.equal(raiders.length,3)
 assert(raiders.every(e=>e.wild&&e.hp>0))

 // Leave: raiders despawn.
 standAt(p,{x:0,z:0})
 tickJobs(game)
 assert.equal(w.province.enemies.filter(e=>e.jobSpawn).length,0)

 // Return, respawn, tick combat, and defeat all 3.
 standAt(p,{x:-22160,z:-455})
 tickJobs(game)
 game.tick()
 const active=w.province.enemies.filter(e=>e.jobSpawn?.jobId==='test_clear')
 assert.equal(active.length,3)
 for(let i=0;i<3;i++)game.marches.strike(active[i],p,999)
 assert(!p.jobs.open.test_clear)
 assert.equal(p.jobs.done.test_clear,1)
 assert.equal(p.gold,startGold+35)
 assert.equal(carried(p).ammo,3)
 assert.equal(hasChange(w,'test_clear')?.ridgeClear,true)
})

test('Reach runs a timed race with no penalty on expiry and clean retry from start',()=>{
 const {game,p,w}=fixture()
 const startGold=p.gold,startHp=p.hp
 moveToJob(game,p,'test_race')
 const startPos={x:p.travel.x,z:p.travel.z}
 game.action(p,pkt(p,'test_race','accept'))
 assert.equal(p.jobs.open.test_race.t,w.time)

 // Let the 20-second clock run out while mid-way: no hp/gold penalty, marked expired.
 standAt(p,{x:440,z:300})
 w.time+=25
 tickJobs(game)
 assert.equal(p.jobs.open.test_race.expired,true)
 assert.equal(p.hp,startHp)
 assert.equal(p.gold,startGold)

 // Reaching finish while expired does NOT complete, and retrying at finish is rejected.
 standAt(p,{x:480,z:300})
 tickJobs(game)
 assert(p.jobs.open.test_race)
 reject(game,p,pkt(p,'test_race','retry'))

 // Returning to start restarts the timer cleanly, then reaching finish within 20 s succeeds.
 standAt(p,startPos)
 tickJobs(game)
 assert(!p.jobs.open.test_race.expired)
 assert.equal(p.jobs.open.test_race.t,w.time)
 w.time+=10
 standAt(p,{x:480,z:300})
 tickJobs(game)
 assert(!p.jobs.open.test_race)
 assert.equal(p.jobs.done.test_race,1)
 assert.equal(p.gold,startGold+16)
})

test('Mend deducts real goods, records persistent world changes, and survives save/reload',()=>{
 const {game,p,w}=fixture()
 moveToJob(game,p,'test_mend')
 game.action(p,pkt(p,'test_mend','accept'))

 // Stand at footbridge without materials: rejected.
 moveToJob(game,p,'test_mend')
 reject(game,p,pkt(p,'test_mend','step'))

 // Give 5 wood and 2 ore, then mend.
 p.goods.wood=6;p.goods.ore=3
 game.action(p,pkt(p,'test_mend','step'))
 assert.equal(p.goods.wood,1)
 assert.equal(p.goods.ore,1)
 assert(!p.jobs.open.test_mend)
 assert.equal(p.jobs.done.test_mend,1)

 // Both step-level and job-level changes are recorded and survive reload.
 const changes=placeChanges(w,'alder')
 assert(changes.some(c=>c.bridge==='mended'))
 assert(changes.some(c=>c.bridgeDone===true))

 const snap=game.save()
 const game2=new World(snap)
 assert(placeChanges(game2.w,'alder').some(c=>c.bridge==='mended'))
 assert.equal(hasChange(game2.w,'test_mend')?.bridgeDone,true)
})

test('Escort walks along, rides in spare vehicle/boat seat, gets scared/hurt, waits, restarts cleanly, and arrives',()=>{
 const {game,p,w}=fixture()
 const startGold=p.gold
 // Place Alder Cove right on real Still Water dry land for realistic escort movement.
 const landPlaces=[{...samplePlaces[0],x:-22150,z:-445}]
 setPlaces(landPlaces)
 moveToJob(game,p,'test_escort')
 game.action(p,pkt(p,'test_escort','accept'))

 // Accepting right beside Maren starts the escort immediately.
 let esc=escortOf(w,p.id,'test_escort')
 assert(esc&&esc.name==='Tomas'&&esc.state==='follow')
 // One Tomas: while he walks with a player, nobody of that name is at home.
 assert(absent(w,esc.who),'the walker is still at home as well')

 // Move 10 m ahead: Maren walks toward the player.
 const beforeX=esc.x
 standAt(p,{x:esc.x+10,z:esc.z})
 tickJobs(game)
 assert(esc.x>beforeX&&esc.walk>0&&esc.state==='follow')

 // Player moves > 28 m away: Maren waits patiently where she is.
 standAt(p,{x:esc.x+40,z:esc.z})
 tickJobs(game)
 assert.equal(esc.state,'wait')
 assert.equal(esc.walk,0)

 // Player drives a buggy up beside Maren: she climbs into spare seat 1.
 const buggy={id:901,kind:'buggy',owner:p.id,x:esc.x+2,y:esc.y,z:esc.z,yaw:0,v:0}
 w.province.vehicles={901:buggy}
 p.travel={x:buggy.x,y:buggy.y,z:buggy.z,yaw:0,ride:901,steps:0}
 tickJobs(game)
 assert.equal(esc.state,'ride')
 assert.equal(esc.ride,901)
 assert.equal(esc.seat,1)

 // Dismount buggy: Maren steps down beside player.
 p.travel={x:buggy.x+2,y:buggy.y,z:buggy.z,yaw:0,steps:0}
 tickJobs(game)
 assert.equal(esc.ride,0)
 assert.equal(esc.state,'follow')

 // Board player ship near Maren: she comes aboard.
 p.travel=null
 p.ship={active:true,x:esc.x+3,y:0,z:esc.z,yaw:0}
 tickJobs(game)
 assert.equal(esc.state,'boat')
 assert.equal(esc.boat,p.id)

 // Step ashore: Maren disembarks.
 p.ship.active=false
 standAt(p,{x:esc.x,z:esc.z})
 tickJobs(game)
 assert.equal(esc.boat,0)

 // Threat appears close to Maren: she becomes scared and takes damage.
 w.province.enemies=[{id:777,hp:50,wild:true,x:esc.x+1.5,y:esc.y,z:esc.z}]
 tickJobs(game)
 assert.equal(esc.state,'scared')
 assert(esc.hp<esc.maxHp)

 // Fatal damage resets escort cleanly without punishing player, ready to restart.
 const hpBefore=p.hp,goldBefore=p.gold
 hurtEscort(game,esc,999)
 assert.equal(escortOf(w,p.id,'test_escort'),null)
 assert.equal(p.hp,hpBefore)
 assert.equal(p.gold,goldBefore)
 assert(p.jobs.open.test_escort)
 w.province.enemies=[]

 // Meet Maren again at start to restart escort, then walk to headland destination.
 moveToJob(game,p,'test_escort')
 game.action(p,pkt(p,'test_escort','step'))
 esc=escortOf(w,p.id,'test_escort')
 assert(esc&&esc.hp===esc.maxHp)
 esc.x=-22110;esc.z=-445
 standAt(p,{x:-22112,z:-445})
 tickJobs(game)
 assert(!p.jobs.open.test_escort)
 assert.equal(p.jobs.done.test_escort,1)
 assert.equal(escortOf(w,p.id,'test_escort'),null)
 assert.equal(p.gold,startGold+30)
})

test('Carried parcel rides in vehicle, drops automatically on swim or knockdown, and clanmate can carry it',()=>{
 const {game,p,b,w}=fixture()
 p.kin=[b.id];b.kin=[p.id]
 p.goods.wood=3;p.goods.cloth=2
 moveToJob(game,p,'test_cask')
 game.action(p,pkt(p,'test_cask','accept'))
 moveToJob(game,p,'test_cask')
 game.action(p,pkt(p,'test_cask','step'))

 const bag=parcelOf(w,p.id,'test_cask')
 assert(bag&&bag.carrier===p.id&&bag.vehicle===0)

 // Mount a carriage: parcel stows in vehicle cargo bed.
 const carriage={id:902,kind:'carriage',owner:p.id,x:405,y:2,z:305,yaw:0,v:0}
 w.province.vehicles={902:carriage}
 p.travel={x:405,y:2,z:305,yaw:0,ride:902,steps:0}
 tickJobs(game)
 assert.equal(bag.vehicle,902)

 // Dismount, then enter water (swim): parcel automatically drops at last dry spot.
 p.travel={x:406,y:2,z:306,yaw:0,swim:false,steps:0}
 tickJobs(game)
 assert.equal(bag.vehicle,0)
 p.travel.swim=true
 tickJobs(game)
 assert.equal(bag.dropped,true)
 assert.equal(bag.carrier,0)
 p.travel.swim=false

 // Clanmate b picks up p's dropped parcel and carries it beside p to Nora.
 standAt(b,{x:bag.x,z:bag.z})
 game.action(b,pkt(b,'test_cask','pickupParcel'))
 assert.equal(bag.dropped,false)
 assert.equal(bag.carrier,b.id)

 // Deliver at Nora while b stands nearby carrying the parcel.
 const noraSpot=moveToJob(game,p,'test_cask')
 standAt(b,noraSpot)
 game.action(p,pkt(p,'test_cask','step'))
 assert(!p.jobs.open.test_cask)
 assert.equal(p.jobs.done.test_cask,1)
 // Nearby clanmate b also shares the completion reward!
 assert.equal(b.jobs.done.test_cask,1)
 assert.equal(b.gold,22)
 assert.equal(carried(b).stew,2)
})

test('Company/clan friends help clear camps and hunt quarry, share results once, while strangers do not',()=>{
 const {game,p,b,w}=fixture()
 const stranger=game.add('reed','Reed')
 stranger.travel={x:-22160,y:2,z:-455,yaw:0,steps:0}
 p.kin=[b.id];b.kin=[p.id]
 assert.equal(sameCompany(w,p,b),true)
 assert.equal(sameCompany(w,p,stranger),false)

 moveToJob(game,p,'test_clear')
 game.action(p,pkt(p,'test_clear','accept'))
 standAt(p,{x:-22160,z:-455})
 standAt(b,{x:-22158,z:-455})
 tickJobs(game)
 const raiders=w.province.enemies.filter(e=>e.jobSpawn?.jobId==='test_clear')
 assert.equal(raiders.length,3)

 // Clanmate b defeats all 3 raiders for p: advances p's job and shares reward with b (but NOT stranger).
 for(const r of raiders)game.marches.strike(r,b,999)
 assert(!p.jobs.open.test_clear)
 assert.equal(p.jobs.done.test_clear,1)
 assert.equal(p.gold,35)
 assert.equal(b.jobs.done.test_clear,1)
 assert.equal(b.gold,35)
 assert.equal(stranger.gold,0)
 assert(!stranger.jobs?.done?.test_clear)

 // If a third clanmate later finishes test_clear next to b, b does NOT double-dip rewards.
 const third=game.add('fern','Fern')
 third.travel={x:400,y:2,z:300,yaw:0,steps:0}
 third.kin=[b.id];b.kin.push(third.id)
 moveToJob(game,third,'test_clear')
 game.action(third,pkt(third,'test_clear','accept'))
 standAt(third,{x:-22160,z:-455})
 standAt(b,{x:-22158,z:-455})
 tickJobs(game)
 const raiders2=w.province.enemies.filter(e=>e.jobSpawn?.owner===third.id)
 for(const r of raiders2)game.marches.strike(r,b,999)
 assert.equal(third.jobs.done.test_clear,1)
 assert.equal(third.gold,35)
 assert.equal(b.gold,35) // unchanged: no double-dipping!
})

test('All region jobs in shared/settle/index.js validate, level pay monotonically, and play through every branch',()=>{
 setPlaces(settlePlaces,{level:true})
 const jobs=allJobs()
 assert(jobs.length>0,'expected region jobs from shared/settle/index.js')
 const validGood=k=>k==='gold'||k==='marks'||Object.hasOwn(cargoNames,k)
 const totalGood=(p,k)=>(carried(p)[k]||0)+(p.ship?.goods?.[k]||0)+(p.held?.[k]||0)
 const resolvedStep=(job,st)=>{
  if(st.do==='ask')return !!resolvePerson(st.who,job._place,600)
  if(st.do==='bring'||st.do==='carry')return !!(resolvePerson(st.to,job._place,600)||placeById(st.to))
  if(st.do==='find'||st.do==='mend'||st.do==='hunt'||st.do==='clear'||st.do==='reach')return !!stepWorldPos(job,st)
  if(st.do==='choose'){
   if(st.who)return !!resolvePerson(st.who,job._place,600)
   if(st.at||st.x!=null)return !!stepWorldPos(job,st)
   return true
  }
  if(st.do==='escort'){
   const who=resolvePerson(st.who,job._place,600)
   const to=placeById(st.to)||resolvePerson(st.to,job._place,600)||(st.x!=null&&st.z!=null?{x:st.x,z:st.z}:null)
   return !!(who&&to)
  }
  return false
 }

 // 1. Validate every job's giver, goods, and strictly monotonic levelled pay.
 const ranked=[]
 for(const job of jobs){
  assert(resolvePerson(job.giver,job._place,600),'missing giver for '+job.id+': '+job.giver)
  for(const k of Object.keys(normalizeBundle(job.reward)))assert(validGood(k),'unknown reward good '+k+' in '+job.id)
  // What the main story gives is written by hand.
  const eff=jobEffort(job);if(job.main)continue
  assert.equal(job.reward.gold,eff.gold,'levelled gold mismatch on '+job.id)
  assert(eff.gold>=10,'gold floor on '+job.id)
  ranked.push({id:job.id,score:eff.score,gold:eff.gold})
  for(const b of allBranches(job)){
   const flat=flattenSteps(job.steps,b)
   if(flat.reward)for(const k of Object.keys(normalizeBundle(flat.reward)))assert(validGood(k),'unknown branch reward good '+k+' in '+job.id)
   for(const st of flat.list){
    for(const k of Object.keys(stepCost(st)))assert(validGood(k),'unknown cost good '+k+' in '+job.id)
   }
  }
 }
 ranked.sort((a,b)=>a.score-b.score||a.gold-b.gold)
 for(let i=1;i<ranked.length;i++){
  assert(ranked[i].gold>=ranked[i-1].gold,
   `pay inversion: ${ranked[i-1].id} (score ${ranked[i-1].score} -> ${ranked[i-1].gold}) vs ${ranked[i].id} (score ${ranked[i].score} -> ${ranked[i].gold})`)
 }

 // 2. Play every currently resolved job on every branch from accept to done.
 const earlier=new Set([...roadsideKeys.flatMap(row=>row[2]),'west-arm-ferry.tallow-sheaves'])
 const game=new World()
 game.w.time=600 // midday so all villagers are awake and outside
 const p=game.add('runner','Runner'),mate=game.add('mate','Mate')
 p.kin=[mate.id];mate.kin=[p.id]
 let playedJobs=0,playedBranches=0
 for(const job of jobs){
  const branches=allBranches(job)
  const playable=branches.every(b=>flattenSteps(job.steps,b).list.every(st=>resolvedStep(job,st)))
  if(!playable)continue
  playedJobs++
  const returned=earlier.delete(job.id)
  for(const branch of branches)for(const pair of returned?[false,true]:[false]){
   mate.jobs=emptyJobs();mate.travel=null;mate.goods={};mate.held={};mate.ship.goods={}
   playedBranches++
   // A chapter of the story opens once the one before it is behind you.
   p.jobs=emptyJobs();for(const o of jobs)if(o.next===job.id)p.jobs.done[o.id]=1
   for(const prior of job.requires||[])p.jobs.done[prior]=1
   p.goods={};p.held={};p.gold=500;p.shipless=!!job.boat
   if(p.ship)p.ship.goods={}
   game.w.province.jobs={changes:{},parcels:{},escorts:{}}
   game.w.province.enemies=[]
   game.w.time=600
   const expectedReward=normalizeBundle(flattenSteps(job.steps,branch).reward||job.reward)

   // Accept at giver.
   const offerTgt=stepTarget(readJob(job.id,p.jobs),game.w.time,game.w,p.id)
   assert(offerTgt,'expected offer target for '+job.id)
   standAt(p,offerTgt)
   if(pair)standAt(mate,offerTgt)
   game.action(p,pkt(p,job.id,'accept'))
   assert(p.jobs.open[job.id]||p.jobs.done[job.id],'failed to accept '+job.id)

   if(pair){
    game.action(mate,pkt(mate,job.id,'join'))
    assert.ok(mate.jobs.open[job.id],job.id)
   }
   let bi=0,guard=0,netGold=0
   const totalDebited={}
   while(p.jobs.open[job.id]&&guard++<30){
    const entry=readJob(job.id,p.jobs)
    const st=entry.step
    assert(st,'missing step while open on '+job.id)
    if(job.id==='haddo.light')game.w.time=1730
    if(job.id==='corkwater.line'&&entry.index===5)entry.record.supper=3
    const tgt=stepTarget(entry,game.w.time,game.w,p.id)
    assert(tgt,'missing step target on '+job.id+' step '+entry.index)
    if(!tgt.anywhere)standAt(p,tgt)
    if(st.post&&!tgt.ice)p.travel.floatPost=st.post
    if(st.wet&&!tgt.ice)Object.assign(p.travel,{swim:true,depth:1.6,y:-2.19})
    if(pair)standAt(mate,p.travel)

    netGold+=st.give?.gold||0
    if(st.do==='find'||st.do==='ask'){
     game.action(p,pkt(p,job.id,'step'))
    }else if(st.do==='bring'||st.do==='mend'){
     const cost=stepCost(st)
     for(const [k,v] of Object.entries(cost)){
      if(k==='gold')p.gold+=v;else p.goods[k]=(p.goods[k]||0)+v
      totalDebited[k]=(totalDebited[k]||0)+v
     }
     const before={}
     for(const k of Object.keys(cost))before[k]=k==='gold'?p.gold:totalGood(p,k)
     const isLast=entry.index+1>=entry.total
     game.action(p,pkt(p,job.id,'step'))
     if(!isLast){
      for(const [k,v] of Object.entries(cost)){
       const after=k==='gold'?p.gold:totalGood(p,k)
       assert.equal(after,before[k]-v,'cost debit mismatch on '+job.id+' good '+k)
      }
     }
    }else if(st.do==='carry'){
     const bag=parcelOf(game.w,p.id,job.id)
     assert(bag&&!bag.dropped,'expected carried parcel on '+job.id)
     game.action(p,pkt(p,job.id,'step'))
     assert.equal(parcelOf(game.w,p.id,job.id),null,'parcel not cleared on '+job.id)
    }else if(st.do==='choose'){
     const choice=branch[bi++]
     netGold-=st.options[choice].cost?.gold||0
     game.action(p,pkt(p,job.id,'step',{choice}))
    }else if(st.do==='hunt'){
     tickJobs(game)
     const spawned=Object.values(game.marches.hunt.animals).filter(e=>e.jobSpawn?.owner===p.id&&e.jobSpawn.jobId===job.id)
     assert.equal(spawned.length,st.n||1,'expected hunt spawns on '+job.id)
     for(const a of spawned)hitAnimal(game.marches,a,p,9999)
    }else if(st.do==='clear'){
     tickJobs(game)
     const foes=game.w.province.enemies.filter(e=>e.jobSpawn?.owner===p.id&&e.jobSpawn.jobId===job.id)
     assert.equal(foes.length,st.n||1,'expected clear spawns on '+job.id)
     for(const foe of foes)game.marches.strike(foe,p,9999)
    }else if(st.do==='reach'){
     tickJobs(game)
    }else if(st.do==='escort'){
     let esc=escortOf(game.w,p.id,job.id)
     if(!esc){
      game.action(p,pkt(p,job.id,'step'))
      esc=escortOf(game.w,p.id,job.id)
     }
     assert(esc,'expected live escort on '+job.id)
     const dest=stepTarget(readJob(job.id,p.jobs),game.w.time,game.w,p.id)
     assert(dest&&dest.kind==='escort','expected escort destination on '+job.id)
     esc.x=dest.x;esc.z=dest.z
     standAt(p,dest)
     if(pair)standAt(mate,dest)
     tickJobs(game)
    }else{
     assert.fail('unhandled step type '+st.do+' in '+job.id)
    }
   }
   assert(!p.jobs.open[job.id],'job did not finish: '+job.id)
   assert(p.jobs.done[job.id],'job not recorded done: '+job.id)
   if(pair)assert.deepEqual(mate.jobs.done[job.id],p.jobs.done[job.id],job.id)
   assert.equal(p.gold,500+netGold+(expectedReward.gold||0),'gold reward mismatch on '+job.id+' branch '+JSON.stringify(branch))
   for(const [k,v] of Object.entries(expectedReward)){
    if(k==='gold')continue
    assert.equal(totalGood(p,k),v,'good reward mismatch '+k+' on '+job.id)
   }
  }
 }
 assert.deepEqual([...earlier],[])
 assert(playedJobs>=1,'expected playable region jobs, got '+playedJobs)
 assert(playedBranches>=1,'expected playable branches, got '+playedBranches)
})

test('A clan friend is offered the quest, joins where you have got to, and goes on with you until there is a choice',()=>{
 const {game,p,b,w,messages}=fixture(),id='test_ledger',offers=()=>messages.filter(m=>m.type==='job'&&m.op==='offer'&&m.only===b.id).length
 const near=()=>{b.travel={...p.travel,x:p.travel.x+3}}
 moveToJob(game,p,id);near();game.action(p,pkt(p,id,'accept'));assert.equal(offers(),0,'a stranger is not asked')
 reject(game,b,pkt(b,id,'join'))
 game.action(p,pkt(p,id,'abandon'));p.kin=[b.id];b.kin=[p.id];moveToJob(game,p,id);near();game.action(p,pkt(p,id,'accept'));assert.equal(offers(),1)
 assert.ok(!b.jobs?.open?.[id],'nobody is signed up without saying yes')
 b.travel={...p.travel,x:p.travel.x+300};reject(game,b,pkt(b,id,'join'))
 // The first step is done alone. Whoever joins later starts at the second.
 moveToJob(game,p,id);game.action(p,pkt(p,id,'step'));assert.equal(p.jobs.open[id].s,1)
 near();game.action(p,pkt(p,id,'share',{to:b.id}));assert.equal(offers(),2)
 game.action(b,pkt(b,id,'join'));assert.equal(b.jobs.open[id].s,1);assert.equal(b.jobs.track,id)
 moveToJob(game,p,id);near();game.action(p,pkt(p,id,'step'));assert.equal(p.jobs.open[id].s,2);assert.equal(b.jobs.open[id].s,2,'both have asked Bram')
 // What to say to Maren is up to each of them, but whoever is there shares the thanks.
 const was=b.gold;moveToJob(game,p,id);near();game.action(p,pkt(p,id,'step',{choice:1}));assert.equal(p.jobs.open[id].s,3);assert.equal(b.jobs.open[id].s,2)
 game.action(b,pkt(b,id,'step',{choice:1}));assert.equal(b.jobs.open[id].s,3)
 moveToJob(game,p,id);near();game.action(p,pkt(p,id,'step'));assert.ok(p.jobs.done[id]&&b.jobs.done[id]);assert.ok(b.gold>was);const paid=b.gold
 reject(game,b,pkt(b,id,'join'));assert.equal(b.gold,paid)
 assert.ok(w.province.jobs)
})

test('Someone far off, or on another step, is not carried along',()=>{
 const {game,p,b}=fixture(),id='test_ledger';p.kin=[b.id];b.kin=[p.id]
 moveToJob(game,p,id);b.travel={...p.travel};game.action(p,pkt(p,id,'accept'));game.action(b,pkt(b,id,'join'))
 b.travel={...p.travel,x:p.travel.x+400};moveToJob(game,p,id);game.action(p,pkt(p,id,'step'));assert.equal(b.jobs.open[id].s,0)
 b.travel={...p.travel};moveToJob(game,p,id);game.action(p,pkt(p,id,'step'));assert.equal(p.jobs.open[id].s,2);assert.equal(b.jobs.open[id].s,0)
})

test('everybody who is ever walked somewhere is known by the key of the person at home',{skip:few(4)},()=>{
 setPlaces(settlePlaces)
 let n=0
 for(const job of allJobs())for(const step of job.steps||[])if(step.do==='escort'){
  n++;assert(resolvePerson(step.who,job._place)?.key,job.id+' walks with nobody')
 }
 assert(n>=4,n+' escorts')
})

test('absolute instructions name the destination even when the chapter opens elsewhere',()=>{
 const job={_place:'listening-stone',_giver:{place:'cairn'}}
 assert.equal(stepWorldPos(job,{x:-30440,z:3625}).area,'Hammer Point')
 assert.equal(stepWorldPos(job,{x:-27900,z:3200}).area,'The wilds')
})

test('job rewards and missing goods distinguish a single tool or berry from several',()=>{
 assert.equal(bundleText({tools:1,ore:6,gold:20}),'1 tool · 6 iron · 200 silver')
 assert.equal(bundleText({food:1,juniper:1}),'1 ration · 1 juniper berry')
 assert.equal(bundleText({tools:2,juniper:3}),'2 tools · 3 juniper berries')
})

test('a new page of dialogue can add an offer and a prerequisite after the first visit',()=>{
 const {p,w}=fixture()
 const mark=()=>personMark('alder','newcomer',p.jobs,w,p.id,new Set())
 assert.equal(mark(),'')
 const place=samplePlaces[0],offer={id:'later',giver:'newcomer',steps:[]}
 addPlaces([{...place,jobs:[offer]}])
 assert.equal(mark(),'offer')
 addPlaces([{...place,jobs:[{id:'first',giver:'bram',next:'later',steps:[]}]}])
 assert.equal(mark(),'')
 p.jobs.done.first=1
 assert.equal(mark(),'offer')
})
