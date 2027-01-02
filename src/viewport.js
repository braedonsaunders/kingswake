import {carryingBaby} from './oarWork.js'
import * as T from 'three'
import {makeHands} from './hands.js'
import {makeSwimHands} from './swimHands.js'
import {makePetHand} from './petHand.js'
import {makeEating} from './eating.js'
import {makeArmful} from './armful.js'
import {holdStage} from './hold.js'
import {lend} from './easel.js'
import {gameRenderer} from './webgpu/game.js'
import {zoom} from './zoom.js'
import {graphics,firstQuality,watchPace,saveOptions} from './gpu.js'
import {inHand} from './strikePoint.js'
import {pictureSize,strongChip} from './pictureSize.js'

// Three uploads every visible skeleton's bone texture on every frame even when
// a figure is idle or throttled at range. Only mark the texture dirty if at
// least one float32 bone matrix element actually changed.
const boneId=new T.Matrix4(),boneOff=new T.Matrix4()
T.Skeleton.prototype.update=function(){
 const {bones,boneInverses,boneMatrices,boneTexture}=this
 let dirty=boneTexture!==null&&boneTexture.version===0
 for(let i=0,il=bones.length;i<il;i++){
  const m=bones[i]?bones[i].matrixWorld:boneId
  boneOff.multiplyMatrices(m,boneInverses[i])
  const e=boneOff.elements,o=i*16
  for(let k=0;k<16;k++){
   const v=Math.fround(e[k])
   if(boneMatrices[o+k]!==v){boneMatrices[o+k]=v;dirty=true}
  }
 }
 if(boneTexture!==null&&dirty)boneTexture.needsUpdate=true
}

// The one canvas, and what is held in front of it.
export async function viewport(game,lost){
 const {options}=game
 const renderer=await gameRenderer(lost)
 const chip=graphics(renderer.gpu.chip)
 // The title page could not learn which chip it was. Start light on a weak one.
 if(!chip.rank&&!options.chosenFor&&options.quality!=='low'){options.quality='low';saveOptions(options)}
 await firstQuality(renderer.gpu.device,options)
 renderer.gpu.quality=options.quality
 lend(renderer)
 // The picture resolves at up to two pixels per point. The world inside it
 // draws at a fraction of that, set by frameScale.
 // A television has more than eight million of them. A chip that can keep up gets
 // to fill it from the start, any other as soon as it has shown that it can.
 const full=8300000,strong=strongChip(graphics().name)
 let pixels=options.quality==='high'||options.quality==='balanced'&&strong?full:options.quality==='low'?1000000:2500000
 // Unless somebody has said what they want: then it is the screen, point for
 // point, and the world is drawn with all of them or with the share they chose.
 const scales={full:1,quality:2/3,balanced:1/1.7,performance:.5,75:.75,50:.5}
 const chosen=()=>scales[options.resolution]||0
 const resize=()=>{
  const limit=renderer.gpu.device.limits.maxTextureDimension2D/Math.max(1,innerWidth,innerHeight)
  const auto=Math.min(Math.sqrt(pixels/Math.max(1,innerWidth*innerHeight)),options.quality==='low'?1:2*zoom())
  renderer.setPixelRatio(Math.min(limit,devicePixelRatio,chosen()?Infinity:auto))
  renderer.setSize(innerWidth,innerHeight)
 }
 addEventListener('resize',resize)
 resize()
 let hands,swimming,petting,working,eating,carrying,prepared=false
 const stage=holdStage(),aim=new T.Vector3()
 // What the player is holding this frame, ready to draw into the world's
 // own picture. It stands in front of the eye, turned with it.
 function hold(dt,eye,u,warm=false){
  if(game.clean)return null
  // Joining at sea skips the first walk. Make the hands and wet sleeves
  // on separate hidden frames, with the same lighting as a jump off deck.
  if(warm){
   const aspect=innerWidth/innerHeight
   if(!hands){
    hands=makeHands()
    hands.update(dt,game.clock,game.p.tool,0,0,aspect,game)
    return stage(hands,eye,u)
   }
   if(!swimming){
    swimming=makeSwimHands(hands.swimArm)
    swimming.update(dt,{p:game.p,day:game.day,clock:game.clock,swimmer:{phase:0,pace:0,depth:0}},aspect)
    return stage(swimming,eye,u)
   }
   return null
  }
  if(game.p.waking!=null&&!game.conjuring)return null
  let own,stroke
  if(game.handiwork?.busy){
   const touch=game.handiwork.grip()
   if(!touch)return null
   hands??=makeHands()
   own=working??=makePetHand(()=>hands.arm('grip'),true)
   own.update(game,innerWidth/innerHeight,eye,touch)
  }else if(game.angling?.active)own=game.angling.hands(dt,(hands??=makeHands()).arm)
  else if(carryingBaby(game)){
   own=carrying??=makeArmful((hands??=makeHands()).arm,game.sites.palette)
   carrying.update(game,innerWidth/innerHeight,'cradle')
  }else{
   hands??=makeHands()
   // In a boat one has the whole of oneself. See ownBody.js.
   if(!game.conjuring&&(game.walker?.ride||game.walker?.row&&!game.skiffs?.armed())||game.p.tuneEnd>game.w.time&&!game.swimmer?.active)return null
   if(game.swimmer?.active||game.haul){
    own=swimming??=makeSwimHands(hands.swimArm)
    swimming.update(dt,game,innerWidth/innerHeight)
   }else if(game.bite){
    own=eating??=makeEating(hands.swimArm)
    eating.update(game,innerWidth/innerHeight)
   }else if(game.farms?.arms?.()){
    own=carrying??=makeArmful(hands.arm,game.sites.palette)
    carrying.update(game,innerWidth/innerHeight,game.farms.arms())
   }else if((stroke=game.transport?.stroke()||game.dogs?.hand())){
    own=petting??=makePetHand(hands.swimArm)
    petting.update(game,innerWidth/innerHeight,eye,stroke)
   }else{
    own=hands
    game.strike=inHand(aim,game,game.walker,eye,hands.camera)
    const kit=game.p.tool==='shovel'&&game.earthTools?.kit
    hands.update(dt,game.clock,game.halls?.free||game.conjuring?'hands':kit?'hammer':game.p.tool,game.swing,game.pace,innerWidth/innerHeight,game)
    if(game.gun)hands.guns.tip(hands.camera,game.gun.tip)
   }
  }
  if(!own)return null
  const held=stage(own,eye,u)
  // The first stroke uses a separate wet cloth shader. Queue it while
  // still on the pier, with the same lights and render target as the hands.
  if(!swimming&&game.walker){
   swimming=makeSwimHands(hands.swimArm)
   held.prepare=swimming.scene
  }else if(game.dogs?.petting||game.cats?.petting){
   // Ask for the glove and cloth shaders while the player is kneeling.
   if(!prepared){petting??=makePetHand(hands.swimArm);held.prepare=petting.prepare(game.p);prepared=true}
  }else prepared=false
  return held
 }
 const canvas=renderer.domElement
 function mount(){
  if(!canvas.isConnected)document.querySelector('#game').replaceChildren(canvas)
 }
 const native=()=>innerWidth*innerHeight*Math.min(devicePixelRatio,2*zoom())**2
 // The live scene can change its resolution and update cadence. Materials
 // and models made for one preset switch on the next visit to the lake.
 const pace=watchPace(options,step=>{renderer.gpu.detailStep=step})
 function lower(dt){
  const next=pace(dt)
  if(!next)return
  options.quality=next
  saveOptions(options)
  return next
 }
 return {renderer,canvas,hold,mount,strong,chosen,lower,budget:options.quality,refit:resize,finer(){if(chosen()||options.quality==='low'||pixels>=full||native()<=pixels*1.02)return false;pixels=full;resize();return true}}
}

// How finely the world itself is drawn. The resolve, the sight and the text keep
// the sharpness of the screen. See pictureSize.js for how it is settled.
export function frameScale(quality,view){
 const size=()=>view.canvas.width*view.canvas.height
 // At 4K spend the spare samples on reconstruction. A fixed resolution
 // selected in Settings always wins, including Native.
 const maximum=have=>quality==='high'?Math.min(1,Math.sqrt(2560*1440/have)):1
 let have=size(),cap=maximum(have),native=innerWidth*innerHeight
 const scale=from=>pictureSize({have:have*cap*cap,quality,modest:!view.strong&&quality==='balanced',strong:view.strong,from})
 let pick=scale(0)
 return (dt,mode)=>{
  if(import.meta.env?.VITE_DIAG&&globalThis.kwScale)return globalThis.kwScale
  // How fast it has been going lately, for the page that offers the choice.
  if(dt<.5&&dt>.001&&(mode==='play'||mode==='nav'||mode==='fly'))view.pace=(view.pace||dt)+(dt-(view.pace||dt))*.03
  if(view.chosen())return view.chosen()
  if(have!==size()){have=size();cap=maximum(have);const seen=innerWidth*innerHeight;pick=scale(seen===native?pick.pixels:0);native=seen}
  if(mode!=='play'&&mode!=='nav'&&mode!=='fly'||dt>.15||dt<.002||document.hidden)return cap*pick.scale
  // A smaller picture won't help with the hidden warm-up or a new shader.
  // Keep those intervals out of both the resolution and detail decisions.
  const late=view.renderer?.late
  if(late?.all||late?.pending||late?.settle){
   if(late.settle)late.settle--
   return cap*pick.scale
  }
  const lower=view.lower?.(dt)
  if(lower){
   quality=view.budget=lower
   cap=maximum(have)
   pick=scale(Math.min(pick.pixels,lower==='low'?640000:1350000))
  }
  const now=pick.step(dt)
  // Everything it was allowed, and still not working hard: the screen can have all its points.
  if(pick.easy&&view.finer())have=0
  return cap*now
 }
}
