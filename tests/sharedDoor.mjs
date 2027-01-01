// At the door of a shared house the owner is within trading distance.
import assert from 'node:assert/strict'
import {voyage,known,pulse,wait} from './harness.mjs'
process.env.VITE_DIAG='1'
const limit=setTimeout(()=>process.emit('SIGALRM'),180000).unref()
const v=await voyage('shared-door',({world,p,w})=>{
 const other=world.add('swift','Swift'),x=-18379,z=2262,y=world.atlas.height(x,z)+.18
 w.time=720
 w.clans=[{id:++w.serial,name:'Two',lead:other.id,with:[other.id,p.id],asked:[]}]
 w.province.builds.push({id:++w.serial,kind:'deck',x,y,z,r:0,owner:other.id,done:true,paid:{wood:4},joinRev:1,
  joinery:{e00:{kind:'door',mat:'timber',open:false},e02:{kind:'wall',mat:'timber'},roof:{kind:'gable',mat:'shake',r:0}}})
 for(const o of [p,other]){o.shipless=false;o.district='';o.tool='hands';o.ship.active=false}
 p.travel={x,z:z+2.24,y:world.atlas.height(x,z+2.24),yaw:0,pitch:0,steps:0}
 other.travel={x:x+.8,z:z+.7,y,yaw:Math.PI,pitch:0,steps:0}
},{quality:'low',width:800,height:540})
const {page:a}=v
try{
 const b=await a.context().browser().newPage({viewport:{width:800,height:540}})
 await b.addInitScript(pulse)
 await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'low',mute:true})})
 await known(b,a.url(),'Swift')
 await b.goto(a.url())
 for(const delay of [100,250]){
  if(delay===250)await b.reload()
  await b.click('[data-do="continue"]')
  await b.waitForFunction(()=>window.kw?.mode==='play'&&document.querySelector('#loading').hidden)
  await a.evaluate(ms=>{
   window.lag=ms
   if(window.originalSend)return
   window.originalSend=WebSocket.prototype.send
   WebSocket.prototype.send=function(m){setTimeout(()=>{if(this.readyState===1)originalSend.call(this,m)},lag)}
  },delay)
  await a.waitForFunction(()=>kw.players.length===2)
  await wait(400)
  const open=delay===100
  await v.look(0,0,8)
  await v.until(s=>s.prompt.includes(open?'Open door':'Close door'),5000)
  await v.snap(delay+'-handle')
  const start=Date.now()
  await a.keyboard.press('KeyE')
  await b.waitForFunction(open=>kw.w.province.builds.some(o=>o.joinery?.e00?.open===open),open,{timeout:4000,polling:25})
  console.log(delay,'door seen after',Date.now()-start,'ms')
  await wait(850)
  await v.snap(delay+'-door')
  if(open){
   await v.look(.48,1.1,8)
   await v.until(s=>s.prompt.includes('Trade with Swift'),4000)
  }
 }
 assert.deepEqual(v.errors,[])
}finally{clearTimeout(limit);await v.close()}
