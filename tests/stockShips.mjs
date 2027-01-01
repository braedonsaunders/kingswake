import assert from 'node:assert/strict'
import {voyage,known,wait,pulse} from './harness.mjs'
import {starts,placePlayer} from '../server/starts.js'
import {yearStartFor} from '../shared/season.js'
import {offset} from '../shared/navy.js'
import {checkIce} from '../server/ice.js'
process.env.VITE_DIAG='1'
let s
const game=await voyage('stock-ship',({world,w,p})=>{
 const point=starts.get('stalls'),r=world.add('iris','Iris')
 w.time=point.time;w.yearStart=yearStartFor(w.time,7,9);checkIce(world)
 placePlayer(world,p,0,point);placePlayer(world,r,1,point)
 s={x:p.ship.x,z:p.ship.z,yaw:p.ship.yaw}
},{width:1600,height:950,quality:'high'})
const {page:a,snap,key,until}=game
const ctx=await a.context().browser().newContext({viewport:{width:1600,height:950}}),b=await ctx.newPage()
async function angle(x,y,z,u,v,w){
 const eye=offset(s,x,z),at=offset(s,u,w)
 await b.evaluate(([eye,y,at,v])=>{
  kw.night.pose=cam=>{
   cam.position.set(eye.x,y,eye.z)
   cam.lookAt(at.x,v,at.z);return false
  }
 },[eye,y,at,v])
}
const see=name=>b.screenshot({path:game.out+'/'+name+'.jpg',quality:94})
try{
 await until(s=>s.prompt.includes('Load 4'))
 b.on('pageerror',e=>{if(!/WebSocket closed without opened/.test(e.message))game.errors.push(e.message)})
 await b.addInitScript(pulse)
 await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'high',mute:true})})
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]')
 await b.waitForFunction(()=>window.kw?.mode==='play'&&document.getElementById('loading')?.hidden,null,{timeout:60000})
 await b.waitForFunction(()=>kw.players.some(p=>p.flock?.heads.every(h=>kw.scenery.getObjectByName('Sheep · '+h.id)?.children.some(b=>b.isSkinnedMesh&&b.visible))),null,{timeout:45000})
 await b.keyboard.press('F2')
 await angle(-10.2,4.35,-5.4,-5.8,2.1,.1)
 await wait(600);await see('quay')
 await a.bringToFront()
 if(!await a.evaluate(()=>!!document.pointerLockElement))await a.mouse.click(700,380)
 await key('KeyE')
 await until(s=>s.player.ship.stalls?.moving==='on')
 await b.waitForFunction(()=>kw.scenery.getObjectByName('Deck stalls')?.visible,null,{timeout:9000})
 await wait(1800);await see('plank')
 await until(s=>s.player.ship.stalls&&!s.player.ship.stalls.moving)
 await angle(-4.1,4.85,-5.5,-2.2,2.45,.1)
 await wait(1200);await see('stalls')
 await snap('aboard')
 await key('KeyE')
 await until(s=>s.player.ship.stalls?.moving==='off')
 await angle(-8.9,3,-5,-5.6,2.1,.1)
 await wait(3450);await see('ashore')
 await until(s=>s.player.flock?.heads.length===4)
 await b.waitForFunction(()=>kw.players.some(p=>p.flock?.heads.length===4&&!p.ship.stalls))
 assert.deepEqual(game.errors,[])
 console.log('Both players saw four sheep cross both ways.')
}catch(e){
 await snap('failed');const state=await game.state()
 console.error(game.errors,state.prompt,state.travel,state.player.ship.stalls?.moving)
 throw e
}finally{try{await ctx.close()}finally{await game.close()}}
