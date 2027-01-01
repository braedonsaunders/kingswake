import assert from 'node:assert/strict'
import fs from 'node:fs'
import {voyage} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {siteById,toWorld,toLocal} from '../shared/sites.js'
import {jobById} from '../shared/jobs.js'

// Loaded provisions, just outside the cookhouse at breakfast. All movement,
// dialogue, job acceptance and deliveries go through the standard pad.
const s=siteById.get('boomhead'),id='boomhead.cook-supplies',pt=toWorld(s,0,-7.54)
const v=await voyage('roadside-pad',({w,p,ashore})=>{
 w.time=200;ashore(pt.x,pt.z,s.y+.08,-s.yaw)
 Object.assign(p.goods,{meat:4,grain:4})
},{init:fakePad,quality:'high',nativeFrames:true,width:1920,height:1080})
const {page,wait}=v,{press,stick}=thumbs(page,v.snap)
async function state(){
 const o=await page.evaluate(id=>{
 const q=kw.walker,p=kw.p,d=document.querySelector('#dialog')
 return {mode:kw.mode,x:q?.x,z:q?.z,done:!!p.jobs?.done?.[id],open:!!p.jobs?.open?.[id],gold:p.gold,meat:p.goods.meat,grain:p.goods.grain,body:document.body.classList.contains('pad'),buttons:[...document.querySelectorAll('#dialog button')].filter(b=>b.getClientRects().length).map(b=>[b.innerText.slice(0,65),!!b.closest('.pad-at')||!!b.querySelector('.pad-at')]),at:document.querySelector('.pad-at')?.innerText?.slice(0,65),story:d?.innerText?.slice(0,65)}
 },id)
 return {...o,...toLocal(s,o.x,o.z)}
}
const snap=async n=>page.screenshot({path:v.out+'/'+n+'.jpg',type:'jpeg',quality:92})
try{
 await press('A');await wait(1450);const before=await state();assert(before.body);await snap('outside')
 await stick('L',0,-1)
 for(let i=0;i<44;i++){await wait(67);if((await state()).z< -11.24)break}
 await stick('L',0,0);await wait(460)
 let st=await state();await snap('inside');assert(st.z< -9.3)
 let accepted=false
 for(let i=0;i<23;i++){
  await wait(420)
  st=await state();accepted ||= st.open
  if(st.done){await snap('done');break}
  if(!st.buttons.length){await press(st.mode==='play'?'X':'A');continue}
  let want=/hand over|restock|before the drivers|anything.*need|work for|job|[Ss]upplies|continue/i
  let pos=st.buttons.findIndex(b=>want.test(b[0])),cur=st.buttons.findIndex(b=>b[1])
  if(pos>=0&&cur>=0&&pos!==cur){await press(pos>cur?'Down':'Up');continue}
  await snap('talk-'+i);await press('A')
 }
 assert(accepted);assert(st.done);assert.equal(st.gold-before.gold,jobById(id).reward.gold);assert.equal(st.meat,0);assert.equal(st.grain,0);assert.deepEqual(v.errors,[])
 fs.writeFileSync(v.out+'/run.json',JSON.stringify({before,after:st},null,2))
}finally{await v.close()}
