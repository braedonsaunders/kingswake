// Two clients read the same fire. Load from the rack, build pressure,
// drive under steam and coast down to the hand drive on the last coal.
import assert from 'node:assert/strict'
import {voyage,known,pulse,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {vehicle} from '../shared/transport.js'
import {yearStartFor} from '../shared/season.js'
import {iceHeight} from '../shared/ice.js'
import {checkIce} from '../server/ice.js'

let id
const game=await voyage('ice-boiler',({world,w,p,ashore})=>{
 w.time=680;w.yearStart=yearStartFor(w.time,1,7);w.fleet.enemies=[]
 checkIce(world)
 const q=world.add('iris','Iris')
 p.shipless=q.shipless=false
 ashore(-21762.75,400,iceHeight,Math.PI/2)
 q.travel={...p.travel,x:-21757.25,yaw:-Math.PI/2}
 p.district=q.district=''
 id=++w.serial
 const v=vehicle(id,'steam',p.id,{x:-21760,z:400,y:iceHeight,yaw:0})
 w.province.vehicles[id]={...v,tier:12,onIce:true,fuel:0,articulation:0}
 ;(w.province.trunks??={})[id]={goods:{forgeCoal:10,wood:1,ore:1},lay:[],locked:true}
 w.clans=[{id:++w.serial,name:'Two',lead:p.id,with:[p.id,q.id],asked:[]}]
},{width:1280,height:760,init:fakePad,preload:'./tests/fightFixture.mjs',options:{controlHints:'always'}})
const {page,key,snap,until}=game,pad=thumbs(page,snap)
const ctx=await page.context().browser().newContext({viewport:{width:1280,height:760}})
try{
 await wait(700)
 await key('KeyE');await until(s=>s.travel?.ride===id,6000)
 await key('KeyI')
 await page.waitForSelector('[data-grid="side"] [aria-label*="charcoal"]',{timeout:6000})
 await snap('rack');await key('KeyI');await until(s=>s.mode==='play')
 const b=await ctx.newPage()
 b.on('pageerror',e=>{if(!/WebSocket closed without opened/.test(e.message))game.errors.push(e.message)})
 await b.addInitScript(pulse)
 await b.addInitScript(()=>localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true}))
 await known(b,page.url(),'Iris');await b.goto(page.url());await b.click('[data-do="continue"]')
 await b.waitForFunction(()=>window.kw?.mode==='play'&&document.getElementById('loading')?.hidden,null,{timeout:60000})
 await wait(500);await b.keyboard.press('KeyE')
 await b.waitForFunction(()=>kw.walker?.passenger===1,null,{timeout:6000})
 await page.bringToFront()
 await pad.down('LB',0);await wait(300);await pad.press('LB',180)
 for(const client of [page,b])await client.waitForFunction(id=>kw.w.province.vehicles[id].fuel===1800&&document.querySelector('#ride-ui').innerText.includes('Steam in'),id,{timeout:7000})
 await wait(500);await snap('raising')
 await pad.down('RT')
 await page.waitForFunction(id=>kw.w.province.vehicles[id].v>1.5,id,{timeout:5000})
 await game.ask('({w,arg})=>w.province.vehicles[arg].boilAt=w.time',id)
 for(const client of [page,b])await client.waitForFunction(id=>{const v=kw.w.province.vehicles[id];return v.v>4&&v.fuel<1800},id,{timeout:7000})
 await snap('steam')
 await game.ask('({w,arg})=>w.province.vehicles[arg].fuel=.2',id)
 await page.waitForFunction(id=>{const v=kw.w.province.vehicles[id];return !v.fuel&&v.v>=1.6&&v.v<=1.7},id,{timeout:13000})
 await pad.down('RT',0)
 assert.deepEqual(game.errors,[])
}catch(e){await snap('failed');throw e}
finally{await ctx.close();await game.close()}
