// VITE_DIAG=1 node tests/vehiclePeers.mjs. Two independent cookies, one Chrome.
import {voyage,known,pulse,wait} from './harness.mjs'
import assert from 'node:assert/strict'
const width=1000,height=560
function delay(){
 const send=WebSocket.prototype.send
 WebSocket.prototype.send=function(data){
  if(typeof data!=='string'||!data.includes('"transport"'))return send.call(this,data)
  setTimeout(()=>{if(this.readyState===1)send.call(this,data)},200)
 }
}
const v=await voyage('vehicle-peers',({p,w,ashore,world})=>{
 w.time=700;ashore(-22445,-536);p.shipless=false;p.god=true
 const q=world.add('fern','Fern');q.travel={...p.travel,x:p.travel.x+3};q.shipless=false;q.god=true
},{width,height,quality:'low',init:delay,preload:'./tests/vehicleFixture.mjs'})
try{
 const a=v.page,b=await a.context().browser().newPage({viewport:{width,height}})
 b.on('pageerror',e=>{if(!/WebSocket closed/.test(e.message))v.errors.push(e.message)})
 await known(b,a.url(),'Fern')
 await b.addInitScript(pulse);await b.addInitScript(delay)
 await b.addInitScript(()=>{localStorage.kwName='Fern';localStorage.kwOptions=JSON.stringify({quality:'low',mute:true,flying:true})})
 await b.goto(a.url());await b.click('[data-do="continue"]')
 await b.waitForFunction(()=>window.kw?.mode==='play'&&kw.players.length===2,null,{timeout:60000})
 await wait(1200)
 const pages=[a,b]
 for(const page of pages)await page.evaluate(()=>{
  window.framesSeen=[]
  const draw=kw.transport.draw
  kw.transport.draw=(...args)=>{
   draw(...args)
   const o=kw.scenery.getObjectByName('vehicle-'+window.watch)
   if(!o)return
   const v=kw.w.province.vehicles[window.watch],leg=o.getObjectByName('fu1')
   let wheel,prop
   o.traverseVisible(m=>{if(m.name==='wheel_fl')wheel=m;if(m.name==='prop')prop=m.rotation.z;if(m.material?.name==='Propeller')prop=m.material.uniforms.spin.value})
   const p=o.getObjectByName('player')
   framesSeen.push([kw.clock,o.position.x,o.position.y,o.position.z,v.x,v.y,v.z,wheel?.rotation.x,leg?.rotation.x,p?.position.y,v.v,prop,kw.walker.ride])
  }
 })
 let id=8100
 if(process.env.PASSENGERS){
  for(const name of ['buggy','carriage','car','roadster']){
   id++
   const owner=await a.evaluate(()=>kw.p.id)
   v.fixture({pair:{name,driver:owner,id,stand:true}})
   await a.waitForFunction(id=>kw.walker?.ride===id,id)
   await b.waitForFunction(()=>!kw.walker?.ride&&/Ride along/.test(document.querySelector('#prompt')?.textContent),null,{timeout:5000})
   await b.keyboard.press('KeyE')
   await b.waitForFunction(()=>kw.walker?.passenger===1,null,{timeout:4000})
   await a.waitForFunction(()=>kw.players.some(p=>p.travel?.passenger===1))
   for(const page of pages)await page.waitForFunction(id=>{
    const vehicle=kw.scenery.getObjectByName('vehicle-'+id)
    return vehicle?.getObjectByName('player')&&vehicle.getObjectByName('passenger-'+kw.players.find(p=>p.travel?.passenger)?.id)
   },id,{timeout:4500})
   await a.keyboard.down('KeyW');await wait(1650);await a.keyboard.up('KeyW')
   await b.keyboard.press('KeyV')
   await b.evaluate(name=>kw.transport.turn(name==='buggy'||name==='carriage'?.95:-.83,-.09),name)
   await wait(420)
   await b.screenshot({path:v.out+'/'+name+'-inside.jpg'})
   await a.screenshot({path:v.out+'/'+name+'-driver.jpg'})
   await b.keyboard.press('KeyV')
   await b.evaluate(()=>kw.transport.turn(-2.4,.02))
   await wait(320)
   await b.screenshot({path:v.out+'/'+name+'-outside.jpg'})
   await a.keyboard.press('KeyE')
   await a.waitForFunction(()=>!kw.walker?.ride,null,{timeout:8000})
   await wait(500)
   assert.ok(await b.evaluate(()=>kw.walker?.passenger===1))
   await b.keyboard.press('KeyE')
   await b.waitForFunction(()=>!kw.walker?.ride,null,{timeout:4500})
   console.log(name,'rode, stayed after driver left, dismounted')
  }
 }else
 for(const name of (process.env.KINDS||'horse buggy carriage car roadster plane').split(' ')){
  for(const who of [0,1]){
   const driver=pages[who],viewer=pages[1-who]
   id++
   const owner=await driver.evaluate(()=>kw.p.id)
   v.fixture({pair:{name,driver:owner,id}})
   await driver.waitForFunction(id=>kw.walker?.ride===id,id,{timeout:4500})
   await viewer.waitForFunction(id=>!kw.walker?.ride&&!!kw.scenery.getObjectByName('vehicle-'+id),id,{timeout:4500})
   await viewer.evaluate(id=>{window.watch=id;framesSeen.length=0},id)
   await driver.keyboard.down('KeyW');await driver.keyboard.down('ShiftLeft')
   await wait(1650)
   await viewer.screenshot({path:v.out+'/'+name+who+'.jpg'})
   v.fixture({pair:{stall:true}})
   await wait(3400)
   await driver.keyboard.up('KeyW');await driver.keyboard.up('ShiftLeft')
   await wait(2600)
   await viewer.waitForFunction(()=>{
    const f=framesSeen.at(-1)
    return f&&Math.hypot(f[1]-f[4],f[2]-f[5],f[3]-f[6])<1+.18*Math.abs(f[10])
   },null,{timeout:8000})
   const frames=await viewer.evaluate(()=>framesSeen)
   const max=f=>Math.max(...frames.slice(1).map((a,i)=>f(a,frames[i])))
   const changes=i=>new Set(frames.map(a=>a[i])).size
   const speed=max((a,b)=>Math.hypot(a[1]-b[1],a[2]-b[2],a[3]-b[3])/Math.max(.001,a[0]-b[0]))
   const end=frames.at(-1)
   console.log(name,who,frames.length,'peak',speed.toFixed(1),'reported',max(a=>a[10]).toFixed(1),'error',Math.hypot(end[1]-end[4],end[3]-end[6]).toFixed(2),'seated',frames.filter(a=>a[9]!=null).length,'wheel leg prop',changes(7),changes(8),changes(11),v.errors)
   assert.ok(frames.length>20&&frames.slice(5).every(a=>a[9]!=null))
   assert.ok(speed<1.7*Math.max(name==='plane'?16:5,max(a=>Math.abs(a[10])))+2)
   if(name!=='horse'&&name!=='plane')assert.ok(changes(7)>5)
   if(!['plane','car','roadster'].includes(name))assert.ok(changes(8)>5)
   if(name==='plane')assert.ok(changes(11)>5)
  }
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
