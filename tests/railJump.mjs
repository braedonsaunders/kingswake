// Over the rail of a ship at anchor, on one's own feet: the look carries over.
import assert from 'node:assert/strict'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
const timeout=setTimeout(()=>process.emit('SIGALRM'),160000)
const v=await voyage('rail-jump',({p,world})=>{p.shipless=false;p.travel=null;Object.assign(p.ship,{active:true,x:19150,z:-3300,yaw:.4,speed:0,sail:0,anchor:true,wheel:-1});p.district='';world.w.time=900},{width:1280,height:720,nativeFrames:true})
const {page}=v
try{
 await page.waitForFunction(()=>window.kw?.mode==='nav',null,{timeout:40000}).catch(()=>{});console.log(await page.evaluate(()=>JSON.stringify({m:window.kw?.mode,d:window.kw?.p?.deckhand,w:window.kw?.p?.ship?.wheel,t:!!window.kw?.walker})));await wait(800);await page.evaluate(()=>window.kwSend('cabin',{op:'walk'}));await wait(2200);console.log(await page.evaluate(()=>JSON.stringify({d:window.kw.p.deckhand,w:window.kw.p.ship.wheel})))
 await page.evaluate(()=>{const g=window.kw,L=window.trace=[];let n=0;const f=()=>{const q=g.walker||g.p.deckhand||{};L.push([Math.round(performance.now()),g.mode,+(q.x||0).toFixed(2),+(q.y||0).toFixed(2),+(q.z||0).toFixed(2),+(q.yaw||0).toFixed(3),+(q.pitch||0).toFixed(3),g.p.ship.yaw.toFixed(3),g.walker?.fall?1:0,g.walker?.swim?1:0]);if(n++<700)requestAnimationFrame(f)};f()})
 // Jump sideways. Running forward here can stop against the wheel.
 const hull=await page.evaluateHandle(()=>kw.drawnHull(kw.p.ship.id))
 await page.keyboard.down('ShiftLeft');await page.keyboard.down('KeyA')
 for(let i=0;i<14;i++){await page.keyboard.press('Space');await wait(260);if(await page.evaluate(()=>!!window.kw.walker&&window.kw.mode==='play'))break}
 await wait(300);await page.keyboard.up('KeyA');await page.keyboard.up('ShiftLeft');await wait(2200)
 const t=await page.evaluate(()=>window.trace),i=t.findIndex(r=>r[1]==='play');console.log('left at',i,'of',t.length)
 for(const r of t.slice(Math.max(0,i-3),i+24))console.log(JSON.stringify(r));console.log('end',JSON.stringify(t.at(-1)))
 assert.ok(i>0,'went over the rail')
 assert.ok(await page.evaluate(root=>!!root&&root===kw.drawnHull(kw.p.ship.id),hull),'kept the ship already drawn at anchor')
 await page.screenshot({path:(v.out||'output/rail-jump')+'/end.png'})
 assert.deepEqual(v.errors||[],[])
}finally{clearTimeout(timeout);await v.close()}
