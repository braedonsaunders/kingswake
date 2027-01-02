import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {World} from './sailors.js'
import {ballImpact} from '../shared/ballImpact.js'
import {camps} from '../shared/marches.js'
import {campPoint} from '../shared/combat.js'
import {Y1,stairs} from '../shared/galleyDeck.js'
import {furniture} from '../shared/workshop.js'
import {makePerson} from '../src/people.js'
import {Director} from '../src/audioDirector.js'
import {restingFloor,remains} from '../src/remains.js'

const actor={id:18,hp:160,maxHp:160,x:0,y:0,z:0,angle:0,kind:'bandit'}
const from={x:.31,z:-20}
const strike=(part,n)=>ballImpact(actor,from,{x:.31,z:-.1,part},n)
const close=(x,y)=>assert.ok(Math.abs(x-y)<.00001,x+' differs from '+y)

test('the shot travels through the arm along the sight line, with a light tug for a stray pellet',()=>{
 const graze=strike('arm',7),full=strike('arm',45)
 assert.equal(graze.hard,false)
 assert.equal(full.hard,true)
 assert.ok(graze.ball<full.ball/3)
 assert.equal(full.side,1)
 close(full.x,0)
 close(full.z,1)
 assert.equal(strike('head',400).ball,1)
})

test('a leg shot costs a stride and an aimed shot, a stray pellet does neither',()=>{
 const game=new World(null,()=>{}).marches
 game.strike=(e,p,n)=>e.hp-=n
 for(const n of [5,37]){
  const e={...actor,walk:1,wind:2,follow:2}
  game.hit(e,{...from,id:1,y:0},n,'pierce',{x:.16,z:0,y:.45,part:'leg'},.3,'pistol')
  assert.equal(!!e.wind,n===5)
  assert.equal(!!e.walk,n===5)
  assert.equal(e.limp>game.w.time,n===37)
  if(n===37)assert.equal(e.limpSide,1)
 }
})

const rig=()=>{
 const a=makePerson('bandit')
 a.update(1,0,0,false,actor,1)
 return a
}
const head=a=>a.bones.head.getWorldPosition(new Vector3())
const lying=scene=>scene.children.find(o=>o.name.startsWith('Body · ')).getObjectByName('head').getWorldPosition(new Vector3())
test('the torso goes with the ball on the next frame and the reply does not repeat the kick',()=>{
 for(const [x,z] of [[0,1],[0,-1],[-1,0],[1,0]]){
  const a=rig(),b=rig(),twin=rig(),wound={...strike('chest',42),x,z,time:1.1}
  for(const r of [a,b])r.struck(x,z,1,0,wound)
  for(let frame=1;frame<=20;frame++){
   const t=1+frame/60
   for(const r of [a,b,twin])r.update(t,0,0,false,r===b&&frame>=6?{...actor,wound}:actor,t)
   const v=head(a).sub(head(twin))
   if(frame===1)assert.ok(v.x*x+v.z*z>.01)
   close(head(a).distanceTo(head(b)),0)
  }
 }
})

function hillside(){
 const b={...actor,x:9300,y:14,z:3500,actor:actor.id,at:1,by:'Bandit',wound:strike('head',130)}
 const shore={nearest:()=>({landX:0,landZ:0}),height:(x,z)=>14+(z-b.z)*.19,floor:(x,y,z)=>14+(z-b.z)*.19}
 const g={shore,w:{time:1,province:{builds:[],bodies:[b]}},clock:1,walker:b}
 return {g,b}
}
test('a fall rests on the slope, a bench, galley stairs and the saloon table',()=>{
 const {b,g}=hillside()
 const floor=restingFloor(b,g)
 close(floor(.23,-.83),-.83*.19)
 close(floor(.42,.78),.78*.19)
 g.w.province.builds.push({...b,kind:'cottage',done:true,r:0,furniture:[{kind:'table',r:0,x:b.x,z:b.z}]})
 close(restingFloor(b,g)(.21,.07),furniture.table.h)
 const deck={x:0,z:5,y:Y1}
 close(restingFloor({deck},g)(1.85,.25),.79)
 const s=stairs[0],step=restingFloor({deck:{x:0,z:(s.foot+s.head)/2,y:(s.y0+s.y1)/2}},g)
 assert.ok(step(0,.5)>step(0,-.5)+.4)
})

test('the fall takes the actual running pose without advancing a stale frame',()=>{
 const {b,g}=hillside(),scene=new Scene(),a=rig()
 a.group.position.set(b.x+.15,b.y,b.z)
 scene.add(a.group)
 a.update(1.05,1,0,false,actor,1.05)
 a.group.shotId=actor.id
 const original=head(a)
 const draw=remains(scene,g)
 draw()
 assert.equal(a.group.visible,false,'the living figure gives way to the body')
 close(original.distanceTo(lying(scene)),0)
 for(let i=1;i<=150;i++){g.clock=g.w.time=1+i/60;draw()}
 const p=lying(scene)
 assert.ok(Math.abs(p.y-g.shore.height(p.x,p.z))<.31)
})

test('a second pistol shot can catch a moving shoulder from the other side',()=>{
 const a=rig(),twin=rig(),first=strike('chest',41),next={...first,z:-1}
 a.struck(0,1,1,0,first)
 for(let frame=1;frame<=6;frame++)a.update(1+frame/60,0,0,false,actor)
 const before=head(a).z
 a.struck(0,-1,1,0,next)
 a.update(1.108,0,0,false,actor)
 assert.ok(Math.abs(head(a).z-before)<.1)
 a.update(1.203,0,0,false,actor)
 twin.update(1.203,0,0,false,actor)
 assert.ok(head(a).z<head(twin).z)
})

test('the shooter hears the contact once, even beyond the reach of a voice',()=>{
 const calls=[],game={p:{id:1},w:{province:{enemies:[]}}}
 const director=new Director({game,master:{},emit:(key,o)=>calls.push({key,...o})})
 const hit={id:1,enemy:2,kind:'pierce',gun:'musket',at:{x:0,y:1,z:60},wound:strike('arm',44)}
 director.blow({...hit,early:true})
 assert.deepEqual(calls.map(c=>c.key),['cloth','thud'])
 assert.equal(calls[0].at,undefined)
 director.blow({...hit,told:hit,wound:{...hit.wound,voice:'him'}})
 assert.deepEqual(calls.map(c=>c.key),['cloth','thud','pain-him'])
 calls.length=0
 director.blow({...hit,early:true,wound:strike('arm',6)})
 assert.deepEqual(calls.map(c=>c.key),['cloth'])
})

test('the rotated card table in camp supports the body until the camp goes away',()=>{
 const {b,g}=hillside(),c=camps.find(c=>c.objects?.some(o=>o[0]==='cards'))
 const [,u,v]=c.objects.find(o=>o[0]==='cards')
 Object.assign(b,campPoint(c,u,v))
 g.shore.height=g.shore.floor=()=>14
 close(restingFloor(b,g)(0,0),1.071)
 g.w.province.encounters={[c.id]:{retired:true}}
 close(restingFloor(b,g)(0,0),0)
})

test('a standing victim takes a step before falling, with a different throw for each weapon and joint',()=>{
 function fall(gun,part,speed=0){
  const scene=new Scene(),a=rig(),e={...actor,actor:actor.id,at:1,wound:{...strike(part,130),gun}}
  a.group.shotId=e.id;scene.add(a.group)
  for(let i=-2;i<=0;i++){
   a.group.position.x=speed*i/60
   a.update(2+i/60,0,0,false,actor)
  }
  scene.updateMatrixWorld(true)
  const g={w:{time:1,province:{builds:[],bodies:[e]}},clock:1,walker:e},draw=remains(scene,g)
  let down,advance
  for(let i=0;i<=180;i++){
   g.clock=g.w.time=1+i/60;draw()
   const p=lying(scene)
   if(i===12){assert.ok(p.y>1.28);advance=p.z}
   if(!down&&p.y<.25)down=i
  }
  const p=lying(scene)
  assert.ok(p.y<.31&&down>30&&down<105,gun+' '+part+' '+down)
  return {down,advance,x:p.x}
 }
 const charges=['pistol','musket','scatter'].map(k=>fall(k,'chest'))
 for(let i=1;i<charges.length;i++)assert.ok(charges[i].advance>charges[i-1].advance)
 assert.ok(charges[0].down>charges[2].down)
 assert.ok(fall('musket','leg').advance<fall('musket','head').advance)
 assert.ok(fall('musket','arm',3).x>fall('musket','arm',-3).x+.8)
})
