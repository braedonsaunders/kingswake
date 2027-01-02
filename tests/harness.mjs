// A real browser on its own server with a fixture save: keys and mouse only.
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {resolve} from 'node:path'
import {World} from './sailors.js'
import {siteById,toWorld,siteFloor,markAt} from '../shared/sites.js'

// Keep input tests ticking even with the Mac display asleep. Headless
// Chrome can still batch callbacks. Measure pacing with nativeFrames in
// a visible window, with no timer between the game and requestAnimationFrame.
export const steady=['--disable-gpu-vsync','--disable-frame-rate-limit']
export const pulse=()=>{
 const own=window.requestAnimationFrame.bind(window);let list=[]
 window.requestAnimationFrame=f=>list.push(f)
 setInterval(()=>{if(list.length)own(t=>{const now=list;list=[];for(const f of now)f(t)})},16)
}
export const wait=ms=>new Promise(done=>setTimeout(done,ms))
// This browser belongs to somebody, new or not, before the page is opened.
export async function known(page,url,name){
 const r=await page.request.post(new URL('/me/new',url).href,{data:{name,password:'red canoe'}});if(!r.ok())throw Error(name+' was not let in: '+await r.text())
}
// A title-screen test signs in for real. Seed only the characters who
// already own Daybreak. Everyone else starts with the canoe at Shanty Bay.
export async function testLake(browser,...sailors){
 let server,dir,closed
 const limit=setTimeout(()=>{browser.close();server?.kill()},200000)
 const close=async()=>{
  clearTimeout(limit)
  try{await browser.close()}finally{
   if(server){server.kill();await closed}
   if(dir)rmSync(dir,{recursive:true,force:true})
  }
 }
 try{
  if(process.env.URL)return {url:process.env.URL,close}
  mkdirSync('output',{recursive:true})
  dir=mkdtempSync(resolve('output/lake-'))
  if(sailors.length){
   const world=new World()
   for(const name of sailors)world.add(name.toLowerCase(),name)
   writeFileSync(dir+'/lake.json',JSON.stringify(world.save()))
  }
  server=spawn(process.execPath,['server/index.js','--dev'],{env:{...process.env,VITE_DIAG:'1',PORT:'0',KINGSWAKE_DATA:dir},stdio:['ignore','pipe','inherit']})
  closed=once(server,'close')
  let said='',port
  while(!(port=said.match(/listening on (\d+)/)?.[1]))said+=(await once(server.stdout,'data',{signal:AbortSignal.timeout(20000)}))[0]
  return {url:'http://127.0.0.1:'+port+'/',close}
 }catch(e){await close();throw e}
}
export async function voyage(name,setup,{width=1440,height=860,quality='balanced',options={},dpr=1,framed=false,init,before,source=false,network,preload,via,headed=false,nativeFrames=false}={}){
 const out=resolve(process.env.OUT||'output/'+name)
 mkdirSync(out,{recursive:true})
 const data=mkdtempSync(out+'/saves-')
 const world=new World(),p=world.add('rowan','Rowan')
 const ashore=(x,z,y=world.atlas.height(x,z),yaw=0)=>{p.travel={x,z,y,yaw,pitch:-.05,steps:0};p.district='west'}
 // Stand at a spot written in a landmark's own measure.
 const at=(id,x,z,y,yaw=0)=>{
  const s=siteById.get(id),q=toWorld(s,x,z)
  ashore(q.x,q.z,y===undefined?Math.max(world.atlas.height(q.x,q.z),siteFloor(q.x,q.z,s.y+6)):s.y+y,yaw)
 }
 // A keeper can leave the counter during the day. Start beside them
 // on their round and use the same clock when turning to speak.
 const beside=(id,mark,dx,dz)=>{
  const s=siteById.get(id),m=s.marks.find(m=>m.id===mark),q=m.at?.(world.w.time,world.w)||m
  at(id,q.x+dx,q.z+dz,q.y,Math.atan2(-dx,dz)+s.yaw)
 }
 await setup({world,p,w:world.w,ashore,at,beside})
 writeFileSync(data+'/lake.json',JSON.stringify(world.save()))
 // The built server serves the release unchanged. Give its private
 // process the same enemy placement and optional preload as a dev voyage.
 // Tools which patch a source module before loading need Vite.
 const built=!source&&process.env.BUILT,args=preload?['--import',preload]:[]
 if(built)args.push('--import',new URL('./fleetFixture.mjs',import.meta.url).href,built+'/server/index.js')
 else args.push('server/index.js','--dev')
 const server=spawn(process.execPath,args,{env:{VITE_DIAG:'1',...process.env,KINGSWAKE_BUILD:built?built+'/dist':undefined,PORT:'0',KINGSWAKE_DATA:data},stdio:['ignore','pipe','inherit','ipc']})
 // A run that is cut short must not leave its server behind.
 const signals=['SIGTERM','SIGINT','SIGALRM'],stop=()=>server.kill()
 const interrupt=()=>{stop();setTimeout(()=>process.exit(143),1500).unref()}
 for(const sig of signals)process.once(sig,interrupt)
 process.once('exit',stop)
 // A tour can use dozens of lakes in succession. Retire each one's
 // handlers as soon as its server exits.
 server.once('close',()=>{
  for(const sig of signals)process.off(sig,interrupt)
  process.off('exit',stop)
 })
 let line=''
 while(!/listening on \d+/.test(line))line+=String((await once(server.stdout,'data',{signal:AbortSignal.timeout(20000)}))[0])
 const browser=await chromium.launch({channel:'chrome',headless:!headed,args:nativeFrames?[]:steady})
 const errors=[],faults=new Set()
 // A device that cannot start may never lift the loading screen.
 // Close this browser and its private server even in that case.
 async function close(){
  try{
   // Validation of the last submission can finish after the last assertion.
   for(const page of browser.contexts().flatMap(c=>c.pages()))for(const frame of page.frames()){
    if(frame.isDetached())continue
    await frame.evaluate(()=>window.finishGPU?.()).catch(e=>{if(!page.isClosed()&&!frame.isDetached())throw e})
   }
  }finally{
   try{await browser.close()}finally{
    server.kill()
    await Promise.race([once(server,'close'),wait(3000)])
    rmSync(data,{recursive:true,force:true})
   }
  }
  if(faults.size)throw Error('Uncaptured WebGPU errors\n'+[...faults].join('\n'))
 }
 try{
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr})
 page.setDefaultTimeout(60000)
 page.on('pageerror',e=>{if(/WebSocket closed/.test(e.message))return;console.log(e.stack.slice(0,900));errors.push(e.message)})
 page.context().on('console',m=>{
  const text=m.text()
  if(/WebGPU:|GPUValidationError|GPUOutOfMemoryError|GPUInternalError|Uncaptured WebGPU|Async (?:render|compute) pipeline creation failed/.test(text)){
   process.exitCode=1
   const reason=text.slice(0,900)
   if(!faults.has(reason)){faults.add(reason);errors.push(reason);console.error(reason)}
  }else if(m.type()==='error'&&!/vite|24678/.test(text)){
   console.log(text.slice(0,900));errors.push(text.slice(0,200))
  }
 })
 await page.context().addInitScript(()=>{
  if(!globalThis.GPUAdapter)return
  const request=GPUAdapter.prototype.requestDevice,queues=[]
  GPUAdapter.prototype.requestDevice=async function(...args){
   const device=await request.apply(this,args)
   queues.push(device.queue)
   device.addEventListener('uncapturederror',e=>console.error('WebGPU:',e.error.message))
   return device
  }
  window.finishGPU=async()=>{
   await Promise.race([Promise.all(queues.map(q=>q.onSubmittedWorkDone())),new Promise((_,fail)=>setTimeout(()=>fail(Error('GPU queue stalled')),5000))])
   await new Promise(done=>setTimeout(done,0))
  }
 })
 page.on('response',r=>{if(r.status()===404)console.log('404',r.url())})
 await before?.(page)
 if(!nativeFrames)await page.addInitScript(pulse)
 if(init)await page.addInitScript(init)
 await page.addInitScript(({quality,options})=>{
  localStorage.kwName='Rowan'
  const {uiSize,...graphics}=options
  if(uiSize)localStorage.setItem('kwTextSize:rowan',String(uiSize))
  localStorage.kwOptions=JSON.stringify({quality,mute:true,flying:true,...graphics})
 },{quality,options})
 const url='http://127.0.0.1:'+line.match(/listening on (\d+)/)[1]+'/'
 await known(page,url,'Rowan')
 if(network){
  const cdp=await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
  await cdp.send('Network.emulateNetworkConditions',{offline:false,...network})
  // Chromium throttles the handshake but skips WebSocket frames. Keep
  // packets ordered and add one round trip to each command as well.
  await page.addInitScript(ms=>{
   const send=WebSocket.prototype.send
   WebSocket.prototype.send=function(data){
    setTimeout(()=>{if(this.readyState===1)send.call(this,data)},ms)
   }
   performance.setResourceTimingBufferSize(5000)
  },network.latency)
  page.setDefaultTimeout(180000)
 }
 await page.goto(url+(framed?'?framed':''))
 if(framed)await page.waitForSelector('iframe[name="kingswake-view"]')
 const frame=framed?page.frame({name:'kingswake-view'}):page
 await frame.click('[data-do="continue"]')
 // However many of these run at once, nothing begins behind the loading screen.
 await frame.waitForFunction(()=>window.render_game_to_text&&document.getElementById('loading')?.hidden&&JSON.parse(window.render_game_to_text()).mode!=='loading',null,{timeout:network?180000:60000,polling:150})
 const state=()=>frame.evaluate(()=>JSON.parse(window.render_game_to_text()))
 async function until(test,t=20000){
  const end=Date.now()+t
  let s
  while(Date.now()<end){s=await state();if(test(s))return s;await wait(90)}
  throw Error('Timeout '+test+' '+JSON.stringify([s.mode,s.travel,s.prompt,errors]))
 }
 const v={page,frame,out,errors,state,until,wait,fixture:m=>server.send(m),
  // Where the fixture preload answers, run a few lines inside the lake and hear what they say.
  ask:(code,arg)=>new Promise((done,fail)=>{
   const id=Math.random(),timer=setTimeout(()=>{server.off('message',heard);fail(Error('The lake did not answer'))},5000)
   function heard(m){if(m?.done!==id)return;clearTimeout(timer);server.off('message',heard);m.error?fail(Error(m.error)):done(m.value)}
   server.on('message',heard);server.send({run:code,arg,id})
  }),
  // Puts an enemy ship on the water, now that there is somebody for her to meet.
  enemy:e=>server.send({enemy:e}),
  async snap(n){await page.screenshot({path:out+'/'+n+'.jpg',quality:92})},
  async key(k,ms=60){await page.keyboard.down(k);await wait(ms);await page.keyboard.up(k)},
  // The game reads mouse travel: turn by exactly the angle still to go.
  async look(yaw,pitch=-.05,steps=3){
   for(let i=0;i<steps;i++){
    await page.evaluate(([a,b])=>{
     const s=JSON.parse(window.render_game_to_text()),q=s.travel||s.player,k=.000021*(s.sensitivity||100)
     const turn=Math.atan2(Math.sin(a-q.yaw),Math.cos(a-q.yaw))
     document.dispatchEvent(new PointerEvent('pointermove',{movementX:Math.max(-110,Math.min(110,Math.round(turn/k))),movementY:Math.max(-90,Math.min(90,Math.round((q.pitch-b)/k)))}))
    },[yaw,pitch])
    await wait(40)
   }
  },
  async face(yaw,pitch=-.05){for(let i=0;i<14;i++){await v.look(yaw,pitch);const q=(await state()).travel;if(Math.abs(Math.atan2(Math.sin(yaw-q.yaw),Math.cos(yaw-q.yaw)))<.03)break}},
  // Walks to a spot with W held, steering as a person would.
  async walk(x,z,{near=.7,t=30000,run=false}={}){
   const end=Date.now()+t
   let q=(await state()).travel
   if(Math.hypot(x-q.x,z-q.z)<near)return q
   await v.face(Math.atan2(x-q.x,q.z-z))
   if(run)await page.keyboard.down('ShiftLeft')
   await page.keyboard.down('KeyW')
   try{
    while(Date.now()<end){
     q=(await state()).travel
     if(Math.hypot(x-q.x,z-q.z)<near)return q
     // Recheck distance every step. Turn in place if we passed a
     // narrow target during a long frame, or we can circle it forever.
     const yaw=Math.atan2(x-q.x,q.z-z)
     if(Math.cos(yaw-q.yaw)<.7){
      await page.keyboard.up('KeyW')
      await v.face(yaw)
      await page.keyboard.down('KeyW')
     }else await v.look(yaw,-.05,1)
    }
    throw Error('Never reached '+[x,z].map(Math.round)+' stopped at '+JSON.stringify(q))
   }finally{await page.keyboard.up('KeyW');if(run)await page.keyboard.up('ShiftLeft');await wait(120)}
  },
  // Turn to a thing at a landmark, then put a hand to it.
  async use(id,mark,times=1){
   const {travel:q,time}=await state(),s=siteById.get(id),m=s.marks.find(m=>m.id===mark),to=markAt(s,m,time,world.w)
   await v.face(Math.atan2(to.x-q.x,q.z-to.z),-.3)
   for(let i=0;i<times;i++){await v.key('KeyE');await wait(420)}
   return state()
  },
  // The same in a landmark's own measure.
  async stroll(id,points,o){let q;for(const [x,z] of points){const p=toWorld(siteById.get(id),x,z);q=await v.walk(p.x,p.z,o)}return q},
  close
 }
 try{
  // A save from a lake that has been played may open with what happened meanwhile.
  for(let end=Date.now()+90000;!['play','nav'].includes((await state()).mode);await wait(300)){
   if(Date.now()>end)throw Error('Never began: '+(await state()).mode)
   if(await frame.evaluate(()=>/While you were away/.test(document.querySelector('#dialog')?.textContent||'')))await page.keyboard.press('Escape')
  }
  if(!await frame.evaluate(()=>!!document.pointerLockElement))await page.mouse.click(width/2,height/2)
  await wait(500)
 }catch(e){await v.snap('failed');throw e}
 return v
 }catch(e){await close();throw e}
}
