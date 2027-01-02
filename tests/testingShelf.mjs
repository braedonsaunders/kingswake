import assert from 'node:assert/strict'
import {fakePad,thumbs} from './gamepad.mjs'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
const width=Number(process.env.WIDTH)||1280
let v
const timeout=setTimeout(()=>process.emit('SIGALRM'),180000).unref()
try{
 v=await voyage('testing-'+width,({p,w,ashore})=>{
  ashore(-18390,2271);p.district='';p.god=true;p.shipless=false;p.tool='hands';w.time=700
  p.gear.musket=1;p.loaded={musket:0};p.belt=['musket','axe','pick','shovel','sword','hammer',null,'lantern']
 },{width,height:width*9/16,framed:width>1600,quality:'low',init:fakePad})
 const {frame:f,page,snap}=v,{press,down}=thumbs(f,snap)
 const until=fn=>f.waitForFunction(fn,null,{timeout:7500})
 const wagons=()=>f.evaluate(()=>Object.values(kw.w.province.vehicles).filter(o=>o.kind==='wagon'&&o.owner===kw.p.id).length)
 await v.key('Tab')
 await f.click('[data-leaf=testing]',{timeout:7000})
 await until(()=>document.activeElement===document.querySelector('.ct-tools input'))
 await page.keyboard.type('wagon')
 await wait(400);await snap('wagon')
 await page.keyboard.press('Enter')
 await until(()=>Object.values(kw.w.province.vehicles).some(o=>o.kind==='wagon'&&o.owner===kw.p.id))
 assert.equal(await wagons(),1)
 await f.click('[data-ct=control2]')
 await until(()=>!Object.values(kw.w.province.vehicles).some(o=>o.owner===kw.p.id))
 await f.click('#ledger [data-exit]');await wait(400)
 await down('A',0);await wait(300)
 async function open(){
  await press('View');await until(()=>document.body.dataset.leaf==='gear')
  for(const leaf of ['quests','map','testing']){
   await press('LB')
   await f.waitForFunction(k=>document.body.dataset.leaf===k,leaf,{timeout:6000})
  }
  await wait(300)
 }
 await open()
 await until(()=>document.querySelector('.ct-grid [aria-pressed=true]')?.dataset.item==='vehicle.wagon')
 assert.ok(await f.evaluate(()=>{
  const rect=s=>document.querySelector(s).getBoundingClientRect()
  return rect('.ct h2').top>=rect('#ledger').bottom&&rect('.ct-controls').bottom<=rect('.ct-help').top+1
 }))
 await snap('controller');await press('A');await wait(350);assert.equal(await wagons(),1)
 await press('View');await until(()=>kw.mode==='play')
 await until(()=>{
  const v=Object.values(kw.w.province.vehicles).find(o=>o.kind==='wagon'&&o.owner===kw.p.id)
  let ready=false
  if(v)kw.scene.getObjectByName('vehicle-'+v.id)?.traverseVisible(o=>{if(o.isMesh)ready=true})
  return ready
 })
 await wait(400);await snap('drive');await press('X')
 await until(()=>kw.walker?.ride);await wait(700)
 await open()
 await press('Left');await press('Down');await press('Down');await press('Right')
 await until(()=>document.querySelector('.ct-grid [aria-pressed=true]')?.dataset.item==='goods.ammo')
 await press('X');await press('A')
 await until(()=>kw.p.goods.ammo===10)
 await snap('ammo')
 await press('Y');await until(()=>document.querySelector('#pad-keys'))
 await press('RB');await until(()=>document.body.dataset.leaf==='map'&&!document.querySelector('#pad-keys'))
 await press('View');await until(()=>kw.mode==='play')
 await press('X');await until(()=>!kw.walker.ride);await wait(700)
 await press('RB');await until(()=>kw.p.tool==='musket')
 await down('LT');await until(()=>kw.drawWeight>.9)
 await press('X');await until(()=>kw.gun.left()===1)
 await press('RT');await until(()=>kw.gun.left()===0&&kw.p.goods.ammo<10)
 await down('LT',0)
 await wait(600);await open()
 const input=f.locator('.ct-tools input')
 await input.fill('midnight');await input.press('Enter')
 await until(()=>kw.p.testSky?.time==='night')
 await input.fill('Deux-Rives');await snap('travel')
 await input.press('Enter')
 await until(()=>kw.mode==='play'&&kw.walker&&Math.hypot(kw.walker.x+18390,kw.walker.z-2271)>1000)
 await wait(1200);await snap('night')
 assert.deepEqual(v.errors,[])
 console.log('Testing shelf passed',width)
}catch(e){
 if(v){
  console.log(await v.frame.evaluate(()=>[kw.mode,kw.p.god,document.body.dataset.leaf,document.activeElement?.outerHTML.slice(0,180),document.getElementById('prompt').innerText,document.getElementById('notices').innerText,kw.p.tool,kw.p.goods.ammo,kw.walker?.ride]).catch(()=>''),v.errors)
  await v.snap('failed')
 }
 throw e
}finally{clearTimeout(timeout);await v?.close()}
