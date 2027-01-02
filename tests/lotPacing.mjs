// Use the real frame clock. One sample per lot update, even if a frame
// misses a display refresh. Walk the same street, fly at 60 m, then jump
// to a different ward while its skyline is resident.
import {voyage} from './harness.mjs'
import {yearStartFor} from '../shared/season.js'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'

const game=await voyage('lotPacing',({p,w,ashore})=>{
 w.time=680;w.yearStart=yearStartFor(w.time,7,9)
 p.atYard=false;p.shipless=true;p.safe=w.time+150
 ashore(33887.6,-9054.4);p.district='crown'
},{source:true,width:1280,height:720,quality:'balanced',nativeFrames:true,options:{chosenFor:'benchmark',resolution:'full'}})
const {page}=game
try{
 await page.addStyleTag({content:'body > *:not(#game){visibility:hidden!important}'})
 const result=await page.evaluate(async()=>{
  const lots=kw.lots,land=kw.shore
  const frames=[],init=lots.stats(),origin=[33887.6,-9054.4],destination=[33179,-8709]
  const controls={walk:48,flight:64,jump:96}
  let view='walk',i=0,x,z
  kw.night.pose=c=>{
   const fly=view==='flight'
   if(view==='jump')[x,z]=destination
   else{
    const d=fly?9+i*4.5:i*.19
    x=origin[0]-d*.014;z=origin[1]-d
   }
   c.position.set(x,land.height(x,z)+(fly?60:1.66),z)
   c.rotation.set(fly?-.42:-.09,-.014,0,'YXZ')
   return false
  }
  await new Promise(resolve=>{
   lots.watch=times=>{
    const s=lots.stats()
    frames.push({view,i,x,z,...times,pending:s.pending,total:s.light+s.shell+s.far,rooms:s.rooms})
    if(++i===controls[view]){
     i=0
     if(view==='jump'){lots.watch=null;resolve()}
     else view=view==='walk'?'flight':'jump'
    }
   }
  })
  return {init,frames,final:lots.stats()}
 })
 await game.snap('arrival')
 writeFileSync(game.out+'/stream.json',JSON.stringify(result))
 for(const view of ['walk','flight','jump']){
  const rows=result.frames.filter(f=>f.view===view)
  const peaks={}
  for(const k of ['ms','move','install','roomsMs','smoke','soil','survey','build','yards']){
   peaks[k]=+Math.max(...rows.map(f=>f[k])).toFixed(2)
  }
  const sorted=rows.map(r=>r.ms).sort((a,b)=>a-b)
  const p95=sorted[Math.ceil(rows.length*.95)-1]
  console.log(view,{...peaks,p95:+p95.toFixed(2),over4:rows.filter(f=>f.ms>4).length,
   pending:rows.at(-1).pending,visible:Math.min(...rows.map(r=>r.total))})
  assert.ok(rows.every(r=>r.total>10000))
 }
 assert.deepEqual(game.errors,[])
}finally{await game.close()}
