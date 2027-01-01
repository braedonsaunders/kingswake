import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {voyage} from './harness.mjs'
import {quests} from '../shared/orders/shoalwalkers.js'
const v=await voyage('shoalActs',({p,w,at})=>{
 w.time=600
 at('low-water',4,32)
 p.jobs.orders={shoalwalkers:{state:'joined',standing:20}}
 p.gold=50
},{preload:fileURLToPath(new URL('./shoalFixture.mjs',import.meta.url)),quality:'high',width:1920,height:1080})
const {page,wait}=v
async function leg(file,job,s,t,...pose){
 v.fixture({late:[job,s,t,...pose]})
 await page.waitForFunction(([id,t])=>kw.p.jobs.track===id&&Math.abs(kw.w.time-t)<6,[quests[job-1].id,t],{timeout:9000})
 await wait(2180)
 console.log(file,await page.evaluate(()=>{
  const {walker:q,p,w}=kw
  return [w.time,q?.x,q?.z,q?.y,q?.swim,p.jobs.open[p.jobs.track]?.s,document.querySelector('.shoal-watch')?.textContent]
 }))
 await v.snap(file)
}
try{
 await leg('01-slip',11,0,640,4,33,0,17,.07)
 await leg('02-shop',11,1,670,-4,15,0,4,.01)
 await leg('03-balance',11,1,1505,4,29,-4,22,.25)
 await leg('04-pike',8,0,1300,-1,26,-4,32,-.14)
 await leg('05-stack',12,0,710,-1,7,-4,3,-.12)
 await leg('06-skirt',16,1,780,-2,1,4,1,-.14)
 await leg('07-chair',18,0,840,-5,4,2,0,-.16)
 await leg('08-auction',20,2,880,4,6,4,-1,-.33)
 await leg('09-awning',21,0,1030,0,10,0,3,.07)
 await leg('10-launch',21,1,1060,4,32,0,85,.02)
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
