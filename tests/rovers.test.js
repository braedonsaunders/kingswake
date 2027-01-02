import {ports} from '../shared/harbors.js'
import {postDecks} from '../shared/seaDecks.js'
import {floatingPoint} from '../shared/floatingDeck.js'
import {skiffAction,skiffs} from '../server/skiffs.js'
import {byRoad} from '../shared/marches.js'
import {campPoint} from '../shared/combat.js'
import {stoppedByChain} from '../shared/sluice.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {tickNavy,defeat,initNavy,joinNavy,goingDown,contact} from '../server/navy.js'
import {galleyAt,shipOf} from '../shared/galleys.js'
import {tickPatrols,pirateShot} from '../server/patrols.js'
import {musterRovers,callOut,exposed,spared,giveUp,landed,provoke} from '../server/rovers.js'
import {rovers,seaPosts,roverById} from '../shared/rovers.js'
import {hulls,offset,range,bearing,supply,specs,boardable,vessel} from '../shared/navy.js'
import {reserveAt} from '../shared/reserves.js'

function meet(id,hull='brig',friend=false,victories=0,stars=0){
 const g=new World(),p=g.add('test','Test'),s=p.ship,r=roverById.get(id),f=g.w.fleet
 g.w.time=640;p.shipless=false;p.travel=null;p.atYard=false
 Object.assign(s,{hull,victories,active:true,anchor:true,x:r.x+240,z:r.z,grace:1e9,ambush:1e9})
 s.crew=specs(s).hands;supply(s);g.helms.get(p.id).calm=0
 const run=n=>{for(let i=0;i<n;i++){g.w.time+=.1;tickNavy(g)}}
 if(friend){
  const other=g.add('mate','Mate')
  other.travel=null;other.shipless=false
  Object.assign(other.ship,{active:true,anchor:true,x:s.x+150,z:s.z+50,grace:1e9,ambush:1e9})
 }
 if(stars)p.justice={level:stars}
 tickPatrols(g,[s])
 const fleet=f.enemies.filter(e=>e.hunt===id)
 return {g,p,s,r,f,run,fleet,e:fleet[0]}
}
test('Both wings have room to turn on every leg, clear of shore and protected land',()=>{
 const {atlas}=new World()
 for(const p of seaPosts)assert.ok(atlas.height(p.x,p.z)<-3&&!reserveAt(p.x,p.z))
 for(const r of rovers){
  assert.ok(seaPosts.some(p=>p.id===r.home))
  const [places,id,reach]=r.waters?[ports,r.waters,4000]:[seaPosts,r.home,500]
  assert.ok(places.some(p=>p.id===id&&range(r,p)<reach),r.name)
  for(const [i,a] of r.stops.entries())for(const b of r.circuit?[r.stops[(i+1)%r.stops.length]]:r.stops)if(a!==b){
   const from={...a,yaw:bearing(a,b)}
   const margin=r.role==='dread'?250:150
   for(let j=-margin;j<=margin;j+=50)for(let i=0;i<=range(a,b);i+=24){
    const q=offset(from,j,-i)
    assert.ok(atlas.height(q.x,q.z)<-4&&!reserveAt(q.x,q.z),r.name)
   }
  }
 }
})
test('the Pinion-Roost reaches the southern shore and returns to guard the fort without cutting the shoal',()=>{
 const world=new World(),{w,atlas}=world,fort=seaPosts.find(o=>o.id==='keep')
 w.time=600
 w.fleet.hunts={}
 let south=false,home=false
 for(let i=0;i<3600&&!home;i++){
  w.time+=2
  musterRovers(world,[],false,w.time-2)
  const q=w.fleet.hunts.bellows.course
  if(q.z>10600&&Math.abs(q.x-24855)<900)south=true
  if(south&&range(q,fort)<500)home=true
  for(const x of [0,-72,72]){
   const p=offset(q,x,x?58:0)
   assert.ok(atlas.height(p.x,p.z)<-4&&!reserveAt(p.x,p.z),JSON.stringify(p))
  }
 }
 assert.ok(south&&home)
})

test('A passing crew gets time to turn back. A green crew beside it is safe from the same guns',()=>{
 const {g,s,e,f,run,fleet}=meet('tongs')
 assert.equal(fleet.length,3)
 const p=g.add('green','Green'),o=p.ship
 p.travel=null;p.shipless=false
 Object.assign(o,{...offset(s,0,-40),active:true,anchor:true,ambush:1e9})
 g.helms.get(p.id).calm=0
 run(76)
 assert.ok(!exposed(g,e.hunt,s)&&!e.free)
 run(20)
 assert.ok(exposed(g,e.hunt,s)&&e.free)
 assert.ok(!exposed(g,e.hunt,o))
 f.shots.push({x:o.x,z:o.z+2,y:1,age:0,yaw:0,id:e.id,raid:e.hunt,kind:'round',v:100,life:.4,arc:0,dmg:90})
 run(1)
 assert.equal(o.hp,o.rating)
})
test('A captain still landing hits runs out of patience at a steady range and calls off both wings',()=>{
 const {g,s,e,run,fleet}=meet('tongs')
 provoke(g,e,s)
 run(100)
 assert.ok(exposed(g,e.hunt,s))
 const steer=()=>{}
 // Even several hits cannot buy another five minutes at the same range.
 for(let i=0;i<10;i++){
  assert.equal(giveUp(g,e,s,240,steer),false)
  landed(e,s,g.w.time)
  g.w.time+=30
 }
 assert.ok(giveUp(g,e,s,240,steer))
 assert.ok(e.quiet&&!e.aimAt&&!exposed(g,e.hunt,s))
 const saved=structuredClone(s)
 g.w.time+=719
 for(const q of fleet)assert.ok(spared(g,q,saved))
 provoke(g,fleet[1],s)
 assert.ok(!spared(g,e,s))
 g.w.time++
 assert.ok(!spared(g,e,saved))
})

test('Smoke breaks the cutter’s hooks and sends her home',()=>{
 const {g,p,s,e,run}=meet('needle')
 p.gold=100
 run(94)
 const beside=()=>Object.assign(s,offset(e,0,-19),{yaw:e.yaw})
 beside();run(1)
 assert.equal(e.hookAt,g.w.time+4)
 s.shroud=10;run(3)
 assert.ok(!e.hookAt)
 run(110)
 assert.ok(e.run&&e.quiet&&!e.hookAt)
 assert.equal(p.gold,100)
})
test('The cutter cannot rob a swimmer and an armed crew can get its purse back',()=>{
 const {g,p,s,e,run}=meet('needle')
 const beside=()=>Object.assign(s,offset(e,0,-19),{yaw:e.yaw})
 p.gold=100;run(94)
 p.travel={x:s.x,z:s.z,swim:true}
 run(38)
 assert.equal(p.gold,100)
 p.travel=null
 for(let i=0;i<43&&!e.haul;i++){beside();run(1)}
 assert.equal(p.gold,92)
 defeat(g,e,s,true)
 assert.ok(p.gold>=100+roverById.get('needle').bounty)
 assert.equal(g.w.fleet.hunts.needle.lost[0],true)
})

test('A captain in harbour or ashore is never fair game, even with a veteran crew',()=>{
 const {g,p,s,e,run}=meet('needle')
 const port={...g.atlas.ports[0],x:s.x,z:s.z}
 g.atlas.ports.push(port)
 try{
  run(120)
  assert.ok(!exposed(g,e.hunt,s)&&!e.free)
 }finally{g.atlas.ports.pop()}
 p.travel={x:s.x,z:s.z}
 run(120)
 assert.ok(!exposed(g,e.hunt,s)&&!e.free)
})
function visit(g,p,key){g.action(p,{type:'expedition',op:'visit',key})}
function walk(g,p,u,v){
 const deck=postDecks.get(p.travel.floatPost)
 g.w.time+=2
 g.action(p,{type:'expedition',op:'move',x:deck.x+u,z:deck.z+v,yaw:0,pitch:0})
}
test('The keeper feeds an anchored crew once and cannot be paid from open water',()=>{
 const {g,p,s}=meet('needle'),tap=seaPosts.find(q=>q.id==='tap')
 p.gold=12;p.hp=45
 const dine=()=>g.action(p,{type:'navy',op:'post',id:'tap'})
 dine()
 assert.equal(p.gold,12)
 Object.assign(s,{x:tap.x+16,z:tap.z,anchor:false})
 dine()
 assert.equal(p.gold,12)
 s.anchor=true;dine()
 assert.equal(p.travel.floatPost,'tap')
 visit(g,p,'tap')
 assert.equal(p.gold,12)
 walk(g,p,0,-6)
 assert.ok(p.travel.x>tap.x+8)
 walk(g,p,0,0);walk(g,p,0,-6)
 visit(g,p,'tap');visit(g,p,'tap')
 assert.equal(p.gold,9)
 assert.equal(p.hp,80)
 assert.ok(s.roundAt>g.w.time)
 walk(g,p,0,7.5);visit(g,p,'tip')
 assert.ok(p.hunts.press)
 visit(g,p,'leave')
 assert.ok(p.travel)
 walk(g,p,0,0);walk(g,p,8,0);visit(g,p,'leave')
 assert.ok(!p.travel&&s.active&&s.anchor)
})

test('A long stroke cannot skip the chain. Boats inside can leave, and the cut chain lets both ways through',()=>{
 const g=new World(),p=g.add('row','Rower'),camp=byRoad.get('den-mouth')
 const at=v=>campPoint(camp,30,v),out=at(15),inside=at(3)
 const b=skiffs(g).boat={...out,yaw:camp.facing}
 p.travel={...out,row:'boat',seat:0}
 const row=q=>{
  p.walkAt=g.w.time-10
  skiffAction(g,p,{op:'move',...q,yaw:b.yaw,look:0,pitch:0})
 }
 row(inside)
 assert.equal(range(b,out),0)
 assert.equal(p.travel.row,'boat')
 assert.equal(p.hp,100)
 Object.assign(b,inside);row(out)
 assert.ok(range(b,out)<.001)
 assert.ok(stoppedByChain(g.w.province,b,inside,{L:14,B:4}))
 g.w.province.encounters[camp.id]={cut:true}
 row(inside)
 assert.ok(range(b,inside)<.001)
 row(out)
 assert.ok(range(b,out)<.001)
})

test('The mortar reaches beyond a basilisk. Changing course after the flash avoids the pitch',()=>{
 const {run,s,e,f}=meet('bellows','frigate')
 Object.assign(s,offset(e,0,-530))
 run(95)
 const ball=f.shots.find(b=>b.id===e.id)
 assert.ok(ball?.kind==='pot'&&ball.life>4)
 s.x+=100
 run(70)
 assert.equal(s.hp,s.rating)
 Object.assign(s,offset(e,0,-80))
 e.ready.deck=0
 run(1)
 assert.ok(!f.shots.some(b=>b.id===e.id))
})
test('The steam ram commits, the fire raft leaves a fuse, and thin ranks break a boarding attack',()=>{
 for(const id of ['ox','match','press']){
  const {run,s,e,f,g}=meet(id)
  run(94)
  Object.assign(s,offset(e,0,id==='ox'?-90:-26))
  run(1)
  if(id==='ox'){
   assert.ok(e.rush>g.w.time)
   const line=e.line
   s.x+=95;run(5)
   assert.equal(e.line,line)
  }else if(id==='match'){
   assert.ok(e.run&&f.shots.some(b=>b.id===e.id&&b.radius===33))
   s.x+=75;run(34)
   assert.equal(s.fire,0)
  }else{
   assert.ok(e.hookAt>g.w.time)
   e.crew=15;run(1)
   assert.equal(e.hookAt,0)
  }
 }
})
test('Even a full charge from the Ox leaves a sound Tern afloat',()=>{
 const {g,s,e,run}=meet('ox','swift',false,12)
 provoke(g,e,s)
 run(95)
 assert.ok(exposed(g,'ox',s))
 Object.assign(s,{yaw:Math.PI/2,anchor:false,speed:0})
 Object.assign(e,{x:s.x,z:s.z+specs(e).L*.45,yaw:0,speed:24,rush:g.w.time+3})
 contact(g,s,e)
 assert.equal(s.hp,s.rating-Math.round(s.rating*.85))
})
test('The three-decker keeps her lower batteries for the second attack',()=>{
 assert.equal(meet('assize','frigate').fleet.length,0)
 assert.equal(meet('assize','frigate',true,12,5).fleet.length,0)
 const {run,s,e,f,g,fleet}=meet('assize','frigate',true,0,6)
 assert.equal(fleet.length,3)
 assert.ok(e.rating>1620)
 run(20)
 callOut(g,s,e.id,e)
 run(74)
 Object.assign(s,offset(e,155,0))
 const gunsReady=()=>{e.lowerAt=g.w.time;e.lowerSide='right';e.mark={x:s.x,z:s.z}}
 gunsReady();run(1)
 assert.ok(!f.shots.some(b=>b.id===e.id&&b.i>=12))
 e.hp=e.rating*.5;run(1)
 assert.ok(e.second&&e.repair>0)
 const pots=f.events.filter(x=>x.kind==='smoke'&&x.id===e.id)
 assert.equal(pots.length,2)
 assert.ok(range(...pots)>30&&pots.every(q=>range(q,s)<range(e,s)))
 run(75)
 assert.ok(e.hp>e.rating*.5&&!e.repair)
 Object.assign(s,offset(e,155,0))
 e.lowerReady=0;gunsReady();run(1)
 const guns=f.shots.filter(b=>b.id===e.id)
 assert.ok(guns.some(b=>b.i===12&&Math.abs(b.y-4.56)<.001))
 assert.ok(guns.some(b=>b.i===35&&Math.abs(b.y-2.92)<.001&&b.age<-1))
 defeat(g,e,s)
 assert.equal(s.figurehead,'eagle')
 assert.equal(s.pennants.length,1)
})
test('Allied ships pass safely. A beaten captain remembers who took the flag',()=>{
 const {p,g,s,e,run,f}=meet('needle')
 g.factionStanding=()=>({ally:true})
 run(102)
 assert.ok(!exposed(g,e.hunt,s))
 let news
 g.factionEvent=(o,id,op)=>news=[o.id,id,op]
 defeat(g,e,s,true)
 g.action(p,{type:'navy',op:'prize',choice:'fleet',serial:s.prizeChoice.serial})
 assert.deepEqual(news,[p.id,'gull','win'])
 assert.equal(f.hunts.needle.grudge,p.id)
 assert.ok(p.ships.some(o=>o.hull==='heron'))
})

test('A captured cutter follows the tow, then stays at anchor when released',()=>{
 const {g,p,s,e,run}=meet('needle')
 s.yaw=0
 Object.assign(e,offset(s,0,30),{yaw:s.yaw})
 defeat(g,e,s,true)
 g.action(p,{type:'navy',op:'prize',choice:'fleet',serial:s.prizeChoice.serial})
 const o=p.ships.find(q=>q.hull==='heron')
 assert.equal(s.hawser,o.uid)
 assert.ok(o.waiting&&!o.active)
 const start=o.z
 s.z-=30;run(10)
 assert.ok(o.z<start&&range(s,o)<53)
 g.action(p,{type:'navy',op:'releasePrize'})
 const at=o.z
 assert.equal(s.hawser,undefined)
 s.z-=30;run(4)
 assert.equal(o.z,at)
})
test('Pirate fire can distress a galley but cannot harm a passenger crossing the line of fire',()=>{
 const {g,p}=meet('needle')
 const id='augusta',at=galleyAt(g.atlas,shipOf.get(id),g.w.time)
 const b={x:at.x,z:at.z,alt:1,prey:'s'+id,dmg:14}
 p.travel={...at,deck:{id}}
 assert.ok(pirateShot(g,b))
 assert.ok(!g.w.province.damageAtSea?.[b.prey]?.damage)
 p.travel=null
 assert.ok(pirateShot(g,b))
 assert.equal(g.w.province.damageAtSea[b.prey].damage,14)
 assert.ok(!p.justice?.level)
})
test('A battery stays closed until its ship falls. A disbanded guard cannot lock it forever',()=>{
 const {p,g,s,f}=meet('bellows','frigate')
 const post=seaPosts.find(o=>o.id==='keep')
 Object.assign(s,{x:post.x+32,z:post.z})
 g.action(p,{type:'navy',op:'post',id:'keep'})
 walk(g,p,14,0);walk(g,p,14,-4)
 const take=()=>visit(g,p,'keep')
 take()
 assert.ok(!f.posts?.keep&&p.hunts.bellows)
 g.w.factions={chain:{gone:true}}
 take()
 assert.ok(f.posts.keep>g.w.time&&s.owned.includes('basilisk'))
})
test('A damaged captain repairs at home, keeps a grudge and brings a second boat after defeat',()=>{
 const {r,g,p,s,e,f,run}=meet('needle')
 Object.assign(e,{hp:e.rating*.5,last:p.id})
 run(2)
 assert.ok(e.dock>g.w.time&&e.quiet)
 e.dock=g.w.time;run(1)
 assert.equal(e.hp,e.rating)
 defeat(g,e,s)
 s.x=r.x+3500;run(15)
 f.hunts.needle.due=g.w.time
 run(15)
 s.x=r.x+1900;run(15)
 assert.equal(f.enemies.filter(o=>o.hunt===r.id).length,2)
 assert.equal(f.hunts.needle.grudge,p.id)
})

test('Both sides of every landing can be walked and the lake carries an idle visitor',()=>{
 for(const [id,deck] of postDecks)for(const bank of [-1,1]){
  const {g,p,s,run}=meet('needle')
  Object.assign(s,{x:deck.x+bank*24,z:deck.z})
  g.w.fleet.enemies=[]
  g.action(p,{type:'navy',op:'post',id})
  assert.equal(p.travel?.floatPost,id)
  const u=bank*(deck.edge-.6)
  walk(g,p,u,0);run(5)
  assert.equal(p.travel.x,deck.x+u)
  assert.ok(Math.abs(p.travel.y-floatingPoint(deck,u,0,g.w.time).y)<.0001)
  walk(g,p,bank*(deck.berth-.4),0);visit(g,p,'leave')
  assert.equal(p.travel,null)
 }
})
test('The key ring is aft and the prisoners cannot be freed from the plank',()=>{
 const {g,p,s,f}=meet('needle'),deck=postDecks.get('gaol')
 g.w.factions={chain:{gone:true}}
 Object.assign(s,{x:deck.x+22,z:deck.z})
 g.action(p,{type:'navy',op:'post',id:'gaol'})
 walk(g,p,4.5,0);visit(g,p,'gaol')
 assert.ok(!f.posts?.gaol)
 walk(g,p,4.5,12.5);walk(g,p,0,12.5);visit(g,p,'keys')
 assert.ok(p.travel.keys)
 walk(g,p,4.5,12.5);walk(g,p,4.5,0);visit(g,p,'gaol')
 assert.ok(f.posts.gaol>g.w.time)
})

test('Trade from the aisle on either side of the Rag Fair, with one purchase per call',()=>{
 for(const bank of [-1,1])for(const grape of [true,false]){
  const {g,p,s,f}=meet('needle'),deck=postDecks.get('float')
  Object.assign(s,{x:deck.x+bank*24,z:deck.z})
  f.enemies=[]
  const key=grape?'grape':'float',kind=grape?'grape':'chain',price=grape?'ore':'cloth'
  p.goods[price]=2;s.mag[kind]=0
  g.action(p,{type:'navy',op:'post',id:'float'})
  visit(g,p,key)
  assert.equal(s.mag[kind],0)
  walk(g,p,0,0);walk(g,p,0,grape?4:-4)
  visit(g,p,grape?'float':'grape')
  assert.equal(s.mag[kind],0)
  visit(g,p,key);visit(g,p,key)
  assert.equal(s.mag[kind],4)
  assert.equal(p.goods[price],1)
 }
})
test('A landing belongs to one ship on each side. Crewmates return together and a third ship waits',()=>{
 const {g,p,s,f}=meet('needle'),deck=postDecks.get('tap')
 f.enemies=[]
 const mate=g.add('mate','Mate'),other=g.add('other','Other')
 Object.assign(mate,{own:mate.ship,ship:s,mate:p.id,travel:null})
 Object.assign(s,{x:deck.x+22,z:deck.z})
 other.travel=null;other.shipless=false
 Object.assign(other.ship,{x:deck.x+32,z:deck.z,active:true,anchor:true})
 const board=o=>g.action(o,{type:'navy',op:'post',id:'tap'})
 board(p)
 assert.equal(mate.travel.floatPost,'tap')
 board(other)
 assert.equal(other.travel,null)
 other.ship.x=deck.x-24;board(other)
 assert.equal(other.travel.bank,-1)
 walk(g,mate,0,0)
 visit(g,p,'leave')
 assert.equal(mate.travel,null)
 assert.equal(p.travel,null)
 assert.equal(other.travel.floatPost,'tap')
})

test('Every roaming captain leaves a first Tern alone, even in company',()=>{
 for(const {id} of rovers){
  const {g,s,e,run,p}=meet(id,'swift',id==='assize',0,id==='assize'?6:0)
  p.gold=60
  assert.equal(s.victories,0)
  run(148)
  assert.ok(!exposed(g,id,s)&&!e.hookAt&&!e.rush,id)
  assert.equal(s.hp,s.rating,id)
  assert.equal(p.gold,60,id)
 }
})
test('Sailing out a whole smoke screen loses the ram. Firing gives the boat away',()=>{
 const {g,s,e,p,run}=meet('ox','brig')
 run(96)
 assert.ok(exposed(g,e.hunt,s))
 g.action(p,{type:'navy',op:'stern'})
 for(let i=0;i<107;i++){
  Object.assign(s,offset(e,170,0))
  run(1)
 }
 assert.ok(!exposed(g,e.hunt,s)&&e.quiet)
 g.action(p,{type:'navy',op:'fire',bank:'deck',target:{x:e.x,z:e.z}})
 assert.ok(s.ready.deck>g.w.time)
 run(95)
 assert.ok(exposed(g,e.hunt,s)&&!e.quiet)
})
test('The ram turns shot on her bow but a broadside through the flank bites',()=>{
 const fire=side=>{
  const {s,e,f,run}=meet('ox')
  Object.assign(s,offset(e,side?95:0,side?0:-95))
  const hp=e.hp
  f.shots.push({id:s.id,bank:'deck',kind:'round',x:e.x,y:1,z:e.z,yaw:0,age:0,life:.3,arc:0,v:9,dmg:100})
  run(1)
  return hp-e.hp
 }
 assert.equal(fire(false),16)
 assert.equal(fire(true),100)
})

test('A passing veteran has to accept the Assize by aiming and firing after the warning',()=>{
 const {g,p,s,e,run,fleet}=meet('assize','frigate',false,12,6)
 s.pursuit={id:0,start:100,last:220,next:1300}
 assert.equal(fleet.length,3)
 // Pincer starts 201 m away. Keep the companies at peace so that
 // the test measures only the passing frigate's shot.
 g.companyStanding=()=>({grudge:2,truce:g.w.time+60})
 let warned=false
 g.msg=t=>{if(t.includes('Sail past'))warned=true}
 run(118)
 assert.ok(warned&&e.quiet&&!exposed(g,e.hunt,s))
 assert.equal(s.hp,s.rating)
 const fire=challenge=>g.action(p,{type:'navy',op:'fire',bank:'deck',target:{x:e.x,z:e.z},challenge})
 Object.assign(s,offset(e,0,-130))
 fire();run(20)
 assert.ok(e.quiet&&!exposed(g,e.hunt,s))
 assert.equal(e.hp,e.rating)
 fire(e.id);run(3)
 assert.ok(!e.quiet&&exposed(g,e.hunt,s))
})

test('Only the roaming captains carry reinforcement. The old damage fraction survives a reload',()=>{
 for(const id of [-15,4]){
  const s=vessel(id,{x:0,z:0},'brig')
  s.rating=900
  if(id>0)s.raidFit='cutter'
  assert.equal(specs(s).hp,305)
  s.hp=115
  assert.ok(boardable(s))
  s.hp=117
  assert.ok(!boardable(s))
 }
 const {g,e,p,s}=meet('needle')
 const max=specs(e).hp
 e.rating=165;e.hp=55
 initNavy(g,g.atlas)
 assert.equal(e.hp,Math.round(max/3))
 assert.equal(e.rating,max)
 initNavy(g,g.atlas)
 assert.equal(e.hp,Math.round(max/3))
 joinNavy(g,p)
 defeat(g,e,s,true)
 assert.equal(s.prizeChoice.hull,'heron')
 g.action(p,{type:'navy',op:'prize',choice:'fleet',serial:s.prizeChoice.serial})
 const prize=p.ships.find(o=>o.hull==='heron')
 assert.equal(specs(prize).hp,hulls.heron.hp)
 assert.ok(prize.hp<=hulls.heron.hp)
})

test('The second captain keeps a share and a flag after sinking and signing on',()=>{
 for(const rejoin of [false,true]){
  const {g,p,s,e,run,f}=meet('assize','frigate',true,12,6)
  const q=[...g.active.values()].find(o=>o!==p),own=q.ship
  Object.assign(own,{hull:'frigate',victories:12})
  supply(own);g.helms.get(q.id).calm=0
  run(95)
  Object.assign(own,offset(e,0,-116))
  const shot={bank:'deck',target:{x:e.x,z:e.z},challenge:e.id}
  g.action(q,{type:'navy',op:'fire',...shot})
  run(18)
  assert.ok(e.hp<e.rating)
  own.hp=0;run(Math.ceil(goingDown*10)+116)
  assert.ok(!own.active)
  if(rejoin){
   g.action(q,{type:'mate',op:'join',id:p.id})
   assert.equal(q.ship,s)
  }
  const before=[p.gold,q.gold]
  defeat(g,e,s)
  assert.deepEqual([p.gold-before[0],q.gold-before[1]],[213,213])
  assert.equal(own.figurehead,'eagle')
  assert.deepEqual(own.pennants,s.pennants)
  assert.equal(s.pennants.length,1)
  assert.equal(f.hunts.assize.lost[0],true)
 }
})

test('One young crew can pick a fight while another crosses the line of fire',()=>{
 const {g,p,s,e,run,f}=meet('needle','swift',true)
 const friend=[...g.active.values()].find(o=>o!==p),other=friend.ship
 Object.assign(s,offset(e,0,-125))
 Object.assign(other,offset(e,0,-72))
 g.helms.get(friend.id).calm=0
 run(2)
 assert.equal(e.tactic,'Turning away')
 g.action(p,{type:'navy',op:'fire',bank:'deck',target:{x:e.x,z:e.z}})
 run(2)
 assert.ok(exposed(g,e.hunt,s))
 assert.ok(!exposed(g,e.hunt,other))
 f.shots.push({id:e.id,raid:e.hunt,bank:'deck',kind:'round',x:other.x,z:other.z+2,y:1,age:0,yaw:0,v:100,life:.4,arc:0,dmg:90})
 run(3)
 assert.equal(other.hp,other.rating)
 assert.equal(e.quarry,s.id)
 const copy=new World(JSON.parse(JSON.stringify(g.save())))
 const again=copy.add('test','Test'),stranger=copy.add('mate','Mate')
 const hunter=copy.w.fleet.enemies.find(o=>o.id===e.id)
 assert.ok(!spared(copy,hunter,again.ship)&&spared(copy,hunter,stranger.ship))
})

test('A cove sentry warns a passing trader without hitting her or blaming the next visitor',async()=>{
 const {coves}=await import('../shared/anchorages.js')
 const c=coves[0],g=new World(),p=g.add('boat','Boat'),s=p.ship,f=g.w.fleet
 p.travel=null;p.atYard=false;p.shipless=false;g.w.time=700
 Object.assign(s,offset(c,0,-140),{active:true,hull:'trader',anchor:true,grace:1e8,ambush:1e8})
 supply(s);g.helms.get(p.id).calm=0
 const calls=[],shots=new Set()
 g.msg=t=>{if(t.includes('Leave the chest'))calls.push(t)}
 for(let i=0;i<150;i++){
  g.w.time+=.1;tickNavy(g)
  for(const b of f.shots)if(b.warning)shots.add(b.n)
 }
 assert.equal(shots.size,1)
 assert.equal(calls.length,1)
 assert.equal(s.hp,s.rating)
 const e=f.enemies.find(o=>o.haven===c.id)
 assert.ok(spared(g,e,s))
 p.travel={x:c.x,y:1,z:c.z}
 g.w.province.enemies=g.w.province.enemies.filter(o=>o.group!==c.id)
 for(let i=0;i<10;i++){g.w.time+=.1;tickNavy(g)}
 assert.ok(g.w.province.encounters[c.id].looted)
 const q=g.add('other','Other')
 assert.ok(!spared(g,e,s)&&spared(g,e,q.ship))
 assert.ok(!JSON.stringify(g.snap().players).includes('cove.'+c.id+'.'))
})

test('The nine colours survive a save. The chart, notices and the Last Drop tell the same story',async()=>{
 const {nextCaptain}=await import('../shared/patrols.js'),{notices}=await import('../shared/notices.js')
 const {g,p,s,f,run,e}=meet('needle')
 const news=[],heard=new Set()
 let rumour
 g.rumour=t=>rumour=t
 g.readRumour=o=>{
  if(heard.has(o.id))return ''
  heard.add(o.id)
  return rumour
 }
 g.msg=t=>news.push(t)
 defeat(g,e,s)
 assert.equal(rumour,'The Gale-Spire is beaten.')
 assert.equal(nextCaptain(g.w,p).id,'snip')
 assert.ok(p.hunts.snip)
 run(86)
 assert.ok(news.some(t=>t.includes('cut your sails')))
 assert.ok(notices(g.w,'west',s,p).jobs.some(j=>j.id==='snip'&&j.track==='hunt'))
 const tap=seaPosts.find(q=>q.id==='tap')
 Object.assign(s,{x:tap.x+16,z:tap.z,anchor:true,speed:0})
 g.action(p,{type:'navy',op:'post',id:'tap'})
 walk(g,p,0,0);walk(g,p,0,7.5);visit(g,p,'tip')
 assert.ok(news.some(t=>t.includes('The Gale-Spire is beaten. The Snip marked.')))
 visit(g,p,'tip')
 assert.ok(news.at(-1).startsWith('The Snip marked.'))
 for(let i=1;i<9;i++){
  const r=nextCaptain(g.w,p)
  const ship=vessel(-++f.seq,r,r.hull)
  Object.assign(ship,{name:r.name,hunt:r.id,post:0,raidFit:r.role,colour:0x880000+i})
  defeat(g,ship,s)
 }
 assert.equal(s.pennants.length,9)
 delete s.pennants
 run(12)
 assert.deepEqual(s.pennants,Object.values(p.seaFlags))
 assert.equal(f.salutes.filter(o=>o.shores).length,1)
 assert.equal(f.salutes.at(-1).colours.length,9)
 const restored=new World(JSON.parse(JSON.stringify(g.save())))
 assert.deepEqual(restored.people.test.seaFlags,p.seaFlags)
 assert.equal(nextCaptain(restored.w,restored.people.test),undefined)
 run(300)
 assert.equal(f.salutes,undefined)
})

test('A duel follows the calling captain across a save and leaves her neighbour in peace',()=>{
 const {g,p,s,f}=meet('needle','swift',true)
 const other=[...g.active.values()].find(q=>q!==p)
 g.action(p,{type:'navy',op:'challenge'})
 const foe=f.enemies.find(e=>!e.hunt&&!e.haven)
 assert.ok(foe&&!spared(g,foe,s)&&spared(g,foe,other.ship))
 const copy=new World(JSON.parse(JSON.stringify(g.save())))
 const again=copy.add('test','Test'),guest=copy.add('mate','Mate')
 const hunter=copy.w.fleet.enemies.find(o=>o.id===foe.id)
 assert.ok(!spared(copy,hunter,again.ship)&&spared(copy,hunter,guest.ship))
 assert.ok(!JSON.stringify(copy.snap().players).includes('fight.boat.'))
})

test('A truce takes the crew out of a fight and earns a fresh warning when it expires',()=>{
 const {g,e,s,run}=meet('needle')
 let truce=0
 g.factionStanding=()=>({truce})
 run(97)
 assert.ok(exposed(g,e.hunt,s))
 truce=g.w.time+4
 assert.ok(!exposed(g,e.hunt,s))
 run(55)
 assert.ok(!exposed(g,e.hunt,s))
 run(90)
 assert.ok(exposed(g,e.hunt,s))
})

test('A company truce stays the guns. Both captains report only one fight between them',()=>{
 const {g,e,s,f}=meet('needle')
 const other=vessel(-++f.seq,offset(e,120,0),'crown')
 Object.assign(other,{active:true,hunt:'press',faction:'chain',raidFit:'boarders',post:0})
 f.enemies.push(other)
 const course=f.hunts.press.course
 Object.assign(course,{x:other.x,z:other.z,wait:g.w.time+120})
 f.hunts.needle.course.wait=g.w.time+120
 const seen=[]
 let truce=g.w.time+5,grudge=2
 g.companyStanding=()=>({truce,grudge})
 g.companyEvent=(a,b,op)=>seen.push([a,b,op])
 const volley=()=>{g.w.time+=2.5;f.shots=[];tickPatrols(g,[s]);return f.shots.filter(b=>b.rival)}
 assert.equal(volley().length,0)
 assert.equal(volley().length,2)
 for(let i=0;i<7;i++)volley()
 assert.deepEqual(seen,[['gull','chain','fight']])
 grudge=0
 for(let i=0;i<9;i++)assert.equal(volley().length,0)
 grudge=1
 assert.equal(volley().length,2)
 assert.equal(seen.length,2)
})

test('All nine skippers, the challengers and the twenty-one regulars have their own recording cues',async()=>{
 const {skipper,drop,seaLineId}=await import('../shared/seaTalk.js')
 const {partOf}=await import('../shared/voiceParts.js')
 const {seaPrizes}=await import('../shared/seaPrizes.js')
 const voicesAtSea=Object.values(seaPrizes).map(p=>p.voice)
 for(const {who} of voicesAtSea.map(k=>skipper[k]))assert.equal(partOf(who),who)
 const {cast,script}=await import('../tools/audio/script.mjs')
 const {lineKey}=await import('../src/soundbank.js')
 const sheet=new Map(script().map(row=>[row.id,row]))
 assert.deepEqual(Object.keys(skipper).sort(),[...rovers.map(r=>r.id),...voicesAtSea].sort())
 assert.equal(Object.keys(drop).length,21)
 const voices=new Set()
 let letters=0
 for(const [group,people,count] of [['captain',skipper,7],['drop',drop,5]]){
  for(const [id,{who,lines}] of Object.entries(people)){
   voices.add(cast[who][0]+(cast[who][3]||''))
   assert.equal(Object.keys(lines).length,count)
   for(const [key,{text,how}] of Object.entries(lines)){
    const row=sheet.get(seaLineId(group,id,key))
    assert.equal(row.key,lineKey(text,who))
    assert.equal(row.clips[0].speaker||row.clips[0].who,who)
    assert.equal(row.clips[0].direct,how)
    assert.match(how,/^\[.+\] $/)
    if(who.startsWith('qc-')||who==='Télesphore Cobb')assert.match(how,/Québécois/)
    letters+=text.length+how.length
   }
  }
 }
 assert.ok(voices.size>=29)
 assert.ok(letters*.45<20000)
})

test('A squadron speaks once, remembers a return and strikes its colours with its own voice',()=>{
 const {g,e,s,run,f}=meet('tongs','frigate',false,12)
 const calls=()=>f.events.filter(q=>q.kind==='hail'&&q.captain==='tongs'&&q.id===s.id).map(q=>q.line)
 g.companyStanding=()=>({grudge:0})
 run(3)
 assert.deepEqual(calls(),['hail'])
 const near={x:s.x,z:s.z}
 Object.assign(s,offset(e,1100,0))
 run(140)
 Object.assign(s,near)
 run(3)
 assert.deepEqual(calls(),['again'])
 provoke(g,e,s)
 run(98)
 e.hp=e.rating*.49
 run(2)
 assert.deepEqual(calls(),['hurt'])
 defeat(g,e,s)
 assert.ok(f.events.some(q=>q.kind==='sink'&&q.captain==='tongs'))
})

test('A cutter that has taken a purse calls back as she gets away',()=>{
 const {s,e,p,f,run}=meet('needle')
 run(99)
 p.gold=100
 Object.assign(s,offset(e,17,0))
 e.hookAt=1;e.hooksFor=s.id
 run(3)
 assert.ok(e.run&&e.haul)
 assert.equal(f.events.filter(q=>q.captain==='needle'&&q.line==='away').length,1)
})

test('A failing hull gets one Assize warning and still learns the chart mark',()=>{
 const {g,s,p,run}=meet('assize','frigate',false,12,6)
 s.hp=24
 delete p.hunts.assize
 const heard=[]
 g.msg=line=>{if(line.includes('The Sovereign’s Debt'))heard.push(line)}
 g.companyStanding=()=>({grudge:0})
 run(20)
 assert.deepEqual(heard,['The Sovereign’s Debt will only fight if you fire.'])
 assert.ok(p.hunts.assize)
})

test('the Snip shows the chain shot, commits to one mark and lays it again on changing targets',()=>{
 const {g,s,e,f,run}=meet('snip','brig',true,8)
 const other=[...g.active.values()][1].ship
 Object.assign(other,{hull:'brig',victories:8});supply(other)
 g.helms.get(other.id).calm=0
 const place=(ship,d)=>Object.assign(ship,offset(e,0,-d),{yaw:e.yaw,anchor:true})
 for(let j=0;j<190&&!e.aimAt;j++){place(s,130);place(other,230);run(1)}
 assert.ok(e.aimAt>=g.w.time+1.2)
 assert.equal(e.chainMark.id,s.id)
 const first=e.aimAt
 for(let i=0;i<7;i++){place(s,125);run(1)}
 place(other,78);run(1)
 assert.ok(e.aimAt>first&&e.aimAt>=g.w.time+1.2)
 assert.equal(e.chainMark.id,other.id)
 const at={...e.chainMark},due=e.aimAt
 const shot=()=>f.shots.find(b=>b.id===e.id&&b.kind==='chain')
 while(g.w.time<due){
  assert.ok(!shot())
  place(other,80);other.x+=10
  assert.deepEqual(e.chainMark,at)
  run(1)
 }
 assert.ok(shot())
 assert.ok(!e.aimAt)
})

test('the hook crews weather paired deck bows but still lose their rig to chain',()=>{
 for(const id of ['press','snip']){
  const {e,s,f,run}=meet(id,'brig',false,8)
  const shoot=kind=>f.shots.push({id:s.id,bank:'deck',kind,x:e.x,y:1,z:e.z,yaw:0,age:0,life:.3,arc:0,v:9,dmg:3})
  for(let i=0;i<12;i++)shoot('bolt')
  run(1)
  assert.ok(e.rig<100&&!boardable(e))
  for(let i=0;i<10;i++)shoot('chain')
  run(1)
  assert.ok(e.hp>e.rating*.75&&boardable(e))
 }
})

test('Latch and Bar break off when the Lock falls in a regular fight',()=>{
 const {g,s,e,fleet,run}=meet('gate','brig',false,8)
 const wings=fleet.filter(o=>o.post)
 assert.equal(wings.length,2)
 defeat(g,e,s)
 run(50)
 assert.ok(wings.every(o=>o.retreat>g.w.time&&!o.aimAt&&!o.hookAt))
 assert.equal(s.hp,s.rating)
})
