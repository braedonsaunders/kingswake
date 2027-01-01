// The last archer at Ash. Let him shoot into a guard and run him down.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {byRoad} from '../shared/marches.js'
import {nearbyGrove} from '../shared/grove.js'
import {fighters} from '../shared/combat.js'
process.env.VITE_DIAG='1'
const camp=byRoad.get('road-ash')
const v=await voyage('archer',({world,p,w,ashore})=>{
 w.time=660;p.shipless=false;p.tool='sword'
 const x=camp.x-6,z=camp.z+9,Z=z-7.8
 ashore(x,z);p.district=''
 for(const n of nearbyGrove(world.atlas.source,camp.x,camp.z,32))w.province.felled[n.id]=-1
 Object.assign(w.province.encounters[camp.id],{spawned:true,looted:false,cleared:false,discovered:true})
 const {hp,name}=fighters.archer
 w.province.enemies.push({id:++w.serial,kind:'archer',wild:true,index:camp.members.indexOf('archer'),group:camp.id,hp,name,x,z:Z,y:world.atlas.height(x,Z),angle:Math.PI,walk:0,next:663,wind:0,beat:0})
},{width:1280,height:720})
const {page,snap}=v
const read=()=>page.evaluate(()=>{
 const {p,w,walker:q,feedback}=window.kw,e=w.province.enemies[0]
 return {move:e.move,close:e.close,left:e.wind?e.wind-w.time:0,beat:e.beat,hp:p.hp,yaw:Math.atan2(e.x-q.x,q.z-e.z),d:Math.hypot(e.x-q.x,e.z-q.z),last:feedback?.kind}
})
try{
 await page.waitForFunction(()=>{const w=window.kw.w,e=w.province.enemies[0];return e?.move==='arrow'&&e.wind>w.time&&e.wind-w.time<.86},null,{timeout:9000})
 await v.face((await read()).yaw,-.08);await snap('draw')
 await page.mouse.down({button:'right'})
 await page.waitForFunction(()=>['block','parry'].includes(window.kw.feedback?.kind),null,{timeout:4000})
 const shot=await read();console.log(shot);assert.equal(shot.hp,100)
 await snap('block');await page.mouse.up({button:'right'})
 await page.keyboard.down('KeyW')
 for(let i=0;i<24;i++){
  const e=await read()
  if(e.d<2.15)break
  await v.look(e.yaw,-.17)
 }
 await page.keyboard.up('KeyW')
 await page.waitForFunction(()=>{const e=window.kw.w.province.enemies[0];return e.close&&e.wind&&e.move!=='arrow'},null,{timeout:3500})
 const knife=await read();console.log(knife);assert.ok(knife.close)
 await v.face(knife.yaw,-.21);await wait(60);await snap('knife')
 assert.ok(await page.evaluate(()=>{
  const g=window.kw,e=g.w.province.enemies[0],a=g.actorOf(e.id)
  return a.group.getObjectByName('knife')?.visible&&!a.group.getObjectByName('bow')?.parent.visible
 }))
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
