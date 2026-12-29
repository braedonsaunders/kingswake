import test from 'node:test'
import assert from 'node:assert/strict'
import {nextEmptyEdge} from '../shared/joinery.js'
import {placementError,snap,firstSpace} from '../shared/workshop.js'

const deck=(id,x,z,joinery={},r=0)=>({id,kind:'deck',done:true,x,z,y:2,r,joinery})

test('nextEmptyEdge cycles clockwise around a single deck until all four sides are fitted',()=>{
 const a=deck(1,0,0,{e00:{kind:'wall'}})
 assert.equal(nextEmptyEdge([a],a,'e00'),1)
 a.joinery.e01={kind:'wall'}
 assert.equal(nextEmptyEdge([a],a,'e01'),2)
 a.joinery.e02={kind:'window'}
 assert.equal(nextEmptyEdge([a],a,'e02'),3)
 a.joinery.e03={kind:'door'}
 assert.equal(nextEmptyEdge([a],a,'e03'),null)
})

test('nextEmptyEdge prefers outside walls on connected bays and skips opposite-owned walls',()=>{
 // Bay A at (0,0) and bay B east of it at (3,0): A's east edge (r=1) borders B's west edge (r=3).
 const a=deck(1,0,0,{e00:{kind:'wall'}})
 const b=deck(2,3,0,{})
 assert.equal(nextEmptyEdge([a,b],a,'e00'),2,'skips shared east edge r=1 to wall north outside edge r=2 first')
 a.joinery.e02={kind:'wall'}
 assert.equal(nextEmptyEdge([a,b],a,'e02'),3,'continues to west outside edge r=3')
 a.joinery.e03={kind:'wall'}
 assert.equal(nextEmptyEdge([a,b],a,'e03'),1,'falls back to open shared edge once perimeter is walled')
 b.joinery.e03={kind:'arch'}
 assert.equal(nextEmptyEdge([a,b],a,'e03'),null,'skips shared edge already fitted on opposite bay')
})

test('nextEmptyEdge stays on the fitted storey and ignores non-edge slots',()=>{
 const a=deck(1,0,0,{e00:{kind:'wall'},e01:{kind:'wall'},e02:{kind:'wall'},e03:{kind:'wall'},e10:{kind:'window'}})
 assert.equal(nextEmptyEdge([a],a,'e10'),1)
 assert.equal(nextEmptyEdge([a],a,'roof'),null)
 assert.equal(nextEmptyEdge([a],a,'loft'),null)
})

test('in-room furniture placement snaps to 5 cm, checks borders, collisions and crew clearance',()=>{
 const b=deck(1,10,20,{})
 const spot=firstSpace(b,'table',[])
 assert.equal(placementError(b,spot,[]),'')
 assert.equal(snap(10.07),10.05)
 assert.match(placementError(b,{kind:'table',x:b.x+1.1,z:b.z,r:0},[]),/border/i)
 assert.ok(placementError(b,spot,[{x:spot.x,y:b.y,z:spot.z}]),'flags standing in the footprint')
 b.furniture=[{id:1,kind:'table',x:spot.x,z:spot.z,r:spot.r}]
 assert.ok(placementError(b,{kind:'cot',x:spot.x,z:spot.z,r:0},[]),'flags overlapping furniture')
})
