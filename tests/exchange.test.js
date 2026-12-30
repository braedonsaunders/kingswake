import test from 'node:test'
import assert from 'node:assert/strict'
import {incoming} from '../shared/exchange.js'
import {tickConditions} from '../server/conditions.js'

test('the record uses the facing at impact and the actual weapon',()=>{
 const p={x:0,z:0,yaw:Math.PI/2},e={x:0,z:-1,name:'Hester',gun:'musket'}
 assert.deepEqual(incoming(p,e,'shot'),{who:'Hester',weapon:'Flintlock musket',side:'left',blocked:0})
 assert.equal(incoming(p,e,'cut',12).blocked,12)
})
test('condition ticks record actual loss for the wounded player alone',()=>{
 const p={id:3,hp:50,ills:{bleeding:2}},events=[]
 tickConditions({w:{},emit:m=>events.push(m)},p,.5,{})
 assert.equal(events[0].only,p.id)
 assert.equal(events[0].kind,'bleeding')
 assert.equal(50-events[0].n,p.hp)
})
