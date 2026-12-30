// A new account sees the opening and mirror. The next arrival on the same
// account goes straight to the pier. Observe both before any input moves us.
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {pulse,steady} from './harness.mjs'

const out=resolve(process.env.OUT||'output/pierArrival')
mkdirSync(out,{recursive:true})
const tmp=mkdtempSync(out+'/lake-'),built=process.env.BUILT
let server,browser
const timer=setTimeout(()=>{browser?.close();server?.kill()},175000)
function observe(){
 const frames=[],tasks=[]
 window.arrival={frames,tasks}
 new PerformanceObserver(list=>{
  for(const t of list.getEntries())tasks.push([Math.round(t.startTime),Math.round(t.duration)])
 }).observe({type:'longtask',buffered:true})
 addEventListener('click',e=>{
  if(e.target.closest('#start-btn,[data-do=continue]'))arrival.click=performance.now()
 },true)
 const capture=()=>{
  const g=window.kw,q=g?.walker,port=g?.townAt?.(),el=document.getElementById('loading')
  if(!q||!port||!g.towns)return
  const n=port.npc.findIndex(n=>n.role==='market')
  const o=g.towns.person(port.port.id,n),a=o?.actor,b=a?.group.children[0]
  const phase=el.hidden?'open':el.classList.contains('lifting')?'fade':'loading'
  const camera=window.kwCam(),p=b&&camera.position.clone().setFromMatrixPosition(b.matrixWorld)
  if(p)p.y+=1.2
  p?.project(camera)
  const prompt=document.getElementById('prompt').textContent.includes('Talk to Osric')
  const near=g.towns.near(q.x,q.z,12).filter(o=>!o.still&&Math.hypot(o.x-q.x,o.z-q.z)<=12)
  frames.push({ms:Math.round(performance.now()),phase,prompt,people:near.length,prepared:near.filter(o=>(o.who.who||o.who).prepared?.()).length,
   visible:o?.visible,dist:o&&+Math.hypot(o.x-q.x,o.z-q.z).toFixed(2),pos:p?.toArray().map(x=>+x.toFixed(2)),
   verts:b?.geometry.attributes.skinIndex?.count||0,ready:a?.ready?.(),outfitted:phase==='fade'&&a?.outfitted?.(),pending:window.KWR?.late.pending,opening:g.opening.active})
 }
 function poll(){requestAnimationFrame(poll);queueMicrotask(capture)}
 requestAnimationFrame(poll)
}
async function visit(page,quality,first){
 const tag=quality+(first?'-first':'-return')
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
 await page.addInitScript(quality=>{localStorage.kwOptions=JSON.stringify({quality,mute:true})},quality)
 await page.addInitScript(pulse)
 await page.addInitScript(observe)
 await page.goto(url,{waitUntil:'domcontentloaded'})
 if(first){
  await page.fill('#name','Voyager'+quality)
  await page.fill('#pass','blue canoe')
  await page.click('#start-btn')
 }else await page.click('[data-do=continue]')
 try{
  await page.waitForFunction(()=>window.kw?.walker&&document.querySelector('#loading').hidden,null,{timeout:30000})
  if(first){
   await page.keyboard.press('Space')
   await page.click('#dialog [data-mr="done/"]',{timeout:8000})
  }
  await page.waitForFunction(()=>window.kw.mode==='play'&&!window.kw.opening.active&&document.getElementById('dialog').hidden)
  await page.keyboard.down('KeyW')
  await page.waitForTimeout(120)
  await page.keyboard.up('KeyW')
  if(first)await page.waitForSelector('.mr-gone',{state:'detached',timeout:4500})
  await page.screenshot({path:out+'/'+tag+'.jpg',quality:92})
  if(process.env.CHECK!=='0'){
   await page.waitForFunction(()=>arrival.frames.at(-1)?.prompt,null,{timeout:3500})
   // A body can disappear between HUD refreshes. Keep the district entry
   // in place so a proximity-only prompt would still be offered.
   await page.evaluate(()=>{
    const town=kw.townAt(),index=town.npc.findIndex(n=>n.role==='market')
    kw.towns.person(town.port.id,index).actor.ready=()=>false
   })
   await page.waitForFunction(()=>!arrival.frames.at(-1)?.prompt,null,{timeout:2000})
   await page.keyboard.press('KeyE')
   await page.waitForTimeout(250)
   assert.equal(await page.evaluate(()=>kw.mode),'play')
  }else await page.waitForTimeout(1200)
 }finally{
  const result=await page.evaluate(()=>window.arrival)
  writeFileSync(out+'/'+tag+'.json',JSON.stringify({...result,errors}))
  const {frames,tasks,click}=result,fade=frames.find(f=>f.phase==='fade')
  if(!fade)console.log('Waiting for',await page.evaluate(()=>kw.towns.near(kw.walker.x,kw.walker.z,12).map(o=>{const b=o.who.who||o.who;return [b.kind,b.ready?.(),b.prepared?.()]})))
  console.log(tag,JSON.stringify({fade,firstPrompt:frames.find(f=>f.prompt),last:frames.at(-1),tasks:tasks.filter(t=>t[0]>=click&&t[0]<fade?.ms).map(t=>t[1]),errors:errors.slice(0,2)}))
  if(process.env.CHECK!=='0'){
   assert.equal(errors.length,0)
   assert.ok(fade?.outfitted)
   assert.ok(fade?.people>0&&fade.prepared===fade.people)
   assert.ok(frames.some(f=>f.ready&&f.phase==='loading'))
   assert.ok(frames.some(f=>f.prompt&&f.phase==='open'))
   assert.ok(frames.every(f=>!f.prompt||f.ready))
  }
 }
}
let url
try{
 server=spawn(process.execPath,built?[built+'/server/index.js']:['server/index.js','--dev'],{env:{...process.env,VITE_DIAG:'1',PORT:'0',KINGSWAKE_DATA:tmp,KINGSWAKE_BUILD:built?built+'/dist':undefined},stdio:['ignore','pipe','inherit']})
 let line=''
 while(!/listening on \d+/.test(line))line+=String((await once(server.stdout,'data',{signal:AbortSignal.timeout(20000)}))[0])
 url='http://127.0.0.1:'+line.match(/listening on (\d+)/)[1]+'/'
 browser=await chromium.launch({channel:'chrome',headless:true,args:steady})
 for(const quality of ['low','high']){
  const ctx=await browser.newContext({viewport:{width:1440,height:860}})
  for(const first of [true,false]){
   const page=await ctx.newPage()
   try{await visit(page,quality,first)}finally{await page.close()}
  }
  await ctx.close()
 }
}finally{
 clearTimeout(timer)
 try{await browser?.close()}finally{
  if(server&&server.exitCode===null){server.kill();await once(server,'close',{signal:AbortSignal.timeout(4000)})}
  rmSync(tmp,{recursive:true,force:true})
 }
}
