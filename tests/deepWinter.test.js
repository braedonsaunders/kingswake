import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {yearStartFor} from '../shared/season.js'
import {iceHeight,iceMargin} from '../shared/ice.js'
import {expedition} from '../server/expedition.js'
import {checkIce,freezeIn} from '../server/ice.js'
import {tickConditions} from '../server/conditions.js'
import {fair,iceRoads,winterWild,roadStops} from '../shared/winter.js'

function winter(x=-21920,z=480){
 const world=new World(),{w,atlas:t}=world,p=world.add('one','One')
 w.time=680;w.yearStart=yearStartFor(w.time,1,9)
 p.travel={x,y:iceHeight,z,yaw:0,pitch:0,steps:0};p.district=''
 checkIce(world)
 return {world,w,t,p,v:w.province,q:p.travel}
}
test('a soaking lasts a minute in the wind and a shared snow bank dries both walkers',()=>{
 const {world,q,p,v}=winter(),clock={}
 q.swim=true;tickConditions(world,p,.5,clock);q.swim=false
 assert.equal(p.wet,66)
 world.still.add(p.id);tickConditions(world,p,99,clock);world.still.clear()
 assert.equal(p.wet,66)
 tickConditions(world,p,22,clock);assert.ok(p.chill>60)
 p.tool='shovel';world.action(p,{type:'snow'})
 assert.equal(v.banks.length,1)
 const friend=world.add('two','Two')
 Object.assign(friend,{travel:{...q,x:q.x+1},district:'',chill:80,wet:44})
 for(const o of [p,friend]){
  tickConditions(world,o,8,{})
  assert.equal(o.chill,0);assert.equal(o.wet,0)
 }
 q.x+=12;(v.holds??=[]).push({x:q.x+399,z:q.z})
 world.action(p,{type:'snow'})
 assert.notEqual(v.banks[0].x,q.x)
})
test('the spruce roads run over sound ice between cuts and the market trades only in season',()=>{
 const {t,w,v,p,q,world}=winter(fair.x,fair.z)
 for(const line of iceRoads)for(const [j,[x,z]] of line.entries()){
  if(!j)continue
  const [u,r]=line[j-1],n=Math.ceil(Math.hypot(x-u,z-r)/6)
  for(let i=0;i<=n;i++){
   const a=u+(x-u)*i/n,b=r+(z-r)*i/n
   assert.ok(winterWild(t,v,a,b,9)&&iceMargin(t,a,b)>.1)
  }
 }
 p.goods.fish=2
 const trade=()=>world.action(p,{type:'snow',trade:true})
 trade();assert.equal(p.goods.peasoup,1)
 q.z+=5;trade();q.z-=5
 w.yearStart=yearStartFor(w.time,7,1);trade()
 assert.equal(p.goods.fish,1)
})

test('a warned crew can anchor, camp together or wait aboard for dawn',()=>{
 const {world,t,w,p,v}=winter(),s=p.ship
 w.time=1450;w.yearStart=yearStartFor(w.time,12,6)
 Object.assign(s,{x:8500,z:0,active:true,anchor:false})
 const other=world.add('two','Two'),crew=[p,other]
 for(const a of crew)Object.assign(a,{travel:null,ship:s})
 checkIce(world)
 const until=n=>{
  while(w.time<n){freezeIn(world,s,crew);w.time+=.1}
 }
 until(1598)
 assert.ok(!s.boundUntil)
 s.anchor=true;until(1600)
 s.anchor=false;until(1660)
 assert.ok(!s.boundUntil)
 w.time=1450
 until(1650)
 assert.equal(s.boundUntil,2650)
 assert.equal(p.froze,other.froze)
 assert.equal(v.floes.length,1)
 expedition(world,p,{op:'land'})
 assert.ok(iceMargin(t,p.travel.x,p.travel.z)>0)
 assert.ok(v.floes[0].camp)
 const camp=v.floes[0].camp
 Object.assign(p.travel,{x:camp.x,z:camp.z})
 p.chill=52;tickConditions(world,p,.5,{})
 assert.equal(p.chill,0)
 w.time=2651;checkIce(world)
 assert.equal(p.travel,null)
 assert.ok(s.cutUntil>w.time&&s.active&&!s.boundUntil)
 assert.equal(v.floes.length,0)
 s.anchor=false;w.time=1450;until(1700)
 assert.ok(!s.boundUntil)
})

test('the brazier, the roadside huts and a return home all end a chill',()=>{
 const {world,t,p,q,v}=winter(fair.x,fair.z)
 const warm=()=>{p.chill=80;tickConditions(world,p,.5,{});assert.equal(p.chill,0)}
 warm()
 const hut=[...roadStops(q,1000)].find(o=>o.hut)
 Object.assign(q,{x:hut.x+8*hut.dx,z:hut.z+8*hut.dz})
 assert.ok(iceMargin(t,q.x,q.z)>.12)
 warm()
 q.x+=80
 ;(v.holds??=[]).push({x:q.x,z:q.z,owner:p.id})
 warm()
})
