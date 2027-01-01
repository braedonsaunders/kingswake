// One save and two separate browsers. Watch both pieces turn into a
// complete chart while the first reader still has the book open.
import assert from 'node:assert/strict'
import {voyage,known,pulse,wait} from './harness.mjs'
import {starts,placePlayer} from '../server/starts.js'
const v=await voyage('wings',({world,p,w})=>{
 const point=starts.get('halves')
 w.time=point.time
 placePlayer(world,p,0,point)
 placePlayer(world,world.add('iris','Iris'),1,point)
},{quality:'high',width:1600,height:900})
const a=v.page
try{
 const b=await a.context().browser().newPage({viewport:{width:1440,height:860}})
 b.on('pageerror',e=>{if(!/WebSocket closed/.test(e.message))v.errors.push(e.stack)})
 await b.addInitScript(pulse)
 await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})
 await known(b,a.url(),'Iris')
 await b.goto(a.url());await b.click('[data-do="continue"]')
 await b.waitForFunction(()=>window.kw?.p&&JSON.parse(render_game_to_text()).mode==='play',null,{timeout:60000})
 await wait(1500)
 await v.snap('pair')
 const sheet='#lb-note canvas'
 for(const [i,p] of [b,a].entries()){
  await p.keyboard.press('KeyJ')
  await p.click('[data-lb="tab/maps"]')
  await p.click('[data-lb="see/m.gullWing"]')
  await p.waitForSelector(sheet)
  if(!i){
   await wait(500)
   assert.deepEqual(await p.locator(sheet).evaluate(c=>[120,480].map(x=>c.getContext('2d').getImageData(x,200,1,1).data[3])),[0,255])
   await p.screenshot({path:v.out+'/right.jpg'})
  }
 }
 for(const [i,p] of [a,b].entries()){
  await p.waitForFunction(()=>window.kw.p.tales.includes('joined.goose-island-landing.duncan'))
  await p.waitForFunction(()=>document.querySelector('#lb-note')?.innerText.includes('Burritt Island'))
  assert.deepEqual(await p.locator(sheet).evaluate(c=>[120,480].map(x=>c.getContext('2d').getImageData(x,200,1,1).data[3])),[255,255])
  await p.screenshot({path:v.out+'/joined-'+i+'.jpg'})
 }
 assert.deepEqual(v.errors,[])
} catch(e){await v.snap('failed-pair');throw e} finally{await v.close()}
