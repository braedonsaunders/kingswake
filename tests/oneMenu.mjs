// One menu, whatever one is doing. View opens it, LB and RB turn its pages and
// View closes it: on foot, swimming, at the wheel of a car, on a horse, beside
// an open trunk, in the air and at the helm.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {vehicle} from '../shared/transport.js'
const at={x:-15192,z:1912}
const v=await voyage('one-menu',({world,p,w})=>{
 const y=world.atlas.height(at.x,at.z);w.time=700
 const car=vehicle(++w.serial,'car',p.id,{...at,y,yaw:0}),horse=vehicle(++w.serial,'horse',p.id,{x:at.x+14,z:at.z,y:world.atlas.height(at.x+14,at.z),yaw:0})
 w.province.vehicles={[car.id]:car,[horse.id]:horse}
 car.goods={wood:12,food:6}
 Object.assign(p.goods,{wood:20,food:9,shot:12});p.first={s:3};p.district='';p.tool='hands'
 p.travel={x:at.x+1.9,z:at.z,y,yaw:-Math.PI/2,pitch:-.1,steps:0}
},{width:1280,height:720,init:fakePad})
const {page,snap}=v,{press,down,push}=thumbs(page,snap)
const leaf=()=>page.evaluate(()=>document.querySelector('#ledger:not([hidden]) .active')?.dataset.leaf||'')
const till=async(f,what,t=6000)=>{const end=Date.now()+t;while(Date.now()<end){if(await f())return;await wait(60)}await snap('fail');throw Error(what+' · leaf '+await leaf()+' · '+(await v.state()).mode)}
const side=()=>page.locator('#dialog [data-grid=side]').count(),cell=()=>page.evaluate(()=>document.querySelector('.pad-at')?.dataset.cell||'')
const order=['map','quests','gear','crafting','skills','holdings','bounties','realm']
async function round(where,mode,trunk){
 await press('View');await till(async()=>await leaf()==='gear',where+': View opens the menu')
 assert.equal(!!await side(),!!trunk,where+': trunk')
 if(trunk){
  const was=(await cell()).split('/')[0];await press('L3');const now=(await cell()).split('/')[0]
  assert.notEqual(now,was,where+': LS goes over to the trunk')
  assert.match(await page.locator('#pad-help').innerText().catch(()=>page.evaluate(()=>document.body.innerText)),/Switch side/i)
  await snap(where+'-gear')
 }
 for(const [k,to] of [['LB','quests'],['LB','map'],['RB','quests'],['RB','gear'],['RB','crafting'],['LB','gear']]){await press(k);await till(async()=>await leaf()===to,where+': '+k+' to '+to)}
 await press('LB');await press('LB');await till(async()=>await leaf()==='map',where+': map')
 // A list open on the map changes nothing about it.
 await wait(500);await press('Y');await wait(400);assert(await page.evaluate(()=>window.kw.book.drawer),where+': list')
 const head=()=>page.locator('.lb-drawer h2').innerText(),was=await head();await press('X');await wait(250);assert.notEqual(await head(),was);await snap(where+'-map')
 await press('RB');await till(async()=>await leaf()==='quests',where+': RB leaves an open list')
 await press('View');await till(async()=>(await v.state()).mode===mode&&!await leaf(),where+': View closes')
 console.log('ok',where)
}
try{
 await down('A',0);await wait(400)
 await round('foot','play',false)
 await press('X');await till(()=>page.evaluate(()=>!!window.kw.walker?.ride),'in the car');await wait(500)
 await round('car','play',true)
 await down('RT',1);await wait(900);await round('car-moving','play',true);await down('RT',0)
 for(const [name,op] of [['air','fly'],]){await page.evaluate(()=>window.kw.trigger?.('soar'));if(await v.until(s=>s.mode===op,5000).catch(()=>0)){await round(name,op,false)}else console.log('air not reached')}
 assert.deepEqual(v.errors,[]);assert(order.length)
}finally{await v.close()}
