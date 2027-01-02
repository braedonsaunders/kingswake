import {newGrowth,setRank,choose,rank} from '../shared/growth.js'
import {foreRail,gunSeat,gunMount,trainedGun} from '../shared/hullDeck.js'
import {district} from '../shared/streets.js'
import {helm} from './helm.js'
import {trafficNear} from '../server/marine.js'
import {newPockets} from '../server/goods.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {loadAtlas} from '../server/atlas.js'
import {canLand,chase,defeat,initNavy,joinNavy,leaveNavy,navyAction,settle,tickNavy} from '../server/navy.js'
import {maxWaypoints,supply,pursuer,brakeCue,design,estimate,range,draught,channel,plot,offset,vessel,specs,sailing,windAt,maxDock,refillCost,boardable,hulls,liveries,volley,travelCredit} from '../shared/navy.js'
// A long empty shore across the bay from Still Water.
const shore={x:-19704,z:-751}
import {approach,pinCourse,depthAt,chartInfo} from '../src/navyChart.js'
import {Director} from '../src/audioDirector.js'
import {crewKey} from '../shared/crewCalls.js'

const pier={id:'west',x:0,z:0,yaw:0,name:'West'}
const end={id:'east',x:4500,z:0,yaw:Math.PI,name:'East'}
const blue={height:()=>-15,water:()=>true,ports:[pier,end]}
function fixture(chart=blue){
 const w={active:new Map(),w:{time:0},log:[],msg(text){w.log.push(text)},news:[],emit(m){w.news.push(m)}}
 initNavy(w,chart,true)
 const p=join(w,1)
 return {w,p,s:p.ship,f:w.w.fleet,act:(op,a)=>act(w,p,op,a)}
}
function join(w,id){
 const p={...newPockets(),id,tales:[],gold:28,goods:{wood:12,ore:3},growth:newGrowth(),hp:100,x:48,z:-3}
 w.active.set(id,p);joinNavy(w,p,true);return p
}
// Off the pier, or on to it, with nobody watching the whole of it.
function act(w,p,op,a={}){navyAction(w,p,{type:'navy',op,rev:p.ship.rev,...a});if(op==='depart'||op==='dock')settle(w,p.ship)}
function advance(w,n){
 for(let i=0;i<n;i++){
  w.w.time=Math.round((w.w.time+.1)*10)/10
  tickNavy(w)
 }
}
function launch(test){
 test.act('depart',{port:test.s.port})
 const at=test.w.atlas.ports.find(q=>q.id===test.s.port)
 Object.assign(test.s,{x:at.x,z:at.z,yaw:at.yaw||0,speed:1.75,canvas:.25,grace:1e8})
}
function enemy(f,x=58,z=0){
 const q=vessel(-21,{...pier,x,z})
 q.lock=1
 q.ready={left:1e5,right:1e5,deck:1e5}
 f.enemies.push(q)
 return q
}

test('immediate launch, ownership and an atomic bill for the entire design',()=>{
 const t=fixture(),{act,s,w}=t
 const old=structuredClone(s)
 const d=design(s)
 Object.assign(d.fit,{rig:'lateen',paint:'orc',deck:'falcon'})
 assert.equal(estimate(s,d).cost,26)
 for(const bad of [{hull:'__proto__'},{fit:{...d.fit,deck:'constructor'}},{fit:{...d.fit,rig:[]}}, {name:'<input>'},{name:' '},{name:'x'.repeat(23)},{hull:'crown'}]){
  act('refit',{design:{...d,...bad}})
 }
 assert.deepEqual(s,old)
 act('refit',{design:d})
 assert.equal(t.p.gold,2);assert.equal(estimate(s,d).cost,0)
 act('refit',{design:design(old)});assert.equal(t.p.gold,2)
 act('refit',{design:d});assert.deepEqual(s.fit,d.fit)
 const rev=s.rev
 act('exchange',{rev});act('exchange',{rev})
 assert.equal(t.p.gold,12)
 assert.equal(t.p.goods.wood,4)
 act('depart',{port:'east'});assert.equal(s.active,false)
 launch(t);assert.equal(s.active,true)
 act('refit',{design:design(old)});assert.deepEqual(s.fit,d.fit)
})

test('helm, sculling and recovery from stale controls never move the local player',()=>{
 const t=fixture(),{act,s,w,p}=t
 launch(t);act('canvas',{sail:3});advance(w,260)
 const speed=s.speed
 assert.ok(speed>7)
 act('helm',{helm:1,oars:0});advance(w,4)
 assert.ok(s.yaw>0&&s.yaw<.3&&s.rudder>.8)
 assert.ok(s.speed<speed&&Math.abs(s.heel)>.04)
 advance(w,18);assert.ok(s.rudder<.01)
 act('anchor');advance(w,15)
 assert.ok(s.speed>1.5,'she carries her way for a length or so')
 advance(w,50)
 assert.ok(Math.abs(s.speed)<.04)
 act('helm',{helm:0,oars:-1});advance(w,6)
 assert.ok(s.speed<-1)
 advance(w,9);assert.equal(s.oars,0)
 assert.deepEqual([p.x,p.z],[48,-3])
 const w0=windAt(w.w.time).yaw
 const aligned=sailing({...s,yaw:w0},w.w.time).top
 const head=sailing({...s,yaw:w0+Math.PI},w.w.time).top
 // The wind is worth having, and no heading is ever dead.
 assert.ok(aligned>head*1.2&&head>specs(s).speed*.6)
 act('trim',{value:999});assert.equal(s.trim,75)
 act('trim',{value:NaN});assert.equal(s.trim,75)
 act('trim',{value:null});assert.equal(s.trim,null)
 act('helm',{helm:NaN,oars:1});advance(w,1);assert.ok(Number.isFinite(s.yaw))
})

test('fast passage respects cut banks, slows for bends and refuses land routes',()=>{
 const chart={...blue,height:(x,z)=>z<-160&&z>-171?4:-5,water:(x,z)=>!(z<-160&&z>-171)}
 const t=fixture(chart),{act,s,w}=t
 launch(t)
 act('route',{route:[{x:0,z:-164}]});act('pilot');assert.equal(s.pilot,false)
 act('route',{route:Array(maxWaypoints+1).fill({x:80,z:-150})});assert.equal(s.route.length,0)
 act('passage')
 advance(w,180);assert.ok(s.z>-161&&s.z<-126);assert.ok(!s.passage)
 for(let i=0;i<40;i++){act('helm',{helm:0,oars:-1});advance(w,4)}
 assert.ok(s.speed<0)
})

test('freight must depart at origin, docking pays once and unlocks a new berth',()=>{
 const t=fixture(),{w,s,act}=t
 s.known.push(end.id)
 act('charter',{port:end.id})
 const expected=s.bill.pay
 assert.ok(travelCredit(specs(s),28600)>4*travelCredit(specs(s),2500))
 act('depart',{port:end.id})
 assert.equal(s.active,false)
 s.known.pop()
 launch(t)
 act('route',{route:[end]});act('pilot');act('passage')
 for(let i=0;i<1300&&s.pilot;i++)advance(w,1)
 assert.ok(range(s,end)<maxDock);assert.equal(s.anchor,true)
 advance(w,14);act('dock')
 assert.equal(s.port,end.id);assert.equal(s.bill,null)
 assert.ok(w.log.some(line=>line.includes('Freight delivered')&&line.includes(String(expected))))
 const purse=28+18+expected
 assert.equal(t.p.gold,purse)
 launch(t);act('dock');assert.equal(t.p.gold,purse)
 act('depart',{port:pier.id});assert.ok(range(s,pier)<60)
})

test('a parcel requires a real crossing between known piers',()=>{
 const {s,p,act}=fixture()
 s.known.push(end.id)
 const bale=p.bale={from:'west',to:end.id}
 act('depart',{port:end.id})
 assert.equal(s.active,false)
 assert.equal(s.port,pier.id)
 act('depart',{port:pier.id});assert.ok(s.active)
 assert.equal(p.bale,bale)
})

test('the chart reports bed depth and takes an inland marker to a nearby anchorage',()=>{
 const chart={...blue,height:(x,z)=>.2*(x-450),water:(x,z)=>x<450,sounding:()=>3.75}
 const t=fixture(chart),{s,p,w,act}=t
 assert.equal(depthAt(chart,pier),3.75)
 const site={x:527,z:88,kind:'cottage',id:31}
 const {point,route}=approach(chart,site,s)
 assert.equal(point.site,site)
 assert.ok(chart.water(point.x,point.z))
 assert.ok(range(site,point)<115)
 launch(t);act('route',{route});act('pilot');act('passage')
 for(let i=0;i<300&&s.pilot;i++)advance(w,1)
 advance(w,30)
 assert.ok(s.anchor&&range(s,site)<140)
 assert.ok(canLand(w,p))
})

// Extended geography regression after changing the bathymetry, route planner
// or pilot. Run NAVY_SWEEP=1 node --test tests/navy.test.js.
if(process.env.NAVY_SWEEP==='1')test('cross every ordered pair of piers under sail with every hull',()=>{
 const chart=loadAtlas()
 let count=0
 for(const from of chart.ports)for(const to of chart.ports)if(from!==to){
  const route=plot(chart,from,to)
  count++
  for(const hull of Object.keys(hulls)){
   const t=fixture(chart),{w,s,act}=t
   s.hull=hull;s.port=from.id;s.known=[from.id];w.w.time=count*51
   launch(t)
   act('route',{route});act('pilot');act('passage')
   for(let i=0;i<16000&&s.pilot;i++){w.w.time+=.1;tickNavy(w)}
   assert.ok(s.anchor&&range(s,to)<maxDock,[from.id,to.id,hull,Math.round(range(s,to))].join(' '))
  }
 }
})

test('Still Water pilot plots every launch channel and sails the island approaches and east crossing',()=>{
 const chart=loadAtlas()
 for(const port of chart.ports.slice(1)){
  const route=plot(chart,chart.ports[0],port)
  assert.ok(route.length>0&&route.length<=maxWaypoints,port.id)
  assert.ok(route.every(q=>chart.water(q.x,q.z)),port.id)
  if(!['veil','cairn','bell'].includes(port.id))continue
  const t=fixture(chart),{w,s,act}=t
  t.p.jobs={flags:['elf']} // Sail east under the fir.
  w.w.time=117
  if(port.id==='cairn')s.hull='crown'
  launch(t);act('ensign',{flag:'elf'});assert.equal(s.ensign,'elf')
  act('route',{route:plot(chart,s,port)});act('pilot');act('passage')
  for(let i=0;i<8000&&s.pilot;i++)advance(w,1)
  assert.ok(range(s,port)<maxDock,[port.id,s.x,s.z,range(s,port),s.pilot,s.route.length,s.aground].join())
  assert.ok(s.hp===specs(s).hp&&s.anchor)
 }
})

test('broadsides consume a volley, reload independently and sweep the moving hull',()=>{
 const t=fixture(),{s,f,w,act}=t
 launch(t)
 const e=enemy(f)
 act('ammo',{ammo:'chain'})
 act('fire',{bank:'top',target:e});act('fire',{bank:'left',target:e})
 act('fire',{bank:'right',target:{x:0,z:NaN}});assert.equal(f.shots.length,0)
 act('fire',{bank:'right',target:e});act('fire',{bank:'right',target:e})
 assert.equal(f.shots.length,specs(s).guns);assert.equal(s.mag.chain,11)
 assert.ok(s.sway<0&&s.heel>0)
 act('fire',{bank:'left'});assert.equal(s.mag.chain,10)
 assert.equal(e.rig,100)
 advance(w,8)
 assert.ok(e.rig<=34);assert.ok(e.hp<specs(e).hp)
 assert.equal(f.events.filter(q=>q.kind==='hit').length,2)
 assert.equal(s.hp,specs(s).hp)
})

test('cannonballs strike land, ordnance runs dry, friendly ships remain safe',()=>{
 const t=fixture({...blue,height:(x,z)=>x>19&&x<25?5:-9}),{s,f,w,act}=t
 s.hull='brig';s.powder=true;s.crew=specs(s).hands;launch(t)
 const friend=join(w,2)
 friend.ship.active=true;friend.ship.x=12
 const e=enemy(f)
 act('ammo',{ammo:'hot'});s.mag.hot=1
 act('fire',{bank:'right',target:e})
 advance(w,55);act('fire',{bank:'right',target:e})
 // The oven is cold, so she fires what she has.
 assert.equal(s.mag.hot,0);assert.equal(s.ammo,'round');assert.ok(f.shots.length>0&&f.shots.every(b=>b.kind==='round'));f.shots=[]
 assert.equal(e.hp,specs(e).hp);assert.equal(friend.ship.hp,specs(friend.ship).hp)
 assert.equal(e.fire,0)
})

test('every carriage fires once from its moving, turning deck during the flagship’s broadside',()=>{
 const t=fixture(),{s,act,w,f}=t
 s.hull='crown';s.crew=specs(s).hands;launch(t)
 s.speed=12;s.canvas=1;s.sail=3
 act('helm',{helm:1,oars:0});advance(w,6)
 const yaw=s.yaw
 act('helm',{helm:1,oars:0})
 act('fire',{bank:'left',target:offset(s,-140,0)})
 for(let j=0;j<8;j++){
  advance(w,1)
  assert.ok(s.speed>3&&s.turn>.05&&Math.abs(s.heel)>.02)
  for(const e of f.events.filter(e=>e.kind==='gun'&&e.t===w.w.time&&e.i>0)){
   const mouth=trainedGun(s,specs(s),e.bank,e.i,null,e.yaw)
   assert.ok(range(e,mouth)<.01&&Math.abs(e.y-mouth.y)<.01)
  }
 }
 assert.ok(s.yaw>yaw+.05)
 assert.deepEqual(f.events.filter(e=>e.kind==='gun').map(e=>e.i),Array.from({length:hulls.crown.guns},(_,i)=>i))
})

test('Each carriage fires at its fitted length, above the bow and from the lower port lips',()=>{
 for(const hull of Object.keys(hulls)){
  if(hulls[hull].oared)continue
  const s=vessel(1,pier,hull)
  s.powder=true
  for(const battery of ['saker','drake','basilisk']){
   s.fit.battery=battery
   const h=specs(s)
   for(let i=0;i<h.broadside;i++){
    const p=trainedGun(s,h,'right',i,null,Math.PI/2)
    if(i>=h.guns){
     assert.ok(Math.abs(p.x-(gunMount(s.hull,1,i%h.guns,battery).wall+1.19))<.001,hull)
     continue
    }
    const bed=gunMount(hull,1,i,battery)
    const length=h.plant==='tug'?-.37:h.shot.bow?1.31:1.226
    assert.ok(Math.abs(p.x-bed.x-length*bed.sz)<1e-6,hull)
    assert.ok(Math.abs(p.z-bed.z)<1e-6,hull)
   }
  }
  for(const deck of ['bolt','pot','falcon']){
   s.fit.deck=deck
   const h=specs(s),seat=gunSeat(s,h,'deck',0)
   assert.ok(seat.y+seat.rise>foreRail(s,h),hull+' '+deck)
   const p=trainedGun(s,h,'deck',0,null,Math.PI/2)
   assert.ok(Math.abs(p.z-seat.z)<1e-6&&Math.abs(p.x-seat.x-seat.reach)<1e-6)
  }
 }
})
test('The Iron-Barge lobs each paid load instead of burning a charge for a pitch pot',()=>{
 const t=fixture(),{s,act,f}=t
 s.hull='tug';launch(t)
 for(const kind of ['chain','grape','hot']){
  s.ammo=kind;s.mag[kind]=2;s.ready.left=0
  act('fire',{bank:'left',target:offset(s,-90,0)})
  const ball=f.shots.at(-1)
  assert.equal(s.mag[kind],1)
  assert.equal(ball.kind,kind)
  assert.ok(ball.arc>17)
 }
})
test('deck gun arcs, fire, repair teams and wreck salvage have real costs and rewards',()=>{
 const t=fixture(),{act,s,w,f}=t
 s.fit.deck='pot';launch(t)
 const e=enemy(f,32)
 act('fire',{bank:'deck',target:e});advance(w,3)
 assert.ok(f.shots[0].alt>5)
 advance(w,7);assert.ok(e.fire>0)
 e.hp=.05;advance(w,1)
 assert.equal(f.wrecks.length,1)
 const marks=t.p.gold;act('loot');act('loot')
 assert.ok(t.p.gold>marks);assert.equal(t.p.goods.wood,16);assert.equal(f.wrecks.length,0)
 s.hp=50;s.rig=10;s.fire=7
 const kits=s.kits
 act('repair');assert.match(w.log.at(-1),/Fire out/)
 act('repair');advance(w,75)
 assert.equal(s.fire,0);assert.equal(s.kits,kits-1)
 assert.ok(s.hp>90&&s.rig>45)
 s.hp=10;act('repair')
 assert.doesNotMatch(w.log.at(-1),/Fire out/);assert.match(w.log.at(-1),/kits? left/)
})

test('a hook retrieves the marked cargo once and leaves the boat afloat',()=>{
 const t=fixture(),{w,s,f,act,p}=t
 launch(t);advance(w,1)
 const e=enemy(f,62)
 defeat(w,e,s)
 const gold=p.gold
 act('loot',{id:e.id})
 assert.equal(f.wrecks.length,1)
 s.x=40
 act('loot',{id:e.id-1})
 assert.equal(p.gold,gold)
 act('loot',{id:e.id})
 const [drift]=f.foundering
 assert.deepEqual(drift.hook,{ship:s.id,x:s.x,z:s.z,y:specs(s).H,at:w.w.time})
 assert.equal(f.wrecks.length,0)
 const paid=p.gold
 act('loot',{id:e.id})
 assert.ok(paid>gold);assert.equal(p.gold,paid)
 advance(w,40);assert.equal(f.foundering[0],drift)
 // Loose cargo and old wrecks are still hookable after the hull has gone.
 f.wrecks.push({id:271,x:s.x,z:s.z,pay:5,until:w.w.time+20})
 act('loot',{id:271})
 assert.equal(f.hauls[0].hook.ship,s.id)
 assert.equal(f.wrecks.length,0)
 advance(w,21);assert.equal(f.hauls,undefined)
})

test('boarding needs a disabled enemy, excludes a second boarding crew and releases the prize',()=>{
 const t=fixture(),{act:say,s,w,f}=t
 launch(t);const e=enemy(f,23);e.lock=0
 say('board');assert.ok(!s.board)
 e.rig=0;assert.equal(boardable(e),true)
 const other=join(w,2);other.ship.active=true;other.ship.x=15
 say('board');assert.equal(s.board.enemy,e.id)
 act(w,other,'board');assert.equal(other.ship.board,null)
 const marks=t.p.gold
 const e0=e.crew;say('marines');say('fight',{choice:s.board.stance});assert.equal(e.crew,e0,'nobody is across yet')
 advance(w,27)
 // The wrong order costs you people, and never the ship.
 {const hp=s.hp,crew=s.crew;say('fight',{choice:(s.board.stance+1)%3});assert.ok(s.crew<crew&&s.hp===hp&&!s.board.last.right)}
 for(let i=0;i<6&&s.board;i++){
  advance(w,11)
  say('fight',{choice:s.board.stance})
 }
 assert.ok(e.chest,'they bring the chest')
 assert.equal(s.prizes,1);assert.ok(t.p.gold>marks);assert.equal(s.board,null)
 assert.equal(f.wrecks.length,0)
})

test('raider closes under its own power, announces a volley and can sink an undefended cutter',()=>{
 const t=fixture(),{act,w,f,s}=t
 launch(t);act('anchor');act('challenge');assert.equal(f.enemies.length,0,'A duel in the harbour')
 s.z=-1500;act('challenge');act('challenge')
 assert.equal(f.enemies.length,1)
 let warned=false
 for(let i=0;i<1100&&s.active;i++){
  advance(w,1)
  if(f.enemies[0]?.aimAt>w.w.time)warned=true
 }
 assert.ok(warned);assert.equal(s.active,false)
 assert.equal(t.p.gold,20);assert.equal(s.hp,specs(s).hp)
})

test('the five raiding companies bring distinct armaments and capturable fittings',()=>{
 const names=new Set(),fits=new Set()
 for(let seed=0;seed<5;seed++){
  const t=fixture(),{w,s,f,act}=t
  launch(t);act('anchor');s.z=-1500;f.seq=seed;act('challenge')
  const e=f.enemies[0]
  assert.ok(liveries[e.fit.paint]&&specs(e).shot&&specs(e).gun)
  names.add(e.name);fits.add([e.fit.frame,e.fit.battery,e.fit.deck].join('/'))
  let warned=false,fired=false
  for(let i=0;i<470&&s.active&&!fired;i++){
   advance(w,1)
   if(e.aimAt>w.w.time&&e.aimShot)warned=true
   if(f.events.some(q=>q.id===e.id&&q.kind==='gun'))fired=true
  }
  assert.ok(warned&&fired,e.name)
  Object.assign(e,offset(s,-18,0),{rig:0,crew:1,speed:0,turn:0})
  act('board');act('marines');advance(w,27)
  act('fight',{choice:s.board.stance})
  assert.equal(s.prizePart.from,e.name)
  assert.equal(s.owned.filter(q=>q===s.prizePart.id).length,1)
  const d=design(s)
  d.fit[s.prizePart.slot]=s.prizePart.id
  assert.equal(estimate(s,d).cost,0)
 }
 assert.equal(names.size,5);assert.equal(fits.size,5)
})

test('the bow cannot swing through a bank and prevent a retreat on the oars',()=>{
 const chart={...blue,height:(x,z)=>x>.22&&z<-3?5:-8}
 const t=fixture(chart),{s,w,act}=t
 launch(t);s.sail=0;s.canvas=0;s.speed=0
 s.turn=.55
 act('helm',{helm:1,oars:0});advance(w,2)
 assert.ok(s.anchor)
 assert.ok(chart.height(...Object.values(offset(s,0,-specs(s).L*.45)))<0)
 for(let i=0;i<26;i++){
  act('helm',{helm:0,oars:-1});advance(w,1)
 }
 assert.ok(s.z>3&&!s.aground)
})

test('the crew poles off a spit on command before the helm turns towards the bay opening',()=>{
 // A bay with a spit across it: every heading from the middle meets land.
 const chart={...blue,height:(x,z)=>Math.hypot(x,z)<46?-6:z>0&&Math.abs(x)<34?-6:2}
 for(let k=0;k<12;k++){
  const t=fixture(chart),{s,w,act}=t
  launch(t);Object.assign(s,{x:0,z:0,yaw:k*Math.PI/6,sail:3,canvas:.8,speed:7,ambush:1e9})
  let far=0;for(let i=0;i<700;i++){if(s.aground)act('pole')
   else{
    const way=Math.atan2(-s.x,s.z-160)-s.yaw,error=Math.atan2(Math.sin(way),Math.cos(way))
    act('helm',{helm:Math.max(-1,Math.min(1,error*2)),oars:0});act('canvas',{sail:Math.abs(error)<.45?3:0})
   }
   advance(w,2);far=Math.max(far,Math.hypot(s.x,s.z));if(far>140)break}
  assert.ok(far>140,`heading ${k}: only ${far.toFixed(0)} m away after more than two minutes`)
 }
})

test('travel pauses the ship securely and restores authority after reconnect',()=>{
 const t=fixture({...blue,water:(x,z)=>x<43}),{p,s,act,w,f}=t
 launch(t);act('anchor');advance(w,25)
 assert.equal(canLand(w,p),true)
 enemy(f,170)
 assert.equal(canLand(w,p),false)
 f.enemies=[];p.travel={x:47,z:0}
 const old=structuredClone(s)
 act('passage');advance(w,6);assert.deepEqual(s,old)
 p.travel=null;act('canvas',{sail:3});act('passage');advance(w,3)
 leaveNavy(w,p)
 assert.equal(s.anchor,true);assert.equal(s.warp,1)
 joinNavy(w,p);act('canvas',{sail:2});advance(w,10)
 assert.ok(s.speed>0)
})

test('the World saves a separate lake position, refit, trim, course and crew orders',()=>{
 const game=new World(),p=game.add('one','Wayfarer'),s=p.ship
 const {x,z}=p
 p.gold=28;p.shipless=false
 game.action(p,{type:'expedition',op:'yard'})
 const d=design(s);d.fit.deck='pot';d.name='Heartwood'
 act(game,p,'refit',{design:d})
 act(game,p,'depart',{port:s.port})
 act(game,p,'order',{order:'gun'})
 act(game,p,'trim',{value:17})
 act(game,p,'route',{route:[offset(s,0,-45)]})
 for(let i=0;i<30;i++)game.tick()
 assert.equal(p.x,x);assert.equal(p.z,z)
 assert.ok(range(s,game.atlas.ports[0])>2)
 game.remove(p)
 const saved=JSON.parse(JSON.stringify(game.save())),next=new World(saved)
 const q=next.add('one','Wayfarer')
 assert.equal(q.ship.order,'gun');assert.equal(q.ship.name,'Heartwood')
 assert.equal(q.ship.fit.deck,'pot');assert.equal(q.ship.trim,17)
 assert.deepEqual(q.ship.route,s.route);assert.equal(q.ship.active,true)
 assert.equal(q.ship.anchor,true)
})

test('quarterdeck mounts have independent reload and cannot be invoked as a forged broadside',()=>{
 for(const stern of ['fog','keg','claw']){
  const t=fixture(),{act,s,f,w}=t
  s.fit.stern=stern;launch(t)
  act('anchor')
  const e=enemy(f,3,21)
  act('fire',{bank:'stern',target:e});assert.equal(s.ready.stern,0)
  act('stern')
  assert.equal(s.ready.stern,specs(s).stern.load)
  act('stern')
  if(stern==='fog'){
   assert.ok(s.shroud)
   act('passage');assert.ok(s.passage)
   act('fire',{bank:'deck',target:e});assert.ok(!s.shroud&&!s.passage)
  }else if(stern==='keg'){
   assert.equal(f.mines.length,1);advance(w,22)
   assert.equal(f.mines.length,0)
   assert.ok(e.hp<100&&e.fire>0)
  }else{
   assert.equal(e.rig,54);assert.equal(e.fouled,10)
  }
 }
})

test('The chain raiders take one wreck and spare the other boat for eight minutes',()=>{
 for(const [company,name] of [[1,'Red Reeve'],[4,'The Turncoat'],[5,'The Long Account']]){
  const t=fixture(),{w,s,f}=t,other=join(w,2).ship
  launch(t)
  for(const q of [s,other]){
   Object.assign(q,{hull:'brig',active:true,anchor:true,victories:4,x:2100,z:q.id*55,grace:1e6})
   supply(q)
  }
  const e=enemy(f,2200)
  Object.assign(e,{lock:0,company,name})
  const strike=(kind,dmg)=>{
   f.shots.push({id:e.id,x:s.x+4,z:s.z+1,y:1.1,yaw:-Math.PI/2,v:28,life:2,age:.1,arc:0,kind,dmg})
   advance(w,1)
  }
  strike('chain',8)
  assert.equal(s.rig,company===5?67:82)
  strike('round',999)
  advance(w,1)
  assert.ok(s.lost)
  if(company===5){assert.ok(!other.outsailed);continue}
  assert.equal(e.tactic,'Picking over the wreck')
  for(const q of [s,other])assert.equal(q.outsailed[name],w.w.time+480)
  advance(w,130)
  assert.equal(e.tactic,'Breaking off')
  assert.ok(!e.chasing&&!e.aimAt)
 }
})

test('a hot shot marks the struck side, a chain takes the mast, and repairs undo each',()=>{
 const t=fixture(),{w,s,f,act}=t
 launch(t);act('anchor')
 function strike(kind){
  f.shots.push({id:-210,x:s.x+4,z:s.z+1,y:1.1,yaw:-Math.PI/2,v:28,life:2,age:.1,arc:0,kind,dmg:12})
  advance(w,1)
 }
 strike('hot')
 const [side,y,z,r,before]=s.breaches[0]
 assert.equal(side,1);assert.ok(y>.8&&y<1.1&&Math.abs(z-1)<.3&&r>.15)
 assert.equal(before,s.rating);assert.ok(s.scorched&&s.fire)
 s.rig=29;strike('chain')
 assert.equal(s.mastAt,w.w.time);assert.equal(s.breaches.length,1)
 s.fire=0;s.repair=7;advance(w,70)
 assert.ok(!s.breaches);assert.equal(s.mastAt,undefined)
 s.rig=100;advance(w,1);assert.ok(!s.scorched)
})

test('the sinking hull and floating spars outlive the salvage, never a captured ship',()=>{
 const t=fixture(),{w,s,f}=t
 launch(t);advance(w,2)
 const e=enemy(f,82)
 defeat(w,e,s)
 const [lost]=f.foundering
 assert.equal(lost.lost,w.w.time);assert.equal(lost.id,e.id);assert.equal(lost.hull,e.hull)
 f.wrecks.length=0
 advance(w,300);assert.equal(f.foundering.length,1)
 advance(w,470);assert.equal(f.foundering,undefined)
 defeat(w,enemy(f,92),s,true);assert.ok(!f.foundering)
})

test('a lost boarding fight returns a defeated player safely to the harbor',()=>{
 const t=fixture(),{w,s,act,f}=t
 launch(t);const e=enemy(f,22);e.lock=0;e.rig=5
 // Nobody gives an order, and they come home over the lines.
 const crew=s.crew;act('board');act('marines');e.crew=60;for(let i=0;i<9&&s.board;i++)advance(w,75)
 assert.equal(s.board,null);assert.ok(s.crew<crew&&s.crew>1&&s.hp>0&&s.hooks>w.w.time);assert.ok(!e.lock)
 s.hp=0;advance(w,1)
 // She goes down first, for as long as it takes to watch.
 assert.equal(s.board,null);assert.ok(s.hp<=0&&s.active);advance(w,20);assert.ok(s.active);assert.ok(s.lost)
 advance(w,80);assert.ok(s.active&&s.lost)
 assert.equal(f.foundering[0].lost,s.lost)
 advance(w,186);assert.ok(!s.active);assert.equal(s.hp,specs(s).hp);assert.ok(!s.lost)
})
test('whoever has seen enough of it may leave out the rest',()=>{
 const t=fixture(),{w,s,act}=t
 launch(t);s.hp=0;advance(w,3);assert.ok(s.lost);act('under');advance(w,2);assert.ok(s.active,'not in the first moment')
 advance(w,20);act('under');advance(w,2);assert.ok(!s.active);assert.equal(s.hp,specs(s).hp)
})
test('a ship that is beaten strikes, stops, waits, and is hauled alongside',()=>{
 const t=fixture(),{w,s,act,f}=t
 launch(t);act('anchor');const e=enemy(f,60,40);e.lock=0;e.sail=3;e.speed=9;e.hp=20;e.anchor=false
 advance(w,90);assert.ok(e.struck);assert.ok(Math.abs(e.speed)<1.5,e.speed);const d=range(s,e);assert.ok(d<115)
 Object.assign(e,{x:s.x+55,z:s.z});act('board');assert.ok(s.board);advance(w,25);assert.ok(range(s,e)<30,range(s,e))
 // Out of reach of everything else, but still there to go back to.
 s.board=null;e.lock=0;e.x=s.x+1200;advance(w,20);assert.ok(f.enemies.includes(e))
})

test('hands on the sheets give a burst of speed that has to be earned again',()=>{
 const t=fixture(),{act,s,w}=t
 launch(t);act('canvas',{sail:3});advance(w,140)
 const cruise=s.speed;let most=0,on=0
 for(let i=0;i<120;i++){act('helm',{helm:0,oars:0,burst:true});advance(w,1);most=Math.max(most,s.speed);on+=s.burst}
 assert.ok(most>cruise*1.06&&most<cruise*1.7,most+' '+cruise)
 assert.ok(on>60&&on<100);assert.ok(s.breath<.45)
 act('helm',{helm:0,oars:0,burst:false});advance(w,110);assert.equal(s.burst,false);assert.equal(s.breath,1)
 act('passage');advance(w,5);assert.equal(s.passage,true)
 act('helm',{helm:0,oars:0,burst:true});assert.equal(s.passage,false)
 // The key let go of, or a line gone dead, lets the sheets go too.
 advance(w,20);assert.equal(s.burst,false)
})
test('the guide and the guns agree on where every shot of a broadside comes down',()=>{
 for(const hull of Object.keys(hulls)){
  const t=fixture(),{act,s,w,f}=t
  launch(t);s.hull=hull;s.crew=specs(s).hands;s.anchor=true;s.speed=s.sway=0;s.ready.right=0
  const at=offset(s,120,-14),plan=volley(s,'right',at)
  assert.equal(plan.guns.length,specs(s).guns)
  act('fire',{bank:'right',target:at})
  const down=[];for(let i=0;i<60;i++){advance(w,1);for(const e of f.events)if((e.kind==='splash'||e.kind==='burst')&&!down.some(q=>q.n===e.n))down.push(e)}
  assert.equal(down.length,plan.guns.length)
  for(const e of down)assert.ok(Math.min(...plan.guns.map(q=>range(q.to,e)))<5,hull)
 }
})
test('a shore taken at a slant holds her fast with the original heading until ordered off',()=>{
 const slope={...blue,height:(x,z)=>x>300?3:x>240?-5+(x-240)*.13:-15,water:x=>x<280}
 const t=fixture(slope),{act,s,w}=t
 launch(t);Object.assign(s,{x:225,z:0,yaw:.6,sail:3,canvas:1,speed:14,hp:155})
 let least=9;for(let i=0;i<120;i++){advance(w,1);least=Math.min(least,s.speed)}
 assert.ok(s.anchor&&s.aground&&least===0);assert.equal(s.sail,0);assert.ok(s.hp>125)
 assert.ok(Math.abs(s.yaw-.6)<.001&&Math.abs(s.heel)>.07)
 const q={...s};advance(w,120);assert.equal(range(q,s),0)
 act('pole');advance(w,60);assert.ok(!s.aground&&s.anchor&&range(q,s)>4&&s.speed===0)
})

test('A harbour looks after whoever is coming in: its guns turn a hunter away and she can always dock',()=>{
 const w=new World(undefined,()=>{}),said=[];w.emit=m=>said.push(m.text||'')
 const p=w.add('a'.repeat(64),'Rowan'),s=p.ship,port=w.atlas.ports.find(q=>q.id==='cairn')
 p.shipless=false;helm(p);w.action(p,{type:'navy',op:'depart',port:s.port,rev:s.rev});settle(w,s)
 Object.assign(s,{x:port.x,z:port.z,speed:2,sail:0,anchor:false,grace:1e9,ambush:1e9,hp:120});w.helms.get(p.id).calm=0
 let at;for(let i=0;i<24&&!at;i++){const q=offset({x:s.x,z:s.z,yaw:i*Math.PI/12},0,-170);if(w.atlas.height(q.x,q.z)<-3)at=q}
 const e={...structuredClone(s),id:-9,name:'The Turncoat',company:1,hp:200,rig:100,x:at.x,z:at.z,yaw:0,ready:{left:0,right:0,deck:0,bow:0,stern:0},mag:{},fouled:0};w.w.fleet.enemies.push(e)
 const near=range(e,port);for(let i=0;i<120;i++){s.x=port.x;s.z=port.z;s.speed=0;w.tick()}
 assert.ok(said.some(t=>/harbour guns of Hammer Point/.test(t)),said.join('|'))
 assert.ok(!w.w.fleet.enemies.includes(e)||range(e,port)>near+60,'She is still there')
 assert.equal(s.hp>100,true,'She kept on firing')
 if(!w.w.fleet.enemies.includes(e))w.w.fleet.enemies.push(e)
 Object.assign(e,{x:at.x,z:at.z,hp:200});w.action(p,{type:'navy',op:'dock'});settle(w,s);assert.equal(s.active,false)
})

test('the pilot sails off the Sylhaven spit and out of Keith’s Bay under fast passage',()=>{
 const chart=loadAtlas()
 for(const [u,v,id,hull] of [[-50,125,'oak','mackinaw'],[-80,150,'oak','swift'],[80,-45,'cairn','swift'],[80.3,-45.4,'cairn','mackinaw'],[45,250,'oak','swift']]){
  const t=fixture(chart),{w,s,act}=t
  s.hull=hull;launch(t)
  const port=chart.ports.find(q=>q.id===id)
  const {x,z}=district(chart,port).world(u,v)
  Object.assign(s,{x,z,anchor:true,speed:0,yaw:v<0?Math.PI/2:Math.PI})
  const route=plot(chart,s,port),need=draught(specs(s)),hp=s.hp
  assert.ok(route.length>0,[id,u,v,hull,chart.height(x,z)].join())
  assert.ok(route.every((q,i)=>channel(chart,route[i-1]||s,q,need,.5)),hull)
  act('route',{route});act('pilot')
  assert.ok(!s.anchor&&s.pilot&&s.sail===3)
  act('passage')
  for(let i=0;i<9000&&s.pilot;i++)advance(w,1)
  assert.ok(s.anchor&&range(s,port)<maxDock,[id,hull,s.x,s.z,range(s,port)].join(' '))
  assert.equal(s.hp,hp)
 }
})

test('a shallow bar on the very first leg is passable only with enough water for this hull',()=>{
 const chart={...blue,height:(x,z)=>x>5&&x<11&&Math.abs(z)<11?-.92:-9}
 const shallow=plot(chart,pier,end,hulls.mackinaw),deep=plot(chart,pier,end,hulls.crown)
 assert.ok(shallow.length)
 assert.ok(deep.length>1)
 for(const [path,h] of [[shallow,hulls.mackinaw],[deep,hulls.crown]])
  assert.ok(path.every((q,i)=>channel(chart,path[i-1]||pier,q,draught(h),.25)))
 assert.deepEqual(plot(chart,{...pier,x:6,hull:'swift'},end),[])
 assert.deepEqual(plot(chart,pier,{x:8,z:0}),[])
 const t=fixture(chart),{w,s,act}=t
 launch(t)
 Object.assign(s,{x:0,z:0,yaw:Math.PI/2,anchor:true})
 const hp=s.hp
 act('route',{route:[end]});act('pilot');act('passage')
 advance(w,100)
 assert.ok(s.anchor&&!s.pilot&&s.x<=5)
 assert.equal(s.hp,hp)
})

test('the lookout marks shoals and the approach to a struck ship slows inside the ring',()=>{
 const chart={...blue,height:(x,z)=>z< -94?-1:-12},t=fixture(chart),{w,s,f}=t
 launch(t)
 Object.assign(s,{x:0,z:0,yaw:0,speed:16,passage:true,warp:20,anchor:false})
 const e=enemy(f,0,-63);e.lock=0;e.struck=true;e.rig=10;e.hp=15
 const mate=join(w,2);mate.ship=s;mate.travel=null
 act(w,mate,'station',{job:'watch'})
 advance(w,1)
 assert.equal(s.approach,e.id);assert.ok(s.speed<5);assert.equal(s.passage,false)
 assert.equal(s.spotted.ship,e.id);assert.ok(s.spotted.shoal.z< -94)
 s.yaw=Math.PI;advance(w,1);assert.ok(!s.approach)
 act(w,mate,'station',{job:'watch'});assert.ok(!s.spotted)
})

test('shot is counted, bought by the lot, filled on arrival and handed over with a prize',()=>{
 const t=fixture(),{s,act,p,w}=t
 assert.deepEqual(s.mag,{chain:12,grape:12,hot:9})
 act('shot',{kind:'chain'});assert.equal(p.gold,28)
 s.mag={chain:0,grape:12,hot:2}
 act('shot',{kind:'round'});act('shot',{kind:'__proto__'});assert.equal(p.gold,28)
 act('shot',{kind:'chain'});assert.equal(s.mag.chain,4);assert.equal(p.gold,25)
 assert.equal(refillCost(s),6+9)
 act('shot',{kind:'all'});assert.deepEqual(s.mag,{chain:12,grape:12,hot:9});assert.equal(p.gold,28-3-6-9)
 // A short purse buys what it can, and nothing puts her in debt.
 s.mag={chain:0,grape:0,hot:0};p.gold=7
 act('shot',{kind:'all'});assert.ok(p.gold>=0&&p.gold<3&&s.mag.chain===8)
 // What she carries she still has when she comes in, unless she was told to fill up.
 launch(t);s.mag={chain:1,grape:1,hot:1};p.gold=100;s.active=false;s.port='west'
 launch(t);assert.deepEqual(s.mag,{chain:1,grape:1,hot:1})
 act('fire',{bank:'left'});s.ready={left:0,right:0,deck:0,stern:0}
 const foe=enemy(t.f);foe.mag={chain:4,grape:0,hot:9};s.mag={chain:11,grape:3,hot:8}
 defeat(w,foe,s,true);assert.deepEqual(s.mag,{chain:12,grape:4,hot:9})
 // Another hull has the lockers of another hull, and the same shot in them.
 s.fit.hold='locker';s.mag.chain=12;act('shot',{kind:'chain'})
})

test('a fast helm builds and sheds turn gradually and the anchor has a stopping distance',()=>{
 const t=fixture(),{s,act,w}=t;launch(t)
 Object.assign(s,{speed:18,canvas:1,sail:3})
 act('helm',{helm:1,oars:0});advance(w,2)
 const early=s.turn
 advance(w,3);act('helm',{helm:1,oars:0});advance(w,5)
 assert.ok(early>0&&early<s.turn*.5&&Math.abs(s.heel)>.12)
 const high=s.turn
 act('helm',{helm:0,oars:0});advance(w,4)
 assert.ok(s.turn>high*.25)
 advance(w,9);assert.ok(s.turn<high*.12)
 s.speed=18;act('anchor');advance(w,35)
 assert.ok(s.speed>1)
 advance(w,59);assert.ok(s.speed<.12)
})

test('pilot takeover at 33 knots keeps way even with a course behind and no anchor to raise',()=>{
 const t=fixture(),{s,act,w}=t;launch(t)
 Object.assign(s,{speed:17,canvas:1,sail:3,yaw:0,anchor:false})
 act('route',{route:[{x:0,z:230}]});act('pilot')
 assert.equal(w.log.at(-1),'Pilot engaged.')
 advance(w,1);assert.ok(s.speed>15&&s.z<-1)
})

test('a ship on a sandbank backs off it, and cannot be driven further on',()=>{
 // Ahead of her a flat bank with less water than she needs, and deep water a length behind.
 for(const flat of [0,.03]){
  const t=fixture({...blue,height:(x,z)=>z>9?-9:-.1-Math.max(0,z)*flat}),{act,s,w}=t
  launch(t)
  const start=specs(s).L*.1;Object.assign(s,{x:0,z:start,yaw:0,sail:0,speed:0,aground:true,anchor:true})
  for(let i=0;i<20;i++){act('helm',{helm:0,oars:1});advance(w,1)}
  assert.ok(s.z>start-.5,'rowed up the bank')
  for(let i=0;i<150;i++){act('helm',{helm:.1,oars:-1});advance(w,1)}
  assert.ok(!s.aground,'still on the bank');assert.ok(s.z>start+9,'only got to '+s.z.toFixed(1))
 }
})

test('a pursuit follows the chosen ship and clears when the hunter turns away',()=>{
 const t=fixture(),{s,w,f}=t
 launch(t);w.helms.get(s.id).calm=0
 Object.assign(s,{hull:'brig',x:1500,z:0,anchor:true,speed:0})
 supply(s)
 const e=enemy(f,1620)
 Object.assign(e,{lock:0,name:'The Long Account',company:5})
 advance(w,1)
 assert.equal(pursuer(s,f.enemies),e)
 assert.equal(pursuer({...s,id:7},f.enemies),null)
 s.shroud=10;advance(w,1)
 assert.equal(pursuer(s,f.enemies),null)
 s.shroud=0;advance(w,1)
 assert.equal(pursuer(s,f.enemies),e)
 e.shy=50;e.from=pier;advance(w,1)
 assert.equal(pursuer(s,f.enemies),null)
})

test('Two packets rubbing on the quarter keep making way without either helm reversing',()=>{
 const t=fixture(),{s,w,act}=t
 launch(t)
 const p=join(w,2),b=p.ship
 for(const q of [s,b]){
  Object.assign(q,{hull:'packet',active:true,anchor:false,grace:1e8,hp:459,rating:459})
  q.fit.frame='iron'
 }
 // The keels touch to within a rounding error on the eastern crossing.
 Object.assign(s,{x:27072.270576161773,z:910.8922015398202,yaw:-1.631267338948767,speed:17.417,sway:-.642,turn:.018,rudder:.1,sail:3,canvas:1})
 Object.assign(b,{x:27066.610209094837,z:893.6205439131213,yaw:-2.7489646839165367,speed:.834,sway:.29,turn:-.225,rudder:-1,sail:1,canvas:1/3})
 const x=s.x
 for(let i=0;i<30;i++){
  act('helm',{helm:.1,oars:0})
  navyAction(w,p,{op:'helm',rev:b.rev,helm:-1,oars:0})
  advance(w,1)
 }
 assert.ok(x-s.x>10)
 assert.ok(range(s,b)>30)
})

test('A raider gaining on two ships gives up after two minutes without a hit',()=>{
 const t=fixture(),{s,w,f}=t
 launch(t)
 const mate=join(w,2).ship
 for(const q of [s,mate]){
  Object.assign(q,{hull:'brig',active:true,x:1500,z:q===s?0:60,victories:2,anchor:true,speed:0,grace:1e8})
  supply(q)
  w.helms.get(q.id).calm=0
 }
 const e=enemy(f,1900)
 Object.assign(e,{lock:0,name:'Red Reeve',company:1,yaw:-Math.PI/2})
 for(let i=0;i<=8;i++){
  w.w.time=i*15
  Object.assign(e,{x:1900-i*26,z:i%2?60:0})
  tickNavy(w)
  if(i<8)assert.equal(e.chasing,i%2?mate.id:s.id)
 }
 assert.equal(e.chasing,0)
 assert.equal(e.tactic,'Breaking off')
 assert.ok(e.quiet&&!e.aimAt)
 assert.equal(w.log.filter(t=>t.includes('Bring her round')).length,2)
 advance(w,80)
 assert.ok(Math.abs(e.yaw+Math.PI/2)>.2)
 f.enemies=[]
 w.w.time=839
 s.grace=mate.grace=s.ambush=mate.ambush=-1
 tickNavy(w)
 assert.equal(f.enemies.length,0)
 assert.equal(chase(w,mate),false)
 w.w.time=840
 assert.equal(chase(w,s),true)
})

test('A Tern can let the smuggler pass or open fire, even after winning prizes',()=>{
 for(const victories of [0,6]){
  const t=fixture(),{w,s,f,act}=t
  launch(t)
  Object.assign(s,{victories,x:1700,z:0,anchor:true,ambush:-1,grace:-1})
  w.helms.get(s.id).calm=0
  advance(w,1)
  const [e]=f.enemies
  assert.ok(e.smuggler&&e.quiet&&!e.chasing)
  assert.ok(w.log.some(t=>t.includes('Fire to fight or sail past')))
  Object.assign(e,offset(s,0,-130))
  advance(w,24)
  assert.equal(w.log.filter(t=>t.includes('The Tea Thief')).length,1)
  assert.ok(!e.chasing&&!f.shots.length&&s.hp===s.rating)
  act('fire',{bank:'deck',target:{x:e.x,z:e.z}})
  advance(w,2)
  assert.equal(e.chasing,s.id)
 }
})

test('Only the ship that takes up the smuggler gets the horn and the call to quarters',()=>{
 const heard=[],d=new Director({emit:k=>heard.push(k),bark:(who,cue)=>heard.push(cue),warm(){}})
 const {p,s,f,w}=fixture(),e=enemy(f,240),listen=()=>d.sea({p,w:w.w},s,w.w.time)
 Object.assign(e,{smuggler:true,quiet:true})
 assert.equal(listen(),null)
 e.tactic='Turning away'
 listen()
 e.quiet=false;e.chasing=2;e.tactic='Closing'
 listen()
 f.enemies=[]
 listen()
 assert.deepEqual(heard,[crewKey('enemy',0)])
 f.enemies=[e]
 listen()
 heard.length=0
 e.chasing=s.id
 assert.equal(listen(),'sea')
 listen()
 assert.deepEqual(heard,['horn','quarters','hail'])
})

test('One pursuer through smoke, then clear water even when the next patrol arrives early',()=>{
 const t=fixture(),{s,w,f}=t
 launch(t);w.helms.get(s.id).calm=0
 Object.assign(s,{hull:'brig',x:1500,z:0,anchor:true,speed:0})
 supply(s)
 const a=enemy(f,1650),b=enemy(f,1700)
 Object.assign(a,{lock:0,name:'Red Reeve',company:1})
 Object.assign(b,{lock:0,id:-22,name:'The Turncoat',company:4})
 for(let i=0;i<=12;i++){
  w.w.time=i*10
  s.shroud=i===12?5:0
  tickNavy(w)
  assert.equal(a.chasing,i===12?0:s.id)
  assert.ok(!b.chasing&&!b.aimAt)
 }
 assert.equal(a.tactic,'Breaking off')
 assert.ok(w.log.some(t=>t.includes('out of breath')))
 s.shroud=0
 f.enemies=[b]
 s.pursuit=structuredClone(s.pursuit)
 for(const time of [839,840,1199,1200]){
  w.w.time=time
  tickNavy(w)
  assert.equal(b.chasing,time===1200?s.id:0)
 }
})

test('the first bearing clears the headland and advances without setting the pilot',()=>{
 const chart=loadAtlas(),s={active:true,x:-22102.51,z:-364.73,hull:'swift',route:[]},need=draught(hulls.swift)
 assert.equal(channel(chart,s,shore,need),false)
 const path=pinCourse(chart,s,shore)
 assert.ok(path.length>1&&range(path.at(-1),shore)<100)
 assert.ok(path.every((q,i)=>channel(chart,path[i-1]||s,q,need)))
 assert.equal(pinCourse(chart,{...s,x:s.x+.3},{...shore}),path)
 const next=pinCourse(chart,{...s,...path[0]},shore)
 assert.equal(next[0],path[1])
 assert.deepEqual(pinCourse(chart,s,path[1]).at(-1),path[1])
 assert.deepEqual(pinCourse(chart,s,null),[])
 assert.deepEqual(s.route,[])
 s.route=[{x:-16900,z:1250}]
 assert.deepEqual(pinCourse(chart,s,shore),path)
 assert.equal(pinCourse(chart,{...s,pilot:true},shore),s.route)
 assert.equal(pinCourse(chart,s,null),s.route)
})

test('the anchor cue catches a narrow shoal and a pin at speed but rests at anchor',()=>{
 const s={x:0,z:0,yaw:0,speed:14},h=hulls.swift,pin={x:0,z:-45}
 const reef={height:(x,z)=>Math.abs(z+36)<2?-draught(h)+.1:-10}
 assert.equal(brakeCue(reef,s,h),'Shoals ahead')
 assert.equal(brakeCue(blue,s,h,pin),'Destination close')
 assert.equal(brakeCue(blue,s,h,{...pin,z:-150}),'')
 assert.equal(brakeCue(blue,{...s,speed:3},h,pin,pin),'Destination close')
 assert.equal(brakeCue(reef,{...s,speed:3},h,pin),'')
 assert.equal(brakeCue(reef,{...s,anchor:true},h,pin),'')
})

test('backing out of Button Bay restores the route to Still Water as soon as the keel clears',()=>{
 const chart=loadAtlas(),pin=chart.ports.find(h=>h.id==='west')
 const s={active:true,id:2,hull:'swift',x:-19778.455,z:-711.185,route:[]}
 assert.deepEqual(pinCourse(chart,s,pin),[])
 const deep={...s,x:-19790.969,z:-703.906}
 assert.ok(range(s,deep)<15)
 assert.ok(pinCourse(chart,deep,pin).length>1)
 assert.deepEqual(pinCourse(chart,s,pin),[])
})

test('after a bow strike the raider backs clear and comes round for another broadside',()=>{
 const t=fixture(),{act,w,s,f}=t
 launch(t);act('anchor');s.z=-1500;f.seq=2;act('challenge')
 const e=f.enemies[0]
 Object.assign(e,{company:2,x:s.x+1,z:s.z+10,yaw:0,speed:0,anchor:false,ramAt:w.w.time})
 let backed=false,clear=false,returned=false
 for(let i=0;i<420&&s.active;i++){
  advance(w,1)
  if(e.oars<0&&e.speed<0)backed=true
  if(range(e,s)>50)clear=true
  if(clear&&e.tactic==='Turning guns'&&e.aimAt>w.w.time)returned=true
 }
 assert.ok(backed&&clear&&returned)
})

test('passage leaves the anchor down until the neighbouring ship clears',()=>{
 const t=fixture(),{w,s,act}=t,other=join(w,2).ship
 launch(t)
 Object.assign(s,{anchor:true,sail:0})
 Object.assign(other,{active:true,x:s.x+100,z:s.z})
 act('passage')
 assert.ok(s.anchor&&!s.passage)
 assert.match(w.log.at(-1),/160 m/)
 other.x+=100
 act('passage')
 assert.ok(s.passage&&!s.anchor)
})

test('Builder, sailcloth and carving follow a hull through refits',()=>{
 assert.deepEqual(Object.values(hulls).map(h=>h.tier),[1,1,2,2,3,4,4,4,5,5,5,5,6,6,6,6,6,7,7,7])
 const port={id:'oak',people:['elf','human'],x:0,z:0},s=vessel(1,port)
 assert.equal(s.fit.paint,'elf')
 assert.equal(vessel(2,port,'liner').fit.paint,'dwarf')
 const d=design(s)
 Object.assign(d.fit,{paint:'orc',sail:'check',prow:'human'})
 assert.equal(estimate(s,d).cost,0)
 assert.deepEqual(estimate(s,d).fit,d.fit)
 assert.deepEqual(specs(s),specs({...s,fit:d.fit}))
 for(const slot of ['paint','sail','prow'])assert.equal(estimate(s,{...d,fit:{...d.fit,[slot]:'constructor'}}),null)

})

test('the carpenter takes one set of ribs from the hold after the kits run out',()=>{
 const t=fixture(),{w,s,act}=t
 launch(t);advance(w,1)
 s.hp=10;s.kits=0;s.goods.ribs=1
 act('repair')
 assert.equal(s.repair,10)
 assert.equal(s.goods.ribs,0)
 advance(w,101)
 assert.ok(Math.abs(s.hp-10-specs(s).hp*.5)<.2)
})

test('the pilot stops short of the floating market on the run in to Hammer Point',()=>{
 const w=new World(),p=w.add('t','Tern'),s=p.ship
 p.shipless=false;helm(p);w.action(p,{type:'navy',op:'depart',port:s.port,rev:s.rev});settle(w,s)
 const port=w.atlas.ports.find(q=>q.id==='cairn')
 w.w.time=356335
 Object.assign(s,{x:-30382.9,z:3797.4,yaw:-2.55,speed:13,canvas:1,sail:3,pilot:true,route:[{x:-30397,z:3820},port]})
 const hp=s.hp
 for(let i=0;i<95&&s.pilot;i++)w.tick()
 assert.ok(s.anchor&&!s.pilot)
 assert.equal(s.hp,hp)
 assert.equal(s.speed,0)
})

test('a pilot holds normal speed past traffic and resumes the requested passage in open water',()=>{
 const w=new World(),p=w.add('a','Marin'),chart=w.atlas,port=id=>chart.ports.find(o=>o.id===id)
 w.w.time=1800
 const s=p.ship=vessel(p.id,port('west'),'skiff')
 p.travel=null
 Object.assign(s,{active:true,anchor:false,yaw:.5})
 act(w,p,'route',{route:plot(chart,s,port('drift'),specs(s))})
 act(w,p,'pilot')
 let slowed=false,resumed=false
 for(let i=0;i<1800&&s.pilot;i++){
  if(!s.passage&&!slowed)act(w,p,'passage')
  const engaged=s.passage
  advance(w,1)
  if(!engaged)continue
  if(!s.passage)assert.fail('passage cancelled '+w.w.time)
  if(trafficNear(w,s).some(q=>range(q,s)<145)){
   assert.equal(s.warp,1)
   if(!slowed){
    act(w,p,'passage')
    assert.ok(!s.passage)
    act(w,p,'passage')
    assert.ok(s.passage&&s.warp===1)
   }
   slowed=true
  }
  if(slowed&&s.warp>2){resumed=true;break}
 }
 assert.ok(slowed&&resumed)
})

test('the Tea Thief answers a stationary bow mount before striking her colours',()=>{
 const t=fixture(),{w,s,f,act}=t
 launch(t)
 Object.assign(s,{x:1700,z:0,anchor:true,ambush:-1,grace:-1})
 w.helms.get(s.id).calm=0
 advance(w,1)
 const [e]=f.enemies
 assert.ok(e.smuggler)
 Object.assign(e,offset(s,0,-159),{yaw:Math.PI-.14})
 const before=s.hp
 let tell,hit,shots=0
 for(let i=0;i<320&&!boardable(e)&&e.hp>0;i++){
  if(s.ready.deck<=w.w.time&&range(e,s)<180){
   act('fire',{bank:'deck',target:offset(e,0,-range(s,e)*e.speed/specs(s).gun.v)})
   shots++
  }
  advance(w,1)
  if(e.aimAt>w.w.time)tell??=w.w.time
  if(s.hp<before)hit??=w.w.time
 }
 assert.ok(hit>tell+1,'the smuggler must give warning and get a shot home')
 assert.ok(shots>5&&boardable(e),'the bow alone must still be able to win')
})

test('sail handling belongs to the hand on the wheel, with two independent choices',()=>{
 const t=fixture(),{act,p,s}=t
 launch(t)
 setRank(p,'sailing',100)
 choose(p,'holdHeading');choose(p,'reefFast')
 Object.assign(s,{sway:2,speed:1.2,rudder:.6,turn:.2,trim:30})
 act('anchor')
 assert.deepEqual([s.sway,s.speed,s.rudder,s.turn],[0,0,0,0])
 act('anchor');assert.equal(s.trim,null)
 act('anchor');s.canvas=0;act('canvas',{sail:3});assert.equal(s.canvas,.5)
 act('canvas',{sail:1});assert.equal(s.canvas,1/3)
 act('canvas',{sail:0});assert.equal(s.canvas,0)
 choose(p,'backWater',true);choose(p,'oarStart',true)
 s.canvas=.7;act('helm',{helm:0,oars:-1});assert.equal(s.canvas,0)
 s.turn=.6;act('anchor');assert.equal(s.turn,.6)
 act('helm',{helm:0,oars:1});assert.equal(s.sail,1)
})
test('only travel toward a mark teaches navigation, and idle time teaches neither skill',()=>{
 const t=fixture(),{act,w,p,s}=t
 launch(t)
 Object.assign(s,{speed:0,canvas:0,sail:0,anchor:true})
 advance(w,60)
 assert.deepEqual(p.growth.xp,{})
 act('canvas',{sail:3})
 s.route=[offset(s,0,-8000)]
 advance(w,100)
 assert.ok(p.growth.xp.navigation>0)
 assert.equal(p.growth.xp.navigation,p.growth.xp.sailing)
 s.route=[offset(s,0,8000)]
 const before=p.growth.xp.navigation
 advance(w,200)
 assert.ok(p.growth.xp.sailing>before)
 assert.ok((p.growth.xp.navigation-before)<5)
 assert.equal(rank(p,'sailing'),2)
})
test('a wreck needs a long hook at 55 m and pays out just once, with the chosen supplies',()=>{
 for(const chain of [true,false]){
  const t=fixture(),{p,s,act,f}=t
  launch(t)
  Object.assign(s,{kits:0,flood:4,rig:70,mag:{chain:0,grape:0,hot:0}})
  f.wrecks.push({id:33,x:s.x+55,z:s.z,pay:3})
  act('loot');assert.equal(f.wrecks.length,1)
  setRank(p,'salvaging',100);choose(p,chain?'wreckChain':'wreckGrape');choose(p,chain?'wreckDress':'wreckBar')
  act('loot');act('loot')
  assert.equal(f.wrecks.length,0)
  assert.deepEqual([s.kits,s.rig,s.flood],[1,82,0])
  assert.deepEqual([s.mag.chain,s.mag.grape],chain?[2,0]:[0,2])
  assert.deepEqual([p.goods.cloth,p.goods.ribs,p.goods[chain?'dressing':'bar']],[1,1,chain?2:1])
 }
})
test('a trained carpenter uses the right stock once and never spends on a sound hull',()=>{
 const t=fixture(),{p,s,act}=t
 launch(t);t.w.w.province={builds:[]}
 setRank(p,'shipwright',100);choose(p,'hullPlug');choose(p,'ironPatch')
 Object.assign(s,{kits:0,anchor:true,speed:0,hp:specs(s).hp,rig:100})
 Object.assign(p.goods,{cloth:2,wood:6,bar:1})
 act('repair');assert.equal(p.goods.wood,6)
 s.rig=60;s.flood=8;act('repair');assert.equal(p.goods.cloth,0);assert.equal(s.flood,0)
 s.repair=0;s.hp=10;act('repair');act('repair')
 assert.equal(p.goods.wood,0);assert.equal(s.hp,20);assert.equal(p.goods.bar,1)
 choose(p,'rigSplice',true);s.repair=0;act('repair')
 assert.equal(p.goods.bar,0);assert.equal(s.rig,80)
 choose(p,'seaWood',true);s.anchor=false;s.speed=5;p.goods.wood=6;s.repair=0
 act('repair');assert.equal(p.goods.wood,0)
 s.repair=0;s.goods.ribs=1;s.hp=1;act('repair')
 assert.equal(s.hp,specs(s).hp/2)
})
test('a paid fitting packs a spare kit, changing back to an owned one does not',()=>{
 const {p,s,act}=fixture(),d=design(s)
 setRank(p,'shipwright',100)
 d.fit.rig='lateen';act('refit',{design:d})
 const kits=s.kits
 act('refit',{design:d})
 assert.equal(kits,s.kits+1)
})
test('the pilot reads a selected course with alternative sounding and landmark notes',()=>{
 const {p,s}=fixture(),chart={...blue,lonlat:()=>({lat:1,lon:1}),nearest:()=>pier}
 Object.assign(s,{x:0,z:0,speed:5,yaw:0})
 const q={x:300,z:-200},a={x:300,z:0},read=()=>chartInfo(s,q,chart,[a,q],p)
 assert.doesNotMatch(read(),/Out /)
 setRank(p,'navigation',100);choose(p,'pinKeel');choose(p,'pinShoal')
 const card=read()
 for(const label of ['Out 056°','2 min','m clear','Back 236°','Right 90°','Least sampled 15.0 m','Approach 000°','Turn 90° at mark 1'])assert.ok(card.includes(label),label+card)
 choose(p,'pinPort',true);choose(p,'pinLeg',true)
 assert.match(read(),/to West.*Longest/)
 assert.doesNotMatch(read(),/m clear|sampled/)
})
test('the hand that takes an adrift crate earns salvage and keeps the pegs once',async()=>{
 const {tickDrift}=await import('../server/drift.js')
 const w=new World(),p=w.add('worker','Pine')
 setRank(p,'salvaging',45);const before=p.growth.xp.salvaging
 w.w.time=2.5;p.travel.swim=true
 w.w.province.drift=[{x:p.travel.x,z:p.travel.z,k:'crate',t:10}]
 tickDrift(w);tickDrift(w)
 assert.equal(p.goods.peg,2);assert.equal(p.growth.xp.salvaging,before+55)
})

test('a helmsman makes an hour of passages under canvas from a standing start',t=>{
 const trip=fixture(),{w,p,s,act}=trip
 launch(trip)
 act('canvas',{sail:3})
 const marks=[{x:0,z:-1800},{x:1800,z:-1800},{x:1800,z:0},{x:0,z:0}]
 let leg=0
 for(let second=1;second<=3600;second++){
  if(range(s,marks[leg%4])<75)leg++
  const mark=marks[leg%4],angle=Math.atan2(mark.x-s.x,s.z-mark.z)-s.yaw
  act('helm',{helm:Math.max(-1,Math.min(1,Math.atan2(Math.sin(angle),Math.cos(angle))*2)),oars:0})
  advance(w,10)
  if([60,600,1800,3600].includes(second))t.diagnostic(JSON.stringify({second,leg,metres:Math.round(s.total),rank:rank(p,'sailing'),xp:p.growth.xp.sailing}))
 }
 assert.ok(leg>=4)
 assert.equal(rank(p,'sailing'),13)
 assert.ok(p.growth.xp.sailing<=3600)
})
