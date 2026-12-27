// Walks the landmarks with real keys and works everything in them.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
const tau=2*Math.PI,only=process.argv.slice(2)
const walks={
 async nightglass(){
  const v=await voyage('nightglass',({at,w})=>{at('nightglass',0,30);w.time=300})
  const {stroll,use,snap,state,until,page}=v,id='nightglass'
  try{
   await wait(2500);await snap('1-arrive')
   await stroll(id,[[0,16],[0,9.5],[0,6.6]]);await snap('2-door')
   const r=6.15,climb=async(from,to)=>{for(let k=from;k<=to;k+=2){const a=.55+k*tau/24;await stroll(id,[[r*Math.sin(a),r*Math.cos(a)]],{near:.75,t:9000})}}
   await climb(0,70)
   assert.ok((await state()).travel.y>128,'climbed to the lens room')
   for(const a of [.55+72*tau/24+.3])await stroll(id,[[6*Math.sin(a),6*Math.cos(a)]],{near:.5})
   for(const [i,[name,n]] of [['bear',6],['fish',6],['heron',5]].entries()){
    const a=2.2+i*tau/3
    await stroll(id,[[3.9*Math.sin(a),3.9*Math.cos(a)]],{near:.5})
    const s=await use(id,name,1);if(!i)await snap('3-dial');assert.match(s.prompt,/Turn/)
    await use(id,name,n-1)
   }
   await wait(500);await snap('4-lit')
   const w=await page.evaluate(()=>window.__sites?.())
   await stroll(id,[[4.9*Math.sin(2.75),4.9*Math.cos(2.75)]],{near:.5})
   await use(id,'up');await wait(900)
   assert.ok((await state()).travel.y>136,'on the roof')
   await v.face(-2.2,-.12);await wait(700);await snap('5-roof')
   assert.deepEqual(v.errors,[])
  }catch(e){await snap('failed');throw e}finally{await v.close()}
 }
}
for(const [name,run] of Object.entries(walks))if(!only.length||only.includes(name)){await run();console.log('ok',name)}
