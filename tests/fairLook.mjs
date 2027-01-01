// Walking into the Noelville fair: everybody drawn there faces the way they go.
import {voyage,wait} from './harness.mjs'
import assert from 'node:assert/strict'
import '../shared/wonders.js'
import {siteById,markAt} from '../shared/sites.js'
const s=siteById.get('noelville-fairground')
const v=await voyage('fair-look',({p,world})=>{
 const at=markAt(s,{x:0,z:24})
 p.shipless=false;world.w.time=900;p.god=true
 p.travel={...p.travel,...at,y:at.y??s.y??0,yaw:-(s.yaw||0),pitch:0,steps:0,swim:false}
},{width:1280,height:720})
const {page}=v
try{
 await page.waitForFunction(()=>['nav','play'].includes(window.kw?.mode)&&window.kw.walker,null,{timeout:60000})
 await page.waitForFunction(()=>[...window.kw.towns?.throng?.people||[]].filter(w=>w.shown).length>20,null,{timeout:40000}).catch(()=>{})
 await wait(1500)
 const r=await page.evaluate(async()=>{
  const g=window.kw,see=()=>new Map([...g.towns.throng.people].filter(w=>w.shown).map(w=>[w,{x:w.x,z:w.z,a:w.a??w.yaw,clip:w.clip,run:w.run}]))
  const a=see();await new Promise(r=>setTimeout(r,400));const b=see()
  let walkers=0,wrong=0,legs=0
  for(const [w,p] of a){const q=b.get(w);if(!q||!['walk','run'].includes(p.clip))continue
   const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);if(d<.15)continue
   walkers++;if((dx*Math.sin(p.a)+dz*Math.cos(p.a))/d<.3)wrong++;if(q.run<p.run)legs++}
  return {shown:a.size,walkers,wrong,legs,at:[g.walker.x,g.walker.z],keys:Object.keys([...a.keys()][0]||{}).slice(0,40).join(' ')}
 })
 console.log(JSON.stringify(r));await page.screenshot({path:'output/fair-look/fair.png'})
 assert.ok(r.walkers>4);assert.ok(r.wrong<=1);assert.equal(r.legs,0)
}finally{await v.close?.()}
