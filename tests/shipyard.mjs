import {pullUp} from '../server/navy.js'
import {hulls} from '../shared/navy.js'
import {castOff} from './castOff.mjs'
// The yard: the list of everything it builds, and three of them bought and taken out.
// node tests/shipyard.mjs
process.env.VITE_DIAG='1'
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
const v=await voyage('shipyard',({world,p,w})=>{pullUp(world,p.ship,world.atlas.ports.find(o=>o.id==='elm'));w.workshop.known.forge=true;w.time=700;p.shipless=false;p.gold=1000.001;p.travel=null;p.atYard=true;Object.assign(p.ship,{active:false,total:9000})},{width:1600,height:960,quality:'low',options:{chosenFor:'benchmark'},preload:'./tests/fightFixture.mjs'})
const {page}=v,ship=()=>page.evaluate(()=>{const {hull,active,speed}=window.kw.p.ship;return {hull,active,speed,gold:window.kw.p.gold}})
const until=async(f,t=9000)=>{const end=Date.now()+t;while(Date.now()<end){const s=await ship();if(f(s))return s;await wait(80)}throw Error('waited for '+f+' '+JSON.stringify(await ship()))}
const loaded=new Set()
page.on('request',q=>{if(q.url().includes('/art/gear/yard-'))loaded.add(q.url())})
try{
 await v.until(s=>s.mode==='nav',60000);await wait(2000);await v.snap('1-list')
 const browse=async()=>{
  if(await page.locator('[data-nav="tab/hull"]').isVisible())await page.click('[data-nav="tab/hull"]')
  await page.click('[data-nav="shelf/hull"]')
 }
 const choose=async k=>{
  if(!await page.locator('.ct-grid').isVisible())await browse()
  await page.click('[data-item="hull/'+k+'"]')
  await page.click('[data-ct=buy]')
 }
 assert.equal(loaded.size,0)
 await browse()
 assert.equal(await page.locator('.ct-tile').count(),Object.keys(hulls).length)
 for(const key in hulls)assert.equal(await page.locator(`[data-item="hull/${key}"]`).count(),1,key)
 await page.click('[data-item="hull/liner"]')
 assert.match(await page.innerText('.ct-detail'),/Sturgeon’s Gate/)
 const inspect=async (slot,id)=>{
  await page.click('[data-item="'+slot+'/'+id+'"]')
  const art=page.locator('.ct-picture img')
  await art.evaluate(o=>o.decode())
  assert.ok((await art.getAttribute('src')).endsWith('/yard-'+id+'.webp'))
  assert.ok(await page.locator('.ct-grid .ct-art').evaluateAll(async list=>{
   for(const o of list){
    const pic=o.querySelector('img')
    if(!pic)return false
    await pic.decode()
    if(Math.max(pic.naturalWidth,pic.naturalHeight)<360)return false
   }
   return true
  }))
 }
 await inspect('hull','packet')
 assert.equal(loaded.size,20)
 await wait(600);await v.snap('tiers')
 await page.click('[data-ct=close]')
 for(const [tab,slot,id] of [['gun','deck','bolt'],['rig','rig','lateen'],['deck','frame','beak']]){
  await page.click('[data-nav="tab/'+tab+'"]')
  await page.click('[data-nav="shelf/'+slot+'"]')
  await page.click('[data-ct=tab0]')
  await inspect(slot,id)
  await v.snap('fittings-'+tab)
  await page.click('[data-ct=close]')
 }
 await choose('raft');await page.click('[data-nav="pins"]')
 await wait(950)
 assert.equal(await page.locator('#nv-pins button').count(),2)
 assert.equal(await page.locator('[data-nav="tab/gun"]').count(),0)
 await v.snap('staff')
 await page.click('[data-nav="pins"]')
 for(const k of ['barge','tug','longbarge','frigate']){await choose(k);await wait(1700);await v.snap('2-'+k)}
 assert.match(await page.innerText('#nv-invoice'),/Sturgeon’s Gate/)
 for(const action of ['apply','rebuild','depart'])assert.ok(await page.isDisabled('[data-nav="'+action+'"]'))
 await choose('tug');await wait(500);assert.equal(await page.$('[data-nav="tab/rig"]'),null,'no sails to choose for a steamer')
 assert.match(await page.innerText('.nv-yard'),/10000s 1c/)
 assert.match(await page.innerText('[data-nav="apply"]'),/4300s/)
 await page.click('[data-nav="apply"]');let s=await until(s=>s.hull==='tug');assert.equal(s.gold,570.001)
 await choose('barge');await wait(400);await page.click('[data-nav="apply"]');s=await until(s=>s.hull==='barge');assert.equal(s.gold,250.001)
 // What has been paid for stays paid for.
 await choose('tug');await wait(400);await page.click('[data-nav="apply"]');s=await until(s=>s.hull==='tug');assert.equal(s.gold,250.001)
 const saved=await v.ask('({world})=>new world.constructor(JSON.parse(JSON.stringify(world.save()))).people.rowan.gold')
 assert.equal(saved,250.001)
 await page.click('[data-nav="depart"]');await castOff(page,v);await until(s=>s.active);await wait(1200);await v.key('KeyW');await v.key('KeyW');s=await until(s=>s.speed>10,20000);await v.snap('3-steaming');console.log(JSON.stringify(s))
 assert.deepEqual(v.errors,[]);console.log('ok shipyard')
}catch(e){console.log(e.stack.slice(0,700));await v.snap('fail');process.exitCode=1}finally{await v.close()}
