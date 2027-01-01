// Real browser proof for Livestock at home:
// 30 skinned animals in one yard < 1 ms/frame, walking round fences/troughs,
// coming to someone holding grain, and sleeping at night.
process.env.VITE_DIAG='1'
import assert from 'node:assert/strict'
import {copyFileSync,mkdirSync} from 'node:fs'
import {voyage,wait} from './harness.mjs'
import {found} from '../server/holds.js'
import {gate} from '../shared/pens.js'

function setupYard(time,tool){
 let penId
 return {
  get id(){return penId},
  setup({p,w,world,ashore}){
   const add=(kind,x,z)=>{
    const b={x,z,y:world.atlas.height(x,z),r:0,id:++w.serial,kind,done:true,paid:{},cost:{},count:1,total:1,owner:p.id}
    w.province.builds.push(b);return b
   }
   w.time=time;p.shipless=false;p.gold=100;p.goods.grain=5
   p.belt=['axe','pick','shovel','sword','hammer','grain','lantern',null]
   p.tool=tool
   const h=found(world,p,add('camp',-20388,3575))
   w.province.hearths[h.id].next=1e8
   const pen=add('sheepfold',-20388,3607)
   penId=pen.id
   // 30 animals in a single home yard.
   pen.herd={n:30,at:w.time,birth:w.time+7000,fed:w.time+2400}
   const q=gate(pen,6.6)
   ashore(q.x,q.z,world.atlas.height(q.x,q.z),-q.a)
   p.travel.pitch=-.22
  }
 }
}

mkdirSync('/tmp/ex/crew/ease',{recursive:true})

// Part 1: Daytime — 30-animal frame-time benchmark + holding grain calls herd to the fence.
const dayCfg=setupYard(720,'hands')
const vDay=await voyage('livestockHome',dayCfg.setup,{width:1280,height:720})
try{
 const {page,key,snap}=vDay,penId=dayCfg.id
 await page.waitForFunction(id=>window.kw?.stockyards?.live?.get(id)?.yard?.animals?.length===30,penId,{timeout:20000})
 await page.waitForFunction(id=>window.kw?.stockyards?.live?.get(id)?.yard?.animals?.[0]?.body?.mesh?.visible===true,penId,{timeout:15000})
 await wait(400)

 // Benchmark 30 skinned animals updating in real Chrome (< 1 ms/frame).
 const bench=await page.evaluate(id=>{
  const g=window.kw,entry=g.stockyards.live.get(id),y=entry.yard
  const eye={x:g.walker.x,y:g.walker.y+1.6,z:g.walker.z},d=Math.hypot(entry.b.x-eye.x,entry.b.z-eye.z)
  for(let i=0;i<120;i++)y.update(1/60,g.w.time+i/60,eye,d,entry.b.herd)
  const samples=[]
  for(let i=0;i<120;i++){
   const t0=performance.now()
   y.update(1/60,g.w.time+2+i/60,eye,d,entry.b.herd)
   samples.push(performance.now()-t0)
  }
  samples.sort((a,b)=>a-b)
  const mean=samples.reduce((a,b)=>a+b,0)/samples.length
  const p95=samples[Math.floor(samples.length*.95)]
  return {count:y.animals.length,mean,p95,max:samples[samples.length-1]}
 },penId)
 console.log('30-animal browser frame time:',bench)
 assert.equal(bench.count,30)
 assert.ok(bench.mean<1,`browser mean ${bench.mean.toFixed(3)} ms >= 1 ms`)
 assert.ok(bench.p95<1,`browser p95 ${bench.p95.toFixed(3)} ms >= 1 ms`)

 // Place animals across the back of the yard, then hold grain (slot 6) to call them to the fence.
 const beforeZ=await page.evaluate(id=>{
  const y=window.kw.stockyards.live.get(id).yard
  y.herd.animals.forEach((a,i)=>{
   a.x=-4.6+(i%10)*1.02;a.z=-3.6+Math.floor(i/10)*1.15;a.vx=a.vz=0
  })
  return y.herd.animals.reduce((s,a)=>s+a.z,0)/y.herd.animals.length
 },penId)

 await key('Digit6')
 await page.waitForFunction(()=>window.kw?.p?.tool==='grain',null,{timeout:5000})

 const afterFeed=await page.evaluate(id=>{
  const g=window.kw,entry=g.stockyards.live.get(id),y=entry.yard
  const eye={x:g.walker.x,y:g.walker.y+1.6,z:g.walker.z},d=Math.hypot(entry.b.x-eye.x,entry.b.z-eye.z)
  for(let i=0;i<360;i++)y.update(1/30,g.w.time+i/30,eye,d,entry.b.herd)
  const hs=y.herd.animals
  const meanZ=hs.reduce((s,a)=>s+a.z,0)/hs.length
  const gathered=hs.filter(a=>a.z>1&&a.up>.25).length
  const clipped=hs.filter(a=>Math.abs(a.x)>5.87-a.r+.05||Math.abs(a.z)>4.8-a.r+.05).length
  return {meanZ,gathered,clipped}
 },penId)
 console.log('after holding grain:',{beforeZ,afterFeed})
 assert.ok(afterFeed.meanZ>beforeZ+3,`herd moved to feed (${beforeZ.toFixed(2)} -> ${afterFeed.meanZ.toFixed(2)})`)
 assert.ok(afterFeed.gathered>=24,`most sheep gathered at front fence (${afterFeed.gathered}/30)`)
 assert.equal(afterFeed.clipped,0,'no animal clipped outside perimeter rails')
 await wait(300)
 await snap('day-feed')
 copyFileSync(`${vDay.out}/day-feed.jpg`,'/tmp/ex/crew/ease/livestock-day-feed.jpg')
 assert.deepEqual(vDay.errors,[])
}finally{await vDay.close()}

// Part 2: Nighttime — genuine night clock (t = 1900), all 30 animals bed down and sleep.
const nightCfg=setupYard(1900,'lantern')
const vNight=await voyage('livestockHome',nightCfg.setup,{width:1280,height:720})
try{
 const {page,snap}=vNight,penId=nightCfg.id
 await page.waitForFunction(id=>window.kw?.stockyards?.live?.get(id)?.yard?.animals?.length===30,penId,{timeout:20000})
 await page.waitForFunction(id=>window.kw?.stockyards?.live?.get(id)?.yard?.animals?.[0]?.body?.mesh?.visible===true,penId,{timeout:15000})
 await wait(300)

 const atNight=await page.evaluate(id=>{
  const g=window.kw,entry=g.stockyards.live.get(id),y=entry.yard
  const eye={x:g.walker.x,y:g.walker.y+1.6,z:g.walker.z},d=Math.hypot(entry.b.x-eye.x,entry.b.z-eye.z)
  for(let i=0;i<720;i++)y.update(1/30,g.w.time+i/30,eye,d,entry.b.herd)
  const hs=y.herd.animals
  const sleeping=hs.filter(a=>a.sleep>.9&&a.sit>.9&&a.speed<.05).length
  const meanSleep=hs.reduce((s,a)=>s+a.sleep,0)/hs.length
  return {sleeping,meanSleep,count:hs.length}
 },penId)
 console.log('at night:',atNight)
 assert.equal(atNight.sleeping,30,`all 30 animals sleeping at night (${atNight.sleeping}/30)`)
 // Step slightly closer along the back/side fence so the sleeping flock under the shed is well lit by the lantern.
 await page.evaluate(id=>{
  const g=window.kw,b=g.stockyards.live.get(id).b
  g.walker.x=b.x+3.1;g.walker.z=b.z+0.8;g.walker.yaw=-Math.PI*.48;g.walker.pitch=-.30
 },penId)
 await wait(350)
 await snap('night-sleep')
 copyFileSync(`${vNight.out}/night-sleep.jpg`,'/tmp/ex/crew/ease/livestock-night-sleep.jpg')
 assert.deepEqual(vNight.errors,[])
 console.log('ok livestockHome')
}finally{await vNight.close()}
