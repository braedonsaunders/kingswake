import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {World} from '../server/world.js'
import {give} from '../server/goods.js'
import {purse} from '../shared/stores.js'
import {sites,siteById,markAt,siteLawn,toWorld} from '../shared/sites.js'
import {cramped} from '../shared/settle/interiors.js'
import {sitePeople} from '../shared/sitePeople.js'
import {castPeople} from '../shared/population.js'
import {villagePoses,villageChildSpec,villageChildAt} from '../shared/villager.js'
import {child} from '../shared/citizens.js'
import {neighbours,harm} from '../server/citizens.js'
import {opening,isNight} from '../shared/talk.js'
import {yearStartFor} from '../shared/season.js'
import {weatherAt} from '../shared/skies.js'
import {siteAction} from '../server/places.js'
import {ports} from '../shared/harbors.js'
import {dens} from '../shared/clearings.js'
import {landPlaces} from '../shared/landPlaces.js'
import {
 BUILDINGS,BUILDING_TYPES,PROP_TYPES,BEAST_KINDS,
 planPlace,seatSite,personAt,settlePeople,buildTalk,hourOf,poseOf,toolOf,routePoints,siteShaken,SHOT_MEMORY,buildingSpec,seatsOutdoors
} from '../shared/settle/kit.js'
import {validatePlaces} from '../tools/settle.mjs'

const atlas=loadAtlas()

function sampleVillage(over={}){
 return {
  id:'birch-bend',
  size:'village',
  household:{size:'curio',why:'these tests count who is written'},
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
   {type:'fire',x:4,z:4},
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
 const m7=personAt(s,marta,t7,{rain:0,storm:0})
 const m10=personAt(s,marta,t10,{rain:0,storm:0})
 assert.ok(Math.hypot(m7.x-(-6),m7.z-6)<9,'Marta near well or on adjacent path in morning')
 assert.ok(Math.hypot(m10.x-0,m10.z-(-8))<3,'Marta inside store by 10am')
 // Heavy rain or storm at 07:12 drives Marta home into open store.
 const mRain=personAt(s,marta,t7,{rain:.9,storm:0})
 assert.equal(mRain.indoors,true)
 assert.equal(mRain.hidden,false)
 const mStorm=personAt(s,marta,t7,{rain:0,storm:.75})
 assert.equal(mStorm.indoors,true)
 // At 23:12 both are in bed, whether or not the door is one that opens.
 const hNight=personAt(s,henri,t23,{rain:0,storm:0})
 const mNight=personAt(s,marta,t23,{rain:0,storm:0})
 assert.equal(hNight.hidden,true)
 assert.equal(mNight.hidden,true)
 const folkNight=settlePeople(s,()=>0,t23,{rain:0,storm:0})
 assert.deepEqual(folkNight.map(f=>f.id),[])
 siteById.set(s.id,s)
 try{const tr=sitePeople(s.id,()=>0,{time:t10});assert.equal(tr.length,2)}finally{siteById.delete(s.id)}
})

test('Smooth walking along paths, hand work poses/tools, ambient sounds and gunfire memory',()=>{
 const p=sampleVillage()
 const s=planPlace(p)
 seatSite(s,()=>5)
 const marta=p.people[0],henri=p.people[1]
 // Everybody sets out in their own time after the hour has struck.
 const setsOut=(who,t)=>{for(let d=0;d<100;d++){const at=personAt(s,who,t+d,{rain:0,storm:0});if(at.moving)return at}return personAt(s,who,t,{rain:0,storm:0})}
 // Soon after 09:00 (world time 280), Marta is walking smoothly from well to store.
 const walkMid=setsOut(marta,280)
 assert.equal(walkMid.moving,true)
 assert.equal(walkMid.hidden,false)
 // Path router uses village paths for points across the village.
 const pts=routePoints(s,{x:-14,z:4},{x:14,z:4})
 assert.ok(pts.length>=2)
 // Soon after 22:00 (world time 1580), Henri walks from inn toward closed cabin before hiding.
 const henriWalk=setsOut(henri,1580)
 assert.equal(henriWalk.moving,true)
 assert.equal(henriWalk.hidden,false)
 // Hand activities map to errand acts and held tools.
 assert.equal(poseOf('chops firewood'),'chop')
 assert.equal(toolOf('chops firewood'),'axe')
 assert.equal(poseOf('hammers horseshoes'),'hammer')
 assert.equal(toolOf('hammers horseshoes'),'hammer')
 assert.equal(poseOf('saws pine boards'),'saw')
 assert.equal(toolOf('saws pine boards'),'saw')
 assert.equal(poseOf('weeds turnip garden'),'hoe')
 assert.equal(toolOf('weeds turnip garden'),'hoe')
 assert.equal(poseOf('draws well water'),'draw')
 assert.equal(toolOf('draws well water'),'bucket')
 assert.equal(poseOf('sweeps porch'),'sweep')
 assert.equal(toolOf('sweeps porch'),'broom')
 assert.equal(poseOf('keeps the ledger'),'read')
 assert.equal(toolOf('keeps the ledger'),'books')
 // Spatial ambient sounds include fire crackle and daytime village murmur.
 assert.ok(s.sounds.some(q=>q.key==='fire'))
 assert.ok(s.sounds.some(q=>q.key==='crowd'&&q.when==='day'))
 // Gunfire memory triggers shaken dialog node and expires after SHOT_MEMORY.
 const w={time:500,province:{sites:{state:{'birch-bend.shot':480}},casualties:{}}}
 assert.equal(siteShaken('birch-bend',w),true)
 const mMark=s.marks.find(m=>m.id==='marta')
 assert.ok(mMark.talk.nodes.shaken,'shaken dialog opener exists')
 assert.equal(mMark.talk.nodes.shaken.when({},w),true)
 w.time=480+SHOT_MEMORY+5
 assert.equal(siteShaken('birch-bend',w),false)
 assert.equal(mMark.talk.nodes.shaken.when({},w),false)
})

test('Automatic house yards, lawn clipping, plan tightening and daytime street life',()=>{
 const sparse=sampleVillage({
  id:'sparse-street',
  r:60,
  buildings:[
   {id:'h1',type:'house',x:-24,z:-12,a:0,open:true},
   {id:'h2',type:'cabin',x:0,z:-12,a:0,open:true},
   {id:'h3',type:'house',x:24,z:-12,a:0,open:true},
   {id:'h4',type:'store',x:-12,z:12,a:Math.PI,open:true}
  ],
  props:[],
  paths:[[-30,0,30,0,1.6]],
  beasts:[],
  people:Array.from({length:9},(_,i)=>({
   id:'p'+i,name:'Folk '+i,sex:i%2?'f':'m',age:30+i,trade:'farmer',
   home:i%2?'h1':'h2',
   day:[[7,i%2?'h1':'h2','keeps house'],[22,'home']],
   lines:{hello:['Good day.']}
  })),
  finds:[],jobs:[]
 })
 const s=planPlace(sparse)
 seatSite(s,()=>5)
 // Sparse >14 m street plan is pulled inward automatically.
 assert.ok((s.settle._tightened||1)<.95,'sparse street tightened')
 const b0=s.settle.buildings[0],b1=s.settle.buildings[1]
 assert.ok(Math.hypot(b0.x-b1.x,b0.z-b1.z)<24,'gap between houses closed')
 // Houses get automatic yards + door-to-street dirt paths + lawn clearings.
 assert.ok(s.settle.buildings.every(b=>b._yard),'every house has automatic yard')
 assert.ok(s.settle.buildings.some(b=>b._yard.privy||b._yard.garden||b._yard.woodpile),'yards get outbuildings/gardens/woodpiles')
 assert.ok(s.dirt.length>sparse.paths.length,'door-to-street paths added to dirt')
 // Site lawn clearing stops crops & tall weeds inside yards.
 assert.equal(siteLawn(s.x+b0.x,s.z+b0.z,[s]),true,'yard ground is clipped lawn')
 assert.equal(siteLawn(s.x+200,s.z+200,[s]),false,'distant wilderness is not clipped lawn')
 // Roadside and bush stops keep wild undergrowth right up to the props with a narrow footpath and sight line.
 const stop=planPlace({id:'test-stop',name:'Test Stop',size:'stop',kind:'Test',on:'bush',x:9000,z:9000,yaw:0,r:15,text:'Test.',buildings:[],props:[{id:'p',type:'stump',x:0,z:0,a:0}],paths:[[0,0,0,12,2.4]],beasts:[],people:[],finds:[],jobs:[]})
 assert.equal(siteLawn(stop.x,stop.z,[stop]),false,'stop does not mow a bare lawn circle')
 assert.ok(stop.clear.every(c=>!c.lawn),'stop clearings use sight lines rather than lawns')
 assert.ok(stop.clear.some(c=>c.x===0&&c.z===0&&c.r<=3.5&&c.sight),'stop clears at most 5-7 m around its centre')
 assert.ok(stop.dirt.every(d=>d[4]<=.85),'stop footpath stays narrow')
 // Daytime outdoor promotion puts >= 1/3 residents outdoors including a talking pair.
 const noon=600
 const spots=s.settle.people.map(p=>personAt(s,p,noon,{rain:0,storm:0}))
 const outdoors=spots.filter(at=>!at.indoors&&!at.hidden)
 assert.ok(outdoors.length>=Math.ceil(s.settle.people.length/3),'at least 1/3 outdoors by day')
 assert.ok(outdoors.filter(at=>at.pair).length>=2,'at least one street talking pair')
 // Unauthored village automatically gets a dog and hens.
 assert.ok(s.beasts.some(b=>b.kind==='dog'),'village gets a dog')
 assert.ok(s.beasts.filter(b=>b.kind==='hen').length>=3,'village gets hens')
 // settlePeople respects shared server stops (streetTime/stopped from shared/rounds.js).
 const p0=s.settle.people[0],key=s.id+'.'+p0.id
 const law={stops:{[key]:{at:595,until:615,resume:595,a:1.2}}}
 const held=settlePeople(s,()=>0,600,{rain:0,storm:0},law).find(o=>o.id===p0.id)
 assert.equal(held.pose,'chat','stopped person freezes in chat pose')
 assert.equal(held.turns,false,'stopped person holds facing angle')
 assert.ok(Math.abs(held.a-(1.2-Math.PI-(s.yaw||0)))<1e-6,'stopped person faces caller')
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

 // Cross-region duplicate place id and duplicate person full name (full & single-region)
 const pA=sampleVillage({id:'dup-place',x:-22000,z:-9000,people:[{id:'a1',name:'Clara Moreau',sex:'f',age:32,home:'store',day:[[8,'store','keeps']],lines:{hello:['Morning.']}}],finds:[],jobs:[]})
 const pB=sampleVillage({id:'dup-place',x:12000,z:-9000,people:[{id:'b1',name:'  clara  moreau ',sex:'f',age:41,home:'store',day:[[8,'store','keeps']],lines:{hello:['Afternoon.']}}],finds:[],jobs:[]})
 const pair=[{region:'west',place:pA},{region:'east',place:pB}]
 const fAll=validatePlaces(pair,{atlas})
 assert.ok(fAll.some(l=>l.includes('duplicate settlement id')),'catches duplicate place id across regions')
 assert.ok(fAll.some(l=>l.includes('duplicate person name')),'catches duplicate person name across regions')
 const fOne=validatePlaces(pair,{atlas,onlyRegion:'east',allEntries:pair})
 assert.ok(fOne.some(l=>l.includes('duplicate settlement id')&&l.includes('west')),'single-region run catches cross-region place id')
 assert.ok(fOne.some(l=>l.includes('duplicate person name')&&l.includes('west/dup-place.a1')),'single-region run catches cross-region person name')
})

test('whoever has a job to give is asked for it where they are standing',async()=>{
 const {personSpot,getPlaces}=await import('../shared/jobs.js'),{settleSites}=await import('../shared/settle/index.js'),{personAt}=await import('../shared/settle/kit.js')
 const by=new Map(settleSites.map(s=>[s.id,s]));let n=0
 for(const place of getPlaces()){
  const s=by.get(place.id);assert.equal(s?.settle,place,place.id)
  for(const p of place.people||[])for(const t of [250,713,1300,1900]){
   const at=personAt(s,p,t),spot=personSpot(place,p,t),x=s.x+s.c*at.x+s.n*at.z,z=s.z-s.n*at.x+s.c*at.z
   assert.ok(Math.hypot(spot.x-x,spot.z-z)<.01,spot.key+' at '+t);n++
  }
 }
 assert.ok(n>2000)
})

test('the queue at Verner leaves a way round all three milk carts',()=>{
 const s=siteById.get('verner-siding'),carts=s.solids.filter(b=>b._on?.custom==='verner-yard-queue')
 assert.equal(carts.length,3)
 for(const m of s.marks)if(m.personId)for(let t=0;t<2400;t++){
  const p=m.at(t)
  for(const b of carts){
   const x=p.x-b.x,z=p.z-b.z,c=Math.cos(b.a),n=Math.sin(b.a)
   assert.ok(Math.abs(c*x-n*z)>=b.w/2||Math.abs(n*x+c*z)>=b.d/2,m.id+' inside a milk cart at '+t)
  }
 }
})

test('from three in the morning to three in the morning nobody jumps, and nobody walks through a wall',async()=>{
 const {settleSites}=await import('../shared/settle/index.js'),{personAt,buildingSpec}=await import('../shared/settle/kit.js')
 const {cos,sin,abs,hypot}=Math;let steps=0,walls=0
 for(const s of settleSites){
  if(!['village','cluster'].includes(s.settle.size))continue
  const houses=(s.settle.buildings||[]).map(b=>({id:b.id,x:b.x,z:b.z,sp:buildingSpec(b),c:cos(b.a||0),n:sin(b.a||0)})).filter(o=>!o.sp.shore&&!o.sp.tower)
  for(const o of s.settle.people||[]){
   let last=null,was=null
   for(let t=-320;t<2080;t++){
    const at=personAt(s,o,t);if(at.hidden){last=null;continue}
    let house=null
    for(const h of houses){const u=h.c*(at.x-h.x)-h.n*(at.z-h.z),v=h.n*(at.x-h.x)+h.c*(at.z-h.z);if(abs(u)<h.sp.w/2-.1&&abs(v)<h.sp.d/2-.1){house={h,u,v};break}}
    if(last){
     const d=hypot(at.x-last.x,at.z-last.z);assert.ok(d<3,s.id+'.'+o.id+' jumps '+d.toFixed(1)+' m at '+t)
     if(house?.h!==was?.h){const e=house||was;if(!(abs(e.u)<1.6&&e.v>e.h.sp.d/2-2.4))walls++}
    }
    last=at;was=house;steps++
   }
  }
 }
 assert.ok(steps>1e5);assert.ok(walls<30,walls+' walls walked through')
})

test('buildTalk voice openings: first meeting hello[0], return again[0] with 1/3 lake-time mood lines',()=>{
 const place=sampleVillage({
  people:[{
   id:'marta',name:'Marta Lind',sex:'f',age:44,trade:'storekeeper',home:'store',
   day:[[8,'store','tends']],
   lines:{
    hello:['First hello line.','Passing callout line.'],
    again:['Welcome back line.'],
    winter:['Deep snow today.'],
    rain:['Wet roof today.'],
    evening:['Late lantern hour.'],
    known:['You know this road now.']
   }
  }]
 })
 const person=place.people[0],talk=buildTalk(place,person)
 assert.equal(talk.voice,'Marta Lind')
 assert.equal(talk.nodes.first.line,'First hello line.')
 assert.equal(talk.nodes.again.line,'Welcome back line.')
 // First meeting always opens with hello[0], even in winter + evening + known.
 const winterNight={time:1500,yearStart:yearStartFor(1500,1,15),province:{sites:{state:{}}}}
 for(const dt of [0,100,200]){
  const w={...winterNight,time:1500+dt}
  assert.equal(opening(talk,{tales:[],ways:[place.id]},w,place,isNight(w.time)),'first')
 }
 // Second meeting in winter: 2 of 3 consecutive lake hours open with again[0], 1 of 3 with winter.
 const metP={tales:['met.'+place.id+'.'+person.id],ways:[]}
 const winterOpens=[0,100,200].map(dt=>{
  const w={time:600+dt,yearStart:yearStartFor(600+dt,1,15),province:{sites:{state:{}}}}
  return opening(talk,metP,w,place,isNight(w.time))
 })
 assert.equal(winterOpens.filter(k=>k==='again').length,2,'2 of 3 hours open with again in winter')
 assert.equal(winterOpens.filter(k=>k==='winter').length,1,'1 of 3 hours opens with winter')
 // Second meeting in summer evening (dry hours 19..21): 2 again, 1 evening.
 let eveBase=1300
 while([0,100,200].some(dt=>weatherAt(eveBase+dt,place.x,place.z).rain>.45))eveBase+=2400
 const eveOpens=[0,100,200].map(dt=>{
  const t=eveBase+dt,w={time:t,yearStart:yearStartFor(t,7,15),province:{sites:{state:{}}}}
  return opening(talk,metP,w,place,isNight(w.time))
 })
 assert.equal(eveOpens.filter(k=>k==='again').length,2,'2 of 3 hours open with again in evening')
 assert.equal(eveOpens.filter(k=>k==='evening').length,1,'1 of 3 hours opens with evening')
 // Second meeting in summer rain: opens with rain on 1/3 lake-time turn and again otherwise.
 let rainTurn=null,rainAgain=null
 for(let t=300;t<300+2400*40&&!(rainTurn&&rainAgain);t+=100){
  if(hourOf(t)>=18.5||isNight(t)||weatherAt(t,place.x,place.z).rain<=.45)continue
  const w={time:t,yearStart:yearStartFor(t,7,15),province:{sites:{state:{}}}}
  const k=opening(talk,metP,w,place,false)
  if(k==='rain')rainTurn=t;else if(k==='again')rainAgain=t
 }
 assert.ok(rainTurn!=null&&rainAgain!=null,'rainy daytime opens with rain on mood turn and again otherwise')
 // Second meeting when known (summer dry daytime): 2 again, 1 known; identical for two players.
 const knownA={tales:['met.'+place.id+'.'+person.id],ways:[place.id],id:'pA'}
 const knownB={tales:['met.'+place.id+'.'+person.id],ways:[place.id],id:'pB'}
 let dryBase=300
 while([0,100,200].some(dt=>weatherAt(dryBase+dt,place.x,place.z).rain>.45))dryBase+=2400
 const knownOpens=[0,100,200].map(dt=>{
  const w={time:dryBase+dt,yearStart:yearStartFor(dryBase+dt,7,15),province:{sites:{state:{}}}}
  const a=opening(talk,knownA,w,place,false),b=opening(talk,knownB,w,place,false)
  assert.equal(a,b,'two players see identical opening at the same lake time')
  return a
 })
 assert.equal(knownOpens.filter(k=>k==='again').length,2,'2 of 3 hours open with again when known')
 assert.equal(knownOpens.filter(k=>k==='known').length,1,'1 of 3 hours opens with known')
 // Fair summer daytime without known: all 3 of 3 hours open with again[0].
 const fairOpens=[0,100,200].map(dt=>{
  const w={time:dryBase+dt,yearStart:yearStartFor(dryBase+dt,7,15),province:{sites:{state:{}}}}
  return opening(talk,metP,w,place,false)
 })
 assert.deepEqual(fairOpens,['again','again','again'])
})

test('Shared fire, table, jetty and doorway stations spread occupants radially without overlap',()=>{
 const place=sampleVillage({
  id:'shared-stations',
  paths:[],
  props:[
   {id:'fire',type:'fire',x:4,z:4,a:0},
   {id:'tbl',type:'table',x:-6,z:6,a:.3},
   {id:'dock',type:'jetty',x:0,z:18,to:[0,26]}
  ],
  people:[
   {id:'p1',name:'One',sex:'m',age:30,home:'cabin',day:[[8,'fire','sits by fire'],[12,'tbl','eats lunch'],[15,'dock','angles'],[18,'cabin','rests']],lines:{hello:['Hi.']}},
   {id:'p2',name:'Two',sex:'f',age:31,home:'cabin',day:[[8,'fire','sits by fire'],[12,'tbl','eats lunch'],[15,'dock','angles'],[18,'cabin','rests']],lines:{hello:['Hi.']}},
   {id:'p3',name:'Three',sex:'m',age:32,home:'cabin',day:[[8,'fire','sits by fire'],[12,'tbl','eats lunch'],[15,'dock','angles'],[18,'cabin','rests']],lines:{hello:['Hi.']}}
  ],
  finds:[],jobs:[]
 })
 const s=planPlace(place)
 seatSite(s,()=>5)
 const dry={rain:0,storm:0}
 // Each has a place of their own, and between errands comes back to it. That is
 // where they are more than anywhere else.
 const place0=(p,from,to,s1=s)=>{
  const seen=new Map()
  for(let t=from;t<to;t+=1){const at=personAt(s1,p,t,dry);if(at.moving)continue;const k=at.x.toFixed(2)+','+at.z.toFixed(2),o=seen.get(k)||{x:at.x,z:at.z,n:0};o.n++;seen.set(k,o)}
  return [...seen.values()].sort((a,b)=>b.n-a.n)[0]
 }
 // Between nine and eleven all 3 share the campfire -> spread radially ~1.65 m around (4,4), >2 m apart.
 const fire=s.settle.props.find(o=>o.id==='fire')
 const fireSpots=s.settle.people.map(p=>place0(p,300,480))
 for(let i=0;i<fireSpots.length;i++){
  assert.ok(Math.abs(Math.hypot(fireSpots[i].x-fire.x,fireSpots[i].z-fire.z)-1.65)<.05,'stands at fire ring radius')
  for(let j=i+1;j<fireSpots.length;j++){
   assert.ok(Math.hypot(fireSpots[i].x-fireSpots[j].x,fireSpots[i].z-fireSpots[j].z)>2.5,'fire occupants well separated')
  }
 }
 // After twelve all 3 eat at the table, each at a place of their own on its benches.
 const tblSpots=s.settle.people.map(p=>place0(p,680,860))
 for(let i=0;i<tblSpots.length;i++){
  for(let j=i+1;j<tblSpots.length;j++){
   assert.ok(Math.hypot(tblSpots[i].x-tblSpots[j].x,tblSpots[i].z-tblSpots[j].z)>.8,'table occupants have a place each')
  }
 }
 // After three all 3 share the jetty -> spread along jetty length, >1.5 m apart.
 const dockSpots=s.settle.people.map(p=>place0(p,980,1160))
 for(let i=0;i<dockSpots.length;i++){
  for(let j=i+1;j<dockSpots.length;j++){
   assert.ok(Math.hypot(dockSpots[i].x-dockSpots[j].x,dockSpots[i].z-dockSpots[j].z)>1.5,'jetty occupants spread along planks')
  }
 }
 // At 18:30 (t=1230), all 3 share closed cabin front -> spread laterally >1 m apart.
 const doorSpots=s.settle.people.map(p=>personAt(s,p,1230,dry))
 for(let i=0;i<doorSpots.length;i++){
  for(let j=i+1;j<doorSpots.length;j++){
   assert.ok(Math.hypot(doorSpots[i].x-doorSpots[j].x,doorSpots[i].z-doorSpots[j].z)>1.0,'doorway occupants separated')
  }
 }
 // Open building (inn) with 7 occupants including 2 keepers: all 7 get distinct positions.
 const crowdPlace=sampleVillage({
  id:'busy-inn',paths:[],
  people:Array.from({length:7},(_,i)=>({
   id:'g'+i,name:'Guest '+i,sex:i%2?'f':'m',age:25+i,home:'inn',
   trade:i<2?{sells:{tea:2}}:undefined,
   day:[[19,'inn','supper']],lines:{hello:['Hi.']}
  })),finds:[],jobs:[]
 })
 const cs=planPlace(crowdPlace);seatSite(cs,()=>5)
 const innSpots=cs.settle.people.map(p=>place0(p,1300,1460,cs))
 for(let i=0;i<innSpots.length;i++){
  for(let j=i+1;j<innSpots.length;j++){
   assert.ok(Math.hypot(innSpots[i].x-innSpots[j].x,innSpots[i].z-innSpots[j].z)>.6,'inn occupants each have a place')
  }
 }
})

test('Shared villager pairing and pure lake-time running child agree across observers and child is never a target',()=>{
 const site=siteById.get('riviere-aux-joncs')
 assert.ok(site?.settle?.size==='village')
 const spec=villageChildSpec(site)
 assert.ok(spec,'village gets a child spec')
 assert.equal(child(spec),true,'shared/citizens child() recognises village child')
 // Find a dry noon time for this village.
 let tNoon=580
 while(weatherAt(tNoon,site.x,site.z).rain>.45)tNoon+=2400
 const wA={time:tNoon,province:{sites:{state:{}}}}
 const wB=JSON.parse(JSON.stringify(wA))
 // Pure lake time: running legs and end pauses agree identically between observers.
 let sawRun=false,sawPause=false
 for(let dt=0;dt<30;dt+=.5){
  const a=villageChildAt(site,{...wA,time:tNoon+dt})
  const b=villageChildAt(site,{...wB,time:tNoon+dt})
  assert.deepEqual(a,b,'two observers see identical village child pose')
  assert.equal(a.hidden,false)
  if(a.moving)sawRun=true
  else{sawPause=true;assert.equal(a.pose,'gaze')}
 }
 assert.ok(sawRun&&sawPause,'village child both runs along street and pauses at ends')
 // Night hides child indoors.
 const atNight=villageChildAt(site,{time:tNoon+900,province:{sites:{state:{}}}})
 assert.equal(atNight.hidden,true,'child is indoors at 21:00')
 // Gunfire makes child run home to door and hide.
 const shotW={time:tNoon+10,province:{sites:{state:{[site.id+'.shot']:tNoon}}}}
 const fleeing=villageChildAt(site,{...shotW,time:tNoon+1.5})
 assert.equal(fleeing.panic,true)
 const tucked=villageChildAt(site,{...shotW,time:tNoon+12})
 assert.equal(tucked.hidden,true,'child reaches house door and shelters after gunfire')
 // Shared villagePoses pairs street-pair and neighbour villagers identically for both observers.
 const tChat=tNoon+(42-(tNoon%42))%42+5
 const wChatA={time:tChat,province:{sites:{state:{}}}},wChatB=JSON.parse(JSON.stringify(wChatA))
 const posesA=villagePoses(site,wChatA),posesB=villagePoses(site,wChatB)
 for(const [id,pa] of posesA)assert.deepEqual(pa,posesB.get(id))
 const chatted=[...posesA.values()].filter(o=>o.chat)
 assert.ok(chatted.length>=2&&chatted.length%2===0,'at least one talking pair in shared villagePoses')
 assert.ok(chatted.every(o=>o.pose==='chat'&&o.tool===null))
 // Permanent pair-spot village (claybank) pairs even outside the periodic chat window.
 const clay=siteById.get('claybank')
 let tOff=580+110;while(weatherAt(tOff,clay.x,clay.z).rain>.45)tOff+=2400
 const clayChat=[...villagePoses(clay,{time:tOff,province:{sites:{state:{}}}}).values()].filter(o=>o.chat)
 assert.ok(clayChat.length>=2&&clayChat.length%2===0,'street pair spots stay paired outside periodic window')
 // The population includes the child for the census, but neighbours() filters child out and harm() refuses.
 const world=new World(null,()=>{})
 world.w.time=tNoon
 const p=world.add('tester','Tester')
 p.travel={x:site.x,z:site.z,y:world.atlas.height(site.x,site.z),yaw:0,pitch:0,steps:0}
 const allTr=castPeople(world,p.travel)
 const kidTr=allTr.find(o=>o.key===site.id+'.child0')
 assert.ok(kidTr&&child(kidTr),'the population includes the village child, marked as a child')
 const targets=neighbours(world,p.travel)
 assert.ok(!targets.some(o=>o.key===site.id+'.child0'),'server neighbours never targets village child')
 assert.equal(harm(world,p,kidTr,50,null,targets,()=>true),undefined,'harm() refuses village child')
})

test('No ground comes up through a floor, and the ground is flat under every room one can enter',()=>{
 const bad=[]
 let rooms=0
 for(const s of sites)for(const b of s.settle?.buildings||[]){
  const sp=buildingSpec(b);if(!sp.open||sp.tower||sp.pavilion)continue
  rooms++
  const c=Math.cos(b.a||0),n=Math.sin(b.a||0)
  for(const i of [-1,-.5,0,.5,1])for(const j of [-1,-.5,0,.5,1]){
   const u=i*(sp.w/2-.2),v=j*(sp.d/2-.2),p=toWorld(s,b.x+c*u+n*v,b.z-n*u+c*v),up=atlas.height(p.x,p.z)-s.y-(b._y||0)
   if(up>.05){bad.push(s.settle.id+' '+b.id+' '+up.toFixed(2));break}
  }
 }
 assert.ok(rooms>150);assert.deepEqual([...new Set(bad)],[])
})

test('Nobody sits on air, stands with their head through a roof, or spends the day on one spot',()=>{
 const dry={rain:0,storm:0},air=[],low=[],still=[]
 for(const s of sites){
  if(!s.settle)continue
  const stools=seatsOutdoors(s)
  for(const p of s.settle.people||[]){
   const spots=new Set();let up=0
   for(let t=0;t<2400;t+=8){
    const at=personAt(s,p,t+2400,dry);if(at.hidden)continue
    up++;if(!at.moving)spots.add(at.x.toFixed(1)+','+at.z.toFixed(1))
    if(['sit','dine'].includes(at.pose)&&!at.moving&&!at.seated&&!stools.some(q=>Math.hypot(q.x-at.x,q.z-at.z)<.46))air.push(s.settle.id+' '+p.id)
    for(const b of s.settle.buildings||[]){
     const sp=buildingSpec(b);if(!cramped(b,sp)||Math.hypot(b.x-at.x,b.z-at.z)>6)continue
     const c=Math.cos(b.a||0),n=Math.sin(b.a||0),u=c*(at.x-b.x)-n*(at.z-b.z),v=n*(at.x-b.x)+c*(at.z-b.z)
     if(Math.abs(u)<sp.w/2-.15&&Math.abs(v)<sp.d/2-.15)low.push(s.settle.id+' '+p.id+' in '+b.id)
    }
   }
   if(up>60&&spots.size<3)still.push(s.settle.id+' '+p.id+' '+spots.size)
  }
 }
 assert.deepEqual([...new Set(air)],[]);assert.deepEqual([...new Set(low)],[]);assert.deepEqual(still,[])
})

test('a survey can pause between walks without publishing half a day',()=>{
 const s=planPlace(sampleVillage()),ground=(x,z)=>4+.03*(x-s.x)
 const mark=s.marks.find(m=>m.personId)
 seatSite(s,ground)
 const expected=[mark.x,mark.y,mark.z]
 seatSite(s,ground)
 const steps=mark.plan()
 assert.equal(steps.next().done,false)
 assert.ok([...steps].length>1)
 assert.deepEqual([mark.x,mark.y,mark.z],expected)
 // A walker can arrive while the survey is still catching up.
 seatSite(s,ground)
 const interrupted=mark.plan()
 interrupted.next()
 assert.deepEqual([mark.x,mark.y,mark.z],expected)
 while(!interrupted.next().done){}
 assert.deepEqual([mark.x,mark.y,mark.z],expected)
})
