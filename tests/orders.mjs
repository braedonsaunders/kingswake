import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'

const v=await voyage('orders',({p})=>{p.gold=95},{init:fakePad,quality:'high',width:1440,height:900})
const {page}=v,pad=thumbs(page,v.snap),button=q=>page.locator('[data-q="'+q+'"]')
try{
 await v.until(s=>s.mode==='play',45000)
 await wait(900)
 await v.key('KeyL')
 await page.locator('#q-book').waitFor({timeout:5000})
 const focus=()=>page.evaluate(()=>document.activeElement?.dataset.q)
 for(let i=0;i<5&&await focus()!=='tab Orders';i++)await page.keyboard.press('ArrowRight')
 assert.equal(await focus(),'tab Orders')
 await page.keyboard.press('ArrowDown')
 await page.keyboard.press('ArrowRight')
 assert.equal(await focus(),'jjoinOrder cutwardens')
 await page.keyboard.press('Enter')
 await button('confirm').waitFor({timeout:4000})
 await v.snap('enlisted')
 await pad.press('Down',150)
 await pad.reach('Leave order')
 await pad.press('A',140)
 await button('keep').waitFor({timeout:3000})
 await pad.press('B',140)
 await button('confirm').waitFor({timeout:3000})
 await pad.reach('Leave order')
 await pad.press('A',140)
 await pad.reach('Leave')
 await pad.press('A',140)
 await button('jjoinOrder cutwardens').waitFor({timeout:3000})
 assert.equal(await button('jjoinOrder cutwardens').innerText(),'Rejoin')
 await page.setViewportSize({width:390,height:740})
 await wait(350)
 await v.snap('small')
 assert.ok(await page.locator('#ledger').evaluate(el=>[...el.querySelectorAll('button')].every(b=>{
  const r=b.getBoundingClientRect()
  return r.x>=0&&r.right<=innerWidth&&r.bottom<=el.getBoundingClientRect().bottom+1&&b.scrollWidth<=b.clientWidth+1
 })))
 assert.ok(await page.locator('#q-book header').evaluate(el=>el.scrollWidth<=el.clientWidth))
 const dormant=page.locator('#q-book .q-order.q-row').filter({hasText:'They have not found you yet'}).first()
 if(await dormant.count()){
  await dormant.click()
  const card=page.locator('#q-book article')
  assert.equal(await card.locator('.q-body').innerText(),'They have not found you yet')
  assert.equal(await card.locator('button').count(),0)
  await v.snap('dormant')
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
