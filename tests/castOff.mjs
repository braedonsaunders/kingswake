// Sailing scripts use an existing sailor at Still Water. Brand new
// characters begin on the landing at Shanty Bay and have only a canoe.
import {offset} from '../shared/navy.js'
const state=page=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
const onFoot=page=>page.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).mode==='play',null,{timeout:90000})
export async function atPier(page,yard=false){
 await onFoot(page)
 await page.waitForSelector('#loading',{state:'hidden',timeout:60000})
 const {player,travel,district}=await state(page)
 if(player.shipless||!travel||district!=='west')throw Error('Start this run with the Still Water save from tests/sailors.js')
 if(yard)await page.keyboard.press('KeyN')
}
// Turn in small steps. A single large movement is discarded as a pointer
// lock jump, especially just after closing a conversation.
export async function face(page,yaw,pitch=0){
 for(let i=0;i<24;i++){
  const s=await state(page),q=s.travel,a=Math.atan2(Math.sin(yaw-q.yaw),Math.cos(yaw-q.yaw))
  if(Math.abs(a)<.015&&Math.abs(q.pitch-pitch)<.015)return
  const move=d=>Math.max(-100,Math.min(100,Math.round(d/(.000021*(s.sensitivity||100)))))
  await page.evaluate(([movementX,movementY])=>document.dispatchEvent(new PointerEvent('pointermove',{movementX,movementY})),[move(a),move(q.pitch-pitch)])
  await page.waitForTimeout(65)
 }
 throw Error('Could not face '+yaw+' at pitch '+pitch)
}
export async function castOff(page,v,watch=false){
 await page.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).travel?.aboard,null,{timeout:8000})
 if(!await page.evaluate(()=>!!document.pointerLockElement))await page.mouse.click(500,360)
 const s=(await state(page)).player.ship
 // Around the engine house and then up the stairs.
 if(s.hull==='alligator')for(const [x,z] of [[-1.8,3.5],[0,3.5],[0,5.5]]){
  const at=offset(s,x,z)
  await v.walk(at.x,at.z,{near:.29,t:4500})
 }
 else{
  // The ladder faces the wheel on the starter ship.
  await page.keyboard.down('KeyW')
  try{await page.waitForFunction(()=>/Cast off/.test(document.getElementById('prompt').textContent),null,{timeout:4500})}
  finally{await page.keyboard.up('KeyW')}
 }
 await page.keyboard.press('KeyE')
 await page.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).nav?.page==='helm')
 // Her own hands take her off the pier. What comes after begins when they are done.
 if(!watch)await page.waitForFunction(()=>window.render_game_to_text&&!JSON.parse(window.render_game_to_text()).player.ship.pilotage,null,{timeout:40000})
}
