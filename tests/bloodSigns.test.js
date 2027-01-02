import test from 'node:test'
import assert from 'node:assert/strict'
import {bloodSigns,showingBlood} from '../src/bloodSigns.js'
import {pad} from '../src/pad.js'
import {oldBlood} from '../src/greatBeasts.js'
import {dens,gifts} from '../shared/greatBeasts.js'

test('a tap between frames reaches the lake exactly once',()=>{
 const sends=[],g={p:{blood:'holdnote'},mode:'play'}
 const keys=oldBlood(g,(k,o)=>sends.push([k,o]))
 keys.up(true);keys.up()
 assert.deepEqual(sends,[['blood',{tap:true}]])
 g.p.blood='packscent';keys.up(true)
 assert.deepEqual(sends[1],['blood',{howl:true}])
 g.mode='dialog';keys.up(true)
 assert.equal(sends.length,2)
})

test('the witness sees the same sign while the power lasts, with no gift of their own',()=>{
 const show=bloodSigns(),q={x:4,y:.15,z:-4,yaw:.31},eye={x:4,y:1.6,z:0}
 const p={id:1,travel:q},g={p:{id:2},players:[p],w:{province:{skiffs:{}}}}
 const crew=new Map([[1,{group:{position:q}}]])
 let n
 function count(...args){
  assert.ok(args.flatMap(a=>typeof a==="number"?[a]:Object.values(a)).every(Number.isFinite))
  n++
 }
 const mist={add:count,line:count}
 const check=(t,at=eye)=>{n=0;show(mist,g,crew,at,t);return n}
 const physical=['mistmire','lifeline','raftwood','borrowedstep','rootsnare']
 for(const {gift:key} of Object.values(dens)){
  if(!key||physical.includes(key))continue
  assert.ok(gifts[key])
  p.blood=key;p.untilBlood=11
  if(key==='hatchwing')q.fall={wings:11}
  if(key==='windcall')q.sideWind=11
  if(key==='drykeel'){
   q.row='own.1';g.w.province.skiffs[q.row]={...q,portage:{until:11}}
  }
  if(key==='emberroar'){p.untilBlood=0;p.bloodCall={key,...q,until:11}}
  assert.ok(showingBlood(p,10))
  assert.ok(check(10)>0,key)
  assert.equal(check(10,{x:1000,z:0}),0)
  assert.equal(check(12),0)
  delete p.bloodCall;delete q.row;delete q.fall;delete q.sideWind
 }
})

test('the Y wheel sends one tap or sustains a gift until RB comes up',t=>{
 const sends=[],g={p:{blood:'veilsight'},mode:'play',w:{time:1},clock:1}
 const blood=oldBlood(g,(k,o)=>sends.push(o))
 const previous=pad.on
 let held=false
 t.after(()=>{pad.on=previous})
 t.mock.method(pad,'down',i=>i===5&&held)
 pad.on=true
 const tick=()=>{g.clock+=.25;blood.update(new Set())}
 blood.usePad();tick();tick()
 assert.deepEqual(sends,[{tap:true}])
 g.p.blood='deepcurrent'
 held=true;blood.usePad();tick();tick()
 held=false;tick();tick()
 assert.deepEqual(sends,[{tap:true},{hold:true},{hold:false}])
})

test('another helm sees the three threads, the quills or both, even after a gift switch',()=>{
 const show=bloodSigns(),ship={x:1,z:0,yaw:1},p={id:1,ship},g={players:[p],w:{province:{}}}
 let n
 function line(a,b){
  assert.ok(Number.isFinite(a.x+b.y+a.z))
  n++
 }
 const draw=()=>{n=0;show({line,add(){}},g,null,ship,10);return n}
 ship.turnWind=21
 assert.ok(showingBlood(p,10))
 const threads=draw()
 assert.ok(threads>0)
 ship.fairWind=18
 assert.ok(draw()>threads)
 ship.racing=true
 assert.equal(draw(),0)
})

test('a long press on comma or the wheel bumper asks for calm once, on release',t=>{
 const sends=[],g={p:{blood:'windcall'},mode:'nav',w:{time:1},clock:1}
 const blood=oldBlood(g,(k,o)=>sends.push(o)),previous=pad.on
 let held=false
 t.after(()=>{pad.on=previous})
 t.mock.method(pad,'down',i=>i===5&&held)
 for(const controller of [false,true]){
  pad.on=held=controller
  if(controller)blood.usePad()
  blood.update(new Set(controller?[]:['Comma']))
  g.clock+=.6
  held=false
  blood.update(new Set())
  blood.update(new Set())
 }
 assert.deepEqual(sends,[{tap:true,calm:true},{tap:true,calm:true}])
})
