// BUDGET=1 node tests/wild.mjs. Measure simulation and submission in the
// province. The latter includes the rest of the scene and driver waits.
import {writeFileSync} from 'node:fs'
export async function measure(page,out){
 const result=await page.evaluate(async control=>{
  const {district}=await import('/shared/streets.js'),d=district(chart,chart.ports.find(p=>p.id==='west'))
  let cost=0
  g.safe=(key,f)=>{
   if(key!=='wildlife')return f()
   if(control)return
   const start=performance.now()
   try{return f()}finally{cost+=performance.now()-start}
  }
  function report(list){
   list.sort((a,b)=>a-b)
   return {median:list[list.length>>1],p95:list[Math.floor(list.length*.95)],max:list.at(-1),overBudget:list.filter(v=>v>1000/60).length}
  }
  const scenes=[]
  for(const [name,x,z,x2,z2] of [['quay',0,4,-16,6],['meadow',15,-94,26,-126]]){
   const q=g.walker={...d.world(x,z),steps:0,lift:0,pitch:-.09}
   const aim=d.world(x2,z2),times=[],frames=[],kinds=new Set()
   q.yaw=Math.atan2(aim.x-q.x,q.z-aim.z);w.time=580;g.clock++
   for(let i=-540;i<240;i++){
    await new Promise(requestAnimationFrame)
    const f=Math.max(0,i)/540
    Object.assign(q,d.world(x+(x2-x)*f,z+(z2-z)*f))
    q.y=Math.max(chart.height(q.x,q.z),d.level(x+(x2-x)*f,z+(z2-z)*f))
    g.clock+=1/60;w.time+=1/60
    cost=0
    const start=performance.now()
    env.onFoot(1/60,q)
    if(i<0)continue
    frames.push(performance.now()-start);times.push(cost)
    for(const a of g.wild.live.values())if(a.at?.d<80)kinds.add(a.h.kind)
   }
   if(!control&&!kinds.size)throw Error('No nearby animals at '+name)
   scenes.push({name,kinds:[...kinds],frames:frames.length,wildlife:report(times),scene:report(frames)})
  }
  return {control,quality:g.options.quality,width:innerWidth,height:innerHeight,scenes}
 },!!process.env.CONTROL)
 console.log(result.scenes)
 writeFileSync(out+(result.control?'/control.json':'/perf.json'),JSON.stringify(result,null,2))
}
