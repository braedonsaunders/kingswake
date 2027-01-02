import {test} from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts} from '../server/starts.js'
import {World} from '../server/world.js'
import {tickFlocks} from '../server/flocks.js'
import {tickCompanions} from '../server/companions.js'
import {checkIce} from '../server/ice.js'
import {iceMargin} from '../shared/ice.js'
import {walkable} from '../shared/lakeside.js'
import {gate,countIn,pairPrice} from '../shared/pens.js'
import {keeperOf} from '../shared/yardTalk.js'
import {district} from '../shared/streets.js'
import {bid,counter} from '../shared/livestock.js'
import {yearStartFor} from '../shared/season.js'
import {roadAt} from '../shared/roads.js'

const players=[{key:'rowan',name:'Rowan'},{key:'iris',name:'Iris'}]
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function crossing(){
 const world=buildStart(starts.get('flock'),players),{atlas,w}=world,v=w.province
 const [p,r]=world.active.values(),q=p.travel,b=v.builds.find(b=>b.kind==='sheepfold')
 const act=(op,more={},who=p)=>world.action(who,{type:'livestock',op,id:b.id,count:b.herd?.n||0,...more})
 const step=(n=1)=>{for(let i=0;i<n;i++){w.time+=.1;tickCompanions(world);tickFlocks(world)}}
 return {world,w,v,atlas,p,r,q,b,act,step}
}

for(const dog of [false,true])test('January into the fold '+(dog?'with a working dog':'on foot alone'),()=>{
 const {world,w,v,atlas,p,q,r,b,act,step}=crossing()
 const heads=p.flock.heads.map(h=>h.id)
 assert.ok(p.flock.heads.every(h=>iceMargin(atlas,h.x,h.z)>.09))
 assert.equal(heads.length,6)
 assert.equal(p.kin.includes(r.id),true)
 if(!dog)delete p.companion
 act('fold');assert.ok(!b.herd)
 let worked=false
 for(let i=0;i<142;i++){
  if(dog&&i===10)world.action(p,{type:'companion',op:'whistle'})
  if(q.z>b.z+8)assert.ok(walkable(atlas,q,q.x,q.z-.285,v))
  step()
  if(p.companion?.v>1)worked=true
 }
 assert.equal(worked,dog)
 assert.equal(countIn(p.flock,b),6)
 for(const a of p.flock.heads)for(const o of p.flock.heads)if(a!==o)assert.ok(dist(a,o)>.43)
 act('fold')
 assert.equal(b.herd.n,6);assert.ok(!p.flock)
 assert.deepEqual(b.herd.heads.map(h=>h.id),heads)
 act('fold');assert.equal(b.herd.n,6)
 w.time+=1201
 const hold=v.holds[0],stock=v.hearths[hold.id].stock,before=stock.cloth||0
 act('drive');assert.ok(!b.herd)
 assert.ok(stock.cloth>before)
 act('drive');assert.deepEqual(p.flock.heads.map(h=>h.id),heads)
 r.travel={...q};act('drive',{},r);assert.ok(!r.flock)
 const saved=new World(JSON.parse(JSON.stringify(world.save())))
 assert.deepEqual(saved.add('rowan','Rowan').flock,p.flock)
})
test('settled stock cannot be counted, sold, or taken from somebody else twice',()=>{
 const {p,q,r,b,act,step}=crossing()
 Object.assign(q,gate(b))
 act('fold');assert.ok(!b.herd)
 const heads=p.flock.heads
 for(const [i,h] of heads.entries())Object.assign(h,{x:q.x+(i-2)*1.1,z:q.z+2,y:q.y})
 act('fold',{count:3});assert.ok(!b.herd)
 act('fold');assert.equal(b.herd.n,6)
 r.travel={...q};r.kin=[];r.name='Outsider'
 act('drive',{},r);assert.equal(b.herd.n,6);assert.ok(!r.flock)
 act('drive');step(46)
 assert.equal(p.flock.heads.length,6)
 assert.ok(p.flock.heads.some(h=>dist(q,h)>4))
})
test('a clan mate can turn the flock from the flank, and grain is paid for once',()=>{
 const {p,q,r,step,act}=crossing()
 const first=p.flock.heads[0]
 Object.assign(r.travel,{x:first.x-3,z:first.z,yaw:Math.PI/2})
 const x=first.x
 step(22)
 assert.ok(first.x>x+1)
 act('grain',{head:first.id});assert.equal(p.goods.grain,5)
 Object.assign(q,{x:first.x+2.3,z:first.z})
 act('grain',{head:first.id})
 assert.equal(p.goods.grain,4);assert.ok(p.flock.feed)
 act('grain',{head:first.id});assert.equal(p.goods.grain,4);assert.equal(p.flock.feed,0)
})
test('a keeper sells a walking pair even without an owned pen. The whole pair must arrive',()=>{
 const hits=[]
 const world=buildStart(starts.get('litter'),players,e=>{if(e.type==='shoreHit')hits.push(e)}),{w,atlas}=world,[p]=world.active.values()
 const b=district(atlas,atlas.ports.find(o=>o.id==='bell')).pens.find(o=>o.kind==='sheepfold')
 const send=op=>world.action(p,{type:'livestock',op,from:b.id,count:2,keeper:keeperOf(b).name})
 p.travel=gate(b)
 const before=p.gold
 hits.length=0
 send('trail');send('trail')
 assert.equal(p.gold,before-pairPrice(b.kind,b.id))
 assert.equal(p.flock.heads.length,2)
 const a=p.flock.heads[0]
 a.x+=22;send('deliver');assert.ok(p.flock)
 a.x-=22;send('deliver');send('deliver')
 assert.ok(!p.flock);assert.equal(p.gold,before-pairPrice(b.kind,b.id)+2*bid(b))
 assert.equal(w.province.builds.length,0)
 assert.deepEqual(hits.map(e=>e.sound),['coin','baa','coin'])
 for(const e of hits.filter(e=>e.sound==='coin'))assert.ok(!e.only&&dist(e.at,counter(b))<.01)
})
test('refuse a weak plate and come ashore intact on thaw',()=>{
 const {world,p,w,q,atlas,step}=crossing()
 const [h]=p.flock.heads
 p.flock.heads=[h]
 const x=-31232,z=2471
 let edge=43
 while(edge<57&&iceMargin(atlas,x,z+edge)>.09)edge+=.1
 assert.ok(edge<57)
 Object.assign(h,{x,z:z+edge-.67,yaw:Math.PI})
 Object.assign(q,{x,z:h.z-2,yaw:Math.PI})
 const before=h.z
 step(15)
 assert.equal(h.z,before);assert.ok(h.balk)
 w.yearStart=yearStartFor(w.time,7,7);checkIce(world);step()
 assert.ok(!atlas.water(h.x,h.z));assert.ok(!atlas.water(p.companion.x,p.companion.z))
})
test('July traffic follows a real road in the direction of a grain carrier',()=>{
 const {world,w,atlas,p,q,step}=crossing()
 w.yearStart=yearStartFor(w.time,7,7);checkIce(world)
 delete p.companion
 const road=roadAt(-31295,2438),a=road.yaw
 const at=(d,k=0)=>{
  const x=road.x+Math.sin(a)*d+Math.cos(a)*k,z=road.z-Math.cos(a)*d+Math.sin(a)*k
  return {x,z,yaw:a,y:atlas.height(x,z)}
 }
 p.tool='grain'
 const heads=p.flock.heads
 for(const [i,h] of heads.entries())Object.assign(h,at(2+Math.floor(i/2)*1.4,i%2?-.68:.68))
 const start={...heads[0]}
 for(let i=0;i<70;i++){Object.assign(q,at(8+i*.2));step()}
 assert.ok(dist(start,heads[0])>9)
 assert.ok(heads.every(h=>roadAt(h.x,h.z)?.edge<1))
})

for(const [kind,animal] of [['byre','cow'],['henHouse','hen'],['pigsty','pig']])test('walk a pair of '+animal+'s home and keep their identities',()=>{
 const {p,b,act,atlas,step}=crossing()
 delete p.flock
 const yard=atlas.ports.flatMap(port=>district(atlas,port).pens).find(o=>o.kind===kind)
 const send=(op,yard)=>act(op,{from:yard.id,count:2,keeper:keeperOf(yard).name})
 p.travel={...gate(yard),yaw:0};p.gold=200
 send('trail',yard)
 const heads=p.flock.heads
 assert.equal(heads.length,2)
 assert.ok(heads.every(h=>h.kind===animal))
 step(6);assert.ok(heads.some(h=>h.v>0))
 const wrong=district(atlas,atlas.ports.find(o=>o.id==='bell')).pens.find(o=>o.kind==='sheepfold')
 function arrive(pen){
  p.travel=gate(pen)
  for(const [i,h] of p.flock.heads.entries())Object.assign(h,{x:p.travel.x+i*2,y:p.travel.y,z:p.travel.z+2})
 }
 arrive(wrong);send('deliver',wrong);assert.ok(p.flock)
 arrive(b);act('fold');assert.ok(!b.herd)
 b.kind=kind;act('fold')
 assert.equal(b.herd.n,2)
 assert.ok(!p.flock)
 act('drive')
 assert.deepEqual(p.flock.heads.map(h=>[h.kind,h.id]),heads.map(h=>[animal,h.id]))
 arrive(yard);send('deliver',yard)
 assert.ok(!p.flock)
 assert.equal(p.gold,200-pairPrice(kind,yard.id)+2*bid(yard))
})
