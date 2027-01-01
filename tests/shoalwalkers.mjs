import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {voyage} from './harness.mjs'
import {quests} from '../shared/orders/shoalwalkers.js'
const v=await voyage('shoalwalkers',({p,w,at})=>{
 w.time=600
 at('gander-station',6,10)
 p.jobs.orders={shoalwalkers:{state:'joined',standing:2}}
 p.gold=50
},{preload:fileURLToPath(new URL('./shoalFixture.mjs',import.meta.url)),quality:'high',width:1920,height:1080})
const {page,wait}=v
async function show(file){
 console.log(file,await page.evaluate(()=>{
  const {walker:q,p,w}=kw
  return [w.time,q?.x,q?.z,q?.y,q?.yaw,q?.posture,q?.depth,p.jobs.track,p.jobs.open[p.jobs.track]?.s,document.querySelector('.shoal-watch')?.textContent]
 }))
 await v.snap(file)
}
async function stage(job,...args){
 v.fixture({shoal:[job,...args]})
 await page.waitForFunction(([id,t])=>kw.walker&&kw.p.jobs.track===id&&Math.abs(kw.w.time-t)<4,[quests[job].id,args[1]],{timeout:6000})
 await wait(420)
}
try{
 await stage(0,0,610,5.9,11.6,-.13)
 await wait(1750)
 await show('01-nets')
 await v.key('KeyV',360)
 await wait(850)
 await show('02-low')
 await wait(1750)
 await show('03-flight')
 await stage(0,2,627.6,0,39,-.21)
 await v.key('KeyV',355)
 await wait(420)
 assert.ok(await page.evaluate(()=>kw.walker.y>1.65&&!kw.walker.swim))
 await page.waitForFunction(()=>kw.w.time>=629.13)
 await show('04-jetty')
 await page.keyboard.down('KeyW')
 await wait(1450)
 await page.keyboard.up('KeyW')
 await show('04b-piling')
 await stage(2,0,1387,10,15,.04,0)
 await wait(3200)
 await show('05-bay')
 await stage(2,0,1391,9,11,.1,0)
 await show('05b-pool')
 await stage(2,0,1393,4,9,.13,0)
 await show('06-light')
 await page.keyboard.down('KeyX')
 await wait(650)
 await show('07-dive')
 await page.keyboard.up('KeyX')
 await stage(2,1,1406,3.1,5.2,.19,0)
 await show('08-hold')
 await page.waitForFunction(()=>kw.w.time>1408.4)
 await page.keyboard.down('KeyW')
 try{await page.waitForFunction(()=>kw.walker.y>.76,null,{timeout:3200})}
 finally{await page.keyboard.up('KeyW')}
 await show('09-climb')
 await wait(1050)
 await show('10-knot')
 await wait(1700)
 await show('11-clear')
 const result=await page.evaluate(()=>kw.p.jobs.open['shoal.supper'])
 // A fresh attempt. Stay up in the light instead of diving.
 await stage(2,0,1415,3.3,8,.23,0)
 await wait(800)
 await show('12-spotted')
 await wait(2350)
 await show('13-alarm')
 const cut=await page.evaluate(()=>kw.p.jobs.open['shoal.supper'].cut)
 assert.equal(result.s,3)
 assert.ok(cut)
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
