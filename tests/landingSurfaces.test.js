import test from 'node:test'
import assert from 'node:assert/strict'
import {setImmediate as turn} from 'node:timers/promises'
import {KTX2Loader} from 'three/examples/jsm/loaders/KTX2Loader.js'
import {loadSurfaces,needSurface} from '../src/surfaces.js'
import {setCurtain,finishStreamFrame} from '../src/streamQueue.js'

test('the pier can finish without brick or leather, but a nearby kiln brings both brick maps forward',async t=>{
 const requests=[]
 t.mock.timers.enable({apis:['setTimeout']})
 t.mock.method(KTX2Loader.prototype,'detectSupport',()=>{})
 t.mock.method(KTX2Loader.prototype,'parse',(buf,done)=>done({}))
 t.mock.method(globalThis,'fetch',async url=>{
  requests.push(url)
  return {ok:true,status:200,arrayBuffer:async()=>new ArrayBuffer(1)}
 })
 globalThis.document={}
 setCurtain(true)
 t.after(()=>{delete globalThis.document;setCurtain(false)})
 let settled=false
 loadSurfaces({}).then(()=>{settled=true})
 await turn()
 assert.ok(requests.includes('/materials/planks.c.ktx2'))
 assert.ok(settled)
 const later=()=>requests.filter(url=>/brick|leather/.test(url))
 assert.deepEqual(later(),[])
 needSurface('brick')
 needSurface('brick')
 await turn()
 assert.deepEqual(later().sort(),['/materials/brick.c.ktx2','/materials/brick.n.ktx2'])
 setCurtain(false)
 for(let i=0;i<3;i++){finishStreamFrame(1);await turn()}
 assert.equal(later().length,4)
})
