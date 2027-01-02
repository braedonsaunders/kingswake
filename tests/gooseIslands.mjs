// Two hands at the stern. Follow both clients as Sunday clears the sill.
import assert from 'node:assert/strict'
import {voyage,known,wait,pulse} from './harness.mjs'
import {starts,placePlayer} from '../server/starts.js'
import {yearStartFor} from '../shared/season.js'
import {checkIce} from '../server/ice.js'
import {slip,deckY} from '../shared/longSlip.js'

const game=await voyage('goose-islands',({p,world,w})=>{
 const point=starts.get('sunday'),friend=world.add('iris','Iris')
 w.time=point.time;w.yearStart=yearStartFor(w.time,7,9);checkIce(world)
 w.clans=[{id:++w.serial,name:'Two hands',lead:p.id,with:[p.id,friend.id],asked:[]}]
 placePlayer(world,p,0,point)
 placePlayer(world,friend,1,point)
},{width:1600,height:940,quality:'high'})
const {page,snap,key}=game
let ctx
async function view(name,x,y,z,u,v,r){
 await page.evaluate(({x,y,z,u,v,r,X,Z})=>{
  kw.night.pose=cam=>{
   cam.position.set(X+x,y,Z+z);cam.lookAt(X+u,v,Z+r)
   return false
  }
 },{x,y,z,u,v,r,X:slip.x,Z:slip.z})
 await wait(1500)
 await snap(name)
}
try{
 ctx=await page.context().browser().newContext({viewport:{width:1024,height:640}})
 const b=await ctx.newPage()
 b.on('pageerror',e=>{if(!/WebSocket closed/.test(e.message))game.errors.push(e.message)})
 await b.addInitScript(pulse)
 await b.addInitScript(()=>localStorage.kwOptions=JSON.stringify({quality:'low',mute:true}))
 await known(b,page.url(),'Iris');await b.goto(page.url());await b.click('[data-do="continue"]')
 await b.waitForFunction(()=>window.kw?.mode==='play'&&document.getElementById('loading')?.hidden&&kw.players.length===2,null,{timeout:70000})
 await page.bringToFront()
 const resume=page.locator('#dialog [data-do="resume"]')
 if(await resume.isVisible())await resume.click()
 await page.waitForFunction(()=>kw.mode==='play'&&kw.players.length===2)
 await key('F2')
 await view('water',51,2.6,126,-5,8,43)
 await view('planks',24,5.2,84,-10,6.9,67)
 await view('stern',-4,14.5,36,-11,11.5,47)
 await page.evaluate(()=>kwSend('job',{op:'step',id:'sunday.launch',rev:kw.p.jobs.rev}))
 for(const tab of [page,b])await tab.waitForFunction(()=>kw.p.jobs.open['sunday.launch']?.s===3,null,{timeout:10000})
 await view('launch',32,5,111,-9,7,65)
 await view('inside',-18,9.7,-34.5,3,8.7,-34.5)
 await view('mess',16.5,5.94,-16,12,5.5,-12)
 await view('landing',15,8,6,-3,5,-16)
 for(const tab of [page,b]){
  await tab.waitForFunction(z=>kw.walker.z>z,slip.z+126,{timeout:35000})
  const y=await tab.evaluate(()=>kw.walker.y)
  assert.ok(Math.abs(y-(deckY-4.35))<.15,'deck height '+y)
 }
 await view('sunday',-65,5,153,-27,8,110)
 await view('afloat',25,3.6,169,-10,4,147)
 await view('quay',50,2.4,112,0,7,39)
 await view('boat',15,2.6,39,6,1.5,27)
 assert.deepEqual(game.errors,[])
}catch(e){
 await snap('failed').catch(()=>{})
 console.error((await game.state()).travel,game.errors)
 throw e
}finally{try{await ctx?.close()}finally{await game.close()}}
