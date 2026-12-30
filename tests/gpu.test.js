import test from 'node:test'
import assert from 'node:assert/strict'
import {rank,plain,suits} from '../src/gpu.js'
test('a built-in graphics chip is told from a gaming card',()=>{
 for(const n of ['Intel(R) HD Graphics 530','Intel(R) UHD Graphics','Intel(R) Iris(R) Xe Graphics'])assert.equal(rank(n),0,n)
 for(const n of ['AMD Radeon(TM) Graphics','AMD Radeon(TM) Vega 8 Graphics','AMD Radeon 680M','AMD Radeon(TM) RX Vega 10 Graphics'])assert.equal(rank(n),0,n)
 for(const n of ['NVIDIA GeForce GTX 1650','NVIDIA GeForce GTX 1660 Ti','NVIDIA GeForce RTX 3050 Laptop GPU'])assert.equal(rank(n),1,n)
 for(const n of ['NVIDIA GeForce RTX 2060','NVIDIA GeForce RTX 3060 Laptop GPU','NVIDIA GeForce RTX 3070 Laptop GPU'])assert.equal(rank(n),2,n)
 assert.equal(rank('AMD Radeon RX 6600M'),2);assert.equal(rank('AMD Radeon RX 5500M'),1)
 assert.equal(rank('Apple M5 Max'),2)
 assert.equal(rank('SwiftShader Device'),0)
 assert.equal(suits({rank:0}),'low');assert.equal(suits({rank:1}),'balanced')
})
test('its name reads like a name',()=>{
 assert.equal(plain('NVIDIA GeForce RTX 3060 Laptop GPU'),'GeForce RTX 3060 Laptop GPU')
 assert.equal(plain('Intel(R) UHD Graphics'),'Intel UHD Graphics')
 assert.equal(plain('Apple M5 Max'),'Apple M5 Max')
})

test('a returning player keeps picture settings, controls and volume',async()=>{
 const {preferences}=await import('../src/preferences.js')
 for(const [name,quality] of [['low','low'],['balanced','balanced'],['high','high'],['medium','balanced'],['Performance','low']]){
  const old={quality:name,buttons:{use:'KeyU'},volume:0,invert:true,uiSize:115,resolution:'75',captions:'always',music:30,mute:false}
  const settings=preferences(JSON.stringify(old),{rank:0})
  for(const [key,value] of Object.entries({...old,quality}))assert.deepEqual(settings[key],value)
 }
 assert.equal(preferences('{',{rank:0}).quality,'low')
 assert.equal(preferences('{"quality":"broken"}',{rank:2}).quality,'balanced')
})
