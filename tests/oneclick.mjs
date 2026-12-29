// Ten stacks across in ten presses: a car's trunk and a loot bag, with a
// controller and with a mouse, counting presses and counting the goods.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {vehicle} from '../shared/transport.js'
process.env.VITE_DIAG='1'
const stock={wood:40,stone:30,ore:21,food:12,grain:18,fish:9,sugar:7,cloth:6,furs:5,tools:4},kinds=Object.keys(stock),only=process.argv[2]
const big=process.env.BIG==='1'?{width:1920,height:1080}:{width:1280,height:720}
async function begin(name,where){
 const v=await voyage('oneclick-'+name,o=>{
  o.p.first={s:9};o.w.time=700;const x=-29400,z=1500;o.ashore(x,z)
  o.p.goods={};o.p.lay=[]
  if(where==='trunk'){
   const c=vehicle(9901,'car',o.p.id,{x,z,y:o.world.atlas.height(x,z),yaw:0});(o.w.province.vehicles??={})[9901]=c;o.p.travel.ride=9901
   ;(o.w.province.trunks??={})[9901]={goods:{...stock},lay:kinds.map(k=>[k,stock[k]]),rack:{}}
  }else o.w.province.loot=[{id:77,x:x+.8,y:o.world.atlas.height(x+.8,z),z,goods:{...stock},by:'the test',at:o.w.time,until:o.w.time+9999}]
 },{init:fakePad,...big})
 const t=thumbs(v.page,v.snap)
 const goods=async()=>v.page.evaluate(()=>{const g=kw,p={...g.p.goods};const c=g.w.province.trunks?.[9901]?.goods||g.w.province.loot?.find(b=>b.id===77)?.goods||{};return {pack:p,there:Object.fromEntries(Object.entries(c).filter(([,n])=>n>0))}})
 const same=(a,b)=>kinds.every(k=>(a[k]||0)===(b[k]||0))
 const settle=async want=>{for(let i=0;i<30;i++){const q=await goods();if(same(q.pack,want))return q;await wait(100)}return goods()}
 return {...v,t,goods,settle,same}
}
const none=Object.fromEntries(kinds.map(k=>[k,0]))
async function check(name,f){if(only&&!name.includes(only))return;const t0=Date.now();try{await f();console.log('ok  ',name,Math.round((Date.now()-t0)/1000)+' s')}catch(e){process.exitCode=1;console.log('FAIL',name,e.message.slice(0,500))}}
const cells=(v,side)=>v.page.$$eval(`[data-grid=${side}] [data-cell]:not(.iv-empty)`,l=>l.map(e=>e.dataset.key))
async function open(v,where){
 await v.page.waitForFunction(()=>window.kw?.walker&&kw.mode==='play',{timeout:60000});await wait(2500)
 await v.page.evaluate(w=>kw.inventory.open(w==='trunk'?kw.transport.trunk():{at:'loot',id:77}),where)
 await v.page.waitForSelector('[data-grid=side]');await wait(400)
}
await Promise.all([
 check('controller trunk',async()=>{
  const v=await begin('pad','trunk');try{
   await v.t.press('A');await open(v,'trunk');await v.snap('open')
   assert.equal((await cells(v,'side')).length,10)
   const at=await v.page.evaluate(()=>document.activeElement?.dataset?.cell);assert.equal(at,'side/0')
   // As fast as a thumb goes: ten presses in about two seconds.
   for(let i=0;i<10;i++){await v.t.down('A');await wait(90);await v.t.down('A',0);await wait(110);if(i===3)await v.snap('during')}
   let q=await v.settle(stock);assert.ok(v.same(q.pack,stock),'all ten are in the pack: '+JSON.stringify([kinds.map(k=>q.pack[k]),q.there]));assert.ok(v.same(q.there,none))
   await v.snap('taken');await v.t.press('LB');assert.match(await v.page.evaluate(()=>document.activeElement?.dataset?.cell),/^pack\//)
   await v.t.press('X');await wait(500);q=await v.goods();assert.equal(Object.values(q.there).reduce((a,b)=>a+b,0)>0,true,'half of one is back')
   await v.snap('half');await v.t.press('R3');await v.snap('more');assert.ok(await v.page.$('.iv-amount'));await v.t.press('B');assert.ok(!await v.page.$('.iv-amount'))
   await v.t.press('RT');q=await v.settle(stock);assert.ok(v.same(q.pack,stock),'everything taken')
   await v.t.down('LT');await wait(1400);await v.t.down('LT',0);q=await v.settle(none);assert.ok(v.same(q.there,stock),'held: everything put in '+JSON.stringify([kinds.map(k=>q.pack[k]),q.there]))
   await v.t.press('B');await wait(300);assert.equal(await v.page.evaluate(()=>kw.mode),'play');assert.deepEqual(v.errors,[])
  }finally{await v.close()}
 }),
 check('mouse trunk',async()=>{
  const v=await begin('mouse','trunk');try{
   await open(v,'trunk')
   for(let i=0;i<10;i++){const b=await v.page.locator(`[data-cell="side/${i}"]`).boundingBox();await v.page.mouse.click(b.x+b.width/2,b.y+b.height/2);if(i===2){await wait(120);await v.snap('during')}}
   let q=await v.settle(stock);assert.ok(v.same(q.pack,stock),'ten clicks, ten stacks: '+JSON.stringify([kinds.map(k=>q.pack[k]),q.there]))
   const first=await v.page.locator('[data-grid=pack] [data-key=wood]').boundingBox();await v.page.mouse.move(first.x+20,first.y+20);await wait(150);await v.snap('hover')
   await v.page.mouse.click(first.x+20,first.y+20,{button:'right'});await wait(600);q=await v.goods();assert.equal(q.there.wood,20,'right click sends half')
   await v.page.keyboard.press('KeyV');await wait(150);await v.snap('amount');assert.ok(await v.page.$('.iv-amount'));assert.deepEqual(v.errors,[])
  }finally{await v.close()}
 }),
 check('mouse bag',async()=>{
  const v=await begin('bag','loot');try{
   await open(v,'loot')
   for(let i=0;i<10;i++){const b=await v.page.locator(`[data-cell="side/${i}"]`).boundingBox().catch(()=>null);if(!b)break;await v.page.mouse.click(b.x+b.width/2,b.y+b.height/2)}
   const q=await v.settle(stock);assert.ok(v.same(q.pack,stock),'ten clicks empty the bag: '+JSON.stringify([kinds.map(k=>q.pack[k]),q.there]));await v.snap('empty');assert.deepEqual(v.errors,[])
  }finally{await v.close()}
 })
])
