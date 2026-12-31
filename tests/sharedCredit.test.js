import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {hitAnimal} from '../server/hunt.js'
import {defeat} from '../server/navy.js'
import {found} from '../server/holds.js'
import {wounded,beside} from '../server/together.js'
import {spotBeast,tickPlaces} from '../server/places.js'
import {herds,activeHerd,roam} from '../shared/wildlife.js'
import {nearbyGrove} from '../shared/grove.js'
import {sites} from '../shared/sites.js'
const {hypot}=Math
const heard=(w,p)=>{const out=[];const emit=w.emit;w.emit=e=>{if(!e.only||e.only===p.id)out.push(e);return emit.call(w,e)};return out}
function pair(clan=true){
 const world=new World(),p=world.add('a','Ada'),q=world.add('b','Bo'),far=world.add('c','Cy')
 if(clan)world.w.clans=[{id:900,name:'Two',lead:p.id,with:[p.id,q.id,far.id],asked:[]}]
 return {world,p,q,far}
}
const stand=(world,p,x,z)=>{p.travel={x,z,y:world.atlas.height(x,z),yaw:0,pitch:0,steps:0};p.district='';p.hp=100}
function deer(world,p,skip=0){
 const t=world.atlas
 // Set the crossfire in an inland clearing with room to bolt north or south.
 for(const h of herds(t,-18000,4900,3400)){
  if(h.kind!=='deer'||!activeHerd(h,world.w))continue
  const at=roam(t,h,0,world.w.time)
  if(nearbyGrove(t.source,at.x,at.z,45).some(n=>Math.abs(n.x-at.x)<1.5)||skip-->0)continue
  stand(world,p,at.x+15,at.z)
  for(let i=0;i<20;i++){world.tick(.1);const e=world.marches.hunt.animals[h.id+'/0'];if(e)return {e,h}}
 }
}
test('a wounded deer breaks out from between two hunters, and stops where it got to',()=>{
 for(const n of [0,2,4]){
  const {world,p,q}=pair(),{e}=deer(world,p,n),from={x:e.x,z:e.z}
  stand(world,q,e.x-14,e.z);hitAnimal(world.marches,e,p,21)
  const gone=()=>hypot(e.x-from.x,e.z-from.z)
  for(let i=0;i<30;i++)world.tick(.1)
  assert.ok(gone()>18,'after three seconds: '+gone())
  for(let i=0;i<70;i++)world.tick(.1)
  const at=gone();assert.ok(at>30,'after ten: '+at)
  for(let i=0;i<60;i++)world.tick(.1)
  assert.ok(gone()>at-3,'does not walk home at once');assert.equal(e.hp,19);assert.equal(world.w.province.tracks[e.id],e)
  assert.ok(!('hands' in e))
 }
})
test('both hunters are told about the deer they brought down',()=>{
 const {world,p,q}=pair(false),{e}=deer(world,p);stand(world,q,e.x-14,e.z)
 const a=heard(world,p),b=heard(world,q)
 hitAnimal(world.marches,e,p,21);hitAnimal(world.marches,e,q,21)
 assert.equal(e.hp,0)
 for(const list of [a,b])assert.equal(list.filter(m=>/Search the body/.test(m.text)).length,1)
})
test('a creature seen by one is in the book of everybody beside them',()=>{
 const {world,p,q,far}=pair(),{h}=deer(world,p),at=roam(world.atlas,h,0,world.w.time)
 for(const [x,z] of [[8,0],[0,8],[-8,0],[0,-8]]){stand(world,p,at.x+x,at.z+z);spotBeast(world,p,{herd:h.id});if(p.beasts.length)break;stand(world,q,at.x+x+3,at.z+z)}
 p.beasts=[];q.beasts=[];stand(world,q,p.travel.x+3,p.travel.z);stand(world,far,at.x+900,at.z)
 spotBeast(world,p,{herd:h.id});assert.deepEqual(p.beasts,['deer']);assert.deepEqual(q.beasts,['deer']);assert.deepEqual(far.beasts,[])
 world.w.clans=[];q.beasts=[];p.beasts=[];spotBeast(world,p,{herd:h.id});assert.deepEqual(q.beasts,[],'a stranger finds their own')
})
test('a landmark is found once by both',()=>{
 const {world,p,q}=pair(),s=sites.find(s=>!s.small&&!s.way&&!s.secret&&world.atlas.height(s.x,s.z)>0)
 stand(world,p,s.x,s.z);stand(world,q,s.x+20,s.z);const b=heard(world,q)
 for(let i=0;i<25;i++)tickPlaces(world,world.w.time+=.1)
 assert.ok(p.sights.includes(s.id));assert.equal(q.sights.filter(k=>k===s.id).length,1);assert.equal(b.filter(m=>m.type==='sight'&&m.id===s.id).length,1)
})
test('ships that fought together divide what a prize pays',()=>{
 const {world,p,q,far}=pair(),e={id:-7,x:p.ship.x+40,z:p.ship.z,yaw:0,hp:0,name:'Back Pay',hull:p.ship.hull,fit:{...p.ship.fit},crew:4,mag:{}}
 for(const o of [p,q,far]){o.ship.active=true;o.ship.x=p.ship.x;o.ship.z=p.ship.z}
 far.ship.x+=4000
 for(const o of [p,q,far])wounded(e,o.id)
 const gold=()=>[p,q,far].map(o=>o.gold),was=gold(),b=heard(world,q),wins=q.ship.victories
 defeat(world,e,p.ship);const now=gold().map((n,i)=>n-was[i])
 assert.ok(now[0]>0&&Math.abs(now[0]-now[1])<=1,now+'');assert.equal(now[2],0);assert.equal(q.ship.victories,wins+1)
 assert.ok(b.some(m=>/Back Pay sunk with Ada/.test(m.text)))
})
test('crowns taken in a camp are paid to everybody of the company who was there',()=>{
 const {world,p,q,far}=pair();stand(world,p,-5930,1865);stand(world,q,-5926,1865);stand(world,far,-4000,1865)
 const was=[p,q,far].map(o=>o.gold);world.marches.spoils({id:'none',name:'Camp',rank:2,x:-5930,z:1865,reward:{food:2}},p)
 const got=[p,q,far].map((o,i)=>o.gold-was[i]);assert.equal(got[0],got[1]);assert.ok(got[1]>0);assert.equal(got[2],0)
 assert.equal(beside(world,p).length,1)
})
test('a fire lit together is the first fire of both, and of nobody across the lake',()=>{
 const {world,p,q,far}=pair();for(const o of [p,q,far])o.first={s:1};q.first.s=0
 stand(world,p,-4220,1890);stand(world,q,-4214,1890);stand(world,far,-9000,1890)
 const h=found(world,p,{id:77,x:-4220,z:1890})
 assert.equal(p.first.s,2);assert.deepEqual(q.first,{s:2,owed:true,h:h.id});assert.equal(far.first.s,1)
})
