import assert from 'node:assert/strict'
import {voyage,known,wait,pulse} from './harness.mjs'
import {starts,placePlayer} from '../server/starts.js'
import {yearStartFor} from '../shared/season.js'
import {checkIce} from '../server/ice.js'

process.env.VITE_DIAG='1'
let x,z
const game=await voyage('flocks',({world,w,p})=>{
 const point=starts.get('flock'),r=world.add('iris','Iris')
 w.time=point.time;w.yearStart=yearStartFor(w.time,point.month,9);checkIce(world)
 placePlayer(world,p,0,point);placePlayer(world,r,1,point)
 const b=w.province.builds.find(o=>o.kind==='sheepfold')
 x=b.x;z=b.z
},{width:1600,height:950,quality:'high'})
const {page:a,until,key,snap}=game
const lock=async page=>{if(!await page.evaluate(()=>!!document.pointerLockElement))await page.mouse.click(700,380)}
const visible=()=>kw.players.some(p=>p.flock?.heads.length===6&&p.flock.heads.every(h=>{
 const g=kw.scenery.getObjectByName('Sheep · '+h.id)
 return g?.visible&&g.children.some(b=>b.isSkinnedMesh&&b.visible)
}))
try{
 await a.waitForFunction(visible,null,{timeout:60000})
 await a.waitForFunction(()=>kw.scenery.getObjectByName('Dog · Bracken')?.children.some(o=>o.isSkinnedMesh&&o.visible))
 await key('F2')
 await a.evaluate(([x,z])=>{
  window.savedPose=kw.night.pose
  kw.night.pose=cam=>{
   cam.position.set(x-3.4,1.44,z+36.7)
   cam.lookAt(x-.19,.64,z+41.5);return false
  }
 },[x,z])
 await wait(1150)
 await snap('flock')
 await a.evaluate(()=>{kw.night.pose=window.savedPose})
 await key('F2')
 const ctx=await a.context().browser().newContext({viewport:{width:1280,height:760}}),b=await ctx.newPage()
 b.on('pageerror',e=>{if(!/WebSocket closed without opened/.test(e.message))game.errors.push(e.message)})
 await b.addInitScript(pulse)
 await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]')
 await b.waitForFunction(()=>window.kw?.mode==='play'&&document.getElementById('loading')?.hidden,null,{timeout:60000})
 await b.waitForFunction(visible,null,{timeout:60000})
 await lock(a);await key('Backslash')
 await until(s=>!s.player.companion.wait)
 await game.walk(x,z+42.15,{near:.38})
 await b.waitForFunction(z=>kw.players.some(p=>p.flock?.heads.some(h=>h.z<z+40)),z)
 await b.screenshot({path:game.out+'/from-iris.jpg',quality:92})
 await lock(a)
 await game.walk(x,z+7.64,{near:.58,t:55000})
 await game.face(0,-.24)
 await wait(1700)
 await snap('gate')
 await until(s=>s.prompt.includes('Sheepfold'),5000)
 await key('KeyE')
 const fold=a.getByRole('button',{name:'Fold the flock'})
 await fold.click({timeout:6500})
 await until(s=>!s.player.flock)
 await b.waitForFunction(()=>kw.w.province.builds.some(o=>o.kind==='sheepfold'&&o.herd?.n===6)&&kw.players.every(p=>!p.flock))
 await wait(1200)
 await snap('home')
 await key('KeyE')
 await a.getByRole('button',{name:'Drive 6 out on foot'}).click({timeout:6000})
 await until(s=>s.player.flock?.heads.length===6)
 await b.waitForFunction(visible)
 await ctx.close()
 assert.deepEqual(game.errors,[])
 console.log('Iris saw six outside, six folded and six leave again. The dog answered the whistle.')
}catch(e){
 await snap('failed')
 const s=await game.state()
 console.error(game.errors,s.mode,s.prompt,s.travel,JSON.stringify(s.player.flock))
 throw e
}finally{await game.close()}
