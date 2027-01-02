// Compare the same quarters at ten metres and a full working harbour.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {huntById} from '../shared/patrols.js'
import {encounter} from './prizeFixture.mjs'
import {bearing,vessel,hulls} from '../shared/navy.js'
import {starts,placePlayer} from '../server/starts.js'
import {district} from '../shared/streets.js'
import {quaysNear} from '../shared/traffic.js'
process.env.VITE_DIAG='1'
// MEASURE=1 uses native frames in headed Chrome. Run it in the exclusive slot.
const measure=process.env.MEASURE==='1'
const id='queen'
const {w,e,s,f}=encounter(id,{distance:105,time:800})
Object.assign(s,{sail:0,canvas:0,anchor:true,total:9000,yaw:bearing(s,e)})
const start={time:w.w.time,ship:s,enemies:f.enemies.filter(a=>a.hunt===id),hunts:f.hunts,seq:f.seq}
async function sample(page){
 const cdp=await page.context().newCDPSession(page)
 try{
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
  await wait(1200)
  const frames=await page.evaluate(async n=>{
   const times=[]
   for(let i=0;i<=n;i++)times.push(await new Promise(requestAnimationFrame))
   return times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
  },Number(process.env.SAMPLES||120))
  return [.5,.95,.99,1].map(q=>frames[Math.min(frames.length-1,Math.floor(frames.length*q))].toFixed(1))
 }finally{await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});await cdp.detach()}
}
async function harbour(){
 let ids,eye,dir
 const v=await voyage('survey',({world,w,p})=>{
  const card=starts.get('quays'),c=world.atlas
  w.time=card.time;placePlayer(world,p,0,card)
  const port=c.ports.find(o=>o.id==='elm'),d=district(c.source,port)
  ids=quaysNear(c,port.x,port.z,240).map(o=>o.id)
  eye=d.world(3,101);dir=d.world(0,27)
 },{width:1600,height:900,quality:'high',options:{chosenFor:'benchmark',god:true},headed:measure,nativeFrames:measure})
 try{
  const {page}=v
  assert.ok(ids.length>=5)
  await page.waitForFunction(ids=>ids.every(id=>kw.traffic?.live.get(id)?.rig?.root.visible),ids,{timeout:42000})
  await page.keyboard.press('F4');await wait(1000)
  await page.addStyleTag({content:'body > *:not(#game){visibility:hidden!important}'})
  await page.evaluate(o=>Object.assign(kw.walker,o),{...eye,y:20,yaw:bearing(eye,dir),pitch:-.231})
  await wait(4400);await v.snap('quay')
  console.log('Narrow Port',ids.length,measure&&await sample(page))
  assert.deepEqual(v.errors,[])
 }finally{await v.close()}
}
if(!process.env.HULLS)await harbour()
const v=await voyage('survey',({w,p})=>{
 w.time=start.time;p.travel=null;p.shipless=false;p.atYard=false
 if(p.first)p.first.s=3
 Object.assign(p.ship,start.ship)
 Object.assign(w.fleet,{enemies:start.enemies,hunts:start.hunts,seq:start.seq})
},{width:1600,height:900,quality:'high',options:{chosenFor:'benchmark'},headed:measure,nativeFrames:measure,source:true,preload:'./tests/fightFixture.mjs',before:async page=>{
 await page.route('**/src/navy.js*',async route=>{
  const reply=await route.fetch()
  await route.fulfill({response:reply,body:(await reply.text()).replace('if(active&&g.scope.aloft',`
   if(window.rigView){
    const [name,eye,target,angle]=window.rigView
    const m=Array.from(marks.values()).find(o=>o.q?.hull===name&&o.q.id===${e.id})
    if(m){
     const root=m.model.root
     camera.position.copy(root.localToWorld(new T.Vector3(...eye)))
     camera.lookAt(root.localToWorld(new T.Vector3(...target)))
     camera.fov=angle
     window.tourShip=root
    }
   }
   if(active&&g.scope.aloft`)})
 })
}})
try{
 await v.until(o=>o.mode==='nav')
 await v.ask(`({w,world,p,arg})=>{
  world.tick=()=>{}
  w.time=arg.time;w.fleet.enemies=arg.enemies;Object.assign(p.ship,arg.ship)
 }`,start)
 const {page}=v
 await page.addStyleTag({content:'body > *:not(#game){visibility:hidden!important}'})
 for(const name of process.env.HULLS?.split(',')||['frigate','schooner','liner','gunscow','queen']){
  const watch=name==='assize'?{hull:'frigate',time:1790}:{}
  const prize=name===id?e:huntById.has(name)?encounter(name,watch).e:null
  const hull=prize?.hull||name
  const {L,H,B}=hulls[hull],z=L/2,x=B/2
  const boat=vessel(e.id,e,hull)
  Object.assign(boat,{active:true,anchor:false,sail:2,canvas:.68,crew:10,company:1})
  boat.fit.paint=hulls[hull].people
  await v.ask('({w,arg})=>{w.fleet.enemies=[arg]}',prize?{...prize,id:e.id,x:e.x,z:e.z,yaw:e.yaw}:boat)
  for(const [key,...args] of [
   ['side',[x+9.6,H+2.15,z*.62+2.8],[x*.8,H+.54,z*.64],54],
   ['stern',[6,H+1,z+8],[0,H+.6,z],53],
   ['boat',[x+4,1.61,z*.88],[x*.78,H+.64,z*.88],68],
   ...process.env.DISTANT?[['far',[90,H+12,z+120],[0,H+.72,z],6]]:[]
  ]){
   await page.evaluate(o=>{window.tourShip=null;window.rigView=o},[hull,...args])
   await page.waitForFunction(()=>window.tourShip,null,{timeout:30000})
   await wait(key==='side'?3700:1200)
   if(key==='side')assert.equal(await page.evaluate(()=>kw.options.quality),'high')
   await v.snap(name+'-'+key)
   const cost=await page.evaluate(()=>{
    let faces=0,batches=0,skipped=0
    window.tourShip.traverseVisible(o=>{
     if(!o.isMesh||!o.material.visible)return
     const g=o.geometry
     if(g.drawRange.start>0&&!o.isGoods)skipped+=g.drawRange.start/3
     if(o._main?.counts){
      for(let i=0;i<o._main.count;i++)faces+=o._main.counts[i]/3
     }else faces+=Math.min(g.drawRange.count,(g.index?.count??g.attributes.position.count)-g.drawRange.start)/3*(o.isInstancedMesh?o.count:g.isInstancedBufferGeometry?g.instanceCount:1)
     batches++
    })
    return {faces,batches,skipped}
   })
   assert.ok(cost.faces>0&&Number.isFinite(cost.faces),hull)
   if(measure&&key==='side')cost.ms=await sample(page)
   console.log(name,key,cost)
  }
 }
 assert.deepEqual(await page.evaluate(()=>[...kw.safe.seen]),[])
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
