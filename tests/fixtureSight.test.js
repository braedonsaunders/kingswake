import {cabinOf} from '../shared/cabins.js'
import {cabinOffer} from '../src/cabinUse.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {seesBed,seesDoor,seesPiece} from '../src/fixtureSight.js'
import {nearestDoor} from '../shared/joinery.js'

test('a bed must be under the sight, within reach and on this storey',()=>{
 const q={x:0,y:3,z:0,yaw:0,pitch:-.72},f={kind:'bed',r:1,x:0,z:-1.5,y:3},room={things:[f]}
 assert.ok(seesBed(q,room))
 for(const change of [{pitch:0},{yaw:Math.PI},{z:2},{y:6}])assert.ok(!seesBed({...q,...change},room))
 assert.ok(!seesBed(q,{things:[]}))
 assert.ok(seesPiece(q,{...f,kind:'cot'},3))
 assert.ok(!seesPiece({...q,yaw:Math.PI},{...f,kind:'chest'},3))
 assert.ok(seesBed(q,{kind:'cottage',x:.9,y:3,z:0,r:0}))
 assert.ok(seesBed(q,{kind:'cabin',x:1.12,y:3,z:-.25,r:1}))
})
test('a nearby panel door is silent behind the player',()=>{
 const b={x:0,y:0,z:0,r:0,joinery:{e00:{kind:'door'}}},q={x:0,z:2.5,y:0,yaw:0,pitch:0}
 assert.ok(nearestDoor([b],q,seesDoor))
 assert.equal(nearestDoor([b],{...q,yaw:Math.PI},seesDoor),undefined)
})
test('a refurnished cottage loses its original bed',()=>{
 const b={kind:'cottage',x:.9,z:0,r:0,y:3,furniture:[]},q={x:0,y:3,z:0,yaw:0,pitch:-.72}
 assert.ok(!seesBed(q,b))
 b.furniture.push({kind:'cot',x:0,z:-1.5,r:0})
 assert.ok(seesBed(q,b))
})

test('a ship bunk also needs the sight, including when crouched',()=>{
 const ship={hull:'frigate'},c=cabinOf(ship.hull),g={p:{ship}}
 const q={x:c.bed.x+1.15,z:c.bed.z,y:c.floor,yaw:-Math.PI/2,pitch:-.8}
 assert.equal(cabinOffer(g,q)?.text,'Sleep until morning')
 assert.equal(cabinOffer(g,{...q,pitch:0}),undefined)
 assert.equal(cabinOffer(g,{...q,pitch:-.3,posture:1})?.text,'Sleep until morning')
})
test('the bed in a connected room is hidden by a closed door',()=>{
 const q={x:0,y:0,z:2.1,yaw:0,pitch:-.73},door={kind:'door'},b={x:0,y:0,z:0,r:0,joinery:{e00:door}}
 const room={bays:[b],things:[{x:0,y:0,z:.35,r:1,kind:'cot'}]}
 assert.ok(!seesBed(q,room))
 door.open=true
 assert.ok(seesBed(q,room))
})
