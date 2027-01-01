import assert from 'node:assert/strict'
import {test} from 'node:test'
import {buildStart,starts} from '../server/starts.js'
import {World} from '../server/world.js'
import {tickTransport} from '../server/transport.js'
import {ahead,driverOf,fitsOnLand} from '../shared/transport.js'
import {bond,earshot} from '../shared/saddle.js'
import {checkIce} from '../server/ice.js'
import {yearStartFor} from '../shared/season.js'

const people=['Rowan','Iris'].map(name=>({key:name.toLowerCase(),name}))
const gap=(v,q)=>Math.hypot(v.x-q.x,v.z-q.z)
function stable(month=7){
 const world=buildStart(starts.get('bridle'),people),{w,atlas}=world,[p,r]=world.active.values()
 w.yearStart=yearStartFor(w.time,month,7);checkIce(world)
 const [h,k]=Object.values(w.province.vehicles)
 const act=(op,other={},who=p)=>world.action(who,{type:'transport',op,id:h.id,...other})
 const step=n=>{for(let i=0;i<n;i++){w.time+=.1;tickTransport(world)}}
 assert.ok(fitsOnLand(atlas,w.province,h,{...h},true))
 return {p,r,h,k,w,act,step,world}
}
test('stable name is cleaned, belongs to one owner, persists across a return and keeps its coat',()=>{
 const {p,r,h,act,world}=stable()
 act('nameHorse',{name:'<>'});assert.ok(!p.mount)
 act('nameHorse',{name:'<Bramble>   Hollow'})
 assert.equal(h.name,'Bramble Hollow')
 r.kin=[p.id];r.travel={...p.travel}
 act('nameHorse',{name:'Somebody'},r);act('feedHorse',{},r)
 assert.equal(h.name,'Bramble Hollow');assert.equal(r.goods.grain,4)
 act('take',{},r);assert.equal(r.travel.ride,h.id)
 act('callHorse');assert.ok(!h.coming)
 const back=new World(JSON.parse(JSON.stringify(world.save()))),owner=back.add('rowan','Rowan')
 assert.equal(owner.mount,h.id)
 assert.equal(back.w.province.vehicles[h.id].look.coat,'chestnut')
 assert.equal(back.w.province.vehicles[h.id].name,h.name)
})
test('care and real riding build trust. No benefit to tapping twice, renaming, or galloping in place',()=>{
 const {p,h,w,act,step}=stable()
 act('nameHorse',{name:'Rush'})
 const initial=bond(h)
 act('brushHorse');act('brushHorse');step(37);act('brushHorse')
 assert.equal(bond(h),initial+10)
 act('feedHorse');step(38);act('feedHorse')
 assert.equal(p.goods.grain,3);assert.equal(bond(h),initial+25)
 act('nameHorse',{name:'Rushing'})
 act('take');assert.ok(driverOf(h,[p]))
 const before=bond(h)
 for(let i=0;i<8;i++){w.time+=.2;act('move',{x:h.x,z:h.z,y:h.y,yaw:h.yaw,v:9})}
 assert.equal(bond(h),before)
 for(let i=0;i<10;i++){w.time+=.2;act('move',{...ahead(h,-1),y:h.y,yaw:h.yaw,v:-5})}
 assert.ok(bond(h)>before)
 assert.ok(earshot(h)>30)
 step(400);assert.ok(bond(h)>before)
})
for(const month of [1,7])test('turns, comes when called and comes to a stop within riding distance in month '+month,()=>{
 const {p,h,act,step}=stable(month)
 act('nameHorse',{name:'Mallow'})
 Object.assign(p.travel,ahead(h,-18))
 act('callHorse');assert.ok(!h.coming)
 Object.assign(p.travel,ahead(h,-8))
 step(8);act('callHorse')
 const where={...h}
 step(4);assert.ok(h.coming);assert.ok(gap(h,where)<1)
 step(80);assert.equal(h.v,0);assert.ok(!h.coming)
 assert.ok(gap(p.travel,h)<2.5)
 act('take');assert.equal(p.travel.ride,h.id)
})
test('the owner can stop a call, and a second rider cannot whistle the first horse away',()=>{
 const {p,r,h,k,act,step}=stable()
 act('nameHorse',{name:'Beech'})
 act('nameHorse',{id:k.id,name:'Larch'},r)
 Object.assign(p.travel,ahead(h,-10))
 act('callHorse');step(15);act('callHorse')
 const at={...h}
 step(15);assert.equal(gap(at,h),0)
 assert.equal(r.mount,k.id)
})
