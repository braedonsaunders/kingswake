// VITE_DIAG=1. Check both menus, the controller, and a waypoint from an item.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {firstSpace} from '../shared/workshop.js'
import {footing} from '../shared/foundation.js'
import {plans} from '../shared/rules.js'
import {industryTown} from './industryTown.mjs'
let mine,foundry,wharf,h
const [width,height]=(process.env.SIZE||'1440x900').split('x').map(Number)
const framed=width>1600
const v=await voyage('industry',({world,w,p,ashore})=>{
 const t=industryTown(world,p)
 ;({mine,foundry,wharf,h}=t)
 Object.assign(p.goods,{nickel:4,bar:0,garnet:2,soapstone:1,maple:3})
 Object.assign(t.d.stock,{wood:48,stone:32,ore:16,food:40,nsteel:15,bar:8})
 Object.assign(w.workshop.known,{arms:true,join:true,fire:true,forge:true})
 const x=mine.x+2,z=mine.z+8
 const deck={kind:'deck',id:++w.serial,x,z:z+2.3,r:0,owner:p.id,paid:{wood:2},done:true}
 Object.assign(deck,footing(deck,world.atlas,plans.deck))
 deck.furniture=[{id:++w.serial,rev:0,...firstSpace(deck,'kiln',[])}]
 w.province.builds.push(deck)
 ashore(x,z,undefined,Math.atan2(mine.x-x,z-mine.z))
},{width,height,framed,quality:'high',init:fakePad,options:{god:true}})
const {frame:page,snap}=v,{press}=thumbs(page,snap)
const tab=async name=>{await page.locator('.hb .tabs button').filter({hasText:new RegExp('^'+name)}).click();await wait(380)}
const fits=async sel=>assert.ok(await page.evaluate(sel=>{
 const el=document.querySelector(sel),b=el.getBoundingClientRect()
 return b.left>=-1&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1&&el.scrollWidth<=el.clientWidth+2
},sel),sel+' outside the screen')
try{
 v.page.setDefaultTimeout(6500)
 await wait(2300)
 if(!framed)await v.face(Math.atan2(-2,8),-.16)
 await snap('mine')
 await v.key('KeyO')
 await page.click('[data-wk="tab:Craft"]');await page.click('[data-wk="recipe:nsteel"]')
 await wait(350);await snap('workshop');await page.click('[data-wk="craft"]')
 await page.waitForFunction(()=>window.kw.p.goods.nsteel===2)
 assert.equal(await page.evaluate(()=>window.kw.p.goods.nickel),3)
 assert.equal(await page.evaluate(id=>window.kw.w.province.holds.find(h=>h.id===id).stock.bar,h.id),6)
 await v.key('Escape');await wait(300)
 await v.key('KeyG');await page.waitForSelector('.hb');await tab('Work')
 for(const [b,k] of [[mine,'nickel'],[foundry,'nsteel']]){
  const sel='[data-hb="makes/'+b.id+'/'+k+'"]'
  await page.click(sel);await page.waitForSelector(sel+'.on')
 }
 await fits('.hb');await snap('orders')
 await tab('Stores');await page.getByText('Nickel steel',{exact:true}).first().scrollIntoViewIfNeeded()
 await fits('.hb');await snap('stores')
 await tab('Routes');const preview=page.locator('[data-hb^="route/suggest/"]')
 assert.match(await preview.innerText(),/nickel steel/i)
 await preview.click();await wait(300)
 assert.ok(await page.evaluate(({id,b})=>!window.kw.hearths[id].lines[b]?.to,{id:h.id,b:wharf.id}))
 await page.click('[data-hb="route/go"]');await wait(700)
 assert.equal(await page.evaluate(({id,b})=>window.kw.hearths[id].lines[b]?.send,{id:h.id,b:wharf.id}),'nsteel')
 await fits('.hb');await snap('shipment')
 await v.key('Escape');await wait(350);await v.key('KeyI')
 const cell=page.locator('[data-cell^="pack/"][aria-label^="Nickel ore"]').first()
 await cell.click();await wait(350);await fits('.iv-detail');await snap('inventory')
 await v.key('KeyU');await wait(300)
 assert.match(await page.innerText('.mg'),/Foundry/)
 await snap('guide');await fits('.mg')
 await page.click('[data-iv="guide/nsteel"]');await wait(300)
 assert.match(await page.innerText('.mg'),/Masterwork/)
 await snap('steel')
 await press('Down');await press('B');await wait(200)
 assert.match(await page.innerText('.mg h3'),/Nickel ore/)
 // B returns to the product link. Navigate up through the ingredients to the survey.
 for(let i=0;i<6&&!await page.locator('.pad-at[data-iv^="map/u."]').count();i++)await press('Up')
 assert.equal(await page.locator('.pad-at[data-iv^="map/u."]').count(),1,'Xbox can reach the survey')
 await press('A')
 await page.waitForSelector('#lb-card');await wait(1800)
 assert.match(await page.innerText('#lb-card'),/Nickel ore/i)
 await snap('survey')
 assert.equal(await page.locator('#lb-list .on.pad-at').count(),1,'Xbox focus is on the destination')
 await press('A')
 await page.waitForFunction(()=>window.kw.p.waypoint?.name?.includes('Nickel'))
 await press('A')
 await page.waitForFunction(()=>!window.kw.p.waypoint)
 await page.click('[data-lb="uses"]')
 await page.waitForSelector('.mg');await v.key('Escape')
 await page.waitForSelector('#lb-card');await wait(450)
 assert.match(await page.innerText('#lb-card'),/Nickel ore/i)
 assert.deepEqual(v.errors,[])
 console.log('OK · staff, store, route preview and orders, uses, Xbox back, nearest deposit')
}finally{await v.close()}
