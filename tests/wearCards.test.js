import test from 'node:test'
import assert from 'node:assert/strict'
import '../src/cloth.js'

test('an individual tint wins over the whole rail and a closed tab stops painting',async t=>{
 const pending=[],written=[]
 const ink={clearRect(){},drawImage(){},getImageData(){return {data:new Uint8ClampedArray(176*176*4).fill(255)}}}
 globalThis.document={createElement:()=>({getContext:()=>ink})}
 globalThis.Image=class{set src(url){pending.push(()=>this.onload())}}
 t.after(()=>{delete globalThis.document;delete globalThis.Image})
 const {paintCards}=await import('../src/wearCards.js')
 const card=h=>({dataset:{h},isConnected:true,getContext:()=>({putImageData(d){written.push([h,d.data[1]])}})})
 const first=card('0'),second=card('1'),last=card('2')
 const rail=paintCards({querySelectorAll:()=>[first,second,last]},{})

 second.dataset.t='16711680'
 const tint=paintCards({querySelectorAll:()=>[second]},{})
 first.isConnected=false
 assert.equal(pending.length,1)
 pending[0]()
 await Promise.all([rail,tint])
 assert.deepEqual(written,[['1',0],['2',255]])
})
