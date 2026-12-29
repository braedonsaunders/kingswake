// Two real browsers trading on the West Reach quay: hand something over, ask
// for something, both see the same live state, agree, and verify mid-trade
// disconnect leaves zero loss and zero duplication. Modelled on tests/company.mjs.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {voyage,known,pulse,wait} from './harness.mjs'
import {townSpot} from './townSpot.mjs'
import {townAt} from '../shared/lakeside.js'

const proofDir='/tmp/ex/crew/ease'
fs.mkdirSync(proofDir,{recursive:true})

const spot=townSpot('west',-2.3,-23.7)
const v=await voyage('barter',({world,p,w})=>{
 const q=world.add('iris','Iris')
 const town=townAt(world.atlas,spot.x,spot.z),y=(x,z)=>town?.ground(x,z)??world.atlas.height(x,z)
 w.time=700
 for(const [o,x,yaw] of [[p,0,Math.PI/2],[q,2.6,-Math.PI/2]]){
  if(o.first)o.first.s=9
  o.travel={x:spot.x+x,z:spot.z,y:y(spot.x+x,spot.z),yaw,pitch:-.04,steps:0}
  o.district='west';o.tool='hands'
 }
 p.goods.wood=10;p.goods.fish=0;p.gold=25
 q.goods.wood=0;q.goods.fish=6;q.gold=10
})
const {page:a}=v
const st=p=>p.evaluate(()=>JSON.parse(window.render_game_to_text()))
const until=async(f,t=12000)=>{const end=Date.now()+t;while(Date.now()<end){if(await f())return true;await wait(60)}return false}
const snap=async(p,n)=>{
 await p.screenshot({path:`${proofDir}/${n}.jpg`,type:'jpeg',quality:90})
 await p.screenshot({path:`${v.out}/${n}.jpg`,type:'jpeg',quality:90})
}
async function openIris(){
 const c=await a.context().browser().newContext({viewport:{width:1280,height:760}})
 const p=await c.newPage()
 p.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push(e.stack))
 await p.addInitScript(pulse)
 await p.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})
 await known(p,a.url(),'Iris')
 await p.goto(a.url())
 await p.click('[data-do="continue"]')
 assert.ok(await until(async()=>(await st(p).catch(()=>({}))).mode==='play',60000),'Iris entered play')
 return {ctx:c,page:p}
}

let iris=null,iris2=null
try{
 iris=await openIris()
 const b=iris.page
 await wait(800)

 // 1. Rowan faces Iris on the quay and presses E to start trading.
 assert.ok(await until(()=>a.$eval('#prompt',e=>e.textContent.includes('Trade with Iris'))),'Rowan sees Trade with Iris prompt')
 await a.keyboard.press('KeyE')
 assert.ok(await until(()=>a.$eval('#dialog',e=>!!e.querySelector('.bt')&&e.textContent.includes('Trade with Iris'))),'Rowan opens trade modal')

 // 2. Iris sees Accept trade prompt and presses E to join.
 assert.ok(await until(()=>b.$eval('#prompt',e=>e.textContent.includes('Accept trade with Rowan'))),'Iris sees Accept trade prompt')
 await b.keyboard.press('KeyE')
 assert.ok(await until(()=>b.$eval('#dialog',e=>!!e.querySelector('.bt')&&e.textContent.includes('Trade with Rowan'))),'Iris joins trade modal')

 // 3. Rowan hands over 3 timber + 5 crowns and asks for 2 fish.
 for(let i=0;i<3;i++){await a.click('[data-bt="give/wood/1"]');await wait(60)}
 for(let i=0;i<5;i++){await a.click('[data-bt="give/gold/1"]');await wait(60)}
 await a.selectOption('#bt-ask-key','fish')
 await a.fill('#bt-ask-qty','2')
 await a.click('[data-bt="ask-add"]')

 // Verify BOTH browsers show the exact same live offer and request.
 assert.ok(await until(()=>a.$eval('[data-bt-side="me"]',e=>e.textContent.includes('Timber')&&e.textContent.includes('3')&&e.textContent.includes('Crowns')&&e.textContent.includes('5')&&e.textContent.includes('Fish')&&e.textContent.includes('2'))),'Rowan sees own offer & ask')
 assert.ok(await until(()=>b.$eval('[data-bt-side="other"]',e=>e.textContent.includes('Timber')&&e.textContent.includes('3')&&e.textContent.includes('Crowns')&&e.textContent.includes('5')&&e.textContent.includes('Fish')&&e.textContent.includes('2'))),'Iris sees exact same Rowan offer & ask')
 await wait(200)
 await snap(a,'barter-1-rowan')
 await snap(b,'barter-2-iris')

 // 4. Iris clicks "Match request" -> both see Iris offering 2 fish!
 await b.click('[data-bt="match"]')
 assert.ok(await until(()=>a.$eval('[data-bt-side="other"]',e=>e.textContent.includes('Fish')&&e.textContent.includes('2'))),'Rowan sees Iris matched 2 fish')
 assert.ok(await until(()=>b.$eval('[data-bt-side="me"]',e=>e.textContent.includes('Fish')&&e.textContent.includes('2'))),'Iris sees own 2 fish offer')

 // 5. Both click Agree -> atomic swap completes, dialogs close, inventories match!
 await a.click('[data-bt="agree"]')
 assert.ok(await until(()=>b.$eval('#dialog',e=>e.textContent.includes('Rowan agrees'))),'Iris sees Rowan agreed')
 await snap(b,'barter-3-agreed')
 await b.click('[data-bt="agree"]')

 assert.ok(await until(async()=>(await st(a)).mode==='play'),'Rowan returned to play')
 assert.ok(await until(async()=>(await st(b)).mode==='play'),'Iris returned to play')
 assert.ok(await until(async()=>(await st(a)).player.goods.wood===7&&(await st(b)).player.goods.wood===3),'Live balances synced')
 const pa=(await st(a)).player,pb=(await st(b)).player
 assert.equal(pa.goods.wood,7,'Rowan timber after trade')
 assert.equal(pa.goods.fish,2,'Rowan fish after trade')
 assert.equal(pa.gold,20,'Rowan crowns after trade')
 assert.equal(pb.goods.wood,3,'Iris timber after trade')
 assert.equal(pb.goods.fish,4,'Iris fish after trade')
 assert.equal(pb.gold,15,'Iris crowns after trade')
 await snap(a,'barter-4-done')

 // 6. Drop-safe test: open a second trade, both put items on table, Rowan agrees, then Iris drops connection!
 await wait(400)
 await a.keyboard.press('KeyE')
 assert.ok(await until(()=>a.$eval('#dialog',e=>!!e.querySelector('.bt'))),'Rowan opens second trade')
 await b.keyboard.press('KeyE')
 assert.ok(await until(()=>b.$eval('#dialog',e=>!!e.querySelector('.bt'))),'Iris joins second trade')
 for(let i=0;i<4;i++){await a.click('[data-bt="give/wood/1"]');await wait(50)}
 for(let i=0;i<2;i++){await b.click('[data-bt="give/fish/1"]');await wait(50)}
 assert.ok(await until(()=>a.$eval('[data-bt-side="other"]',e=>e.textContent.includes('Fish'))),'Rowan sees Iris fish in second trade')
 await a.click('[data-bt="agree"]')
 assert.ok(await until(()=>b.$eval('#dialog',e=>e.textContent.includes('Rowan agrees'))),'Iris sees Rowan agreed before drop')

 // Abruptly close Iris's browser mid-trade!
 await iris.ctx.close()
 iris=null

 assert.ok(await until(async()=>(await st(a)).mode==='play',8000),'Rowan trade closes cleanly after partner disconnects')
 const paAfter=(await st(a)).player
 assert.equal(paAfter.goods.wood,7,'Rowan timber unchanged after mid-trade drop')
 assert.equal(paAfter.goods.fish,2,'Rowan fish unchanged after mid-trade drop')
 assert.equal(paAfter.gold,20,'Rowan crowns unchanged after mid-trade drop')

 // Reconnect Iris in a fresh browser context and prove zero loss & zero duplication!
 iris2=await openIris()
 const pbAfter=(await st(iris2.page)).player
 assert.equal(pbAfter.goods.wood,3,'Iris timber unchanged after mid-trade drop')
 assert.equal(pbAfter.goods.fish,4,'Iris fish unchanged after mid-trade drop')
 assert.equal(pbAfter.gold,15,'Iris crowns unchanged after mid-trade drop')

 assert.deepEqual(v.errors,[])
 console.log('ok barter')
}catch(e){
 await snap(a,'barter-fail-a').catch(()=>{})
 if(iris)await snap(iris.page,'barter-fail-b').catch(()=>{})
 throw e
}finally{
 if(iris)await iris.ctx.close().catch(()=>{})
 if(iris2)await iris2.ctx.close().catch(()=>{})
 await v.close()
}
