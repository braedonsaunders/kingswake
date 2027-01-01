// Real multi-player browser test for Hand-in 3 + Cecil Regatta solo film:
//  1) Cecil Armitage in his galvanized tin washtub (bathtub-regatta solo race):
//     abreast at the start, slightly ahead in the first third, visible tin-bailer
//     stroke & splash arc, both forward and stern-backward rower views, finish buoy.
//  2) The Tuned Hives (the-tuned-hives): passing prompt 'Sound the hives with Rowan'
//     from Iris's eyes (no clan), paired eleven-hive chord + golden swarm crown
//     (+1 sugar for both), disconnect freeing, and touch-tap solo fallback with Emile.
//  3) The Inland Light (inland-light): passing prompt 'Keep watch with Rowan'
//     from Iris's eyes (no clan), paired golden beam + twin glints + steam puff
//     (+1 oil for both), disconnect freeing, and solo fallback with Martin Oakes.
// Run via:
//   ~/.scratch/kingswake-crew/browser node tests/pairHivesLight.mjs
//   ONLY=1 ~/.scratch/kingswake-crew/browser node tests/pairHivesLight.mjs
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,existsSync} from 'node:fs'
import {siteById,toWorld,siteFloor} from '../shared/sites.js'
import {weatherAt} from '../shared/skies.js'
import {cecilTubPos} from '../shared/pair.js'

process.env.VITE_DIAG='1'
const {voyage,known,pulse,wait}=await import('./harness.mjs')

const regatta=siteById.get('bathtub-regatta')
const hives=siteById.get('the-tuned-hives')
const light=siteById.get('inland-light')
const cecilDir=process.env.CECIL_OUT||'output/cecil-film'
const outDir=process.env.OUT||'output/pair-hives-light'
mkdirSync(cecilDir,{recursive:true})
mkdirSync(outDir,{recursive:true})

function clearMorning(site){
 for(let t=520;t<520+2400*12;t+=2400){
  if(weatherAt(t,site.x,site.z).rain<.1)return t
 }
 return 520
}

const readState=page=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
const yawTo=(from,to)=>Math.atan2(to.x-from.x,from.z-to.z)

async function waitFor(page,fn,ms=18000){
 const end=Date.now()+ms
 while(Date.now()<end){
  const st=await readState(page)
  if(fn(st))return st
  await wait(80)
 }
 throw new Error('Timed out waiting for condition: '+JSON.stringify(await readState(page)))
}

async function joinSecondPlayer(browser,url,name){
 const ctx=await browser.newContext({viewport:{width:1280,height:720}})
 const pg=await ctx.newPage()
 await pg.addInitScript(pulse)
 await pg.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})
 await known(pg,url,name)
 await pg.goto(url)
 await pg.click('[data-do="continue"]')
 for(let i=0;i<300&&!await pg.evaluate(()=>{try{return document.getElementById('loading')?.hidden&&kw.settled&&JSON.parse(window.render_game_to_text()).mode==='play'}catch{return false}});i++)await wait(200)
 return {ctx,pg}
}

async function stitchSheet(browser,frames,outPath,cols=3,title=''){
 const rows=Math.ceil(frames.length/cols)
 const cellW=640,cellH=360,capH=32,pad=12,topH=title?40:0
 const W=cols*cellW+(cols+1)*pad
 const H=topH+rows*(cellH+capH)+(rows+1)*pad
 const ctx=await browser.newContext({viewport:{width:W,height:H}})
 const pg=await ctx.newPage()
 try{
  const items=frames.map(f=>({
   label:f.label,
   src:'data:image/jpeg;base64,'+readFileSync(f.path).toString('base64')
  }))
  await pg.setContent(`<!doctype html><html><body style="margin:0;background:#14181c;color:#f3efe6;font:600 15px -apple-system,BlinkMacSystemFont,sans-serif">
   ${title?`<div style="height:${topH}px;line-height:${topH}px;padding:0 ${pad}px;font-size:18px;letter-spacing:.3px;color:#f7e7c4">${title}</div>`:''}
   <div style="display:grid;grid-template-columns:repeat(${cols},${cellW}px);gap:${pad}px;padding:${pad}px">
    ${items.map(it=>`<div style="background:#1e242a;border:1px solid #353f49;overflow:hidden">
     <img src="${it.src}" style="display:block;width:${cellW}px;height:${cellH}px;object-fit:cover"/>
     <div style="height:${capH}px;line-height:${capH}px;padding:0 10px;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${it.label}</div>
    </div>`).join('')}
   </div>
  </body></html>`,{waitUntil:'load'})
  await wait(120)
  await pg.screenshot({path:outPath,type:'jpeg',quality:92})
 }finally{
  await ctx.close().catch(()=>{})
 }
}

async function turnSkiffTo(pg,target,tol=.2,maxMs=8000){
 const end=Date.now()+maxMs
 let held=''
 try{
  while(Date.now()<end){
   const diff=await pg.evaluate(tgt=>{
    const q=kw.walker;if(!q||!q.row)return 0
    const sk=kw.w?.province?.skiffs?.[q.row]
    const hy=sk?sk.yaw:q.yaw
    const want=Math.atan2(tgt.x-q.x,q.z-tgt.z)
    return Math.atan2(Math.sin(want-hy),Math.cos(want-hy))
   },target)
   if(Math.abs(diff)<tol)break
   const wantKey=diff>0?'KeyD':'KeyA'
   if(held!==wantKey){
    if(held)await pg.keyboard.up(held)
    await pg.keyboard.down(wantKey)
    held=wantKey
   }
   await wait(60)
  }
 }finally{
  if(held)await pg.keyboard.up(held)
 }
}

async function rowSkiffTo(pg,target,stopDist=5.5,sprint=true,maxMs=24000,onTick=null){
 await turnSkiffTo(pg,target,.24,6000)
 const end=Date.now()+maxMs
 let held=''
 if(sprint)await pg.keyboard.down('ShiftLeft')
 await pg.keyboard.down('KeyW')
 try{
  while(Date.now()<end){
   const info=await pg.evaluate(tgt=>{
    const q=kw.walker;if(!q||!q.row)return {dist:0,diff:0,hy:0}
    const sk=kw.w?.province?.skiffs?.[q.row]
    const hy=sk?sk.yaw:q.yaw
    const dx=tgt.x-q.x,dz=tgt.z-q.z
    const want=Math.atan2(dx,-dz)
    return {dist:Math.hypot(dx,dz),diff:Math.atan2(Math.sin(want-hy),Math.cos(want-hy)),hy}
   },target)
   if(onTick&&await onTick(info))break
   if(info.dist<stopDist)break
   const wantKey=info.diff>.14?'KeyD':info.diff<-.14?'KeyA':''
   if(held!==wantKey){
    if(held)await pg.keyboard.up(held)
    if(wantKey)await pg.keyboard.down(wantKey)
    held=wantKey
   }
   await wait(70)
  }
 }finally{
  if(held)await pg.keyboard.up(held)
  await pg.keyboard.up('KeyW')
  if(sprint)await pg.keyboard.up('ShiftLeft')
 }
}

// ============================================================================
// PART 1: CECIL ARMITAGE SOLO RACE FILM (start abreast, first third, bailing,
//         forward & stern-backward views, finish buoy)
// ============================================================================
if(process.env.SKIP!=='1'&&(!process.env.ONLY||process.env.ONLY==='1')){
 console.log('--- PART 1: Cecil Armitage Solo Regatta Film ---')
 const tReg=clearMorning(regatta)
 const v=await voyage('cecil-film',async({world,p,w})=>{
  w.time=tReg
  const jA=toWorld(regatta,.4,21.5),sA=toWorld(regatta,2.3,23.2)
  const yA=Math.max(world.atlas.height(jA.x,jA.z),siteFloor(jA.x,jA.z,regatta.y+6))
  p.shipless=false;p.district='';p.tool='hands';p.safe=1e9
  p.travel={x:jA.x,y:yA,z:jA.z,yaw:yawTo(jA,sA),pitch:-.18,steps:0}
 },{width:1280,height:720,quality:'balanced'})

 const {page:a}=v
 const finishWorld=toWorld(regatta,-2,85)
 try{
  await wait(1100)
  await a.bringToFront()
  await a.mouse.click(640,360);await wait(150)
  const boardPrompt=await waitFor(a,st=>st.prompt.includes('regatta skiff'))
  console.log('Jetty prompt:',boardPrompt.prompt)
  await a.keyboard.press('KeyE')
  await waitFor(a,st=>st.travel?.row==='regatta:2')

  // Glide 0.35 s clear off the jetty nose to trigger the start-buoy mark while keeping hull aimed at spar buoy.
  await a.keyboard.down('KeyW');await wait(360);await a.keyboard.up('KeyW')
  await wait(200)
  const startPrompt=await waitFor(a,st=>st.prompt.includes('buoy run'))
  console.log('Start prompt:',startPrompt.prompt)

  // Alone on the water, pressing E goes straight into the solo race vs Cecil Armitage (or if waiting, press E again).
  await a.keyboard.press('KeyE')
  const after1=await waitFor(a,st=>!!st.player?.pair||st.player?.course?.solo==='cecil')
  if(after1.player?.pair){
   assert.ok(after1.prompt.includes('Cecil Armitage'),'waiting prompt mentions Cecil Armitage: '+after1.prompt)
   await a.keyboard.press('KeyE')
  }
  const soloSt=await waitFor(a,st=>st.player?.course?.solo==='cecil')
  console.log('Solo heat started:',soloSt.player.course)

  const readRaceDiag=()=>a.evaluate(({sX,sZ,sYaw})=>{
   const q=kw.walker,sk=kw.w?.province?.skiffs?.[q.row]
   const heat=kw.w?.province?.sites?.state?.['bathtub-regatta.heat']
   const t=kw.w?.time||0
   const c=Math.cos(sYaw),n=Math.sin(sYaw)
   const local=(x,z)=>({x:c*(x-sX)-n*(z-sZ),z:n*(x-sX)+c*(z-sZ)})
   const rl=local(q.x,q.z)
   return {t,dt:heat?t-heat.start:0,heat,rower:rl,skYaw:sk?.yaw??q.yaw,qYaw:q.yaw}
  },{sX:regatta.x,sZ:regatta.z,sYaw:regatta.yaw})

  const aimAtCecil=async(bias=.72,pitch=-.07)=>{
   const d=await readRaceDiag()
   const pos=cecilTubPos(d.heat,d.t,{x:-2,z:85})
   const cw=toWorld(regatta,pos.x,pos.z)
   await a.evaluate(({cw,fin,bias,pitch})=>{
    const q=kw.walker
    const tx=cw.x*bias+fin.x*(1-bias),tz=cw.z*bias+fin.z*(1-bias)
    if(q){q.yaw=Math.atan2(tx-q.x,q.z-tz);q.pitch=pitch}
   },{cw,fin:finishWorld,bias,pitch})
   return {d,pos,cw}
  }

  // Frame 1: Start abreast (natural straight-ahead forward view from rower seat).
  const d1=await readRaceDiag()
  const p1=cecilTubPos(d1.heat,d1.t,{x:-2,z:85})
  await a.evaluate(fin=>{const q=kw.walker;if(q){q.yaw=Math.atan2(fin.x-q.x,q.z-fin.z);q.pitch=-.07}},finishWorld)
  console.log('F1 start abreast:',{dt:+d1.dt.toFixed(2),rower:d1.rower,cecil:{x:+p1.x.toFixed(2),z:+p1.z.toFixed(2)}})
  assert.ok(p1.z-d1.rower.z>=1.5&&p1.z-d1.rower.z<=5.2,'Cecil starts abreast of skiff bow')
  await wait(120)
  await a.screenshot({path:cecilDir+'/01-start-abreast.jpg',type:'jpeg',quality:92})

  // Row steadily forward (no sprint yet) into the first third so Cecil surges slightly ahead!
  await a.keyboard.down('KeyW')
  await wait(1750)
  const f2=await aimAtCecil(.82,-.06)
  console.log('F2 first third ahead:',{dt:+f2.d.dt.toFixed(2),rowerZ:+f2.d.rower.z.toFixed(2),cecilZ:+f2.pos.z.toFixed(2),u:+f2.pos.u.toFixed(3)})
  assert.ok(f2.pos.z>f2.d.rower.z,'Cecil pulls slightly ahead in the first third')
  await a.screenshot({path:cecilDir+'/02-first-third-ahead.jpg',type:'jpeg',quality:92})

  // Keep rowing until Cecil hits his tin-bailer stroke (bailing > 0.45)!
  let bailed=null
  const bailEnd=Date.now()+4200
  while(Date.now()<bailEnd){
   const d=await readRaceDiag()
   const pos=cecilTubPos(d.heat,d.t,{x:-2,z:85})
   if(pos.bailing>.46&&pos.bailing<.9){bailed={d,pos};break}
   await wait(70)
  }
  const f3=await aimAtCecil(.9,-.06)
  console.log('F3 bailing stroke:',{dt:+f3.d.dt.toFixed(2),bailing:+f3.pos.bailing.toFixed(2),rowerZ:+f3.d.rower.z.toFixed(2),cecilZ:+f3.pos.z.toFixed(2),caught:!!bailed})
  await a.screenshot({path:cecilDir+'/03-bailing-stroke.jpg',type:'jpeg',quality:92})

  // Now hold ShiftLeft (long strokes) to surge abreast & pull past Cecil toward the spar buoy!
  await a.keyboard.down('ShiftLeft')
  let passed=false
  const passEnd=Date.now()+7500
  while(Date.now()<passEnd){
   const d=await readRaceDiag()
   const pos=cecilTubPos(d.heat,d.t,{x:-2,z:85})
   if(d.rower.z>pos.z+2.5||d.rower.z>62){passed=true;break}
   await wait(120)
  }
  // Frame 4: Forward view looking toward the red-and-white spar buoy as rower pulls ahead.
  await a.evaluate(fin=>{const q=kw.walker;if(q){q.yaw=Math.atan2(fin.x-q.x,q.z-fin.z);q.pitch=-.04}},finishWorld)
  await wait(100)
  const d4=await readRaceDiag()
  console.log('F4 pulling ahead (forward view):',{dt:+d4.dt.toFixed(2),rowerZ:+d4.rower.z.toFixed(2),passed})
  await a.screenshot({path:cecilDir+'/04-pulling-ahead-fwd.jpg',type:'jpeg',quality:92})

  // Frame 5: Rower's backward stern view (looking back over the stern while rowing past Cecil!).
  const f5=await aimAtCecil(.94,-.06)
  console.log('F5 looking back astern:',{dt:+f5.d.dt.toFixed(2),rowerZ:+f5.d.rower.z.toFixed(2),cecilZ:+f5.pos.z.toFixed(2),bailing:+f5.pos.bailing.toFixed(2)})
  await a.screenshot({path:cecilDir+'/05-looking-back-stern.jpg',type:'jpeg',quality:92})

  await a.keyboard.up('KeyW')
  await a.keyboard.up('ShiftLeft')

  // Turn look forward again and cross the red-and-white finish spar buoy!
  await a.evaluate(fin=>{const q=kw.walker;if(q){q.yaw=Math.atan2(fin.x-q.x,q.z-fin.z);q.pitch=-.04}},finishWorld)
  let finishShot=false
  await rowSkiffTo(a,finishWorld,5.2,true,18000,async info=>{
   if(!finishShot&&info.dist<13){
    finishShot=true
    await a.evaluate(fin=>{const q=kw.walker;if(q){q.yaw=Math.atan2(fin.x-q.x,q.z-fin.z);q.pitch=-.04}},finishWorld)
    await a.screenshot({path:cecilDir+'/06-finish-buoy.jpg',type:'jpeg',quality:92})
   }
   const st=await readState(a)
   return !st.player?.course
  })
  const doneSt=await waitFor(a,st=>!st.player?.course,8000)
  if(!finishShot){
   await a.screenshot({path:cecilDir+'/06-finish-buoy.jpg',type:'jpeg',quality:92})
  }
  console.log('F6 finish crossed! course cleared:',!doneSt.player?.course)

  await stitchSheet(a.context().browser(),[
   {path:cecilDir+'/01-start-abreast.jpg',label:'1. Start line: Cecil abreast in his tin washtub'},
   {path:cecilDir+'/02-first-third-ahead.jpg',label:'2. First third: Cecil pulls slightly ahead'},
   {path:cecilDir+'/03-bailing-stroke.jpg',label:'3. Close enough to see & hear him bail (tin scoop + splash)'},
   {path:cecilDir+'/04-pulling-ahead-fwd.jpg',label:'4. Forward view: pulling past toward the spar buoy'},
   {path:cecilDir+'/05-looking-back-stern.jpg',label:'5. Backward stern view: Cecil paddling & bailing astern'},
   {path:cecilDir+'/06-finish-buoy.jpg',label:'6. Crossing the red-and-white finish spar buoy'}
  ],cecilDir+'/cecil-film.jpg',3,'The Tin-Tub Regatta - Solo Race vs Cecil Armitage')

  assert.deepEqual(v.errors,[])
  console.log('OK Part 1: Cecil film stitched ->',cecilDir+'/cecil-film.jpg')
 }finally{
  await v.close()
 }
}

// ============================================================================
// PART 2: THE TUNED HIVES (paired duet + golden crown + solo Emile touch tap)
// ============================================================================
if(!process.env.ONLY||process.env.ONLY==='2'){
 console.log('--- PART 2: The Tuned Hives ---')
 const tHive=clearMorning(hives)
 const v=await voyage('pair-hives',async({world,p,w})=>{
  w.time=tHive
  const q=world.add('iris','Iris')
  const hiveMid=toWorld(hives,0,-.4)
  const pPos=toWorld(hives,-.4,5.2)
  const qPos=toWorld(hives,4.4,8.2)
  const yOf=pos=>Math.max(world.atlas.height(pos.x,pos.z),siteFloor(pos.x,pos.z,hives.y+6))
  p.shipless=false;p.district='';p.tool='hands';p.safe=1e9
  p.travel={x:pPos.x,y:yOf(pPos),z:pPos.z,yaw:yawTo(pPos,hiveMid),pitch:-.06,steps:0}
  q.shipless=false;q.district='';q.tool='hands';q.safe=1e9
  q.travel={x:qPos.x,y:yOf(qPos),z:qPos.z,yaw:yawTo(qPos,toWorld(hives,-.8,1.2)),pitch:.02,steps:0}
 },{width:1280,height:720,quality:'balanced'})

 const {page:a}=v
 const {ctx:ctxB,pg:b}=await joinSecondPlayer(a.context().browser(),a.url(),'Iris')
 b.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push(e.stack))
 try{
  await wait(1200)
  const aSugar0=(await readState(a)).player.goods.sugar||0
  const bSugar0=(await readState(b)).player.goods.sugar||0

  // 1. Rowan starts waiting on hive-duet (<= 10 s).
  await a.bringToFront()
  await a.mouse.click(640,360);await wait(150)
  const aPrompt=await waitFor(a,st=>st.prompt.includes('eleven-hive'))
  console.log('Rowan Hives prompt:',aPrompt.prompt)
  await a.keyboard.press('KeyE')
  const aWait=await waitFor(a,st=>!!st.player?.pair)
  assert.equal(aWait.player.pair.s,'the-tuned-hives')

  // 2. From Iris's eyes (no clan): passing prompt 'Sound the hives with Rowan'.
  await b.bringToFront()
  await b.mouse.click(640,360);await wait(150)
  const aimHives=toWorld(hives,-.6,.8)
  await b.evaluate(t=>{const q=kw.walker;if(q){q.yaw=Math.atan2(t.x-q.x,q.z-t.z);q.pitch=.04}},aimHives)
  const bPrompt=await waitFor(b,st=>st.prompt.includes('Sound the hives with Rowan'))
  console.log('Iris Hives passing prompt:',bPrompt.prompt)
  await wait(300)
  await b.screenshot({path:outDir+'/01-hives-prompt.jpg',type:'jpeg',quality:92})

  // 3. Iris presses E -> paired eleven-hive duet! Both earn +1 sugar & golden swarm crown rises.
  await b.keyboard.press('KeyE')
  const [aDuet,bDuet]=await Promise.all([
   waitFor(a,st=>st.player?.doing?.k==='duet'&&st.player?.doing?.track?.pair!=null),
   waitFor(b,st=>st.player?.doing?.k==='duet'&&st.player?.doing?.track?.pair!=null)
  ])
  console.log('Paired Hives duet active:',{a:aDuet.player.doing.track,b:bDuet.player.doing.track})
  assert.equal(aDuet.player.goods.sugar||0,aSugar0+1,'Rowan earned +1 sugar')
  assert.equal(bDuet.player.goods.sugar||0,bSugar0+1,'Iris earned +1 sugar')
  await wait(1400)
  await b.evaluate(t=>{const q=kw.walker;if(q){q.yaw=Math.atan2(t.x-q.x,q.z-t.z);q.pitch=.08}},toWorld(hives,-.5,.4))
  await wait(150)
  await b.screenshot({path:outDir+'/02-hives-paired.jpg',type:'jpeg',quality:92})

  // 4. Disconnect Iris -> Rowan freed immediately! Then touch-tap solo fallback with Emile Turcotte.
  await ctxB.close()
  await a.bringToFront()
  await waitFor(a,st=>!st.player?.doing,8000)
  console.log('Rowan freed immediately on Iris disconnect!')

  const soloEye=toWorld(hives,-.5,5.8)
  const emileAim=toWorld(hives,2.2,.8)
  await a.evaluate(({eye,tgt})=>{
   const q=kw.walker
   if(q){q.x=eye.x;q.z=eye.z;q.yaw=Math.atan2(tgt.x-eye.x,eye.z-tgt.z);q.pitch=.02}
   kw.touch=true;document.body.classList.add('touch')
  },{eye:soloEye,tgt:emileAim})
  await wait(250)
  await waitFor(a,st=>st.prompt.includes('eleven-hive'))
  await a.evaluate(()=>document.getElementById('prompt').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch'})))
  await wait(450)
  const stWait=await readState(a)
  if(stWait.player?.pair){
   console.log('Rowan touch wait prompt:',stWait.prompt)
   assert.ok(stWait.prompt.includes('Émile Turcotte'))
   await a.evaluate(()=>document.getElementById('prompt').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch'})))
  }
  const aSolo=await waitFor(a,st=>st.player?.doing?.k==='duet'&&st.player?.doing?.track?.solo==='emile')
  console.log('Solo Hives duet with Emile Turcotte:',aSolo.player.doing.track)
  assert.equal(aSolo.player.goods.sugar||0,aSugar0+1,'solo fallback grants no extra sugar')
  await wait(1300)
  await a.screenshot({path:outDir+'/03-hives-solo-emile.jpg',type:'jpeg',quality:92})

  assert.deepEqual(v.errors,[])
  console.log('OK Part 2: The Tuned Hives')
 }finally{
  await ctxB.close().catch(()=>{})
  await v.close()
 }
}

// ============================================================================
// PART 3: THE INLAND LIGHT (paired watch + beam/glints/puff + solo Martin)
// ============================================================================
if(!process.env.ONLY||process.env.ONLY==='3'){
 console.log('--- PART 3: The Inland Light ---')
 const tLight=clearMorning(light)
 const v=await voyage('pair-light',async({world,p,w})=>{
  w.time=tLight
  const q=world.add('iris','Iris')
  const towerAt=toWorld(light,0,-4)
  const pPos=toWorld(light,1.4,5.4)
  const qPos=toWorld(light,4.4,13.6)
  const yOf=pos=>Math.max(world.atlas.height(pos.x,pos.z),siteFloor(pos.x,pos.z,light.y+6))
  p.shipless=false;p.district='';p.tool='hands';p.safe=1e9
  p.travel={x:pPos.x,y:yOf(pPos),z:pPos.z,yaw:yawTo(pPos,towerAt),pitch:.25,steps:0}
  q.shipless=false;q.district='';q.tool='hands';q.safe=1e9
  q.travel={x:qPos.x,y:yOf(qPos),z:qPos.z,yaw:yawTo(qPos,towerAt),pitch:.34,steps:0}
 },{width:1280,height:720,quality:'balanced'})

 const {page:a}=v
 const {ctx:ctxB,pg:b}=await joinSecondPlayer(a.context().browser(),a.url(),'Iris')
 b.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push(e.stack))
 try{
  await wait(1200)
  const aOil0=(await readState(a)).player.goods.oil||0
  const bOil0=(await readState(b)).player.goods.oil||0

  // 1. Rowan starts waiting on signal-watch (<= 10 s).
  await a.bringToFront()
  await a.mouse.click(640,360);await wait(150)
  const aPrompt=await waitFor(a,st=>st.prompt.includes('signal shutter')||st.prompt.includes('watch'))
  console.log('Rowan Inland Light prompt:',aPrompt.prompt)
  await a.keyboard.press('KeyE')
  const aWait=await waitFor(a,st=>!!st.player?.pair)
  assert.equal(aWait.player.pair.s,'inland-light')

  // 2. From Iris's eyes (no clan): passing prompt 'Keep watch with Rowan'.
  await b.bringToFront()
  await b.mouse.click(640,360);await wait(150)
  const towerAt=toWorld(light,0,-4)
  await b.evaluate(t=>{const q=kw.walker;if(q){q.yaw=Math.atan2(t.x-q.x,q.z-t.z);q.pitch=.34}},towerAt)
  const bPrompt=await waitFor(b,st=>st.prompt.includes('Keep watch with Rowan'))
  console.log('Iris Inland Light passing prompt:',bPrompt.prompt)
  await wait(300)
  await b.screenshot({path:outDir+'/04-light-prompt.jpg',type:'jpeg',quality:92})

  // 3. Iris presses E -> paired signal watch! Both earn +1 oil; beam + twin glints + steam puff appear!
  await b.keyboard.press('KeyE')
  const [aSig,bSig]=await Promise.all([
   waitFor(a,st=>st.player?.doing?.k==='signal'&&st.player?.doing?.track?.pair!=null),
   waitFor(b,st=>st.player?.doing?.k==='signal'&&st.player?.doing?.track?.pair!=null)
  ])
  console.log('Paired Inland Light watch active:',{a:aSig.player.doing.track,b:bSig.player.doing.track})
  assert.equal(aSig.player.goods.oil||0,aOil0+1,'Rowan earned +1 oil')
  assert.equal(bSig.player.goods.oil||0,bOil0+1,'Iris earned +1 oil')
  await wait(2400)
  await b.evaluate(t=>{const q=kw.walker;if(q){q.yaw=Math.atan2(t.x-q.x,q.z-t.z);q.pitch=.50}},towerAt)
  await wait(180)
  await b.screenshot({path:outDir+'/05-light-paired.jpg',type:'jpeg',quality:92})

  // 4. Disconnect Iris -> Rowan freed immediately! Then solo fallback with Martin Oakes.
  await ctxB.close()
  await a.bringToFront()
  await waitFor(a,st=>!st.player?.doing,8000)
  console.log('Rowan freed immediately on Iris disconnect!')

  await waitFor(a,st=>st.prompt.includes('signal shutter')||st.prompt.includes('watch'))
  await a.keyboard.press('KeyE')
  await wait(450)
  const stWait=await readState(a)
  if(stWait.player?.pair){
   console.log('Rowan Inland Light solo wait prompt:',stWait.prompt)
   assert.ok(stWait.prompt.includes('Martin Oakes'))
   await a.keyboard.press('KeyE')
  }
  const aSolo=await waitFor(a,st=>st.player?.doing?.k==='signal'&&st.player?.doing?.track?.solo==='martin')
  console.log('Solo Inland Light watch with Martin Oakes:',aSolo.player.doing.track)
  assert.equal(aSolo.player.goods.oil||0,aOil0+1,'solo fallback grants no extra oil')

  // Step slightly back within leave radius (10 m) so Martin at the spyglass + tower beam + glint are framed cleanly.
  const soloView=toWorld(light,.6,11.6)
  await a.evaluate(({eye,tgt})=>{
   const q=kw.walker
   if(q){q.x=eye.x;q.z=eye.z;q.yaw=Math.atan2(tgt.x-eye.x,eye.z-tgt.z);q.pitch=.34}
  },{eye:soloView,tgt:toWorld(light,1.4,-2)})
  await wait(1400)
  await a.screenshot({path:outDir+'/06-light-solo-martin.jpg',type:'jpeg',quality:92})

  // Stitch the 6-frame Hives + Inland Light contact sheet if all 6 frames exist.
  const sheetFrames=[
   {path:outDir+'/01-hives-prompt.jpg',label:'1. Tuned Hives: passing prompt from Iris\'s eyes'},
   {path:outDir+'/02-hives-paired.jpg',label:'2. Tuned Hives: paired eleven-hive chord + golden crown (+1 sugar)'},
   {path:outDir+'/03-hives-solo-emile.jpg',label:'3. Tuned Hives: touch-tap solo fallback with Emile Turcotte'},
   {path:outDir+'/04-light-prompt.jpg',label:'4. Inland Light: passing prompt from Iris\'s eyes'},
   {path:outDir+'/05-light-paired.jpg',label:'5. Inland Light: paired beam + twin glints + steam puff (+1 oil)'},
   {path:outDir+'/06-light-solo-martin.jpg',label:'6. Inland Light: solo watch fallback with Martin Oakes'}
  ]
  if(sheetFrames.every(f=>existsSync(f.path))){
   await stitchSheet(a.context().browser(),sheetFrames,outDir+'/contact.jpg',3,'Hand-in 3: The Tuned Hives & The Inland Light')
   console.log('Contact sheet stitched ->',outDir+'/contact.jpg')
  }

  assert.deepEqual(v.errors,[])
  console.log('OK Part 3: The Inland Light')
 }finally{
  await ctxB.close().catch(()=>{})
  await v.close()
 }
}
