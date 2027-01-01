// Active save, stock and collision checks go through the real game server.
import {voyage,wait} from './harness.mjs'
import assert from 'node:assert/strict'

import {nearbyGrove} from '../shared/grove.js'
import {fakePad,thumbs} from './gamepad.mjs'
let deck
const v=await voyage('level',({world,w,p,ashore})=>{
 world.action(p,{type:'expedition',op:'land',port:'west'})
 p.shipless=false;w.time=700
 Object.assign(p.goods,{wood:100,stone:40,ore:20})
 ashore(-21000,383);p.district=''
 // A cleared building lot. The server still checks the actual footprint.
 for(const n of nearbyGrove(world.atlas.source,-21010,378,18))if(n.type==='rock')w.province.felled[n.id]=w.time+600
 for(const i of [0,-1,1])world.action(p,{type:'expedition',op:'plan',kind:'deck',x:-21010+3*i,z:383,r:i+1,rise:i?0:5,trestle:true,tie:w.province.builds[0]?.id})
 for(let i=0;i<230;i++)world.tick()
 assert.equal(w.province.builds.length,3)
 deck=w.province.builds[0]
 assert(deck.done)
 Object.assign(p.travel,{x:deck.x+.18,z:deck.z+.63,y:deck.y})
},{options:{god:true},init:fakePad})
const {page,key,state,snap,until}=v
const click=async button=>{await page.mouse.down({button});await page.mouse.up({button})}
const shot=async n=>{
 await wait(300)
 const s=await state()
 console.log(n,s.mode,s.survey?.house?.kind||s.survey?.kind,s.survey?.house?.target?.label||s.survey?.ghost,s.survey?.error)
 await snap(n)
 return s
}
const aim=async (yaw,pitch)=>{
 for(let i=0;i<6;i++){
  await v.face(yaw,pitch)
  if(Math.abs((await state()).travel.pitch-pitch)<.02)break
 }
 await wait(180)
}
try{
 await wait(900)
 const {press,push}=thumbs(page,snap)
 await press('A')
 await key('KeyB')
 await key('Digit1')
 await aim(Math.PI,-.53)
 const a=(await shot('deck')).survey
 assert.equal(a.site.y,deck.y)
 assert.equal(a.ghost.z,deck.z+3)
 await click('left')
 await until(s=>s.outposts.length===4)
 await aim(0,-.51)
 await press('Down');await press('Down')
 const b=(await shot('block')).survey
 assert.equal(b.ghost.block,true)
 assert.equal(b.ghost.z,deck.z-3)
 assert.equal(b.site.y,deck.y)
 await press('RT')
 await until(s=>s.outposts.length===5)
 await press('R3')
 await shot('aerial')
 await press('B')
 await until(s=>s.mode==='play')
 const before=(await state()).travel.yaw
 await push('R',.2,.82,390)
 for(let i=0;i<3;i++){await push('R',.56,0,220);await snap('posts-'+i)}
 assert(Math.abs((await state()).travel.yaw-before)>.2)
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
