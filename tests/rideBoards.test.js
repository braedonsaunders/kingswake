import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {pastBoards} from '../src/rideCamera.js'
test('the eye behind a carriage stays on the rider’s side of a signboard',()=>{
 const o=new Group();o.position.set(0,3,-5);o.rotation.y=.3;o.userData.board=[1.5,.6];o.updateMatrixWorld(true)
 const see=(z,x=0,y=3)=>pastBoards([o],x,1.8,z-7,x,y,z)
 assert.equal(see(-6.5),1,'well past it')
 const k=see(-1);assert.ok(k<.6&&k>.2,'in front of it: '+k)
 assert.equal(see(-1,6),1,'beside it');assert.equal(see(-1,0,11),1,'over it')
 for(let z=-8;z<3;z+=.1){const t=see(z),at=z-7+7*t,far=Math.abs(at+5);assert.ok(t===1||far>.3||t<=.22)}
})
