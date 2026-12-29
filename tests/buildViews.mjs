// Active save, stock and collision checks go through the real game server.
import {voyage,wait} from './harness.mjs'
import assert from 'node:assert/strict'

import {nearbyGrove} from '../shared/grove.js'
import {fakePad,thumbs} from './gamepad.mjs'
let deck
const v=await voyage('build-views',({world,w,p,ashore})=>{
 world.action(p,{type:'expedition',op:'land',port:'west'})
 p.first={s:3};w.time=700
 Object.assign(p.goods,{wood:100,stone:40,ore:20})
 ashore(-21000,383);p.district=''
 // A cleared building lot. The server still checks the actual footprint.
 for(const n of nearbyGrove(world.atlas.source,-21010,378,18))if(n.type==='rock')w.province.felled[n.id]=w.time+600
 for(const i of [0,-1,1])world.action(p,{type:'expedition',op:'plan',kind:'deck',x:-21010+3*i,z:383,r:i+1,rise:i?0:5,trestle:true,tie:w.province.builds[0]?.id})
 for(let i=0;i<230;i++)world.tick()
 assert.equal(w.province.builds.length,3)
 deck=w.province.builds[0]
 assert(deck.done)
 Object.assign(p.travel,{x:deck.x+.18,z:deck.z+.63,y:deck.y})
},{options:{god:true},init:fakePad})
const {page,key,state,snap,until}=v
const click=async button=>{await page.mouse.down({button});await page.mouse.up({button})}
const shot=async n=>{
 await wait(300)
 const s=await state()
 console.log(n,s.mode,s.survey?.house?.kind||s.survey?.kind,s.survey?.house?.target?.label||s.survey?.ghost,s.survey?.error)
 await snap(n)
 return s
}
const panels=s=>s.outposts.find(o=>o.id===deck.id).joinery||{}
const active=s=>s.survey?.house?.target?.action
const aim=async (yaw,pitch)=>{
 for(let i=0;i<6;i++){
  await v.face(yaw,pitch)
  if(Math.abs((await state()).travel.pitch-pitch)<.02)break
 }
 await wait(180)
}
const pick=k=>page.locator('#planner [data-do="'+k+'"]').last().click({timeout:4000})
try{
 await wait(1300)
 // Start on foot with an Xbox pad. Build half a bay without touching a key.
 const pad=thumbs(page,snap)
 const {press,push,down,lean}=pad
 await press('A')
 await press('Down')
 assert.equal((await shot('pad-open')).survey.first,true)
 await press('R3')
 await press('LB')
 const aerial=(await shot('pad-aerial')).survey
 assert.equal(aerial.first,false)
 assert.equal(aerial.kind,'deck')
 await press('LB')
 const group=()=>page.locator('#planner .hold-tabs .active').innerText()
 assert.match(await group(),/safety/i)
 const before=(await state()).survey.kind
 await press('Right')
 assert.notEqual((await state()).survey.kind,before)
 await press('Left')
 assert.equal((await state()).survey.kind,before)
 await press('LB');await press('LB');await press('LB')
 assert.match(await group(),/homes/i)
 await shot('pad-homes')
 for(let i=0;i<5;i++)await press('RB')
 await press('R3')
 await until(s=>s.survey?.first)
 await lean('Window')
 await press('Left')
 const start=await shot('pad-window')
 assert.equal(active(start).mat,'lime')
 assert.equal(active(start).slot,'e01')
 await press('L3')
 await down('LT');await push('R',.65,.04,220);await push('L',.48,0,160);await down('LT',0)
 const pinned=await shot('pad-pinned')
 assert.equal(pinned.survey.pin.id,deck.id)
 assert(pinned.travel.x>start.travel.x&&pinned.travel.yaw>start.travel.yaw)
 await press('Right')
 assert.match((await state()).survey.error,/upper floor/)
 await press('Right')
 await press('RT')
 const fitted=await until(s=>panels(s).e01?.kind==='window')
 assert.equal(fitted.player.goods.wood,start.player.goods.wood-2)
 assert.equal(fitted.player.goods.stone,start.player.goods.stone-1)
 await press('RB')
 await press('Down')
 assert.equal(active(await shot('pad-copy')).kind,'window')
 await down('Up')
 const removing=await shot('pad-strip')
 assert.equal(removing.survey.remove?.slot,'e01')
 assert(panels(removing).e01)
 await wait(540);await down('Up',0)
 await until(s=>!panels(s).e01)
 await press('View')
 await shot('pad-menu')
 assert.equal(await pad.at(),'join-tool-window')
 await press('RB');await press('RB')
 await shot('pad-page')
 await press('Right')
 assert.equal(await pad.at(),'choose-cottage')
 await press('A')
 await press('X')
 await press('L3')
 const site=(await state()).survey.pin
 await press('Left')
 const plan=await shot('pad-prefab')
 assert.equal(plan.survey.ghost.x,site.x-.5)
 assert.equal(plan.survey.kind,'cottage')
 assert.equal(plan.survey.r,1)
 assert.equal(plan.survey.error,'')
 await press('RT')
 const placed=await until(s=>s.outposts.some(b=>b.kind==='cottage'))
 const cottage=placed.outposts.find(b=>b.kind==='cottage')
 const survey=await shot('pad-blueprint')
 assert.equal(survey.survey.remove.done,false)
 assert.equal(survey.survey.remove?.id,cottage.id)
 await press('Up')
 await until(s=>!s.outposts.some(b=>b.id===cottage.id))
 await lean('Railing')
 await press('R3')
 const top=await shot('pad-panel')
 assert(!top.survey.first)
 assert.equal(active(top).kind,'rail')
 await press('A')
 await until(s=>s.outposts.some(o=>Object.values(o.joinery||{}).some(p=>p.kind==='rail')))
 const rail=await shot('pad-rail')
 assert(rail.survey.remove?.slot)
 await press('Up',960)
 await until(s=>!s.outposts.some(o=>Object.values(o.joinery||{}).some(p=>p.kind==='rail')))
 await press('B')
 await until(s=>s.mode==='play')

 // Switch to keyboard and mouse. Replace, copy, rotate and remove a panel.
 await page.keyboard.press('Shift+b')
 await until(s=>s.survey?.first)
 await aim(0,-.09)
 await key('Digit3');await key('KeyQ')
 const window=await shot('window')
 assert.equal(active(window).slot,'e01')
 await click('left')
 await until(s=>panels(s).e01?.kind==='window')
 await key('Digit4')
 await click('middle')
 await until(s=>active(s)?.kind==='window')
 await key('Digit2');await until(s=>active(s)?.kind==='wall')
 await click('left')
 await until(s=>panels(s).e01?.kind==='wall')
 await key('KeyF');await key('KeyR')
 await until(s=>active(s)&&active(s).slot!=='e01')
 await key('KeyF')
 await until(s=>s.survey.remove?.slot==='e01')
 await page.keyboard.down('KeyX');await wait(950);await page.keyboard.up('KeyX')
 await until(s=>!panels(s).e01)
 await key('Digit8')
 await aim(0,.98)
 assert.equal(active(await shot('upper-floor')).slot,'loft')
 await click('left')
 await until(s=>panels(s).loft?.kind==='loft')
 await key('Digit3');await key('KeyE')
 await aim(0,.73)
 assert.equal(active(await shot('upper-wall')).slot,'e11')
 await click('left')
 await until(s=>panels(s).e11?.kind==='window')
 await aim(Math.PI,-1.09)
 await key('Digit1');await key('KeyT')
 const next=await shot('extend')
 assert.equal(next.survey.site.tied,true)
 assert.equal(next.survey.ghost.tie,deck.id)
 await click('left')
 await until(s=>s.outposts.some(b=>b.tie===deck.id&&b.z>deck.z))
 await click('right')
 await until(s=>s.survey.palette)
 await pick('choose-wall');await pick('choose-watchtower')
 await aim(Math.PI,-.02)
 const tower=await shot('tower')
 assert.equal(tower.survey.kind,'watchtower')
 assert.equal(tower.survey.error,'')
 await click('left')
 await until(s=>s.outposts.some(b=>b.kind==='watchtower'))
 await key('KeyV')
 assert.equal((await shot('aerial')).survey.error,'')
 await pick('house');await pick('join-tool-gable')
 await wait(350)
 const roof=await shot('roof')
 assert.equal(active(roof).kind,'gable')
 // Press without a preceding hover, then move before the next render.
 await page.evaluate(({mx,my})=>{
  const el=document.elementFromPoint(mx,my)
  for(const type of ['mousedown','mouseup'])el.dispatchEvent(new MouseEvent(type,{clientX:mx,clientY:my,button:0,bubbles:true}))
  el.dispatchEvent(new PointerEvent('pointermove',{clientX:497,clientY:87,bubbles:true}))
 },roof.survey)
 await until(s=>s.outposts.some(b=>b.joinery?.roof?.kind==='gable'))
 await pick('choose-wall');await pick('choose-beacon')
 for(const x of [1260,490,1180,1090,500]){
  await page.mouse.move(x,420);await wait(280)
  if(!(await state()).survey.error){await page.mouse.click(x,420);break}
 }
 await shot('aerial-prefab')
 await until(s=>s.outposts.some(b=>b.kind==='beacon'))
 // A freestanding chest needs no town, in either view.
 await pick('choose-smallChest');await pick('choose-largeChest')
 await page.mouse.move(820,630)
 for(let i=0;i<5;i++)await page.mouse.wheel(0,120)
 await wait(380)
 for(const [x,y] of [[1030,680],[650,190],[945,330],[1110,305],[520,595],[800,710]]){
  await page.mouse.move(x,y);await wait(260)
  if(!(await state()).survey.error){await shot('large-chest');await page.mouse.click(x,y);break}
 }
 await until(s=>s.outposts.some(b=>b.kind==='largeChest'&&b.locked===false))
 await key('KeyV');await until(s=>s.survey.first)
 await click('right');await until(s=>s.survey.palette)
 await pick('choose-smallChest')
 for(const yaw of [1.55,-1.6,-.8,2.4]){
  await aim(yaw,-.46)
  if(!(await state()).survey.error){await shot('small-chest');await click('left');break}
 }
 await until(s=>s.outposts.some(b=>b.kind==='smallChest'&&b.locked===false))
 // Reclaim a whole finished bay, even when a prefab is selected.
 const scene=await state(),q=scene.travel,side=scene.outposts.find(b=>b.kind==='deck'&&b.x>deck.x)
 await aim(Math.atan2(side.x-q.x,q.z-side.z),-.52)
 await until(s=>s.survey.remove?.id===side.id)
 await page.keyboard.down('Delete')
 const bay=await shot('remove-finished')
 assert(bay.survey.remove.refund.wood>0)
 await wait(620);await page.keyboard.up('Delete')
 await until(s=>s.outposts.every(o=>o.id!==side.id))
 await key('KeyB')
 await until(s=>s.mode==='play')
 assert.deepEqual(v.errors,[])
 console.log('Both views and both input devices passed.')
}catch(e){await shot('failure');throw e}finally{await v.close()}
