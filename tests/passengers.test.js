import {rigs} from '../shared/iceFleet.js'
import {checkIce} from '../server/ice.js'
import {yearStartFor} from '../shared/season.js'
import {windAt} from '../shared/navy.js'
import {iceHeight} from '../shared/ice.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {travelSeat,vehicle,seats} from '../shared/transport.js'
import {driver} from './driver.mjs'
import {rideOffer} from '../src/rideInput.js'
const act=(w,p,op,v)=>w.action(p,{type:'transport',op,id:v.id})
function setup(kind){
 const w=new World(),p=w.add('rowan','Rowan'),q=w.add('fern','Fern')
 const v=vehicle(++w.w.serial,kind,p.id,{x:-22445,z:-536,yaw:-1.79,y:w.atlas.height(-22445,-536)})
 if(rigs[kind]){
  w.w.time=680;w.w.yearStart=yearStartFor(w.w.time,1,7);checkIce(w)
  if(kind==='steam')v.fuel=60
  Object.assign(v,{tier:rigs[kind].first+2,onIce:true,x:-23000,z:850,y:iceHeight,yaw:windAt(w.w.time).yaw})
 }
 w.w.province.vehicles[v.id]=v
 for(const x of [p,q])x.travel={x:v.x,y:v.y,z:v.z+2,yaw:0,pitch:0}
 act(w,p,'take',v);act(w,q,'passenger',v)
 return {w,p,q,v}
}
for(const kind of Object.keys(seats))test(kind+' riders sit independently of the driver, cannot drive, and keep their seat when the driver leaves',()=>{
 const {w,p,q,v}=setup(kind)
 assert.partialDeepStrictEqual(q.travel,travelSeat(v,1))
 const others=[]
 for(let i=1;i<=seats[kind].length;i++){
  const other=w.add('friend'+i,'Friend '+i)
  other.travel={x:v.x,y:v.y,z:v.z+2,yaw:0,pitch:0}
  act(w,other,'passenger',v)
  if(i===seats[kind].length)assert.ok(!other.travel.ride)
  else{assert.deepEqual(other.travel,travelSeat(v,i+1));others.push(other)}
 }
 const me=driver(w,p);me.go({go:1,turn:.14},12)
 assert.ok(v.v>1)
 const x=v.x
 w.action(q,{type:'transport',op:'move',id:v.id,x:x+1,y:v.y,z:v.z,yaw:0,v:4})
 assert.equal(v.x,x)
 assert.partialDeepStrictEqual(q.travel,travelSeat(v,1))
 const speed=v.v
 for(const other of others)w.remove(other)
 assert.equal(v.v,speed)
 me.go({brake:true},20)
 act(w,p,'stop',v);assert.ok(!p.travel.ride)
 assert.partialDeepStrictEqual(q.travel,travelSeat(v,1))
 act(w,q,'stop',v);assert.ok(!q.travel.ride)
})
test('no spare seat on a horse',()=>{
 for(const k of ['horse'])assert.ok(!setup(k).q.travel.ride)
})
test('a passenger takes the reins of their clan’s carriage once the driver has gone, and nobody else’s',()=>{
 const {w,p,q,v}=setup('buggy')
 act(w,q,'reins',v);assert.ok(q.travel.passenger,'somebody is driving')
 act(w,p,'stop',v);assert.ok(!p.travel.ride)
 act(w,q,'reins',v);assert.ok(q.travel.passenger,'it is not theirs')
 p.kin=[q.id];q.kin=[p.id];w.w.clans=[{id:900,name:'Two',lead:p.id,with:[p.id,q.id],asked:[]}]
 act(w,q,'reins',v);assert.partialDeepStrictEqual(q.travel,travelSeat(v));assert.ok(!q.travel.passenger)
 const x=v.x;driver(w,q).go({go:1,turn:0},8);assert.notEqual(v.x,x)
})

test('the owner sees a shared vehicle in use until the driver steps down',()=>{
 const owner={id:1},rider={id:2,kin:[1],travel:{ride:7}},g={p:owner,players:[owner,rider]}
 const sent=[],offer=kind=>rideOffer(g,{id:7,owner:1,kind,v:0},kind,(type,m)=>sent.push(m.op))
 for(const kind of ['horse']){
  const full=offer(kind)
  assert.match(full.text,/In use/)
  full.go()
 }
 offer('carriage').go()
 delete rider.travel.ride
 offer('horse').go()
 g.p=rider
 offer('horse').go()
 assert.deepEqual(sent,['passenger','take','take'])
 g.p={id:3}
 assert.match(offer('horse').text,/Privately owned/)
})
