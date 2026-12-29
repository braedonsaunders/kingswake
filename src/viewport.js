import * as T from 'three'
import {makeHands} from './hands.js'
import {makeSwimHands} from './swimHands.js'
import {makePetHand} from './petHand.js'
import {makeEating} from './eating.js'
import {makeArmful} from './armful.js'
import {holdStage} from './hold.js'
import {lend} from './easel.js'
import {patience} from './late.js'
import {zoom} from './zoom.js'

// The one canvas, and what is held in front of it.
export function viewport(game){
 const {options}=game
 const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'})
 lend(renderer);patience(renderer)
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.shadowMap.enabled=options.quality!=='low'
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.info.autoReset=false
 renderer.autoClear=false
 renderer.localClippingEnabled=true
 // The picture resolves at up to two pixels per point. The world inside it
 // draws at a fraction of that, set by frameScale.
 const resize=()=>{
  const pixels=options.quality==='high'?8300000:options.quality==='low'?1300000:4400000
  renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(pixels/Math.max(1,innerWidth*innerHeight)),options.quality==='low'?1:2*zoom()))
  renderer.setSize(innerWidth,innerHeight)
 }
 addEventListener('resize',resize)
 resize()
 let hands,swimming,petting,eating,carrying
 const stage=holdStage()
 // What the player is holding this frame, ready to draw into the world's
 // own picture. It stands in front of the eye, turned with it.
 function hold(dt,eye,u){
  if(game.clean)return null
  let own
  if(game.angling?.active)own=game.angling.hands(dt,(hands??=makeHands()).arm)
  else{
   hands??=makeHands()
   // In a boat one has the whole of oneself. See ownBody.js.
   if(game.walker?.ride||game.walker?.row||game.p.tuneEnd>game.w.time&&!game.swimmer?.active)return null
   if(game.swimmer?.active||game.haul){
    own=swimming??=makeSwimHands(hands.swimArm)
    swimming.update(dt,game,innerWidth/innerHeight)
   }else if(game.bite){
    own=eating??=makeEating(hands.swimArm)
    eating.update(game,innerWidth/innerHeight)
   }else if(game.farms?.arms?.()){
    own=carrying??=makeArmful(hands.arm,game.sites.palette)
    carrying.update(game,innerWidth/innerHeight,game.farms.arms())
   }else if(game.dogs?.hand()){
    own=petting??=makePetHand(hands.swimArm)
    petting.update(game,innerWidth/innerHeight)
   }else{
    own=hands
    hands.update(dt,game.clock,game.halls?.free?'hands':game.p.tool,game.swing,game.pace,innerWidth/innerHeight,game)
   }
  }
  if(!own)return null
  const held=stage(own,eye,u)
  // The first stroke uses a separate wet cloth shader. Queue it while
  // still on the pier, with the same lights and render target as the hands.
  if(!swimming&&game.walker){
   swimming=makeSwimHands(hands.swimArm)
   held.prepare=swimming.scene
  }
  return held
 }
 const canvas=renderer.domElement
 function mount(){
  if(!canvas.isConnected)document.querySelector('#game').replaceChildren(canvas)
 }
 return {renderer,canvas,hold,mount}
}

// Adjust only the world image. The resolve, reticle and text keep native
// resolution. Use several seconds of frame timing to avoid resize thrash.
// Start from about two million world pixels, whatever the screen.
export function frameScale(quality){
 const start=()=>{
  const have=innerWidth*innerHeight*Math.min(devicePixelRatio,2*zoom())**2
  return quality==='low'?.8:Math.max(.5,Math.min(1,Math.sqrt((quality==='high'?3900000:2150000)/have)))
 }
 let top=start(),scale=top,slow=0,samples=0,frameTime=0,dwell=1.6,width=0
 return (dt,mode)=>{
  if(import.meta.env?.VITE_DIAG&&globalThis.kwScale)return globalThis.kwScale
  if(width!==innerWidth*innerHeight){width=innerWidth*innerHeight;scale=top=start()}
  if(mode!=='play'&&mode!=='nav'||dt>.15||dt<.002||document.hidden)return scale
  if(dwell>0){dwell-=dt;return scale}
  frameTime+=dt;samples++
  if(dt>.0225)slow++
  if(frameTime<1.65&&!(frameTime>.81&&frameTime/samples>.04))return scale
  const old=scale
  if(slow>samples*.4)scale=Math.max(top*.6,scale-top*.12)
  else if(slow<samples*.03&&frameTime/samples<.018)scale=Math.min(top,scale+top*.12)
  dwell=old===scale?0:4.5
  slow=samples=frameTime=0
  return scale
 }
}
