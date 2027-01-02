import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {innNames} from '../src/portsCivic.js'

test('each named inn has a painting for its hanging sign',()=>{
 for(const [id,name] of Object.entries(innNames)){
  const picture=readFileSync(new URL('../public/art/inns/'+id+'.webp',import.meta.url))
  assert.equal(picture.toString('ascii',8,12),'WEBP',name)
  assert.equal(picture.readUInt32LE(4)+8,picture.length,name)
 }
})
