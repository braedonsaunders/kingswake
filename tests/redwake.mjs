import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {voyage} from './harness.mjs'
import {visitor} from './redwakeFixture.mjs'
import {fogAt} from '../shared/fog.js'
import {house} from '../shared/driftingHouse.js'

const dusk={time:1600,x:-1.35,z:9.83,v:-5,pitch:.045}
const v=await voyage('redwake',({world,p})=>visitor(world,p,dusk),{
 preload:fileURLToPath(new URL('./redwakeFixture.mjs',import.meta.url)),quality:'high',width:1920,height:1080
})
const {page,wait}=v
async function show(name){
 const status=await page.evaluate(()=>{
  const {w,walker:q,p}=kw
  return {time:w.time,x:q.x,z:q.z,y:q.y,deck:q.rideSite?.id,pose:q.posture,task:p.jobs.track,s:p.jobs.open[p.jobs.track]?.s,hint:document.querySelector('.shoal-watch')?.textContent}
 })
 console.log(name,JSON.stringify(status))
 await v.snap(name)
 return status
}
async function stage(red){
 v.fixture({red})
 await page.waitForFunction(({job,time})=>kw.walker&&Math.abs(kw.w.time-time)<4&&(!job||kw.p.jobs.track===job),red,{timeout:10000})
 await wait(1250)
}
try{
 await wait(1800)
 await show('night')
 await stage({time:1355,x:-1.39,z:5.36,u:.36,v:1,pitch:-.27})
 await show('deck')
 await stage({time:1115,x:1.29,z:-6.39,u:.49,v:-8.31,pitch:-.02})
 await show('pegs')
 await stage({time:1695,x:-12,z:18,v:1,pitch:.119})
 await show('lamps')
 await stage({time:5,x:-16,z:21.4,v:1,pitch:.12})
 const mist=await show('fog')
 assert.ok(fogAt(mist.time,mist.x,mist.z).inside>.85)
 // Let the visitor leave the water on the deck as the season changes.
 await stage({time:710,month:1,x:3,z:6})
 await stage({time:740,month:1,x:13,z:16.5,v:.8,pitch:.085})
 const ice=await show('ice')
 assert.ok(Math.abs(ice.y-.075)<.02)
 await stage({time:770,month:1,x:10,z:2.36,u:0,v:2.36,pitch:-.13})
 await page.keyboard.down('KeyW')
 try{
  await page.waitForFunction(id=>kw.walker.rideSite?.id===id&&kw.walker.y>.8,house,{timeout:5000})
 }finally{await page.keyboard.up('KeyW')}
 await show('boarding')
 await stage({time:788,month:1,x:.24,z:4.8,u:0,v:1.47,pitch:-.43})
 await show('dry')
 await stage({time:796,month:1,x:1.86,z:2.32,u:3.85,v:1.96,pitch:-.07})
 await show('folds')
 await stage({time:803,month:1,x:.86,z:2.39,u:.03,v:1.72,pitch:-.88})
 await show('cedar')
 await stage({time:815,month:1,x:0,z:1.8,v:-2,completed:1,job:'red.measure',pitch:-.19})
 await v.key('KeyV',1010)
 await page.waitForFunction(()=>kw.p.jobs.open['red.measure']?.s===1,null,{timeout:6000})
 await show('catch')
 await stage({time:980,month:1,pier:true,x:3.2,z:5.6,pitch:-.09,completed:5,job:'red.six'})
 await wait(1200)
 await show('sheets')
 await stage({time:1000,month:1,pier:true,x:1.8,z:2.95,pitch:-.14,completed:5,job:'red.six'})
 await v.key('KeyV',340)
 await v.key('KeyW',990)
 await page.waitForFunction(()=>kw.p.jobs.open['red.six']?.s===1,null,{timeout:8000})
 await show('rescue')
 await stage({time:1080,month:1,pier:true,x:2.1,z:3.6,pitch:-.1,job:'red.funeral',s:2})
 await show('funeral')
 const salt={time:990,pier:true,port:'salt',completed:12,x:2.1,z:5.6,pitch:-.18}
 await stage({...salt,job:'red.rate',s:1})
 await show('clerk')
 await stage({...salt,time:1060,job:'red.sock',s:4,x:-9,z:4,height:-.59,pitch:.14})
 await show('gunner')
 await stage({...salt,time:1660,job:'red.captain',b:[0],s:1,x:-4,z:4,height:-.59,pitch:.19})
 await show('scuttle')
 await stage({time:730,x:2,z:5})
 await stage({time:790,x:2.6,z:3.92,u:0,v:1.97,pitch:-.34,job:'red.table',s:1})
 await show('hearing')
 await stage({time:820,x:.15,z:8.25,v:5.8,pitch:-.16,job:'red.decline',s:1,b:[1]})
 const duel=await show('surrender')
 assert.match(duel.hint,/Surrender/)
 await v.key('KeyE',150)
 await page.waitForFunction(()=>kw.p.jobs.open['red.decline']?.routes?.[2]==='yielded',null,{timeout:6000})
 await show('peace')
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
