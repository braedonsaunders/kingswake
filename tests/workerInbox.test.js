import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {build} from 'esbuild'

test('a worker keeps what arrives while it is still loading',async()=>{
 const heard=[],listeners=new Set()
 globalThis.self={addEventListener:(_,f)=>listeners.add(f),removeEventListener:(_,f)=>listeners.delete(f)}
 const {receive}=await import('../src/workerInbox.js')
 const post=data=>{for(const f of listeners)f({data});self.onmessage?.({data})}
 post('survey');post('tile')
 receive(({data})=>heard.push(data))
 post('view')
 assert.deepEqual(heard,['survey','tile','view'])
 delete globalThis.self
})

// Whatever waits for a download at the top of a module holds up its worker.
test('every worker that waits for a download opens its box first',async()=>{
 const workers=readdirSync('src',{recursive:true}).filter(f=>/worker\.js$/i.test(f))
 assert.ok(workers.length>5)
 let waiting=0
 await Promise.all(workers.map(async f=>{
  const {metafile}=await build({entryPoints:['src/'+f],bundle:true,write:false,format:'esm',metafile:true,logLevel:'silent',
   external:['virtual:*'],loader:{'.wasm':'empty'},define:{'import.meta.env':'{}'}})
  if(!Object.keys(metafile.inputs).some(k=>k.endsWith('shared/roadLines.js')))return
  waiting++
  assert.match(readFileSync('src/'+f,'utf8'),/^import \{receive\} from '\.\/workerInbox\.js'/,f)
 }))
 assert.ok(waiting)
})
