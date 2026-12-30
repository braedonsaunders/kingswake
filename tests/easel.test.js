import test from 'node:test'
import assert from 'node:assert/strict'
import {easel,lend} from '../src/easel.js'

function studio(t){
 const printed=[],reads=[]
 const page={clearRect(){printed.length=0},putImageData(image){printed.push(image.data[0])}}
 globalThis.document={createElement:()=>({getContext:()=>page})}
 globalThis.ImageData=class{constructor(data){this.data=data}}
 t.after(()=>{delete globalThis.document;delete globalThis.ImageData;lend(null)})
 const ready=work=>work!==r.waiting
 const r={
  _pipelines:{isReady:ready,get:pipeline=>({pipeline}),backend:{get:pipeline=>({error:pipeline===r.broken})}},
  late:{pending:9},target:'game',
  getRenderTarget(){return this.target},setRenderTarget(value){this.target=value},
  getClearColor(){},getClearAlpha(){},setClearColor(){},clear(){},
  render(scene){this._pipelines.isReady(scene.isScene?'model':'paper')},
  readRenderTargetPixelsAsync(){return new Promise(resolve=>reads.push(value=>resolve(Uint8Array.of(value,0,0,255))))}
 }
 lend(r)
 return {...easel(),r,reads,printed,ready}
}

test('a still waits for its model and paper, even when the rest of the lake is busy',async t=>{
 const {paint,r,reads,ready,canvas}=studio(t)
 t.mock.timers.enable({apis:['setTimeout']})
 r.waiting='model'
 const picture=new Promise(resolve=>paint({},1,1,resolve))
 assert.equal(reads.length,0)
 assert.equal(r._pipelines.isReady,ready)
 assert.equal(r.target,'game')
 r.waiting='paper'
 t.mock.timers.tick(80)
 assert.equal(reads.length,0)
 r.waiting=null
 t.mock.timers.tick(80)
 assert.equal(reads.length,1)
 reads.shift()(1)
 assert.equal(await picture,canvas)
})

test('a late portrait cannot cover a tool selected while the portrait was on its way',async t=>{
 const {paint,reset,reads,printed}=studio(t)
 paint({},1,1)
 reset()
 const next=new Promise(resolve=>paint({},1,1,resolve))
 reads.shift()(1)
 await new Promise(resolve=>setImmediate(resolve))
 assert.deepEqual(printed,[])
 reads.shift()(2)
 await next
 assert.deepEqual(printed,[2])
})

test('a slow shader can finish after two seconds, but a failed one releases the catalogue',async t=>{
 const {paint,canvas,r,reads}=studio(t)
 t.mock.timers.enable({apis:['setTimeout']})
 r.waiting='model'
 const first=new Promise(resolve=>paint({},1,1,resolve))
 for(let i=0;i<26;i++)t.mock.timers.tick(80)
 assert.equal(reads.length,0)
 r.waiting=null
 t.mock.timers.tick(400)
 assert.equal(reads.length,1)
 reads.shift()(4)
 assert.equal(await first,canvas)
 r.waiting=r.broken='paper'
 const next=new Promise(resolve=>paint({},1,1,resolve))
 assert.equal(await next,null)
 assert.equal(reads.length,0)
})

test('an untouched workshop preview finishes even when nobody drags to turn it',async t=>{
 const {paint,canvas,r,reads,printed}=studio(t)
 t.mock.timers.enable({apis:['setTimeout']})
 canvas.isConnected=true
 r.waiting='model'
 paint({},1,1)
 assert.equal(reads.length,0)
 r.waiting=null
 t.mock.timers.tick(80)
 assert.equal(reads.length,1)
 reads.shift()(3)
 await new Promise(resolve=>setImmediate(resolve))
 assert.deepEqual(printed,[3])
})
