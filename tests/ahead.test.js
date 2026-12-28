import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
test('everything fetched while somebody chooses a name is really there',()=>{
 const list=JSON.parse(readFileSync(new URL('../src/ahead.json',import.meta.url)))
 assert.ok(list.length>100);assert.equal(new Set(list).size,list.length)
 assert.deepEqual(list.filter(u=>!existsSync(new URL('../public'+u,import.meta.url))),[],'run tools/ahead.mjs again')
})
