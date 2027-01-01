// A load of flour at the door of the mill: the words at the door, the cart with
// it on, the drive in and the pay. Then the same load on every other vehicle.
import assert from 'node:assert/strict'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
import {vehicle} from '../shared/transport.js'
import {endById} from '../shared/haulage.js'
const mill=endById.get('verret-mill'),yaw=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
let cart,row=[],to
const v=await voyage('haulage',({world,p,w,ashore})=>{
 w.time=1100;p.shipless=false;p.district='';p.ship.active=false;p.god=true;ashore(mill.x,mill.z)
 const at=(kind,dx,dz)=>{const x=mill.x+dx,z=mill.z+dz,o=vehicle(++w.serial,kind,p.id,{x,z,y:world.atlas.height(x,z),yaw:.6});w.province.vehicles[o.id]=o;return o}
 cart=at('buggy',9,9);row=['horse','carriage','car'].map((k,i)=>Object.assign(at(k,9+i*6,18),{load:{by:-1,k:['flour','pork','nails'][i],n:4}}))
},{quality:'high',options:{god:true},width:1280,height:720})
const {page}=v,prompt=()=>page.evaluate(()=>document.getElementById('prompt').textContent),me=()=>page.evaluate(()=>({haul:kw.p.haul,gold:kw.p.gold,hauls:kw.p.hauls}))
const until=async(f,t=8000)=>{for(const end=Date.now()+t;Date.now()<end;await wait(80))if(await f())return true;return false}
const hop=async(x,z,y)=>{await page.evaluate(([x,z,yaw])=>{window.kwSend('soar',{op:'up'});setTimeout(()=>window.kwSend('soar',{op:'land',x,z,yaw}),150)},[x,z,y]);await wait(2600);await v.face(y,-.08);await wait(500)}
try{
 await wait(2500);assert.ok(await until(async()=>/^E?\s*Load \d+ /.test((await prompt()).trim())),'the words: '+await prompt());await v.snap('1-offer');console.log(await prompt())
 await page.keyboard.press('KeyE');assert.ok(await until(async()=>!!(await me()).haul));const h=(await me()).haul;to=endById.get(h.to);await v.face(yaw(mill,cart),-.12);await wait(1200);await v.snap('2-loaded')
 for(const o of [cart,...row]){await hop(o.x-3.4,o.z+2.2,yaw({x:o.x-3.4,z:o.z+2.2},o));await v.snap('3-'+o.kind);if(o.kind==='carriage'||o.kind==='car'){const at={x:o.x+3.6,z:o.z+1.2};await hop(at.x,at.z,yaw(at,o));await v.snap('4-'+o.kind)}}
 console.log('ok',h.n,h.k,'to',to.name,h.pay);assert.deepEqual(v.errors,[])
}catch(e){await v.snap('fail');throw e}finally{await v.close()}
