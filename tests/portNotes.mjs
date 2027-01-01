import {voyage,wait} from './harness.mjs'
import {townSpot} from './townSpot.mjs'
import {remember} from '../shared/market.js'
import assert from 'node:assert/strict'

const v=await voyage('portNotes',({w,p,ashore})=>{
 const {x,z,y}=townSpot('west',0,16)
 w.time=5500;p.shipless=false
 ashore(x,z,y)
 remember(p,{time:600},'oak')
},{width:1280,height:720,framed:true})
const {frame}=v
try{
 await v.key('KeyG')
 await frame.click('[data-realm="ports"]',{timeout:6000})
 await frame.click('[data-realm="port oak"]',{timeout:4000})
 await wait(700)
 assert.match(await frame.locator('#lr').innerText(),/Day 1 · Crowns per crate/i)
 await v.snap('oak')
 await v.key('KeyG');await wait(600)
 await v.key('KeyM');await wait(1000)
 const rect=await frame.locator('canvas:visible').last().boundingBox()
 // Simulate a partially sold return load on a short crossing at chart centre.
 await frame.evaluate(()=>{
  const original=CanvasRenderingContext2D.prototype.fillText
  CanvasRenderingContext2D.prototype.fillText=function(label,...args){
   if(String(label).includes('17 timber'))window.cargo=label
   return original.call(this,label,...args)
  }
  const {x,z}=kw.walker
  const trip={at:kw.w.time-31,name:'The Good Heifer',to:'oak',load:{k:'wood',n:17},got:{k:'fish',n:4},go:[x-200,z+70,x+750,z+70],back:[x+750,z+70,x-200,z+70],yaw:1}
  window.fixture=setInterval(()=>{
   const h=kw.w.province.holds??=[]
   kw.w.province.builds??=[]
   if(!h.length)h.push({id:172,name:'Mill',x:x-600,z:z+70,grade:1,with:[],stock:{wood:0,stone:0,ore:0,food:0}})
   ;(kw.hearths??={})[172]={lines:{1:trip},folk:[],board:{},wear:{},kept:{}}
  },35)
 })
 await v.page.mouse.move(rect.x+rect.width*.5,rect.y+rect.height*.5)
 for(let i=0;i<7;i++){await v.page.mouse.wheel(0,-240);await wait(110)}
 await wait(700);await v.snap('close')
 assert.match(await frame.evaluate(()=>{clearInterval(fixture);return window.cargo}),/17 timber · 4 fish/)
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
