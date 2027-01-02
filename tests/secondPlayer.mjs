// Another player leaves the same trace behind a blade as a foe does, and one
// who goes down stays the one who was standing there: a player leaves no body.
import assert from 'node:assert/strict'
import {voyage,known,pulse,wait} from './harness.mjs'

const width=1280,height=720
const v=await voyage('secondPlayer',({world,p,w,ashore})=>{
 const west=world.atlas.ports.find(o=>o.id==='west')
 w.time=700;p.shipless=false;p.god=true;p.testSky={time:'noon',front:0}
 const q=world.add('iris','Iris');q.shipless=false;q.testSky={time:'noon',front:0}
 q.gear.sword=true;q.tool='sword'
 ashore(west.landX,west.landZ);p.district=''
 q.travel={...p.travel,z:p.travel.z-2.6,yaw:Math.PI};q.district=''
},{width,height,quality:'balanced',preload:process.cwd()+'/tests/fightFixture.mjs'})
const {page}=v
let b
const iris=()=>page.evaluate(()=>{
 const o=kw.players.find(o=>o.name==='Iris'),who=o&&kw.crewFigures.get(o.id)
 if(!who?.group.visible)return null
 const u=who.group.children[0].material.userData,s=who.group.scale
 return {kind:u.kind,look:JSON.parse(JSON.stringify(u.look)),size:[s.x,s.y]}
})
const shown=async label=>{
 for(let end=Date.now()+40000;Date.now()<end;await wait(300)){const a=await iris();if(a)return a}
 await v.snap('missing');throw Error(label+': Iris never came into view')
}
try{
 b=await page.context().browser().newPage({viewport:{width,height}})
 b.on('pageerror',e=>console.error('pageerror',e.message))
 await b.addInitScript(pulse);await b.addInitScript(()=>{localStorage.kwName='Iris';localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})
 await known(b,page.url(),'Iris');await b.goto(page.url());await b.locator('[data-do=continue]').click({timeout:8000}).catch(()=>{})
 await b.waitForFunction(()=>window.kw?.mode==='play'&&document.getElementById('loading')?.hidden,null,{timeout:90000})
 await page.bringToFront()
 const standing=await shown('standing')
 await b.bringToFront();await b.mouse.click(width/2,height/2);await wait(500)
 if(await b.evaluate(()=>kw.p.tool!=='sword')){await b.keyboard.press('Digit4');await wait(700)}
 await page.bringToFront()
 // Her cuts, as they are seen from across the quay. Take the picture that has
 // the most of the trace in it.
 let traced=0
 const cut=async()=>{await b.mouse.down();await wait(60);await b.mouse.up()}
 for(let i=0;i<8&&traced<3;i++){
  await cut()
  for(let n=0;n<12;n++){
   await wait(25)
   const on=await page.evaluate(()=>{let n=0;kw.scenery.traverseVisible(o=>{if(o.name==='Blade wake')n++});return n})
   if(on){await v.snap('trail-'+traced++);break}
  }
  await wait(900)
 }
 assert.ok(traced,'her blade left no trace')
 console.log('trace seen',traced)
 // She goes down.
 await v.ask("({world,goDown})=>{const q=[...world.active.values()].find(p=>p.name==='Iris');q.hp=0;goDown(world,q);return !!q.down}")
 await wait(2500)
 const down=await shown('down')
 assert.deepEqual(down,standing,'down, she is who she was')
 assert.equal(await v.ask("({w})=>(w.province.bodies||[]).filter(b=>b.by==='Iris').length"),0,'no body stands in for a player')
 await v.snap('down')
 await page.reload()
 await page.locator('[data-do=continue]').click({timeout:20000}).catch(()=>{})
 await page.waitForFunction(()=>window.kw?.mode==='play'&&document.getElementById('loading')?.hidden,null,{timeout:90000})
 const again=await shown('after a reload')
 assert.deepEqual(again,standing,'and after a reload')
 await wait(1000);await v.snap('reload')
 console.log('second player the same standing, down and after a reload')
}finally{await v.close()}
