// Interact with the workshop pieces on the same pier. The dialogue and final
// saved choices at the real locations are covered by townJobs.test.js and cutwardens.test.js.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {district} from '../shared/streets.js'
import {emptyJobs} from '../shared/jobs.js'
const ids=process.env.WATCH?['bell.weight','bell.line','bell.blue','bell.chair']:['town-thorn','cairn','town-kiln','town-bowls','town-lamp','town-ash','bell.beat','bell.glass','bell.weight','bell.line','bell.blue','bell.chair']
process.env.VITE_DIAG='1'
const v=await voyage('handiwork',({world,w,ashore,p})=>{
 w.time=490
 const port=world.atlas.ports.find(p=>p.id==='west'),d=district(world.atlas,port)
 const q=d.world(0,d.tip-6)
 ashore(q.x,q.z,d.level(0,d.tip-6),Math.PI+d.yaw)
 p.district=port.id
 p.jobs=emptyJobs()
 for(const id of ids)p.jobs.open[id]=id==='bell.chair'?{s:3,n:0,b:[]}:id==='bell.line'?{s:2,n:0,b:[]}:id==='town-bowls'?{s:1,n:0,b:[0]}:{s:0,n:0,b:[]}
},{quality:'high',width:1280,height:720})
const page=v.page,evalPage=f=>page.evaluate(f)
const state=()=>evalPage(()=>kw.handiwork.state())
const tap=async()=>{await v.key('KeyE',75);await wait(410)}
async function aim(name){
 const target=await page.evaluate(name=>kw.handiwork.spots().find(o=>o.name===name),name)
 assert.ok(target,String(name))
 const q=(await v.state()).travel
 await v.face(Math.atan2(target.x-q.x,q.z-target.z),Math.atan2(target.y-q.y-1.67,Math.hypot(target.x-q.x,target.z-q.z)))
 await wait(450)
 await tap()
}
try{
 await v.until(s=>s.mode==='play',45000)
 for(const id of ids){
  await page.evaluate(id=>{
   window.outcome='waiting'
   kw.handiwork.begin({id,index:kw.p.jobs.open[id].s},n=>window.outcome=n??'read')
  },id)
  await wait(1100)
  await v.snap(id)
  if(id==='bell.blue')for(let i=0;i<4;i++)await aim(i)
  if(id==='bell.chair')for(let i=0;i<2;i++){
   await page.keyboard.down('KeyE')
   try{await page.waitForFunction(()=>kw.handiwork.state()?.off<.038,null,{timeout:12000})}
   finally{await page.keyboard.up('KeyE')}
   await wait(420)
  }
  if(id==='bell.beat')for(let i=0;i<5;i++)await tap()
  if(id==='town-thorn')for(let i=0;i<6;i++)await tap()
  if(id==='cairn'||id==='bell.weight'){await aim('man');await aim('king');await aim('hand')}
  if(id==='town-kiln'){
   const n=(await state()).secret
   await aim((n+1)%15);await aim(n);await aim(n)
  }
  if(id==='town-bowls')await v.key('KeyE',2700)
  if(id==='town-ash')for(let i=0;i<3;i++){await tap();await wait(220)}
  if(id==='town-lamp'||id==='bell.glass'||id==='bell.line'){
   await page.keyboard.down('KeyE')
   try{await page.waitForFunction(()=>kw.handiwork.state()?.off<.14||kw.handiwork.state()?.lift>.72,null,{timeout:22000})}
   finally{await page.keyboard.up('KeyE')}
  }
  await page.waitForFunction(()=>window.outcome!=='waiting',null,{timeout:12000})
  await wait(500)
  const result=await evalPage(()=>window.outcome)
  console.log(id,result,await state(),v.errors.slice(0,1))
  assert.equal(result,id==='cairn'?1:id==='town-thorn'?0:'read')
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
