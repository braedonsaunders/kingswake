// The graphics process of the browser really crashes. The game says so, writes the
// reason in the server's log, and comes back by itself with lighter graphics.
import assert from 'node:assert/strict'
const {voyage,wait}=await import('./harness.mjs')
const v=await voyage('graphics-lost',({w,p})=>{w.time=700;p.shipless=false},{width:960,height:540,quality:'balanced'})
try{
 const {page}=v,cdp=await page.context().browser().newBrowserCDPSession()
 const quality=()=>page.evaluate(()=>JSON.parse(localStorage.kwOptions).quality)
 // The fixture writes its own settings into every new page. Keep what the game chose.
 await page.addInitScript(()=>{if(sessionStorage.kept)localStorage.kwOptions=sessionStorage.kept})
 await wait(1500);assert.equal(await quality(),'balanced')
 await cdp.send('Browser.crashGpuProcess').catch(()=>{})
 await page.waitForSelector('#graphics-help',{timeout:15000})
 console.log(await page.locator('#graphics-help p').textContent());assert.equal(await quality(),'low')
 await page.evaluate(()=>{sessionStorage.kept=localStorage.kwOptions})
 await page.waitForFunction(()=>window.kw?.mode==='play'&&!document.querySelector('#graphics-help'),null,{timeout:60000})
 assert.equal(await quality(),'low');console.log('back in play on Performance')
}finally{await v.close().catch(e=>console.log(e.message.slice(0,200)))}
