import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {toWorld} from '../shared/galleyDeck.js'
import {galleyAt,shipOf} from '../shared/galleys.js'
import assert from 'node:assert/strict'
for(const mode of process.argv.length>2?process.argv.slice(2):['shore','helm']){
 const helm=mode==='helm',map=helm?'#nv-map':'#lb-map'
 const v=await voyage('waypoints',({world,p,w})=>{
  p.shipless=false;w.time=560
  if(helm){
   const s=galleyAt(world.atlas,shipOf.get('augusta'),560)
   p.travel=null;p.atYard=false
   Object.assign(p.ship,toWorld(s,-80,0),{active:true,anchor:true,sail:0,canvas:0})
  }
 },{width:1440,height:860,init:fakePad})
 const {page,snap}=v,{press,push}=thumbs(page,snap)
 const waypoint=()=>page.evaluate(()=>window.kw.p.waypoint)
 const check=async yes=>page.waitForFunction(v=>!!window.kw.p.waypoint===v,yes,{timeout:3500})
 try{
  await thumbs(page,snap).down('A',0);await wait(800)
  await press('Left')
  await page.waitForSelector(map,{timeout:4000})
  await wait(550);await snap(mode+'-open')
  await press('A');await check(true)
  const a=await waypoint()
  await press('A');await check(false)
  await push('L',-.72,0,430)
  await press('RT',620)
  await push('R',0,-.55,360)
  await press('A');await check(true)
  const b=await waypoint();console.log(mode,a,b)
  assert(b.x<a.x-1000)
  await snap(mode+'-marked')
  await press('Down')
  assert(await page.locator('.pad-at').count())
  await snap(mode+'-buttons')
  if(helm){
   // The collections open over the same water, and close again to the wheel.
   const b=await page.locator('#nv-card').boundingBox();assert(b.x>76&&b.x+b.width<1440&&b.y+b.height<860)
   await press('Y');await wait(700);assert(await page.locator('.lakebook.open').isVisible());await snap('helm-book')
   await press('B');await wait(350)
  }
  await press('B')
  await wait(620);await snap(mode+'-world')
  if(helm)assert.equal((await v.state()).mode,'nav')
  if(!helm){
   assert(await page.locator('#waypoint').isVisible())
   await v.key('KeyM');await wait(500)
   // A card can cover the old point after a long controller pan.
   const point=async side=>page.locator(map).evaluate((el,side)=>{
    const r=el.getBoundingClientRect()
    for(const u of [.3,.2,.4])for(const v of [.68,.37,.78]){
     const x=r.x+r.width*(side?1-u:u),y=r.y+r.height*v
     if(document.elementFromPoint(x,y)===el)return [x,y]
    }
    throw Error('No exposed chart')
   },side)
   const left=await point(false)
   await page.mouse.click(...left)
   await page.waitForFunction(x=>window.kw.p.waypoint&&window.kw.p.waypoint.x!==x,b.x,{timeout:3500})
   assert.notEqual((await waypoint()).x,b.x)
   await page.mouse.click(...left);await check(false)
   await page.mouse.click(...await point(true));await check(true)
   await v.key('Escape');await wait(300)
   await v.key('F4');await wait(1200);await snap('flight')
   assert.equal((await v.state()).mode,'fly')
  }
  assert.deepEqual(v.errors,[])
 }catch(e){console.log(v.errors);await snap(mode+'-failure');throw e}finally{await v.close()}
}
