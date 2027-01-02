import test from 'node:test'
import assert from 'node:assert/strict'
import {groundCame,newGround} from '../src/newGround.js'

test('every listener hears of new ground once, wherever it reaches',()=>{
 const country={}
 groundCame(country,0,0,100)
 const a=newGround(country),b=newGround(country)
 assert.equal(a(),null)
 groundCame(country,1000,2000,500,300)
 const under=a()
 assert.equal(under(1400,2200,16),true)
 assert.equal(under(990,1990,4),true)
 assert.equal(under(0,0,100),false)
 assert.equal(a(),null)
 assert.equal(b()(1499,2299,8),true)
 assert.equal(newGround(undefined)(),null)
})

test('sheets that come together are answered together',t=>{
 let now=0
 t.mock.method(performance,'now',()=>now)
 const country={},heard=newGround(country,250,1500)
 groundCame(country,0,0,100)
 now=200;assert.equal(heard(),null)
 groundCame(country,500,0,100)
 now=400;assert.equal(heard(),null)
 now=451
 const under=heard()
 assert.ok(under(0,0,10)&&under(500,0,10))
 // A long trickle does not hold it back for good.
 for(let i=0;i<9;i++){groundCame(country,0,0,100);now+=200;if(i<7)assert.equal(heard(),null)}
 assert.ok(heard())
})
