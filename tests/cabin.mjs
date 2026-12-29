import {voyage,wait} from './harness.mjs'
import {vessel,offset} from '../shared/navy.js'
import {cabinOf} from '../shared/cabins.js'
import {pullUp} from '../server/navy.js'
import assert from 'node:assert/strict'
const hull=process.env.HULL||'frigate',c=cabinOf(hull)
const v=await voyage('cabin',({p,w,world})=>{
 w.time=640;p.travel=null;p.atYard=false;p.first={s:9}
 Object.assign(p.ship,vessel(p.id,{id:'west',x:-17000,z:1500,yaw:.35},hull),{active:true,anchor:false,sail:3,canvas:1,speed:12,ambush:1e8,grace:1e8})
 if(process.env.PIER){
  pullUp(world,p.ship,world.atlas.ports.find(o=>o.id==='west'))
  const s=p.ship
  p.travel={...offset(s,c.x,c.z-1.4),y:c.sill,yaw:s.yaw+Math.PI,pitch:.14,steps:0,aboard:true}
  p.district='west';p.stores.table=1
 }
},{width:1440,height:860})
const {page}=v,key=k=>page.keyboard.press(k)
try{
 if(process.env.PIER){
  await v.until(s=>s.mode==='play',60000)
  await wait(800);await v.snap('door')
  assert.match((await v.state()).prompt,/Open cabin door/)
  await key('e');await v.until(s=>s.player.ship.cabinOpen,4000)
  await wait(550);await v.snap('stair')
  await page.keyboard.down('w');await wait(1250);await page.keyboard.up('w')
  await wait(600);await v.snap('room')
  assert.ok(Math.abs((await v.state()).travel.y-c.floor)<.1)
  const s=(await v.state()).player.ship
  await v.face(s.yaw-.98,-.35)
  await wait(450);await v.snap('port')
  await key('b');await wait(600);await v.snap('plans')
  assert.equal((await v.state()).mode,'workshop')
  await page.locator('[data-wk="place:stores"]').click({timeout:3000})
  await wait(300);await v.snap('arrange')
  await key('Enter')
  await v.until(q=>q.player.ship.furniture?.some(f=>f.kind==='table'),4000)
  await key('Escape');await wait(500);await v.snap('placed')
 }else{
 await v.until(s=>s.mode==='nav',60000)
 await wait(950);await v.snap('underway')
 await key('e')
 await v.until(s=>s.nav?.deck,4000)
 await wait(790);await v.snap('wheel')
 assert.equal((await v.state()).nav.deck.near,'wheel')
 await key('e');await v.until(s=>!s.nav?.deck,3000)
 await wait(650);await v.snap('return')
 }
 assert.deepEqual(v.errors,[])
}catch(e){await v.snap('error');throw e}finally{await v.close()}
