// A village store at night: shut, in the way, and open to whoever breaks it in.
import assert from 'node:assert/strict'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
import {sites,toWorld} from '../shared/sites.js'
import {from} from '../shared/plan.js'
import {buildingSpec} from '../shared/settle/kit.js'
import {loadAtlas} from '../server/atlas.js'
loadAtlas()
const one=sites.flatMap(s=>s.solids.filter(o=>o.lock).map(o=>({s,b:o._b,sp:buildingSpec(o._b)})))[+(process.env.N||0)],{s,b,sp}=one
const spot=z=>{const q=from(b,0,sp.d/2+z);return {...toWorld(s,q.x,q.z),y:s.y+(b._y||0)+.08}}
const v=await voyage('store-door',({p,w,ashore})=>{w.time=1600;p.shipless=false;p.tool='hands';const q=spot(1.5);ashore(q.x,q.z,q.y,(s.yaw||0)-(b.a||0));p.district=''},{width:1280,height:720})
try{
 const {page,snap}=v,q=spot(0),out=spot(1),off=()=>page.evaluate(([x,z,X,Z])=>{const w=window.kw.walker;return (w.x-x)*(X-x)+(w.z-z)*(Z-z)},[q.x,q.z,out.x,out.z])
 await wait(2500);await page.keyboard.down('w');await wait(900);await page.keyboard.up('w')
 const shut=await off();console.log('outside by',shut);assert.ok(shut>.1);await snap('shut')
 console.log(await page.evaluate(()=>document.getElementById('prompt')?.innerText))
 for(let i=0;i<4;i++){await page.keyboard.press('e');await wait(800)}
 await wait(700);await snap('broken');await page.keyboard.down('w');await wait(800);await page.keyboard.up('w');await wait(200)
 const open=await off();console.log('inside',open);await snap('inside');assert.ok(open<-1);assert.deepEqual(v.errors,[])
}finally{await v.close()}
