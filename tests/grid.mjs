// VITE_DIAG=1 [YARD=/path/to/save-copy.json] node tests/grid.mjs
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {stock} from '../tools/testyard.mjs'
import {found} from '../server/holds.js'
import {emptyGoods} from '../server/goods.js'
import {recipes} from '../shared/workshop.js'
import {productKey} from '../src/workshopProduct.js'

const cases=['pick','musket','jerkin','powder','wood','pemmican','poultice']
let yard,armour,box,store,pile,table,body
const v=await voyage('grid',({world,w,p})=>{
 p.first={s:9};w.time=720
 const add=o=>{const b={id:++w.serial,done:true,paid:{},owner:p.id,r:0,...o};w.province.builds.push(b);return b}
 const bear=found(world,p,add({kind:'camp',x:-19638.5,z:-774.5,y:2.18,paid:{wood:2}}));bear.name='Bear Landing'
 const original=process.env.YARD&&JSON.parse(readFileSync(process.env.YARD)).w.province.builds.filter(b=>b.rack&&b.kind==='largeChest')
 const row=original||stock(world,p).row
 const q=p.travel,near=(x,z)=>({x:q.x+x,y:q.y,z:q.z+z})
 const copy=(n,x)=>add({kind:'largeChest',...near(x,-1.85),label:row[n].label,goods:structuredClone(row[n].goods),lay:structuredClone(row[n].lay),rack:structuredClone(row[n].rack)}).id
 yard=copy(0,-1.25);armour=copy(1,1.25)
 box=add({kind:'largeChest',...near(2,1.75),goods:emptyGoods(),lay:[]}).id
 const home=found(world,p,add({kind:'camp',...near(-5,0),paid:{wood:2}}));store=home.id
 home.name='Test'
 pile=++w.serial;w.province.piles.push({...near(0,1.5),id:pile,by:p.name,goods:{...emptyGoods(),food:1}})
 body=++w.serial;(w.province.loot??=[]).push({id:body,body:true,by:'Archer',until:4000,...near(0,-1),goods:{bow:1,gold:15,poultice:1},weapon:{key:'bow',grade:2,condition:68}})
 table=add({kind:'deck',...near(0,3.7),furniture:['loom','pot'].map((kind,i)=>({id:++w.serial,kind,r:0,...near(i-.5,2.35)}))}).id
 Object.assign(p.gear,{musket:2,jerkin:2});p.condition={musket:76}
 Object.assign(p.goods,{wood:9,ore:12,cloth:10,powder:6,pemmican:4,poultice:2,berries:8,grain:9})
},{width:1280,height:720,framed:true,init:fakePad})
const {page,frame:f,snap}=v,{press,down}=thumbs(f,snap)
page.setDefaultTimeout(4000)
const open=async(at,id,hold)=>{
 await f.evaluate(c=>kw.inventory.open(c),{at,id,hold})
 await f.locator('[data-grid=side]').waitFor()
}
const close=async()=>{await v.key('Escape');await v.until(s=>s.mode==='play',3000)}
const square=(side,k)=>f.locator(`[data-grid="${side}"] [data-key="${k}"]`).first()
async function move(k,side,pad,i){
 const a=square(side,k),to=side==='pack'?'side':'pack'
 await a.waitFor()
 if(pad){
  await a.focus();await f.waitForFunction(([side,k])=>document.querySelector('.pad-at')?.matches('[data-grid='+side+'] [data-key='+k+']'),[side,k],{timeout:2200})
  await press('A')
 }else if(i===0)await a.dragTo(f.locator(`[data-grid="${to}"] .iv-empty`).first())
 else if(i===1)await a.dblclick({delay:35})
 else await a.click({modifiers:['Shift']})
 await square(to,k).waitFor()
 await a.waitFor({state:'hidden'})
 await f.waitForFunction(([k,mine])=>!!(kw.p.gear[k]||kw.p.issued[k]||kw.p.goods[k])===mine,[k,to==='pack'],{timeout:3500})
}
try{
 await open('chest',yard)
 await press('Down');await wait(500)
 for(const [width,height] of [[1280,720],[1512,860],[1920,1080],[3840,2160]]){
  await page.setViewportSize({width,height});await wait(550)
  await snap('chest-'+width)
  const grids=await f.evaluate(()=>[...document.querySelectorAll('.iv-grid')].map(el=>{
   const r=el.getBoundingClientRect()
   return [el.scrollWidth-el.clientWidth,Math.round(innerHeight-r.bottom),Math.round(r.height/innerHeight*100),el.querySelectorAll('[data-key]').length,el.querySelectorAll('img').length-[...el.querySelectorAll('img')].filter(i=>i.naturalWidth).length]
  }))
  console.log(width,grids)
  assert.equal(grids.length,2)
  for(const [overflow,gap,percent,,missing] of grids)assert(overflow<=1&&gap>0&&percent>53&&!missing)
  assert(grids[1][3]>=29)
 }
 await page.setViewportSize({width:1512,height:860});await wait(350)
 await close();await open('chest',armour);await wait(380);await snap('armour');await close()
 await f.evaluate(id=>{const b=kw.w.province.builds.find(b=>b.id===id);kw.workshop.open(b,b.furniture[0])},table)
 for(const id of ['spin','wraps','cookpemmican','cookbannock','cookvenison']){
  if(id==='cookpemmican')await f.locator('[data-wk^="station:"]').last().click()
  await f.locator(`[data-wk="recipe:${id}"]`).click()
  const img=f.locator('.wk-result img');await img.evaluate(i=>i.decode())
  assert.equal(await img.getAttribute('src'),'/art/gear/'+productKey(recipes[id][4])+'.webp')
  await snap(id)
 }
 await close()
 if(!process.env.PICTURES)for(const ref of [['chest',box],['store',undefined,store],['pile',pile],['hold']]){
  await open(...ref)
  for(const pad of [false,true]){
   if(pad)await press('Down')
   for(const side of ['pack','side'])for(const [i,k] of cases.entries()){
    try{await move(k,side,pad,i)}catch(e){console.log('Failed:',ref,pad,side,k,await f.evaluate(()=>[document.querySelector('.pad-at')?.dataset.cell,document.querySelector('#notices')?.innerText]));throw e}
   }
   console.log(ref[0],pad?'pad':'mouse',cases.join(','))
  }
  await close()
 }
 {
  const {gold,goods}=(await v.state()).player
  await open('loot',body);await wait(400)
  await snap('body')
  await square('side','bow').click({modifiers:['Shift']})
  await v.until(s=>s.player.gear.bow===2&&s.player.condition.bow===68,3000)
  await press('Down');await press('RT')
  await v.until(s=>s.player.gold===gold+15&&s.player.goods.poultice===goods.poultice+1,3000)
 }
 assert.deepEqual(v.errors,[])
} catch(e){await snap('fail');console.log(v.errors);throw e}finally{await v.close()}
