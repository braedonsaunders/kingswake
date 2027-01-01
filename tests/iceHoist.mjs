// A captain on the Ironclad's foredeck and a second client on the ice.
import assert from 'node:assert/strict'
import {voyage,known,wait,pulse} from './harness.mjs'
import {offset,vessel} from '../shared/navy.js'
import {yearStartFor} from '../shared/season.js'
import {iceHeight} from '../shared/ice.js'
import {vehicle} from '../shared/transport.js'
import {iceBerth} from '../shared/iceBerth.js'
import {hullPlan} from '../shared/hullDeck.js'
import {checkIce} from '../server/ice.js'

const berth=iceBerth('liner','steam')
let id
const game=await voyage('ice-hoist',({p,world,w})=>{
 w.time=680;w.yearStart=yearStartFor(w.time,1,7);checkIce(world);w.fleet.enemies=[]
 const guest=world.add('iris','Iris'),s=p.ship
 p.shipless=guest.shipless=false;p.atYard=guest.atYard=false;p.district=guest.district=''
 const pier={id:'west',x:-21760,z:400,yaw:0}
 Object.assign(s,vessel(p.id,pier,'liner'),{active:false,waiting:true,anchor:true})
 const deck=hullPlan(s.hull),x=1.23,z=-9.7
 p.travel={...offset(s,x,z),y:deck.floors(x,z,0)[0][0],yaw:1.58,pitch:.06,steps:0,aboard:true}
 guest.travel={...offset(s,18,z+7),y:iceHeight,yaw:-1.07,pitch:.12,steps:0}
 const v=vehicle(++w.serial,'steam',p.id,{...offset(s,10,berth.z),y:iceHeight,yaw:s.yaw})
 id=v.id;v.tier=12;v.onIce=true
 v.hut={id:++w.serial,rig:'steam',hx:1.9,hz:2.8,bolted:false,kind:'iceHut',owner:p.id,x:0,y:iceHeight,z:0,furniture:[]}
 w.province.vehicles[id]=v
},{width:1550,height:920,quality:'high'})
const {page,key,snap,out}=game
const ctx=await page.context().browser().newContext({viewport:{width:1550,height:920}})
try{
 const b=await ctx.newPage()
 b.on('pageerror',e=>{if(!/WebSocket closed without opened/.test(e.message))game.errors.push(e.message)})
 await b.addInitScript(pulse)
 await b.addInitScript(()=>localStorage.kwOptions=JSON.stringify({quality:'high',mute:true}))
 await known(b,page.url(),'Iris');await b.goto(page.url());await b.click('[data-do="continue"]')
 await b.waitForFunction(()=>window.kw?.mode==='play'&&document.getElementById('loading')?.hidden,null,{timeout:70000})
 await b.keyboard.press('F2')
 await b.evaluate(()=>{
  kw.night.pose=cam=>{
   cam.position.set(-21739,10.4,398)
   cam.lookAt(-21755,3,390);return false
  }
 })
 const see=async name=>{
  await b.screenshot({path:out+'/'+name+'.jpg',quality:94})
 }
 async function order(op){
  await page.bringToFront();await key('KeyO')
  await page.locator('[data-wk="'+op+':'+id+'"]').first().click({timeout:5000})
 }
 await wait(900);await see('before')
 await order('hoist')
 await page.waitForFunction(()=>kw.p.ship.iceLoad?.motion?.progress>.265,null,{timeout:8000})
 await see('swing')
 await page.waitForFunction(()=>kw.p.ship.iceLoad&&!kw.p.ship.iceLoad.motion,null,{timeout:8000})
 await wait(700);await see('lashed')
 await page.evaluate(()=>{
  window.normalCamera=kw.night.pose
  kw.night.pose=cam=>{
   cam.position.set(-21753,6.6,395.6)
   cam.lookAt(-21758.7,5.18,390);return false
  }
 })
 await key('F2');await wait(650);await snap('deck')
 await page.evaluate(()=>kw.night.pose=window.normalCamera)
 await key('F2')
 await b.waitForFunction(()=>kw.scenery.getObjectByName('Ice tackle')?.visible,null,{timeout:6000})
 await order('lower')
 await page.waitForFunction(id=>!kw.p.ship.iceLoad&&kw.w.province.vehicles[id]?.onIce,id,{timeout:10000})
 await wait(750);await see('down')
 assert.equal(await b.evaluate(id=>kw.w.province.vehicles[id]?.id,id),id)
 assert.deepEqual(game.errors,[])
 console.log('Two views, one hoist, returned rig',id)
}catch(e){
 await snap('failed').catch(()=>{})
 console.error(await page.evaluate(()=>[kw.walker?.aboard,kw.p.ship.uid,kw.p.ship.iceLoad,kw.p.ship.waiting]))
 throw e
}finally{try{await ctx.close()}finally{await game.close()}}
