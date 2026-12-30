// A telling that never arrives, and a line that drops: the page notices, asks
// for everything again and goes on, and knows what somebody else knows.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {friend} from './friend.mjs'
const v=await voyage('gap',({ashore,w,p})=>{ashore(-21000,385);w.time=700;Object.assign(p.goods,{wood:100,stone:40})},{init:()=>{
 window.lines=0;window.lose=0
 Object.defineProperty(WebSocket.prototype,'onmessage',{set(f){window.line=this;window.lines++;this.addEventListener('message',e=>{
  if(window.lose&&e.data.startsWith('{"type":"state"'))return void window.lose--
  f.call(this,e)
 })}})
}})
let f
try{
 const {page}=v,lines=()=>page.evaluate(()=>window.lines),again=async(n,what)=>{
  const end=Date.now()+15000;while(await lines()<n&&Date.now()<end)await wait(60);assert.equal(await lines(),n,what)
  const s=await v.until(s=>s.mode==='play');await wait(900);console.log(what,'→ back,',s.mode)
 }
 f=await friend(v,'Iris')
 // Not in the same breath as somebody coming ashore.
 const same=async what=>{
  await wait(500)
  for(let i=0;i<40;i++){
   const mine=await page.evaluate(()=>({id:kw.p.id,time:kw.w.stamp,land:kw.w.province,stock:kw.p.goods,names:kw.players.map(p=>p.name)})),his=f.state
   if(mine.time!==his.w.time){await wait(35);continue}
   assert.deepEqual(mine.land,JSON.parse(JSON.stringify(his.w.province)),what);assert.deepEqual(mine.stock,his.players.find(p=>p.id===mine.id).goods);assert.deepEqual(mine.names.sort(),his.players.map(p=>p.name).sort());return console.log(what,'the same lake')
  }
  throw Error(what+': never at the same moment')
 }
 await same('at first')
 await page.evaluate(()=>{window.lose=1});await again(2,'one telling lost');await same('after a gap')
 f.send('expedition',{op:'attack'});await page.evaluate(()=>window.line.close());await again(3,'line dropped');await same('after a drop')
 const t=await page.evaluate(()=>kw.w.stamp);await wait(1200);assert.ok(await page.evaluate(()=>kw.w.stamp)>t+.8);assert.equal(await lines(),3)
 assert.deepEqual(v.errors,[]);console.log('ok gap')
}finally{f?.close();await v.close()}
