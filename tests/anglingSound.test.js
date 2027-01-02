import test from 'node:test'
import assert from 'node:assert/strict'
import {anglingSound} from '../src/anglingSound.js'

for(const ice of [false,true])test('one line from rod to net, with two listeners '+(ice?'on ice':'on shore'),()=>{
 for(const ear of [{x:0,z:0},{x:4,z:0}]){
  const heard=[],s={ear,warm(){},emit:(k,o)=>heard.push({k,...o})},listen=anglingSound()
  const q={x:0,z:0,y:2},f={x:11,z:0,ice,great:true}
  function tick(t,phase,extra={}){
   if(phase)Object.assign(f,{phase,at:t})
   Object.assign(f,extra)
   for(let i=0;i<4;i++)listen(s,1,q,f,null,t)
  }
  tick(1,'wind');tick(1.6,'flight');tick(2.6,'wait');tick(3,null,{tug:3});tick(4,'nibble')
  tick(5,'bite');tick(5.6,'fight',{reeling:true})
  tick(6.2,null,{run:true,turn:6.2,payout:1})
  tick(6.9);tick(7.3)
  tick(8,'net',{run:false})
  for(let i=0;i<5;i++)listen(s,1,q,null,{at:9},9)
  assert.deepEqual(heard.map(o=>o.k),['swing','plop','reel','plop','strike',ice?'bubbles':'splash','reel',ice?'bubbles':'slap','reel','catch','landed'])
  assert.deepEqual(heard.map(o=>o.at.x),[0,11,0,11,0,11,0,11,0,11,0])
  const n=heard.length
  tick(15,'fight',{reeling:false,payout:0});tick(16,'lost',{reason:'snap'});tick(25)
  assert.deepEqual(heard.slice(n).map(o=>o.k),[ice?'bubbles':'splash','snap'])
 }
})
