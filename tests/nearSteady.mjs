// Run with node tests/nearSteady.mjs on WebGPU. Peak unexpected motion
// of the centre of each stripe in pixels per 1.1 mm step.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {createServer} from 'vite'

let browser,server
try{
 browser=await chromium.launch({channel:'chrome'})
 server=await createServer({configFile:false,cacheDir:'output/steadyVite',server:{host:'127.0.0.1',port:0,hmr:false}})
 await server.listen()
 const page=await browser.newPage(),errors=[]
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/fixture.html',r=>r.fulfill({contentType:'text/html',body:'<html><link rel="icon" href="data:,"></html>'}))
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/fixture.html')
 const stats=await Promise.race([
  page.evaluate(async()=>(await import('/tests/nearSteadyScene.js')).check()),
  new Promise((_,fail)=>setTimeout(()=>fail(Error('timeout')),60000).unref())
 ])
 console.table(stats)
 assert.deepEqual(errors,[])
 // The shadow has its own texel grid and a dithered penumbra.
 for(const [x,row] of Object.entries(stats))for(const [label,px] of Object.entries(row))
  assert.ok(px<(label==='shadow'?1:.1),label+' at '+x+' jumped '+px+' px')
}finally{
 await Promise.all([browser?.close(),server?.close()])
}
