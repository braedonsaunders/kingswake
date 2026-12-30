import test from 'node:test'
import assert from 'node:assert/strict'
import {watchVersion,checkStale} from '../src/asset.js'

test('missing scripts and assets leave the reconnect screen in charge during an update',t=>{
 const page=new EventTarget()
 globalThis.window=page
 t.after(()=>{delete globalThis.window})
 let reconnecting=true,shown=0
 watchVersion(()=>shown++,()=>reconnecting)
 const chunk=()=>page.dispatchEvent(new Event('vite:preloadError',{cancelable:true}))
 const asset=()=>checkStale(new Response(null,{status:404,headers:{'X-Kingswake':'next'}}))
 assert.equal(chunk(),false)
 asset()
 assert.equal(shown,0)
 // A later mismatch on a working connection still gets a single warning.
 reconnecting=false
 asset()
 chunk()
 assert.equal(shown,1)
})
