import test from 'node:test'
import {Group,Vector3} from 'three'
import {deckGrade} from '../src/deckPeople.js'
import assert from 'node:assert/strict'
import {makeHands} from '../src/hands.js'
import {makePerson} from '../src/people.js'
import {arms,melee} from '../shared/weapons.js'
import {parryCue} from '../src/edgeFeel.js'
import {forecast,pressTime,contactOf,commitFeint,chooseZone,moveNames,opponent,stroke,zoneInput} from '../src/fencing.js'
import {linePose} from '../src/bladeMotion.js'
import {choose,newGrowth,setRank} from '../shared/growth.js'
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

test('a guard after a stalled frame never claims more than one future tick',()=>{
 const g={w:{time:616.304},line:{confirmed:615.8}}
 assert.equal(pressTime(g),615.9)
 g.w.time=615.849
 assert.equal(pressTime(g),g.w.time)
 g.w.time=615.758
 assert.equal(pressTime(g),g.w.time)
})

const swordsman=zone=>({id:1,tool:'sword',gear:{sword:true},worn:{},growth:newGrowth(),zone,spar:2})
const ankle=(a,s)=>a.bones['foot'+s].getWorldPosition(new Vector3())
const sole=(a,s,z=0)=>a.bones['foot'+s].localToWorld(new Vector3(0,-.08,z))
test('the rear boot rolls on a fixed toe as the front boot advances and recovers',()=>{
 const a=makePerson('player','sailor'),hits=[]
 for(const zone of zones){
  const p=swordsman(zone)
  let toe,front
  for(let i=-50;i<=60;i++){
   const t=10+i*.01
   if(i===0)p.cutAt=10
   a.update(t,0,0,false,p,t)
   if(i<0)continue
   toe??=sole(a,-1,-.18);front??=ankle(a,1)
   assert.ok(sole(a,-1,-.18).distanceTo(toe)<.003,zone+' '+i)
   if(i===10)assert.ok(ankle(a,1).y>.105)
   if(i===19){
    assert.ok(ankle(a,1).z<front.z-.19&&ankle(a,-1).y>.14)
    const palm=a.bones.hand1.getWorldPosition(new Vector3())
    for(const other of hits)assert.ok(other.distanceTo(palm)>.14)
    hits.push(palm)
   }
   if(i===60)assert.ok(ankle(a,1).distanceTo(front)<.005)
  }
 }
})
test('the blades meet in every matching guard at sword distance',()=>{
 for(const zone of zones){
  const a=makePerson('player','sailor'),b=makePerson('raider'),p=swordsman(zone)
  const foe={move:'cut',zone,target:p.id,wind:10,duration:1.18}
  b.group.position.z=-2.14
  for(let i=-70;i<=0;i++){
   const t=10+i*.01
   b.group.rotation.y=Math.PI
   a.update(t,0,0,true,p,t);b.update(t,0,0,false,foe,t)
  }
  const edge=who=>{
   const v=new Vector3(),w=new Vector3()
   assert.ok(who.edge(v,w))
   return [v,w]
  }
  const [u,v]=edge(a),[x,y]=edge(b)
  let gap=Infinity
  const s=new Vector3(),t=new Vector3()
  for(let i=0;i<=60;i++)for(let j=0;j<=60;j++)gap=Math.min(gap,s.lerpVectors(u,v,i/60).distanceTo(t.lerpVectors(x,y,j/60)))
  assert.ok(gap<.035,zone+' '+gap)
 }
})

test('each boot finds its own tread, then stays in hull coordinates when the deck moves',()=>{
 const a=makePerson('player','sailor'),p=swordsman('low')
 let probes=0
 const stairs={height:(x,z)=>{probes++;return z<0?.16:0}}
 for(let i=0;i<75;i++)a.update(1+i/60,0,0,true,p,1+i/60,stairs)
 assert.ok(Math.abs(sole(a,1).y-.16)<.002)
 assert.ok(Math.abs(sole(a,-1).y)<.002)
 assert.ok(probes<=9)
 p.travel={deck:{id:'ship',x:2,z:3,yaw:0}}
 const before=probes
 for(let i=0;i<60;i++){
  a.group.position.set(i/10,4+Math.sin(i/10),.1*i)
  a.group.rotation.set(.03,i*.02,.09,'YXZ')
  a.update(3+i/60,0,0,true,p,3+i/60,stairs)
  const local=a.group.worldToLocal(sole(a,1))
  assert.ok(Math.abs(local.y)<.003)
  assert.ok(Math.abs(local.z+.215)<.01)
 }
 assert.equal(probes,before)
})
test('circling takes alternating steps without dragging the planted foot',()=>{
 const a=makePerson('player','sailor'),p=swordsman('right')
 const high=[0,0]
 let feet
 for(let i=-45;i<100;i++){
  const angle=Math.max(0,i/125)
  a.group.position.set(1.8*Math.sin(angle),0,1.8*Math.cos(angle))
  a.group.rotation.y=angle
  a.update(10+i/60,i>0?.36:0,0,true,p,10+i/60)
  const now=[ankle(a,-1),ankle(a,1)]
  if(i>0){
   assert.ok(now.some((v,j)=>v.distanceTo(feet[j])<.003),'skated at '+i)
   for(const [j,v] of now.entries())high[j]=Math.max(high[j],v.y)
  }
  feet=now
 }
 assert.ok(high.every(y=>y>.153))
})
test('disarm releases the existing blade in the last grip and clears it on recovery',()=>{
 const a=makePerson('duelist'),p={target:1,zone:'right'}
 a.update(1,0,0,false,p,1)
 const n=a.group.children.length,from=a.weapon.getWorldPosition(new Vector3())
 Object.assign(p,{finishedAt:1,finishedBy:'disarm',disarmed:2.65})
 a.update(1.01,0,0,false,p,1.01)
 const loose=a.group.children.at(-1)
 assert.equal(a.weapon.visible,false)
 assert.equal(a.group.children.length,n+1)
 assert.ok(loose.position.distanceTo(from)<.04)
 a.update(1.67,0,0,false,p,1.67)
 assert.ok(loose.position.y<.11&&loose.position.x>from.x+.5)
 a.update(2.7,0,0,false,p,2.7)
 assert.equal(a.group.children.length,n)
 assert.equal(a.weapon.visible,true)
})

test('the shoulder stays outside the lens through every strike and two-handed gather',()=>{
 const rig=makeHands(),end=new Vector3()
 for(const tool of ['sword',...Object.keys(arms).filter(melee)])for(const zone of zones){
  const p={tool,gear:{[tool]:true},zone},g={p,w:{},zone,fight:true}
  const c={...stroke(tool,false,false,false),zone,start:5}
  for(let i=-25;i<=55;i++){
   const age=i/70
   g.clock=g.w.time=5+age
   if(i===0)g.cut=c
   if(age>=c.contact)c.hit=5+c.contact
   g.swing=age>0&&age<c.period?age/c.period:0
   rig.update(1/70,g.clock,tool,g.swing,0,16/9,g)
   rig.scene.updateMatrixWorld()
   const a=rig.camera.fov*Math.PI/360
   rig.scene.traverseVisible(o=>{
    if(!o.userData.quilt)return
    end.set(0,6.6,0).applyMatrix4(o.matrixWorld)
    assert.ok(-end.y*Math.cos(a)+end.z*Math.sin(a)>.94,tool+' '+zone+' '+age)
   })
  }
 }
})
test('the feet take the roll and pitch of a live hull without leaning the fighter',()=>{
 const root=new Group(),g={drawnHull:()=>root},p=swordsman('right')
 const floor={grade:(deck,out)=>deckGrade(g,deck,out)}
 const a=makePerson('player','sailor')
 p.travel={deck:{id:'p:3',x:0,z:0,yaw:0}}
 for(let i=0;i<90;i++){
  const t=i/60+5
  root.rotation.set(.12*Math.cos(t),.31*t,.16*Math.sin(t),'YXZ')
  a.group.rotation.y=root.rotation.y
  a.update(t,0,0,true,p,t,floor)
  if(i<20)continue
  for(const s of [1,-1]){
   const at=root.worldToLocal(sole(a,s))
   assert.ok(Math.abs(at.y)<.006,at.y)
  }
 }
})
test('a learned finishing line is visible before the server answers, and expires at projected contact',()=>{
 const p=swordsman('low')
 setRank(p,'blade',100)
 choose(p,'bladeBack')
 p.lastCuts={weapon:'sword',at:10,lines:[{zone:'right'},{zone:'top'}]}
 const g={p,w:{time:10.4},clock:1,cut:{...stroke('sword',false,false,false,p),zone:'low',start:1}}
 forecast(g)
 assert.equal(g.cut.finisher,'gap')
 g.w.time=10.91
 forecast(g)
 assert.equal(g.cut.finisher,null)
})

test('a move is named the first three times and then left to the bodies, but always in practice',()=>{
 const store={},named=moveNames(store),p={name:'Rowan'}
 for(const at of [1,2,3]){
  assert.equal(named(p,'PARRY',at),true)
  // The same blow keeps its word for as long as it is on the screen.
  assert.equal(named(p,'PARRY',at),true)
 }
 assert.equal(named(p,'PARRY',4),false)
 assert.equal(named(p,'RIPOSTE',4),true)
 assert.equal(named({...p,practice:true},'PARRY',5),true)
 // Remembered for the next evening, and each person learns their own.
 assert.equal(moveNames(store)(p,'PARRY',9),false)
 assert.equal(moveNames(store)({name:'Iris'},'PARRY',9),true)
})
