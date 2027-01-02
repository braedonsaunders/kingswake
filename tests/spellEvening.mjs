// Run once per card through the crew browser queue. Both clients join via
// the picker and invitation, with no saved characters or fixture powers.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {chromium} from 'playwright'
import {testLake,pulse,steady,known,wait} from './harness.mjs'
import {looked} from './skipOpening.mjs'

const card=process.argv[2]||'further'
assert.ok(['master','further'].includes(card)&&!process.env.URL)
const out=(process.env.OUT||'output/spell-evening')+'/'+card
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:steady})
const {url,close}=await testLake(browser)
const pages=[],errors=[]
const click=(p,id)=>p.click('[data-do="'+id+'"]:visible')
const snap=(p,name)=>p.screenshot({path:out+'/'+name+'.jpg',quality:91})
async function enter(){
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 pages.push(p)
 p.setDefaultTimeout(60000)
 p.on('pageerror',e=>{if(!/WebSocket closed/.test(e.message))errors.push(e.message)})
 await p.addInitScript(pulse)
 await p.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'high',chosenFor:'benchmark',mute:false,volume:80})})
 return p
}
async function ready(p){
 await p.waitForSelector('#game-mark')
 await p.waitForSelector('#loading',{state:'hidden'})
 await p.waitForFunction(()=>document.querySelector('#dialog.mirror .mr')||window.kw?.mode==='play')
 if(await p.locator('#dialog.mirror .mr').count())await looked(p)
 await p.waitForFunction(()=>window.kw?.mode==='play'&&kw.walker)
 await p.keyboard.press('Shift')
 console.log('Ashore',await p.evaluate(()=>[kw.p.name,kw.options.quality,kw.p.spell,kw.p.focus]))
 assert.equal(await p.evaluate(()=>kw.options.quality),'high')
 // Observe actual scheduled Web Audio sources, not just requested names.
 await p.evaluate(()=>{
  const sound=kw.sound,emit=sound.emit
  window.proof={heard:[],casts:new Set(),light:new Set()}
  sound.emit=function(k,opt){
   const play=emit.call(this,k,opt)
   if(opt?.r===20&&opt.at)Promise.resolve(play).then(s=>{
    proof.heard.push([k,!!s?.buffer,s?.context.state,Math.round(s?.buffer.duration*1000)])
   })
   return play
  }
  function frame(){
   const guest=kw.players.find(o=>o.id!==kw.p.id)
   if(guest?.cast){
    proof.casts.add(guest.cast.key)
    if(kw.handLight?.power>0)proof.light.add(guest.cast.key)
   }
   requestAnimationFrame(frame)
  }
  frame()
 })
}
async function wheel(p,key,picture,swap=false){
 await p.keyboard.down('KeyR')
 try{
  await p.waitForSelector('#quick-arms:not([hidden])',{timeout:9000})
  const found=await p.evaluate(key=>{
   const ring=document.getElementById('quick-arms')
   for(let i=0;i<20;i++){
    const items=[...ring.querySelectorAll('.qa-item')],j=items.findIndex(o=>o.dataset.item===key)
    if(j!==-1){
     const angle=j*2*Math.PI/items.length,x=120*Math.sin(angle),y=-120*Math.cos(angle)
     document.dispatchEvent(new PointerEvent('pointermove',{movementX:x,movementY:y,clientX:innerWidth/2+x,clientY:innerHeight/2+y}))
     return ring.querySelector('.selected')?.dataset.item
    }
    window.dispatchEvent(new WheelEvent('wheel',{deltaY:1}))
   }
  },key)
  assert.equal(found,key)
  if(swap)await p.keyboard.press('Tab')
  console.log(key,await p.locator('.qa-choice').innerText())
  if(picture)await snap(p,picture)
 }finally{await p.keyboard.up('KeyR')}
 await wait(360)
}
async function cast(p,friend,key,picture){
 await p.waitForFunction(k=>kw.p.spell===k&&!kw.p.cast&&!(kw.p.nextCast>kw.w.time),key,{timeout:5000})
 await p.keyboard.press('Slash')
 await friend.waitForFunction(k=>proof.casts.has(k),key,{timeout:6000})
 await wait(130)
 await snap(friend,picture)
 await p.waitForFunction(()=>!kw.p.cast)
 await wait(300)
}
try{
 const a=await enter()
 await known(a,url,'Rowan')
 await a.goto(url);await click(a,'games')
 await a.waitForSelector('.game-entry');await click(a,'game-new')
 await a.getByRole('button',{name:/^Spells /}).click()
 assert.equal(await a.locator('.game-grid .game-card').count(),2)
 await a.waitForFunction(()=>[...document.querySelectorAll('.game-grid .game-card img')].every(img=>img.complete&&img.naturalWidth>0))
 await snap(a,'cards')
 await click(a,'game-pick-'+card)
 await a.fill('#game-name','Two hands')
 await a.click('#new-game button')
 await ready(a)
 await a.keyboard.press('Escape');await click(a,'game-invite')
 const link=await a.inputValue('#game-link')
 await a.keyboard.press('Escape');await click(a,'resume')
 const b=await enter()
 await b.goto(link)
 await b.fill('#name','Iris');await b.fill('#pass','red canoe');await b.click('#start-btn')
 await ready(b)
 await a.waitForFunction(()=>kw.players.length>=2)
 await wait(1100)
 await snap(b,'friend')
 if(card==='further'){
  await wheel(a,'bite','binding')
  await wheel(a,'lining')
  await wheel(a,'tide')
  await b.waitForFunction(()=>kw.players.some(o=>o.stitches?.steel==='bite'&&o.stitches[o.worn.body]==='lining'&&o.ship.tideKnot))
  await snap(b,'bound')
  await wheel(a,'glint','prospect',true)
  assert.equal(await a.evaluate(()=>kw.p.focus),'staff')
  await cast(a,b,'glint','staff')
  await wheel(b,'trail','trail')
  await cast(b,a,'trail','lamps')
  await wheel(a,'rod','rod')
  await cast(a,b,'rod','catch')
 }else{
  await wheel(a,'mend','mend')
  await cast(a,b,'mend','palms')
  await wheel(b,'light','lamp',true)
  await cast(b,a,'light','wand')
  await wheel(a,'run','wire')
  await a.waitForFunction(()=>kw.p.spell==='run'&&!(kw.p.nextCast>kw.w.time))
  const before=await a.evaluate(()=>kw.p.will)
  await a.keyboard.press('Slash')
  await a.getByText('Set an Earth Pin nearby first.',{exact:false}).first().waitFor({timeout:7000})
  assert.ok(await a.evaluate(n=>!kw.p.cast&&kw.p.will>=n,before))
  await snap(a,'blocked')
 }
 await wait(500)
 for(const p of pages){
  const result=await p.evaluate(()=>({casts:[...proof.casts],lights:[...proof.light],heard:proof.heard,ctx:kw.sound.ctx?.state,mute:kw.options.mute}))
  console.log(JSON.stringify(result))
  assert.ok(result.lights.length&&result.casts.length)
  assert.ok(result.heard.some(([,source,state])=>source&&state==='running')&&!result.mute)
 }
 assert.deepEqual(errors,[])
}catch(e){
 console.error(errors)
 for(const [i,p] of pages.entries())await snap(p,'failed'+i).catch(()=>{})
 throw e
}finally{await close()}
