// OUT=/path/to/report node tests/eastProof.mjs in a browser slot.
import assert from 'node:assert/strict'
import {voyage} from './harness.mjs'
import {iceClock} from '../shared/ice.js'
import {plot} from '../shared/navy.js'
import {yearStartFor} from '../shared/season.js'
import {along} from './cityProof.mjs'
import {nearbyGround} from '../shared/lakeside.js'
import {writeFileSync} from 'node:fs'
const hour=Number(process.env.HOUR||550)
const sequence=[
 ['east',{x:33900,y:165,z:-8800,yaw:0,pitch:-.54}],
 ['approach',{...along(2120,7),yaw:-.012,pitch:0}],
 ['fronts',{...along(2120,43),yaw:-1.12,pitch:.14}],
 ['crossing',{...along(2120,80),yaw:.83,pitch:.09}]
]
if(process.env.YARDS==='1')sequence.push(
 ['shed',{x:33929.183074,z:-8894.403223,yaw:-2.354793,pitch:-.17}],
 ['greens',{x:33862.60805,z:-8879.21484,yaw:.577038,pitch:-.12}],
 ['linen',{x:33852.67726,z:-8917.98427,yaw:3.105637,pitch:-.12}],
 ['apples',{x:33832.61349,z:-9038.86523,yaw:-.033321,pitch:-.12}]
)
const start=Date.now(),time=()=>Math.round((Date.now()-start)/100)/10
const game=await voyage('east',({world,p,w,ashore})=>{
 w.time=hour
 w.yearStart=yearStartFor(hour,Number(process.env.MONTH||7),9)
 iceClock(world.atlas,w,plot)
 for(const [,q] of sequence.slice(1)){
  q.y=world.atlas.height(q.x,q.z)
  q.y=nearbyGround(world.atlas,q,q.x,q.z,w.province)
 }
 const a=sequence[1][1]
 ashore(a.x,a.z,a.y,a.yaw)
 p.district='';p.tool='hands';p.god=true
},{quality:'balanced',options:{resolution:'full'},width:1280,height:720,nativeFrames:true,source:true,preload:'./tests/fightFixture.mjs'})
const {key,page,wait,snap,errors,out}=game
const report=[]
try{
 // Hold the sun and weather steady as each batch of roofs streams in.
 await game.ask('({w,arg})=>{Object.defineProperty(w,"time",{get:()=>arg,set:()=>{},enumerable:true})}',hour)
 await page.evaluate(hour=>{kw.line.now=()=>hour},hour)
 console.log('ready',time())
 await page.addStyleTag({content:'body > :not(canvas):not(:has(canvas)), #soar,#hud,#god-mode {visibility:hidden!important}'})
 await key('F4');await game.until(s=>s.mode==='fly',4000)
 for(const [name,q] of sequence){
  await page.evaluate(q=>{
   Object.assign(kw.walker,q)
   const frames=window.measure=[]
   function record(t){
    if(frames!==window.measure)return
    frames.push(t)
    requestAnimationFrame(record)
   }
   requestAnimationFrame(record)
  },q)
  await wait(900)
  // A cold launch must not consume the time for streaming each view.
  const until=Date.now()+(name==='east'?36000:12000)
  while(Date.now()<until){
   const r=await page.evaluate(()=>kw.lots.stats())
   if(!r.pending&&!r.indexing&&r.built)break
   await wait(175)
  }
  await wait(300)
  const data=await page.evaluate(()=>{
   const {x,y,z,yaw,pitch}=kw.walker,{quality,resolution}=kw.options
   const frames=measure.slice(1).map((t,i)=>+(t-measure[i]).toFixed(2))
   return {x,y,z,yaw,pitch,t:kw.w.time,lots:kw.lots.stats(),quality,resolution,frames}
  })
  await snap(name)
  report.push({name,...data})
  console.log(name,time(),JSON.stringify({...data,frames:data.frames.length}))
  writeFileSync(out+'/shots.json',JSON.stringify({report,errors},null,1))
 }
 assert.deepEqual(errors,[])
 for(const {name,lots,quality,resolution,t} of report){
  assert.equal(t,hour)
  assert.equal(quality,'balanced')
  assert.equal(resolution,'full')
  assert.ok(!lots.indexing&&!lots.pending&&lots.built>0,name+' still loading')
 }
}finally{await game.close()}
