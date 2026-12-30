// A texture asks three for its constants, not itself: t.LinearFilter is
// undefined, and the driver then quietly picks a rougher filter.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
const src=new URL('../src/',import.meta.url)
test('every filter and wrap comes from three',()=>{
 for(const f of readdirSync(src,{recursive:true}))if(String(f).endsWith('.js'))
  assert.doesNotMatch(readFileSync(new URL(f,src),'utf8'),/(?:Filter|wrap[ST])=(?!T\.|THREE\.)[a-z]\w*\.(?:Linear|Nearest)\w*Filter\b/,String(f))
})
