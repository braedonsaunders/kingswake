import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {byRoad} from '../shared/marches.js'
import {nearbyGrove} from '../shared/grove.js'
import {shipOf,galleyAt} from '../shared/galleys.js'
import {toWorld} from '../shared/galleyDeck.js'
import {leaveLoot} from '../server/loot.js'
for(const mode of process.argv.length>2?process.argv.slice(2):['shore','deck']){
 const deck=mode==='deck'
 const v=await voyage('loot',({world,p,w,ashore})=>{
  w.time=deck?560:660;p.shipless=false;p.tool='sword'
  if(deck){
   const s=galleyAt(world.atlas,shipOf.get('augusta'),w.time),y=4.72
   const stand=z=>({...toWorld(s,0,z),y,deck:{id:'augusta',x:0,z,y,yaw:Math.PI}})
   p.travel={...stand(2),yaw:s.yaw+Math.PI,pitch:-.55,steps:0};p.line={paid:'augusta'}
   leaveLoot(world,{...stand(3.95),name:'Guard of the Line',kind:'outrider',gun:'musket'})
  }else{
   const c=byRoad.get('road-ash'),x=c.x-6,z=c.z+9
   ashore(x,z)
   for(const n of nearbyGrove(world.atlas.source,c.x,c.z,32))w.province.felled[n.id]=-1
   Object.assign(w.province.encounters[c.id],{spawned:true,looted:false,cleared:false,discovered:true})
   w.province.enemies.push({id:++w.serial,kind:'archer',wild:true,index:c.members.indexOf('archer'),group:c.id,hp:8,name:'Archer',x,z:z-1.8,y:world.atlas.height(x,z-1.8),angle:Math.PI,walk:0,next:820,wind:0,beat:0})
  }
  p.district=''
 },{width:1440,height:860,init:fakePad})
 const {page,snap}=v,{press}=thumbs(page,snap)
 try{
  if(deck)await v.face(await page.evaluate(()=>window.kw.walker.yaw),-.8)
  await wait(1550)
  if(!deck){
   await v.face(0,-.21)
   for(let i=0;i<4;i++){
    await press('RT',140);await wait(550)
    if(await page.evaluate(()=>!!window.kw.w.province.loot?.length))break
   }
   await v.face(0,-.95)
  }
  if(deck)await v.face(await page.evaluate(()=>window.kw.walker.yaw),-.8)
  await wait(1550)
  const read=()=>page.evaluate(()=>({bag:window.kw.w.province.loot?.[0],coins:window.kw.p.gold,prompt:document.querySelector('#prompt').textContent}))
  const before=await read();console.log(mode,before)
  await snap(mode+'-bag')
  assert(before.bag)
  if(deck)await v.key('KeyE',490);else await press('X',490)
  await page.waitForSelector('.loot-all',{timeout:3000})
  await wait(450);await snap(mode+'-open')
  if(deck)await page.click('.loot-all');else await press('RT')
  await wait(550)
  const after=await read()
  assert.equal(after.bag,undefined)
  assert.equal(after.coins,before.coins+before.bag.goods.gold)
  assert.deepEqual(v.errors,[])
 }finally{await v.close()}
}
