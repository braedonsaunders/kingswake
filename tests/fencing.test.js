import test from 'node:test'
import assert from 'node:assert/strict'
import {makeHands} from '../src/hands.js'
import {makePerson} from '../src/people.js'
import {arms,melee} from '../shared/weapons.js'
import {parryCue} from '../src/edgeFeel.js'
import {contactOf,commitFeint,chooseZone,opponent,stroke,zoneInput} from '../src/fencing.js'
import {linePose} from '../src/bladeMotion.js'
import {newGrowth,setRank} from '../shared/growth.js'
import {zones} from '../shared/duel.js'

test('a short mouse gesture and a thumb flick agree, drift and diagonal jitter leave the guard alone',()=>{
 for(const [x,y,z] of [[0,-1,'top'],[-1,0,'left'],[1,0,'right'],[0,1,'low']]){
  const out=[],input=zoneInput(a=>out.push(a))
  input.mouse(x*6,y*6,1);input.mouse(x*5,y*5,1.18)
  input.stick(.21,.05);input.stick(.57,-.55)
  assert.deepEqual(out,[])
  input.mouse(4*x,4*y,1.21)
  input.stick(x*.69,y*.69);input.stick(x*.87,y*.87)
  assert.deepEqual(out,[z,z])
 }
})
test('a live switch spends just one feint and a held guard sends a pose',()=>{
 const c={...stroke('sword',true),zone:'top',start:5}
 const g={cut:c,mode:'play',zone:'top',p:{tool:'sword'},w:{time:645},swing:.2,clock:5.4}
 const events=[],choose=z=>chooseZone(g,z,(t,m)=>events.push(m),()=>events.push('pose'))
 choose('low');choose('right')
 assert.deepEqual(events,[{move:'feint',zone:'low',seen:645}])
 assert.equal(c.fromZone,'top');assert.equal(c.zone,'low')
 g.p.guard=true;g.swing=0;choose('left')
 assert.equal(events[1],'pose')
 g.p.tool='bow';choose('top');assert.equal(g.zone,'left')
})
test('the four lines keep distinct silhouettes and meet on the point',()=>{
 for(const first of [false,true]){
  const starts=new Set()
  for(const z of zones){
   starts.add(linePose([],first,z,0).join())
   for(const move of ['gap','down','knockback','disarm',null])
    for(let i=0;i<=20;i++){
     const a=linePose([],first,z,i/20,i/20,'left',false,false,move)
     assert.ok(a.every(Number.isFinite))
    }
   assert.ok(linePose([],first,z,.5)[2]<(first?-7:-.7))
  }
  assert.equal(starts.size,4)
 }
})
test('the sign follows the nearest threat in front, never an onlooker or someone behind',()=>{
 const g={p:{tool:'sword',id:1,x:0,z:0,yaw:0},w:{time:10}}
 const crowd=[{x:0,z:-1},{x:0,z:1,target:1},{x:0,z:-3,target:2}]
 assert.equal(opponent(g,crowd),undefined)
 const e={x:0,z:-4,target:1,wind:11}
 assert.equal(opponent(g,[...crowd,{x:0,z:-2,target:1},e]),e)
 g.p.tool='bow';assert.equal(opponent(g,[e]),undefined)
})
test('a switch during the draw waits for the feint window, a switch back cancels it',()=>{
 const c={...stroke('sword',true),zone:'left',start:5}
 const g={cut:c,mode:'play',zone:'left',p:{tool:'sword'},w:{time:600},swing:.1,clock:5.06}
 const events=[],send=(t,m)=>events.push(m)
 chooseZone(g,'low',send);assert.equal(c.pending,'low')
 chooseZone(g,'left',send);assert.equal(c.pending,null)
 chooseZone(g,'right',send);assert.equal(events.length,0)
 g.clock=c.start+c.contact-.11;commitFeint(g,send)
 assert.deepEqual(events,[{move:'feint',zone:'right',seen:600}])
 assert.equal(c.pending,null)
})
test('the perfect block light stays out for a heavy charge against a dagger',()=>{
 const p={tool:'knife',stamina:100}
 assert.equal(parryCue(p,'charge',.1,0,{beast:true,move:'charge'}),false)
 assert.equal(parryCue(p,'cut',.1,0,{move:'cut'}),true)
})
test('every hand weapon crosses the contact frame with a real grip and trail',()=>{
 const rig=makeHands()
 for(const tool of ['sword','hands',...Object.keys(arms).filter(melee)]){
  const p={tool,gear:{[tool]:true}},g={p,w:{},fight:true,zone:'top',power:true}
  for(let i=0;i<21;i++)rig.update(.02,4+i*.02,tool,0,0,16/9,g)
  const c=g.cut={...stroke(tool,true),zone:'top',start:5}
  for(const age of [c.contact*.52,c.contact,c.contact+.08,c.period-.012]){
   g.clock=g.w.time=5+age
   rig.update(.02,g.clock,tool,age/c.period,0,16/9,g)
   rig.scene.updateMatrixWorld(true)
   rig.scene.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),tool))
  }
 }
})
test('a knocked down fighter rises, a disarmed fighter cannot show a drawn sword',()=>{
 const a=makePerson('bandit'),e={target:1,disarmed:12,knockedUntil:11.35}
 for(let i=0;i<140;i++){
  const t=9.6+i*.02
  a.update(t,0,0,false,e,t)
  if(i===56){assert.equal(a.weapon.visible,false);assert.ok(a.bones.hips.position.y<.38)}
 }
 assert.ok(a.bones.hips.position.y>.7)
 assert.equal(a.weapon.visible,true)
})
test('trained wrists shorten contact and recovery, Close watch can turn at the last instant',()=>{
 const p={tool:'sword',growth:newGrowth(),gear:{knife:true},belt:['knife']}
 const base=stroke('sword',false,false,false,p)
 setRank(p,'oneHanded',70)
 const quick=stroke('sword',false,false,false,p)
 assert.ok(quick.period<base.period&&quick.contact<base.contact)
 assert.equal(contactOf({...p,cutAt:1}),quick.contact)
 assert.equal(contactOf({...p,cutAt:1,pairAt:1}),stroke('sword',false,false,true,p).contact)
 const events=[]
 const turn=()=>{
  const c={...stroke('sword',false,false,true,p),zone:'right',start:1}
  const g={p,cut:c,mode:'play',zone:'right',w:{time:5},swing:.8,clock:1+c.contact-.025}
  chooseZone(g,'left',(t,m)=>events.push(m))
 }
 turn();assert.equal(events.length,0)
 setRank(p,'dualWield',75);p.growth.choices.dualWield75='twinWatch'
 turn();assert.deepEqual(events,[{move:'feint',zone:'left',seen:5}])
})
