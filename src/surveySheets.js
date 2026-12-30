import {readRelief,sheetSide,sheetKey} from '../shared/lidar.js'
import {sheets} from '../shared/laserIndex.js'
import {PRI,enqueue,bump} from './streamQueue.js'

// Keep the laser sheets out of the background tour of the whole lake.
// Only the approaching strip and a landing can request these.
export async function surveySheets(chart,x,z,read){
 const available=new Set(sheets.map(([i,j])=>sheetKey(i,j))),pending=new Map()
 const {hasAt,ensureAt,prefetchNear}=chart
 function each(x,z,r,visit){
  const x0=Math.floor((x-r)/sheetSide),x1=Math.floor((x+r)/sheetSide)
  const z0=Math.floor((z-r)/sheetSide),z1=Math.floor((z+r)/sheetSide)
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
   const id=sheetKey(i,j)
   if(available.has(id)&&(!visit||visit(id,i,j)===false))return false
  }
  return true
 }
 function load(id,i,j,priority){
  const name='relief/'+i+'_'+j+'.bin'
  if(pending.has(id)){
   if(priority===PRI.URGENT)bump(name,priority)
   return pending.get(id)
  }
  const request=enqueue({key:name,priority,run:()=>read(name)}).then(buf=>{
   chart.country.addSheet(readRelief(buf))
   available.delete(id)
  }).finally(()=>pending.delete(id))
  pending.set(id,request)
  return request
 }
 chart.hasAt=(x,z,r=120)=>hasAt(x,z,r)&&each(x,z,r)
 chart.ensureAt=(x,z,r=1500)=>{
  const jobs=[ensureAt(x,z,r)]
  each(x,z,r,(id,i,j)=>jobs.push(load(id,i,j,PRI.URGENT)))
  return Promise.all(jobs)
 }
 chart.prefetchNear=(x,z,r=3600)=>{
  prefetchNear(x,z,r)
  each(x,z,r,(id,i,j)=>load(id,i,j,PRI.NEAR).catch(()=>{}))
 }
 await chart.ensureAt(x,z,2000)
 return chart
}
