import {voyage,wait} from './harness.mjs'
import {vessel,offset} from '../shared/navy.js'
import assert from 'node:assert/strict'
const v=await voyage('ram',({p,w})=>{
 w.time=640;p.travel=null;p.atYard=false;p.shipless=false
 Object.assign(p.ship,vessel(p.id,{id:'west',x:-17000,z:1500,yaw:.35},'frigate'),{active:true,anchor:false,sail:3,canvas:1,speed:16,ambush:1e8,grace:1e8})
 p.ship.fit.frame='beak'
},{width:1440,height:860})
try{
 await v.until(s=>s.mode==='nav',60000)
 const s=await v.page.evaluate(()=>kw.p.ship),q=offset(s,0,-72)
 v.enemy(Object.assign(vessel(-880013,{...q,yaw:s.yaw+Math.PI/2},'brig'),{name:'Hawk',company:1,anchor:false,active:true,sail:1}))
 await wait(800);await v.snap('close')
 await v.page.waitForFunction(()=>kw.w.fleet.events.some(e=>e.kindOf==='ram'),null,{timeout:14000})
 await v.snap('impact')
 const hits=await v.page.evaluate(()=>kw.w.fleet.events.filter(e=>e.kindOf==='ram'))
 console.log(hits)
 assert(hits.find(h=>h.id<0).damage>hits.find(h=>h.id>0).damage)
 await wait(800);await v.snap('after')
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
