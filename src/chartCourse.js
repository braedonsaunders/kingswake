import {range,plot,draught,hulls,channel,tau,maxWaypoints} from '../shared/navy.js'
import {plans} from '../shared/rules.js'

// An inland worksite belongs on the chart at its true position. The course
// itself runs to nearby open water with room to turn and drop anchor.
export function approach(chart,site,s){
 const possible=[]
 let reach=24000
 for(let i=0;i<72;i++){
  const a=i*tau/72,dx=Math.sin(a),dz=Math.cos(a)
  for(let d=8;d<reach;d+=d<650?7:Math.min(90,d*.012)){
   const x=site.x+d*dx,z=site.z+dz*d
   if(chart.fast&&chart.fast(x,z)>-2||chart.height(x,z)>-4.85||!chart.water(x,z))continue
   const q={x,z,d}
   possible.push(q)
   reach=Math.min(reach,d+420)
   break
  }
 }
 const score=q=>q.d+range(q,s)*.045
 possible.sort((a,b)=>score(a)-score(b))
 const tried=[]
 for(const q of possible){
  if(tried.some(p=>range(p,q)<85))continue
  const route=plot(chart,s,q)
  if(route.length&&route.length<=maxWaypoints){
   // The survey clearance can deliberately understate a shallow bay.
   // Walk down the final approach until 32 m short of the actual beach.
   const at=d=>({x:q.x+(site.x-q.x)*d/q.d,z:q.z+(site.z-q.z)*d/q.d})
   const need=draught(hulls[s.hull]||hulls.swift)
   let wet=0
   for(let i=2;i<Math.min(240,q.d+32);i+=2){
    const p=at(i)
    if(!chart.water(p.x,p.z)||chart.height(p.x,p.z)>-need)break
    wet=i
   }
   const berth=at(Math.max(0,wet-32))
   if(range(q,berth)>2&&route.length<maxWaypoints&&channel(chart,q,berth,need))route.push(berth)
   return {point:{...route.at(-1),site,name:site.roomName||plans[site.kind]?.name||'Outpost'},route}
  }
  tried.push(q)
  if(tried.length>=3)break
 }
 return null
}

export function routeTo(chart,start,end,landing){
 const path=plot(chart,start,end)
 if(landing&&!path.length)return approach(chart,end,start)?.route||[]
 return path
}

// The chart worker has all the same soundings, but a player may have
// filled or dug out a channel since. Check the accepted legs against
// the live bottom at the pilot's spacing, a little at a time.
export async function surveyCourse(chart,s,q,landing){
 const start={x:s.x,z:s.z,hull:s.hull},end={x:q.x,z:q.z}
 const path=await chart.paper.course(start,end,landing)
 if(!path)return routeTo(chart,start,end,landing)
 if(path.length>maxWaypoints)return []
 const need=draught(hulls[start.hull]||hulls.swift)
 let from=start,until=performance.now()+1
 for(const to of path){
  const n=Math.max(1,Math.ceil(range(from,to)/1.5))
  for(let i=0;i<=n;i++){
   if(!(chart.height(from.x+(to.x-from.x)*i/n,from.z+(to.z-from.z)*i/n)<=-need))return routeTo(chart,start,end,landing)
   if(!(i%128)&&performance.now()>until){
    await new Promise(requestAnimationFrame)
    until=performance.now()+1
   }
  }
  from=to
 }
 return path
}
