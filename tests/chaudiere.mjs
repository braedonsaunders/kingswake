// Headed browser, High, with the real weather, river and banks in view.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {yearStartFor} from '../shared/season.js'
import {riverPoint,sectionAt} from '../shared/chaudiere.js'
const spot=(u,v,h)=>{const p=riverPoint(u,v);return [p.x,h,p.z]}
const mid=(u,h)=>spot(u,sectionAt(u).mid,h)
const shots=[
 ['upstream',mid(14,1.55),mid(-6,.3)],
 ['kettles',spot(5,1.3,2.5),spot(-5,11,.4)],
 ['carry',spot(6,-6,4.8),spot(2.8,-3.45,.74)],
 ['air',spot(19,-26,43),mid(-5,0)],
 ['downstream',mid(-17,1.65),mid(6,.35)],
 ['night',mid(7,2.35),spot(-8,9,.4),1580]
]
const v=await voyage('chaudiere',({p,w,ashore})=>{
 p.shipless=false;w.time=580;w.yearStart=yearStartFor(w.time,7,5)
 const [x,y,z]=mid(14,0)
 ashore(x,z,y)
},{headed:true,nativeFrames:true,framed:true,width:1440,height:900,quality:process.env.QUALITY||'high',options:{resolution:'full'}})
try{
 await v.key('F2')
 await v.frame.evaluate(()=>{
  kw.night.pose=c=>{
   if(!window.rapidView)return false
   const [from,to,h]=window.rapidView
   c.position.set(...from);c.lookAt(...to);kw.w.time=h
   return false
  }
 })
 for(const [name,from,to,h=580] of shots){
  await v.frame.evaluate(view=>{window.rapidView=view},[from,to,h])
  await wait(name==='upstream'?3600:name==='night'?2400:1050)
  await v.snap(name)
  assert.deepEqual(v.errors,[])
 }
 const visible=await v.frame.evaluate(()=>kw.scenery.getObjectByName('Chaudière • standing waves')?.parent.visible)
 assert.ok(visible)
}finally{await v.close()}
