// Aboard Daybreak after the sale. SLOW=1 for a cold tunnel,
// WALK=1 to walk both ways instead of taking the ladder. PAD=1 to use Xbox X.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {gangway} from '../shared/gangway.js'
import {fakePad,thumbs} from './gamepad.mjs'
process.env.VITE_DIAG='1'
const {WALK,SLOW,PAD}=process.env
let dock,D
const v=await voyage('daybreak',({world,p,w})=>{
 w.time=700
 dock=gangway(world.atlas,w.province,p.ship);D=dock.at.D
},{init:fakePad,network:SLOW&&{latency:60,downloadThroughput:2500000,uploadThroughput:2500000}})
const {page,key,until,state,snap}=v,pad=thumbs(page,snap)
// The plank moves with the berth. Jump clear of the ship on its outer side.
const foot=dock.at.foot
const aim=async to=>{const q=(await state()).travel;await v.face(Math.atan2(to.x-q.x,q.z-to.z),-.12);await wait(220)}
const walk=async (to,near=.34)=>v.walk(to.x,to.z,{near,t:9000})
const report=async label=>{
 const s=await state(),q=s.travel,o=q&&D.local(q.x,q.z)
 console.log(label,s.mode,q&&[o.x,o.z,q.y].map(x=>x.toFixed(2)),s.prompt,await page.textContent('#quest'))
 return s
}
try{
 await wait(1100)
 await walk(D.world(0,foot))
 // Approach the foot of the plank facing the deck. Stop at the prompt
 // instead of steering in a circle if one frame carries us past the mark.
 await aim(dock.deck);await page.keyboard.down('KeyW')
 try{await page.waitForFunction(()=>/Go aboard Daybreak/.test(document.getElementById('prompt').textContent)&&JSON.parse(window.render_game_to_text()).travel.gang,null,{timeout:2500})}
 finally{await page.keyboard.up('KeyW')}
 await wait(240);const sold=await report('sold');assert.match(sold.prompt,/Go aboard Daybreak/);await snap('sold')
 if(PAD){await pad.press('L3');await wait(240)}
 // Measure through the first painted frame on deck. Do not include screenshots.
 await page.evaluate(()=>{
  const b=window.testBoard={start:performance.now(),worst:0};let last=b.start
  requestAnimationFrame(function tick(){
   const now=performance.now();b.worst=Math.max(b.worst,now-last);last=now
   if(!document.querySelector('#loading').hidden)b.loading=true
   if(JSON.parse(window.render_game_to_text()).travel?.aboard)b.elapsed??=now-b.start
   if(!b.elapsed||now-b.start<b.elapsed+700)requestAnimationFrame(tick)
  })
 })
 if(WALK){
  await page.keyboard.down('KeyW')
  try{await page.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).travel?.aboard,null,{timeout:2800})}finally{await page.keyboard.up('KeyW')}
 }
 else if(PAD)await pad.press('X')
 else await key('KeyE')
 await until(s=>s.travel?.aboard,3000);await wait(850)
 const aboard=await report('aboard');assert.ok(!aboard.player.ship.active)
 const timings=await page.evaluate(()=>{
  const b=window.testBoard,r=performance.getEntriesByType('resource'),fetches=r.filter(o=>o.startTime>=b.start)
  return {...b,atlas:r.filter(o=>o.name.includes('/lake/')).map(o=>[o.name.split('/').pop(),o.duration,o.transferSize]),measures:Object.fromEntries(performance.getEntriesByType('measure').filter(o=>o.name.startsWith('ship.')).map(o=>[o.name,o.duration])),requests:fetches.length,bytes:fetches.reduce((n,o)=>n+o.transferSize,0)}
 })
 console.log(timings);assert.ok(!timings.loading&&(WALK||timings.elapsed<1000),JSON.stringify(timings))
 if(SLOW)assert.ok(timings.worst<100,'Slowest boarding frame '+timings.worst+' ms')
 assert.match(await page.textContent('#landfall'),/came with the boat/)
 await snap('aboard')
 if(WALK){
  await walk(dock.foot,.28);assert.ok(!(await state()).travel.swim)
  await walk(dock.deck,.3);await until(s=>s.travel.aboard,2000)
 }
 if(PAD){
  await pad.stick('L',0,-1)
  try{await until(s=>/Cast off/.test(s.prompt),5000)}finally{await pad.stick('L',0,0)}
 }else{
  if(WALK)await aim(dock.helm)
  await page.keyboard.down('KeyW')
  try{await until(s=>/Cast off/.test(s.prompt),5000)}finally{await page.keyboard.up('KeyW')}
 }
 const helm=await report('wheel');assert.match(helm.prompt,/Cast off/);await snap('wheel')
 await page.evaluate(()=>{
  const b=window.testCast={start:performance.now(),worst:0};let last=b.start
  requestAnimationFrame(function tick(){
   const now=performance.now();b.worst=Math.max(b.worst,now-last);last=now
   if(!document.querySelector('#loading').hidden)b.loading=true
   if(JSON.parse(window.render_game_to_text()).mode==='nav')b.elapsed??=now-b.start
   if(now-b.start<800)requestAnimationFrame(tick)
  })
 })
 if(PAD)await pad.press('X');else await key('KeyE')
 await until(s=>s.mode==='nav'&&s.nav?.ship?.active,4000);await wait(900)
 const cast=await page.evaluate(()=>window.testCast);console.log('Cast off',cast);assert.ok(!cast.loading&&cast.elapsed<1000)
 if(SLOW)assert.ok(cast.worst<100,'Slowest cast-off frame '+cast.worst+' ms')
 await snap('away');assert.deepEqual(v.errors,[])
 console.log('daybreak ok')
}catch(e){await report('failed');await snap('failed');throw e}
finally{await v.close()}
