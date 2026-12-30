// With the isolated Vite QA server on 4181, run
// PLAYWRIGHT_SKIP_BROWSER_GC=1 node tests/streaming.mjs
// Optional QUALITY=low|balanced|high, SHOTS=1, MAX_P95_MS=4, MAX_UPDATE_MS=12.
// Fixed-step travel. Time the normal province update on *every* step. Measure
// actual WebGPU submission separately on a subset, draining outside both timers.
import assert from 'node:assert/strict'
import {homedir} from 'node:os'
import {chromium} from 'playwright'

const quality=process.env.QUALITY||'balanced'
assert.ok(['low','balanced','high'].includes(quality))
// Allow one 60 Hz frame for p95 by default. Use stricter limits on a
// reference machine, including an optional one-off hitch limit.
const maxP95=Number(process.env.MAX_P95_MS??1000/60)
const maxUpdate=Number(process.env.MAX_UPDATE_MS??Infinity)
assert.ok(maxP95>0&&maxUpdate>0,'Expected positive CPU budgets in ms')
const errors=[]
// Instrument only this browser's module responses. Use the game's own update
// order, budgets, camera, quality settings, shadow cadence and postprocessing.
const probes={
 province:{
  'outposts.inspect':'outposts.inspect(g,camera)',
  'road.update':'battle.update(dt,camera)',
  'outposts.update':'outposts.update(g,camera)',
  'highSeas':'sea.update(dt,camera,g,helm)',
  'coast.refresh':'coast(camera.position.x,camera.position.z,false,camera.position.y,g.p?.tool===\'shovel\'||g.p?.tool===\'drill\',g.soar?.approach)',
  woodland:'forests(dt,camera,g,helm,sea.uniforms)',
  ports:'towns(dt,camera,g,helm)',
  moorings:/(?<!function )moorings\(dt,helm\)/g
 },
 woodland:{
  'woodland.stands':/stands\.fill\([^\n)]+\)/g,
  'woodland.ridge':/ridge\.fill\([^\n)]+\)/g,
  'woodland.brush':/brush\.fill\([^\n)]+\)/g,
  'woodland.ground':/ground\.fill\([^\n)]+\)/g,
  'woodland.near':'near.update(camera,g,stands,excluded,revision,brush,ground)',
  'woodland.scatter':'scatter(x,z,ground,bare,revision)'
 },
 highseas:{
  'highSeas.waveTrain':'field.update(dt,camera,t,helm,energy,g.w?.time??t,!!g.p?.firstWatch)',
  'highSeas.harbour':'landing(camera)',
  'highSeas.sternWake':/trail\(t,camera,helm,[^\n]+\)/g
 },
 ports:{
  'ports.bake':'w.job.next()',
  'ports.actor':/actor\(site,(?:people\.length|i),palette(?:,next)?\)/g,
  'ports.lettering':'lettering(site)'
 },
 coast:{'coast.shoreTile':/(?:tile\.)?job\(budget\)/g},
 combat:{
  'road.makeCamp':'makeCamp(scene,game,site)'
 }
}
function instrument(file,src){
 function patch(needle,value){
  assert.equal(src.split(needle).length,2,`Update streaming probe in ${file}: ${needle}`)
  src=src.replace(needle,value)
 }
 for(const [name,expr] of Object.entries(probes[file])){
  // Optional inner work can move or disappear when optimized. Keep timing
  // the parent subsystem, warning about stale probes instead of reporting zero.
  const before=src
  src=src.replaceAll(expr,match=>`window.measure('${name}',()=>${match})`)
  if(src===before){
   assert.notEqual(file,'province','Missing subsystem probe '+name)
   console.warn('No inner probe for '+name+' in '+file+'.js')
  }
 }
 if(file==='province'){
  patch("g.safe('compose',draw)","present=draw")
  patch('const compose=','let present;const compose=')
  patch('return {scene,camera,render,','return {forests,present:()=>present(),scene,camera,render,')
 }
 return src
}
const round=x=>Number(x.toFixed(2))
function stats(rows,key){
 const values=rows.map(r=>r[key]??0).sort((a,b)=>a-b)
 const percentile=f=>round(values[Math.ceil(f*values.length)-1])
 return {p50:percentile(.5),p95:percentile(.95),worst:percentile(1)}
}
function report(frames){
 const phases={},render={},costs={},failures=[]
 const probesByName=Object.values(probes).flatMap(Object.keys).concat('ship.update')
 for(const phase of new Set(frames.map(r=>r.phase))){
  const rows=frames.filter(r=>r.phase===phase)
  const draws=rows.filter(r=>r.calls)
  assert.ok(draws.length&&draws.every(r=>r.submit>0),'Missing draws for '+phase)
  const cpu=stats(rows,'update')
  phases[phase]={steps:rows.length,...cpu,wallMax:stats(rows,'wall').worst,
   over60HzBudget:rows.filter(r=>r.update>1000/60).length}
  const calls=stats(draws,'calls')
  render[phase]={samples:draws.length,shadows:draws.filter(r=>r.shadow).length,...stats(draws,'submit'),
   calls50:calls.p50,calls95:calls.p95,maxCalls:calls.worst,maxTriangles:stats(draws,'triangles').worst}
  // Use per-phase limits so a short fast passage cannot hide in a long walk.
  if(cpu.p95>maxP95)failures.push(phase+' p95 '+cpu.p95+' ms')
  if(cpu.worst>maxUpdate)failures.push(phase+' worst '+cpu.worst+' ms')
  for(const key of probesByName){
   if(!rows.some(r=>key in r))continue
   const cost=stats(rows,key)
   if(cost.worst<.3&&!Object.hasOwn(probes.province,key))continue
   costs[phase+' / '+key]={...cost,step:rows.reduce((a,b)=>(a[key]??0)>=(b[key]??0)?a:b).step}
  }
 }
 console.log('Main-thread update CPU ms and elapsed wall maximum')
 console.table(phases)
 console.log('Sampled WebGPU submission CPU ms and draw calls')
 console.table(render)
 console.log('Inclusive subsystem CPU ms per step (inner peaks below 0.30 ms omitted)')
 console.table(costs)
 for(const phase of Object.keys(phases)){
  const rows=frames.filter(r=>r.phase===phase).sort((a,b)=>b.update-a.update)
  for(const row of rows.slice(0,2)){
   const hot=probesByName.filter(k=>row[k]>=.25).sort((a,b)=>row[b]-row[a])
   console.log(`${phase} #${row.step} (${round(row.x)},${round(row.z)}) ${round(row.update)} ms`,...hot.map(k=>k+' '+round(row[k])))
  }
 }
 assert.deepEqual(failures,[],'Streaming budget exceeded: '+failures.join(', '))
}

const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage({viewport:{width:960,height:540}})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,600))})
 // Keep the client socket and Vite's hot-reload socket out of the run.
 await page.route(/\/src\/main\.js(\?|$)/,r=>r.fulfill({contentType:'text/javascript',body:''}))
 await page.routeWebSocket('**/*',()=>{})
 await page.route(/\/src\/(province|woodland|highseas|ports|coast|combat)\.js(\?|$)/,async r=>{
  const file=new URL(r.request().url()).pathname.split('/').pop().split('.')[0]
  try{
   const res=await r.fetch()
   await r.fulfill({response:res,body:instrument(file,await res.text())})
  }catch(e){console.error(e.message);errors.push(e.message);await r.abort()}
 })
 await page.goto(process.env.URL||'http://127.0.0.1:4181/')
 // Chrome's thread timestamps count CPU used on the renderer main thread.
 // performance.now() alone charges unrelated preemption to arbitrary functions.
 const cdp=await page.context().newCDPSession(page)
 const marks=[]
 cdp.on('Tracing.dataCollected',({value})=>{
  for(const e of value)if(e.name.startsWith('kw/'))marks.push(e)
 })
 await page.exposeFunction('begin',()=>cdp.send('Tracing.start',{categories:'-*,blink.user_timing'}))
 if(process.env.SHOTS)await page.exposeFunction('snap',async name=>{
  await page.screenshot({path:homedir()+'/.scratch/tmp/kingswake-frame/'+name+'.jpg',quality:90})
 })
 const result=await page.evaluate(async quality=>{
  const [{loadAtlas},{province},{viewport},{district},{realmLand,walkable},{marches},{specs,windAt},{model}]=await Promise.all([
   import('/src/atlas.js'),import('/src/province.js'),import('/src/viewport.js'),
   import('/shared/streets.js'),import('/shared/lakeside.js'),import('/shared/marches.js'),
   import('/shared/navy.js'),import('/src/shipwright.js')
  ])
  const chart=realmLand(await loadAtlas()),port=chart.ports.find(p=>p.id==='west')
  const {reserved}=await import('/shared/grove.js')
  const d=district(chart,port),camp=marches.find(c=>c.port.id===port.id)
  const {stageWorld,mooredShip}=await import('/tests/studio.mjs')
  const ship=mooredShip(chart,port),p={id:1,ship,tool:'axe',stamina:100}
  const g=stageWorld({p,players:[p],options:{fov:69,quality},mode:'play',clock:80,
   w:{time:80,province:{builds:[],logs:{},felled:{},damage:{},enemies:[]}}})
  document.querySelector('#front').hidden=true
  document.body.style.margin='0'
  const {renderer,mount}=g.view=await viewport(g)
  mount()
  let recording=false,shadow=false
  const render=renderer.render
  renderer.render=function(scene,camera,...args){
   if(camera.sunEye)shadow=true
   return render.call(this,scene,camera,...args)
  }
  window.measure=(key,fn)=>{
   if(!recording)return fn()
   performance.mark('kw/'+key)
   const value=fn()
   performance.mark('kw/')
   return value
  }
  const env=await province(renderer,chart,g,{send(){}}),{camera}=env
  const boat=model(ship),h=specs(ship)
  const drain=()=>Promise.race([renderer.backend.device.queue.onSubmittedWorkDone(),new Promise((_,reject)=>setTimeout(()=>reject(Error('WebGPU fence failed')),6000))])
  const dt=1/30,walk=8.1*dt
  const {sin,cos,hypot}=Math
  const q=g.walker=p.travel={...d.world(43,-268),steps:0,pitch:-.08,yaw:d.yaw-Math.PI}
  q.y=d.ground(q.x,q.z)
  // Flush cold asset creation, shaders, fixed camera caches and initial queues.
  let warm=0
  while(warm<500){
   warm++
   g.clock+=dt;g.w.time+=dt
   env.onFoot(dt,q)
   if(warm%8===0)await new Promise(requestAnimationFrame)
   if(warm>=64&&!env.coast.stats().pending&&!env.forests.stats().pending)break
  }
  if(warm===500)throw Error('Streaming queues did not settle')
  // Warm the additional point light and materials of the full rig before
  // measuring. A change of crew view would otherwise include shader linking.
  env.scene.add(boat.root)
  g.clock=g.w.time=90-5*dt
  for(let i=0;i<5;i++){
   if(i===2)env.scene.remove(boat.root)
   boat.update({...ship,x:q.x-12,z:q.z},g.clock,dt,env.sea.wave)
   g.clock+=dt;g.w.time+=dt
   env.onFoot(dt,q);env.present();await drain()
  }
  await window.begin()
  recording=true
  const frames=[]
  const shots=new Map([[287,'camp'],[749,'trail'],[881,'market'],[1057,'pier'],[1497,'sail']])
  const last=camera.position.clone()
  let step=0
  async function frame(phase,helm){
   g.clock+=dt;g.w.time+=dt
   performance.mark('kw/update')
   if(helm){
    window.measure('ship.update',()=>boat.update(ship,g.clock,dt,env.sea.wave,0,false,g.day,g.w.time))
    env.render(dt,helm)
   }else env.onFoot(dt,q)
   performance.mark('kw/')
   const {x,z}=camera.position
   const row={phase,x,z,step:++step}
   frames.push(row)
   const delta=last.distanceTo(camera.position)
   if(!(delta>0&&delta<(helm?ship.speed*ship.warp*dt+.25:.5)))throw Error('Camera jump at '+step+': '+delta)
   last.copy(camera.position)
   // 22 is coprime with the three-step shadow cadence. Sample more
   // frequently on the shorter legs without aligning to shadow updates.
   const stride=phase==='fast passage'?4:phase==='settlement'||phase==='clearing'?22:11
   if(step%stride===1){
    shadow=false
    window.measure('submit',env.present)
    const {drawCalls:calls,triangles}=renderer.info.render
    if(!calls||!triangles)throw Error('Empty render')
    Object.assign(row,{shadow,calls,triangles})
    await drain()
    if(shots.has(step))await window.snap?.(shots.get(step))
   }
   performance.clearMarks()
  }
  let inCamp=false,crossings=0
  // Follow the trail behind the lighthouse, then wind through the market.
  for(const [phase,path] of [
   ['clearing',[[48,-262],[101,-201],[101,-198],[129,-95],[126,-99],[89,-118],[15.06,-95]]],
   ['settlement',[[14,-73],[14,-71],[15,-70],[15.06,-56],[15,-47],[10,-46],[-2,-37],[0,0],[0,39]]]
  ]){
   for(const [a,b] of path){
    const {x,z}=q,end=d.world(a,b),dx=end.x-x,dz=end.z-z
    const distance=hypot(dx,dz),n=Math.ceil(distance/walk)
    for(let i=1;i<=n;i++){
     if(!walkable(chart,q,x+dx*i/n,z+dz*i/n,g.w.province)||q.swim)throw Error('Blocked route at '+step)
     if(phase==='clearing'&&hypot(q.x-camp.x,q.z-camp.z)<25){
      const inside=reserved(chart.source,q.x,q.z)
      if(inside!==inCamp){inCamp=inside;crossings++}
     }
     q.steps+=distance/n
     const turn=Math.atan2(dx,-dz)-q.yaw
     q.yaw+=.14*Math.atan2(sin(turn),cos(turn))
     await frame(phase)
    }
   }
  }
  if(crossings!==2)throw Error('Route must enter and leave the camp clearing')
  // Continue out over the water to the normal chase offset, then make way.
  const yaw=-2,look=yaw+.43,eyeX=port.x-sin(look)*22,eyeZ=port.z+cos(look)*22
  const from=camera.position.clone(),turn=look-q.yaw
  for(let i=1;i<=180;i++){
   const t=i/180
   Object.assign(q,{x:from.x+(eyeX-from.x)*t,z:from.z+(eyeZ-from.z)*t,
    y:from.y-1.67+(10-from.y)*t,yaw:look-(1-t)*Math.atan2(sin(turn),cos(turn)),pitch:-.08-.18*t})
   await frame('harbour')
  }
  g.mode='nav';g.walker=p.travel=null
  Object.assign(ship,{x:port.x,z:port.z,active:true,anchor:false,sail:3,canvas:1,yaw,speed:9})
  env.scene.add(boat.root)
  for(const [phase,warp,n] of [['sail',1,240],['passage',8,240],['fast passage',32,80]]){
   ship.warp=warp;ship.passage=warp>1
   for(let i=0;i<n;i++){
    const ds=ship.speed*warp*dt
    ship.x+=sin(yaw)*ds;ship.z-=cos(yaw)*ds
    if(!chart.water(ship.x,ship.z))throw Error('Ship ran aground')
    camera.position.set(ship.x-sin(look)*22,10,ship.z+cos(look)*22)
    camera.rotation.set(-.26,-look,0,'YXZ')
    const helm={vessel:ship,x:ship.x,z:ship.z,yaw,speed:ship.speed,wind:windAt(g.w.time).yaw,length:h.L,beam:h.B}
    await frame(phase,helm)
   }
  }
  return {warm:warm+5,frames}
 },quality)
 const complete=new Promise(resolve=>cdp.once('Tracing.tracingComplete',resolve))
 await cdp.send('Tracing.end')
 const {dataLossOccurred}=await complete
 assert.ok(!dataLossOccurred,'Incomplete Chrome trace')
 const {frames,warm}=result
 const stack=[]
 let index=-1
 for(const {name,ts,tts} of marks){
  assert.ok(Number.isFinite(tts),'Chrome did not provide thread CPU timestamps')
  const key=name.slice(3)
  if(key){
   if(key==='update')index++
   stack.push({key,tts,ts})
  }else{
   const start=stack.pop(),row=frames[index]
   const elapsed=(tts-start.tts)/1000
   assert.ok(elapsed>=0,'Invalid thread timestamps')
   row[start.key]=(row[start.key]??0)+elapsed
   if(start.key==='update')row.wall=(ts-start.ts)/1000
  }
 }
 assert.ok(frames.every(r=>r.update>0&&Object.keys(probes.province).every(k=>k in r)),'Incomplete CPU samples')
 assert.equal(stack.length,0)
 assert.equal(index+1,frames.length,'Missing travel steps in trace')
 console.log('Chrome',browser.version(),quality,'960x540, 30 Hz,',warm,'warmup steps excluded,',frames.length,'travel steps')
 report(frames)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
