import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {emptyGoods} from '../server/goods.js'

let id
const v=await voyage('serving',({w,p})=>{
 p.food=12;p.hp=58;p.shipless=false;w.time=720
 Object.assign(p.goods,{berries:2,stew:1,poultice:2})
 const q=p.travel;id=++w.serial
 w.province.builds.push({id,kind:'largeChest',paid:{},done:true,owner:p.id,r:0,x:q.x+1.8,y:q.y,z:q.z,goods:{...emptyGoods(),bannock:4,sprucebeer:2,food:2},label:'Provisions'})
},{width:1280,height:720,init:fakePad,framed:true})
const {page,frame:f,snap}=v,{press}=thumbs(f,snap)
page.setDefaultTimeout(4200)
const cell=k=>f.locator('[data-grid] [data-key="'+k+'"]').first()
try{
 await v.key('Escape')
 await f.getByRole('button',{name:'Settings',exact:true}).first().click()
 const hints=f.locator('#controlHints')
 assert.equal(await hints.inputValue(),'brief')
 await hints.selectOption('off')
 await wait(310);await snap('settings')
 await v.key('Escape');if((await v.state()).mode!=='play')await v.key('Escape')
 await v.until(s=>s.mode==='play',3000)
 await wait(450);assert.equal((await f.locator('#keys').textContent()).trim(),'')
 await f.evaluate(id=>kw.inventory.open({at:'chest',id}),id)
 // With a chest open a click moves the stack. R or Y uses it in place.
 await cell('berries').hover();await wait(350);await snap('eat')
 await v.key('KeyR')
 await v.until(s=>s.player.goods.berries===1,3000)
 await cell('food').hover();await v.key('KeyR')
 await v.until(s=>s.player.food>=48,3000)
 await cell('poultice').hover();await v.key('KeyR')
 await v.until(s=>s.player.goods.poultice===1,3000)
 await press('Down')
 await cell('sprucebeer').focus();await wait(300)
 await wait(250);await snap('drink')
 await press('Y')
 await v.until(s=>s.player.dishes?.some(o=>o.k==='sprucebeer'),3000)
 await press('B')
 await v.until(s=>s.mode==='play',3000)
 await f.evaluate(()=>{kw.options.controlHints='always'})
 await press('A');await wait(350)
 assert((await f.locator('#padline span').count())<=2)
 await snap('brief')
 assert.deepEqual(v.errors,[])
} catch(e){await snap('fail');console.error(v.errors);throw e}finally{await v.close()}
