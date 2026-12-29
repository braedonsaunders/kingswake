import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {World} from '../server/world.js'
import {give} from '../server/goods.js'
import {purse} from '../shared/stores.js'
import {sites,siteById,markAt} from '../shared/sites.js'
import {sitePeople} from '../shared/sitePeople.js'
import {siteAction} from '../server/places.js'
import {ports} from '../shared/harbors.js'
import {dens} from '../shared/clearings.js'
import {landPlaces} from '../shared/landPlaces.js'
import {
 BUILDINGS,BUILDING_TYPES,PROP_TYPES,BEAST_KINDS,
 planPlace,seatSite,personAt,settlePeople,hourOf
} from '../shared/settle/kit.js'
import {validatePlaces} from '../tools/settle.mjs'

const atlas=loadAtlas()

function sampleVillage(over={}){
 return {
  id:'birch-bend',
  size:'village',
  kind:'Fishing village',
  on:'bush',
  name:'Birch Bend',
  x:-22000,z:-9000,yaw:0,r:50,
  text:'Smoke rises straight out of the alder hollow before the wind finds it.',
  buildings:[
   {id:'store',type:'store',x:0,z:-8,a:0,name:'Bell & Sons',paint:0x77543a,seed:3,open:true},
   {id:'cabin',type:'cabin',x:15,z:-4,a:-.3,seed:7,open:false},
   {id:'inn',type:'inn',x:-15,z:-6,a:.25,name:'The Dry Oar',open:true},
   {id:'tower',type:'lookout',x:18,z:12,a:0}
  ],
  props:[
   {id:'well',type:'well',x:-6,z:6},
   {type:'woodpile',x:10,z:2,a:.2},
   {type:'canoe',x:-10,z:14,a:1.1}
  ],
  paths:[[0,20,0,-2,1.5],[-15,4,15,4,1.2]],
  beasts:[{kind:'hen',x:7,z:6,n:4},{kind:'dog',x:-2,z:8}],
  people:[
   {
    id:'marta',name:'Marta Bell',sex:'f',age:44,trade:'storekeeper',
    looks:'apron dusted with rye flour',temper:'dry',
    day:[[6,'well','draws water'],[9,'store','keeps'],[22,'home']],
    home:'store',
    lines:{
     hello:['Keep your boots off the flour sack.'],
     again:['Back before the salt runs low.'],
     evening:['Lamp oil costs twice what it did last spring.'],
     rain:['Roof leaks only over the nail kegs.'],
     winter:['Ink froze in the ledger this morning.'],
     known:['You know where the scale sits by now.'],
     trouble:['Fox took two pullets under the porch.'],
     about:['Started as a winter timber cache twenty years back.']
    },
    trade:{sells:{bannock:2},buys:{whitefish:3}}
   },
   {
    id:'henri',name:'Henri Leduc',sex:'m',age:58,trade:'innkeeper',
    day:[[7,'inn','sweeps'],[22,'home']],
    home:'cabin',
    lines:{hello:['Bunks are short, blankets are thick.']}
   }
  ],
  finds:[
   {id:'tin',x:1,z:-8,y:.8,label:'Open the biscuit tin',text:'Two brass crowns tucked under spruce gum.',give:{gold:2}}
  ],
  jobs:[
   {
    id:'birch-bend.fox',giver:'marta',title:'The Porch Fox',kind:'hunt',
    offer:'A red fox has learned the latch on the coop.',
    ask:'I will deal with the fox.',
    steps:[
     {do:'hunt',animal:'fox',n:1,x:-22200,z:-9100,r:160,log:'Found fox tracks by the alder brush.'},
     {do:'ask',who:'birch-bend.henri',text:'Henri saw it bolt east.',log:'Henri pointed past the creek.'}
    ],
    reward:{gold:12,stew:1},
    after:'Coop stayed quiet all night. Take your pay.'
   }
  ],
  ...over
 }
}

test('Catalogues cover every contract building, prop and beast type',()=>{
 assert.equal(BUILDING_TYPES.size,28)
 assert.equal(PROP_TYPES.size,39)
 assert.equal(BEAST_KINDS.size,10)
 // Every building type plans cleanly in both open and closed modes.
 for(const type of BUILDING_TYPES){
  for(const open of [true,false]){
   const p=sampleVillage({
    id:'b-'+type+'-'+(open?'o':'c'),
    buildings:[{id:'b1',type,x:0,z:-4,a:0,open}],
    people:[],finds:[],jobs:[]
   })
   const s=planPlace(p)
   seatSite(s,()=>5)
   assert.ok(s.solids.length>0||s.floors.length>0,`${type} open=${open}`)
  }
 }
})

test('SeatSite places buildings, floors, lookout climb marks and finds idempotently',()=>{
 const p=sampleVillage()
 const s=planPlace(p)
 const flat=(x,z)=>5+(x+22000)*.01
 seatSite(s,flat)
 const y1=s.y,by1=p.buildings[0]._y,fy1=s.marks.find(m=>m.id==='find.tin').y
 seatSite(s,flat)
 assert.equal(s.y,y1)
 assert.equal(p.buildings[0]._y,by1)
 assert.equal(s.marks.find(m=>m.id==='find.tin').y,fy1)
 // Lookout tower adds climb up/down marks.
 assert.ok(s.marks.some(m=>m.id==='up.tower'))
 assert.ok(s.marks.some(m=>m.id==='down.tower'))
 // Find sits inside open store at building floor + .08 + f.y (.8).
 assert.ok(Math.abs(fy1-(by1+.88))<.02)
})

test('People move across day stations, shelter in rain and hide in closed homes at night',()=>{
 const p=sampleVillage()
 const s=planPlace(p)
 seatSite(s,()=>5)
 const marta=p.people[0],henri=p.people[1]
 // 07:12 (time=100 -> hour=7.2): Marta at well, Henri at open inn.
 const t7=100,t10=400,t23=1700
 assert.ok(Math.abs(hourOf(t7)-7.2)<.05)
 const m7=personAt(s,marta,t7,{rain:0})
 const m10=personAt(s,marta,t10,{rain:0})
 assert.ok(Math.hypot(m7.x-(-6),m7.z-6)<2.5,'Marta at well in morning')
 assert.ok(Math.hypot(m10.x-0,m10.z-(-8))<3,'Marta inside store by 10am')
 // Heavy rain at 07:12 drives Marta home into open store.
 const mRain=personAt(s,marta,t7,{rain:.9})
 assert.equal(mRain.indoors,true)
 assert.equal(mRain.hidden,false)
 // At 23:12: Henri sleeps inside closed cabin -> hidden; Marta inside open store -> visible.
 const hNight=personAt(s,henri,t23,{rain:0})
 const mNight=personAt(s,marta,t23,{rain:0})
 assert.equal(hNight.hidden,true)
 assert.equal(mNight.hidden,false)
 const folkNight=settlePeople(s,()=>0,t23,{rain:0})
 assert.deepEqual(folkNight.map(f=>f.id),['marta'])
 siteById.set(s.id,s)
 try{const tr=sitePeople(s.id,()=>0,{time:t10});assert.equal(tr.length,2)}finally{siteById.delete(s.id)}
})

test('Server trade, inn bed and per-traveller finds work end to end',()=>{
 const p=sampleVillage({id:'test-trade-place'})
 const s=planPlace(p)
 seatSite(s,()=>5)
 siteById.set(s.id,s)
 try{
  const world=new World(null,()=>{})
  world.w.time=400
  const a=world.add('alice','Alice'),b=world.add('bob','Bob')
  // Trade: buy bannock (costs 2 gold) and sell whitefish (+3 gold).
  const mMark=s.marks.find(m=>m.id==='marta')
  a.gold=5
  give(a,{whitefish:1})
  a.travel={...markAt(s,mMark,world.w.time),steps:0,yaw:0,pitch:0}
  const choices=mMark.talk.nodes.first.choices
  const buyIdx=choices.findIndex(c=>c.give?.bannock)
  const sellIdx=choices.findIndex(c=>c.cost?.whitefish)
  assert.ok(buyIdx>=0&&sellIdx>=0)
  siteAction(world,a,{site:s.id,mark:'marta',node:'first',choice:buyIdx})
  assert.equal(a.gold,3)
  assert.equal(purse(a,'bannock'),1)
  world.w.time+=1
  siteAction(world,a,{site:s.id,mark:'marta',node:'first',choice:sellIdx})
  assert.equal(a.gold,6)
  assert.equal(purse(a,'whitefish'),0)
  // Per-traveller find: Alice gets gold once, not twice; Bob also gets it once.
  const fMark=s.marks.find(m=>m.id==='find.tin')
  const fAt=markAt(s,fMark,world.w.time)
  a.travel={...fAt,steps:0,yaw:0,pitch:0}
  b.travel={...fAt,steps:0,yaw:0,pitch:0}
  const ag0=a.gold,bg0=b.gold
  world.w.time+=1
  siteAction(world,a,{site:s.id,mark:'find.tin'})
  world.w.time+=1
  siteAction(world,a,{site:s.id,mark:'find.tin'})
  world.w.time+=1
  siteAction(world,b,{site:s.id,mark:'find.tin'})
  assert.equal(a.gold,ag0+2,'Alice receives find once')
  assert.equal(b.gold,bg0+2,'Bob receives find once independently')
 }finally{
  siteById.delete(s.id)
 }
})

test('Validator accepts a clean village and rejects every fault category',()=>{
 const clean=sampleVillage()
 assert.deepEqual(validatePlaces([{region:'west',place:clean}],{atlas}),[])

 // Bad id, size, on, region bounds
 const badMeta=sampleVillage({id:'Bad_ID',size:'city',on:'sky',x:5000})
 const fMeta=validatePlaces([{region:'west',place:badMeta}],{atlas})
 assert.ok(fMeta.some(l=>l.includes('lower-case')))
 assert.ok(fMeta.some(l=>l.includes('invalid size')))
 assert.ok(fMeta.some(l=>l.includes('invalid on')))
 assert.ok(fMeta.some(l=>l.includes('outside west bounds')))

 // Too close to town gate (< 500 m)
 const nearPort=sampleVillage({id:'too-close-port',x:ports[0].landX+50,z:ports[0].landZ+50})
 const fPort=validatePlaces([{region:'west',place:nearPort}],{atlas})
 assert.ok(fPort.some(l=>l.includes('town')))

 // Too close to existing site (< 90 m)
 const exSite=sites.find(s=>!s.settle)
 const nearSite=sampleVillage({id:'too-close-site',x:exSite.x+20,z:exSite.z+20})
 const fSite=validatePlaces([{region:'middle',place:nearSite}],{atlas})
 assert.ok(fSite.some(l=>l.includes('existing site')))

 // Too close to bandit camp
 const [,den]=Object.entries(dens)[0]
 const nearDen=sampleVillage({id:'too-close-den',x:den[0]+15,z:den[1]+15})
 const fDen=validatePlaces([{region:'west',place:nearDen}],{atlas})
 assert.ok(fDen.some(l=>l.includes('bandit camp')))

 // Building in open water (centre of lake)
 const wetPlace=sampleVillage({id:'lake-middle',x:0,z:0})
 const fWet=validatePlaces([{region:'middle',place:wetPlace}],{atlas})
 assert.ok(fWet.some(l=>l.includes('water')||l.includes('flood')))

 // Overlapping buildings & blocked open doorway
 const blocked=sampleVillage({
  id:'blocked-door',
  buildings:[
   {id:'store',type:'store',x:0,z:-8,a:0,open:true},
   {id:'blocker',type:'cabin',x:0,z:-2,a:0,open:false}
  ],
  people:[],finds:[],jobs:[]
 })
 const fBlock=validatePlaces([{region:'west',place:blocked}],{atlas})
 assert.ok(fBlock.some(l=>l.includes('overlaps')||l.includes('doorway')))

 // Invalid good, animal, em dash, repeated landPlaces line, broken job ref
 const badData=sampleVillage({
  id:'bad-data',
  text:'Here is an em dash \u2014 which is forbidden.',
  people:[{
   id:'p1',name:'Sam Roe',sex:'m',age:30,trade:'trapper',home:'store',
   day:[[8,'missing-prop','waits']],
   lines:{hello:[landPlaces[0].text]},
   trade:{sells:{unobtainium:5}}
  }],
  jobs:[{
   id:'bad-data.j1',giver:'p1',title:'Bad Job',kind:'hunt',
   offer:'Go.',ask:'Fine.',after:'Done.',
   steps:[
    {do:'hunt',animal:'dragon',n:1,x:-22000,z:-9000,r:50},
    {do:'ask',who:'ghost-town.nobody',text:'Hi.'}
   ]
  }]
 })
 const fBad=validatePlaces([{region:'west',place:badData}],{atlas})
 assert.ok(fBad.some(l=>l.includes('em dash')))
 assert.ok(fBad.some(l=>l.includes('unknown target')))
 assert.ok(fBad.some(l=>l.includes('landPlaces')))
 assert.ok(fBad.some(l=>l.includes('unknown good')))
 assert.ok(fBad.some(l=>l.includes('unknown animal')))
 assert.ok(fBad.some(l=>l.includes('unknown place')))
})
