// Real multi-player browser test for the handshake and The Ballroom (pine-ballroom).
// Connects four real WebSocket players (Rowan, Iris, Clara in Chrome + David on WS)
// to verify:
//  - passing prompt without a clan, atHand() piano priority, walk-away release
//  - closed waltz hold (0.75 m) with 8-frame film strips over one full turn
//    from BOTH a third player's eyes (Clara) and the partner's eyes (Iris)
//  - non-overlapping #party / #company left column for 4 players across window sizes
//  - title cards held back off the partner's face while dancing
//  - touch-tap solo fallback with Beatrice Cowl
// Run via:
//   ~/.scratch/kingswake-crew/browser node tests/pairBallroom.mjs
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import WebSocket from 'ws'
import {siteById,markAt} from '../shared/sites.js'
import {weatherAt} from '../shared/skies.js'

process.env.VITE_DIAG='1'
const {voyage,known,pulse,wait}=await import('./harness.mjs')

const s=siteById.get('pine-ballroom')
const danceMark=s.marks.find(m=>m.id==='do.dance')
const outDir=process.env.OUT||'output/pair-ballroom'
mkdirSync(outDir,{recursive:true})

function clearNight(){
 for(let t=1650;t<1650+2400*12;t+=2400){
  if(weatherAt(t,s.x,s.z).rain<.1)return t
 }
 return 1650
}

const nightTime=clearNight()
const v=await voyage('pair-ballroom',async({world,p,w})=>{
 w.time=nightTime
 const q=world.add('iris','Iris')
 const r=world.add('clara','Clara')
 const d=world.add('david','David')
 const at=markAt(s,danceMark,w.time,w)
 const floorY=world.atlas.height(at.x,at.z)+.38
 // Player 1 (Rowan) stands on the maple floor facing south-east toward Player 2.
 p.shipless=false;p.district='';p.tool='hands';p.safe=1e9
 p.travel={x:at.x-1.2,y:floorY,z:at.z-.2,yaw:2.35,pitch:0,steps:0}
 // Player 2 (Iris) approaches the south-east corner of the maple floor facing Player 1.
 q.shipless=false;q.district='';q.tool='hands';q.safe=1e9
 const bx=at.x+2.4,bz=at.z+3.2
 q.travel={x:bx,y:floorY,z:bz,yaw:Math.atan2(p.travel.x-bx,bz-p.travel.z),pitch:-.04,steps:0}
 // Player 3 (Clara) stands at the southern edge of the maple floor watching the couple.
 r.shipless=false;r.district='';r.tool='hands';r.safe=1e9
 r.travel={x:at.x+.4,y:floorY,z:at.z+5.1,yaw:0,pitch:-.06,steps:0}
 // Player 4 (David) stands by the piano edge so #party shows 3 mates (4 players total).
 d.shipless=false;d.district='';d.tool='hands';d.safe=1e9
 d.travel={x:at.x-7.5,y:floorY,z:at.z+5.5,yaw:0,pitch:0,steps:0}
},{width:1280,height:720,quality:'balanced'})

const {page:a}=v
const browser=a.context().browser()
const ctxB=await browser.newContext({viewport:{width:1280,height:720}})
const ctxC=await browser.newContext({viewport:{width:1280,height:720}})
const b=await ctxB.newPage()
const c=await ctxC.newPage()
for(const pg of [b,c]){
 pg.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push(e.stack))
 await pg.addInitScript(pulse)
 await pg.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})
}

async function joinWsOnly(url,name){
 const res=await fetch(new URL('/me/new',url),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,password:'red canoe'})})
 if(!res.ok)throw Error(name+' ws auth failed: '+await res.text())
 const cookie=(res.headers.getSetCookie?.()||[res.headers.get('set-cookie')]).filter(Boolean).map(s=>s.split(';')[0]).join('; ')
 const wsUrl=new URL('/lake',url);wsUrl.protocol=wsUrl.protocol==='https:'?'wss:':'ws:'
 const sock=new WebSocket(wsUrl,{headers:{cookie}})
 await new Promise((ok,bad)=>{sock.once('open',()=>{sock.send(JSON.stringify({type:'join',v:5}));ok()});sock.once('error',bad)})
 return sock
}

const readState=page=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))

async function waitFor(page,fn,ms=12000){
 const end=Date.now()+ms
 while(Date.now()<end){
  const st=await readState(page)
  if(fn(st))return st
  await wait(80)
 }
 throw new Error('Timed out waiting for condition: '+JSON.stringify(await readState(page)))
}

async function joinPlayer(pg,name){
 await known(pg,a.url(),name)
 await pg.goto(a.url())
 await pg.click('[data-do="continue"]')
 for(let i=0;i<300&&!await pg.evaluate(()=>{try{return document.getElementById('loading')?.hidden&&kw.settled&&JSON.parse(window.render_game_to_text()).mode==='play'}catch{return false}});i++)await wait(200)
}

async function checkLeftColumnNoOverlap(pg,label){
 const box=await pg.evaluate(()=>{
  const p=document.getElementById('party')?.getBoundingClientRect()
  const co=document.getElementById('company')?.getBoundingClientRect()
  const lf=document.getElementById('landfall')
  const aside=lf&&!lf.hidden&&lf.classList.contains('aside')&&lf.classList.contains('on')?lf.getBoundingClientRect():null
  const lines=document.querySelectorAll('#company .lines p:not(.old)').length
  const mates=document.querySelectorAll('#party > div').length
  return {
   mates,lines,
   party:p?{top:p.top,bottom:p.bottom,h:p.height}:null,
   company:co?{top:co.top,bottom:co.bottom,h:co.height}:null,
   aside:aside&&aside.height>0?{top:aside.top,bottom:aside.bottom,h:aside.height}:null
  }
 })
 console.log('HUD left column ['+label+']:',JSON.stringify(box))
 assert.ok(box.mates>=3,'expected >=3 mates in #party for 4-player test, got '+box.mates)
 if(box.party&&box.company&&box.party.h>0&&box.company.h>0){
  assert.ok(box.party.top>=0,'#party must stay inside viewport: '+JSON.stringify(box))
  assert.ok(box.company.top>=0,'#company must stay inside viewport: '+JSON.stringify(box))
  assert.ok(box.company.bottom<=box.party.top-4,'#company must sit cleanly above #party: '+JSON.stringify(box))
 }
 if(box.aside&&box.aside.h>0&&box.party&&box.party.h>0){
  assert.ok(box.party.bottom<=box.aside.top-2,'#party must sit cleanly above #landfall.aside: '+JSON.stringify(box))
 }
}

let wsDavid=null
try{
 const [,,dSock]=await Promise.all([joinPlayer(b,'Iris'),joinPlayer(c,'Clara'),joinWsOnly(a.url(),'David')])
 wsDavid=dSock
 await wait(1400)

 // Acquire pointer lock on Iris so desktop E prompts render cleanly.
 await b.bringToFront()
 await b.mouse.click(640,360)
 await wait(200)
 await b.evaluate(()=>{
  const q=kw.walker,host=kw.players.find(o=>o.name==='Rowan')
  if(q&&host?.travel){q.yaw=Math.atan2(host.travel.x-q.x,q.z-host.travel.z);q.pitch=-.02}
 })
 await wait(250)

 // 1. Player 1 (Rowan) waves and starts the two-player handshake on the Ballroom floor.
 await a.bringToFront()
 await a.evaluate(()=>{const q=kw.walker;if(q){q.yaw=Math.atan2(0-(q.x-3000),(q.z-11250)-0);q.pitch=-.15};window.kwSend?.('sign',{k:'wave'})})
 await wait(250)
 await a.keyboard.press('KeyE')
 const aWait=await waitFor(a,st=>!!st.player?.pair)
 assert.equal(aWait.player.pair.s,'pine-ballroom')

 // 2. From Player 2's eyes (Iris): confirm passing prompt + verify 4-player HUD layout at two sizes!
 await b.bringToFront()
 const bPrompt=await waitFor(b,st=>st.prompt.includes('Dance with'))
 console.log('Player 2 passing prompt:',bPrompt.prompt)
 await wait(250)
 await checkLeftColumnNoOverlap(b,'1280x720 with 4 players')
 await b.setViewportSize({width:960,height:580})
 await wait(220)
 await checkLeftColumnNoOverlap(b,'960x580 with 4 players')
 await b.setViewportSize({width:1280,height:720})
 await wait(220)
 await b.screenshot({path:outDir+'/01-second-player-prompt.jpg',type:'jpeg',quality:90})

 // 3. Verify atHand() priority in the live browser at the piano.
 await b.evaluate(()=>{const q=kw.walker;if(q){q.x=3000;q.z=11250-5.4;q.yaw=0;q.pitch=-.05}})
 const pianoPrompt=await waitFor(b,st=>st.prompt.includes('piano'))
 assert.ok(!pianoPrompt.prompt.includes('Dance with'),'passing prompt must not steal E from piano at hand')

 // Step back to floor edge and join Rowan via keyboard E.
 await b.evaluate(()=>{
  const q=kw.walker,host=kw.players.find(o=>o.name==='Rowan')
  if(q){
   q.x=3000+2.4;q.z=11250+3.2
   if(host?.travel)q.yaw=Math.atan2(host.travel.x-q.x,q.z-host.travel.z)
   q.pitch=-.02
  }
 })
 await waitFor(b,st=>st.prompt.includes('Dance with'))
 await b.keyboard.press('KeyE')
 const [aDance,bDance]=await Promise.all([
  waitFor(a,st=>st.player?.doing?.k==='dance'&&st.player?.doing?.track?.pair!=null),
  waitFor(b,st=>st.player?.doing?.k==='dance'&&st.player?.doing?.track?.pair!=null)
 ])
 console.log('Both dancing:',{a:aDance.player.doing.track,b:bDance.player.doing.track})
 assert.equal(aDance.player.doing.track.pair,bDance.player.id)
 assert.equal(bDance.player.doing.track.pair,aDance.player.id)

 // Let ease-in finish (0.85 s) and verify title cards are held back while dancing.
 await wait(1150)
 await b.evaluate(()=>kw.places?.say('The Northern Lights','Green, mostly, then a colour there is not really a word for.',{kind:'Seen from here',big:true,time:8}))
 await wait(150)
 const titleShownWhileDancing=await b.evaluate(()=>document.getElementById('landfall')?.classList.contains('on'))
 assert.equal(titleShownWhileDancing,false,'big title card must be held back while dancing')

 // 4. Capture 8 frames over one full turn (2*PI / 0.88 ≈ 7.14 s -> 8 frames spaced ~880 ms)
 //    from BOTH Clara (third player) and Iris (partner)!
 const aimClara=()=>c.evaluate(()=>{
  const q=kw.walker,rowan=kw.players.find(o=>o.name==='Rowan')
  if(!q||!rowan?.doing?.track)return
  const t=kw.w.time,tr=rowan.doing.track
  const orb=t*.34+((tr.slot||0)>>1)*Math.PI/2
  const mx=3000+1.95*Math.sin(orb),mz=11250+1.95*Math.cos(orb)
  // Stand 2.15 m from Rowan & Iris along a clean sightline (looking past them
  // toward the ballroom floor and the resident waltz couples behind them).
  const camA=orb-.22
  q.x=mx+2.15*Math.sin(camA);q.z=mz+2.15*Math.cos(camA)
  q.yaw=Math.atan2(mx-q.x,q.z-mz)
  q.pitch=-.11
 })

 for(let i=0;i<8;i++){
  const n=String(i+1).padStart(2,'0')
  await c.bringToFront()
  await aimClara()
  await wait(80)
  await c.screenshot({path:`${outDir}/third-${n}.jpg`,type:'jpeg',quality:90})
  await b.bringToFront()
  await wait(60)
  await b.screenshot({path:`${outDir}/partner-${n}.jpg`,type:'jpeg',quality:90})
  if(i===0){
   await checkLeftColumnNoOverlap(b,'while dancing')
   const stillHidden=await b.evaluate(()=>document.getElementById('landfall')?.classList.contains('on'))
   assert.equal(stillHidden,false,'title card stays off partner face during waltz')
  }
  if(i<7)await wait(740)
 }

 // 5. Walking away (Rowan holds W) frees BOTH players at once and queued title card can show after!
 await a.bringToFront()
 await a.keyboard.down('KeyW')
 await wait(650)
 await a.keyboard.up('KeyW')
 const [aFree,bFree]=await Promise.all([
  waitFor(a,st=>!st.player?.doing),
  waitFor(b,st=>!st.player?.doing)
 ])
 console.log('Walk-away freed both:',{aDoing:aFree.player.doing,bDoing:bFree.player.doing})

 // 6. Touch tap + Solo fallback with Beatrice Cowl from Iris's eyes!
 await a.evaluate(()=>{if(kw.walker){kw.walker.x=3000-7.5;kw.walker.z=11250+6.5}})
 await wait(300)
 await b.bringToFront()
 await b.evaluate(()=>{
  const q=kw.walker
  if(q){q.x=3000+1.2;q.z=11250+1.2;q.yaw=Math.atan2(-1.2,1.2);q.pitch=-.15}
  kw.touch=true;document.body.classList.add('touch')
 })
 await waitFor(b,st=>st.prompt.includes('Take the eighth place'))
 await b.evaluate(()=>document.getElementById('prompt').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch'})))
 const bWaiting=await waitFor(b,st=>!!st.player?.pair&&st.prompt.includes('Beatrice Cowl'))
 console.log('Player 2 waiting prompt (touch):',bWaiting.prompt)
 await wait(450)
 await b.evaluate(()=>document.getElementById('prompt').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch'})))
 const bSolo=await waitFor(b,st=>st.player?.doing?.track?.solo==='beatrice')
 console.log('Solo fallback started via touch:',bSolo.player.doing.track)
 await wait(1600)
 await b.screenshot({path:outDir+'/04-solo-beatrice.jpg',type:'jpeg',quality:90})

 assert.deepEqual(v.errors,[])
 console.log('OK pairBallroom.mjs ->',outDir)
}finally{
 wsDavid?.close()
 await ctxB.close().catch(()=>{})
 await ctxC.close().catch(()=>{})
 await v.close()
}
