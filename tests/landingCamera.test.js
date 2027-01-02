import assert from 'node:assert/strict'
import test from 'node:test'
import {startFrame} from '../shared/start.js'
import {loadAtlas} from '../server/atlas.js'
import {crossingBird,makeOpening} from '../src/opening.js'

test('the hidden camera visits the pier and each change of course once, then holds the first shot',t=>{
 const screen=new EventTarget()
 globalThis.window=screen
 globalThis.matchMedia=()=>screen
 globalThis.document={body:{classList:{add(){},remove(){}},append(){}},createElement:()=>({remove(){},style:{}})}
 t.after(()=>{delete globalThis.window;delete globalThis.document;delete globalThis.matchMedia})
 const landing=startFrame(),walker={...landing.at(4.3,45.5),y:.61,pitch:.03,yaw:landing.yaw}
 let dressed
 const game={clock:34,walker,mirror:{open({then}){dressed=then;return true}},options:{fov:70},
  p:{shipless:true,tool:'hands'},mode:'play',sound:{hushGroup(){}},w:{time:90}}
 const opening=makeOpening(game)
 const play=opening.prepare(),at=[]
 const camera={position:{set(x,y,z){at.push([x,z])}},rotation:{set(){}}}
 assert.equal(opening.progress,0)
 assert.equal(opening.camera(camera),0)
 assert.ok(opening.progress>0&&opening.progress<1)
 for(let i=0;i<10&&opening.warming;i++)opening.camera(camera)
 const shots=[[7,52],[14,68],[26,102],[-8,149],[-80,155],[-158,141],[-246,124],[-429,113]].map(([u,v])=>{
  const {x,z}=landing.at(u,v)
  return [x,z]
 })
 assert.deepEqual(at,shots)
 assert.equal(opening.warming,false)
 assert.equal(opening.progress,1)
 opening.camera(camera)
 assert.deepEqual(at.at(-1),shots.at(-1))
 play()
 opening.skip()
 assert.equal(opening.active,false)
 game.clock+=1200
 assert.equal(opening.morning(),1)
 dressed()
 game.clock+=6
 assert.equal(opening.morning(),1)
 game.clock+=54
 assert.equal(opening.morning(),.5)
 game.clock+=54
 assert.equal(opening.morning(),0)
 assert.equal(game.w.time,90)
})

test('both flights clear the water and trees on the approach',()=>{
 const {at}=startFrame(),land=loadAtlas()
 for(let i=0;i<9;i++)for(let t=i<4?5:7;t<=(i<4?11.25:14.5);t+=.05){
  const b=crossingBird(i,t),p=at(b.x,b.z)
  assert.ok(b.y>2&&land.height(p.x,p.z)<0,`bird ${i} at ${t}`)
 }
})
