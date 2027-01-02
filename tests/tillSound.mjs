// Listen at the trophy cleat and the bank counter with two fresh saves.
import {pair} from './pairSound.mjs'
import {district} from '../shared/streets.js'
import {shopPoint} from '../shared/shops.js'
import {yearStartFor} from '../shared/season.js'
import {give} from '../server/goods.js'
import {mill} from '../shared/millwright.js'
import {trophyKey} from '../shared/huntTrophies.js'
import assert from 'node:assert/strict'
const x=mill.x-5,y=.56,z=mill.z-7,kind=trophyKey('lifeline')
let base,desk,counter
await pair('till-sound',({world,w,p})=>{
 const r=world.add('iris','Iris')
 w.time=620;w.yearStart=yearStartFor(w.time,7,3)
 base=++w.serial
 w.province.builds.push({id:base,kind:'deck',x,y,z,r:0,owner:p.id,done:true,count:3,total:3,paid:{wood:3},trestle:true,posts:[.55,.55,.55,.55],joinRev:1,joinery:{floor:{kind:'pine'},e02:{kind:'wall',mat:'timber'}}})
 ;(p.stores??={})[kind]=1
 for(const [i,o] of [p,r].entries()){
  o.travel={x:x-.57+i*1.16,y,z:z+.53,yaw:0,pitch:0,steps:0};o.district=''
 }
 assert.ok(give(p,{captainPouch:1,goldBar:1}))
 const town=district(world.atlas,world.atlas.ports.find(o=>o.id==='crown'))
 const l=town.shops.find(o=>o.shop.bank),s=l.shop,c=s.counters[0]
 const at=shopPoint(l,c.x,c.z+1.48)
 desk={...town.world(at.x,at.z),y:l.y,yaw:town.yaw-l.a,pitch:0,steps:0}
 counter={id:s.id,role:c.role}
},async({v,a,both})=>{
 const listen=k=>both(p=>p.waitForFunction(k=>eventsHeard.some(o=>o.k===k&&o.db),k,{timeout:8000}))
 await a.evaluate(o=>kwSend('workshop',o),{op:'place',source:'stores',kind,x:x-.56,z:z-.95,r:0,base})
 await listen('knock')
 await v.snap('cleat')
 await a.evaluate(()=>kwSend('goods',{op:'unseal',key:'captainPouch',cell:kw.p.lay.findIndex(c=>c?.[0]==='captainPouch')}))
 await listen('coin')
 await v.wait(1500)
 for(const list of await both(p=>p.evaluate(()=>eventsHeard.filter(o=>['knock','cloth','thud','coin'].includes(o.k))))){
  console.log('Wall and pouch',list)
  assert.equal(list.filter(o=>o.k==='coin').length,1)
  assert.ok(list.some(o=>o.k==='knock'&&Math.abs(o.z-z+.95)<.04))
 }
 await v.ask(`({world,arg})=>{
  for(const p of world.active.values()){
   p.travel={...arg,x:arg.x+(p.name==='Iris'?.82:0)};p.district='crown'
   world.emit({type:'expedition',only:p.id,travel:p.travel,district:'crown',atYard:false})
  }
 }`,desk)
 await both(p=>p.waitForFunction(q=>Math.hypot(kw.walker.x-q.x,kw.walker.z-q.z)<2,desk,{timeout:14000}))
 await both(p=>p.waitForFunction(q=>Math.hypot(kw.sound.ear.x-q.x,kw.sound.ear.z-q.z)<2&&kw.mode==='play',desk))
 await v.wait(1750)
 console.log('At the counter',desk,counter,await v.ask('({p})=>[p.travel,p.goods.goldBar,p.gold]'))
 await both(p=>p.evaluate(()=>eventsHeard.length=0))
 const send=k=>a.evaluate(o=>kwSend('shop',o),{...counter,op:'deposit',k,lots:1})
 await send('goldBar')
 await v.wait(1100)
 console.log('On the scales',await v.ask('({p})=>[p.travel,p.goods.goldBar,p.bank]'),await both(p=>p.evaluate(()=>eventsHeard.filter(o=>o.k==='metal'))))
 await listen('metal')
 await send('gold');await listen('coin')
 for(const list of await both(p=>p.evaluate(()=>eventsHeard.filter(o=>['metal','coin'].includes(o.k))))){
  console.log('Bank',list)
  assert.deepEqual(list.map(o=>o.k),['metal','coin'])
  assert.equal(list[0].x,list[1].x)
 }
})
