import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {
 deckVesselClasses,vesselPerson,shipDeckPeople,marineDeckPeople,
 galleyDeckPeople,trafficDeckPeople,tenderDeckPeople,hazardDeckPeople,
 holdBoatPeople,deckCast,deckTargets,surrenderSeats
} from '../shared/deckPeople.js'
import {shipDeckId,overRailCheck,deckSurfaceY,isOverboard} from '../shared/deckFall.js'
import {form} from '../shared/hullDeck.js'
import {castsNear,castPeople} from '../shared/population.js'
import {sites} from '../shared/sites.js'
import {World} from './sailors.js'
const atlas=new World().atlas
import {harm} from '../server/citizens.js'
import {leaveLoot,tickLoot} from '../server/loot.js'
import {cameraRay,targetsAt} from '../server/shotPose.js'

const fit={paint:'human',crest:'sun',trim:'brass',rig:'lug',cloth:'linen',frame:'cedar',battery:'saker'}
const makeShip=(id,over={})=>({
 id,name:id<0?'Raider':'Own',hull:'brig',x:400,z:400,yaw:.4,speed:3.1,
 active:id>0,hp:100,crew:6,fit,order:'cruise',sail:.7,canvas:.7,
 ...over
})

test('source census: zero private deck-people creation in migrated deck modules',()=>{
 const migrated=['shipCompany.js','boarders.js','marines.js','boatwright.js','lakeHazards.js','galleyFolk.js','traffic.js']
 const forbidden=/\b(?:throng\s*\.\s*add|makePerson|stationHand)\s*\(/
 for(const file of migrated){
  const src=readFileSync(new URL('../src/'+file,import.meta.url),'utf8')
  assert.doesNotMatch(src,forbidden,file+' must not create private people')
 }
 const holdSrc=readFileSync(new URL('../src/holdFolk.js',import.meta.url),'utf8')
 assert.doesNotMatch(holdSrc,/\b(?:throng\s*\.\s*add|makePerson)\s*\(/,'holdFolk.js boats must not call throng.add or makePerson')
})

test('census over all 13 deck vessel classes: unified vesselPerson base with zero faults',()=>{
 const own=makeShip(1)
 const foe=makeShip(-7,{x:420,z:400})
 const moored=makeShip(2,{x:405,z:415,active:false,speed:0})
 const dread=makeShip(3,{hull:'dreadnought',x:410,z:430,crew:14,guns:12})
 const marineOwn=makeShip(4,{x:440,z:400,board:{enemy:-8,how:'marines',foot:false,clear:false,sent:4,men:4,foes:4,started:95,until:130,stance:1,round:1}})
 const marineFoe=makeShip(-8,{x:450,z:400,crew:4})
 const w={
  time:100,serial:1,
  fleet:{enemies:[foe,marineFoe],foundering:[]},
  province:{
   enemies:[],casualties:{},reactions:{},bodies:[],loot:[],galley:{},
   holds:[{id:11,x:400,z:400}],
   hearths:{11:{boat:{k:'raid',at:80,in:140,stay:40,v:3,n:3,p:[380,380,390,390,400,400,410,410]}}}
  }
 }
 const root={visible:true,matrixWorld:{elements:[1,0,0,0, 0,1,0,0, 0,0,1,0, 400,0,400,1]},updateMatrixWorld(){}}
 const g={
  w,clock:100,
  p:{id:1,ship:own},
  players:[{id:1,ship:own},{id:4,ship:marineOwn}],
  drawnHull:()=>root,
  hearths:w.province.hearths,
  deckHulls:new Map([
   ['tender:0',{root,index:0,x:400,z:400,yaw:0}],
   ['hazard:wagon:51',{root,m:{id:51,kind:'wagon',state:'safe',x0:400,z0:400,yaw:0}}],
   ['hazard:net:52',{root,m:{id:52,kind:'net',state:'idle',x0:400,z0:400,yaw:0,t0:90,seed:3,side:1,actAt:0}}],
   ['holdboat:11',{root,yaw:0}]
  ]),
  galleys:{list:[{s:{id:'theodora',n:1},at:{x:400,z:400,yaw:0,speed:3},d:20,near:root,far:null}]},
  traffic:{
   near:[
    {o:{id:901,k:'skiff',seed:5},s:{way:.5,speed:2,laid:false},x:400,z:400,yaw:0,d:20,lift:0,wave:-99,manned:true,rig:{root,proto:{crew:[{as:'sailor',x:0,y:.2,z:0,a:0,go:'row',stop:'sit',oars:'pair',pin:[.8,.3,0]}]}}},
    {o:{id:902,k:'packet',seed:7},s:{way:.5,speed:3,laid:false},x:402,z:400,yaw:0,d:22,lift:0,wave:-99,manned:true,rig:{root,proto:{crew:[{as:'sailor',x:0,y:.2,z:-1,a:0,go:'gaze',stop:'gaze'},{as:'sailor',x:0,y:.2,z:1,a:0,go:'gaze',stop:'gaze'},{as:'merchant',x:.4,y:.2,z:0,a:0,go:'sit',stop:'sit'}]}}}
   ],
   ferries:{past:()=>1,busy:()=>false,sitter:(_,seat)=>({as:'merchant',key:'ferry.'+seat,size:1})}
  }
 }
 const floatingSite=sites.find(s=>s.settle?.floating&&s.settle.people?.length)
 const floatCast=floatingSite&&castsNear(atlas,{x:floatingSite.x,z:floatingSite.z},200).find(c=>c.id===floatingSite.id)
 assert.ok(!floatingSite||floatCast,'floating site cast is in unified population')
 const floatPeople=!floatingSite?[]:castPeople({atlas,w:{...w,time:700},active:new Map()},{x:floatingSite.x,z:floatingSite.z},200)

 const byClass={
  'own-ship':shipDeckPeople(w,own,g.players,w.fleet.enemies),
  'enemy-ship':shipDeckPeople(w,foe,g.players,w.fleet.enemies),
  'moored-ship':shipDeckPeople(w,moored,g.players,w.fleet.enemies),
  'dreadnought':shipDeckPeople(w,dread,g.players,w.fleet.enemies),
  'marines':marineDeckPeople(w,marineOwn,marineFoe),
  'galley':galleyDeckPeople(w,g,{x:400,z:400},150),
  'traffic':trafficDeckPeople(w,g).filter(p=>p.key.startsWith('t901.')),
  'ferry':trafficDeckPeople(w,g).filter(p=>p.key.startsWith('ferry.')),
  'tender':tenderDeckPeople(w,g),
  'hazard-wagon':hazardDeckPeople(w,g).filter(p=>p.role==='driver'),
  'hazard-net':hazardDeckPeople(w,g).filter(p=>p.role==='fisher'),
  'hold-raid-boat':holdBoatPeople(w,g,{x:400,z:400},150),
  'floating-site':floatPeople
 }
 assert.deepEqual(Object.keys(byClass).sort(),[...deckVesselClasses].sort())
 const faults=[]
 for(const [cls,people] of Object.entries(byClass)){
  if(!people.length&&(cls!=='floating-site'||floatingSite))faults.push(cls+': empty roster')
  for(const p of people){
   const pos=p.at||p
   if(!p.key)faults.push(cls+': missing key')
   if(!p.as)faults.push(cls+': missing as')
   if(!Number.isFinite(pos.x)||!Number.isFinite(pos.z))faults.push(cls+': bad pose '+JSON.stringify(pos))
   if(cls==='floating-site'&&!p.deck?.id?.startsWith('site:'))faults.push(cls+': missing site deck')
   if(cls!=='floating-site'&&!p.deckHull)faults.push(cls+': missing deckHull')
  }
 }
 assert.deepEqual(faults,[])

 // deckCast returns empty on server (!g) and full roster on client (with g)
 assert.equal(deckCast.roster(w,atlas,{x:400,z:400},150,[],'high',null).length,0)
 const clientRoster=deckCast.roster(w,atlas,{x:400,z:400},150,g.players,'high',g)
 assert.ok(clientRoster.length>=25,'client deckCast aggregates all nearby vessels')
 assert.ok(clientRoster.some(p=>p.key.startsWith('raidboat.')),'hold raid boats use raidboat prefix')
 assert.ok(vesselPerson({key:'x'}).mobile&&!vesselPerson({key:'x'}).walk,'vesselPerson defaults mobile=true walk=false')
})

test('enemy ship combat: harm kills sailor, decrements crew, provokes ship, leaves deck body without town crime',()=>{
 const own=makeShip(1,{x:400,z:400})
 const foe=makeShip(-9,{x:418,z:400,crew:5,hp:100,quiet:true})
 const w={
  time:200,serial:1,
  fleet:{enemies:[foe],foundering:[]},
  province:{enemies:[],casualties:{},reactions:{},bodies:[],loot:[],holds:[]}
 }
 const p={id:1,name:'Cap',ship:own,tales:[],tool:'pistol',travel:{x:400,y:2,z:400,yaw:0}}
 const world={w,active:new Map([[1,p]]),emit(){},msg(){},atlas}
 const targets=deckTargets(world,[[1,own]],{x:400,z:400},180)
 const enemySailor=targets.find(t=>t.foe&&t.ship===foe&&t.seat>=0)
 assert.ok(enemySailor,'enemy sailor is targetable on server')
 assert.equal(enemySailor.deck.id,shipDeckId(foe))

 harm(world,p,enemySailor,120,null,[],null,{gun:'pistol',at:{x:enemySailor.x,y:enemySailor.y+1.25,z:enemySailor.z}})
 assert.equal(w.province.casualties[enemySailor.key].hp,0,'enemy sailor killed')
 assert.equal(foe.crew,4,'killing enemy sailor reduces enemy crew')
 assert.equal(foe.quiet,false,'shooting enemy sailor wakes quiet enemy ship')
 assert.ok(p.tales?.length>0,'shooting enemy sailor logs quarrel with enemy ship')
 assert.equal(w.province.bodies.length,1,'body laid down on enemy deck')
 assert.equal(w.province.bodies[0].kind,'raider')
 assert.equal(w.province.bodies[0].deck.id,'e:-9')
 assert.equal(p.justice,undefined,'shooting an enemy sailor is never a town crime')
})

test('broadside duck, boarding seat handoff, far-rail surrender and sinking overboard jump',()=>{
 const own=makeShip(1,{x:400,z:400})
 const foe=makeShip(-10,{x:420,z:400,crew:6,hitAt:300,hitZ:0})
 const w={time:300.5,fleet:{enemies:[foe],foundering:[]},province:{enemies:[],casualties:{},reactions:{}}}
 const afterBroadside=shipDeckPeople(w,foe,[{id:1,ship:own}],[foe])
 assert.ok(afterBroadside.some(p=>p.at.clip==='crouch'),'sailors near broadside breach duck')

 // Active boarding fighters claim their seats so shipDeckPeople does not duplicate them
 w.province.enemies=[{id:77,hp:50,seat:0,deck:{id:'e:-10',hull:'brig',x:0,y:2,z:0}},{id:78,hp:50,seat:1,deck:{id:'e:-10',hull:'brig',x:1,y:2,z:1}}]
 const handedOff=shipDeckPeople(w,foe,[{id:1,ship:own}],[foe])
 assert.equal(handedOff.some(p=>p.seat===0||p.seat===1),false,'claimed boarding seats are handed off')
 assert.equal(handedOff.some(p=>p.id==='helm'),false,'enemy helmsman yields when boarders are active')

 // Cleared prize: surviving crew surrender at far rail
 w.province.enemies=[]
 own.board={enemy:-10,foot:true,clear:true}
 const yielded=shipDeckPeople(w,foe,[{id:1,ship:own}],[foe])
 assert.ok(yielded.length>0&&yielded.every(p=>p.at.clip==='surrender'),'cleared prize shows surrendering crew')
 assert.equal(yielded.length,surrenderSeats('brig',-1).length)

 // Sinking ship: crew jump overboard into the water instead of vanishing
 own.board=null
 foe.hp=0;foe.lost=300
 w.time=300.8
 const jumpers=shipDeckPeople(w,foe,[{id:1,ship:own}],[foe])
 assert.ok(jumpers.length>0&&jumpers.every(p=>p.deckHull.overboard),'sinking crew leap overboard')
 w.time=302.5
 const swimmers=shipDeckPeople(w,foe,[{id:1,ship:own}],[foe])
 assert.ok(swimmers.length>0&&swimmers.every(p=>p.at.clip==='swim'),'jumped crew swim in the water')
})

test('over-rail falls clear the bulwark and detach into floating water bodies',()=>{
 const foe=makeShip(-11,{hull:'brig',x:500,z:500,yaw:0,speed:3.1})
 const f=form('brig'),hw=f.width(0),sy=f.sheer(0)
 const railDeck={id:'e:-11',hull:'brig',x:hw-.65,y:sy+.05,z:0}
 const inboardDeck={id:'e:-11',hull:'brig',x:0,y:sy+.05,z:0}
 const out=overRailCheck(railDeck,{x:1,z:0,ball:1},0)
 assert.ok(out&&out.nx===1&&out.lift>=1.25&&out.push>=2.6,'rail-side outboard shot triggers overRail')
 assert.equal(overRailCheck(inboardDeck,{x:1,z:0,ball:1},0),null,'inboard shot stays on deck')
 assert.ok(deckSurfaceY(railDeck,railDeck,0,0)>-1,'deck planking supports inboard body')
 assert.ok(isOverboard(railDeck,railDeck,1.8,0),'point outside rail is overboard')
 assert.ok(deckSurfaceY(railDeck,railDeck,1.8,0)<-1.5,'overboard surface drops to water level')

 const w={time:500,serial:1,fleet:{enemies:[foe],foundering:[]},province:{bodies:[],loot:[],galley:{}}}
 const world={w,active:new Map(),atlas}
 const body=leaveLoot(world,{id:'crew.-11.0',kind:'raider',as:'raider',x:500+railDeck.x,y:railDeck.y,z:500,deck:railDeck,wound:{x:1,z:0,ball:1}},null)
 assert.ok(body.overRail,'leaveLoot tags rail-side death with overRail')
 assert.ok(body.deck,'initially attached to deck during arc')
 w.time=501.0
 tickLoot(world)
 assert.equal(body.deck,undefined,'detached from deck after hitting water')
 assert.equal(body.wet,true,'floating in water')
})

test('6-knot moving-deck shot tolerance accepts aimed shots under 60 ms latency',()=>{
 // At 6 knots (~3.1 m/s), 60 ms latency shifts world position by ~0.19 m (0.38 m RTT)
 const shooter={x:600,y:2.0,z:600,yaw:0,pitch:0,deck:{id:'p:1',hull:'brig',x:0,y:2,z:0}}
 const pose=['crew.-1.0',0,600,2.0,586,...Array(45).fill(0)]
 const ray=cameraRay(shooter,{eye:{x:600,y:3.6,z:599.2},yaw:0,pitch:0,time:99.94,smooth:1,poses:[pose]},100)
 assert.ok(ray,'cameraRay accepts moving-deck client origin at 6 knots / 60 ms')
 const game={w:{time:100},combat:{frames:[]},world:{watch:{contacts:new Map()}}}
 const target={id:'crew.-1.0',x:600,y:2.0,z:587.4,deck:{id:'e:-1',hull:'brig',x:0,y:2,z:0}}
 const hit=targetsAt(game,[target],ray)
 assert.equal(hit.length,1)
 assert.ok(hit[0].bones,'targetsAt matches moving enemy deck sailor pose under 6 knots / 60 ms')
})

test('Galley sweep seats use the watch roster and keep the gangway clear',()=>{
 const w=new World().w,s=makeShip(21,{hull:'barge',crew:28,sail:3,anchor:false})
 const rowers=far=>shipDeckPeople(w,s,[],[],{far}).filter(p=>p.at.clip==='row')
 const near=rowers(15)
 assert.equal(near.length,18)
 assert.equal(new Set(near.map(p=>p.key)).size,18)
 assert.ok(near.every(p=>Math.abs(p.at.lx)>2.1&&p.at.ly<1))
 assert.equal(rowers(500).length,0)
 s.crew=12
 assert.equal(rowers(12).length,3)
})
