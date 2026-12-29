import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {recipes} from '../shared/workshop.js'
import {product} from '../src/workshopProduct.js'

test('every station shows its selected product, including prepared dishes and immediate benefits',()=>{
 const pictures=new Map()
 for(const [id,[station,name,,,k]] of Object.entries(recipes)){
  const html=product(k,name),file=html.match(/src="(.*?)"/)?.[1]
  const result=({meal:'chowder',axe:'oak'})[k]||k
  assert.equal(file,'/art/gear/'+result+'.webp',id)
  assert.notEqual(result,station,id)
  const image=readFileSync('public'+file)
  assert.equal(image.toString('ascii',8,12),'WEBP',id)
  assert(image.length>800,id+' empty icon')
  const fingerprint=image.toString('base64')
  if(pictures.has(fingerprint))assert.equal(result,pictures.get(fingerprint),id+' duplicates another product')
  pictures.set(fingerprint,result)
 }
})
