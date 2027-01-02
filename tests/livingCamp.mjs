// A single trip for two through a working hearth, including a private
// Save a copy. Accelerate the long gaps between shifts, never an action.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {voyage,known,wait,pulse} from './harness.mjs'
import {evening,advanceCamp} from './livingCamp.js'
process.env.VITE_DIAG='1'
let h
const game=await voyage('livingCamp',({world,w,p})=>{
 const s=evening(world,p,world.add('iris','Iris'))
 h={x:s.h.x,z:s.h.z,y:s.b.y,id:s.h.id}
 advanceCamp(world,14)
 w.time=1620
 advanceCamp(world,80)
},{width:1280,height:760,quality:'balanced',preload:'./tests/fightFixture.mjs'})
const {page:a,snap,ask,key,until}=game
const url=new URL('/',a.url()).href
const lock=async page=>{
 await page.bringToFront()
 if(!await page.evaluate(()=>!!document.pointerLockElement))await page.mouse.click(410,310)
}
async function ready(page){
 await page.waitForFunction(()=>window.kw?.walker&&kw.hearths&&document.getElementById('loading')?.hidden,null,{timeout:70000})
 if(await page.evaluate(()=>/While you were away/.test(document.querySelector('#dialog')?.textContent||'')))await page.keyboard.press('Escape')
 await page.waitForFunction(()=>kw.mode==='play'&&kw.players.length===2)
}
async function see(shot){
 await key('F2')
 await a.evaluate(h=>{
  window.normal=kw.night.pose
  kw.night.pose=cam=>{
   cam.position.set(h.x+4.18,h.y+3.62,h.z+8)
   cam.lookAt(h.x-.56,h.y+.55,h.z+1.68)
   return false
  }
 },h)
 await wait(1200);await snap(shot)
 await a.evaluate(()=>{kw.night.pose=window.normal});await key('F2')
}
async function check(page,night){
 const s=await page.evaluate(id=>{
  const p=kw.players.find(p=>p.companion),d=kw.hearths[id]
  const dog=kw.scenery.getObjectByName('Dog · Bracken')
  let eyes=[]
  dog?.traverse(o=>{if(o.material?.name==='Dog · eye'&&o.visible)eyes.push(o.scale.y)})
  const coop=kw.stockyards.live.get(id)?.yard
  return {eyes,hen:coop?.herd.animals.map(h=>h.mode),folk:d.folk.length,napping:d.folk.filter(q=>q.a==='sleep').length,
   sheep:p.flock.heads.map(o=>o.id),mount:kw.w.province.vehicles[p.mount].name,dog:p.companion.id,
   phase:kw.day,scale:kw.renderScale,call:d.call?.st,grain:kw.players.find(o=>!o.companion).goods.grain,egg:kw.w.province.builds.find(b=>b.roost).roost.eggs}
 },h.id)
 console.log(JSON.stringify(s))
 assert.equal(s.mount,'Sorrel');assert.equal(s.folk,6);assert.equal(s.sheep.length,3)
 if(night){
  assert.ok(s.napping>0)
  assert.deepEqual(s.hen,['sleep','sleep'])
  assert.equal(s.eyes.length,2)
  assert.ok(s.eyes.every(v=>v<.003))
 }
 return [s.mount,s.dog,...s.sheep,s.grain,s.egg]
}
async function enter(page,link){
 await page.goto(link)
 await page.waitForFunction(()=>window.kw?.walker&&document.getElementById('loading')?.hidden,null,{timeout:70000})
}
async function listen(){
 await a.evaluate(()=>{
  window.animalsHeard=[]
  for(const method of ['emit','near']){
   const fn=kw.sound[method]
   kw.sound[method]=function(k,...rest){
    if(['cluck','cockcrow','baa','dog-bark','dog-whine'].includes(k))animalsHeard.push(k)
    return fn.call(this,k,...rest)
   }
  }
 })
}
try{
 const ctx=await a.context().browser().newContext({viewport:{width:960,height:570}}),b=await ctx.newPage()
 b.on('pageerror',e=>{if(!/WebSocket closed/.test(e.message))game.errors.push(e.message)})
 await b.addInitScript(pulse)
 await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})
 await known(b,url,'Iris');await b.goto(url);await b.click('[data-do="continue"]')
 await ready(b);await ready(a);await lock(a)
 await listen()
 await wait(1700);await check(a,true)
 await see('night')
 for(const [yaw,what] of [[-1.02,/Bracken/],[1.16,/Sorrel/],[0,/Camp hens/]]){
  await game.face(yaw,-.34)
  await until(s=>what.test(s.prompt),6000)
  console.log('E', (await game.state()).prompt)
 }
 assert.deepEqual(await a.evaluate(()=>animalsHeard),[])
 await ask('({w})=>w.time=2650')
 await a.waitForFunction(()=>kw.w.time>2650&&kw.day>.4)
 await lock(b)
 await b.waitForFunction(()=>document.getElementById('prompt').textContent.includes('Camp hens'))
 await b.keyboard.press('KeyE',{delay:90})
 await b.locator('#scatter').click({timeout:5000})
 await a.waitForFunction(()=>kw.w.province.builds.find(o=>o.roost).roost.fed>kw.w.time)
 await lock(a);await key('KeyE')
 await a.locator('#eggs').click({timeout:5000})
 await b.waitForFunction(()=>kw.w.province.builds.find(o=>o.roost).roost.eggs===0)
 await wait(1600);await see('morning')
 const before=await check(a,false)
 const dir=await ask('()=>process.env.KINGSWAKE_DATA')
 const request=await a.request.post(url+'games',{data:{op:'copy',id:'main',name:'A watch at the fire'}})
 const result=await request.json();assert.ok(result.id,result.error)
 const saved=JSON.parse(readFileSync(dir+'/games/index.json')).games.find(o=>o.id===result.id)
 const link=url+'?game='+saved.invite
 await Promise.all([enter(a,link),enter(b,link)])
 await ready(a);await ready(b);await lock(a)
 await wait(1600)
 assert.deepEqual(await check(b,false),before)
 await listen()
 console.log('Both back on the copy')
 const set=code=>ask('({w})=>{const v=w.province,h=v.holds[0],d=v.hearths[h.id];'+code+'}')
 await set('d.raidAt=w.time+1;d.callAt=d.next=1e8')
 await a.waitForFunction(()=>kw.w.province.holds[0].warning,null,{timeout:15000})
 await set('w.time=d.raidAt-.5')
 await a.waitForFunction(id=>kw.hearths[id]?.call?.st==='sail',h.id,{timeout:19000})
 await set('w.time=d.boat.in-.5')
 await b.waitForFunction(id=>kw.hearths[id]?.call?.st==='line',h.id,{timeout:12000})
 console.log('Raid ashore')
 await a.waitForFunction(id=>kw.hearths[id]?.call?.st==='talk',h.id,{timeout:46000})
 await set('w.time+=49')
 await b.waitForFunction(id=>kw.hearths[id]?.call?.st==='war',h.id,{timeout:12000})
 await a.waitForFunction(()=>kw.p.companion.bark>kw.w.time-15,null,{timeout:28000})
 await a.waitForFunction(()=>animalsHeard.includes('dog-bark'),null,{timeout:18000})
 console.log('Raiding party and dog',await a.evaluate(()=>[kw.w.province.enemies.filter(e=>e.group?.startsWith('raid:')).length,kw.p.companion.bark]))
 await wait(450)
 const enemies=await a.evaluate(()=>kw.w.province.enemies.filter(e=>e.group?.startsWith('raid:')).map(e=>[e.x,e.z]))
 assert.ok(enemies.length)
 const [x,z]=enemies[0]
 await key('F2')
 await a.evaluate(([x,z,h])=>{
  kw.night.pose=cam=>{
   const dx=x-h.x,dz=z-h.z,l=Math.hypot(dx,dz)||1
   cam.position.set(x+dx/l*5-dz/l*6,h.y+5.4,z+dz/l*5+dx/l*6)
   cam.lookAt(x-dx/l*3,h.y+.68,z-dz/l*3)
   return false
  }
 },[x,z,h])
 await wait(950);await snap('muster')
 await check(a,false)
 await ctx.close()
 assert.deepEqual(game.errors,[])
 console.log('Night, morning, two owners, one save, reload and a raid passed.')
}catch(e){
 console.error(e.message,game.errors)
 await a.screenshot({path:game.out+'/failed.jpg',timeout:6500}).catch(()=>{})
 console.error(await a.evaluate(()=>[kw.mode,kw.w?.time,document.getElementById('prompt')?.textContent,kw.hearths?.[kw.w.province.holds[0].id]?.call?.st]).catch(()=>null))
 throw e
}finally{await game.close()}
