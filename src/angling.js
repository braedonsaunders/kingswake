import {lureSkill,netReach} from '../shared/angling.js'
import {nearbyGalley} from '../shared/fishingTraffic.js'
import {railReady,railSpot,crewAtRail,newBoarder} from '../shared/railFishing.js'
import {iceState} from '../shared/ice.js'
import {armedTool} from '../shared/arms.js'
import {pad} from './pad.js'
import './angling.css'
import {castLane,findLane,charge,seam,spot,feeding,lures,rank,clamp,species} from '../shared/angling.js'
import {townAt} from '../shared/lakeside.js'
import {makeFisheryUI} from './anglingUI.js'
import {warmFish} from './anglingArt.js'

import {greatFish} from '../shared/greatFish.js'
const kinds=Object.keys(species).length,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const lost={
 galley:'Line reeled in to clear a galley',
 early:'Too soon · wait for the float to sink',miss:'The fish stole the bait',snap:'Line snapped · ease off on a run',
 slack:'Loose line · the hook slipped',late:'The fish slipped the net',shore:'Open water needed',tired:'The fish shook free'
}
const strokes=new Set(['Space','KeyX','Mouse','Trigger'])

export function createAngling(g,{send,note,pose,chart,clear}){
 const keys=new Set(),ui=makeFisheryUI()
 const q=()=>model.rail||g.walker
 const sailing=()=>g.mode==='nav'&&g.deck?.()==='helm'&&!g.navPaused
 const inMode=()=>model.sea?sailing():g.mode==='play'
 const position=()=>{if(!model.sea)pose()}
 const play=(key,vol=1)=>g.sound?.play(key,vol)
 const act=(op,params)=>send('angling',{op,...params})
 const model={active:false,lure:0,book:false,page:0,selected:0,tale:0,pad:false}
 let windAt=0,lastPose=0,lastPlay='',lastSound=0,prior='',heading=0,origin,oldHP
 let pending=0,bookPage=0,thrum=0,padTurn=0,padLean=0,at=0,time=0,aimKey='',lane
 let lastWire=null,entered=0,liftAt=0
 const pressed=()=>[...strokes].some(k=>keys.has(k))
 function enter(viewYaw){
  const sea=sailing()
  if(!g.p||model.active||(!sea&&g.mode!=='play'))return
  const law=g.p.justice
  if(law?.until>g.w.time||law?.pursuit||law?.warning&&armedTool(g.p.tool))return note('Settle things with the watch before you fish.')
  if(g.swim)return note('Stand on the bank to fish')
  const book=g.p.angling
  if(!book)return
  let a=g.walker,near
  if(sea||a?.aboard){
   const p={...g.p,travel:sea?null:a},s=p.ship
   if(!railReady(p))return note('Step away from the helm or anchor before fishing.')
   const side=sea&&Math.sin(viewYaw-s.yaw)<0?-1:1
   for(const sign of [side,-side]){
    a=railSpot(p,sign,p.deckhand)
    if(!a)return note(p.mate||!s.anchor?'Stand at the stern window.':'Stand by the side rail to fish.')
    near=findLane(chart(),a,rank(book.xp),nearbyGalley(chart(),g.w,a))
    if(near||p.deckhand||!sea)break
   }
  }else{
   if(!a||a.deck||a.ride||a.gang)return note('Fish from the bank, a skiff or your own ship.')
   const town=townAt(chart(),a.x,a.z)
   const atPier=town&&Math.hypot(a.x-town.spawn.x,a.z-town.spawn.z)<4
   near=findLane(chart(),atPier?{...a,yaw:town.yaw+Math.PI}:a,rank(book.xp),nearbyGalley(chart(),g.w,a))
  }
  if(!near)return note('Move closer to open water or thicker ice')
  heading=a.yaw+wrap(near.yaw-a.yaw)
  model.rail=a.rail?a:null
  model.sea=sea
  origin={x:a.x,z:a.z}
  if(a.rail)Object.assign(origin,{crew:crewAtRail(g.players,g.p),rev:g.p.ship.rev,hull:g.p.ship.hull,walking:!!g.p.deckhand})
  oldHP=g.p.hp
  keys.clear();clear()
  g.pace=0
  g.p.guard=false
  prior=lastPlay=aimKey=''
  lastPose=-1
  pending=0
  windAt=liftAt=0
  lastWire=g.p.fishing
  entered=performance.now()
  Object.assign(model,{active:true,pad:pad.on,book:false,phase:'ready',lean:0,power:0,cast:0,tilt:0,held:false})
  ui.show(true)
  play('page',.6)
  position()
 }
 function exit(){
  if(!model.active)return
  act('stop')
  model.active=false;model.rail=null;model.sea=false;held.clear()
  keys.clear();clear();ui.show(false)
  padTurn=padLean=0
 }
 function lure(n){
  if(!['ready','lost'].includes(model.phase))return
  const count=lures.filter(a=>a.xp<=lureSkill(g.p.angling)).length
  const selected=(n+count)%count
  if(selected!==model.lure)play('page',.46)
  model.lure=selected
 }
 function changePage(step){
  model.page=bookPage=(bookPage+step+4)%4
  play('page',.64)
 }
 let reeled=-9
 function back(){
  if(model.book){model.book=false;return}
  if(!['ready','caught','lost'].includes(model.phase)){
   act('stop');windAt=0;lastWire=g.p.fishing;pending=0
   model.phase='ready';play('reel',.4);reeled=g.clock
   return
  }
  // A second tap while the line comes in does not put the rod away.
  if(g.clock-reeled<1.6)return
  exit()
 }
 function down(k){
  if(keys.has(k))return
  const was=pressed()
  keys.add(k)
  const phase=model.phase
  if(k==='Escape'||k==='KeyK'){exit();return}
  if(k==='Tab'||k==='KeyL'){
   if(['ready','lost','caught'].includes(phase)){
    model.book=!model.book
    model.page=bookPage
    play('page',.7)
   }else if(phase==='wait')g.note?.('Bring the line in first  \u00b7  '+(model.pad?'B':'R'))
   return
  }
  if(k==='KeyR'||k==='Back'){back();return}
  if(model.book){
   const dir=['ArrowLeft','KeyA','Prev'].includes(k)?-1:['ArrowRight','KeyD','Next'].includes(k)?1:0
   if(dir)changePage(dir)
   if(k==='ArrowUp'||k==='ArrowDown'){
    if(model.page===3){
     const count=Object.keys(greatFish).length
     model.tale=(model.tale+(k==='ArrowDown'?1:count-1))%count
     return
    }
    model.selected=(model.selected+(k==='ArrowDown'?1:kinds-1))%kinds
    model.page=bookPage=1
   }
   return
  }
  if(phase==='caught'){
   const choice={Digit1:'cook',Digit2:'sell',Digit3:'release',Cook:'cook',Sell:'sell',Free:'release'}[k]
   if(choice)act('harvest',{choice})
   return
  }
  if(k==='Prev'||k==='Next'){lure(model.lure+(k==='Prev'?-1:1));return}
  if(/^Digit[1-4]$/.test(k)){
   const n=Number(k.slice(5))-1
   if(lureSkill(g.p.angling)>=lures[n].xp)lure(n)
   else note(lures[n].name+' unlocks at '+lures[n].xp+' skill')
  }
  if(phase==='fight'&&['ArrowUp','ArrowDown'].includes(k)){
   model.drag=clamp(model.drag+(k==='ArrowUp'?1:-1),-1,1)
   play('reel',.35)
   return
  }
  if(k==='KeyE'&&model.assist&&['lost','ready'].includes(phase)){
   act('assist',{who:model.assist.id,at:model.assist.fishing.at})
   return
  }
  if(phase==='net'&&(k==='KeyE'||strokes.has(k))){act('net');return}
  if(phase==='wait'&&k==='KeyE'&&model.f?.tug==null){
   act('tug')
   play('reel',.42)
   return
  }
  if(!strokes.has(k)||was)return
  if(phase==='ready'||phase==='lost'){
   if(!lane)return note('Turn towards clear water')
   lastWire=g.p.fishing
   windAt=performance.now()
   position()
   act('wind',{lure:model.lure,side:model.rail?.side})
   model.phase='wind'
  }else if(['nibble','wait','bite'].includes(phase)){
   act('strike')
   lastPlay=''
  }
 }
 function up(k){
  keys.delete(k)
  if(!strokes.has(k)||pressed()||!windAt)return
  const held=(performance.now()-windAt)*.001
  windAt=0
  if(!model.active||model.book||model.phase!=='wind')return
  position()
  act('cast',{held,yaw:model.rail?.yaw})
  model.phase='flight'
  model.power=charge(held)
  model.cast=performance.now()
  pending=model.cast+900
  play('cast',.86)
 }
 function consume(e){
  if(e.cancelable)e.preventDefault()
  e.stopImmediatePropagation()
 }
 window.addEventListener('keydown',e=>{
  if(!inMode()||e.ctrlKey||e.metaKey||e.altKey||['F3','KeyF'].includes(e.code))return
  if(!model.active){
   if(e.code!=='KeyK'||e.repeat)return
   consume(e);enter();return
  }
  consume(e)
  model.pad=false
  if(!e.repeat)down(e.code)
 },true)
 window.addEventListener('keyup',e=>{
  if(!model.active)return
  consume(e);up(e.code)
 },true)
 for(const kind of ['pointerdown','pointerup'])window.addEventListener(kind,e=>{
  if(!inMode()||!model.active)return
  consume(e)
  model.pad=false
  if(e.button===0)(kind==='pointerdown'?down:up)('Mouse')
  if(e.button===2)(kind==='pointerdown'?down:up)('Aim')
 },true)
 window.addEventListener('wheel',e=>{
  if(!model.active||!inMode())return
  consume(e)
  const dir=Math.sign(e.deltaY||e.deltaX)
  if(model.book)changePage(dir)
  else lure(model.lure+dir)
 },{capture:true,passive:false})
 window.addEventListener('pointermove',e=>{
  if(!model.active||!inMode())return
  consume(e)
  if(model.book||!document.pointerLockElement&&!keys.has('Aim')||performance.now()-entered<150)return
  if(['ready','lost','wind'].includes(model.phase))heading+=clamp(e.movementX,-150,150)*.000019*g.options.sensitivity
 },true)
 window.addEventListener('blur',exit)
 // From a controller. The trigger is the rod hand, the left stick leans.
 const held=new Set()
 function sticks(){
  model.pad=pad.on
  if(!pad.on){if(held.size){for(const k of held)up(k);held.clear()}padTurn=padLean=0;return}
  if(!model.active)return
  padTurn=pad.R.x*(g.options.padSpeed??100)/100
  padLean=Math.abs(pad.L.x)>.3?Math.sign(pad.L.x):0
  const caught=model.phase==='caught'&&!model.book
  for(const [i,k]of [[7,'Trigger'],[1,caught?'Free':model.book?'Tab':'Back'],[3,'Tab'],[4,'Prev'],[5,'Next'],[14,'Prev'],[15,'Next'],[12,'ArrowUp'],[13,'ArrowDown'],[9,'KeyK'],[0,caught?'Cook':'KeyE'],[2,caught?'Sell':'KeyE']]){
   if(pad.hit(i)){held.add(k);keys.delete(k);down(k)}
   else if(held.has(k)&&!pad.down(i)&&!(k==='KeyE'&&(pad.down(0)||pad.down(2)))&&!(k==='Prev'&&(pad.down(4)||pad.down(14)))&&!(k==='Next'&&(pad.down(5)||pad.down(15)))){held.delete(k);up(k)}
   if(!model.active){held.clear();return}
  }
  // The line speaks through the hands.
  const f=model.f,now=performance.now()
  if(model.phase==='fight'&&f&&now>thrum){
   thrum=now+(f.payout?80:110)
   pad.rumble(clamp(f.tension*(f.run?.85:.44)),clamp(.06+f.tension*.29+f.payout*.16),f.payout?64:125)
  }
  if(model.phase==='wind'&&now>thrum){thrum=now+120;pad.rumble(0,.08+model.power*.3,120)}
 }
 function update(dt){
  if(!inMode()){exit();return false}
  if(g.p?.angling)sticks()
  if(!model.active)return false
  const a=q(),p=g.p,book=p.angling,level=rank(book.xp),now=performance.now()
  if(model.rail){
   const s=p.ship
   if(model.sea&&origin.walking){
    const rail=railSpot(p,a.side,p.deckhand)
    if(!rail||rail.side!==a.side){exit();return false}
    const turn=wrap(rail.out-a.out)
    heading+=turn
    Object.assign(a,rail,{yaw:a.yaw+turn,pitch:a.pitch})
   }
   if(!railReady(p)||s.rev!==origin.rev||s.hull!==origin.hull||!!p.deckhand!==origin.walking||
    !!s.active!==model.sea||newBoarder(g.players,p,origin.crew)){
    exit();return false
   }
  }
  const standing=model.sea?null:g.walker
  if(!a||!model.sea&&(!standing||model.rail&&!standing.aboard||Math.hypot(standing.x-origin.x,standing.z-origin.z)>.9)||p.hp<oldHP-1){
   exit();return false
  }
  const wire=p.fishing
  if(lastWire&&wire!==lastWire&&wire?.phase!=='lost')lastWire=null
  const f=lastWire&&wire?.at===lastWire.at&&wire?.phase===lastWire.phase?null:wire
  // A smooth frame clock can run several ticks ahead after a stall.
  const tick=g.line.confirmed
  if(tick!==at){at=tick;time=now}
  model.tick=at
  model.time=at+Math.min(.1,(now-time)/1000)
  if(f?.phase==='wait'&&at<f.tugAt)model.time=Math.min(model.time,f.tugAt-.001)
  if(pending&&(now>pending||f&&f.phase!=='wind'))pending=0
  if(windAt&&now-windAt>9900){windAt=0;act('stop')}
  if(book.catch&&prior==='net')liftAt=now
  model.lift=(now-liftAt)*.001
  const phase=model.phase=book.catch?(liftAt&&model.lift<1.64?'lift':'caught'):windAt?'wind':pending?'flight':f?.phase==='wind'?'ready':f?.phase||'ready'
  const ready=['wind','ready','lost'].includes(phase)
  if(ready&&!model.book){
   const turn=(+keys.has('ArrowRight')-keys.has('ArrowLeft'))+(+keys.has('KeyD')-keys.has('KeyA'))+padTurn
   heading+=turn*dt*1.32
   if(a.rail)heading=a.out+clamp(wrap(heading-a.out),-.93,.93)
  }
  const lean=clamp(+keys.has('KeyD')-keys.has('KeyA')+keys.has('ArrowRight')-keys.has('ArrowLeft')+padLean,-1,1)
  model.held=pressed()
  model.lean=phase==='fight'?lean:0
  model.tilt+=(model.lean-model.tilt)*(1-Math.exp(-dt*11))
  if(phase==='fight'){
   if(prior!=='fight')model.drag=0
   const key=lean+'/'+model.held+'/'+model.drag
   if(key!==lastPlay){act('play',{reeling:model.held,lean,drag:model.drag});lastPlay=key}
   if(f.payout&&prior==='fight'&&now>lastSound){play('reel',.48);lastSound=now+460}
   else if(model.held&&now>lastSound){play('reel',.33);lastSound=now+820}
  }else lastPlay=''
  const targetYaw=ready||!Number.isFinite(f?.x)?heading:Math.atan2(f.x-a.x,a.z-f.z)
  a.yaw+=wrap(targetYaw-a.yaw)*(1-Math.exp(-dt*(ready?17:3.4)))
  if(ready){
   const key=[a.yaw.toFixed(4),level,Math.floor(g.w.time*10),chart().version,iceState(chart())?.second].join(',')
   if(aimKey!==key){lane=castLane(chart(),a,level,a.yaw,nearbyGalley(chart(),g.w,a));aimKey=key}
   model.mark=lane?seam(a,lane,f?.phase==='wind'?f.at:g.w.time):.5
   model.power=windAt?charge((now-windAt)*.001):model.mark
   model.target=lane?spot(chart(),a,lane,model.power,g.w.time,g.w):null
   model.hotspot=lane?spot(chart(),a,lane,model.mark,g.w.time,g.w):null
  }
  model.assist=ready&&!model.book&&!windAt&&!a.rail&&g.players.find(o=>o.id!==p.id&&netReach(a,o.fishing))
  const point=ready||pending?model.target:f||model.target
  const range=point?.range||point?.distance||9
  const focusRange=phase==='wind'&&model.hotspot?.distance?range*.26+model.hotspot.distance*.74:range
  const angle=-Math.atan2(a.y+1.62,focusRange)
  a.pitch+=(clamp(angle+.075,-1.22,-.105)-a.pitch)*(1-Math.exp(-dt*5))
  if(a.rail&&!model.sea){g.walker.yaw=a.yaw;g.walker.pitch=a.pitch}
  if(g.clock-lastPose>.095){position();lastPose=g.clock}
  if(phase!==prior){
   const sound={wait:'plop',nibble:'plop',bite:'strike',fight:'splash',net:'haul',lift:'landed',lost:f?.reason==='snap'?'snap':'plop'}[phase]
   if(phase==='bite')pad.rumble(.8,.9,260)
   if(phase==='nibble')pad.rumble(.1,.4,90)
   // Paint the markings before the strike, when both hands are free.
   if(phase==='wait'&&f){
    const idle=window.requestIdleCallback||setTimeout
    if(f.trail)idle(()=>warmFish(f.trail,true))
    for(const o of feeding(f,f.lure).slice(0,f.trail?1:2))idle(()=>warmFish(o.id))
   }
   if(sound)play(sound,phase==='nibble'?.27:.81)
   prior=phase
   model.transition=now
  }
  Object.assign(model,{point,f,bookData:book,level,reason:lost[f?.reason],now,range})
  ui.update(model,g)
  return true
 }
 return {enter,exit,get rail(){return model.sea&&model.rail},get active(){return model.active},update,
  draw(scene,camera,wave){ui.draw(model,g,scene,camera,wave)},
  hands(dt,arm){return ui.hands(model,g,dt,arm)}
 }
}
