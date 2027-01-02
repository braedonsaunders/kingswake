// Run through the shared browser queue. Move both listeners on a private lake,
// advancing only the lake clock to catch the watch, gun and fall of shot.
import assert from 'node:assert/strict'
import {district} from '../shared/streets.js'
import {shores} from '../shared/harbors.js'
import {yearStartFor} from '../shared/season.js'
import {pair} from './pairSound.mjs'
let d
await pair('quay-sound',({world,p,w})=>{
 d=district(world.atlas,shores.powder)
 w.time=240;w.yearStart=yearStartFor(w.time,7,9)
 for(const [who,x] of [[p,-86.7],[world.add('iris','Iris'),-79]]){
  who.travel={...d.world(x,11),y:2.8,yaw:d.yaw+1.99,pitch:.06,steps:0}
  who.atYard=false;who.district='powder'
 }
},async({v,a,both})=>{
 const time=t=>v.ask('({w,arg})=>w.time=arg',t)
 const move=async(x,z,y)=>{
  const q=d.world(x,z)
  await v.ask(`({world,arg})=>{
   for(const p of world.active.values()){
    p.travel={...arg[p.name],y:arg.y,steps:0,yaw:arg.yaw,pitch:-.06}
    world.emit({type:'expedition',only:p.id,travel:p.travel,district:'powder',atYard:false})
   }
  }`,{Rowan:q,Iris:d.world(x+1.4,z),y,yaw:d.yaw+Math.PI})
  await both(p=>p.waitForFunction(q=>Math.hypot(kw.walker.x-q.x,kw.walker.z-q.z)<3,q))
 }
 const heard=()=>both(p=>p.evaluate(()=>eventsHeard))
 await time(378)
 await a.waitForFunction(()=>kw.w.time>383)
 await time(970)
 await a.waitForFunction(()=>kw.w.time>983)
 const shots=await heard()
 for(const rows of shots)console.log('Range',rows.filter(o=>/cannon|splash|bell/.test(o.k)))
 await move(4,-39,7.9)
 await both(p=>p.waitForFunction(()=>checkBeds().some(o=>o.k==='market'),null,{timeout:12000}))
 const market=await both(p=>p.evaluate(()=>checkBeds().find(o=>o.k==='market')))
 await move(48,70,1.75)
 await v.wait(17500)
 const mill=await both(p=>p.evaluate(()=>checkBeds()))
 const cargo=(await heard()).map(rows=>rows.filter(o=>['rope','cargo','knock'].includes(o.k)&&o.t>983))
 console.log('Square',market,'Mills',mill,'Working ships',cargo)
 await v.snap('mill')
 for(const rows of shots){
  for(const k of ['cannon-near','ball-splash','bell-town'])assert.equal(rows.filter(o=>o.k===k&&o.db).length,2,k)
 }
 for(const m of market)assert.ok(m.db>-42&&m.n===1&&m.jump<.025)
 for(const beds of mill){
  assert.ok(!beds.some(o=>o.k==='market'))
  for(const k of ['brook','mine-winch'])assert.ok(beds.some(o=>o.k===k&&o.db>-50&&o.jump<.025&&o.n===1),k)
 }
 for(const rows of cargo)for(const k of ['rope','cargo','knock'])assert.ok(rows.some(o=>o.k===k&&o.db),k)
})
