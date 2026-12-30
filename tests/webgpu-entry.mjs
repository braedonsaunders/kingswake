// Run against the production files. Even the speculative loader must not
// download a painting, title script or stylesheet on an unsupported device.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const url=process.argv[2]
let browser
const limit=setTimeout(()=>browser?.close(),45000)
try{
 browser=await chromium.launch({channel:'chrome',timeout:15000})
 for(const failure of ['missing','adapter','device']){
  const page=await browser.newPage()
  const requests=[],errors=[]
  page.on('request',r=>requests.push(r.url()))
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(failure=>{
   const gpu={requestAdapter:async()=>failure==='adapter'?null:{requestDevice:async()=>{throw new DOMException('Blocked','NotAllowedError')}}}
   Object.defineProperty(navigator,'gpu',{value:failure==='missing'?undefined:gpu})
  },failure)
  await page.goto(url,{waitUntil:'networkidle',timeout:10000})
  assert.equal(await page.locator('#graphics-title').textContent({timeout:2500}),'Kingswake needs WebGPU')
  assert.match(await page.locator('#graphics-help p').textContent(),{missing:/does not provide/,adapter:/no compatible/,device:/blocked/}[failure])
  assert.deepEqual(errors,[])
  assert.deepEqual(requests,[new URL(url).href])
  if(process.env.OUT)await page.screenshot({path:process.env.OUT+'/'+failure+'.jpg'})
  await page.close()
 }
 console.log('WebGPU help needs only the page')
}finally{
 clearTimeout(limit)
 await browser?.close()
}
