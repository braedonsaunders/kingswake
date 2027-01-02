import assert from 'node:assert/strict'
import test from 'node:test'
import {startFrame} from '../shared/start.js'
import {makeOpening} from '../src/opening.js'

test('the hidden camera visits the pier and each change of course once, then holds the first shot',t=>{
 const screen=new EventTarget()
 globalThis.window=screen
 globalThis.matchMedia=()=>screen
 globalThis.document={body:{classList:{add(){},remove(){}},append(){}},createElement:()=>({remove(){},style:{}})}
 t.after(()=>{delete globalThis.window;delete globalThis.document;delete globalThis.matchMedia})
 const landing=startFrame(),walker={...landing.at(4.3,45.5),y:.61,pitch:.03,yaw:landing.yaw}
 const opening=makeOpening({walker,options:{fov:70},
  p:{shipless:true,tool:'hands',look:{}},mode:'play',sound:{hushGroup(){}},w:{time:90}})
 const play=opening.prepare(),at=[]
 const camera={position:{set(x,y,z){at.push([x,z])}},rotation:{set(){}}}
 assert.equal(opening.progress,0)
 assert.equal(opening.camera(camera),0)
 assert.ok(opening.progress>0&&opening.progress<1)
 for(let i=0;i<10&&opening.warming;i++)opening.camera(camera)
 const shots=[[9,62],[54,128],[170,232],[330,276],[406,293],[480,281],[605,253]].map(([u,v])=>{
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
})
