// Two independent browsers in one test lake. Use the ordinary wheel on the
// first screen. On the second, watch the stones and the stitches appear.
import assert from 'node:assert/strict'
import {voyage,known,pulse,wait} from './harness.mjs'
import {starts,placePlayer} from '../server/starts.js'
const v=await voyage('further',({world,p,w})=>{
 const point=starts.get('further')
 w.time=point.time
 placePlayer(world,p,0,point)
 placePlayer(world,world.add('iris','Iris'),1,point)
},{quality:'high',width:1920,height:1080,preload:new URL('./fightFixture.mjs',import.meta.url).href})
const a=v.page
async function choose(key,picture){
 await a.keyboard.down('KeyR')
 try{
  await a.waitForSelector('#quick-arms:not([hidden])',{state:'attached',timeout:8000})
  const found=await a.evaluate(key=>{
   const ring=document.getElementById('quick-arms')
   for(let i=0;i<30;i++){
    const items=[...ring.querySelectorAll('.qa-item')],j=items.findIndex(o=>o.dataset.item===key)
    if(j!==-1){
     const angle=j*2*Math.PI/items.length,x=120*Math.sin(angle),y=-120*Math.cos(angle)
     document.dispatchEvent(new PointerEvent('pointermove',{movementX:x,movementY:y,clientX:innerWidth/2+x,clientY:innerHeight/2+y}))
     return ring.querySelector('.selected')?.dataset.item
    }
    window.dispatchEvent(new WheelEvent('wheel',{deltaY:-1}))
   }
  },key)
  assert.equal(found,key)
  if(picture)await v.snap(picture)
 }finally{await a.keyboard.up('KeyR')}
 await wait(430)
}
try{
 const b=await a.context().browser().newPage({viewport:{width:1600,height:900}})
 b.on('pageerror',e=>{if(!/WebSocket closed/.test(e.message))v.errors.push(e.stack)})
 await b.addInitScript(pulse)
 await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'high',mute:true})})
 await known(b,a.url(),'Iris')
 await b.goto(a.url());await b.click('[data-do="continue"]')
 await b.waitForFunction(()=>window.kw?.p&&document.getElementById('loading')?.hidden&&JSON.parse(render_game_to_text()).mode==='play',null,{timeout:75000})
 await wait(1400)
 await v.face(Math.PI/2,-.124)
 await choose('bite','basin')
 await choose('lining')
 await choose('tide')
 await b.waitForFunction(()=>kw.players.some(o=>o.stitches?.steel==='bite'&&o.stitches[o.worn.body]==='lining'&&o.ship.tideKnot))
 console.log('Iris sees the three paid bindings')
 const hide=page=>page.addStyleTag({content:'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}'})
 const mask=await hide(a)
 await hide(b)
 await wait(750)
 await b.screenshot({path:v.out+'/other.jpg',quality:94})
 await v.snap('inlay')
 await b.keyboard.press('Slash')
 await a.waitForFunction(()=>kw.w.province.fields?.some(f=>f.lamp&&f.by!==kw.p.id))
 await v.snap('light')
 await v.key('Slash')
 await wait(430)
 await v.snap('hand')
 await b.screenshot({path:v.out+'/cast.jpg',quality:94})
 await wait(1100)
 await mask.evaluate(el=>el.remove())
 await choose('rod','third')
 await choose('fork','second')
 await hide(a)
 await v.key('Slash')
 await wait(710)
 await v.snap('fire')
 await wait(1200)
 await choose('glint')
 await v.key('Slash')
 await b.waitForFunction(()=>kw.w.province.fields?.some(f=>f.lamp&&f.by!==kw.p.id))
 await wait(420)
 await v.snap('seam')
 console.log('Both players saw each other cast')
 // Move the camera party to open water for the figurehead inspection.
 await v.ask(`({world,p})=>{
   const b=[...world.active.values()].find(o=>o!==p)
   Object.assign(p.ship,{x:8500,z:120,active:true,yaw:0,speed:0,anchor:true})
   Object.assign(b.travel,{x:8495,z:109,y:0,yaw:2.09,pitch:.52})
   Object.assign(p.travel,{x:8494,z:112,y:0,yaw:1.57,pitch:.49})
 }`)
 await wait(1400)
 await v.face(1.57,.5)
 await wait(1300)
 await v.snap('tears')
 await b.screenshot({path:v.out+'/prow.jpg',quality:94})
 assert.deepEqual(v.errors,[])
}catch(e){
 await v.snap('failure')
 console.error(v.errors)
 throw e
}finally{await v.close()}
