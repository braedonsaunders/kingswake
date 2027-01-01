// Sail from the same card, sign on and lower with one controller and one keyboard.
import assert from 'node:assert/strict'
import {voyage,known,pulse,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {starts,placePlayer} from '../server/starts.js'
process.env.VITE_DIAG='1'
const v=await voyage('jolly',({w,p,world})=>{
 const card=starts.get('jolly')
 w.time=card.time
 for(const [i,o] of [p,world.add('iris','Iris')].entries())placePlayer(world,o,i,card)
},{width:1600,height:900,quality:'balanced',options:{chosenFor:'benchmark'},preload:'./tests/fightFixture.mjs',before:async page=>{
 await page.route('**/src/navy.js*',async route=>{
  const reply=await route.fetch()
  await route.fulfill({response:reply,body:(await reply.text()).replace('if(active&&g.scope.aloft',`
   if(window.overSide){
    const root=marks.get(s.id).model.root
    camera.position.copy(root.localToWorld(new T.Vector3(-15,4.1,10)))
    camera.lookAt(root.localToWorld(new T.Vector3(-3.6,2.55,4.3)))
    camera.fov=42
   }
   if(active&&g.scope.aloft`)})
 })
}})
try{
 const a=v.page,ctx=await a.context().browser().newContext({viewport:{width:1440,height:810}}),b=await ctx.newPage()
 b.on('pageerror',err=>{if(err.message!=='WebSocket closed without opened.')v.errors.push(err.message)})
 await b.addInitScript(pulse);await b.addInitScript(fakePad)
 await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'low',chosenFor:'benchmark',mute:true})})
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]')
 await b.waitForFunction(()=>window.kw?.mode==='nav'&&document.getElementById('loading').hidden,null,{timeout:90000})
 const pad=thumbs(b,v.snap)
 await v.ask(`({world,p})=>{
  const friend=[...world.active.values()].find(o=>o!==p)
  world.action(friend,{type:'mate',op:'join',id:p.id})
  p.ship.crew=1
  if(friend.ship!==p.ship)throw Error('Failed to sign on')
 }`)
 await b.waitForFunction(()=>kw.p.deckhand,null,{timeout:10000})
 await pad.down('A',0)
 await a.bringToFront()
 await v.until(o=>o.nav?.interaction==='lower',12000)
 await v.snap('offer')
 await a.keyboard.press('f')
 await b.bringToFront()
 await b.waitForFunction(()=>document.body.innerText.includes('Take the other line'),null,{timeout:8500})
 await wait(400)
 await b.screenshot({path:v.out+'/second.jpg',quality:92})
 const hide=await a.addStyleTag({content:'body > *:not(#game){visibility:hidden!important}'})
 await a.evaluate(()=>window.overSide=true)
 await pad.press('X',190)
 await a.bringToFront()
 await a.waitForFunction(()=>kw.p.ship.davits?.at!=null&&kw.w.time-kw.p.ship.davits.at>2.1,null,{timeout:7000})
 await v.snap('falls')
 await hide.evaluate(e=>e.remove())
 for(const [seat,page] of [a,b].entries()){
  await page.bringToFront()
  await page.waitForFunction(seat=>kw.walker?.row?.startsWith('jolly.')&&kw.walker.seat===seat,seat,{timeout:16000})
  await wait(950)
  await page.screenshot({path:v.out+'/boat-'+seat+'.jpg',quality:92})
  assert.deepEqual(await page.evaluate(()=>[...kw.safe.seen]),[])
 }
 await a.bringToFront()
 const z=await a.evaluate(()=>kw.walker.z)
 await a.keyboard.down('w');await wait(3700);await a.keyboard.up('w')
 await b.bringToFront()
 await b.waitForFunction(z=>kw.walker.z<z-2,z,{timeout:8000})
 assert.deepEqual(v.errors,[])
 console.log('Both lines, both seats, rowing together')
}catch(err){
 console.error(v.errors.slice(0,3),await v.ask('({world})=>[...world.active.values()].map(o=>[o.id,o.ship.id,o.ship.davits,o.travel?.row,o.travel?.seat])'))
 await v.snap('failure');throw err
}finally{await v.close()}
