import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {siteById,toWorld} from '../shared/sites.js'
const home=process.env.SECOND_WATCH==='1'
const site=siteById.get('second-bell'),turn=Math.PI-site.yaw
const v=await voyage('second-bell',({w,p,at})=>{
 w.time=home?1030:846
 if(home){
  p.jobs.orders={cutwardens:{standing:4,state:'joined'}}
  Object.assign(p.jobs.done,{'bell.coats':{e:'tow',b:[0]},'bell.cuff':{e:'keep',b:[1]},'bell.sight':1,'bell.tongue':{e:'yard',b:[0]}})
  w.province.jobs.changes['bell.coats']={place:site.id,rescued:true}
  p.jobs.track='bell.sledge'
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
 const route=home?[[-14,'ring',1.68-site.yaw,-.08],[-9,'bowl',-2.22-site.yaw,.014],[6,'watch',turn-.74,.015]]:[[-44,'stockade',turn,.21],[-11,'court',turn-.32,.06],[1,'mess',-Math.PI/2-site.yaw-.6,.09],[58,'return',-site.yaw,.12]]
 for(const [z,name,yaw,pitch] of route){
  const q=toWorld(site,0,z)
  await v.walk(q.x,q.z,{near:1.6,run:true})
  await v.face(yaw,pitch);await wait(520);await v.snap(name)
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
