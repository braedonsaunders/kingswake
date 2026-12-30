import {castOff} from './castOff.mjs'
// The opening, as far as the boats: one's own ship lies at the pier with a plank
// down, casting off is at the wheel, and rowing the skiff counts just as well.
//  OUT=dir node tests/pierside.mjs     PART=ship|skiff for half of it
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {pierside} from '../shared/harbours.js'
import {slipOf} from '../shared/skiffs.js'
process.env.VITE_DIAG='1'
const part=process.env.PART||'',{sin,cos,atan2,hypot}=Math
let at,slip,D
const v=await voyage('pierside',({world,p,w})=>{
 world.action(p,{type:'expedition',op:'land',port:'west'});p.first={s:1};w.time=700
 at=pierside(world.atlas,world.atlas.ports[0],p.ship);D=at.D;slip=slipOf(world.atlas,'west')
},{options:{god:true}})
const {page}=v,text=()=>page.evaluate(()=>({quest:document.getElementById('quest').textContent,prompt:document.getElementById('prompt').textContent}))
const stand=async(x,z,tx,tz,pitch=-.05)=>{const a=D.world(x,z),b=D.world(tx,tz),yaw=atan2(b.x-a.x,a.z-b.z);await page.evaluate(s=>{window.kwSend('soar',{op:'up'});setTimeout(()=>window.kwSend('soar',{op:'land',...s}),250)},{x:a.x,z:a.z,yaw});await wait(1000);await v.face(yaw,pitch);await wait(400)}
try{
 await wait(2500)
 if(part!=='skiff'){
  await v.snap('arrive');console.log('arrive',await text())
  await stand(-1.5,at.foot+6,5,at.foot);await v.snap('head')
  await stand(-2.6,at.foot-7.6,5,at.foot,-.02);await v.snap('along')
  await stand(1,at.foot,6,at.foot,-.12);await v.snap('plank');const t=await text();console.log('plank',t)
  assert.match(t.prompt,/Go aboard/);assert.match(t.quest,/is waiting/)
  await stand(12,6.4,6,30,.0);await v.snap('quay')
 }
 if(part!=='ship'){
  const o=D.local(slip.x,slip.z);await stand(-2.9,o.z,o.x,o.z,-.5);const s=await text();console.log('skiff',s);await v.snap('skiff');assert.match(s.prompt,/Take the oars/)
  await v.key('KeyE');await v.until(s=>s.travel?.row,8000);await wait(1500);const r=await text();console.log('rowing',r);await v.snap('rowing');assert.match(r.quest,/Empty dry shore [0-9]+ m off\. Row over and light the fire/)
  const metres=await page.evaluate(()=>{const {lakePin:p,walker:q}=window.kw;return Math.hypot(q.x-p.x,q.z-p.z)})
  assert.ok(metres<900);assert.ok(r.quest.includes(Math.round(metres/10)*10+' m'))
  await v.key('KeyL');await page.locator('#q-book [data-q="tab Active"]').click()
  await page.locator('#q-book [data-q="read ~light"]').click()
  const journal=await page.locator('#q-book article').textContent()
  assert.match(journal,/By skiff/);assert.match(journal,/Marked/)
  assert.ok(Math.abs(parseFloat(journal.match(/([0-9]+) m away/)?.[1])-metres)<5,journal)
  await v.snap('landing');await v.key('Escape');await wait(400)
 }
 if(part!=='skiff'){
  if((await v.state()).travel?.row){await v.key('KeyE');await wait(1500)}
  await stand(1,at.foot,6,at.foot,-.12);await v.key('KeyE');await castOff(page);const s=await v.until(s=>s.mode==='nav'&&s.nav?.ship?.active,20000);await wait(1200);await v.snap('away');console.log('away',s.nav.ship.port,hypot(s.nav.ship.x-at.x,s.nav.ship.z-at.z).toFixed(0)+' m off')
 }
 assert.deepEqual(v.errors,[]);console.log('pierside ok')
}finally{await v.close()}
