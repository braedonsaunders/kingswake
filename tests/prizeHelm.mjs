// Stop on actual server ticks from the delayed solo trials. Turn the
// captain's head to the mark in the normal first-person wheel view.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {trial} from './prizeTrials.mjs'
import {targetOf} from '../shared/seaPrizes.js'
process.env.VITE_DIAG='1'
const scenes=[]
const selection=process.argv.slice(2)
for(const [id,frames] of Object.entries({
 ox:{142:'steam',184:'horns',765:'vents'},warden:{85:'screen',645:'tow',1140:'guns'},
 match:{110:'pitch',790:'kilns'},bellows:{145:'roost',690:'tether'},
 needle:{80:'hooks',710:'spar'},queen:{80:'chain',745:'rewind'},
 raid:{170:'pardon',603:'flag',935:'broadside'},assize:{195:'witness',617:'scales',1160:'stern'},
 night:{137:'dark',163:'raking',250:'lights',273:'shown',490:'rope',550:'float',990:'fire',1040:'rake',1400:'strike'},
 tongs:{190:'pincer',530:'net',590:'hooks',990:'anvil',1130:'crush',1510:'strike'}
})){
 if(selection.length&&!selection.includes(id))continue
 const {stats}=await trial(id,'solo',0,{observe({g,s,e,f,j}){
  if(!frames[j]||process.env.ONLY&&!new RegExp(process.env.ONLY).test(id+'-'+frames[j]))return
  const time=g.w.time,{at}=targetOf(f,e,time)
  const look=frames[j]==='fire'?e.ruse.fires[0]:at
  const {x,z}=look
  scenes.push(structuredClone({name:id+'-'+frames[j],time,yearStart:g.w.yearStart,ship:s,x,z,stage:e.ruse.stage,
   fleet:{enemies:f.enemies.filter(o=>o.hunt===id),hunts:f.hunts,seq:f.seq,shots:f.shots,events:[]}}))
 }})
 assert.equal(stats.result,'won')
}
const v=await voyage('prizeHelm',({w,p})=>{
 const start=scenes[0]
 w.time=start.time;w.yearStart=start.yearStart;p.travel=null;p.shipless=false;p.atYard=false
 if(p.first)p.first.s=3
 Object.assign(p.ship,start.ship)
 Object.assign(w.fleet,start.fleet)
},{width:1600,height:900,quality:'high',options:{chosenFor:'benchmark'},preload:'./tests/fightFixture.mjs',source:true,before:async page=>{
 page.on('console',m=>{if(m.text().startsWith('[navy]'))console.error(m.text().slice(0,450))})
 await page.route('**/src/navy.js*',async route=>{
  const reply=await route.fetch()
  await route.fulfill({response:reply,body:(await reply.text()).replace('const y=viewYaw=s.yaw+angle',`
   if(window.helmLook){
    // Hold the client clock on the same tick as the server during shutter and arc checks.
    g.w.time=window.helmLook.time
    window.helmLook.frames++
    travel=1
    angle=wantedAngle=wrap(bearing(s,window.helmLook)-s.yaw)
    tilt=wantedTilt=window.helmLook.tilt
   }
   const y=viewYaw=s.yaw+angle`)})
 })
}})
try{
 for(const o of scenes){
  await v.ask('({world,w,p,arg})=>{world.tick=()=>{};w.time=arg.time;w.yearStart=arg.yearStart;Object.assign(w.fleet,arg.fleet);Object.assign(p.ship,arg.ship)}',o)
  await v.page.evaluate(a=>window.helmLook=a,{x:o.x,z:o.z,time:o.time,frames:0,tilt:o.name==='night-fire'?.38:.015})
  await v.until(q=>q.nav?.ship?.hull===o.ship.hull&&Math.abs(q.time-o.time)<.5,8000)
  await v.page.waitForFunction(()=>window.helmLook.frames>=22,null,{timeout:45000})
  await wait(o.name==='night-lights'||o.name==='tongs-pincer'?6500:1550)
  const errors=await v.page.evaluate(()=>[...kw.safe.seen])
  assert.deepEqual(errors,[],o.name+' '+JSON.stringify(errors))
  await v.snap(o.name)
  if(['night-lights','night-dark','night-raking','night-shown'].includes(o.name)){
   const arc=await v.page.evaluate(()=>{
    const {w,scene}=kw,e=w.fleet.enemies.find(a=>a.hunt==='night')
    let ribbon=false
    scene.traverseVisible(a=>{
     if(a.geometry?.attributes.path&&a.geometry.attributes.hue&&a.geometry.drawRange.count>0)ribbon=true
    })
    return {ribbon,unlit:e.unlit,elapsed:w.time-e.ruse.openUntil+7}
   })
   console.log(o.name,arc)
   assert.equal(arc.ribbon,o.name==='night-shown'||o.name==='night-raking',o.name)
  }
  console.log(o.name,o.time.toFixed(1),o.stage+1)
 }
 assert.deepEqual(await v.page.evaluate(()=>[...kw.safe.seen]),[])
 assert.deepEqual(v.errors,[])
} catch(e){await v.snap('failure');throw e}finally{await v.close()}
