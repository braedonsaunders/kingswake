// Run through the shared browser queue. Two real logins to the same card.
import assert from 'node:assert/strict'
import {voyage,known,pulse,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {starts,placePlayer} from '../server/starts.js'
import {district} from '../shared/streets.js'
import {bearing,offset} from '../shared/navy.js'
import {quaysNear} from '../shared/traffic.js'
process.env.VITE_DIAG='1'
const id=process.argv[2]||'plank',card=starts.get(id)
let ids,eye,aim,ship
const v=await voyage('firstEvening',({w,p,world})=>{
 w.time=card.time
 for(const [i,o] of [p,world.add('iris','Iris')].entries())placePlayer(world,o,i,card)
 const c=world.atlas,port=c.ports.find(o=>o.id===(id==='brig'?'crown':'powder')),d=district(c.source,port)
 ship=p.ship
 if(id==='brig')assert.ok(ship.port==='crown'&&!ship.waiting&&p.district==='crown')
 ids=quaysNear(c,port.x,port.z,250).map(o=>o.id)
 eye=id==='plank'?d.world(43,117):d.world(25,52)
 aim=id==='plank'?d.world(6,78):d.world(8,31)
},{width:1600,height:900,quality:'balanced',options:{chosenFor:'benchmark',god:true},preload:'./tests/fightFixture.mjs'})
const a=v.page,watch=()=>v.ask('({world,w})=>[w.time,...[...world.active.values()].map(o=>[o.id,o.district,o.travel?.deck,o.travel?.aboard,o.travel?.swim,o.ship.hull,o.ship.port,o.ship.waiting,o.ship.active,o.ship.wheel,o.ship.pilotage?.kind])]')
try{
 const ctx=await a.context().browser().newContext({viewport:{width:1280,height:720}}),b=await ctx.newPage()
 b.on('pageerror',err=>{if(err.message!=='WebSocket closed without opened.')v.errors.push(err.message)})
 await b.addInitScript(pulse);await b.addInitScript(fakePad)
 await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'low',chosenFor:'benchmark',mute:true})})
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]')
 await b.waitForFunction(()=>window.kw?.mode==='play'&&document.getElementById('loading').hidden,null,{timeout:90000})
 console.log('Two logins',await watch())
 const pad=thumbs(b,v.snap)
 await pad.down('A',0)
 await a.bringToFront()
 await a.waitForFunction(ids=>ids.every(id=>kw.traffic?.live.get(id)?.rig?.root.visible),ids,{timeout:30000})
 console.log('Five loading ships',ids,await watch())
 if(id==='plank'){
  await v.ask('({w,arg})=>{w.time=arg}',card.time+2)
  await wait(1300)
 }
 if(process.env.CARD){
  await a.keyboard.press('F4');await wait(700)
  const hide=await a.addStyleTag({content:'body > *:not(#game){visibility:hidden!important}'})
  await a.evaluate(o=>Object.assign(kw.walker,o),{...eye,y:id==='plank'?14:9,yaw:bearing(eye,aim),pitch:-.26})
  await wait(2000);await v.snap(id)
  await hide.evaluate(e=>e.remove());await a.keyboard.press('F4');await wait(1350)
 }
 await v.snap('gangway')
 console.log('pier',await a.evaluate(()=>[kw.mode,kw.walker.x,kw.walker.z,document.querySelector('#prompt')?.textContent]))
 if(id==='plank'){
  await v.key('KeyE',120)
  await b.bringToFront();await pad.press('X',190);await wait(1100)
  console.log('boarding',await watch())
  await a.bringToFront()
  await v.until(o=>o.travel?.deck,7000)
  await v.key('KeyW',350);await wait(500);await v.snap('aboard')
  const [,left,right]=await watch()
  assert.ok(left[2]?.id&&left[2]?.id===right[2]?.id&&!left[4]&&!right[4])
 }
 if(id==='brig'){
  // Hold W and turn the camera at each corner. Release on the frame
  // that the captain reaches each mark, even with the browser under load.
  const walk=async route=>{
   const points=route.map(([x,z])=>offset(ship,x,z))
   await a.evaluate(points=>{
    window.leg={points,at:0}
    function steer(){
     const q=kw.walker,o=leg.points[leg.at]
     if(!q||!o)return
     const d=Math.hypot(o.x-q.x,o.z-q.z)
     if(d<.24){
      if(++leg.at===leg.points.length){
       dispatchEvent(new KeyboardEvent('keyup',{key:'w',code:'KeyW'}))
       return
      }
      return steer()
     }
     q.yaw=Math.atan2(o.x-q.x,q.z-o.z)
     requestAnimationFrame(steer)
    }
    steer()
   },points)
   await a.keyboard.down('KeyW')
   try{await a.waitForFunction(()=>leg.at===leg.points.length,null,{timeout:14000})}
   finally{await a.keyboard.up('KeyW')}
   await wait(500)
  }
  await walk([[-1.14,-6.6],[-.96,-6],[-.96,1.77],[-.86,5.42],[-.86,8.04],[-.34,9.08]])
  await b.bringToFront()
  console.log('friend',await b.evaluate(()=>document.querySelector('#prompt')?.textContent))
  await pad.press('X',220)
  await b.waitForFunction(()=>kw.walker?.aboard,null,{timeout:7000})
  await a.bringToFront()
  await v.face(ship.yaw+Math.PI,-.26)
  await wait(500);await v.snap('wheel')
  console.log('wheel',await a.evaluate(()=>document.querySelector('#prompt')?.textContent))
  await v.key('KeyE')
  await v.until(o=>o.nav?.page==='helm',10000)
  await wait(7400);await v.snap('out')
  await v.until(o=>!o.player.ship.pilotage,44000)
  await b.bringToFront()
  await b.keyboard.press('Shift+KeyK')
  await b.waitForFunction(()=>kw.p.ship.wheel===kw.p.id,null,{timeout:7000})
  await b.screenshot({path:v.out+'/relief.jpg',quality:92})
  await b.keyboard.press('KeyX')
  await wait(600)
  const fired=await v.ask('({p,w})=>{const s=p.ship;s.hp-=20;return s.ready.deck>w.time}')
  assert.ok(fired)
  await b.keyboard.press('KeyR');await wait(650)
  assert.ok(await v.ask('({p})=>p.ship.repair>0'))
  await a.bringToFront()
  await a.keyboard.press('Shift+KeyK')
  await v.until(o=>!o.player.ship.wheel,6000)
  await v.key('Space');await wait(1500);await v.snap('anchor')
 }
 assert.deepEqual(v.errors,[])
 console.log('Finished',await watch())
} catch(e){
 console.log(v.errors.slice(0,3),await watch(),await a.evaluate(()=>[window.leg?.at,kw.walker?.x,kw.walker?.z,kw.walker?.y,kw.mode,document.querySelector('#prompt')?.textContent]));await v.snap('failure');throw e
} finally {await v.close()}
