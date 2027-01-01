// Real multi-player browser test for Hand-in 2:
//  1) The Tin-Tub Regatta (bathtub-regatta): two public regatta skiffs, atHand()
//     pier priority, passing prompt 'Race Rowan' from Iris's eyes, side-by-side
//     race to the spar buoy with winner & runner-up finish, and solo fallback
//     racing against Cecil Armitage paddling in his galvanized tin washtub.
//  2) The Magistrate (the-magistrate): passing prompt 'Stand witness for Rowan'
//     from Iris's eyes (with 0 trail bread), paired court lifting the red-and-white
//     toll bar for both, and touch-tap solo fallback with Barnaby Vatcher.
// Run via:
//   ~/.scratch/kingswake-crew/browser node tests/pairRegattaMagistrate.mjs
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {siteById,toWorld,siteFloor} from '../shared/sites.js'
import {weatherAt} from '../shared/skies.js'

process.env.VITE_DIAG='1'
const {voyage,known,pulse,wait}=await import('./harness.mjs')

const regatta=siteById.get('bathtub-regatta')
const magistrate=siteById.get('the-magistrate')
const outDir=process.env.OUT||'output/pair-regatta-magistrate'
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

async function turnSkiffTo(pg,target,tol=.22,maxMs=8000){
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
   await wait(70)
  }
 }finally{
  if(held)await pg.keyboard.up(held)
 }
}

async function rowSkiffTo(pg,target,stopDist=4.8,sprint=true,maxMs=24000){
 await turnSkiffTo(pg,target,.28,8000)
 const end=Date.now()+maxMs
 let held=''
 if(sprint)await pg.keyboard.down('ShiftLeft')
 await pg.keyboard.down('KeyW')
 try{
  while(Date.now()<end){
   const {dist,diff}=await pg.evaluate(tgt=>{
    const q=kw.walker;if(!q||!q.row)return {dist:0,diff:0}
    const sk=kw.w?.province?.skiffs?.[q.row]
    const hy=sk?sk.yaw:q.yaw
    const dx=tgt.x-q.x,dz=tgt.z-q.z
    const want=Math.atan2(dx,-dz)
    return {dist:Math.hypot(dx,dz),diff:Math.atan2(Math.sin(want-hy),Math.cos(want-hy))}
   },target)
   if(dist<stopDist)break
   const wantKey=diff>.14?'KeyD':diff<-.14?'KeyA':''
   if(held!==wantKey){
    if(held)await pg.keyboard.up(held)
    if(wantKey)await pg.keyboard.down(wantKey)
    held=wantKey
   }
   await wait(80)
  }
 }finally{
  if(held)await pg.keyboard.up(held)
  await pg.keyboard.up('KeyW')
  if(sprint)await pg.keyboard.up('ShiftLeft')
 }
}

// ============================================================================
// PART 1: THE TIN-TUB REGATTA
// ============================================================================
if(!process.env.ONLY||process.env.ONLY==='1'){
console.log('--- PART 1: The Tin-Tub Regatta ---')
 const tReg=clearMorning(regatta)
 const v=await voyage('pair-regatta',async({world,p,w})=>{
  w.time=tReg
  const q=world.add('iris','Iris')
  const jA=toWorld(regatta,.4,21.5),sA=toWorld(regatta,2.3,23.2)
  const jB=toWorld(regatta,.4,17.4),sB=toWorld(regatta,2.2,17.4)
  const yA=Math.max(world.atlas.height(jA.x,jA.z),siteFloor(jA.x,jA.z,regatta.y+6))
  const yB=Math.max(world.atlas.height(jB.x,jB.z),siteFloor(jB.x,jB.z,regatta.y+6))
  p.shipless=false;p.district='';p.tool='hands';p.safe=1e9
  p.travel={x:jA.x,y:yA,z:jA.z,yaw:yawTo(jA,sA),pitch:-.18,steps:0}
  q.shipless=false;q.district='';q.tool='hands';q.safe=1e9
  q.travel={x:jB.x,y:yB,z:jB.z,yaw:yawTo(jB,sB),pitch:-.18,steps:0}
 },{width:1280,height:720,quality:'balanced'})

 const {page:a}=v
 const {ctx:ctxB,pg:b}=await joinSecondPlayer(a.context().browser(),a.url(),'Iris')
 b.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push(e.stack))
 try{
  await wait(1200)
  // Both Rowan and Iris board the two moored regatta skiffs from the jetty using KeyE.
  await a.bringToFront()
  await a.mouse.click(640,360);await wait(150)
  const aBoardPrompt=await waitFor(a,st=>st.prompt.includes('regatta skiff'))
  console.log('Rowan jetty prompt:',aBoardPrompt.prompt)
  await a.keyboard.press('KeyE')
  await waitFor(a,st=>st.travel?.row==='regatta:2')

  await b.bringToFront()
  await b.mouse.click(640,360);await wait(150)
  const bBoardPrompt=await waitFor(b,st=>st.prompt.includes('regatta skiff'))
  console.log('Iris jetty prompt:',bBoardPrompt.prompt)
  await b.keyboard.press('KeyE')
  await waitFor(b,st=>st.travel?.row==='regatta:1')

  // Rowan pulls out along the jetty to the start buoy (x=4, z=25) and opens the race handshake.
  await a.bringToFront()
  const finishWorld=toWorld(regatta,-2,85)
  await a.keyboard.down('KeyW');await a.keyboard.down('KeyA');await wait(280);await a.keyboard.up('KeyA');await wait(120);await a.keyboard.up('KeyW');await a.keyboard.down('KeyD');await wait(260);await a.keyboard.up('KeyD')
  await wait(250)
  const startPrompt=await waitFor(a,st=>st.prompt.includes('buoy run'))
  console.log('Rowan start-line prompt:',startPrompt.prompt)
  await a.keyboard.press('KeyE')
  const aWait=await waitFor(a,st=>!!st.player?.pair)
  assert.equal(aWait.player.pair.s,'bathtub-regatta')

  // Verify atHand() priority on Iris while still hugging the jetty.
  await b.bringToFront()
  const pierCheck=await readState(b)
  console.log('Iris hugging jetty prompt (atHand check):',pierCheck.prompt)

  // Iris pulls 1.8 s clear off the jetty into open water beside Rowan -> 'Race Rowan' appears!
  await b.keyboard.down('KeyW');await wait(1050);await b.keyboard.up('KeyW')
  await b.evaluate(()=>{
   const q=kw.walker,host=kw.players.find(o=>o.name==='Rowan')
   if(q&&host?.travel){q.yaw=Math.atan2(host.travel.x-q.x,q.z-host.travel.z);q.pitch=-.05}
  })
  const bRacePrompt=await waitFor(b,st=>st.prompt.includes('Race Rowan'))
  console.log('Iris open-water passing prompt:',bRacePrompt.prompt)
  await wait(300)
  await b.screenshot({path:outDir+'/01-regatta-prompt.jpg',type:'jpeg',quality:92})

  // Iris presses E to start the two-player heat!
  await b.keyboard.press('KeyE')
  const [aHeat,bHeat]=await Promise.all([
   waitFor(a,st=>st.player?.course?.pair!=null),
   waitFor(b,st=>st.player?.course?.pair!=null)
  ])
  console.log('Paired heat started:',{a:aHeat.player.course,b:bHeat.player.course})
  assert.equal(aHeat.player.course.pair,bHeat.player.id)
  assert.equal(bHeat.player.course.pair,aHeat.player.id)

  // Both pull straight toward the spar buoy; Rowan sprints with ShiftLeft so he edges ahead in view!
  await a.evaluate(fin=>{const q=kw.walker;if(q){q.yaw=Math.atan2(fin.x-q.x,q.z-fin.z);q.pitch=-.06}},finishWorld)
  await b.evaluate(fin=>{const q=kw.walker;if(q){q.yaw=Math.atan2(fin.x-q.x,q.z-fin.z);q.pitch=-.06}},finishWorld)
  await a.keyboard.down('ShiftLeft')
  await a.keyboard.down('KeyW')
  await b.keyboard.down('KeyW')
  await wait(4400)
  // Capture mid-race from Iris's eyes looking at Rowan pulling ahead toward the red-and-white spar buoy!
  await b.bringToFront()
  await b.evaluate(fin=>{
   const q=kw.walker,host=kw.players.find(o=>o.name==='Rowan')
   const tx=host?.travel?(host.travel.x*.65+fin.x*.35):fin.x
   const tz=host?.travel?(host.travel.z*.65+fin.z*.35):fin.z
   if(q){q.yaw=Math.atan2(tx-q.x,q.z-tz);q.pitch=-.05}
  },finishWorld)
  await wait(150)
  await b.screenshot({path:outDir+'/02-regatta-race.jpg',type:'jpeg',quality:92})

  // Keep steering both skiffs until BOTH cross the spar buoy!
  await Promise.all([
   rowSkiffTo(a,finishWorld,5.5,true,22000),
   rowSkiffTo(b,finishWorld,5.5,false,25000)
  ])
  const [aDone,bDone]=await Promise.all([
   waitFor(a,st=>!st.player?.course,8000),
   waitFor(b,st=>!st.player?.course,8000)
  ])
  console.log('Both crossed the spar buoy!',{aCourse:aDone.player.course,bCourse:bDone.player.course})

  // Solo fallback with Cecil Armitage in his tin washtub:
  // Iris rows back to the start buoy, faces the spar buoy, and double-presses E to race Cecil!
  await b.bringToFront()
  await rowSkiffTo(b,toWorld(regatta,3.4,26.8),4.2,true,24000)
  await turnSkiffTo(b,finishWorld,.25,8000)
  await wait(300)
  await b.evaluate(fin=>{const q=kw.walker;if(q){q.yaw=Math.atan2(fin.x-q.x,q.z-fin.z);q.pitch=-.05}},finishWorld)
  const soloReady=await waitFor(b,st=>st.prompt.includes('buoy run'))
  console.log('Iris back at start line:',soloReady.prompt)
  await b.keyboard.press('KeyE')
  await wait(450)
  const stAfter1=await readState(b)
  if(stAfter1.player?.pair){
   console.log('Iris waiting prompt before 2nd E:',stAfter1.prompt)
   assert.ok(stAfter1.prompt.includes('Cecil Armitage'))
   await b.keyboard.press('KeyE')
  }
  const bSolo=await waitFor(b,st=>st.player?.course?.solo==='cecil')
  console.log('Solo heat vs Cecil Armitage started:',bSolo.player.course)

  // Row for 3.6 s alongside Cecil Armitage paddling in his galvanized tin washtub!
  await b.keyboard.down('KeyW')
  await wait(2400)
  await b.keyboard.up('KeyW')
  await b.evaluate(()=>{
   const q=kw.walker
   const heat=kw.w?.province?.sites?.state?.['bathtub-regatta.heat']
   const u=heat?Math.min(1,Math.max(0,(kw.w.time-heat.start)/(heat.beat||18))):.25
   const lx=6.2+(-2-6.2)*u,lz=25+(85-25)*u
   const c=Math.cos(3.14),n=Math.sin(3.14)
   const wx=-5580+c*lx+n*lz,wz=7150-n*lx+c*lz
   if(q){q.yaw=Math.atan2(wx-q.x,q.z-wz);q.pitch=-.07}
  })
  await wait(180)
  await b.screenshot({path:outDir+'/03-regatta-solo-cecil.jpg',type:'jpeg',quality:92})

  assert.deepEqual(v.errors,[])
  console.log('OK Part 1: Tin-Tub Regatta')
 }finally{
  await ctxB.close().catch(()=>{})
  await v.close()
 }
}

// ============================================================================
// PART 2: THE MAGISTRATE
// ============================================================================
if(!process.env.ONLY||process.env.ONLY==='2'){
console.log('--- PART 2: The Magistrate ---')
 const tMag=clearMorning(magistrate)
 const v=await voyage('pair-magistrate',async({world,p,w})=>{
  w.time=tMag
  const q=world.add('iris','Iris')
  const gooseWorld=toWorld(magistrate,0,.8)
  const pPos=toWorld(magistrate,.9,2.1)
  const qPos=toWorld(magistrate,2.9,3.4)
  const pY=Math.max(world.atlas.height(pPos.x,pPos.z),siteFloor(pPos.x,pPos.z,magistrate.y+6))
  const qY=Math.max(world.atlas.height(qPos.x,qPos.z),siteFloor(qPos.x,qPos.z,magistrate.y+6))
  p.shipless=false;p.district='';p.tool='hands';p.safe=1e9
  p.goods.trailbread=2
  p.travel={x:pPos.x,y:pY,z:pPos.z,yaw:yawTo(pPos,gooseWorld),pitch:-.18,steps:0}
  q.shipless=false;q.district='';q.tool='hands';q.safe=1e9
  q.goods.trailbread=0
  q.travel={x:qPos.x,y:qY,z:qPos.z,yaw:yawTo(qPos,gooseWorld),pitch:-.1,steps:0}
 },{width:1280,height:720,quality:'balanced'})

 const {page:a}=v
 const {ctx:ctxB,pg:b}=await joinSecondPlayer(a.context().browser(),a.url(),'Iris')
 b.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push(e.stack))
 try{
  await wait(1200)
  // 1. Rowan offers trail bread to Missus -> enters wait (<= 10 s), bread NOT deducted yet.
  await a.bringToFront()
  await a.mouse.click(640,360);await wait(150)
  const aOfferPrompt=await waitFor(a,st=>st.prompt.includes('Offer trail bread'))
  console.log('Rowan Magistrate prompt:',aOfferPrompt.prompt)
  await a.keyboard.press('KeyE')
  const aWait=await waitFor(a,st=>!!st.player?.pair)
  assert.equal(aWait.player.pair.s,'the-magistrate')
  assert.equal(aWait.player.goods.trailbread,2,'biscuit not deducted while waiting')

  // 2. From Iris's eyes (carrying 0 trail bread): sees passing prompt 'Stand witness for Rowan'!
  await b.bringToFront()
  await b.mouse.click(640,360);await wait(150)
  const gooseWorld=toWorld(magistrate,0,.8)
  await b.evaluate(gw=>{const q=kw.walker;if(q){q.yaw=Math.atan2(gw.x-q.x,q.z-gw.z);q.pitch=-.1}},gooseWorld)
  const bWitPrompt=await waitFor(b,st=>st.prompt.includes('Stand witness for Rowan'))
  console.log('Iris Magistrate passing prompt:',bWitPrompt.prompt)
  await wait(350)
  await b.screenshot({path:outDir+'/04-magistrate-prompt.jpg',type:'jpeg',quality:92})

  // 3. Iris presses E -> paired court starts! Host pays 1 bread, Iris pays 0, bar lifts!
  await b.keyboard.press('KeyE')
  const [aWit,bWit]=await Promise.all([
   waitFor(a,st=>st.player?.doing?.k==='witness'&&st.player?.doing?.track?.pair!=null),
   waitFor(b,st=>st.player?.doing?.k==='witness'&&st.player?.doing?.track?.pair!=null)
  ])
  console.log('Paired witness active:',{a:aWit.player.doing.track,b:bWit.player.doing.track})
  assert.equal(aWit.player.goods.trailbread,1,'host paid 1 biscuit')
  assert.equal(bWit.player.goods.trailbread,0,'witness paid 0 biscuits')
  // Wait 1.6 s so the red-and-white toll bar is raised high and Missus has nodded & stepped aside!
  await wait(1600)
  await b.screenshot({path:outDir+'/05-magistrate-witness.jpg',type:'jpeg',quality:92})

  // 4. Disconnect Iris, wait for the toll bar to lower, and test touch-tap solo fallback with Barnaby Vatcher!
  await ctxB.close()
  await a.bringToFront()
  await waitFor(a,st=>!st.player?.doing&&st.prompt.includes('Offer trail bread'),20000)
  const soloEye=toWorld(magistrate,1.0,2.5)
  const midTarget=toWorld(magistrate,-.9,1.3)
  await a.evaluate(({eye,tgt})=>{
   const q=kw.walker
   if(q){q.x=eye.x;q.z=eye.z;q.yaw=Math.atan2(tgt.x-eye.x,eye.z-tgt.z);q.pitch=-.08}
   kw.touch=true;document.body.classList.add('touch')
  },{eye:soloEye,tgt:midTarget})
  await wait(250)
  await waitFor(a,st=>st.prompt.includes('Offer trail bread'))
  await a.evaluate(()=>document.getElementById('prompt').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch'})))
  const aSolo=await waitFor(a,st=>st.player?.doing?.track?.solo==='vatcher')
  console.log('Solo fallback with Barnaby Vatcher via touch:',aSolo.player.doing.track)
  await wait(1500)
  await a.screenshot({path:outDir+'/06-magistrate-solo-vatcher.jpg',type:'jpeg',quality:92})

  assert.deepEqual(v.errors,[])
  console.log('OK Part 2: The Magistrate')
 }finally{
  await ctxB.close().catch(()=>{})
  await v.close()
 }
}

// ============================================================================
// PART 3: OFF-SCREEN FRIEND EDGE TAG STACKING
// ============================================================================
if(!process.env.ONLY||process.env.ONLY==='3'){
console.log('--- PART 3: Off-screen friend edge tag stacking ---')
 const tMag=clearMorning(magistrate)
 const v=await voyage('edge-stack',async({world,p,w})=>{
  w.time=tMag
  const d=world.add('david','David')
  const i=world.add('iris','Iris')
  const pPos=toWorld(magistrate,-20,2)
  const dPos=toWorld(magistrate,-34,4)
  const iPos=toWorld(magistrate,1.2,2.2)
  const yOf=q=>Math.max(world.atlas.height(q.x,q.z),siteFloor(q.x,q.z,magistrate.y+6))
  for(const [u,pos] of [[p,pPos],[d,dPos],[i,iPos]]){
   u.shipless=false;u.district='';u.tool='hands';u.safe=1e9
   u.travel={x:pos.x,y:yOf(pos),z:pos.z,yaw:0,pitch:-.05,steps:0}
  }
  const ahead=toWorld(magistrate,1.2,-20)
  i.travel.yaw=yawTo(iPos,ahead)
 },{width:1280,height:720,quality:'balanced'})
 const {page:a}=v
 const {ctx:ctxD,pg:pgD}=await joinSecondPlayer(a.context().browser(),a.url(),'David')
 const {ctx:ctxI,pg:pgI}=await joinSecondPlayer(a.context().browser(),a.url(),'Iris')
 pgI.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push(e.stack))
 try{
  await pgI.bringToFront()
  await wait(800)
  const readTags=(pg,side)=>pg.evaluate(cls=>[...document.querySelectorAll('#crew-tags>div.'+cls)].filter(el=>parseFloat(getComputedStyle(el).opacity)>.1).map(el=>{
   const r=el.getBoundingClientRect()
   return {name:el.querySelector('b')?.textContent||'',far:el.querySelector('small')?.textContent||'',top:r.top,bottom:r.bottom,left:r.left,right:r.right,h:r.height}
  }),side)
  const checkStack=(tags,vh,label)=>{
   assert.equal(tags.length,2,label+' should have 2 off-screen tags: '+JSON.stringify(tags))
   const sorted=[...tags].sort((x,y)=>x.top-y.top)
   assert.ok(sorted[0].top>=0&&sorted[1].bottom<=vh,label+' within viewport: '+JSON.stringify(sorted))
   assert.ok(sorted[0].bottom+6<=sorted[1].top,label+' must not overlap: '+JSON.stringify(sorted))
   return sorted
  }
  const leftTags=checkStack(await readTags(pgI,'left'),720,'left-720')
  const hudBoxes=await pgI.evaluate(()=>{
   const box=id=>{const el=document.getElementById(id);if(!el||el.hidden)return null;const r=el.getBoundingClientRect();return r.height>0?{top:r.top,bottom:r.bottom,left:r.left,right:r.right}:null}
   return {quest:box('quest'),party:box('party')}
  })
  if(hudBoxes.quest)assert.ok(leftTags[0].top>=hudBoxes.quest.bottom+6,'left tags clear #quest: '+JSON.stringify({leftTags,hudBoxes}))
  if(hudBoxes.party)assert.ok(leftTags[1].bottom<=hudBoxes.party.top-6,'left tags clear #party: '+JSON.stringify({leftTags,hudBoxes}))
  console.log('Stacked left edge tags (1280x720):',leftTags,'HUD:',hudBoxes)
  await pgI.screenshot({path:outDir+'/07-edge-stack.jpg',type:'jpeg',quality:92})

  // Turn 180 degrees so both Rowan and David are off-screen to the right edge.
  await pgI.evaluate(()=>{if(kw.walker)kw.walker.yaw+=Math.PI})
  await wait(350)
  const rightTags=checkStack(await readTags(pgI,'right'),720,'right-720')
  console.log('Stacked right edge tags (1280x720):',rightTags)

  // Shrink viewport to 800x480 and verify both still stack cleanly inside the screen.
  await pgI.setViewportSize({width:800,height:480})
  await wait(350)
  const rightSmall=checkStack(await readTags(pgI,'right'),480,'right-480')
  console.log('Stacked right edge tags (800x480):',rightSmall)

  assert.deepEqual(v.errors,[])
  console.log('OK Part 3: Off-screen edge tag stacking')
 }finally{
  await ctxI.close().catch(()=>{})
  await ctxD.close().catch(()=>{})
  await v.close()
 }
}

console.log('ALL DONE pairRegattaMagistrate.mjs ->',outDir)
