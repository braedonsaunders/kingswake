import {voyage,wait} from './harness.mjs'
import {townSpot} from './townSpot.mjs'
import {yearStartFor} from '../shared/season.js'
import {iceHeight} from '../shared/ice.js'
import {shipOf,galleyAt} from '../shared/galleys.js'
import {toWorld} from '../shared/galleyDeck.js'
import assert from 'node:assert/strict'
for(const kind of process.env.SHOTS?.split(',')||['ferry','pier','edge','thaw']){
 const game=await voyage('ice-crossing',({world,p,w,ashore})=>{
  p.shipless=false;w.time=kind==='ferry'?530:681
  w.yearStart=yearStartFor(w.time,kind==='thaw'?4:1,kind==='thaw'?1:7)
  w.fleet.enemies=[]
  if(kind==='ferry'){
   const s=galleyAt(world.atlas,shipOf.get('augusta'),w.time)
   p.travel={...toWorld(s,4.4,-2),y:4.72,yaw:s.yaw+.58,pitch:-.13,steps:0,deck:{id:'augusta',x:4.4,z:-2,y:4.72,yaw:.58}}
   p.district='';p.line={paid:'augusta'}
  }
  if(kind==='pier'){
   const d=townSpot('crown',0,0).town
   const at=d.world(d.piers[2].x,15.4),b=d.world(d.piers[2].x-1,15.4)
   ashore(at.x,at.z,d.ground(at.x,at.z),Math.atan2(b.x-at.x,at.z-b.z))
   p.travel.pitch=-.33;p.district='crown'
  }
  if(kind==='edge'){
   p.travel=null;p.atYard=false
   Object.assign(p.ship,{active:true,x:-21760,z:702,yaw:0,anchor:false,sail:3,canvas:1,speed:10})
  }
  if(kind==='thaw')ashore(-21760,400,iceHeight,Math.PI)
 },{width:1440,height:810})
 try{
  await wait(3500)
  await game.snap(kind)
  if(kind==='pier'){
   await game.key('KeyW',1390);await wait(200)
   await game.snap('off-pier')
   const q=(await game.state()).travel
   console.log(kind,q.x,q.z,q.y,q.swim)
   assert(!q.swim&&q.y===iceHeight)
  }
  if(kind==='edge'){
   const s=await game.page.evaluate(()=>kw.p.ship)
   console.log(kind,s.anchor,s.x,s.z,s.hp,s.speed)
   assert(!s.anchor&&Math.abs(s.speed)<1&&s.hp>=s.rating&&s.z>670&&s.z<699)
  }
  if(kind==='thaw'){
   await game.page.evaluate(()=>{kw.night.pose=c=>{c.position.set(-21760,95,230);c.lookAt(-22040,0,570);return false}})
   await wait(1600);await game.snap('april')
  }
  assert.deepEqual(game.errors,[])
 }finally{await game.close()}
}
