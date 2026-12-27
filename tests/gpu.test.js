import test from 'node:test'
import assert from 'node:assert/strict'
import {rank,plain,suits} from '../src/gpu.js'
const angle=(maker,name)=>`ANGLE (${maker}, ${name} (0x00001912) Direct3D11 vs_5_0 ps_5_0, D3D11)`
test('a built-in graphics chip is told from a gaming card',()=>{
 for(const n of ['Intel(R) HD Graphics 530','Intel(R) UHD Graphics','Intel(R) Iris(R) Xe Graphics'])assert.equal(rank(angle('Intel',n)),0,n)
 for(const n of ['AMD Radeon(TM) Graphics','AMD Radeon(TM) Vega 8 Graphics','AMD Radeon 680M','AMD Radeon(TM) RX Vega 10 Graphics'])assert.equal(rank(angle('AMD',n)),0,n)
 for(const n of ['NVIDIA GeForce GTX 1650','NVIDIA GeForce GTX 1660 Ti','NVIDIA GeForce RTX 3050 Laptop GPU'])assert.equal(rank(angle('NVIDIA',n)),1,n)
 for(const n of ['NVIDIA GeForce RTX 2060','NVIDIA GeForce RTX 3060 Laptop GPU','NVIDIA GeForce RTX 3070 Laptop GPU'])assert.equal(rank(angle('NVIDIA',n)),2,n)
 assert.equal(rank(angle('AMD','AMD Radeon RX 6600M')),2);assert.equal(rank(angle('AMD','AMD Radeon RX 5500M')),1)
 assert.equal(rank('ANGLE (Apple, ANGLE Metal Renderer: Apple M5 Max, Unspecified Version)'),2)
 assert.equal(rank('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)'),0)
 assert.equal(suits({rank:0}),'low');assert.equal(suits({rank:1}),'balanced')
})
test('its name reads like a name',()=>{
 assert.equal(plain(angle('NVIDIA','NVIDIA GeForce RTX 3060 Laptop GPU')),'GeForce RTX 3060 Laptop GPU')
 assert.equal(plain(angle('Intel','Intel(R) UHD Graphics')),'Intel UHD Graphics')
 assert.equal(plain('ANGLE (Apple, ANGLE Metal Renderer: Apple M5 Max, Unspecified Version)'),'Apple M5 Max')
})
