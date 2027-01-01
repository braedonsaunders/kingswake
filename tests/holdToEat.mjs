// Holding the key eats one thing after another until the hunger is gone.
import assert from 'node:assert/strict'
const {voyage,wait}=await import('./harness.mjs')
const v=await voyage('hold-to-eat',({w,p})=>{w.time=700;p.shipless=false;p.food=4;Object.assign(p.goods,{food:12,bannock:2})},{width:960,height:540,quality:'low'})
try{
 const {page}=v,food=()=>page.evaluate(()=>Math.round(kw.p.food)),from=await food(),start=Date.now()
 await page.keyboard.down('KeyQ');await page.waitForFunction(()=>kw.p.food>=95,null,{timeout:20000,polling:100});const took=(Date.now()-start)/1000
 await page.keyboard.up('KeyQ');await wait(600);console.log('food',from,'to',await food(),'in',took.toFixed(1),'s','errors',v.errors.slice(0,3));assert.ok(took<9)
}finally{await v.close()}
