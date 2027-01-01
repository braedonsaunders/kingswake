// Run in the browser queue. The game itself opens the book and musters the wing.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {vessel} from '../shared/navy.js'
import {reportCrime} from '../server/reputation.js'

const v=await voyage('warrants',({world,p,w})=>{
 w.time=700;p.travel=null;p.shipless=false;p.atYard=false;p.district=''
 p.jobs.done['elm.chain']=1
 Object.assign(p.ship,vessel(p.id,{id:'west',x:5000,z:0,yaw:0},'schooner'),{active:true,ambush:1e8,total:9000,anchor:true})
 reportCrime(world,p,p.ship,'sinking',22,6)
 w.time+=90
},{init:fakePad,quality:'high',width:1600,height:900,preload:'./tests/fightFixture.mjs'})
const {page}=v,pad=thumbs(page,v.snap)
try{
 await v.until(s=>s.mode==='nav')
 await v.ask('({world,p})=>{world.helms.get(p.id).calm=0;return p.justice.level}')
 await wait(3500)
 await v.snap('wing')
 const bar=await page.locator('.watch-status').first().innerText()
 console.log('Helm',bar)
 assert.match(bar,/★{6}/)
 await v.key('KeyM');await wait(2400);await v.snap('waters')
 await v.key('Escape');await wait(500)
 await pad.down('Menu',0);await wait(350)
 await pad.press('Menu',240);await wait(650);await v.snap('pause')
 await page.locator('[data-do=writ]').waitFor({state:'visible',timeout:3000})
 await pad.reach('writ')
 await pad.press('A');await wait(450)
 await v.snap('book')
 assert.match(await page.locator('.writ').innerText({timeout:3000}),/★{6}/)
 await pad.press('B');await wait(400)
 await v.until(s=>s.mode==='nav',4500)
 const count=await v.ask('({w,p})=>w.fleet.enemies.filter(e=>e.warrant===p.id).length')
 console.log('Wing',count)
 assert.equal(count,5)
 await v.key('Escape')
 await page.locator('[data-do=writ]').click({timeout:4000})
 await page.locator('[data-do=writ-dark]').focus()
 await v.key('Enter')
 await v.until(s=>s.mode==='nav',4500)
 await wait(500)
 assert.equal(await v.ask('({p})=>p.ship.unlit'),true)
 await wait(9000)
 await v.snap('pursuit')
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
