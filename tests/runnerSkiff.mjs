import {byTier,rigs,kitKey} from '../shared/iceFleet.js'
const tier=Number(process.env.TIER||3),kind=byTier(tier),rig=rigs[kind],scale=rig.half/1.8
// The shared sheet, the real workshop menu, two clients and the same rig.
// OUT points at a directory outside the checkout.
import assert from 'node:assert/strict'
import {voyage,known,wait,pulse} from './harness.mjs'
import {yearStartFor} from '../shared/season.js'
import {iceHeight} from '../shared/ice.js'
import {checkIce} from '../server/ice.js'
import {windAt} from '../shared/navy.js'
import {fakePad,thumbs} from './gamepad.mjs'
process.env.VITE_DIAG='1'
const dark=!!process.env.DARK,quality=process.env.QUALITY||'high'
const latency=90
const game=await voyage('runner-skiff',({world,w,p,ashore})=>{
 w.time=dark?1840:680;w.yearStart=yearStartFor(w.time,1,7);w.fleet.enemies=[]
 checkIce(world)
 const q=world.add('iris','Iris')
 p.shipless=q.shipless=false
 p.goods.wood=3;p.goods.ammo=5
 p.workshop={[kitKey(tier)]:1,[rig.hut]:1}
 ashore(-21760,400,iceHeight,windAt(w.time+23).yaw-(tier>3?1.3:0));p.district=''
 q.travel={...p.travel,x:p.travel.x+Math.sin(p.travel.yaw)*(rig.half+1.3)+Math.cos(p.travel.yaw)*(rig.width+4),z:p.travel.z-Math.cos(p.travel.yaw)*(rig.half+1.3)+Math.sin(p.travel.yaw)*(rig.width+4)};q.district=''
 w.clans=[{id:++w.serial,name:'Two',lead:p.id,with:[p.id,q.id],asked:[]}]
},{width:1600,height:950,quality,init:fakePad,options:{controlHints:'always'},before:page=>page.addInitScript(ms=>{
 const post=WebSocket.prototype.send
 WebSocket.prototype.send=function(data){setTimeout(()=>{if(this.readyState===1)post.call(this,data)},ms)}
},latency)})
const {page:a,until,snap,key}=game,pad=thumbs(a,snap)
const current=()=>a.evaluate(()=>Object.values(kw.w.province.vehicles).find(v=>v.tier&&v.onIce))
const waitRig=async test=>{
 for(let n=0;n<60;n++){const v=await current();if(v&&test(v))return v;await wait(120)}
 throw Error('Skiff '+JSON.stringify(await current()))
}
async function order(op){
 await key('KeyO')
 const el=a.locator('[data-wk^="'+op+':"]').first()
 await el.waitFor({timeout:5000});await el.click();await wait(650)
}
async function angle(spot,x,y,z,height=1.7){
 await a.evaluate(([spot,x,y,z,height])=>{
  const v=Object.values(kw.w.province.vehicles).find(v=>v.tier&&v.onIce),center=spot==='hut'?v.hut:v
  window.savedPose??=kw.night.pose
  kw.night.pose=cam=>{
   const yaw=spot==='hut'?0:v.yaw
   cam.position.set(center.x+x*Math.cos(yaw)-z*Math.sin(yaw),y,center.z+x*Math.sin(yaw)+z*Math.cos(yaw))
   cam.lookAt(center.x,height,center.z);return false
  }
 },[spot,x,y,z,height])
 await wait(950)
}
const lock=async page=>{if(!await page.evaluate(()=>!!document.pointerLockElement))await page.mouse.click(700,380)}
try{
 await wait(1000)
 // Attribute new pipelines to the vehicle and its furniture, excluding
 // distant scenery that happens to stream in during the same frames.
 await a.evaluate(()=>{
  const gpu=KWR.backend,create=gpu.createRenderPipeline
  window.coldRig=[]
  gpu.createRenderPipeline=function(job,...args){
   const parents=[]
   for(let o=job.object;o;o=o.parent)parents.push(o.name)
   if(parents.some(s=>/^(vehicle-|Tow hut|Furniture|Tracks in snow)/.test(s)))window.coldRig.push(parents.join('/'))
   return create.call(this,job,...args)
  }
 })
 await order('launch')
 const v=await waitRig(o=>o.onIce)
 const beam=-Math.min(3.33,rig.width+1.06)
 await game.walk(v.x+beam*Math.cos(v.yaw),v.z+beam*Math.sin(v.yaw),{near:.33,t:12000})
 await order('hitch')
 await waitRig(o=>o.hut)
 await order('bolt')
 const h=(await waitRig(o=>o.hut?.bolted)).hut
 await key('F2')
 await angle('hut',rig.core?6:4.5,rig.core?3.1:1.6,rig.core?9:5.1,1.32);await snap(dark?'night':'canvas')
 await angle('hut',.15,1.54,1.46,.72);await snap(dark?'lamp':'inside')
 await angle('hull',4.18*scale,1.29*scale,-3.1*scale,rig.engine?1.2:1.8*scale);await snap(dark?'dusk':'near')
 await angle('hull',-3.42*scale,1.46*scale,-2.46*scale,rig.engine?1.15:1.47*scale);await snap('bow')
 await angle('hull',-5.85*scale,2.28*scale,3.6*scale,rig.engine?1.2:1.45*scale);await snap(dark?'camp-night':'camp')
 await angle('hull',48,1.8,36);await snap(dark?'night-60m':'60m')
 await a.evaluate(()=>{kw.night.pose=window.savedPose})
 await key('F2')
 if(!dark&&!process.env.STILL){
  await order('hitch')
  await waitRig(o=>!o.hut.bolted)
  const ctx=await a.context().browser().newContext({viewport:{width:1280,height:760}}),b=await ctx.newPage()
  const guestErrors=[]
  b.on('pageerror',e=>guestErrors.push(e.message))
  await b.addInitScript(pulse)
  await b.addInitScript(({quality,latency})=>{
   localStorage.kwOptions=JSON.stringify({quality,mute:true})
   const send=WebSocket.prototype.send
   WebSocket.prototype.send=function(data){setTimeout(()=>{if(this.readyState===1)send.call(this,data)},latency)}
  },{quality,latency})
  await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]')
  await b.waitForFunction(()=>window.kw?.mode==='play'&&document.getElementById('loading')?.hidden)
  // As in voyage(), leaving the title screen can close its preview socket.
  for(const e of guestErrors.splice(0))if(!/WebSocket closed without opened/.test(e))game.errors.push(e)
  await lock(a)
  await game.face(Math.atan2(v.x-(await game.state()).travel.x,(await game.state()).travel.z-v.z))
  await key('KeyE');await until(s=>s.travel?.ride,6000)
  if(rig.engine){
   await key('KeyB')
   await waitRig(o=>o.fuel>0)
   if(kind==='steam'){await key('KeyR');await waitRig(o=>o.powder)}
  }
  if(rig.mounts){await key('KeyG');await waitRig(o=>o.reload?.length)}
  await key('KeyV');await wait(600);await snap('seat')
  await a.evaluate(()=>kw.transport.turn(0,-.42));await wait(400);await snap('tiller')
  await key('KeyV')
  await lock(b)
  const guest=await b.evaluate(()=>kw.walker)
  const yaw=Math.atan2(v.x-guest.x,guest.z-v.z)
  await b.evaluate(yaw=>kw.walker.yaw=yaw,yaw)
  await b.keyboard.down('KeyW')
  await b.waitForFunction(v=>Math.hypot(kw.walker.x-v.x,kw.walker.z-v.z)<Math.max(2.6,v.width+1.1),{...v,width:rig.width},{timeout:7000})
  await b.keyboard.up('KeyW');await wait(300);await b.keyboard.press('KeyE')
  await b.waitForFunction(()=>kw.walker?.passenger===1,null,{timeout:5000})
  await a.bringToFront()
  if(rig.engine)await a.waitForFunction(id=>kw.w.province.vehicles[id].boilAt<=kw.w.time,v.id,{timeout:70000})
  await pad.press('A')
  await wait(220);await pad.down('RT')
  await waitRig(o=>o.v>3)
  await key('F2');await pad.stick('R',.91,.06);await wait(600);await pad.stick('R',0,0)
  await snap('chase')
  await a.evaluate(scale=>{
   const normal=kw.transport.camera
   kw.transport.camera=(cam,chart)=>{
    normal(cam,chart)
    const {x,z,yaw}=kw.transport.own,s=Math.sin(yaw),c=Math.cos(yaw)
    cam.position.set(x+(5.85*c+2.45*s)*scale,2.3*scale,z+(5.85*s-2.45*c)*scale)
    cam.lookAt(x-1.83*s,scale>2?1.32:1.32*scale,z+1.83*c)
   }
  },scale)
  await wait(500);await snap('tow')
  if(rig.engine){
   await a.evaluate(()=>{
    kw.transport.camera=cam=>{
     const {x,z,yaw}=kw.transport.own,c=Math.cos(yaw),s=Math.sin(yaw)
     cam.position.set(x-6.2*c-4*s,1.06,z-6.2*s+4*c)
     cam.lookAt(x,.99,z)
    }
   })
   await wait(500);await snap('drive')
  }
  await b.screenshot({path:game.out+'/passenger.jpg',quality:92})
  await pad.down('RT',0);await pad.down('LT')
  await waitRig(o=>Math.abs(o.v)<.9)
  await pad.down('LT',0)
  assert.ok(await a.evaluate(()=>kw.scenery.getObjectByName('Tracks in snow')?.count>2))
  assert.equal(await b.evaluate(()=>kw.walker.passenger),1)
  game.errors.push(...guestErrors)
  await ctx.close()
 }
 console.log({hatch:[h.x+.12,h.z-.53],errors:game.errors,quality,cold:await a.evaluate(()=>window.coldRig)})
 assert.deepEqual(game.errors,[])
}catch(e){await snap('failed').catch(()=>{});console.error((await game.state()).prompt,await current(),await a.evaluate(()=>kw.transport.own));throw e}
finally{await game.close()}
