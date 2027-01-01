// Fly, press the key, and be there: on a raft, in the lake, on one's own deck.
import {voyage,wait} from './harness.mjs'
import assert from 'node:assert/strict'
const v=await voyage('set-down',({p,world})=>{p.shipless=false;p.travel=null;Object.assign(p.ship,{active:true,x:19150,z:-3300,yaw:.4,speed:0,sail:0,anchor:true});p.district='';world.w.time=900},{width:1280,height:720,source:true})
const {page}=v
const state=()=>page.evaluate(()=>{const g=window.kw;return {mode:g.mode,on:g.soar.on,q:g.walker&&{x:g.walker.x,y:g.walker.y,z:g.walker.z,swim:!!g.walker.swim},ship:g.p.ship?.active,note:document.querySelector('#note,.note,#toast')?.textContent}})
const over=(x,z,y=45)=>page.evaluate(async([x,z,y])=>{const g=window.kw;if(!g.soar.on)await g.soar.start();Object.assign(g.soar.body,{x,z,y,pitch:-.5})},[x,z,y])
try{
 await page.waitForFunction(()=>['nav','play'].includes(window.kw?.mode),null,{timeout:60000})
 const out={}
 for(const [name,x,z] of [['raft',19600,-2600],['lake',19350,-3100],['deck',19150,-3300]]){
  await over(x,z);await wait(2500);await page.keyboard.press('Enter')
  const from=Date.now();await page.waitForFunction(()=>!window.kw.soar.on,null,{timeout:12000}).catch(()=>{})
  const ms=Date.now()-from;await wait(2500);out[name]={ms,...await state()};console.log(name,JSON.stringify(out[name]))
  await page.screenshot({path:v.out?v.out+'/'+name+'.png':'output/set-down/'+name+'.png'})
 }
 assert.ok(out.raft.q&&!out.raft.q.swim&&out.raft.q.y>.1);assert.ok(out.lake.q?.swim)
 assert.ok(!out.deck.on&&!out.deck.q?.swim)
 assert.deepEqual(v.errors||[],[])
}finally{await v.close()}
