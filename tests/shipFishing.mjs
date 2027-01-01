// K from the wheel, then the Xbox wheel and trigger at the same anchorage.
import assert from 'node:assert/strict'
import {friend} from './friend.mjs'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {yearStartFor} from '../shared/season.js'

let bed,mate
const v=await voyage('shipFishing',({p,w,world})=>{
 w.time=620;w.yearStart=yearStartFor(w.time,7,5)
 p.shipless=false;p.travel=null;p.atYard=false;p.district=''
 Object.assign(p.ship,{active:true,anchor:true,x:-21800,z:900,yaw:.4,speed:0,sail:0,canvas:0,grace:1e9,ambush:1e9})
 w.fleet.enemies=[]
 bed=world.atlas
},{width:1600,height:900,quality:'high',framed:true,init:fakePad})
const {key,frame,snap,state,until}=v,pad=thumbs(frame,snap)
const ready=()=>frame.waitForFunction(()=>kw.angling.active&&document.querySelector('#angling').dataset.phase==='ready',null,{timeout:4500})
async function check(name){
 const {player:p}=await until(s=>s.player.fishing?.phase==='wait',6500)
 const f=p.fishing
 assert.ok(p.ship.anchor&&f.rail)
 const d=bed.sounding(f.x,f.z)
 assert.equal(f.depth,d>.25?d:-bed.floor(f.x,0,f.z))
 assert.ok(Object.values(p.ship.ready).every(n=>n<=0))
 console.log(name,f.place,f.zone,'depth',f.depth,'cast',f.distance)
 await snap(name)
}
try{
 await until(s=>s.nav?.page==='helm')
 await wait(2400);await snap('anchor')
 await key('KeyK');await ready();await wait(720);await snap('ready')
 await key('Space',780);await check('keyboard')
 await key('KeyK');await wait(480)
 assert.equal(await frame.evaluate(()=>kw.angling.active),false)
 await pad.press('Left',160)
 if((await state()).nav.page!=='helm')await pad.press('B',170)
 await wait(400);await pad.lean('Fish');await ready()
 await pad.push('R',.52,0,380);await pad.press('RT',830)
 await check('controller')
 await pad.press('B',180);await ready();await wait(1800);await pad.press('B',180)
 await frame.waitForFunction(()=>!kw.angling.active&&kw.p.ship.anchor&&!kw.p.fishing,null,{timeout:3000})
 await snap('returned')
 // A second connection on this lake. Joining during a cast should
 // put the rod away on both clients before the helm changes hands.
 mate=await friend(v)
 const id=(await state()).player.id
 await key('KeyK');await ready();await key('Space',680)
 await mate.until((p,s)=>s.players.some(o=>o.id===id&&o.fishing?.rail&&o.fishing.phase==='wait'))
 mate.send('mate',{op:'join',id})
 await mate.until((p,s)=>p.ship.id===id&&!s.players.find(o=>o.id===id).fishing)
 await frame.waitForFunction(()=>!kw.angling.active&&kw.p.ship.anchor,null,{timeout:3000})
 await snap('boarded')
 await v.page.keyboard.press('Shift+KeyK')
 await until(s=>s.player.ship.wheel===mate.id&&s.nav.deck,3500)
 // There is no room to step sideways between the rails by the wheel.
 // Go down the steps, past the two guns, before heading to starboard.
 await v.page.keyboard.down('KeyW')
 try{await until(s=>s.nav?.deck?.z<1,4000)}finally{await v.page.keyboard.up('KeyW')}
 await key('KeyD',760);await until(s=>s.player.deckhand?.x>.68,3500)
 await key('KeyK');await ready();await key('Space',710);await check('quarterdeck')
 mate.send('navy',{op:'anchor'})
 await frame.waitForFunction(()=>!kw.p.ship.anchor&&!kw.angling.active&&!kw.p.fishing,null,{timeout:3500})
 await snap('underway')
 mate.send('navy',{op:'anchor'})
 await until(s=>s.player.ship.anchor,3500)
 mate.send('navy',{op:'wheel'})
 await until(s=>!s.player.ship.wheel,3500)
 await wait(400)
 await pad.press('A',180);await until(s=>!s.player.ship.anchor,3000)
 assert.deepEqual(v.errors,[])
} catch(e){
 console.log(await frame.evaluate(()=>[kw.mode,kw.angling.active,kw.p.fishing,kw.p.ship.anchor,document.getElementById('notices').innerText]))
 await snap('failed');throw e
} finally{mate?.close();await v.close()}
