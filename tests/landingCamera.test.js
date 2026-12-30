import assert from 'node:assert/strict'
import test from 'node:test'
import {makeOpening} from '../src/opening.js'

test('the hidden camera visits the pier and each change of course once, then holds the first shot',t=>{
 const screen=new EventTarget()
 globalThis.window=screen
 globalThis.matchMedia=()=>screen
 globalThis.document={body:{classList:{add(){},remove(){}},append(){}},createElement:()=>({remove(){},style:{}})}
 t.after(()=>{delete globalThis.window;delete globalThis.document;delete globalThis.matchMedia})
 const point=(x,z)=>({x,z}),town={port:{id:'west'},yaw:0,local:point,world:point}
 const opening=makeOpening({townAt:()=>town,walker:{x:0,y:1,z:0,pitch:0,yaw:0},options:{fov:70},
  p:{tool:'hands',look:{}},mode:'play',sound:{hushGroup(){}},w:{time:90}})
 const play=opening.prepare(),at=[]
 const camera={position:{set(x,y,z){at.push([x,z])}},rotation:{set(){}}}
 assert.equal(opening.camera(camera),0)
 for(let i=0;i<10&&opening.warming;i++)opening.camera(camera)
 assert.deepEqual(at.map(([x])=>x),[-1.75,-8,-18,-31,-49,-68])
 assert.equal(opening.warming,false)
 opening.camera(camera)
 assert.deepEqual(at.at(-1),[-68,46])
 play()
 opening.skip()
 assert.equal(opening.active,false)
})
