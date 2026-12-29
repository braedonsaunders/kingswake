import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
const v=await voyage('powderRoom',({w,p})=>{
 w.time=620;p.gold=1000;p.first={s:9};p.travel=null;p.atYard=true
 Object.assign(p.ship,{active:false,total:9000})
},{framed:true,width:1280,height:720})
const {frame}=v
try{
 await frame.click('[data-nav="tab/deck"]',{timeout:6000})
 const b=frame.locator('[data-nav="fit/hold/locker"]')
 for(const label of ['build','selected']){
  if(label==='selected')await b.click()
  await wait(400);await v.snap(label)
  const info=await b.evaluate(b=>{
   const section=b.closest('section'),box=section.getBoundingClientRect(),r=b.querySelector('.nv-summary').getBoundingClientRect()
   return {top:r.top-box.top,bottom:box.bottom-r.bottom,full:section.scrollHeight,visible:section.clientHeight}
  })
  console.log(label,info)
  assert.match(await b.innerText(),/one repair kit/i)
  // Leave the last line above the list's bottom fade.
  assert.ok(info.top>=0&&info.bottom>=28)
  assert.ok(await frame.locator('.nv-launch [data-nav="depart"]').evaluate(b=>b.clientWidth>=b.scrollWidth))
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
