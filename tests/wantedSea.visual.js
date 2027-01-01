import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'

const ride=process.env.RIDE
const v=await voyage('wanted-sea',async({world,w,p,ashore})=>{
 w.time=640;p.shipless=false
 const {poseOf}=await import('../server/steamers.js'),{toWorld}=await import('../shared/steamDeck.js')
 const a=poseOf(world,'augusta')
 if(ride){
  const q=toWorld(a,-2.76,16.45)
  ashore(q.x,q.z,4.72,a.yaw);p.travel.deck={x:-2.76,z:16.45,y:4.72,id:'augusta',yaw:0};p.district=''
 }else{
  p.atYard=false;p.travel=null
  Object.assign(p.ship,toWorld(a,85,0),{active:true,anchor:true,ambush:1e9,grace:1e9})
 }
 p.justice={port:'west',level:2,charge:'sinking',fine:36,offenseAt:640,grace:1e8,towns:{west:{level:2,charge:'sinking',fine:36,until:2900,cool:800}}}
},{width:1120,height:660})
try{
 await wait(2200)
 const check=async name=>{
  await v.snap(name)
  const status=v.page.locator('.watch-status')
  assert.ok(await status.isVisible(),name)
  assert.match(await status.innerText(),/sinking a vessel.*36/is)
 }
 await check(ride?'steamer':'helm')
 if(!ride){
  await v.page.keyboard.down('e');await wait(150);await v.page.keyboard.up('e')
  await v.page.waitForSelector('#navy.nv-walking',{timeout:4000})
  await check('deck')
 }
}finally{await v.close()}
