// The farm hands live by the same fire while a drove crosses the ice.
import {pair} from './pairSound.mjs'
import {starts,placePlayer} from '../server/starts.js'
import {yearStartFor} from '../shared/season.js'
import {checkIce} from '../server/ice.js'
import {nestAt} from '../shared/campHens.js'
import assert from 'node:assert/strict'

let camp
await pair('stock-sound',({world,w,p})=>{
 const point=starts.get('flock'),r=world.add('iris','Iris')
 w.time=point.time;w.yearStart=yearStartFor(w.time,point.month,9);checkIce(world)
 placePlayer(world,p,0,point);placePlayer(world,r,1,point)
 camp=w.province.builds.find(b=>b.kind==='camp')
 camp.roost={n:2,at:w.time,eggs:4,fed:w.time}
},async({v,a,b,both})=>{
 const hear=k=>both(p=>p.waitForFunction(k=>eventsHeard.some(o=>o.k===k&&o.db),k,{timeout:14500}))
 const logs=()=>both(p=>p.evaluate(()=>eventsHeard.filter(o=>['collar','baa','hoof-snow','feed','cluck','knock'].includes(o.k)).map(o=>[o.k,o.t,o.db])))
 await a.keyboard.press('Backslash')
 await a.keyboard.down('KeyW')
 try{await hear('collar')}finally{await a.keyboard.up('KeyW')}
 await hear('baa')
 await v.snap('flock')
 console.log('Ice',await logs())
 const n=nestAt(camp)
 await v.ask(`({world,arg})=>{
  for(const p of world.active.values()){
   p.travel={...arg,x:arg.x+(p.name==='Iris'?1.35:0),z:arg.z+2.46,yaw:p.name==='Iris'?-.5:0,pitch:-.36,steps:0}
   world.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:false})
  }
 }`,n)
 await both(p=>p.waitForFunction(n=>Math.hypot(kw.walker.x-n.x,kw.walker.z-n.z)<3,n))
 await both(p=>p.evaluate(()=>eventsHeard.length=0))
 await b.evaluate(id=>kwSend('livestock',{id,op:'eggs'}),camp.id)
 await hear('cluck')
 await a.evaluate(id=>kwSend('livestock',{id,op:'scatter'}),camp.id)
 await hear('feed')
 await hear('knock')
 await v.snap('grain')
 console.log('Nest',await logs())
 for(const hits of await logs())assert.equal(hits.filter(([k])=>k==='feed').length,1)
})
