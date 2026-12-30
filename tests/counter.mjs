// The counter of a harbour and the squares of a pack, in the game itself.
//  OUT=dir SIZE=1280x720 VITE_DIAG=1 node tests/counter.mjs
import {townSpot} from './townSpot.mjs'
import assert from 'node:assert/strict'
import {voyage} from './harness.mjs'
import {townAt} from '../shared/lakeside.js'
import {attend} from '../shared/attend.js'
const [width,height]=(process.env.SIZE||'1280x720').split('x').map(Number);let at
const v=await voyage('counter',({world,p,w,ashore})=>{
 w.time=760;const t=townSpot('west',0,-.3).town;attend(t,w.time);at=t.npc.find(n=>n.role==='market')
 const l=t.local(at.x,at.z),q=t.world(l.x,l.z-1.9);ashore(q.x,q.z,at.y||undefined,Math.atan2(at.x-q.x,q.z-at.z))
 p.first={s:9};p.gold=200;Object.assign(p.goods,{wood:60,fish:24,food:12,stone:8});Object.assign(p.ship,{port:'west',active:false})
},{width,height})
const {page,state,wait,snap}=v,me=()=>page.evaluate(()=>{const p=window.kw.p;return {gold:p.gold,goods:{...p.goods},hold:{...p.ship.goods}}})
try{
 await v.face(Math.atan2(at.x-(await state()).travel.x,(await state()).travel.z-at.z));await wait(400);console.log((await state()).prompt);await snap('before')
 await v.key('KeyE');await wait(1500);await snap('greeting')
 for(let i=0;i<4&&!await page.$('.ct-grid');i++){const more=page.getByText(/^(Something else|Buy or sell goods)$/).first();if(!await more.isVisible().catch(()=>0))break;await more.click();await wait(900)}
 await snap('second')
 if(!await page.$('.ct-grid')){const b=page.locator('[data-realm^="market"]').first();await b.click({timeout:4000});await wait(900)}
 await page.waitForSelector('.ct-grid',{timeout:5000});await wait(500);await snap('market')
 let a=await me();await page.click('[data-item=cloth]');await page.click('[data-ct=buy]');await wait(600);let b=await me()
 assert.equal(b.goods.cloth+b.hold.cloth-a.goods.cloth-a.hold.cloth,10);assert.ok(b.gold<a.gold);console.log('ok bought ten cloth for',a.gold-b.gold)
 a=b;await page.click('[data-ct=mode]:enabled');await page.click('[data-item=fish]');await page.locator('[data-ct=sell]').click({delay:850});await wait(600);b=await me();assert.equal(b.goods.fish,0);assert.ok(b.gold>a.gold);console.log('ok sold the fish for',b.gold-a.gold);await snap('sold')
 for(let i=0;i<3&&(await state()).mode!=='play';i++){await page.keyboard.press('Escape');await wait(600)}
 await v.key('KeyI');await page.waitForSelector('.iv-grid',{timeout:5000});await wait(1200);await snap('inventory')
 assert.ok(await page.locator('.iv-cell[data-cell]:not(.iv-empty)').count()>=3);console.log('ok inventory')
 // The hold of the boat at the pier opens beside the pack.
 console.log('beside it:',await page.locator('.iv-tabs button').allInnerTexts());await page.locator('.iv-tabs button').last().click();await wait(500)
 assert.equal(await page.locator('.iv-grid').count(),2);const from=await me(),wood=page.locator('.iv-side').first().locator('.iv-cell:not(.iv-empty)').filter({hasText:'Timber'}).first()
 await wood.click({modifiers:['Shift']});await wait(900);const to=await me();assert.equal(to.hold.wood,from.hold.wood+from.goods.wood);assert.equal(to.goods.wood,0);console.log('ok timber into the hold');await snap('hold')
 const a0=await page.locator('.iv-side').first().locator('.iv-cell:not(.iv-empty)').filter({hasText:'Stone'}).first().boundingBox(),b0=await page.locator('.iv-right .iv-cell.iv-empty').nth(3).boundingBox()
 await page.mouse.move(a0.x+a0.width/2,a0.y+a0.height/2);await page.mouse.down({button:'right'});await page.mouse.move(b0.x+b0.width/2,b0.y+b0.height/2,{steps:6});await snap('drag');await page.mouse.up({button:'right'});await wait(900)
 const half=await me();assert.equal(half.hold.stone,4);assert.equal(half.goods.stone,4);console.log('ok half the stone by right drag');await snap('halved')
 await v.key('KeyI');await wait(400);assert.equal((await state()).mode,'play')
 assert.deepEqual(v.errors,[])
}catch(e){await snap('failed');throw e}finally{await v.close()}
process.exit()
