import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {byRoad} from '../shared/marches.js'
import {nearbyGrove} from '../shared/grove.js'
const v=await voyage('reach',({world,p,w,ashore})=>{
 const c=byRoad.get('road-ash'),x=c.x-6,z=c.z+9
 ashore(x,z);p.district='';p.shipless=false;p.tool='sword';w.time=700
 for(const n of nearbyGrove(world.atlas.source,c.x,c.z,32))w.province.felled[n.id]=-1
 Object.assign(w.province.encounters[c.id],{spawned:true,looted:false,cleared:false,discovered:true})
 w.province.enemies.push({id:++w.serial,hp:95,name:'Archer',kind:'archer',wild:true,index:c.members.indexOf('archer'),group:c.id,x,z:z-3.48,y:world.atlas.height(x,z-3.48),angle:Math.PI,walk:0,next:850,wind:0,beat:0,stun:850})
},{width:1280,height:720,init:fakePad})
try{
 const {page,snap}=v,pad=thumbs(page,snap)
 await v.face(0,-.13)
 await pad.down('LT',0);await wait(320)
 await snap('ready')
 const read=()=>page.evaluate(()=>{const {w,walker:q,p}=window.kw,e=w.province.enemies[0];return [p.tool,Math.hypot(e.x-q.x,e.z-q.z),e.hp]})
 const before=await read();console.log(before)
 await page.evaluate(()=>{
  const orig=window.kw.hold
  window.kw.hold=(...a)=>{
   const h=orig(...a)
   if(h&&window.kw.swing){
    const o=h.scene.children[0].children[0].children.find(o=>o.children.length===3)
    window.lastGrip=o?.position.z
   }
   return h
  }
  const capture=()=>{
   const s=window.kw.swing
   if(s>=.32){window.depth=window.lastGrip;window.stroke=document.querySelector('#game canvas').toDataURL('image/jpeg',.96);window.t=s}
   else requestAnimationFrame(capture)
  }
  requestAnimationFrame(capture)
 })
 await pad.down('RT')
 await page.waitForFunction(()=>window.stroke,null,{timeout:1800})
 await pad.down('RT',0)
 console.log('Contact phase',await page.evaluate(()=>[window.t,window.depth]))
 writeFileSync(v.out+'/contact.jpg',Buffer.from(await page.evaluate(()=>window.stroke.split(',')[1]),'base64'))
 await wait(390);await snap('follow')
 assert.ok(await page.evaluate(()=>window.depth<-8&&window.depth>-13))
 const after=await read();console.log(after)
 assert.ok(before[1]>3.25&&after[1]<2.54&&after[2]<before[2])
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
