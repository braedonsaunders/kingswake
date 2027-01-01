// Ten stacks across in ten presses: wagon trunk, crate/chest, loot bag, and
// store of a landing, with a controller and with a mouse, counting presses
// and counting the goods (plus 8 rapid A presses in one second).
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {vehicle} from '../shared/transport.js'
process.env.VITE_DIAG='1'
const stock={wood:40,stone:30,ore:21,food:12,grain:18,fish:9,sugar:7,cloth:6,furs:5,tools:4},kinds=Object.keys(stock),only=process.argv[2]
const tag=process.env.BIG==='4K'?'4k':process.env.BIG==='1'?'1080':'720'
const view=process.env.BIG==='4K'?{width:3840,height:2160}:process.env.BIG==='1'?{width:1920,height:1080}:{width:1280,height:720}
async function begin(name,where){
 const v=await voyage('oneclick-'+tag+'-'+name,o=>{
  o.p.shipless=false;o.w.time=700;const x=-29400,z=1500;o.ashore(x,z)
  o.p.goods={};o.p.lay=[]
  if(where==='trunk'){
   const c=vehicle(9901,'wagon',o.p.id,{x,z,y:o.world.atlas.height(x,z),yaw:0});(o.w.province.vehicles??={})[9901]=c;o.p.travel.ride=9901
   ;(o.w.province.trunks??={})[9901]={goods:{...stock},lay:kinds.map(k=>[k,stock[k]]),rack:{}}
  }else if(where==='chest'){
   const y=o.world.atlas.height(x+1.2,z)
   o.w.province.builds.push({id:501,kind:'largeChest',done:true,x:x+1.2,y,z,r:0,owner:o.p.id,locked:false,paid:{},goods:{...stock},lay:kinds.map(k=>[k,stock[k]]),rack:{}})
  }else if(where==='loot'){
   o.w.province.loot=[{id:77,x:x+.8,y:o.world.atlas.height(x+.8,z),z,goods:{...stock},lay:kinds.map(k=>[k,stock[k]]),by:'the test',at:o.w.time,until:o.w.time+9999}]
  }else if(where==='store'){
   const y=o.world.atlas.height(x+1.5,z)
   ;(o.w.province.holds??=[]).push({id:88,name:'Pine Landing',x,z,owner:o.p.id,with:[],grade:1})
   ;(o.w.province.hearths??={})[88]={stock:{gold:0,...stock},lines:{},board:{},folk:[],next:0,boat:null,ate:0,wear:{},kept:{},lay:kinds.map(k=>[k,stock[k]]),rack:{}}
   o.w.province.builds.push({id:88,kind:'camp',done:true,x:x+1.5,y,z,r:0,owner:o.p.id,paid:{}})
   o.w.province.builds.push({id:89,kind:'store',done:true,x:x+2,y:o.world.atlas.height(x+2,z),z,r:0,owner:o.p.id,paid:{}})
  }
 },{init:fakePad,...view})
 const t=thumbs(v.page,v.snap)
 const goods=async()=>v.page.evaluate(w=>{
  const g=kw,p={...g.p.goods}
  const c=w==='trunk'?g.w.province.trunks?.[9901]?.goods
   :w==='chest'?g.w.province.builds?.find(b=>b.id===501)?.goods
   :w==='loot'?g.w.province.loot?.find(b=>b.id===77)?.goods
   :g.w.province.hearths?.[88]?.stock
  return {pack:p,there:Object.fromEntries(Object.entries(c||{}).filter(([,n])=>n>0))}
 },where)
 const same=(a,b)=>kinds.every(k=>(a[k]||0)===(b[k]||0))
 const settle=async want=>{for(let i=0;i<40;i++){const q=await goods();if(same(q.pack,want))return q;await wait(100)}return goods()}
 return {...v,t,goods,settle,same}
}
const none=Object.fromEntries(kinds.map(k=>[k,0]))
async function check(name,f){if(only&&!name.includes(only))return;const t0=Date.now();try{await f();console.log('ok  ',name,Math.round((Date.now()-t0)/1000)+' s')}catch(e){process.exitCode=1;console.log('FAIL',name,e.message.slice(0,500))}}
const cells=(v,side)=>v.page.$$eval(`[data-grid=${side}] [data-cell]:not(.iv-empty)`,l=>l.map(e=>e.dataset.key))
const burstA=(v,count)=>v.page.evaluate(async n=>{
 const raf=()=>new Promise(r=>requestAnimationFrame(r))
 const set=on=>{const p=window.__pad;p.connected=true;p.timestamp++;p.buttons[0]={pressed:on,touched:true,value:+on}}
 const t0=performance.now()
 for(let i=0;i<n;i++){set(true);await raf();set(false);await raf()}
 return Math.round(performance.now()-t0)
},count)
async function open(v,where){
 await v.page.waitForFunction(()=>window.kw?.walker&&kw.mode==='play',{timeout:60000});await wait(2000)
 await v.page.evaluate(w=>{
  const target=w==='trunk'?kw.transport.trunk()
   :w==='chest'?{at:'chest',id:501}
   :w==='loot'?{at:'loot',id:77}
   :{at:'store',hold:88}
  kw.inventory.open(target)
 },where)
 await v.page.waitForSelector('[data-grid=side]');await wait(350)
}
async function padTen(v,where,snapExtras=false){
 await v.t.press('A')
 // Verify opening while A is down does NOT act on the first square.
 await v.t.down('A');await open(v,where);await v.page.evaluate(()=>new Promise(r=>requestAnimationFrame(r)));await v.t.down('A',0);await v.page.evaluate(()=>new Promise(r=>requestAnimationFrame(r)))
 assert.equal((await cells(v,'side')).length,10,'opening press must not act on first square')
 assert.equal(await v.page.evaluate(()=>document.activeElement?.dataset?.cell),'side/0')
 assert.equal(await v.page.$('.iv-amount'),null,'no amount slider in main path')
 const strip=await v.page.$eval('.iv-detail .iv-ways',e=>e.textContent)
 assert.match(strip,/Take/);assert.match(strip,/Take half/);assert.match(strip,/More/)
 assert.ok(!strip.includes('—'),'no em dash in bottom strip')
 if(snapExtras)await v.snap('open')
 // 8 rapid A presses within one second, then 2 more = 10 presses for 10 stacks.
 const rapidMs=await burstA(v,8)
 assert.ok(rapidMs<1000,'8 rapid presses took '+rapidMs+' ms')
 const mid=await v.page.evaluate(()=>[...document.querySelectorAll('[data-grid=side] [data-cell]:not(.iv-empty)')].length)
 assert.equal(mid,2,'8 rapid A presses leave exactly 2 stacks in '+where)
 if(snapExtras)await v.snap('during')
 await burstA(v,2)
 const q=await v.settle(stock)
 assert.ok(v.same(q.pack,stock),where+' 10 presses moved all 10 stacks: '+JSON.stringify([kinds.map(k=>q.pack[k]),q.there]))
 assert.ok(v.same(q.there,none),where+' container emptied: '+JSON.stringify(q.there))
}
async function mouseTen(v,where,snapExtras=false){
 await open(v,where)
 assert.equal(await v.page.$('.iv-amount'),null,'no amount slider in main path')
 if(snapExtras){
  const b0=await v.page.locator('[data-cell="side/0"]').boundingBox()
  await v.page.mouse.move(b0.x+b0.width/2,b0.y+b0.height/2);await wait(120)
  await v.snap('open')
 }
 let clicks=0
 for(let i=0;i<10;i++){
  const b=await v.page.locator(`[data-cell="side/${i}"]`).boundingBox()
  assert.ok(b,'cell side/'+i+' exists in '+where)
  await v.page.mouse.click(b.x+b.width/2,b.y+b.height/2);clicks++
  if(snapExtras&&i===2){await wait(100);await v.snap('during')}
 }
 assert.equal(clicks,10)
 const q=await v.settle(stock)
 assert.ok(v.same(q.pack,stock),where+' 10 clicks moved all 10 stacks: '+JSON.stringify([kinds.map(k=>q.pack[k]),q.there]))
 assert.ok(v.same(q.there,none),where+' container emptied: '+JSON.stringify(q.there))
}
const jobs=[
 ['controller trunk',async()=>{
  const v=await begin('pad-trunk','trunk');try{
   await padTen(v,'trunk',true)
   await v.snap('taken')
   await v.t.press('LB');assert.match(await v.page.evaluate(()=>document.activeElement?.dataset?.cell),/^pack\//)
   await v.t.press('X');await wait(500);let q=await v.goods();assert.equal(Object.values(q.there).reduce((a,b)=>a+b,0)>0,true,'half of one is back')
   await v.snap('half')
   await v.t.press('R3');await wait(120);await v.snap('popover');assert.ok(await v.page.$('.iv-pop .iv-amount'));await v.t.press('B');await wait(100);assert.ok(!await v.page.$('.iv-pop'))
   // Single-press RT takes everything, single-press LT puts everything in.
   await v.t.press('RT');q=await v.settle(stock);assert.ok(v.same(q.pack,stock),'RT single tap takes everything')
   await v.t.press('LT');q=await v.settle(none);assert.ok(v.same(q.there,stock),'LT single tap puts everything in '+JSON.stringify([kinds.map(k=>q.pack[k]),q.there]))
   // Cross-panel D-pad jump from pack last column to side first column and back.
   await v.page.evaluate(()=>document.querySelector('[data-cell="pack/5"]').focus())
   await v.t.press('Right');assert.equal(await v.page.evaluate(()=>document.activeElement?.dataset?.cell),'side/0')
   await v.t.press('Left');assert.equal(await v.page.evaluate(()=>document.activeElement?.dataset?.cell),'pack/5')
   await v.t.press('B');await wait(250);assert.equal(await v.page.evaluate(()=>kw.mode),'play');assert.deepEqual(v.errors,[])
  }finally{await v.close()}
 }],
 ['mouse trunk',async()=>{
  const v=await begin('mouse-trunk','trunk');try{
   await mouseTen(v,'trunk',true)
   const first=await v.page.locator('[data-grid=pack] [data-key=wood]').boundingBox()
   await v.page.mouse.move(first.x+20,first.y+20);await wait(150);await v.snap('hover')
   await v.page.mouse.click(first.x+20,first.y+20,{button:'right'});await wait(500);const q=await v.goods();assert.equal(q.there.wood,20,'right click sends half')
   await v.page.keyboard.press('KeyV');await wait(150);await v.snap('popover');assert.ok(await v.page.$('.iv-pop .iv-amount'))
   await v.page.keyboard.press('Escape');await wait(120);assert.ok(!await v.page.$('.iv-pop'))
   assert.deepEqual(v.errors,[])
  }finally{await v.close()}
 }],
 ['controller chest',async()=>{
  const v=await begin('pad-chest','chest');try{
   await padTen(v,'chest',false)
   assert.deepEqual(v.errors,[])
  }finally{await v.close()}
 }],
 ['mouse chest',async()=>{
  const v=await begin('mouse-chest','chest');try{
   await mouseTen(v,'chest',false)
   assert.deepEqual(v.errors,[])
  }finally{await v.close()}
 }],
 ['controller bag',async()=>{
  const v=await begin('pad-bag','loot');try{
   await padTen(v,'loot',false)
   assert.deepEqual(v.errors,[])
  }finally{await v.close()}
 }],
 ['mouse bag',async()=>{
  const v=await begin('mouse-bag','loot');try{
   await mouseTen(v,'loot',false)
   await v.snap('empty')
   assert.deepEqual(v.errors,[])
  }finally{await v.close()}
 }],
 ['controller store',async()=>{
  const v=await begin('pad-store','store');try{
   await padTen(v,'store',false)
   assert.deepEqual(v.errors,[])
  }finally{await v.close()}
 }],
 ['mouse store',async()=>{
  const v=await begin('mouse-store','store');try{
   await mouseTen(v,'store',false)
   assert.deepEqual(v.errors,[])
  }finally{await v.close()}
 }]
]
for(const [name,f] of jobs)await check(name,f)
