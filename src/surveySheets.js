import {lotSheets,addLotSheet,dropLotSheet,lotSheetSteps,onLotCuts,lotHalo} from '../shared/lots.js'
import {roadSheets} from '../shared/roadIndex.js'
import {addRoadSheet,dropRoadSheet} from '../shared/roadLines.js'
import {readRelief,sheetSide,sheetKey} from '../shared/lidar.js'
import {sheets} from '../shared/laserIndex.js'
import {readInland} from '../shared/inland.js'
import {sheets as inland} from '../shared/inlandIndex.js'
import {readCrags} from '../shared/crags.js'
import {sheets as crags} from '../shared/cragIndex.js'
import {readWoods} from '../shared/realWoods.js'
import {sheets as woods} from '../shared/woodIndex.js'
import {groundCame} from './newGround.js'
import {PRI,enqueue,bump} from './streamQueue.js'

// Keep the laser sheets out of the background tour of the whole lake.
// Only the approaching strip and a landing can request these.
// Sheets of each kind to hold, and how far off one must be before it goes.
const KEEP=36,LEFT=7000
export async function surveySheets(chart,x,z,read,seat){
 const {hasAt,ensureAt,prefetchNear}=chart
 // The shore strip and the land behind it arrive as two kinds
 // of sheet, the edges too sharp
 // for either as a third, and the real woods as a fourth.
 onLotCuts((x,z,r)=>groundCame(chart.country,x-r,z-r,r*2))
 const lotsChanged=(i,j)=>groundCame(chart.country,i*sheetSide-lotHalo,j*sheetSide-lotHalo,sheetSide+lotHalo*2)
 const kinds=[['lots',lotSheets,(buf,i,j,priority)=>{
   const id=sheetKey(i,j)
   return seat?seat(lotSheetSteps(id,buf),priority):addLotSheet(id,buf)
  }],['roads',roadSheets,async(buf,i,j)=>{
   addRoadSheet(sheetKey(i,j),buf)
  }],['relief',sheets,async buf=>chart.country.addSheet(readRelief(buf))],
  ['inland',inland,async(buf,i,j,priority)=>{
   const tile=readInland(buf)
   chart.country.addInland(tile)
   // New ground under a village. Stand it up again before anyone lands.
   const x0=i*sheetSide,z0=j*sheetSide
   const near=s=>{const r=(s.reach??s.r)+40;return s.x+r>=x0&&s.x-r<=x0+sheetSide&&s.z+r>=z0&&s.z-r<=z0+sheetSide}
   if(seat&&chart._seatSteps)await seat(chart._seatSteps(near),priority)
   else chart._reseat?.(near)
  }],
  ['crags',crags,async buf=>{
   chart.country.addCrags(readCrags(buf))
  }],
  ['woods',woods,async buf=>{
   chart.country.addWoods(readWoods(buf))
  }]].map(([folder,list,add])=>({folder,add,available:new Set(list.map(([i,j])=>sheetKey(i,j))),pending:new Map(),held:new Map()}))
 function release(kind,x,z){
  if(kind.held.size<=KEEP)return
  const far=[...kind.held].map(([id,[i,j]])=>({id,i,j,d:Math.hypot((i+.5)*sheetSide-x,(j+.5)*sheetSide-z)}))
   .filter(o=>o.d>LEFT).sort((a,b)=>b.d-a.d)
  for(const {id,i,j} of far.slice(0,kind.held.size-KEEP)){
   if(kind.folder==='lots'){dropLotSheet(id);lotsChanged(i,j)}
   else if(kind.folder==='roads')dropRoadSheet(id)
   else chart.country[{inland:'dropInland',crags:'dropCrags',woods:'dropWoods',relief:'dropSheet'}[kind.folder]](id)
   kind.held.delete(id)
   kind.available.add(id)
  }
 }
 function each(x,z,r,visit){
  const x0=Math.floor((x-r)/sheetSide),x1=Math.floor((x+r)/sheetSide)
  const z0=Math.floor((z-r)/sheetSide),z1=Math.floor((z+r)/sheetSide)
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
   const id=sheetKey(i,j)
   for(const kind of kinds)if(kind.available.has(id)&&(!visit||visit(kind,id,i,j)===false))return false
  }
  return true
 }
 function load({folder,add,available,pending,held},id,i,j,priority){
  const name=folder+'/'+i+'_'+j+'.bin'
  if(pending.has(id)){
   if(priority===PRI.URGENT)bump(name,priority)
   return pending.get(id)
  }
  const request=enqueue({key:name,priority,run:()=>read(name)}).then(async buf=>{
   await add(buf,i,j,priority)
   if(folder==='lots')lotsChanged(i,j)
   else groundCame(chart.country,i*sheetSide,j*sheetSide,sheetSide)
   available.delete(id)
   held.set(id,[i,j])
  }).finally(()=>pending.delete(id))
  pending.set(id,request)
  return request
 }
 chart.hasAt=(x,z,r=120)=>hasAt(x,z,r)&&each(x,z,r)
 chart.ensureAt=(x,z,r=1500)=>{
  const jobs=[ensureAt(x,z,r)]
  each(x,z,r,(kind,id,i,j)=>{jobs.push(load(kind,id,i,j,PRI.URGENT))})
  return Promise.all(jobs)
 }
 chart.prefetchNear=(x,z,r=3600)=>{
  prefetchNear(x,z,r)
  each(x,z,r,(kind,id,i,j)=>{load(kind,id,i,j,PRI.NEAR).catch(()=>{})})
  for(const kind of kinds)release(kind,x,z)
 }
 await chart.ensureAt(x,z,2000)
 return chart
}
