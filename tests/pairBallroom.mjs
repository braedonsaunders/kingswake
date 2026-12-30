// Real two-player browser test for the handshake and The Ballroom (pine-ballroom).
// Captures pictures from the second player's eyes and verifies the solo fallback
// with Beatrice Cowl, walk-away release, touch tap, and atHand() priority.
//   ~/.scratch/kingswake-crew/browser node tests/pairBallroom.mjs
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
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
 const at=markAt(s,danceMark,w.time,w)
 const floorY=world.atlas.height(at.x,at.z)+.38
 // Player 1 stands on the maple floor facing south-east toward Player 2.
 p.first={s:9};p.district='';p.tool='hands';p.safe=1e9
 p.travel={x:at.x-1.2,y:floorY,z:at.z-.2,yaw:2.35,pitch:0,steps:0}
 // Player 2 (Iris) approaches the south-east corner of the maple floor facing Player 1.
 q.first={s:9};q.district='';q.tool='hands';q.safe=1e9
 const bx=at.x+2.4,bz=at.z+3.2
 const yawToHost=Math.atan2(p.travel.x-bx,bz-p.travel.z)
 q.travel={x:bx,y:floorY,z:bz,yaw:yawToHost,pitch:-.04,steps:0}
},{width:1280,height:720,quality:'balanced'})

const {page:a}=v
const ctx=await a.context().browser().newContext({viewport:{width:1280,height:720}})
const b=await ctx.newPage()
b.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push(e.stack))
await b.addInitScript(pulse)
await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})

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

try{
 // Connect second real player (Iris) over WebSocket to the same server.
 await known(b,a.url(),'Iris')
 await b.goto(a.url())
 await b.click('[data-do="continue"]')
 for(let i=0;i<300&&!await b.evaluate(()=>{try{return document.getElementById('loading')?.hidden&&kw.settled&&JSON.parse(window.render_game_to_text()).mode==='play'}catch{return false}});i++)await wait(200)
 await wait(1600)

 // Acquire pointer lock on Player 2 so desktop E prompts render cleanly.
 await b.bringToFront()
 await b.mouse.click(640,360)
 await wait(200)
 await b.evaluate(()=>{
  const q=kw.walker,host=kw.players.find(o=>o.id!==kw.p.id)
  if(q&&host?.travel){
   q.yaw=Math.atan2(host.travel.x-q.x,q.z-host.travel.z)
   q.pitch=-.02
  }
 })
 await wait(250)

 // 1. Player 1 starts the two-player handshake on the Ballroom floor.
 await a.bringToFront()
 await a.evaluate(()=>{
  const q=kw.walker
  if(q){q.yaw=Math.atan2(0-(q.x-3000),(q.z-11250)-0);q.pitch=-.15}
 })
 await wait(250)
 await a.keyboard.press('KeyE')
 const aWait=await waitFor(a,st=>!!st.player?.pair)
 console.log('Player 1 waiting:',aWait.player.pair,'prompt:',aWait.prompt)
 assert.equal(aWait.player.pair.s,'pine-ballroom')

 // 2. From Player 2's eyes: confirm passing prompt appears without a clan!
 await b.bringToFront()
 const bPrompt=await waitFor(b,st=>st.prompt.includes('Dance with'))
 console.log('Player 2 passing prompt:',bPrompt.prompt)
 await wait(250)
 await b.screenshot({path:outDir+'/01-second-player-prompt.jpg',type:'jpeg',quality:90})

 // 3. Verify atHand() priority in the live browser: looking at the upright piano
 //    while Player 1 is waiting keeps E on the piano, not stolen by the passing prompt.
 await b.evaluate(()=>{
  const q=kw.walker
  if(q){q.x=3000;q.z=11250-5.4;q.yaw=0;q.pitch=-.05}
 })
 const pianoPrompt=await waitFor(b,st=>st.prompt.includes('piano'))
 console.log('atHand() priority check at piano:',pianoPrompt.prompt)
 assert.ok(!pianoPrompt.prompt.includes('Dance with'),'passing prompt must not steal E from piano at hand')

 // Step back to the floor edge and join Player 1 via keyboard E.
 await b.evaluate(()=>{
  const q=kw.walker,host=kw.players.find(o=>o.id!==kw.p.id)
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

 // Let ease-in finish (0.85 s) and capture two angles from the second player's eyes!
 await wait(1600)
 await b.screenshot({path:outDir+'/02-second-player-waltz.jpg',type:'jpeg',quality:90})
 await wait(2400)
 await b.screenshot({path:outDir+'/03-second-player-waltz-turn.jpg',type:'jpeg',quality:90})

 // 4. Walking away (Player 1 holds W) frees BOTH players at once!
 await a.bringToFront()
 await a.keyboard.down('KeyW')
 await wait(650)
 await a.keyboard.up('KeyW')
 const [aFree,bFree]=await Promise.all([
  waitFor(a,st=>!st.player?.doing),
  waitFor(b,st=>!st.player?.doing)
 ])
 console.log('Walk-away freed both:',{aDoing:aFree.player.doing,bDoing:bFree.player.doing})

 // 5. Touch tap + Solo fallback with Beatrice Cowl from Player 2's eyes!
 //    Move Player 1 to the piano edge so Player 2 faces the open maple floor cleanly.
 await a.evaluate(()=>{if(kw.walker){kw.walker.x=3000-7.5;kw.walker.z=11250+6.5}})
 await wait(300)
 await b.bringToFront()
 await b.evaluate(()=>{
  const q=kw.walker
  if(q){q.x=3000+1.2;q.z=11250+1.2;q.yaw=Math.atan2(-1.2,1.2);q.pitch=-.15}
  kw.touch=true;document.body.classList.add('touch')
 })
 await waitFor(b,st=>st.prompt.includes('Take the eighth place'))
 // First tap starts wait (Player 1 is still in the clearing); second touch tap starts Beatrice solo fallback!
 await b.evaluate(()=>{
  document.getElementById('prompt').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch'}))
 })
 const bWaiting=await waitFor(b,st=>!!st.player?.pair&&st.prompt.includes('Beatrice Cowl'))
 console.log('Player 2 waiting prompt (touch):',bWaiting.prompt)
 await wait(450)
 await b.evaluate(()=>{
  document.getElementById('prompt').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch'}))
 })
 const bSolo=await waitFor(b,st=>st.player?.doing?.track?.solo==='beatrice')
 console.log('Solo fallback started via touch:',bSolo.player.doing.track)
 await wait(1800)
 await b.screenshot({path:outDir+'/04-solo-beatrice.jpg',type:'jpeg',quality:90})

 assert.deepEqual(v.errors,[])
 console.log('OK pairBallroom.mjs ->',outDir)
}finally{
 await ctx.close().catch(()=>{})
 await v.close()
}
