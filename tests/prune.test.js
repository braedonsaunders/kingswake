import {test} from 'node:test'
import assert from 'node:assert/strict'
import {look} from '../tools/prune.mjs'

test('everything in the repository is used by something',()=>{
 const spare=look().found.filter(f=>f.kind!=='tests').map(f=>`${f.kind} ${f.file} ${f.name}`)
 assert.deepEqual(spare,[],'node tools/prune.mjs --fix takes these out')
})
