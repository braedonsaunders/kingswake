// Every ship the yard sells, from two sides, at sea or in the yard.
// HULLS=barge,packet node tests/fleet.mjs
process.env.VITE_DIAG='1'
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {hulls,supply} from '../shared/navy.js'
import {holdLimit} from '../shared/goods.js'
const list=(process.env.HULLS||Object.keys(hulls).join(',')).split(',')
const v=await voyage('fleet',({world,p,w})=>{
 w.time=700;p.first={s:9};p.gold=1e5;p.travel=null
 Object.assign(p.ship,{active:true,anchor:false,x:-17000,z:1500,yaw:.9,speed:6,sail:2,canvas:.66,grace:1e9,ambush:1e9,total:9000,hull:list[0].split(':')[0],owned:Object.keys(hulls)});supply(p.ship);const full=Number(list[0].split(':')[1]??.05),room=holdLimit(p.ship);Object.assign(p.ship.goods,{wood:Math.floor(room*full*.6),food:Math.floor(room*full*.3)})
},{width:1280,height:760,options:{fov:72}})
const {page}=v
try{
 await v.until(s=>s.mode==='nav'&&s.nav?.page==='helm',60000);await wait(1500)
 // The picture is taken of a copy that only this window sees.
 for(const k of list){
  if(!process.env.REAL)await page.evaluate(k=>{const g=window.kw;clearInterval(window.keepHull);const full=Number(k.split(':')[1]??.6),hull=k.split(':')[0];const put=()=>{const s=g.p.ship;s.hull=hull;const n=2600*full;s.goods={...s.goods,wood:n,food:n/2}};put();window.keepHull=setInterval(put,4)},k)
  await wait(2600);await v.snap(k.replace(':','-')+'-a')
  if(process.env.NEAR){
   for(const [n,dx,wheel] of [['near',900,-1500],['over',500,0]]){await page.evaluate(([dx,w])=>{if(w)document.querySelector('#navy').dispatchEvent(new WheelEvent('wheel',{deltaY:w,bubbles:true,cancelable:true}));window.dispatchEvent(new MouseEvent('mousemove',{movementX:dx,movementY:w?-40:260}))},[dx,wheel]);await wait(800);await v.snap(k.replace(':','-')+'-'+n)}
   await v.key('KeyV');await wait(900);await v.snap(k.replace(':','-')+'-helm');await v.key('KeyV');await v.key('KeyV');await wait(300)
   await page.evaluate(()=>window.dispatchEvent(new MouseEvent('mousemove',{movementX:-1400,movementY:-220})));continue
  }
  for(const x of [820,640]){await page.mouse.move(640,380);await page.evaluate(dx=>window.dispatchEvent(new MouseEvent('mousemove',{movementX:dx,movementY:-40})),x===820?900:1050);await wait(700);await v.snap(k.replace(':','-')+'-'+(x===820?'b':'c'))}
 }
 if(process.env.YARD){
  await page.evaluate(()=>{clearInterval(window.keepHull);window.kw.send?.('navy',{op:'dock'})})
 }
 console.log(v.errors.length?v.errors.slice(0,4):'ok fleet')
}catch(e){console.log(e.stack.slice(0,600));await v.snap('fail')}
await v.close()
