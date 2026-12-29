import test from 'node:test'
import assert from 'node:assert/strict'
import {frameFit} from '../src/zoom.js'

test('native 4K covers exactly the panel at every text size, including Retina',()=>{
 for(const dpr of [1,2])for(const size of [80,100,120,145]){
  const {width,height,k}=frameFit(3840/dpr,2160/dpr,size)
  assert.equal(Math.floor(width*(k*dpr)),3840)
  assert.equal(Math.floor(height*(k*dpr)),2160)
  assert.ok(Number.isInteger(width)&&Number.isInteger(height))
 }
 assert.deepEqual(frameFit(3840,2160),{width:1440,height:810,k:8/3})
})
test('resizing an uneven window never uncovers an edge or changes the requested text size by more than one percent',()=>{
 for(const [w,h] of [[1987,1023],[823,767],[1373,900],[0,0],[420,915],[3440,1440]]){
  for(const p of [80,100,120,145]){
   const {width,height,k}=frameFit(w,h,p)
   assert.ok(width*k>=w-1e-7&&height*k>=h-1e-7)
   const wanted=Math.max(1,Math.min(w/1440,h/810))*p/100
   assert.ok(Math.abs(wanted-k)<=.01*wanted)
  }
 }
})
