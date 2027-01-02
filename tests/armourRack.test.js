import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {meet} from '../server/sword.js'
import {wardrobe,endFitting} from '../server/armourRack.js'
import {armour,bodyPlaces,wearing,soak,coldFor,armourKeys} from '../shared/armour.js'
import {suits,weapons,loose} from '../shared/armourRack.js'
import {stow,carriedWeight} from '../shared/gear.js'
import {shopPlan} from '../shared/shops.js'
import {useError} from '../shared/workshop.js'
const player=()=>({gear:{},worn:{},goods:{},belt:Array(8).fill(null),god:true})
test('wardrobe checks God mode, key and tier in the world action',()=>{
 const w=new World(),p=w.add('test','Test'),wear=(kind,tier)=>w.action(p,{type:'wardrobe',kind,tier})
 const before={...p.gear}
 wear('lakeguard',3);assert.deepEqual(p.gear,before)
 w.action(p,{type:'soar',op:'god'})
 for(const k of ['__proto__','constructor','wood',null,['stove']])wear(k,2)
 for(const n of [0,-1,2.5,16,'1',null])wear('stove',n)
 assert.deepEqual(p.gear,before)
 wear('heater',2);wear('stove',3);assert.equal(wearing(p).set,'stove')
 wear('stove',1);assert.equal(p.gear.stoveBody,1);assert.equal(p.worn.shield,'heater')
 const box={};stow(p,box,'stoveHead');assert.equal(box.rack.stoveHead[0],3)
 w.action(p,{type:'soar',op:'god'});assert.equal(p.gear.stoveHead,undefined);assert.equal(p.gear.stoveBody,3)
})
test('every set and weapon in every tier, with separate ammunition',()=>{
 const p=player()
 for(const tier of Array.from({length:15},(_,i)=>i+1)){
  for(const kind in suits){
   wardrobe(p,{kind,tier});assert.equal(wearing(p).set,kind)
   for(const at of bodyPlaces)assert.equal(p.gear[p.worn[at]],tier)
  }
  for(const kind of [...armourKeys,...weapons]){wardrobe(p,{kind,tier});assert.equal(p.gear[kind],tier)}
  for(const kind of loose){wardrobe(p,{kind,tier});assert.ok(p.goods[kind]>=12)}
 }
 wardrobe(p,{kind:'sword',tier:1});assert.ok(!p.gear.steel);endFitting(p);assert.equal(p.gear.steel,15)
})
test('Tusk Water issues the Guard uniform and the Ash Isle carry the stove',()=>{
 const stock=(id,row)=>shopPlan({id},{w:11,d:10},row).list.map(o=>o.k)
 for(const k of suits.lakeguard){
  assert.ok(stock('thorn','R2').includes(k));assert.ok(!stock('kiln','R2').includes(k))
  assert.match(useError({},player(),{},k),/Tusk Water/);assert.ok(armour[k].desc.includes('Tusk Water'))
 }
 for(const k of suits.stove)assert.ok(stock('kiln','R2').includes(k))
})
test('only the complete suit gives its trick',()=>{
 const p=player(),q={x:1,z:1}
 wardrobe(p,{kind:'stove',tier:1});p.fed=2000
 assert.equal(coldFor(0,q,p),0);assert.ok(coldFor(0,{...q,swim:true},p)>0)
 delete p.worn.legs;assert.ok(coldFor(0,q,p)>0)
 wardrobe(p,{kind:'lakeguard',tier:1});p.guard=true;p.stamina=100
 const block=()=>{const s={guard:true,last:0,guardAt:1};assert.equal(meet(p,s,1,'arrow',1),'parry');return s.riposte}
 assert.ok(block()>1);delete p.worn.legs;assert.ok(!block())
})
test('all four suits retain weight and protection at every tier',()=>{
 const p=player()
 for(const make of ['mail','hide','quilt','fur'])for(const tier of Array.from({length:15},(_,i)=>i+1)){
  const keys=suits[make]
  p.gear=Object.fromEntries(keys.map(k=>[k,tier]))
  p.worn=Object.fromEntries(keys.map(k=>[armour[k].at,k]))
  const [guard,shot,warm,weight]={mail:[62,46,10,48],hide:[36,24,35,17],quilt:[24,14,60,10],fur:[22,12,100,20]}[make]
  const up=n=>Math.min(65,Math.round(n*(1+.03*(tier-1))*10)/10)
  assert.deepEqual(wearing(p),{guard:up(guard),shot:up(shot),warm,weight,set:make})
  // The pack and the blow stop at the same protection limit.
  assert.equal(soak(p,'cut'),1-up(guard)/100)
  assert.equal(soak(p,'arrow'),1-up(shot)/100)
  // The pack has always summed the rounded weights of individual pieces.
  const oldPackWeight=make==='hide'?17.1:weight
  assert.ok(Math.abs(carriedWeight({gear:p.gear})-oldPackWeight)<1e-8)
 }
})

test('the Storm Captain hears one warning before a squall and the capital sells missing pieces',async()=>{
 const {forecast}=await import('../shared/skies.js'),{tickBody}=await import('../server/body.js')
 const out=shopPlan({id:'crown'},{w:11,d:10},'R2').list.map(o=>o.k)
 for(const k of suits.storm)assert.ok(out.includes(k))
 const events=[],world=new World(null,e=>events.push(e)),p=world.add('weather','Marl')
 p.god=true;wardrobe(p,{kind:'storm',tier:2})
 p.travel={x:22000,z:1000,y:1}
 let t=0
 for(;t<10000;t+=10){
  const {now,next}=forecast(t,22000,1000,90)
  if(now==='clear'&&next.some(n=>n.what==='storm'))break
 }
 assert.ok(t<10000)
 for(let i=0;i<4;i++){world.w.time=t+i*.5;tickBody(world)}
 assert.equal(events.filter(e=>e.text?.includes('gorget')).length,1)
})

test('warden, sturgeon and ranger have distinct shop homes and complete-set bonuses',async()=>{
 const {notice}=await import('../server/outlaws.js')
 const rook=shopPlan({id:'rook'},{w:11,d:10},null,{i:2,n:0}).list.map(o=>o.k)
 const pine=shopPlan({id:'pine'},{w:11,d:10},null,{i:2,n:0}).list.map(o=>o.k)
 const saint=shopPlan({id:'saint'},{w:11,d:10},null,{i:2,n:0}).list.map(o=>o.k)
 for(const k of suits.warden)assert.ok(rook.includes(k),k)
 for(const k of suits.sturgeon)assert.ok(saint.includes(k),k)
 for(const k of suits.ranger)assert.ok(pine.includes(k),k)
 const p=player(),q={x:1,z:1}
 wardrobe(p,{kind:'warden',tier:1})
 assert.equal(coldFor(0,q,p),0);assert.ok(coldFor(0,{...q,swim:true},p)>0)
 delete p.worn.legs;assert.ok(coldFor(0,q,p)>0)
 wardrobe(p,{kind:'sturgeon',tier:1})
 assert.equal(coldFor(0,{...q,swim:true},p),0);assert.ok(coldFor(0,q,p)>0)
 delete p.worn.legs;assert.ok(coldFor(0,{...q,swim:true},p)>0)
 wardrobe(p,{kind:'ranger',tier:1})
 p.x=0;p.z=-10;p.posture=1;p.tool='bow';p.moving=0
 const lookout={x:0,z:0,angle:0,task:'lookout'}
 assert.equal(notice(lookout,p,1900,0,()=>true),false)
 p.moving=1899.9;assert.equal(notice(lookout,p,1900,0,()=>true),true)
 p.moving=0;delete p.worn.legs;assert.equal(notice(lookout,p,1900,0,()=>true),true)
})
