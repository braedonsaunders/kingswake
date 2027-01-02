import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {hulls,fittings,special} from '../shared/navy.js'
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

test('each hull, fitting and shot locker has its own transparent yard picture',()=>{
 const seen=new Set()
 for(const key of [...Object.keys(hulls),...Object.values(fittings).flatMap(t=>Object.keys(t)),...special,'all']){
  const file=readFileSync('public/art/gear/yard-'+key+'.webp')
  assert.equal(file.toString('ascii',8,16),'WEBPVP8X',key)
  assert.ok(file[20]&16,key+' transparency')
  assert.ok(Math.max(file.readUIntLE(24,3),file.readUIntLE(27,3))>=359,key+' large panel')
  const image=file.toString('base64')
  assert.ok(!seen.has(image),key+' duplicates another fitting')
  seen.add(image)
 }
})
