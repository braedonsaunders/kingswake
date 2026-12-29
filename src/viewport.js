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
import {graphics} from './gpu.js'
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
 // A television has more than eight million of them. A chip that can keep up gets
 // to fill it from the start, any other as soon as it has shown that it can.
 const full=8300000,strong=strongChip(graphics().name)
 let pixels=options.quality==='high'||options.quality==='balanced'&&strong?full:options.quality==='low'?1300000:5200000
 // Unless somebody has said what they want: then it is the screen, point for
 // point, and the world is drawn with all of them or with the share they chose.
 const chosen=()=>({full:1,75:.75,50:.5})[options.resolution]||0
 const resize=()=>{
  if(chosen()){renderer.setPixelRatio(devicePixelRatio);renderer.setSize(innerWidth,innerHeight);return}
  renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(pixels/Math.max(1,innerWidth*innerHeight)),options.quality==='low'?1:2*zoom()))
  renderer.setSize(innerWidth,innerHeight)
 }
 addEventListener('resize',resize)
 resize()
 let hands,swimming,petting,eating,carrying,prepared=false
 const stage=holdStage(),aim=new T.Vector3()
 // What the player is holding this frame, ready to draw into the world's
 // own picture. It stands in front of the eye, turned with it.
 function hold(dt,eye,u){
  if(game.clean)return null
  let own,stroke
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
   }else if((stroke=game.dogs?.hand())){
    own=petting??=makePetHand(hands.swimArm)
    petting.update(game,innerWidth/innerHeight,eye,stroke)
   }else{
    own=hands
    game.strike=inHand(aim,game,game.walker,eye,hands.camera)
    hands.update(dt,game.clock,game.halls?.free?'hands':game.p.tool,game.swing,game.pace,innerWidth/innerHeight,game)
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
 return {renderer,canvas,hold,mount,strong,chosen,refit:resize,finer(){if(chosen()||options.quality==='low'||pixels>=full||native()<=pixels*1.02)return false;pixels=full;resize();return true}}
}

// How finely the world itself is drawn. The resolve, the sight and the text keep
// the sharpness of the screen. See pictureSize.js for how it is settled.
export function frameScale(quality,view){
 const size=()=>view.canvas.width*view.canvas.height
 let have=size(),pick=pictureSize({have,quality,strong:view.strong}),native=innerWidth*innerHeight
 return (dt,mode)=>{
  if(import.meta.env?.VITE_DIAG&&globalThis.kwScale)return globalThis.kwScale
  // How fast it has been going lately, for the page that offers the choice.
  if(dt<.5&&dt>.001&&(mode==='play'||mode==='nav'||mode==='fly'))view.pace=(view.pace||dt)+(dt-(view.pace||dt))*.03
  if(view.chosen())return view.chosen()
  if(have!==size()){have=size();const seen=innerWidth*innerHeight;pick=pictureSize({have,quality,strong:view.strong,from:seen===native?pick.pixels:0});native=seen}
  if(mode!=='play'&&mode!=='nav'&&mode!=='fly'||dt>.15||dt<.002||document.hidden)return pick.scale
  const now=pick.step(dt)
  // Everything it was allowed, and still not working hard: the screen can have all its points.
  if(pick.easy&&view.finer())have=0
  return now
 }
}
