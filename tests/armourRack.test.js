import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {meet} from '../server/sword.js'
import {wardrobe,endFitting,splitBoots} from '../server/armourRack.js'
import {armour,bodyPlaces,wearing,coldFor,armourKeys} from '../shared/armour.js'
import {suits,weapons,loose} from '../shared/armourRack.js'
import {stow,carriedWeight} from '../shared/gear.js'
import {shopPlan} from '../shared/shops.js'
import {useError} from '../shared/workshop.js'
const player=()=>({gear:{},worn:{},goods:{},belt:Array(8).fill(null),god:true})
test('pre-trouser saves split leg protection only once, including boots in stores',()=>{
 const w=new World(),p=w.add('old','Marl')
 p.gear={coat:2,helm:2,plates:2,greaves:2};p.worn={head:'helm',body:'coat',feet:'greaves',hands:'plates'}
 const old=JSON.parse(JSON.stringify(w.save()));delete old.separateLegs
 old.w.province.trunks={boat:{rack:{hideBoots:[3]}}}
 const lake=new World(old),back=lake.add('old','Marl')
 assert.equal(back.gear.mailLegs,2)
 assert.equal(carriedWeight({gear:back.gear}),48)
 assert.deepEqual(wearing(back),{set:'mail',guard:69.4,shot:51.5,warm:10,weight:48})
 assert.deepEqual(lake.w.province.trunks.boat.rack.hideLegs,[3])
 stow(back,{},'mailLegs')
 assert.equal(new World(JSON.parse(JSON.stringify(lake.save()))).add('old','Marl').gear.mailLegs,undefined)
})
test('wardrobe checks God mode, key and grade in the world action',()=>{
 const w=new World(),p=w.add('test','Test'),wear=(kind,grade)=>w.action(p,{type:'wardrobe',kind,grade})
 wear('lakeguard',3);assert.deepEqual(p.gear,{})
 w.action(p,{type:'soar',op:'god'})
 for(const k of ['__proto__','constructor','wood',null,['stove']])wear(k,2)
 for(const n of [0,-1,2.5,4,'1',null])wear('stove',n)
 assert.deepEqual(p.gear,{})
 wear('heater',2);wear('stove',3);assert.equal(wearing(p).set,'stove')
 wear('stove',1);assert.equal(p.gear.stoveBody,1);assert.equal(p.worn.shield,'heater')
 const box={};stow(p,box,'stoveHead');assert.equal(box.rack.stoveHead[0],3)
 w.action(p,{type:'soar',op:'god'});assert.equal(p.gear.stoveHead,undefined);assert.equal(p.gear.stoveBody,3)
})
test('every set and weapon in every grade, with separate ammunition',()=>{
 const p=player()
 for(const grade of [1,2,3]){
  for(const kind in suits){
   wardrobe(p,{kind,grade});assert.equal(wearing(p).set,kind)
   for(const at of bodyPlaces)assert.equal(p.gear[p.worn[at]],grade)
  }
  for(const kind of [...armourKeys,...weapons]){wardrobe(p,{kind,grade});assert.equal(p.gear[kind],grade)}
  for(const kind of loose){wardrobe(p,{kind,grade});assert.ok(p.goods[kind]>=12)}
 }
 wardrobe(p,{kind:'sword',grade:1});assert.ok(!p.gear.steel);endFitting(p);assert.equal(p.gear.steel,3)
})
test('Thornweir issues the Guard uniform and the Red Kilns carry the stove',()=>{
 const stock=(id,row)=>shopPlan({id},{w:11,d:10},row).list.map(o=>o.k)
 for(const k of suits.lakeguard){
  assert.ok(stock('thorn','R2').includes(k));assert.ok(!stock('kiln','R2').includes(k))
  assert.match(useError({},player(),{},k),/Thornweir/);assert.ok(armour[k].desc.includes('Thornweir'))
 }
 for(const k of suits.stove)assert.ok(stock('kiln','R2').includes(k))
})
test('only the complete suit gives its trick',()=>{
 const p=player(),q={x:1,z:1}
 wardrobe(p,{kind:'stove',grade:1});p.fed=2000
 assert.equal(coldFor(0,q,p),0);assert.ok(coldFor(0,{...q,swim:true},p)>0)
 delete p.worn.legs;assert.ok(coldFor(0,q,p)>0)
 wardrobe(p,{kind:'lakeguard',grade:1});p.guard=true;p.stamina=100
 const block=()=>{const s={guard:true,last:0,guardAt:1};assert.equal(meet(p,s,1,'arrow',1),'parry');return s.riposte}
 assert.ok(block()>1);delete p.worn.legs;assert.ok(!block())
})
test('all four old suits retain weight and protection at every grade',()=>{
 const p=player()
 for(const make of ['mail','hide','quilt','fur'])for(const grade of [1,2,3]){
  const keys=suits[make].filter(k=>armour[k].at!=='legs')
  p.gear=Object.fromEntries(keys.map(k=>[k,grade]))
  p.worn=Object.fromEntries(keys.map(k=>[armour[k].at,k]))
  splitBoots({p},{builds:[],piles:[]})
  const [guard,shot,warm,weight]={mail:[62,46,10,48],hide:[36,24,35,17],quilt:[24,14,60,10],fur:[22,12,100,20]}[make]
  const up=n=>Math.round(n*(1+.12*(grade-1))*10)/10
  assert.deepEqual(wearing(p),{guard:up(guard),shot:up(shot),warm,weight,set:make})
  // The pack has always summed the rounded weights of individual pieces.
  const oldPackWeight=make==='hide'?17.1:weight
  assert.ok(Math.abs(carriedWeight({gear:p.gear})-oldPackWeight)<1e-8)
 }
})

test('division follows gear already lent to a neighbour, a hold worker or a shipmate',()=>{
 const boot={grade:2,key:'furBoots',condition:64}
 const dressed=()=>({kitRev:3,kit:{feet:{...boot}}})
 const mate=dressed(),neighbour=dressed(),worker=dressed()
 const ship={outfits:{1:mate},spares:[{...boot}]}
 splitBoots({a:{ship,own:ship}},{builds:[],piles:[],outfits:{pilot:neighbour},hearths:{7:{folk:[worker]}}})
 for(const q of [mate,neighbour,worker]){
  assert.deepEqual(q.kit.legs,{...boot,key:'furLegs'})
  assert.equal(q.kitRev,4)
 }
 assert.deepEqual(ship.spares,[boot,{...boot,key:'furLegs'}])
})
test('the Storm Captain hears one warning before a squall and the capital sells missing pieces',async()=>{
 const {forecast}=await import('../shared/skies.js'),{tickBody}=await import('../server/body.js')
 const out=shopPlan({id:'crown'},{w:11,d:10},'R2').list.map(o=>o.k)
 for(const k of suits.storm)assert.ok(out.includes(k))
 const events=[],world=new World(null,e=>events.push(e)),p=world.add('weather','Marl')
 p.god=true;wardrobe(p,{kind:'storm',grade:2})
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
 const {notice}=await import('../server/outlaws.js'),{cities}=await import('../shared/cities/blocks.js')
 const rook=shopPlan({id:'rook'},{w:11,d:10},null,{i:2,n:0}).list.map(o=>o.k)
 const pine=shopPlan({id:'pine'},{w:11,d:10},null,{i:2,n:0}).list.map(o=>o.k)
 const deux=cities.find(c=>c.id==='deux').stores.shops.find(l=>l.shop.kind==='cloth').shop.list.map(o=>o.k)
 for(const k of suits.warden)assert.ok(rook.includes(k),k)
 for(const k of suits.sturgeon)assert.ok(deux.includes(k),k)
 for(const k of suits.ranger)assert.ok(pine.includes(k),k)
 const p=player(),q={x:1,z:1}
 wardrobe(p,{kind:'warden',grade:1})
 assert.equal(coldFor(0,q,p),0);assert.ok(coldFor(0,{...q,swim:true},p)>0)
 delete p.worn.legs;assert.ok(coldFor(0,q,p)>0)
 wardrobe(p,{kind:'sturgeon',grade:1})
 assert.equal(coldFor(0,{...q,swim:true},p),0);assert.ok(coldFor(0,q,p)>0)
 delete p.worn.legs;assert.ok(coldFor(0,{...q,swim:true},p)>0)
 wardrobe(p,{kind:'ranger',grade:1})
 p.x=0;p.z=-10;p.posture=1;p.tool='bow';p.moving=0
 const lookout={x:0,z:0,angle:0,task:'lookout'}
 assert.equal(notice(lookout,p,1900,0,()=>true),false)
 p.moving=1899.9;assert.equal(notice(lookout,p,1900,0,()=>true),true)
 p.moving=0;delete p.worn.legs;assert.equal(notice(lookout,p,1900,0,()=>true),true)
})
