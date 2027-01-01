process.env.VITE_DIAG='1'
import {voyage,wait} from './harness.mjs'
import {narrowFleet} from './narrowFleet.js'
const v=await voyage('convoy',narrowFleet,{width:1440,height:810,quality:'low'})
try{
 await v.until(s=>s.mode==='nav'&&s.nav?.page==='helm')
 const {page}=v
 await page.evaluate(()=>{
  document.querySelector('#navy').dispatchEvent(new WheelEvent('wheel',{deltaY:820,bubbles:true,cancelable:true}))
  window.dispatchEvent(new MouseEvent('mousemove',{movementX:1190,movementY:120}))
  setInterval(()=>window.dispatchEvent(new MouseEvent('mousemove',{movementX:1,movementY:0})),1200)
 })
 await wait(2000)
 for(const n of [1,2,3]){
  await v.snap('line'+n)
  console.log(await page.evaluate(()=>[kw.p.ship,...kw.w.province.berths].map(o=>[o.x|0,o.z|0,o.speed|0,o.tactic])))
  if(n<3)await wait(6700)
 }
 console.log(v.errors)
}finally{await v.close()}
