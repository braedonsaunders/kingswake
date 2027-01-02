import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {prizeHull} from '../server/flotilla.js'
import {trafficNear,damageBoat} from '../server/marine.js'
import {settle} from '../server/navy.js'
import {helm} from './helm.js'
import {moorage} from '../shared/works.js'
import {outpostError} from '../shared/lakeside.js'
import {gangway,dockStep} from '../shared/gangway.js'
import {delivery,passage,floatable,fitsPier} from '../shared/flotilla.js'
import {district} from '../shared/streets.js'
import {harbours} from '../shared/harbours.js'
import {range,specs,vessel,design,offset} from '../shared/navy.js'
function start(){
 const notices=[],w=new World(undefined,m=>{if(m.type==='notice')notices.push(m.text)}),p=w.add('1','One')
 p.shipless=false;p.gold=2000;p.travel=null;p.atYard=true;w.w.time=575
 p.ship.plans={trader:{hull:'trader',fit:p.ship.fit}}
 return {w,p,s:p.ship,v:w.w.province,notices}
}
const refit=(w,p,hull,name)=>w.action(p,{type:'navy',op:'refit',design:{hull,fit:p.ship.fit,name},rev:p.ship.rev})
const fleet=(w,p,op,s)=>w.action(p,{type:'fleet',op,uid:s.uid})
const swim=(p,x=p.ship.x-60,z=p.ship.z+12)=>{p.travel={x,z,y:-.5,steps:0,yaw:1.57,pitch:0,swim:true,depth:0};p.atYard=false}
const restart=w=>new World(JSON.parse(JSON.stringify(w.save())))
test('loading paid hulls happens once, including the original cutter, without cloning the hold',()=>{
 const {p,w,s}=start()
 delete p.ships;delete p.nextHull;delete s.uid
 Object.assign(s,{hull:'trader',name:'Jenny',owned:['trader','brig','brig','silk'],plans:{brig:{...design(s),hull:'brig',name:'Jack'}}})
 s.goods.fish=143
 const again=restart(w),third=restart(again),q=third.add('1','One')
 assert.deepEqual(q.ships.map(o=>o.hull),['swift','brig']);assert.equal(q.ships[1].name,'Jack')
 assert.equal(q.ship.goods.fish,143)
 assert.ok(q.ships.every(o=>o.goods.fish===0&&Number.isFinite(o.x+o.z)))
 assert.equal(new Set([q.ship,...q.ships].map(o=>o.uid)).size,3)
})
test('each hull keeps its own fittings, ammo, wear and cargo. Unselected ships remain visible after logout',()=>{
 const {p,w,s}=start(),uid=s.uid
 s.hp=82;s.goods.fish=65;s.mag.chain=1
 refit(w,p,'trader','Dancer')
 assert.equal(s.hull,'trader');assert.notEqual(s.uid,uid)
 assert.equal(s.goods.fish,0);s.goods.wood=13
 const gold=p.gold
 refit(w,p,'swift','Daybreak')
 assert.equal(s.uid,uid);assert.equal(s.hp,82);assert.equal(s.mag.chain,1);assert.equal(s.goods.fish,65)
 assert.equal(p.ships.length,1);assert.equal(p.ships[0].goods.wood,13);assert.equal(p.gold,gold)
 const prize=vessel(-2,w.atlas.ports[0],'brig');prize.name='Jenny'
 assert.ok(prizeHull(w,p,prize));assert.equal(p.ships.length,2)
 const snap=w.snap();assert.ok(!snap.players[0].ships)
 assert.ok(snap.w.province.berths.every(o=>!o.goods&&Number.isFinite(o.heel+o.rudder+o.speed+o.x+o.z)))
 w.remove(p)
 assert.equal(w.snap().w.province.berths.length,3)
})
test('a swimmer calls a spare, finds her alongside, still there after a restart, climbs the ladder and casts off where she stopped',()=>{
 const {w,p}=start()
 refit(w,p,'trader','Dancer');swim(p)
 const s=p.ships[0],from={...s},q=w.add('2','Two')
 q.shipless=false;swim(q,p.travel.x,p.travel.z)
 fleet(w,q,'send',s);assert.ok(!s.eta)
 fleet(w,p,'take',s);assert.ok(!p.travel.aboard)
 fleet(w,p,'send',s)
 assert.ok(!s.eta&&range(from,s)>3)
 const next=restart(w),r=next.add('1','One'),other=r.ships[0]
 assert.equal(other.x,s.x)
 assert.ok(other.waiting&&range(other,r.travel)<5)
 const end={...other}
 fleet(next,r,'take',other)
 assert.equal(r.ship.uid,end.uid);assert.ok(r.travel.aboard&&!r.ship.active)
 helm(r);next.action(r,{type:'navy',op:'depart',rev:r.ship.rev})
 assert.ok(r.ship.active);settle(next,r.ship)
 assert.ok(range(r.ship,end)<.01)
})
test('enemies, an occupied ship, and a wreck block recall. The wreck remains at sea for everyone',()=>{
 const {p,w,v,s,notices}=start()
 refit(w,p,'trader','Dancer');swim(p)
 const o=p.ships[0]
 v.enemies.push({...p.travel,hp:10})
 fleet(w,p,'send',o);assert.ok(!o.eta);assert.match(notices.at(-1),/enemies/)
 v.enemies.pop()
 const q=w.add('2','Two');q.own=q.ship;q.ship=s
 fleet(w,p,'send',o);assert.ok(!o.eta)
 q.ship=q.own;delete q.own
 const target=trafficNear(w,o).find(t=>t.key==='m'+o.id)
 assert.ok(target);damageBoat(w,q,{s:target,x:o.x,z:o.z},999)
 fleet(w,p,'send',o);assert.ok(!o.eta);assert.match(notices.at(-1),/free within two minutes/)
 assert.equal(gangway(w.atlas,v,o),null)
})
test('long passage fits within two minutes and stays in deep water',()=>{
 const {w,s}=start(),a=w.atlas,r=passage(a,s,{...a.ports.find(o=>o.id==='elm'),yaw:0},0)
 assert.ok(r&&r.secs<=120)
 for(let i=0;i<=1200;i++)assert.ok(floatable(a,delivery(r,i*r.secs/1200),specs(s)))
})
test('a town can build several real piers. Recall fills a free berth with a gangway and respects size',()=>{
 const {w,p,v,s}=start(),a=w.atlas
 v.holds=[{x:-16217,z:-2207,id:1,name:'Nest',grade:2,owner:p.id}]
 for(const [x,z,r] of [[-16268,-2142,0],[-16208,-2240,2],[-16175,-2242,2]]){
  const b={id:v.builds.length+2,x,z,r,kind:'harbour'}
  assert.ok(!outpostError(v,a,b))
  v.builds.push({...b,...moorage(b,a),done:true})
 }
 const piers=harbours(v)
 assert.equal(piers.length,3)
 assert.ok(!fitsPier(a,piers[1],{...s,hull:'frigate'}))
 refit(w,p,'trader','Dancer')
 const spare=p.ships[0]
 assert.ok(piers.some(o=>o.id===spare.port))
 const pier=piers.find(o=>o.id!==spare.port&&fitsPier(a,o,s))
 assert.ok(pier)
 p.atYard=false;p.travel={x:pier.own.x,z:pier.own.z,y:pier.own.y,steps:0,yaw:0,pitch:0}
 fleet(w,p,'send',s)
 assert.ok(s.port!==spare.port&&s.port.startsWith('own.'))
 for(const ship of [spare,s])assert.ok(gangway(a,v,ship).foot)
 const d=gangway(a,v,spare),uid=spare.uid
 Object.assign(p.travel,d.foot);p.walkCredit=2
 const q={...p.travel}
 for(let i=1;i<50&&!q.aboard;i++){
  const t=offset(spare,d.side*(d.outer-.14*i),d.along)
  dockStep(d,q,t.x,t.z,false);w.w.time+=.05
  w.action(p,{type:'expedition',op:'move',x:q.x,z:q.z,yaw:q.yaw,pitch:0})
 }
 assert.equal(p.ship.uid,uid)
 assert.ok(p.travel.aboard)
 assert.ok(range(q,p.travel)<.01)
})

test('a swimmer at Still Water can call an anchored Tern off the beach at Button Bay',()=>{
 const {w,p,s,notices}=start()
 swim(p,-22616.686,-331.498)
 Object.assign(s,{active:true,anchor:true,yaw:1.043978,x:-19778.455,z:-711.185})
 assert.ok(!floatable(w.atlas,s,specs(s)))
 fleet(w,p,'send',s)
 assert.ok(!s.active&&s.waiting,notices.at(-1))
 assert.ok(floatable(w.atlas,s,specs(s))&&range(s,p.travel)<6)
})

test('a recall cannot back across a spit of land',()=>{
 const {s}=start()
 Object.assign(s,{active:true,anchor:true,x:0,z:0,yaw:0})
 const chart={ports:[],height:(x,z)=>z>=1&&z<=2?1:z<3?-1:-10,water:()=>true}
 assert.equal(passage(chart,s,{x:0,z:100,yaw:0},0),null)
})
test('an outside mooring leaves the Still Water pilot a way in from either approach',()=>{
 for(const [u,v,time] of [[-14,115,26938.1],[14,115,27071.6]]){
  const {w,p,s}=start(),port=w.atlas.ports.find(o=>o.id==='west')
  const d=district(w.atlas,port),{x,z}=d.world(u,v),spare=vessel(10002001,port,'swift')
  Object.assign(spare,{uid:spare.id,...d.world(6,40),yaw:d.yaw,waiting:true,rented:true,active:false,anchor:true})
  p.ships=[spare];w.w.time=time;p.atYard=false
  Object.assign(s,{hull:'heron',active:true,x,z,yaw:1.07281,anchor:true})
  const lake=restart(w),q=lake.add('1','One'),boat=q.ship
  assert.ok(q.ships[0].waiting&&range(spare,q.ships[0])>20)
  lake.action(q,{type:'navy',op:'dock',rev:boat.rev,port:'west'})
  assert.ok(boat.pilotage)
  for(let i=0;i<400&&boat.active;i++){
   lake.tick()
   assert.ok(range(q.ships[0],boat)>(specs(boat).B+specs(spare).B)/2)
  }
  assert.ok(!boat.active);assert.equal(boat.port,'west')
 }
})

test('a ship comes at once to a dock built on a far shore, however shut in the bay is',()=>{
 const {w,p,s,notices}=start()
 // Every metre of water between here and there is walled off.
 const h=w.atlas.height.bind(w.atlas),q={x:-22616,z:-331};swim(p,q.x,q.z)
 w.atlas.height=(x,z)=>Math.hypot(x-q.x,z-q.z)>60&&Math.hypot(x-q.x,z-q.z)<400?4:h(x,z)
 const at=performance.now();fleet(w,p,'send',s)
 assert.ok(range(s,p.travel)<30&&s.waiting,notices.at(-1));assert.ok(performance.now()-at<200)
})
