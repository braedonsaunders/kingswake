import test from 'node:test'
import assert from 'node:assert/strict'
import {frameFit,textSizes,textSize,saveTextSize} from '../src/zoom.js'

test('native 4K covers exactly the panel at every text size, including Retina',()=>{
 for(const dpr of [1,2])for(const [size] of textSizes){
  const {width,height,k}=frameFit(3840/dpr,2160/dpr,size)
  assert.equal(Math.floor(width*(k*dpr)),3840)
  assert.equal(Math.floor(height*(k*dpr)),2160)
  assert.ok(Number.isInteger(width)&&Number.isInteger(height))
 }
 assert.deepEqual(frameFit(3840,2160),{width:1440,height:810,k:8/3})
})
test('resizing an uneven window never uncovers an edge or changes the requested text size by more than one percent',()=>{
 for(const [w,h] of [[1987,1023],[823,767],[1373,900],[0,0],[420,915],[3440,1440]]){
  for(const [p] of textSizes){
   const {width,height,k}=frameFit(w,h,p)
   assert.ok(width*k>=w-1e-7&&height*k>=h-1e-7)
   const wanted=Math.max(1,Math.min(w/1440,h/810))*p/100
   assert.ok(Math.abs(wanted-k)<=.01*wanted)
  }
 }
})

test('the same logical layout reaches all three screens at every personal setting',()=>{
 for(const [size] of textSizes){
  const hd=frameFit(1920,1080,size)
  for(const ratio of [1,1.5,2]){
   const w=3840/ratio,h=2160/ratio
   const fit=frameFit(w,h,size)
   assert.deepEqual([fit.width,fit.height],[hd.width,hd.height])
   assert.equal(Math.round(fit.width*fit.k*ratio),3840)
   assert.equal(Math.round(fit.height*fit.k*ratio),2160)
  }
 }
})
test('text selection stays with one account through a switch or a graphics save',()=>{
 const prefs=new Map(),storage={getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v)}
 assert.equal(textSize('Tilda',storage),100)
 saveTextSize('Tilda',125,storage)
 saveTextSize('Harl',85,storage)
 saveTextSize('Tilda',999,storage)
 storage.kwOptions=JSON.stringify({quality:'high'})
 assert.equal(textSize('TILDA',storage),125)
 assert.equal(textSize('Harl',storage),85)
 assert.equal(textSize('',storage),100)
 assert.equal(textSize('someone else',storage),100)
})
test('a laptop and a narrow window keep enough room for two dialogue columns at Extra large',()=>{
 for(const [w,h] of [[1366,768],[1227,1080]]){
  let last=0
  for(const [p] of textSizes){
   const {width,height,k}=frameFit(w,h,p)
   assert.ok(width>980&&height>600)
   assert.ok(k>last)
   last=k
  }
 }
})
