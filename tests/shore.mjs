import {setRank} from '../shared/growth.js'
// Full browser integration against its own ephemeral listener. Fixture
// saves keep this test independent of the owner's worlds and credentials.
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {nearbyGrove} from '../shared/grove.js'
import {marches} from '../shared/marches.js'
import {distance} from '../shared/rules.js'
import {known} from './harness.mjs'

const out=resolve(process.env.OUT||'output/coast')
mkdirSync(out,{recursive:true})
const data=mkdtempSync(out+'/saves-')
const world=new World(),{atlas}=world
const tree=nearbyGrove(atlas.source,-21000,383,35).find(n=>n.type==='tree'&&n.y>1)
const camp=marches[0]
function visitor(name,x,z){
 const p=world.add(name.toLowerCase(),name)
 p.travel={x,z,y:atlas.height(x,z),yaw:0,pitch:-.05,steps:0}
 p.district='west'
 return p
}
visitor('Iris',tree.x,tree.z+2).goods.stone=6
const hunter=visitor('Alba',camp.x,camp.z+6)
hunter.tool='sword';hunter.gear.steel=true;hunter.gear.coat=true
setRank(hunter,'oneHanded',30)
writeFileSync(data+'/lake.json',JSON.stringify(world.save()))
const server=spawn(process.execPath,['server/index.js'],{env:{...process.env,PORT:'0',KINGSWAKE_DATA:data},stdio:['ignore','pipe','inherit']})
const closed=once(server,'close')
let browser,page
const errors=[]
try{
 const line=String((await once(server.stdout,'data',{signal:AbortSignal.timeout(8000)}))[0])
 const url='http://127.0.0.1:'+line.match(/listening on (\d+)/)[1]+'/'
 browser=await chromium.launch({channel:'chrome',headless:true})
 const state=async(p=page)=>p.evaluate(()=>JSON.parse(window.render_game_to_text()))
 async function until(fn,t=18000,p=page){
  const end=Date.now()+t
  let s
  while(Date.now()<end){
   s=await state(p)
   if(fn(s))return s
   if(errors.length)break
   await p.waitForTimeout(130)
  }
  throw Error('Timeout '+fn+' '+JSON.stringify([s.mode,s.travel,s.prompt,s.player.goods,s.survey?.error,errors]))
 }
 async function snap(name,p=page){
  await p.waitForTimeout(330)
  await p.screenshot({path:out+'/'+name+'.jpg',quality:92})
 }
 async function join(name){
  const p=await browser.newPage({viewport:{width:1440,height:860}})
  p.setDefaultTimeout(22000)
  p.on('pageerror',e=>{console.log(e.stack.slice(0,660));errors.push(e.message)})
  p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,550));errors.push(m.text().slice(0,90))}})
  await p.addInitScript(name=>{
   localStorage.kwName=name
   localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})
  },name)
  await known(p,url,name);await p.goto(url)
  await p.click('[data-do="continue"]')
  await p.waitForFunction(()=>window.render_game_to_text&&document.querySelector('#loading')?.hidden,null,{timeout:60000})
  await until(o=>o.mode==='play'&&o.travel,30000,p)
  if(!await p.evaluate(()=>!!document.pointerLockElement))await p.mouse.click(714,422)
  await p.waitForTimeout(270)
  return p
 }
 async function look(yaw,pitch,p=page){
  await p.evaluate(([a,b])=>{
   const q=JSON.parse(window.render_game_to_text()).travel
   document.dispatchEvent(new PointerEvent('pointermove',{movementX:Math.round((a-q.yaw)/.0021),movementY:Math.round((q.pitch-b)/.0021)}))
  },[yaw,pitch])
 }
 page=await join('Iris')
 const key=k=>page.keyboard.press(k)
 await snap('forest')
 await key('F3')
 await page.keyboard.down('x')
 await until(o=>o.player.goods.wood>=6,24500)
 await page.keyboard.up('x')
 await snap('felled')
 console.log('forest',await page.locator('#frame-meter').innerText())
 await key('F3')
 await key('3');await key('r');await key('r')
 await key('BracketLeft')
 const width=(await state()).diameter
 assert.ok(Math.abs(width-.85)<.001)
 await look(-3,-.89)
 await page.waitForTimeout(750)
 await key('x')
 await until(o=>o.earth===1)
 await snap('spade')
 await key('b');await page.click('[data-do="choose-deck"]')
 const {survey}=await until(o=>o.survey?.ghost?.kind==='deck')
 for(const x of [1010,866,800,705,611,523]){
  await page.mouse.move(x,390);await page.waitForTimeout(240)
  if(!(await state()).survey.error)break
 }
 await snap('survey')
 await key('Enter');await until(o=>o.outposts.length===1)
 await key('b');await key('c');await page.click('[data-do="tab-Settlement"]')
 await until(o=>o.outposts[0].done,10000)
 await snap('ledger')
 await page.click('[data-do="tab-Bounties"]')
 await snap('bounties')
 await page.click('[data-do="road/road-west"]')
 await until(o=>o.mode==='play')
 const rival=await join('Alba')
 await until(o=>o.enemies?.length>=2,10000,rival)
 await snap('ambush',rival)
 await rival.keyboard.down('x')
 const end=Date.now()+12500
 let credit=0
 while(Date.now()<end){
  const s=await state(rival),q=s.travel
  const foe=s.enemies.sort((a,b)=>distance(q,a)-distance(q,b))[0]
  if(!foe||s.player.gold>0){credit=s.player.gold;break}
  await look(Math.atan2(foe.x-q.x,q.z-foe.z),-.08,rival)
  if(distance(q,foe)>3.02)await rival.keyboard.down('w')
  else await rival.keyboard.up('w')
  await rival.waitForTimeout(95)
 }
 await rival.keyboard.up('w');await rival.keyboard.up('x')
 await snap('fight',rival)
 assert.ok(credit>0,'a bandit can be defeated at the camp')
 const coop=await until(o=>o.players.length===2&&o.player.gold>0)
 assert.equal(coop.outposts.length,1)
 await rival.close()
 await page.reload();await page.click('[data-do="continue"]')
 const back=await until(o=>o.travel&&o.mode==='play')
 assert.ok(back.earth===1&&back.outposts[0].done&&back.player.gold>=3)
 assert.deepEqual(errors,[])
 console.log('PASS shore / harvest / fine cut / outposts / bounty / shared combat / offline rejoin',survey.kind)
}catch(e){
 if(page&&!page.isClosed())await page.screenshot({path:out+'/failed.jpg',quality:92}).catch(()=>{})
 throw e
}finally{
 await browser?.close()
 if(server.exitCode===null)server.kill('SIGTERM')
 await closed
 rmSync(data,{recursive:true,force:true})
}
