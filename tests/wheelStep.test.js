import test from 'node:test'
import assert from 'node:assert/strict'
import {makeWheel} from '../src/wheelStep.js'

test('scrolling that began in a menu never reaches the tools, however long it runs on',()=>{
 const w=makeWheel();let t=1000,n=0
 for(let i=0;i<14;i++)w({deltaY:40},'dialog',t+=16)
 for(let i=0;i<90;i++)n+=Math.abs(w({deltaY:Math.max(1,30-i)},'play',t+=16))
 assert.equal(n,0)
 // The hand comes back to it later, and means it.
 assert.equal(w({deltaY:100},'play',t+=400),1)
})
test('every click of a wheel is one tool, and one push on a trackpad is a few at most',()=>{
 const w=makeWheel();let t=1000;w({deltaY:0},'play',t)
 for(const way of [1,1,-1,1])assert.equal(w({deltaY:way*100},'play',t+=200),way)
 for(const way of [1,1,1])assert.equal(w({deltaY:way*3,deltaMode:1},'play',t+=200),way)
 let n=0;t+=500;for(let i=0;i<40;i++)n+=w({deltaY:Math.max(1,24-i)},'play',t+=16)
 assert.ok(n>=1&&n<=5,'steps '+n)
})
test('a small mouse click of four pixels adds up to a tool instead of being lost',()=>{
 const w=makeWheel();let t=1000,n=0;w({deltaY:0},'play',t)
 for(let i=0;i<20;i++)n+=w({deltaY:4},'play',t+=60)
 assert.equal(n,1)
})
