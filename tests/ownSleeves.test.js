import {makeEating} from '../src/eating.js'
import {makeArmful} from '../src/armful.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {makeSkiff} from '../src/boats.js'
import {makeOwnBody} from '../src/ownBody.js'
import {Group,Vector3,PerspectiveCamera} from 'three'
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

test('both palms close on the oars throughout a stroke under way',()=>{
 const root=makeSkiff(),p={id:1},game={p,players:[p],w:{time:45}},own=makeOwnBody(new Group(),game)
 for(const [l,r] of [[1,1],[-1,-1],[1,-1],[0,1]]){
  for(let i=0;i<60;i++){
   const beat=i*Math.PI/30,reach=Math.sin(beat)*(l+r<0?-1:1)
   root.oars(l,r,beat,1,5);root.updateMatrixWorld(true)
   const neck=new Vector3(0,.99-.045*Math.abs(reach),.7-.11*reach)
   game.clock=beat
   const o=own.update({x:0,y:-.09,z:.55,neck,q:root.quaternion,oars:{root,l,r,beat}})
   for(const side of [-1,1]){
    const v=root.grips[side<0?0:1].getWorldPosition(new Vector3())
    const palm=o.bones['hand'+side].localToWorld(new Vector3(-side*.024,-.07,0))
    assert.ok(palm.distanceTo(v)<.005,[i,l,r,side,palm.distanceTo(v)].join(','))
   }
  }
 }
})

test('the hand away from the bucket stays on its oar while bailing',()=>{
 const root=makeSkiff(),p={id:1},game={p,players:[p],w:{time:45},clock:1},own=makeOwnBody(new Group(),game)
 root.oars(0,0,0,1,5)
 const handle=new Group()
 root.add(handle)
 for(const side of [-1,1]){
  handle.position.set(.34*side,.59,.26)
  root.updateMatrixWorld(true)
  const o=own.update({x:0,y:-.09,z:.55,neck:new Vector3(0,.99,.7),q:root.quaternion,oars:{root,l:0,r:0,beat:0},bucket:{side,handle,reach:1}})
  const v=root.grips[side<0?1:0].getWorldPosition(new Vector3())
  assert.ok(o.bones['hand'+(-side)].localToWorld(new Vector3(side*.024,-.07,0)).distanceTo(v)<.005)
  assert.ok(o.bones['hand'+side].localToWorld(new Vector3(0,-.07,0)).distanceTo(handle.position)<.005)
 }
})

test('joining a dance or playing a lute frees the hands without unequipping the sword',()=>{
 const p={id:1,tool:'sword',doing:{k:'dance',track:{pair:2}}}
 const scene=new Group(),game={mode:'play',p,walker:{},players:[p],w:{time:45},clock:1},own=makeOwnBody(scene,game)
 const at={x:0,y:0,z:0,q:scene.quaternion}
 assert.ok(own.dancing())
 const body=own.update({...at,dance:true})
 assert.equal(body.group.getObjectByName('sword'),undefined)
 delete p.doing
 p.tuneEnd=50
 assert.ok(!own.dancing()&&own.strumming())
 own.update({...at,strum:true})
 assert.equal(body.group.getObjectByName('sword'),undefined)
 assert.equal(p.tool,'sword')
})
