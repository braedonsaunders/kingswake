import {roadLines,roadAt,wagonDistance} from '../shared/roads.js'
import {journeys,station} from '../shared/wayfarers.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {vehicle} from '../shared/transport.js'
import {ends,endById,offerAt,reachable,haulHere,regular,freight,room} from '../shared/haulage.js'
import {trunks} from '../shared/trunks.js'
const trip=(kind='buggy')=>{
 const said=[],world=new World(null,m=>said.push(m)),{w,atlas}=world,p=world.add('a'.repeat(64),'Rowan'),f=world.add('b'.repeat(64),'Iris');w.time=700
 for(const o of [p,f]){o.shipless=false;o.ship.active=false;o.district='';o.travel=null}
 w.province.enemies=[]
 const stand=(o,e)=>{o.travel={x:e.x,z:e.z,y:atlas.height(e.x,e.z),yaw:0,pitch:0,steps:0}}
 const v=vehicle(++w.serial,kind,p.id,{x:0,z:0,y:0,yaw:0});w.province.vehicles[v.id]=v
 const park=e=>Object.assign(v,{x:e.x+7,z:e.z+5,v:0}),act=(op,o=p)=>{said.length=0;world.action(o,{type:'haul',op});return said.filter(m=>m.only===o.id).map(m=>m.text).join(' | ')}
 return {world,w,atlas,p,f,v,stand,park,act,said}
}
// Exercise real delivery points before adding temporary mill counters.
const existing=ends.slice()
const offers=existing.map(e=>[e,reachable(null,e.id)])
test('a load at an existing gate or livery has a genuine return road',()=>{
 const chart=new World().atlas
 assert.ok(offers.filter(([,list])=>list.length).length>=8)
 for(const [e,list] of offers){
  const o=offerAt(chart,700,{},e.id)
  if(!list.length){assert.equal(o,null);continue}
  assert.ok(list.includes(o.to))
  assert.ok(reachable(chart,o.to).includes(e.id))
  assert.equal(o.km,Math.round(wagonDistance(e,endById.get(o.to))/100)/10)
 }
})
// Exercise a larger set of counters on both sides of the river.
const counters=[]
for(const j of journeys)if(j.role==='carrier'&&j.length>3100&&counters.length<40){
 for(let d=300;d<j.length-100;d+=2200){
  const {x,z}=station(j,d,0)
  if(roadAt(x,z)?.bridge)continue
  const id='mill.'+roadLines[j.road].class+'.'+j.road+'.'+d
  const e={id,x,z,name:id,deals:['flour','shingles','oats']}
  ends.push(e);endById.set(id,e);counters.push(e)
 }
}
const mill=counters.find(e=>e.id.startsWith('mill.king.'))
test('the counters on the wagon roads find loads by land and the mill sends flour',()=>{
 const {atlas,p}=trip();assert.ok(ends.length>25,ends.length);const goods=new Set()
 let none=0
 for(const e of counters){
  const near=reachable(atlas,e.id);if(!near.length){none++;continue}
  assert.ok(!near.includes(e.id))
  for(let d=0;d<8;d++){const o=offerAt(atlas,d*2400+700,p,e.id);assert.ok(o&&o.to!==e.id&&o.pay>5&&o.pay<140,JSON.stringify(o));if(e===mill)goods.add(o.k)}
 }
 assert.ok(none<4,none+' have nowhere to send to');assert.ok(goods.has('flour'))
 for(const kind of ['horse','buggy','carriage'])for(const k in freight){const n=room(kind,k);assert.ok(n>0&&n*freight[k].weight<=trunks[kind].weight,kind+' '+k)}
 assert.equal(offerAt(atlas,700,p,mill.id,'unknown'),null)
})
test('a load is taken to its door, paid once, and there is another to take back',()=>{
 const {atlas,w,p,v,stand,park,act}=trip();stand(p,mill)
 assert.equal(act('load'),'');assert.ok(!p.haul,'not without a cart')
 park(mill);const o=offerAt(atlas,w.time,p,mill.id,'buggy');assert.match(act('load'),/^Loaded /)
 assert.equal(p.haul.to,o.to);assert.equal(v.load.n,o.n);assert.equal(p.waypoint.x,endById.get(o.to).x)
 assert.equal(act('load'),'');assert.equal(act('unload'),'','not where it came from')
 const to=endById.get(o.to),gold=p.gold;stand(p,to);assert.equal(act('unload'),'','not without the cart')
 park(to);v.v=3;assert.equal(act('unload'),'','not while it rolls');v.v=0
 assert.match(act('unload'),/^Delivered /);assert.equal(p.gold,gold+o.pay);assert.ok(!p.haul&&!v.load&&!p.waypoint)
 assert.equal(act('unload'),'');assert.equal(p.gold,gold+o.pay)
 const back=offerAt(atlas,w.time,p,to.id,'buggy');assert.ok(back.back);assert.equal(back.to,mill.id)
 act('load');stand(p,mill);park(mill);act('unload');assert.equal(p.hauls[mill.id],1);assert.equal(regular(p,mill.id),.05)
 p.hauls[mill.id]=40;assert.equal(regular(p,mill.id),.3)
})
test('a clan friend who came along is paid too, and somebody who only stands there is not',()=>{
 for(const kin of [true,false]){
  const {world,p,f,stand,park,act}=trip();if(kin){world.w.clans=[{id:++world.w.serial,name:'Two',lead:p.id,with:[p.id,f.id],asked:[]}]}p.kin=kin?[f.id]:[];f.kin=kin?[p.id]:[]
  stand(p,mill);park(mill);act('load');const {pay,to}=p.haul,e=endById.get(to),gold=f.gold;stand(p,e);stand(f,{x:e.x+4,z:e.z});park(e);act('unload')
  assert.equal(f.gold,gold+(kin?pay:0))
 }
})
test('a cart that is gone, another load, and a save read back leave nobody stuck',()=>{
 const {world,w,atlas,p,v,stand,park,act}=trip();stand(p,mill);park(mill);act('load')
 const again=new World(JSON.parse(JSON.stringify(world.save()))),q=again.add('a'.repeat(64),'Rowan');assert.deepEqual(q.haul,p.haul);assert.deepEqual(again.w.province.vehicles[v.id].load,v.load)
 const other=ends.find(e=>e.id!==p.haul.to&&e.id!==mill.id&&reachable(atlas,e.id).length);stand(p,other);park(other)
 assert.ok(haulHere(atlas,w,p,p.travel).instead);act('load');assert.equal(p.haul.from,other.id);assert.equal(v.load.k,p.haul.k)
 delete w.province.vehicles[v.id];const two=vehicle(++w.serial,'horse',p.id,{x:other.x+4,z:other.z,y:0,yaw:0});w.province.vehicles[two.id]=two
 assert.match(act('load'),/^Loaded /);assert.equal(p.haul.ride,two.id)
})

test('a new load follows the wagon road but a saved load keeps its quoted price',()=>{
 const chart=new World().atlas,from=mill,p={id:1}
 const o=offerAt(chart,700,p,from.id,'buggy'),to=endById.get(o.to),d=wagonDistance(from,to)
 assert.ok(Number.isFinite(d))
 assert.equal(o.km,Math.round(d/100)/10)
 assert.equal(o.seconds,Math.round(d/7.14))
 assert.equal(o.pay,Math.round(4+.0052*o.n*freight[o.k].weight*d/1000))
 p.haul={from:o.from,to:o.to,k:o.k,n:o.n,ride:1,pay:31}
 const w={province:{vehicles:{1:{...to,v:0}}}}
 assert.equal(haulHere(chart,w,p,to).haul.pay,31)
})
