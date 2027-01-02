import test from 'node:test'
import assert from 'node:assert/strict'
import {Director} from '../src/audioDirector.js'
import {hearFlock} from '../src/stockSound.js'
import {bank} from '../src/soundbank.js'

test('two listeners hear a single flock and only moving collars ring',()=>{
 const heads=[{kind:'sheep',x:2,y:1,z:0,v:1.4}],ship={x:7,z:3,yaw:Math.PI/2,stalls:{heads}}
 const people=[{ship},{ship,mate:1}]
 for(const x of [5,9]){
  const log=[],d=new Director({emit:(k,o)=>log.push({k,...o})})
  const run=(t,ear)=>{for(let i=0;i<120;i++)for(let j=0;j<2;j++)hearFlock(d,people,ear,t+i/10,1)}
  run(0,{x,z:1})
  assert.ok(log.every(o=>bank[o.k]&&o.at.x===7&&o.at.z===5))
  const count=k=>log.filter(o=>o.k===k).length
  assert.ok(count('collar')>=5&&count('collar')<=7)
  assert.ok(count('baa')>=1&&count('baa')<=2)
  assert.ok(count('hoof-board')>=20&&count('hoof-board')<25)
  heads[0].v=0;log.length=0;run(12,{x,z:1})
  assert.ok(log.every(o=>o.k==='baa'))
  heads[0].v=1.4;log.length=0;run(24,{x:99,z:99})
  assert.equal(log.length,0)
 }
})
test('a sleeping flock makes no sound until the dog wakes it',()=>{
 const sounds=[],d=new Director({emit:k=>sounds.push(k)})
 const h={kind:'sheep',x:1,y:0,z:1,v:0},p={flock:{heads:[h]}}
 const listen=t=>hearFlock(d,[p],h,t,0)
 for(let i=0;i<50;i++)listen(1800+i)
 assert.deepEqual(sounds,[])
 p.companion={bark:1850}
 for(let i=0;i<14;i++)listen(1850+i)
 assert.ok(sounds.includes('baa')&&sounds.every(k=>k==='baa'))
})

test('each travelling breed calls in its own voice and only sheep wear bells',()=>{
 for(const [kind,call] of [['hen','cluck'],['pig','pig'],['cow','moo']]){
  const sounds=[],d=new Director({emit:k=>sounds.push(k)})
  const h={kind,x:1,y:0,z:1,v:1}
  for(let i=0;i<24;i++)hearFlock(d,[{flock:{heads:[h]}}],h,300+i,0)
  assert.ok(sounds.includes(call)&&!sounds.includes('collar')&&!sounds.includes('baa'))
 }
})
