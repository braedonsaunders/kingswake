import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {poseOf} from '../server/steamers.js'
import {toWorld,Y2} from '../shared/steamDeck.js'
const v=await voyage('passenger',({world,p,w})=>{
 const id='augusta';w.time=560;p.shipless=false;p.tool='sword';p.district=''
 const s=poseOf(world,id),x=0,z=-6.45,y=Y2
 p.travel={...toWorld(s,x,z),y,deck:{id,x,z,y,yaw:.28},yaw:s.yaw+.28,pitch:-.21,steps:0};p.line={paid:id}
},{width:1280,height:720,init:fakePad})
try{
 const {page,snap}=v,pad=thumbs(page,snap)
 const read=()=>page.evaluate(()=>{const {p,w,walker:q}=window.kw;return [p.tool,q?.deck,w.province.steam.augusta?.lost,w.province.bodies?.map(b=>b.actor)]})
 await pad.down('RT',0)
 if((await read())[0]==='hands'){await page.keyboard.press('r');await wait(280)}
 await wait(500);console.log(await read());await snap('wheel')
 for(let i=0;i<3;i++){await pad.press('RT');await wait(490);console.log(await read());if((await read())[2]?.length)break}
 await snap('relief');console.log(v.errors.slice(0,2))
 const [,deck,lost,bodies]=await read()
 assert.ok(deck&&lost?.includes('captain')&&bodies.includes('steam.augusta.captain'))
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
