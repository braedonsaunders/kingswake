import {recipes} from '../shared/workshop.js'
import {warmAt} from '../shared/conditions.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {yearStartFor} from '../shared/season.js'
import {iceHeight} from '../shared/ice.js'
import {checkIce} from '../server/ice.js'
import {rigs,kitKey,patterns,rigSpeed} from '../shared/iceFleet.js'
import {towPlace,sailStep,towing} from '../shared/iceRig.js'
import {park,country,report} from '../shared/driving.js'
import {ahead,seats} from '../shared/transport.js'

function lake(kind){
 const game=new World(),{w,atlas}=game,p=game.add('rowan','Rowan'),r=rigs[kind],tier=r.first+2
 w.time=680;w.yearStart=yearStartFor(w.time,1,7);checkIce(game)
 const stand=q=>{p.shipless=false;p.district='';p.travel={y:iceHeight,yaw:0,pitch:0,steps:0,...q}}
 stand({x:-23000,z:850})
 const action=(op,a={})=>game.action(p,{type:'transport',op,...a})
 p.workshop={[kitKey(tier)]:1,[r.hut]:1}
 action('launch',{tier})
 const v=Object.values(w.province.vehicles).find(v=>v.kind===kind)
 assert.ok(v)
 const ground=country(atlas,w.province,{time:w.time})
 return {game,w,p,v,ground,action,stand}
}
for(const [kind,r] of Object.entries(rigs))test(r.name+' uses all three material grades and packs its own house',()=>{
 const {v,p,stand,action}=lake(kind),id=v.id
 for(let n=r.first;n<=r.first+2;n++){
  const cost=patterns()[kitKey(n)][3]
  for(const m of ['wood','metal','cloth'])assert.ok(cost[m+n]>0)
 }
 assert.equal(rigSpeed(v.tier,true),r.tow*.44704)
 assert.equal(rigSpeed(v.tier,false),r.fast*.44704)
 assert.equal(seats[kind].length,r.berths.length)
 stand(ahead(v,0,r.width+.85))
 action('hitch',{id});assert.ok(towing(v))
 const at=towPlace(v)
 action('bolt',{id});assert.ok(v.hut.bolted)
 assert.ok(Math.hypot(v.hut.x-at.x,v.hut.z-at.z)<.04)
 action('hitch',{id});assert.ok(towing(v))
 assert.equal(p.workshop[r.hut],0)
})
test('A reaching yacht warns, hikes, settles on release and costs four seconds if pushed over',()=>{
 const {v,w,ground,action,stand}=lake('yacht'),s=park(ground,v)
 stand(ahead(v,0,2))
 action('take',{id:v.id})
 const step=(draw,puff=11)=>{
  s.x=v.x;s.z=v.z
  sailStep(ground,s,{go:draw},.05,{yaw:Math.PI/2,speed:puff})
 }
 for(let i=0;i<200;i++)step(1)
 assert.ok(s.u>23&&s.hike>.85&&s.lift>.15&&!s.capsized)
 for(let i=0;i<15;i++)step(0)
 assert.ok(s.lift<.06&&s.u>20)
 for(let i=0;i<40&&!s.capsized;i++)step(1,14)
 assert.ok(s.capsized)
 action('move',report(v.id,s))
 assert.equal(v.rightAt,w.time+4)
 assert.equal(v.v,0)
})

test('Cutter slides under helm, bites on release and has only one bow swivel',()=>{
 const {ground,w,v,action,stand}=lake('cutter'),s=park(ground,v)
 s.u=rigSpeed(9,false)
 const wind={yaw:Math.PI/2,speed:10}
 for(let i=0;i<6;i++)sailStep(ground,s,{go:1,turn:1},.05,wind)
 assert.ok(Math.abs(s.w)>2)
 for(let i=0;i<15;i++)sailStep(ground,s,{go:1,turn:0},.05,wind)
 assert.ok(Math.abs(s.w)<.1)
 stand(ahead(v,0,2));action('take',{id:v.id})
 for(const yaw of [Math.PI,0,0,0])action('swivel',{yaw})
 assert.equal(w.fleet.shots.length,1)
 assert.equal(w.fleet.shots[0].kind,'bolt')
 const z=s.z
 for(let i=0;i<110;i++)sailStep(ground,s,{brake:true},.05,wind)
 assert.equal(s.u,0)
 assert.ok(z-s.z>58&&z-s.z<83)
})

test('A cold boiler cannot drive. Timber and charcoal give heat and thrust into the wind',()=>{
 const {game,ground,w,p,v,stand,action}=lake('steam')
 stand(ahead(v,0,2.4));action('take',{id:v.id})
 const s=park(ground,v),wind={yaw:Math.PI,speed:16}
 const step=()=>sailStep(ground,s,{go:1},.05,wind)
 step();assert.equal(s.u,0)
 action('move',{...report(v.id,s),v:7});assert.equal(v.v,0)
 p.goods.wood=1;action('stoke')
 assert.equal(p.goods.wood,0);assert.equal(v.fuel,60)
 p.workshop.forgeCoal=1;action('stoke')
 assert.equal(v.fuel,240);assert.equal(p.workshop.forgeCoal,0)
 p.goods.ammo=1;action('arm');action('swivel',{yaw:0})
 assert.equal(w.fleet.shots[0].kind,'round');assert.equal(p.goods.ammo,0)
 for(let i=0;i<8;i++)step()
 action('move',report(v.id,s));assert.ok(v.v>1&&v.fuel<240)
 assert.equal(game.w.province.vehicles[v.id],v)
})

test('The relic drives two independent swivels and three furnished bays on a single tow',()=>{
 const {v,w,action,stand,ground}=lake('dread')
 stand(ahead(v,0,3.1))
 action('hitch',{id:v.id});assert.equal(v.hut.furniture.filter(f=>f.kind==='cot').length,3)
 action('take',{id:v.id})
 for(let i=0;i<3;i++)action('swivel',{yaw:0})
 assert.deepEqual(w.fleet.shots.map(o=>o.i),[0,1])
 const s=park(ground,v)
 for(let i=0;i<280;i++)sailStep(ground,s,{go:1},.05,{yaw:Math.PI,speed:17})
 assert.equal(s.u,rigSpeed(15,true))
})

test('Every rig, house and kiln load keeps its own workshop output, separate from medicines',()=>{
 for(const [key,pattern] of Object.entries(patterns())){
  assert.deepEqual(recipes[key],pattern)
  assert.equal(Object.values(recipes).filter(r=>r[4]===key).length,1,key)
 }
 assert.equal(recipes.mixcharcoal[4],'charcoal')
 assert.equal(recipes.forgeCoal[0],'kiln')
})
test('The banked fire warms the whole crew and a cold boiler cannot propel the rig',()=>{
 const {game,p,v,w,action,stand}=lake('steam')
 stand(ahead(v,0,2.4));action('take',{id:v.id})
 const q=game.add('fern','Fern')
 q.travel={...ahead(v,0,-2.4),yaw:v.yaw,y:v.y};q.district=''
 game.action(q,{type:'transport',op:'passenger',id:v.id})
 assert.equal(q.travel.passenger,1)
 assert.equal(warmAt(w,q,game.atlas),false)
 p.goods.wood=1;action('stoke')
 assert.ok(warmAt(w,q,game.atlas))
 action('move',{...v,x:v.x+1,v:2})
 assert.ok(v.fuel<60)
})
