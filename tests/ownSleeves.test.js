import {makeEating} from '../src/eating.js'
import {makeArmful} from '../src/armful.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,PerspectiveCamera} from 'three'
import {makeHands} from '../src/hands.js'
import {makePetHand} from '../src/petHand.js'
import {makeSwimHands} from '../src/swimHands.js'

// holdStage rotates the lens and the rig together. Test in lens space,
// including the full radius of the wide end, not just the centre line.
function check(view,kind){
 view.scene.updateMatrixWorld()
 const a=view.camera.fov*Math.PI/360
 let arms=0
 view.scene.traverseVisible(o=>{
  if(!o.userData.quilt)return
  arms++
  const end=new Vector3(0,6.6,0).applyMatrix4(o.matrixWorld)
  assert.ok(-end.y*Math.cos(a)+end.z*Math.sin(a)>.94,kind+' sleeve enters the frame')
  assert.ok(o.scale.y<=1)
  if(kind==='pet'){
   const wrist=o.getWorldPosition(new Vector3())
   assert.ok(wrist.distanceTo(new Vector3(1.95,-2.35,.12))<=6.60001)
  }
 })
 assert.ok(arms,kind)
}
test('short and long strokes never expose a shoulder or stretch the sleeve',()=>{
 const hands=makeHands(),pet=makePetHand(hands.swimArm),swim=makeSwimHands(hands.swimArm)
 for(const aspect of [16/9,21/9])for(const size of [.8,1.16])for(let frame=0;frame<90;frame++){
  const t=frame/24,k=Math.min(1,t*3,(90-frame)/10)
  const game={p:{},clock:t,swimmer:{phase:frame/90,pace:1,depth:0,forward:1,sprint:size>1}}
  const eye=new PerspectiveCamera(70,aspect,.18,100),back=.5-.5*Math.cos(t*4.6)
  const point=new Vector3(.02,.064*size,-(frame<30?.56:1.9)-.08*back)
  pet.update(game,aspect,eye,{k,back,point,lift:Math.max(0,-Math.sin(t*4.6))});check(pet,'pet')
  swim.update(1/24,game,aspect);check(swim,'swim')
 }
})
test('first-person tools and firearms keep both sleeves in reach through the swing',()=>{
 const hands=makeHands()
 for(const kind of ['hands','axe','pick','sword','bow','musket','pistol','drill','hammer','shovel','lantern','spear','maul','boardingaxe']){
  const p={gear:{[kind]:true},skills:{fighting:1}}
  for(const aspect of [16/9,21/9])for(let i=0;i<=60;i++){
   p.pitch=1.45*Math.sin(i/6)
   hands.update(1/60,i/60,kind,i/61,1,aspect,{p,clock:i/60,w:{time:i/60},aim:i>30})
   check(hands,kind)
  }
 }
})

test('food and picked-up bundles come up without revealing the sleeve end',()=>{
 const hands=makeHands(),eat=makeEating(hands.swimArm),carry=makeArmful(hands.arm,{})
 for(const aspect of [16/9,21/9]){
  const game={p:{},bite:{at:0,for:5,k:'apple'}}
  for(let i=0;i<100;i++){
   game.clock=i/20;game.steps=i*.2;game.pace=.8
   eat.update(game,aspect);check(eat,'eat')
   carry.update(game,aspect,i<50?'stook':'cock');check(carry,'carry')
  }
 }
})

test('the helmsman can reach both grips at full lock on every hull',async()=>{
 const {lookout,wheelGrip}=await import('../src/shipwright.js'),{hulls}=await import('../shared/navy.js'),{form}=await import('../shared/hullDeck.js')
 const glove={position:new Vector3(),rotation:new Vector3()},wrist=new Vector3(),shoulder=new Vector3()
 for(const [id,h] of Object.entries(hulls)){
  const wheel=[0,form(id).floorY+1.1,h.L*.38+.09],eye=lookout(h,id)
  for(const side of [-1,1])for(let i=-100;i<=100;i++){
   wheelGrip(glove,wrist,shoulder,side,i/100,wheel,eye)
   assert.ok(shoulder.distanceTo(wrist)<.66,id)
  }
 }
})
