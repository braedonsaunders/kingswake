import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import * as T from 'three/webgpu'
import {plainly,worked,isShared,isWorked,surfaceKey} from '../src/webgpu/lightPlain.js'
import {recipes} from '../src/webgpu/lightWorked.js'

const made=(kw,more)=>Object.assign(new T.MeshStandardMaterial(more),{kw})
test('Every quay, hull and wall uses a recipe the shared surface knows',()=>{
 const used=new Set()
 for(const f of readdirSync('src',{recursive:true}))if(f.endsWith('.js'))
  for(const [,name] of readFileSync('src/'+f,'utf8').matchAll(/\bworked\(\{[^;]*?\},'(\w*)'/g))used.add(name)
 assert.ok(used.size>=6,'found '+[...used])
 for(const name of used)assert.ok(recipes.includes(name),'unknown recipe '+name)
})
test('Stones, boards and paint share one program, and a hook nobody vouched for does not',()=>{
 const colour=c=>c
 const quay=made(worked({key:'quay',colour},'quay'),{color:0x223344}),log=made(worked({key:'log',colour},'log'),{side:T.DoubleSide})
 const sand=made(undefined,{color:0x998877}),snowy=made(plainly({key:'snow',colour},{snow:5},colour))
 for(const m of [quay,log,sand,snowy])assert.ok(isShared(m,'MeshStandardMaterial'))
 assert.ok(isWorked(quay)&&isWorked(log)&&isWorked(snowy)&&!isWorked(sand))
 assert.equal(surfaceKey(quay),surfaceKey(log))
 assert.equal(surfaceKey(quay),surfaceKey(snowy))
 assert.notEqual(surfaceKey(quay),surfaceKey(sand))
 assert.equal(surfaceKey(made({key:'own',colour})),null)
 quay.transparent=true
 assert.equal(surfaceKey(quay),null)
 quay.transparent=false;quay.kw.place=()=>0
 assert.equal(surfaceKey(quay),null)
})

test('a snowy harbour keeps the grain of each surface on the same slope program',async()=>{
 const {snowOn}=await import('../src/seasonView.js')
 const key=surfaceKey(made())
 for(const kind of ['bark','rock','lime','canvas']){
  const m=made(undefined,{vertexColors:true})
  m.defines.KW_PACKED=1
  snowOn(m,false,kind)
  assert.equal(surfaceKey(m),key,kind)
  assert.equal(m.kw.plain.facts.snow,2)
 }
})
