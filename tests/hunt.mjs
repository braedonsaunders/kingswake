import {setRank} from '../shared/growth.js'
// A first-person fight in a natural clearing, using the actual belt and
// the network. The camera turns via pointer events. No enemies are injected.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {clearing} from './huntSites.mjs'
process.env.VITE_DIAG='1'
const kind=process.env.GAME||'bear',delay=Number(process.env.DELAY??150)
let point
const v=await voyage('hunt',({world,p})=>{
 point=clearing(world,p,kind,kind==='deer'?19:kind==='wolf'?20:9)
 setRank(p,'oneHanded',20);p.gear.steel=true;p.gear.bow=true
 p.belt=['axe','pick','shovel','sword','bow','hammer',null,'lantern']
},{width:1280,height:720,init:fakePad,network:delay?{latency:delay,downloadThroughput:-1,uploadThroughput:-1}:undefined})
const {page,key,snap}=v,pad=thumbs(page,snap)
const read=()=>page.evaluate(id=>{
 const {p,w,walker:q}=window.kw,e=w.province.tracks[id]||window.kw.wild?.live.get(id)?.at
 return {t:w.time,tool:p.tool,pitch:q.pitch,hp:p.hp,meat:p.goods.meat,skins:p.goods.furs+p.goods.hide+p.goods.pelt+p.goods.bearskin+p.goods.moosehide,stamina:p.stamina,
  d:e&&Math.hypot(e.x-q.x,e.z-q.z),yaw:e&&Math.atan2(e.x-q.x,q.z-e.z),foe:e?.hp,warn:!!e?.warn,move:e?.move,
  left:e?.wind?e.wind-w.time:0,open:e?.open>w.time,taken:!!w.province.taken[id],felt:window.__felt.length}
},point.id)
const until=async check=>{
 for(let i=0;i<180;i++){const s=await read();if(check(s))return s;await wait(35)}
 throw Error('No '+check+' at '+JSON.stringify(await read()))
}
try{
 await pad.down('LT',0);await wait(680)
 const start=await read()
 console.log('start',start)
 await snap('quiet')
 if(kind==='deer'){
  await key('Digit5');await wait(400)
  await page.mouse.down({button:'right'})
  await v.face(start.yaw,-.026)
  await wait(930);await snap('aim')
  console.log('aim',await read())
  await page.mouse.down();await wait(74);await page.mouse.up();await wait(760)
  await page.mouse.up({button:'right'})
 }else{
  if(kind==='wolf')await key('KeyW',1550)
  else{
   assert.ok(start.warn)
   await key('KeyW',kind==='moose'?1130:920)
  }
  const first=await until(s=>s.left>0)
  console.log('attack',first)
  await v.face(first.yaw,kind==='wolf'?-.35:-.24)
  await snap('wind')
  const guard=await until(s=>s.left>0&&s.left<delay/1000+.26)
  console.log('guard',guard)
  await pad.down('LT')
  await snap('guard')
  await until(s=>!s.left)
  await wait(130);await pad.down('LT',0)
  console.log('reply',await read())
  await snap('reply')
  await wait(240)
  await pad.press('R3',160);await wait(330);await snap('heavy')
  for(let i=0;i<6;i++){
   const s=await read()
   if(s.taken)break
   await v.face(s.yaw,-.27)
   await page.mouse.down();await wait(80);await page.mouse.up();await wait(520)
  }
 }
 await snap('finish')
 const result=await read()
 console.log('result',result)
 assert.ok(result.taken&&result.skins===start.skins)
 await wait(2200)
 const b=await page.evaluate(id=>window.kw.w.province.bodies.find(b=>b.actor===id),point.id)
 assert.ok(b)
 const diff=()=>page.evaluate(b=>{const q=window.kw.walker;return {d:Math.hypot(b.x-q.x,b.z-q.z),a:Math.atan2(b.x-q.x,q.z-b.z)}},b)
 if((await diff()).d>2.48)await v.walk(b.x,b.z,{near:2.21})
 await v.face((await diff()).a,-.55);await wait(750);await snap('body')
 await pad.press('X',850)
 await page.waitForSelector('.loot-all',{timeout:3500})
 await wait(350);await snap('dress')
 await pad.press('RT');await wait(500)
 assert.ok((await read()).skins>start.skins)
 assert.ok(await page.evaluate(()=>window.kw.w.province.bodies.length>0))
 if(kind==='bear')assert.ok(result.hp>=60&&result.felt>=2)
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
