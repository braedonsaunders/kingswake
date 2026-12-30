// Walks every roadside keeper and landmark resident through a full 2400 s lake
// day in 1 s steps and reports collisions, headroom clips, steep ground, water,
// overspeed, rollover jumps, or standing on one spot >40% of the awake day.
// Prints nothing and exits 0 when every round is clean.
import {loadAtlas} from '../server/atlas.js'
import {sites,toWorld,siteBlocked,siteOver} from '../shared/sites.js'
import {sitePeople} from '../shared/sitePeople.js'
import {DAY,hasRound,siteRound,siteFolkAt,siteObstacles,localBlocked,headroomAt,floorLocal} from '../shared/siteRounds.js'

const {hypot,abs,max}=Math
const women=new Set(['captain','goodwife','crone','deckhand','maid','abbess'])
const verbose=process.argv.includes('--verbose')
const t0=Date.now()
const atlas=loadAtlas()
const issues=[]
let checked=0,siteCount=0

for(const site of sites){
 if(site.settle||site.echo)continue
 const G=(x,z)=>{const w=toWorld(site,x,z);return atlas.height(w.x,w.z)-site.y}
 const seen=new Set()
 const extra=siteObstacles(site)
 let any=false
 for(const p of sitePeople(site.id,G)){
  if(p.fixed||p.ghost||p.boat!==undefined||!hasRound(site,p.id)||seen.has(p.id))continue
  seen.add(p.id);any=true;checked++
  const key=site.id+'.'+p.id
  const plan=siteRound(site,p.id)
  const scale=p.size||(women.has(p.as)?.95:1)
  const height=1.78*scale
  if(!plan||plan.spots.length<3||plan.spots.length>6){
   issues.push(`${key} spots=${plan?.spots.length??0}`)
   continue
  }
  const dwell=new Map(),visited=new Set()
  let awake=0,prev=null
  let hitSolid=null,hitExtra=null,hitOver=null,hitHead=null,hitSpeed=null,hitWater=null,hitSlope=null
  for(let t=0;t<DAY;t++){
   const at=siteFolkAt(site,p,{time:t},G)
   const w=toWorld(site,at.x,at.z),wy=site.y+at.y
   const onFloor=floorLocal(site,at.x,at.z,at.y)>-Infinity
   if(at.spot>=0)visited.add(at.spot)
   const isAwake=plan.nightOnly?(t>=1440&&t<2280):(t<1440||t>=2280)
   if(isAwake){
    awake++
    if(at.spot>=0)dwell.set(at.spot,(dwell.get(at.spot)||0)+1)
   }
   if(!hitSolid&&siteBlocked(w.x,wy,w.z))hitSolid=`t=${t} (${at.x.toFixed(2)},${at.z.toFixed(2)},y=${at.y.toFixed(2)})`
   if(!hitExtra&&localBlocked(site,at.x,at.z,at.y,.27,extra))hitExtra=`t=${t} (${at.x.toFixed(2)},${at.z.toFixed(2)},y=${at.y.toFixed(2)})`
   if(!hitOver&&siteOver(w.x,w.z,wy+.62,wy+height))hitOver=`t=${t} (${at.x.toFixed(2)},${at.z.toFixed(2)},y=${at.y.toFixed(2)})`
   const hr=headroomAt(site,at.x,at.z,at.y)
   if(!hitHead&&hr<height)hitHead=`t=${t} hr=${hr.toFixed(2)}<${height.toFixed(2)} (${at.x.toFixed(2)},${at.z.toFixed(2)})`
   if(!hitWater&&!onFloor&&wy<.05)hitWater=`t=${t} wy=${wy.toFixed(2)} (${at.x.toFixed(2)},${at.z.toFixed(2)})`
   if(!hitSpeed&&at.speed>2.0)hitSpeed=`t=${t} v=${at.speed.toFixed(2)}`
   if(prev){
    const ds=hypot(at.x-prev.x,at.z-prev.z),dy=abs(at.y-prev.y)
    if(!hitSpeed&&ds>2.0)hitSpeed=`t=${t} step=${ds.toFixed(2)}`
    if(!hitSlope&&ds>.15&&dy/ds>.9)hitSlope=`t=${t} slope=${(dy/ds).toFixed(2)} (${at.x.toFixed(2)},${at.z.toFixed(2)})`
    if(ds>.25){
     const mid=siteFolkAt(site,p,{time:t-.5},G)
     const mw=toWorld(site,mid.x,mid.z),mwy=site.y+mid.y
     if(!hitSolid&&siteBlocked(mw.x,mwy,mw.z))hitSolid=`t=${t-.5} (${mid.x.toFixed(2)},${mid.z.toFixed(2)},y=${mid.y.toFixed(2)})`
     if(!hitExtra&&localBlocked(site,mid.x,mid.z,mid.y,.27,extra))hitExtra=`t=${t-.5} (${mid.x.toFixed(2)},${mid.z.toFixed(2)},y=${mid.y.toFixed(2)})`
     const mhr=headroomAt(site,mid.x,mid.z,mid.y)
     if(!hitHead&&mhr<height)hitHead=`t=${t-.5} hr=${mhr.toFixed(2)}<${height.toFixed(2)} (${mid.x.toFixed(2)},${mid.z.toFixed(2)})`
    }
   }
   prev=at
  }
  const end=siteFolkAt(site,p,{time:DAY-.01},G),start=siteFolkAt(site,p,{time:0},G)
  const jump=hypot(end.x-start.x,end.z-start.z)+abs(end.y-start.y)
  if(jump>.05)issues.push(`${key} rollover jump=${jump.toFixed(3)}`)
  if(hitSolid)issues.push(`${key} solid ${hitSolid}`)
  if(hitExtra)issues.push(`${key} obstacle ${hitExtra}`)
  if(hitOver)issues.push(`${key} overhang ${hitOver}`)
  if(hitHead)issues.push(`${key} headroom ${hitHead}`)
  if(hitSpeed)issues.push(`${key} speed ${hitSpeed}`)
  if(hitWater)issues.push(`${key} water ${hitWater}`)
  if(hitSlope)issues.push(`${key} slope ${hitSlope}`)
  if(visited.size<3)issues.push(`${key} visited=${visited.size}`)
  let worst=0,worstSpot=-1
  for(const [idx,secs] of dwell)if(secs>worst){worst=secs;worstSpot=idx}
  const share=awake?worst/awake:0
  if(share>.4)issues.push(`${key} dwell spot=${worstSpot} ${(share*100).toFixed(1)}%`)
 }
 if(any)siteCount++
}

if(issues.length){
 for(const line of issues)console.log(line)
 process.exit(1)
}
if(verbose)console.log(`ok ${checked} folk across ${siteCount} sites in ${((Date.now()-t0)/1000).toFixed(2)}s`)
