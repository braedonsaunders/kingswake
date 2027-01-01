import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {siteById,toWorld} from '../shared/sites.js'
const dusk=!!process.env.DUSK,lead=process.env.SECOND_WATCH==='2',home=dusk||lead||process.env.SECOND_WATCH==='1'
const site=siteById.get('second-bell'),turn=Math.PI-site.yaw
const v=await voyage('second-bell',({w,p,at})=>{
 w.time=dusk?1390:home?1030:846
 if(home){
  p.jobs.orders={cutwardens:{standing:lead?14:4,state:'joined'}}
  Object.assign(p.jobs.done,{'bell.coats':{e:'tow',b:[0]},'bell.cuff':{e:'keep',b:[1]},'bell.sight':1,'bell.tongue':{e:'yard',b:[0]}})
  w.province.jobs.changes['bell.coats']={place:site.id,rescued:true}
  if(lead)p.jobs.done['bell.line']={e:'lookout',b:[0]}
  else p.jobs.track='bell.sledge'
 }
 at(site.id,0,-72)
 p.travel.yaw=turn;p.travel.pitch=.04
 p.district=''
},{width:1920,height:1080,quality:'high'})
try{
 await v.until(s=>s.mode==='play',45000)
 await wait(2700)
 await v.face(turn,.06)
 if(home){
  await v.face(-1.22-site.yaw,-.35);await wait(520);await v.snap('boat')
  await v.face(turn,.06)
 }
 await v.snap('landing')
 if(home&&!dusk){const q=toWorld(site,0,-20);await v.walk(q.x,q.z,{near:1.4,run:true})}
 const route=lead?[[-20,'shield',-site.yaw-1.12,-.09],[-10,'sweeps',1.07-site.yaw,.09],[-4,'drying',turn-.36,.02],[16,'net',turn-.74,-.03]]:dusk?[[-36,'lanterns',turn,.23],[-12,'yard',turn-.15,.042],[13,'evening',-site.yaw-.18,.13]]:home?[[-14,'ring',1.68-site.yaw,-.03],[-9,'bowl',-2.22-site.yaw,.014],[6,'watch',turn-.74,.015]]:[[-44,'stockade',turn,.21],[-11,'court',turn-.32,.06],[1,'mess',-Math.PI/2-site.yaw-.6,.09],[58,'return',-site.yaw,.12]]
 for(const [z,name,yaw,pitch] of route){
  const q=toWorld(site,z===-14?3.35:0,z)
  await v.walk(q.x,q.z,{near:1.6,run:true})
  await v.face(yaw,pitch);await wait(520);await v.snap(name)
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
