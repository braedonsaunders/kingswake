// Real gate prompts, server delivery, pad focus and confirmation on a second visit.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {found} from '../server/holds.js'
import {gate,pairPrice} from '../shared/pens.js'
import {counter} from '../shared/livestock.js'
import {keeperOf} from '../shared/yardTalk.js'
import {district} from '../shared/streets.js'
const selling=!process.env.OWN
let id,prompt='Cow byre'
const v=await voyage(selling?'buyPair':'feedPair',({p,w,world,ashore})=>{
 const add=(kind,x,z)=>{
  const b={x,z,y:world.atlas.height(x,z),r:0,id:++w.serial,kind,done:true,paid:{},cost:{},count:1,total:1,owner:p.id}
  w.province.builds.push(b);return b
 }
 w.time=750;p.shipless=false;p.gold=100
 const h=found(world,p,add('camp',-20388,3575))
 w.province.hearths[h.id].next=1e8
 const pen=add('byre',-20388,3607)
 id=pen.id
 if(!selling)pen.herd={n:2,at:w.time,birth:w.time+7000,fed:w.time-100}
 const at=selling?district(world.atlas,world.atlas.ports.find(p=>p.id==='west')).pens.find(b=>b.kind==='byre'):pen
 const q=gate(at,6.7)
 const target=selling?counter(at):gate(at)
 if(selling)prompt='Talk to '+keeperOf(at).name+' · cows'
 ashore(q.x,q.z,world.atlas.height(q.x,q.z),Math.atan2(target.x-q.x,q.z-target.z));p.travel.pitch=-.26
},{init:fakePad,width:1280,height:720})
try{
 const {page,key,until,state,snap}=v,pad=thumbs(page,snap)
 await wait(550)
 console.log((await state()).prompt)
 await until(s=>s.prompt.includes(prompt))
 if(selling)await key('KeyE')
 else{await pad.down('X',0);await wait(800);await pad.press('X',150)}
 await until(s=>s.page==='pen')
 await snap('pen')
 if(selling){
  await page.locator('[data-buy]').filter({hasText:'Buy 2'}).click()
  await page.locator('#leaveYard').filter({hasText:'Thank you'}).click()
  const result=await until(s=>s.mode==='play'&&s.outposts.find(b=>b.id===id).herd?.n===2)
  assert.equal(result.player.gold,100-pairPrice('byre','west.byre'))
 }else{
  await pad.reach('Add feed for one day')
  await pad.press('A',130)
  await until(s=>s.outposts.find(b=>b.id===id).herd.fed>s.time)
  await key('KeyE');await until(s=>s.page==='pen')
  await page.locator('[data-pen="1"]').click()
  await snap('confirm')
  await page.locator('#keepHerd').click()
  await page.locator('[data-pen="1"]').click()
  await page.locator('#takeMeat').click()
  await until(s=>s.mode==='play'&&s.outposts.find(b=>b.id===id).herd.n===1)
 }
 assert.deepEqual(v.errors,[])
 console.log(selling?'Delivered pair':'Fed, cancelled and confirmed')
}finally{await v.close()}
