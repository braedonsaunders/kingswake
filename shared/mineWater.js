// Each hollow has one waterline. Only the server traces connections.
// A run is a pair of inclusive cut numbers in the saved digging order.
import {square,strokeLow,strokeHigh} from './lakeside.js'

const bottom=(e,x,z)=>e.dx===undefined?strokeLow(e):e.y+e.dx*(x-e.x)+e.dz*(z-e.z)
function span(e,x,z){
 const dx=Math.abs(e.x-x),dz=Math.abs(e.z-z),d=e.r**2-dx*dx-dz*dz
 if(d<=0||e.box&&Math.max(dx,dz)>=e.box)return null
 if(e.hi!==undefined)return [bottom(e,x,z),e.hi]
 const r=Math.sqrt(d)
 return [Math.max(e.level??-Infinity,e.y-r),e.y+r]
}

// Try the crown and two rings. The bed may slope sharply and the
// centre of the blow can still have a cap of rock over it.
export function breach(chart,e){
 if(e.fill||strokeLow(e)>=0)return null
 const base=chart.source
 if(strokeHigh(e)<base.height(e.x,e.z)-e.r*2-1)return null
 for(let i=0;i<17;i++){
  const r=i===0?0:i<9?.48:.88,a=i*Math.PI/4
  const x=e.x+r*e.r*Math.cos(a),z=e.z+r*e.r*Math.sin(a)
  if(!base.water(x,z))continue
  const y=base.height(x,z),s=span(e,x,z)
  if(y<-.05&&s&&s[0]<y-.06&&s[1]>y+.015&&!chart.solid(x,y-.03,z))return {x,y,z}
 }
 return null
}

function connected(chart,a,b){
 const t=a.r/(a.r+b.r),x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
 const A=span(a,x,z),B=span(b,x,z)
 if(!A||!B)return false
 const lo=Math.max(A[0],B[0]),hi=Math.min(0,A[1],B[1])
 return hi-lo>.025&&!chart.solid(x,(lo+hi)*.5,z)
}

export function inPool(pool,id){
 for(let i=0;i<pool.runs.length;i+=2){
  if(id<pool.runs[i])return false
  if(id<=pool.runs[i+1])return true
 }
 return false
}

export function poolAt(chart,mine,x,y,z,pad=.15){
 if(!mine||y>pad)return
 let best,distance=Infinity
 for(const e of chart.map.get(square(x,z))||[]){
  if(e.fill||strokeLow(e)>y+pad||strokeHigh(e)<y-pad)continue
  const s=span(e,x,z)
  if(!s)continue
  const d=Math.max(0,s[0]-y,y-s[1])
  if(d>=distance||d>pad)continue
  const pool=mine.pools.find(p=>inPool(p,chart.cutId(e)))
  if(pool){best=pool;distance=d}
  if(!distance)break
 }
 return best
}

// A backfill can split the pool. Both sides retain the water already
// there. Opening the bed again gives the crew another warning.
export function drainMap(chart,earth,mine){
 const pools=[],seen=new Set(),was=mine.pools
 const trace=start=>{
  if(seen.has(start)||!earth[start]||earth[start].fill)return
  const queue=[start]
  seen.add(start)
  let floor=0,level=-Infinity
  for(let i=0;i<queue.length;i++){
   const id=queue[i],e=earth[id]
   floor=Math.min(floor,strokeLow(e))
   for(const pool of was)if(!pool.sump&&pool.level>pool.floor&&inPool(pool,id))level=Math.max(level,pool.level)
   for(const n of chart.map.get(square(e.x,e.z))){
    if(n.fill||strokeLow(n)>=0||strokeLow(n)>=strokeHigh(e)||strokeHigh(n)<=strokeLow(e))continue
    const next=chart.cutId(n)
    if(seen.has(next)||!connected(chart,e,n))continue
    seen.add(next);queue.push(next)
   }
  }
  const runs=[]
  for(const id of queue.sort((a,b)=>a-b)){
   if(runs.at(-1)===id-1)runs[runs.length-1]=id
   else runs.push(id,id)
  }
  const pool={runs,floor,level:Math.max(floor,level)}
  if(pool.level>floor||mine.leaks.some(l=>inPool(pool,l.id)))pools.push(pool)
 }
 for(const l of mine.leaks)trace(l.id)
 for(const pool of was)if(!pool.sump&&pool.level>pool.floor)for(let i=0;i<pool.runs.length;i+=2)
  for(let j=pool.runs[i];j<=pool.runs[i+1];j++)trace(j)
 // A perched pool has a finite supply. A fresh cut in the same
 // bank cannot turn it into a source feeding the whole shaft.
 for(const pool of was)if(pool.sump&&!seen.has(pool.runs[0]))pools.push(pool)
 mine.pools=pools
}

export function floodCut(chart,earth,v,e,owner){
 const hole=breach(chart,e)
 if(!v.mine&&!hole)return
 const mine=v.mine??={leaks:[],pools:[],pumps:[]}
 if(hole)mine.leaks.push({...hole,id:chart.cutId(e),owner,wait:18})
 if(e.fill)for(const l of mine.leaks)if(!l.sealed&&chart.solid(l.x,l.y-.03,l.z))l.closed=true
 if(hole||mine.pools.some(pool=>!pool.sump&&(chart.map.get(square(e.x,e.z))||[]).some(n=>inPool(pool,chart.cutId(n)))))drainMap(chart,earth,mine)
 return hole
}

export function advanceWater(mine,active,dt){
 for(const pool of mine.pools){
  let rate=0
  for(const l of mine.leaks){
   if(l.sealed||l.closed||!active.has(l.owner)||!inPool(pool,l.id))continue
   if(l.wait>0)l.wait=Math.max(0,l.wait-dt)
   else rate=.18
  }
  for(const pump of mine.pumps)if(pump.steam&&active.has(pump.owner)&&inPool(pool,pump.id))rate-=.46
  if(rate)pool.level=Math.min(0,Math.max(pool.floor,pool.level+dt*rate))
 }
}

export function mineTool(chart,v,q,mode,pay,owner){
 const mine=v.mine
 if(!mine)return 'No leak here'
 if(mode==='seal'){
  const leak=mine.leaks.find(l=>!l.sealed&&!l.closed&&Math.hypot(l.x-q.x,l.y-q.y-1,l.z-q.z)<5)
  if(!leak)return 'Stand within 5 m of the leak'
  if(!pay({wood:3}))return 'A plank dam needs 3 timber'
  leak.sealed=true
  return 'Dam in place · Pump out the water'
 }
 // Lower the intake from dry ground. A person hauled up from a
 // flooded shaft must be able to drain it from beside the opening.
 let pool,id,d=Infinity
 for(const e of chart.map.get(square(q.x,q.z))||[]){
  if(e.fill)continue
  const x=e.x-q.x,z=e.z-q.z,h=Math.max(0,q.y-strokeHigh(e),strokeLow(e)-q.y)
  const far=Math.hypot(x,z)
  if(far>e.r+1.8||h>2.5&&!(q.y>=0&&strokeHigh(e)>=0&&chart.height(e.x,e.z)<0))continue
  const score=far+h
  if(score>=d)continue
  const index=chart.cutId(e),found=mine.pools.find(p=>inPool(p,index))
  if(!found)continue
  pool=found;id=index;d=score
 }
 if(!pool)return 'Stand by the flooded shaft'
 let pump=mine.pumps.find(p=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)<2.4&&inPool(pool,p.id))
 if(!pump){
  if(mode==='steam')return 'Fit a hand pump first'
  const yaw=q.yaw||0
  let x=q.x+Math.sin(yaw)*1.24,z=q.z-Math.cos(yaw)*1.24
  let y=chart.floor(x,q.y,z)
  if(Math.abs(y-q.y)>.6||chart.solid(x,y+1,z)){
   x=q.x;z=q.z;y=q.y
  }
  if(!pay({wood:2,ore:1}))return 'A hand pump needs 2 timber and 1 iron'
  pump={x,y,z,yaw,id,owner}
  mine.pumps.push(pump)
 }
 if(mode==='steam'&&!pump.steam){
  if(!pay({ore:4,tools:1}))return 'Upgrade with 4 iron and 1 tool'
  pump.steam=true;pump.owner=owner
  return 'Bucket chain running'
 }
 pump.turn=(pump.turn||0)+1
 pool.level=Math.max(pool.floor,pool.level-.32)
 return pool.level===pool.floor?'Sump empty':'Water '+(-pool.level).toFixed(1)+' m below the lake'
}
