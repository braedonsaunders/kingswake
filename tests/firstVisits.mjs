// BUILT=$PWD node tests/firstVisits.mjs after a VITE_DIAG=1 build.
// One fresh browser at normal CPU speed. Include the jump between regions,
// and retain the last part of the approach separately to expose stalls near
// the subject. A den gets a local track just before wildlife reads it so
// even a sleeping or seasonal creature can be seen on this trip.
import {writeFileSync} from 'node:fs'
import {voyage,wait} from './harness.mjs'
import {district} from '../shared/streets.js'
import {dens} from '../shared/greatBeasts.js'
import {narrowFleet} from './narrowFleet.js'

const towns=['west','oak','veil','thorn','lamp','white','crown','saint']
let stops
const v=await voyage('first-seen',ctx=>{
 const {world,p,ashore}=ctx
 narrowFleet(ctx)
 p.ship.active=false;p.awakened=true;p.gear.wand=4;p.belt[0]='wand';p.tool='hands'
 for(const s of p.ships)s.signal='Hold'
 ashore(-25000,-2500);p.district=''
 stops=towns.map(id=>{
  const d=district(world.atlas.source,world.atlas.ports.find(o=>o.id===id)),q=id==='crown'?d.world(-106,-128):d.world(0,-12)
  return {id,...q,y:Math.max(4,d.ground(q.x,q.z))+13,yaw:d.yaw}
 })
 stops.unshift({id:'fleet',x:p.ship.x-75,y:17,z:p.ship.z,yaw:Math.PI/2})
 for(const [id,d] of Object.entries(dens))if(d.gift||['marshdrake','warbear','barkback','barrowhound'].includes(id)){
  const x=d.x??8500,z=d.z??0,y=Math.max(0,world.atlas.height(x,z))
  if(d.work){stops.push({id,x,y:y+3,z,yaw:0,work:true});continue}
  stops.push({id,x,y:y+(id==='pineweaver'?3:5),z,yaw:0,e:{index:0,den:id,kind:d.kind||id,id:'den:'+id+'/0',group:'den:'+id,name:d.name,x,y,z,yaw:3.14,speed:1,scale:d.scale||1,hp:400,maxHp:400,beast:true}})
 }
},{width:1600,height:900,quality:'low',options:{chosenFor:'benchmark'},nativeFrames:true,headed:true})
try{
 const {page}=v
 if(await page.evaluate(()=>kw.options.quality)!=='low')throw Error('Expected Low')
 await wait(3500)
 await page.evaluate(()=>{
  let last=0,rec
  const safe=kw.safe
  kw.safe=(name,fn,fallback)=>{
   const now=performance.now()
   const e=window.spot?.e
   if(window.spot?.work&&name==='wildlife')kw.w.province.encounters[window.spot.id]={here:true,turn:0,hands:[]}
   if(e&&name==='wildlife')(kw.w.province.tracks??={})[e.id]=e
   try{return safe(name,fn,fallback)}finally{if(rec)rec.parts[name]=(rec.parts[name]||0)+performance.now()-now}
  }
  kw.safe.seen=safe.seen
  window.gaps=[]
  function step(){
   const now=performance.now(),s=window.spot
   if(rec&&s){rec.ms=+(now-last).toFixed(2);rec.top=Object.entries(rec.parts).sort((a,b)=>b[1]-a[1]).slice(0,5);delete rec.parts;gaps.push(rec)}
   last=now;rec=s?{parts:{},msIn:Math.round(now-s.at),seen:false}:null
   if(s&&s.id!=='wand'){
    const {x,y,z,yaw,e}=s,t=Math.min(1,(now-s.at)/3100)
    // An undisturbed weaver hides from anyone further than 14 m away.
    const d=s.id==='fleet'?94:e?(s.id==='pineweaver'?10:22):39
    const r=d+(1-t)**2*(s.id==='fleet'?640:e?680:1230)
    Object.assign(kw.soar.body,{x:x-Math.sin(yaw)*r,z:z+Math.cos(yaw)*r,y:y+(r-d)*.17,yaw,pitch:-.23})
    if(e){
     const body=kw.wild.live.get(e.id)?.body
     rec.seen=!!body?.group.visible&&(body.mesh?.visible??true)
     rec.live=!!body
    }else if(s.work)rec.seen=kw.population.live.has(s.id==='lasthaul'?'lasthaul.netter':'millwright.boatman')
    else rec.seen=s.id==='fleet'?kw.w.province.berths.filter(o=>o.escort===kw.p.id).length===4:!!kw.towns.person(s.id,0)
   }else if(s)rec.seen=kw.p.tool==='wand'
   requestAnimationFrame(step)
  }
  step()
 })
 const rows=[]
 for(const stop of [{id:'wand'},...stops]){
  if(stop.id==='fleet'){await v.key('F4');await page.waitForFunction(()=>kw.soar?.body)}
  await page.evaluate(stop=>{window.gaps=[];window.spot={...stop,at:performance.now()}},stop)
  if(stop.id==='wand')await v.key('Digit1')
  await wait(5300)
  if(stop.id!=='wand')await page.waitForFunction(()=>gaps.some(r=>r.seen),null,{timeout:4300}).catch(()=>{})
  const result=await page.evaluate(()=>{window.spot=null;return gaps.sort((a,b)=>b.ms-a.ms)})
  const near=result.filter(r=>r.msIn>=2000)
  const max=result[0],busy=Math.max(...result.map(r=>r.top[0]?.[1]||0)),seen=result.some(r=>r.seen)
  rows.push({id:stop.id,seen,near:near[0]?.ms,nearOver:near.filter(r=>r.ms>50).length,busy,live:result.some(r=>r.live),n:result.length,over:result.filter(r=>r.ms>50).length,max:max?.ms,top:max?.top,slow:result.slice(0,6)})
  console.log(stop.id,seen,Math.round(busy),result.length,rows.at(-1).over,max?.ms,JSON.stringify(max?.top?.slice(0,2)))
  writeFileSync(v.out+'/seen.json',JSON.stringify(rows))
  await page.screenshot({path:v.out+'/'+stop.id+'.jpg',quality:82})
 }
 if(v.errors.length)throw Error(v.errors.join())
 const missing=rows.filter(r=>!r.seen).map(r=>r.id)
 if(missing.length)throw Error('Did not see '+missing.join(', '))
 const slow=rows.filter(r=>r.over).map(r=>r.id)
 if(slow.length)throw Error('Frames over 50 ms at '+slow.join(', '))
}finally{await v.close()}
