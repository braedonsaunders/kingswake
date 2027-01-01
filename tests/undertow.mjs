// Run BUILT=<dir> OUT=<dir> node tests/undertow.mjs against a diagnostic build.
// Exercise real controls over an ordered, delayed WebSocket. Fly only to reset
// between courses, never during a measured walk, swim or row.
import {voyage,wait} from './harness.mjs'
import {castOff} from './castOff.mjs'
import {pierside} from '../shared/harbours.js'
import {slipOf} from '../shared/skiffs.js'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
// Start the second course on a fresh connection. Resetting from deep under
// the pier into a skiff is not part of the walk and can trip a transfer.
if(!process.env.PART){
 const frames=[],corrections=[]
 for(const PART of ['walk','boats']){
  const OUT=(process.env.OUT||'output/undertow')+'-'+PART
  const job=spawnSync(process.execPath,[process.argv[1]],{env:{...process.env,PART,OUT},stdio:'inherit'})
  assert.equal(job.status,0)
  const r=JSON.parse(readFileSync(OUT+'/frames.json'))
  frames.push(...r.frames.filter(([phase,,stall])=>phase!=='reset'&&!stall))
  corrections.push(...r.corrections.filter(([phase])=>phase!=='reset'))
 }
 const times=frames.map(f=>f[1]).sort((a,b)=>a-b)
 const quantile=f=>times[Math.floor(f*times.length)]
 console.log({frames:times.length,p95:quantile(.95),p99:quantile(.99),over25:times.filter(ms=>ms>25).length,corrections})
 assert.deepEqual(corrections,[])
 process.exit(0)
}
const init=()=>{
 const now=()=>performance.now(),total={},test=window.course={phase:'join',frames:[],moves:{},corrections:[],lag:40,stalls:0,distance:{},closed:[],silent:0}
 let last=0,old=null,seed=11,skip=false
 // Separate FIFO queues per connection. Several messages held back by a
 // single stall can all be due in the same millisecond.
 function ordered(){
  const queue=[]
  function flush(){
   while(queue.length&&queue[0].at<=now())queue.shift().run()
   if(queue.length)setTimeout(flush,Math.max(0,queue[0].at-now()))
  }
  return run=>{
   queue.push({at:now()+test.lag/2+jitter(),run})
   if(queue.length===1)setTimeout(flush,Math.max(0,queue[0].at-now()))
  }
 }
 const jitter=()=>((seed=seed*16807%2147483647)/2147483647-.5)*Math.min(test.lag,65)
 window.WebSocket=class extends WebSocket{
  constructor(...a){
   super(...a)
   this.outgoing=ordered();this.incoming=ordered()
   this.addEventListener('close',e=>test.closed.push([test.phase,e.code]))
   this.addEventListener('message',e=>{
    if(!e.isTrusted){
     if(typeof e.data==='string'&&e.data.startsWith('{"type":"expedition"')){
      const m=JSON.parse(e.data),q=window.kw?.walker
      if(m.correction&&q&&m.travel)test.corrections.push([test.phase,test.lag,m.correction,Math.hypot(q.x-m.travel.x,q.z-m.travel.z),q.x,q.z])
     }
     return
    }
    e.stopImmediatePropagation()
    this.incoming(()=>this.dispatchEvent(new MessageEvent('message',{data:e.data})))
   })
  }
  send(data){
   if(typeof data==='string'&&data.includes('"op":"move"'))test.moves[test.phase]=(test.moves[test.phase]||0)+1
   this.outgoing(()=>{if(this.readyState===1)super.send(data)})
  }
 }
 const timed=(o,k,name)=>{
  const orig=o[k]
  if(!orig)return
  o[k]=function(...a){
   const t=now()
   try{return orig.apply(this,a)}finally{total[name]=(total[name]||0)+now()-t}
  }
 }
 for(const k of ['createShaderModule','createRenderPipeline','createRenderPipelineAsync','createComputePipeline','createComputePipelineAsync'])timed(GPUDevice.prototype,k,'shader')
 for(const k of ['writeTexture','copyExternalImageToTexture'])timed(GPUQueue.prototype,k,'texture')
 timed(GPUQueue.prototype,'writeBuffer','geometry')
 timed(JSON,'parse','parse')
 let bound=false
 function frame(){
  const t=now(),g=window.kw,q=g?.walker||g?.p?.ship
  if(g?.settled&&!bound){
   bound=true
   const safe=g.safe
   g.safe=function(k,fn,...args){
    const t=now()
    try{return safe.call(this,k,fn,...args)}finally{total[k]=(total[k]||0)+now()-t}
   }
  }
   if(test.phase!=='join'&&last){
   test.silent=Math.max(test.silent,g?.line.silent||0)
   if((test.frames.length%600)===0)(test.sample??=[]).push([test.phase,Math.round(t),Math.round(g?.clock),Math.round(g?.line.silent),g?.mode,test.moves[test.phase]||0])
   const ms=t-last
   test.frames.push([test.phase,+ms.toFixed(2),skip,ms>25?Object.fromEntries(Object.entries(total).filter(([,n])=>n>.49).map(([k,n])=>[k,+n.toFixed(2)])):null,Math.round(t)])
   if(old&&q&&old.phase===test.phase){
    const d=Math.hypot(q.x-old.x,q.z-old.z)
    if(d<5)test.distance[test.phase]=(test.distance[test.phase]||0)+d
   }
  }
  for(const k in total)total[k]=0
  last=t;skip=false;old=q&&{x:q.x,z:q.z,phase:test.phase}
  if(test.stall){test.stall=false;test.stalls++;skip=true;while(now()-t<300){}}
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
let D,slip,west,berth
const v=await voyage('undertow',({world,p,w})=>{
 world.action(p,{type:'expedition',op:'land',port:'west'});p.shipless=false;w.time=700
 west=world.atlas.ports[0];berth=pierside(world.atlas,west,p.ship);D=berth.D;slip=slipOf(world.atlas,'west')
},{init,width:1440,height:860,options:{god:true}})
const {page,key,snap}=v,cdp=await page.context().newCDPSession(page)
const save=(file,data)=>writeFileSync((process.env.OUT||'output/undertow')+'/'+file+'.json',JSON.stringify(data))
const part=process.env.PART,scale=+(process.env.SCALE||1),phase=(name,lag=40)=>page.evaluate(([name,lag])=>{course.phase=name;course.lag=lag},[name,lag])
const stand=async(x,z,tx,tz,pitch=-.06)=>{
 await phase('reset')
 const a=D.world(x,z),b=D.world(tx,tz),yaw=Math.atan2(b.x-a.x,a.z-b.z)
 await page.evaluate(s=>{kwSend('soar',{op:'up'});setTimeout(()=>kwSend('soar',{op:'land',...s}),230)},{...a,yaw})
 await wait(880);await v.face(yaw,pitch);await wait(260)
}
// The gangway moves with the berth, independently of the skiff slip.
const plank=()=>stand(berth.walk-1,berth.foot,berth.walk+4,berth.foot,-.12)
const hold=async(k,ms)=>{await page.keyboard.down(k);await wait(ms);await page.keyboard.up(k)}
const stats=async()=>{
 const r=await page.evaluate(()=>course)
 save('frames',r)
 for(const [k,d] of Object.entries(r.distance)){
  const times=r.frames.filter(f=>!f[2]&&f[0]===k).map(f=>f[1]).sort((a,b)=>a-b)
  console.log(k,'m',d.toFixed(1),'frames',times.length,'p95/99',...[.95,.99].map(n=>times[Math.floor(n*times.length)]),'over25',times.filter(t=>t>25).length,'moves',r.moves[k]||0)
 }
 console.log('socket',r.closed,r.silent,'stalls',r.stalls,'corrections',r.corrections.length,r.corrections.slice(0,3))
 return r
}
async function lap(name,ms,action){
 console.log('start',name)
 const t=Date.now()
 for(let i=0;Date.now()-t<scale*ms;i++){
  await phase(name,i%2?120:40)
  await action(i)
  if(i%3===1)await page.evaluate(()=>course.stall=true)
 }
 console.log('done',name,Date.now()-t)
}
try{
 await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:2200});await cdp.send('Profiler.start')
 const begin=Date.now()
 if(part!=='boats'){
 await phase('pier')
 await stand(0,36,0,-24)
 await lap('pier',93000,async i=>{
  const run=i%4<2
  if(run)await page.keyboard.down('ShiftLeft')
  await page.keyboard.down('KeyW');await wait(1100);await key('Space');await wait(run?1840:3900);await page.keyboard.up('KeyW')
  await wait(240);await hold('KeyS',run?2960:4880)
  await page.keyboard.up('ShiftLeft');await wait(300)
 })
 await snap('pier')
 await stand(0,7,0,-48)
 await lap('street',96000,async i=>{
  if(i%4<2)await page.keyboard.down('ShiftLeft')
  await hold('KeyW',4800);await wait(230);await hold('KeyS',4660);await wait(240)
  await page.keyboard.up('ShiftLeft')
 })
 await snap('street')
 await plank()
 await lap('plank',43000,async()=>{await hold('KeyW',1320);await wait(200);await hold('KeyS',1300);await wait(320)})
 await snap('plank')
 await stand(0,38,0,55)
 await lap('swim',53000,async i=>{
  await page.keyboard.down('KeyW');await key('Space');await wait(1700)
  await key('KeyX',600);await page.keyboard.up('KeyW');await hold('KeyS',2100)
 })
 await snap('swim')
 if(part==='walk')await stats()
 }
 if(part!=='walk'){
 const o=D.local(slip.x,slip.z)
 await stand(-2.9,o.z,o.x,o.z,-.5)
 await v.until(s=>/Take the oars/.test(s.prompt),4000)
 await snap('slip')
 await key('KeyE');await v.until(s=>s.travel?.row,5000)
 await lap('row',95000,async i=>{
  await page.keyboard.down('KeyW')
  await wait(1650);await hold(i%5===4?'KeyA':'KeyD',1200)
  await wait(680);await page.keyboard.up('KeyW')
 })
 await snap('row')
 await stats()
 await plank()
 await v.until(s=>/Go aboard Daybreak/.test(s.prompt),4000)
 await phase('cast',120);await key('KeyE');await castOff(page,v)
 await snap('cast')
 await phase('sail',40)
 await key('KeyW');await wait(1000)
 const s=await page.evaluate(()=>kw.p.ship)
 console.log('leaving',s.speed,s.x,s.z)
 await wait(1000)
 const end=begin+(part==='boats'?300000:600000)*scale
 while(Date.now()<end){
  const ship=await page.evaluate(()=>{const {x,z,speed,sail,yaw,active}=kw.p.ship;return {x,z,speed,sail,yaw,active}})
  if(!ship.active)break
  const d=Math.hypot(ship.x-west.x,ship.z-west.z)
  if(d>210||end-Date.now()<12000){await phase('return',120);break}
  if(ship.sail<2)await key('KeyW')
  await wait(450)
 }
 const home=Date.now()
 while(Date.now()-home<Math.max(22000,112000*scale)){
  const {x,z,yaw,speed,sail,active}=await page.evaluate(()=>kw.p.ship)
  if(!active)break
  const d=Math.hypot(x-west.x,z-west.z)
  if(d<100&&Math.abs(speed)<13){
   await page.waitForFunction(()=>/Dock at/.test(document.getElementById('nv-use')?.textContent||''),null,{timeout:4000})
   await key('KeyF')
   await page.waitForFunction(()=>kw.mode==='play'&&!kw.p.ship.active,null,{timeout:40000})
   await wait(1600)
   break
  }
  const a=Math.atan2(west.x-x,z-west.z)-yaw,off=Math.atan2(Math.sin(a),Math.cos(a))
  if(d<170&&Math.abs(speed)>11){if(sail>0)await key('KeyS')}
  else if(sail<2)await key('KeyW')
  if(Math.abs(off)>.15)await hold(off>0?'KeyD':'KeyA',Math.min(770,Math.abs(off)*460))
  else await wait(360)
 }
 await snap('return')
 console.log('back',await page.evaluate(()=>[kw.p.ship.active,kw.p.ship.port,kw.mode]))
 const returned=await page.evaluate(()=>!kw.p.ship.active&&kw.p.ship.port==='west')
 if(!returned)throw Error('Ship did not return')
 if(scale===1&&Date.now()<end){
  if(await page.evaluate(()=>kw.mode==='play')){
   await phase('quay',40)
   while(Date.now()+6000<end){
    await hold('KeyW',2600);await hold('KeyS',2600)
    await wait(160)
   }
  }
  await wait(Math.max(0,end-Date.now()))
 }
 }
 assert.deepEqual(v.errors,[])
}finally{
 try{
  const r=await stats()
  const {profile}=await cdp.send('Profiler.stop')
  profile.offset=await page.evaluate(()=>performance.now())
  save('profile',profile)
  console.log('measured corrections',r.corrections.filter(q=>q[0]!=='reset').length)
 }finally{await v.close()}
}
