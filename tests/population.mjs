import assert from 'node:assert/strict'
import {siteById,toWorld} from '../shared/sites.js'
import {chromium} from 'playwright'
import {voyage,known,pulse,steady,wait} from './harness.mjs'
const site=siteById.get('noelville-fairground'),key=site.id+'.fair47'
const viewport={width:1024,height:640}
const v=await voyage('population',({world,p,w})=>{
 w.time=610
 for(const [a,x] of [[p,-2.5],[world.add('iris','Iris'),-.4]]){
  const q=toWorld(site,x,25.6)
  a.travel={...q,y:world.atlas.height(q.x,q.z),yaw:-site.yaw,pitch:-.12,steps:0}
  a.shipless=false;a.district='';a.tool='hands'
 }
 p.gear.musket=true;p.belt=['musket','axe','sword'];p.loaded={musket:1}
},{...viewport,quality:'low',preload:new URL('./populationFixture.mjs',import.meta.url).href})
let browser
const {page:a}=v
try{
 browser=await chromium.launch({channel:'chrome',args:steady})
 const b=await browser.newPage({viewport})
 b.on('pageerror',e=>{if(!/WebSocket closed/.test(e.message))v.errors.push(e.message)})
 await b.addInitScript(pulse)
 await b.addInitScript(()=>{localStorage.kwName='Iris';localStorage.kwOptions=JSON.stringify({quality:'low',mute:true})})
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]')
 const both=fn=>Promise.all([a,b].map(fn))
 const check=(fn,id=key)=>both(p=>p.waitForFunction(fn,id,{timeout:24000}))
 const read=()=>both(p=>p.evaluate(k=>{
  const q=kw.population?.live.get(k),v=kw.w.province
  return [kw.mode,kw.p.tool,kw.w.time,q?.clip,q?.x,q?.z,v.casualties?.[k],v.bodies?.map(b=>b.actor),kw.p.justice?.charge]
 },key))
 await check(k=>window.kw?.mode==='play'&&kw.population?.live.get(k)?.hand.shown)
 console.log(await read())
 await v.snap('before')
 await a.bringToFront();await v.key('Digit1',250);await wait(800);console.log(await read())
 await a.mouse.down({button:'right'})
 await check(k=>kw.population.live.get(k)?.clip==='surrender')
 console.log(await read())
 await v.snap('fear')
 await a.mouse.click(512,320,{delay:160})
 await wait(450);await a.mouse.up({button:'right'})
 await v.snap('shot')
 console.log(await read())
 // A walker can cross the sight between drawing and firing.
 await check(()=>kw.w.province.bodies?.some(b=>String(b.actor).startsWith('noelville-fairground.fair')))
 const [hit,other]=await both(p=>p.evaluate(()=>kw.w.province.bodies.find(b=>String(b.actor).startsWith('noelville-fairground.fair')).actor))
 assert.equal(hit,other)
 const bag=await a.evaluate(k=>kw.w.province.bodies.find(b=>b.actor===k).id,hit)
 console.log('Both clients saw',hit)
 await check(k=>!kw.population.live.has(k)&&kw.w.province.casualties[k].back>kw.w.time,hit)
 await b.screenshot({path:v.out+'/witness.jpg'})
 await v.key('Digit1',150)
 v.fixture({days:2})
 await check(k=>kw.w.time>5300&&kw.population.live.has(k)&&!kw.w.province.casualties?.[k]?.back,hit)
 console.log(await read())
 for(const [body,purse] of await both(p=>p.evaluate(id=>[kw.w.province.bodies?.some(b=>b.id===id),kw.w.province.loot?.some(b=>b.id===id)],bag))){
  assert.ok(!body&&!purse)
 }
 await v.snap('back')
 assert.deepEqual(v.errors,[])
}finally{try{await browser?.close()}finally{await v.close()}}
