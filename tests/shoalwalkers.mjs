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
 await stage(0,2,628,0,39,-.04)
 await v.key('KeyV',355)
 await show('04-jetty')
 await stage(2,0,1387,10,15,.04,0)
 await wait(3200)
 await show('05-bay')
 await stage(2,0,1393,4,9,.13,0)
 await show('06-light')
 await page.keyboard.down('KeyX')
 await wait(650)
 await show('07-dive')
 await page.keyboard.up('KeyX')
 await stage(2,1,1401,2.9,5.3,.19,0)
 await show('08-hold')
 await v.key('KeyW',645)
 await show('09-climb')
 await wait(2100)
 await show('10-knot')
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
