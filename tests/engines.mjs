import {voyage,wait} from './harness.mjs'
import {machinery} from '../shared/hullDeck.js'
import {vessel,offset,hulls} from '../shared/navy.js'
import {cabinOf} from '../shared/cabins.js'
import {pullUp} from '../server/navy.js'
import assert from 'node:assert/strict'
const hull=process.env.HULL||'liner',c=cabinOf(hull)
const v=await voyage('engines',({p,w,world})=>{
 w.time=640;p.shipless=false;p.atYard=false;p.district='west'
 const port=world.atlas.ports.find(o=>o.id==='west'),s=p.ship
 Object.assign(s,vessel(p.id,port,hull))
 pullUp(world,s,port)
 const {x,z,r,open}=machinery(hulls[hull]),at=z+r-(open?.37:.62)
 p.travel={...offset(s,x+.42,at),y:c.f.sheer(at/c.f.half)+.05,yaw:s.yaw-Math.PI/2,pitch:-.16,steps:0,aboard:true}
},{width:1440,height:860})
const {page}=v
try{
 await v.until(s=>s.mode==='play',60000)
 await wait(800);await v.snap('access')
 const s=(await v.state()).player.ship
 await page.keyboard.down('w');await wait(hulls[hull].L>28?570:370);await page.keyboard.up('w')
 await v.face(s.yaw-.38,-.22)
 await wait(500);await v.snap('engine')
 const q=(await v.state()).travel,o=machinery(hulls[hull])
 assert.ok(q.aboard&&Math.abs((q.x-s.x)*Math.cos(s.yaw)+(q.z-s.z)*Math.sin(s.yaw))<o.x)
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
