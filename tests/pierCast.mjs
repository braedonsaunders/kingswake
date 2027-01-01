import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {berthOf} from '../shared/steamers.js'
import {castRoom} from '../shared/fishingTraffic.js'
let ship,q
const v=await voyage('pierCast',({world,w,p,ashore})=>{
 w.time=509;p.shipless=false
 ship=berthOf(world.atlas,'west')
 const h=ship.head
 q=h.D.world(0,h.front-.7)
 ashore(q.x,q.z,h.top,h.D.yaw+Math.PI)
},{width:1440,height:810})
try{
 await wait(900);await v.snap('berth')
 await v.key('KeyK');await wait(1700);await v.snap('aim')
 await v.key('Space',830)
 const {player:{fishing:f}}=await v.until(s=>s.player.fishing?.phase==='wait',6000)
 const dx=f.x-q.x,dz=f.z-q.z,d=Math.hypot(dx,dz)
 assert.equal(castRoom(q,dx/d,dz/d,d,[ship]),d)
 await v.snap('clear')
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
