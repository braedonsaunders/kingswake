import {setRank} from '../shared/growth.js'
// Both listen at the end of the pier. Only the identity of the animal
// under the float is fixed, so the run, drag and net are real.
import assert from 'node:assert/strict'
import {pair} from './pairSound.mjs'
import {yearStartFor} from '../shared/season.js'
import {district} from '../shared/streets.js'
await pair('angler-sound',({world,w,p})=>{
 w.time=640;w.yearStart=yearStartFor(w.time,7,8)
 const west=district(world.atlas,world.atlas.ports.find(o=>o.id==='west'))
 for(const [i,o] of [p,world.add('iris','Iris')].entries()){
  setRank(o,'fishing',45)
  o.travel={...west.spawn,x:west.spawn.x+i,yaw:west.yaw+Math.PI,pitch:-.1,steps:0}
 }
},async({v,a,b,both})=>{
 const phase=k=>a.waitForFunction(k=>kw.p.fishing?.phase===k,k,{timeout:16000})
 await a.keyboard.press('KeyK')
 await a.waitForSelector('#angling[data-phase=ready]')
 // Let the spectator stream the rod model before its first swing.
 await a.keyboard.down('Space');await phase('wind');await v.wait(1750)
 await a.keyboard.up('Space');await phase('nibble')
 await v.ask(`({world,p})=>{
  const line=world.lines.get(p.id)
  line.fish={id:'pike',cm:106,g:9310,points:850,great:true,trophy:true}
 }`)
 await phase('bite');await a.keyboard.down('Space')
 await phase('fight')
 // Corrections on the same keys as a player, once per lake tick.
 await a.evaluate(()=>{
  const keys=new Set(['Space'])
  const press=(code,down)=>{
   if(keys.has(code)===down)return
   if(down)keys.add(code);else keys.delete(code)
   document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true}))
  }
  const control=()=>{
   const f=kw.p.fishing
   if(f?.phase!=='fight'){
    for(const key of keys)press(key,false)
    return
   }
   press('KeyA',f.side===1);press('KeyD',f.side!==1)
   if(f.tension>.56)press('Space',false)
   if(f.tension<.36)press('Space',true)
   requestAnimationFrame(control)
  }
  control()
 })
 await b.waitForFunction(()=>eventsHeard.some(o=>o.k==='slap'),null,{timeout:12000})
 await b.screenshot({path:v.out+'/run.jpg',quality:91})
 await a.waitForFunction(()=>kw.p.fishing?.phase!=='fight',null,{timeout:62000})
 assert.equal(await a.evaluate(()=>kw.p.fishing?.phase),'net')
 await a.keyboard.up('Space');await a.keyboard.press('KeyE')
 await both(p=>p.waitForFunction(()=>eventsHeard.some(o=>o.k==='landed'),null,{timeout:5000}))
 const fish=['swing','plop','reel','strike','slap','catch','landed']
 for(const heard of await both(p=>p.evaluate(()=>eventsHeard))){
  const hits=heard.filter(o=>fish.includes(o.k)&&o.db)
  console.log(hits.map(o=>[o.k,o.t,o.db]))
  for(const k of fish)assert.ok(hits.some(o=>o.k===k),k)
  for(const k of ['strike','landed','catch'])assert.equal(hits.filter(o=>o.k===k).length,1)
 }
})
