// Up the Arm with Hobb, and down the whole lake with Ozias, with real keys.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {route,aloft} from '../shared/flight.js'
import {siteById,toWorld,toLocal} from '../shared/sites.js'
const only=process.argv.slice(2),TIME=+(process.env.CLOCK||760)
const yawTo=(key,t,side=0,ahead=20)=>{const p=route(key),a=aloft(p,t),b=aloft(p,t+ahead);return Math.atan2(b.x-a.x,a.z-b.z)+side}
async function fly(from,to,shots,name,{tales=[],keeps=[],sleep=true}={}){
 const v=await voyage(name,({at,p,w})=>{at(from,0,1.5,.62,0);p.shipless=false;w.time=TIME;p.gold=50;p.tales=tales;p.keeps=keeps;p.gear.lantern=true})
 const {page,snap,state,key,until}=v,left=route(from+'>'+to).time
 // Each brother walks between the gangway, the basket and the stove.
 // Cross to his side of the basket before walking down the barge.
 const meet=async id=>{
  const site=siteById.get(id),pilot=site.marks.find(m=>m.id==='pilot')
  for(let i=0;i<3;i++){
   const {travel:q,time}=await state(),here=toLocal(site,q.x,q.z),at=pilot.at(time)
   if(Math.hypot(at.x-here.x,at.z-here.z)<2.6)break
   const side=at.x<0?-2.4:2.4
   const end=here.x*side<0&&Math.abs(here.z-22)<2?here.z<22?18:25:here.z
   const points=[]
   if(here.z!==end)points.push([here.x,end])
   points.push([side,end],[side,at.z+Math.sign(end-at.z)*1.3])
   await v.stroll(id,points,{near:.6})
  }
  await v.use(id,'pilot')
 }
 const say=async text=>{const b=page.locator('.replies button',{hasText:text}).first();await b.click();await wait(350)}
 try{
  await wait(4500);await snap('00-shore')
  await v.stroll(from,[[0,6],[0,15.4]],{near:.6});await meet(from)
  await wait(500);await snap('01-talk');await say(to==='westair'?'West':to==='roundair'?'West':'East')
  await until(s=>s.flight,8000)
  const seen=async t=>until(s=>s.flight&&s.flight.t>=t||!s.flight,Math.max(5000,(left+20)*1000))
  let n=2
  for(const [t,yaw,pitch,scope] of shots){
   await seen(t);await v.face(typeof yaw==='number'?yawTo(from+'>'+to,t,yaw):yaw(),pitch)
   if(scope){await page.keyboard.down('KeyT');await wait(1400)}else await wait(900)
   const s=await state();await snap(String(n++).padStart(2,'0')+'-'+Math.round(s.flight?.t??0));if(scope)await page.keyboard.up('KeyT')
   const f=await page.evaluate(()=>window.kwMeter?.()||'');console.log(name,Math.round(s.flight?.t),s.travel.y.toFixed(0),f)
  }
  if(sleep){
   await key('KeyE');await wait(500);await snap('50-asleep?');await key('KeyE')
   await until(s=>s.flight&&s.flight.left<32,9000);await wait(2500);await snap('51-woke')
  }
  await until(s=>s.flight&&s.flight.left<13,(left+20)*1000);await v.face(yawTo(from+'>'+to,left-60),-.35);await snap('52-landing')
  const s=await until(s=>!s.flight,30000);await wait(1300);await snap('53-landed')
  assert.ok(Math.abs(s.travel.y-.62)<.2,'on the raft')
  const site=siteById.get(to),guest=toWorld(site,0,41)
  await v.face(Math.atan2(guest.x-s.travel.x,s.travel.z-guest.z),.35);await wait(2500);await snap('54-goodbye');await wait(9000);await snap('55-gone')
  await v.stroll(to,[[0,35.5],[0,28]],{near:.6});await meet(to);await wait(500);await snap('56-other-brother')
  assert.deepEqual(v.errors,[])
 }catch(e){await snap('failed');throw e}finally{await v.close()}
}
const runs={
 arm:()=>fly('westair','roundair',[[5,.6,.5],[14,2.8,-.35],[34,.5,-.15],[100,0,-.35],[128,.5,-.5],[160,0,-1.0],[198,-.5,-.3],[228,0,-.35],[250,.6,-.4],[270,0,-.25]],'flight-arm'),
 lake:()=>fly('westair','eastair',[[60,.2,-.12],[128,0,-.12],[136,1.2,-.05],[210,0,-.2],[272,.4,-.4],[360,-.3,-.35],[405,0,-.15],[446,-.6,-.35],[468,-1.6,-.3],[540,0,-.35],[585,0,-.3]],'flight-lake',{tales:['flown']})
}
for(const [name,run] of Object.entries(runs))if(!only.length||only.includes(name)){await run();console.log('ok',name)}
