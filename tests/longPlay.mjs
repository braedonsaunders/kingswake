// One player, one tab, twelve minutes on High. SHORT=1 checks the route only.
// OUT=output/longPlay node tests/longPlay.mjs
import {appendFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {pierside} from '../shared/harbours.js'
import {slipOf} from '../shared/skiffs.js'
import {portFinds} from '../shared/dives.js'
import {weatherAt} from '../shared/skies.js'
import {sale,castOff} from './castOff.mjs'

process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
const short=process.env.SHORT==='1',minute=short?18000:60000
const mb=n=>Math.round(n/104857.6)/10

// Count live WebGPU allocations, not the driver's private caches. A resource
// can leave either by destroy() or by losing its last JS reference.
function monitor(){
 let buffers=0,textures=0,bytes=0,peak=0,last=0,frames=0,worst=0
 const refs=new WeakMap()
 function free(r){
  if(!r.live)return
  r.live=false;bytes-=r.size
  if(r.texture)textures--
  else buffers--
 }
 const garbage=new FinalizationRegistry(free)
 function size(t){
  const f=t.format,bc=/^bc/.test(f),block=bc?4:1
  const texel=bc?(/^bc[14]/.test(f)?8:16):/^(rgba32)/.test(f)?16:/^(rgba16|rg32|depth32float-stencil8)/.test(f)?8:/^(r8|stencil8)/.test(f)?1:/^(r16|rg8|depth16)/.test(f)?2:4
  let n=0
  for(let i=0;i<t.mipLevelCount;i++){
   const blocks=d=>Math.ceil(Math.max(1,d>>i)/block)
   n+=blocks(t.width)*blocks(t.height)*Math.max(1,t.depthOrArrayLayers>>(t.dimension==='3d'?i:0))
  }
  return n*t.sampleCount*texel
 }
 for(const [key,proto,texture] of [['createBuffer',GPUBuffer.prototype,false],['createTexture',GPUTexture.prototype,true]]){
  const dev=GPUDevice.prototype,create=dev[key],destroy=proto.destroy
  dev[key]=function(...args){
   const o=create.apply(this,args),r={texture,live:true,size:texture?size(o):o.size}
   refs.set(o,r);garbage.register(o,r,r)
   if(texture)textures++
   else buffers++
   bytes+=r.size;peak=Math.max(bytes,peak)
   return o
  }
  proto.destroy=function(){
   const r=refs.get(this)
   if(r?.live){garbage.unregister(r);free(r)}
   return destroy.call(this)
  }
 }
 function frame(){
  const now=performance.now()
  if(last)worst=Math.max(worst,now-last)
  last=now;frames++;requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
 window.minuteStats=()=>{
  const s={frames,worstMs:+worst.toFixed(1),buffers,textures,bytes,peak,quality:window.kw?.options.quality,mode:window.kw?.mode}
  frames=worst=0;peak=bytes
  return s
 }
}

let berth,slip
const v=await voyage('longPlay',({world,p,w})=>{
 // Two summer evenings when the front reaches the pier as it gets dark.
 w.time=short?13399:1205
 berth=pierside(world.atlas,world.atlas.ports[0],p.ship)
 slip=slipOf(world.atlas,'west')
},{quality:'high',width:1600,height:900,init:monitor,nativeFrames:true})
const {page,state,key,until,out}=v,D=berth.D,log=out+'/minutes.jsonl',rows=[]
let phase='pier',timer,closed=false,start
const close=async()=>{if(!closed){closed=true;await v.close()}}
const limit=setTimeout(()=>{console.error('Time limit in '+phase);process.exitCode=1;close()},12*minute+55000)
const say=name=>{phase=name;console.log(Math.round((Date.now()-start)/1000),phase)}
const left=n=>start+n*minute-Date.now()
const lock=async()=>{if(!await page.evaluate(()=>!!document.pointerLockElement))await page.mouse.click(800,450)}
const held=async(k,f)=>{await page.keyboard.down(k);try{await f()}finally{await page.keyboard.up(k)}}
const walk=async(x,z)=>{const p=D.world(x,z);return v.walk(p.x,p.z,{t:12500,near:.65})}
// Use flight to connect the courses. Only the destination of the flight
// is set here. Landing goes through the server's ordinary footing checks.
async function land(x,z,yaw=D.yaw){
 const at=D.world(x,z)
 await key('F4');await until(s=>s.mode==='fly',5000)
 await page.evaluate(p=>Object.assign(kw.soar.body,p),{...at,y:60,yaw})
 await wait(400);await key('KeyE')
 await until(s=>s.mode==='play'&&s.travel&&!s.travel.row&&Math.hypot(s.travel.x-at.x,s.travel.z-at.z)<3,8000)
 await lock()
}
async function lookAround(n){
 let i=0
 while(left(n)>1200){
  await v.face(D.yaw+Math.sin(++i*.9)*1.8,-.13)
  await wait(Math.min(2800,Math.max(0,left(n))))
 }
 await wait(Math.max(0,left(n)))
}
async function play(){
 await sale(page);await lock()
 assert.equal((await state()).player.first.s,1)
 say('sale')
 await lookAround(.55)
 const s=D.local(slip.x,slip.z)
 await walk(0,s.z);await walk(-2.85,s.z);await v.face(D.yaw-Math.PI/2,-.5)
 await until(o=>/Take the oars/.test(o.prompt),4500)
 await key('KeyE');await until(o=>o.travel?.row,5000)
 say('rowing')
 const from=(await state()).travel
 await held('KeyW',async()=>{
  do{await wait(2000);await key('KeyD',1200)}while(left(1.9)>3000)
 })
 const to=(await state()).travel
 assert.ok(to.row&&Math.hypot(from.x-to.x,from.z-to.z)>2,'The skiff must leave the slip')
 say('gangway')
 await land(1,berth.foot,D.yaw+Math.PI/2)
 await until(o=>/Go aboard Daybreak/.test(o.prompt),4000)
 await key('KeyE');await castOff(page,v)
 say('sailing')
 await key('KeyW');await until(o=>o.player.ship.speed>1)
 const sailed=(await state()).player.ship.total
 await wait(Math.max(5500,left(3.85)))
 assert.ok((await state()).player.ship.total>sailed+5)
 say('town')
 await land(0,16);await walk(0,1)
 await lookAround(4.8)
 say('inn')
 const inn=D.lots.find(l=>l.room)
 await land(inn.x,inn.z+inn.d*.2)
 const q=(await state()).travel,pos=D.local(q.x,q.z)
 assert.ok(Math.abs(pos.x-inn.x)<inn.w/2&&Math.abs(pos.z-inn.z)<inn.d/2)
 await lookAround(5.9)
 say('forest')
 await land(43,-268,D.yaw+Math.PI)
 await walk(40,-256)
 await lookAround(6.9)
 say('dive')
 const chest=portFinds.find(o=>o.id==='west'),c=D.local(chest.x,chest.z)
 await land(0,c.z,D.yaw-Math.PI/2)
 await held('KeyW',async()=>{
  await wait(1150);await key('Space',220)
  await until(o=>o.travel?.swim&&Math.hypot(o.travel.x-chest.x,o.travel.z-chest.z)<2,8000)
 })
 await held('KeyX',()=>until(o=>o.travel.y< -3.6&&o.swim.depth===o.swim.floor,6000))
 await wait(2300);await held('Space',()=>until(o=>o.swim.depth<.03,6000))
 await land(0,8)
 say('pier at night')
 await lookAround(9.5)
 const storm=await until(o=>weatherAt(o.time,o.travel.x,o.travel.z).storm>.7,Math.max(12000,left(10.9)))
 assert.ok(await page.evaluate(()=>kw.day<.25),'Sun still up at '+storm.time)
 say('storm')
 await lookAround(11)
 await untilSample(11)
 say('title')
 await key('Escape');await page.click('[data-do="exit"]',{timeout:5000})
 await page.waitForSelector('#front [data-do="continue"]',{timeout:15000})
 await page.click('#front [data-do="continue"]')
 await page.waitForFunction(()=>window.render_game_to_text&&document.querySelector('#loading').hidden&&JSON.parse(render_game_to_text()).mode==='play',null,{timeout:45000})
 await lock()
 const back=await state()
 assert.equal(back.district,'west');assert.equal(back.player.first.s,1)
 say('back in')
 await walk(0,16);await lookAround(12)
}
async function untilSample(n){while(rows.length<n&&!closed)await wait(50)}
async function measure(){
 const cdp=await page.context().newCDPSession(page)
 const heap=async()=>(await cdp.send('Runtime.getHeapUsage')).usedSize
 for(let i=1;i<=12;i++){
  await new Promise(resolve=>{timer=setTimeout(resolve,Math.max(0,left(i)))})
  if(closed)return
  const at=phase,raw=await heap()
  // Compare retained heaps after GC. The next interval includes its pause.
  await cdp.send('HeapProfiler.collectGarbage')
  const live=await heap(),{bytes,peak,...stats}=await page.evaluate(()=>minuteStats())
  const row={minute:i,seconds:Math.round((Date.now()-start)/1000),phase:at,...stats,heapMB:mb(raw),retainedMB:mb(live),gpuMB:mb(bytes),peakGpuMB:mb(peak),errors:[...v.errors]}
  appendFileSync(log,JSON.stringify(row)+'\n');console.log(row)
  rows.push(row)
  assert.equal(row.quality,'high')
  assert.ok(row.frames>0&&bytes>0)
  assert.deepEqual(row.errors,[])
 }
}
try{
 writeFileSync(log,'')
 await page.evaluate(()=>minuteStats())
 start=Date.now()
 await Promise.all([measure(),play()])
 // Never let a title reload hide sustained growth in the same session.
 const run=rows.slice(4,11)
 for(const [k,margin] of [['retainedMB',32],['gpuMB',64],['buffers',128],['textures',64]]){
  // Ignore setup allocations that level off once back on the pier.
  const rising=run.every((r,i)=>!i||r[k]>=run[i-1][k])
  const tail=run.slice(-4)
  const climbing=tail.slice(1).every((r,i)=>r[k]-tail[i][k]>margin/6)
  assert.ok(!(rising&&run.at(-1)[k]-run[0][k]>=margin||climbing),'Steady growth in '+k)
 }
 assert.deepEqual(v.errors,[])
 console.log(short?'Route checked only':'PASS twelve minutes on High',log)
}catch(e){
 appendFileSync(log,JSON.stringify({phase,seconds:Math.round((Date.now()-start)/1000),failed:e.message,errors:v.errors})+'\n')
 console.error(phase,v.errors)
 if(!page.isClosed())await v.snap('failure').catch(()=>{})
 throw e
}finally{clearTimeout(timer);clearTimeout(limit);await close()}
