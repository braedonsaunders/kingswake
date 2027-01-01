import fs from 'node:fs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

// Run against the checkout being measured. The pre-restoration lake uses
// the exact same road samples even though its place registry lacks these IDs.
const dir=process.cwd(),tag=process.env.TAG||'new'
const survey=resolve(process.env.SURVEY_FILE||'output/roadside-routes.json')
const approach=Number(process.env.APPROACH||161),duration=Number(process.env.RIDE_MS||19900)
const fixture=fileURLToPath(new URL('./roadsideRideFixture.mjs',import.meta.url))
const {voyage}=await import(dir+'/tests/harness.mjs')
const {siteById,toWorld}=await import(dir+'/shared/sites.js')
const {buildingSpec}=await import(dir+'/shared/settle/kit.js')
const {toRoad,roadLines}=await import(dir+'/shared/roads.js')
const {sin,cos,hypot,atan2}=Math
let stops=[['verner-siding','creamery'],['granite-bench','inn'],['bouchard-homestead','house'],['wasi-shingle-mill','mill'],['casimir-saw-camp','cook-shanty'],['the-tuned-hives','honeyhouse'],['scollard-toll-smithy','mail-smithy'],['la-vase-divide','store'],['gander-station','netshed']]
const run=(process.env.SET||'0,1,2,3').split(',').map(Number)
if(tag==='base')stops=JSON.parse(fs.readFileSync(survey))
else stops=stops.map(([id,room])=>{
 const s=siteById.get(id);let b=s.settle.buildings.find(q=>q.id===room),sp=buildingSpec(b)
 if(tag==='old'&&id==='scollard-toll-smithy')b={...b,a:Math.PI}
 const local=(u,z,pitch=0)=>({...toWorld(s,u,z),yaw:-s.yaw,pitch,id})
 const front=(dx,d,pitch=0)=>({...local(b.x+cos(b.a)*dx+sin(b.a)*d,b.z-sin(b.a)*dx+cos(b.a)*d,pitch),yaw:-s.yaw-b.a+atan2(-dx,d)})
 const r=toRoad(s.x,s.z,s.r+90)
 let start=local(-38,s.r+6)
 start.yaw+=Math.PI/2
 if(r){const q=toRoad(r.x-r.tx*45,r.z-r.tz*45,30)||r;start={x:q.x,z:q.z,yaw:atan2(r.x-q.x,q.z-r.z),pitch:0}}
 if(process.env.PERF&&r){
  const l=roadLines[r.road],S=l.S,p=l[3],length=S.at(-1)
  const options=[]
  for(const dir of [1,-1]){
   const at=r.at-approach*dir
   if(at<0||at>length)continue
   const xy=d=>{
    const u=Math.max(0,Math.min(d,length))
    let i=0;while(i+2<S.length&&S[i+1]<u)i++
    const t=(u-S[i])/(S[i+1]-S[i]||1)
    return [p[i*2]*(1-t)+p[i*2+2]*t,p[i*2+1]*(1-t)+p[i*2+3]*t]
   }
   const [x,z]=xy(at),[u,v]=xy(at+dir*8)
   const delta=hypot(x-s.x,z-s.z)
   const score=delta>Math.min(approach-6,Math.max(s.r+80,155))?hypot(x-r.x,z-r.z):0
   options.push({x,z,yaw:atan2(u-x,z-v),pitch:0,score,delta})
  }
  start=options.sort((a,b)=>b.score-a.score)[0]??start
  if(process.env.SURVEY)console.log(id,start.score?.toFixed(1),start.delta?.toFixed(1))
 }
 const inside=front(id==='casimir-saw-camp'?-.65:id==='gander-station'?-.85:id==='scollard-toll-smithy'?1.65:.22,sp.d/2-.58,-.15)
 if(id==='la-vase-divide')inside.yaw+=.19
 if(id==='scollard-toll-smithy')inside.yaw-=.18
 const yard=front(id==='verner-siding'?-3:id==='granite-bench'?-2:sp.w*.3,sp.d/2+Math.min(10.5,sp.w*.74+4),.08)
 const supper={'verner-siding':'inn','wasi-shingle-mill':'bunkhouse','bouchard-homestead':'oldcab','la-vase-divide':'inn','gander-station':'bunkhouse'}[id]
 const evening=s.settle.buildings.find(q=>q.id===supper)
 let meal
 if(evening){b=evening;meal=front(.18,buildingSpec(b).d/2-.85,-.1)}
 return {id,center:[s.x,s.z],start,gate:id==="scollard-toll-smithy"?{...local(-5,-25,-.028),yaw:Math.PI-s.yaw}:local(1,Math.min(s.r*.72,38),-.028),yard,inside,meal}
})
if(tag==='new'&&process.env.PERF){
 fs.mkdirSync(resolve(survey,'..'),{recursive:true})
 fs.writeFileSync(survey,JSON.stringify(stops))
}
if(process.env.SURVEY)process.exit()
const perf=!!process.env.PERF,width=perf?1920:3840,height=width*9/16,begin=Date.now()
const v=await voyage('ride',({w,world,ashore})=>{
 const at=stops[run[0]].start
 w.time=590;ashore(at.x,at.z,world.atlas.height(at.x,at.z),at.yaw)
},{width,height,quality:'high',preload:fixture,nativeFrames:true})
const {page,wait}=v
const log=(...args)=>console.log(tag,Math.round((Date.now()-begin)/100)/10,...args)
const loc=()=>page.evaluate(()=>{let q=kw.walker||kw.p.travel;return [q?.x,q?.z,q?.y,q?.ride||0,q?.yaw,kw.w.time,kw.mode]})
async function set(pos,time,horse=false){
 v.fixture({stage:{...pos,time,horse}})
 await page.waitForFunction(([x,z,h])=>{const q=kw.walker;return q&&Math.hypot(q.x-x,q.z-z)<3&&!!q.ride===h},[pos.x,pos.z,horse],{timeout:30000})
 if(!horse)await page.evaluate(p=>{kw.walker.yaw=p.yaw;kw.walker.pitch=p.pitch},pos)
 await wait(horse?1500:1050)
}
async function image(n){
 await page.evaluate(()=>window.finishGPU?.())
 log(n,JSON.stringify(await loc()))
 await page.screenshot({path:v.out+'/'+n+'.jpg',type:'jpeg',quality:94,timeout:12000})
}
try{
 log('ready',JSON.stringify(await loc()))
 await page.keyboard.press('F2')
 for(const k of run){
  assert(Date.now()-begin<238000,'Select fewer stops with SET')
  const {id,start,gate,yard,inside}=stops[k]
  try{
   if(k!==8){
    await set(start,585,true)
    const prev=await loc()
    await page.evaluate(()=>{window.track=[];window.driveFrames=[];window.riding=true;let t;function draw(n){if(t)driveFrames.push(n-t);const q=kw.walker;window.track.push([q.x,q.z]);t=n;if(window.riding)requestAnimationFrame(draw)}requestAnimationFrame(draw)})
    await page.keyboard.down('KeyW')
    await page.keyboard.down('ShiftLeft')
    await wait(perf?duration:7200)
    await page.keyboard.up('ShiftLeft');await page.keyboard.up('KeyW')
    const now=await loc(),frames=await page.evaluate(()=>{window.riding=false;return window.driveFrames})
    assert(now[3]&&frames.length>0&&hypot(now[0]-prev[0],now[1]-prev[1])>10,'No mounted ride at '+id)
    log('ride',id,Math.round(hypot(now[0]-prev[0],now[1]-prev[1])),now[3],frames.length)
    fs.writeFileSync(v.out+'/'+id+'-timing.json',JSON.stringify({prev,now,frames,track:await page.evaluate(()=>window.track),center:stops[k].center}))
    if(!perf)await image(id+'-horse')
   }
   if(!perf)for(const [day,t] of [['day',k===4?340:k===6?240:750],['dusk',k===1?13458:1458]]){
    for(const [what,p] of Object.entries({gate,yard,inside,...(day==='dusk'&&stops[k].meal?{meal:stops[k].meal}:{})})){
     if(what==="meal"&&tag==="old")continue
     await set(p,t)
     if(what==='gate')await wait(1000)
     await image(id+'-'+day+'-'+what)
    }
   }
  }catch(e){log('fail',id,e.message.slice(0,215),JSON.stringify(await loc()));if(!perf)await image(id+'-fail');throw e}
 }
}finally{await v.close()}
