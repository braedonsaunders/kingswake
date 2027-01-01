import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {starts,placePlayer} from '../server/starts.js'
import {copper} from '../shared/purse.js'

// The boat is already on the way. Leave the roll alone, then compare
// the actual account with the outcome of this particular crossing.
const v=await voyage('ventures',({world,p,w})=>{
 const point=starts.get('ventures')
 w.time=point.time
 placePlayer(world,p,0,point)
},{width:1440,height:900,quality:'balanced'})
const {page}=v
const item=k=>page.locator('[data-item="'+k+'"]')
const buy=()=>page.click('[data-ct=buy]')
try{
 await v.until(s=>s.mode==='play',50000)
 await page.waitForFunction(()=>document.querySelector('#prompt')?.textContent.includes('Weigh'))
 await v.key('KeyE')
 await page.locator('.ct-tabs button').filter({hasText:'Ventures'}).click()
 await item('yard-silverBar').click()
 await buy()
 await page.waitForFunction(()=>document.querySelector('[data-ct=buy]')?.textContent.includes('Confirm'))
 assert.match(await page.innerText('.ct-stats'),/75% chance/)
 assert.equal(await page.evaluate(()=>kw.p.goods.silverBar),1)
 await v.snap('terms')
 await buy()
 await page.waitForFunction(()=>kw.p.goods.silverBar===0)
 await v.key('Escape')
 await page.waitForFunction(()=>kw.p.bank?.positions?.voyage?.success!=null,null,{timeout:45000})
 await v.key('KeyE')
 await page.locator('.ct-tabs button').filter({hasText:'Ventures'}).click()
 await item('voyage-goldBar').click()
 const win=await page.evaluate(()=>kw.p.bank.positions.voyage.success)
 await wait(350)
 await v.snap('voyage')
 await buy()
 await page.waitForFunction(()=>!kw.p.bank.positions.voyage)
 await item('mill-silverBar').click()
 await buy()
 await page.waitForFunction(()=>kw.p.bank.positions.mill.weeks===1)
 await wait(400)
 await v.snap('dividend')
 assert.equal(copper(await page.evaluate(()=>kw.p.bank.gold)),(win?210000:0)+300)
 assert.deepEqual(v.errors,[])
 console.log('Paid the mill and the '+(win?'dry':'wet')+' voyage, bought a share at the yard')
} catch(e){
 await v.snap('error')
 throw e
}finally{await v.close()}
