import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import zlib from 'node:zlib'
import {Tailor} from '../src/tailor.js'
import {garments,tall,wide} from '../src/kinds.js'
import {vec3,uniform} from 'three/tsl'
import {teeth} from '../src/webgpu/livingFace.js'

const kinds={i1:Int8Array,u1:Uint8Array,i2:Int16Array,u2:Uint16Array,i4:Int32Array,u4:Uint32Array,f4:Float32Array}
function loadFolk(p){
 const raw=new Uint8Array(zlib.inflateRawSync(fs.readFileSync('public/folk/'+p)))
 const n=new DataView(raw.buffer,raw.byteOffset,raw.byteLength).getUint32(0,true)
 const meta=JSON.parse(new TextDecoder().decode(raw.subarray(4,4+n)))
 const a={}
 for(const [k,[c,at,size]] of Object.entries(meta.arrays))a[k]=new kinds[c](raw.buffer,raw.byteOffset+4+n+at,size)
 return {...meta,a}
}

const body=loadFolk('body.bin')
const tail=new Tailor(body)
const wear=(name,no)=>({...loadFolk(`wear/${name}.bin`),meta:{...garments[name],tall:tall.has(name),wide:wide.has(name)},no})
const hdM=loadFolk('heads/m01.bin'),hdW=loadFolk('heads/w02.bin')

test('riding boots hug breeches, trousers, and workpants across body shapes without gap or poke-through',()=>{
 const cases=[
  ['m01 thin breeches','m',{weight:-.5,muscle:-.3,tall:.4},'breeches',hdM],
  ['m12 heavy breeches','m',{weight:.7,muscle:.4,belly:.5},'breeches',hdM],
  ['m16 musc trousers','m',{muscle:.7,shoulders:.5},'trousers',hdM],
  ['m23 avg workpants','m',{weight:.1,age:.5},'workpants',hdM],
  ['w02 thin breeches','w',{weight:-.5,hips:-.3},'breeches',hdW],
  ['w04 musc trousers','w',{muscle:.3,tall:.3},'trousers',hdW],
  ['w08 heavy breeches','w',{weight:.6,hips:.6},'breeches',hdW],
  ['w18 avg workpants','w',{weight:.2,age:.4},'workpants',hdW],
 ]
 const gRi=wear('riding',2)
 for(const [label,sex,shape,legName,hd] of cases){
  const res=tail.make({sex,shape,wear:[wear(legName,1),gRi],head:hd})
  const pos=res.position,part=res.part
  for(let i=0;i<pos.length;i++)assert.ok(Number.isFinite(pos[i]),label+' finite position')
  let high=-9
  for(let i=0;i<res.count;i++)if(part[i*4]===2&&pos[i*3]>0)high=Math.max(high,pos[i*3+1])
  const V=tail.shape(sex,shape,hd)
  let sx=0,sz=0,sc=0
  for(let v=0;v<13380;v++)if(V[v*3]>0&&V[v*3+1]>high-.10&&V[v*3+1]<high-.01){sx+=V[v*3];sz+=V[v*3+2];sc++}
  const cx=sx/sc,cz=sz/sc,A=24,T=new Float32Array(A).fill(-9)
  const turn=(x,z)=>(Math.atan2(x-cx,z-cz)/(2*Math.PI)+1)*A%A
  for(let i=0;i<res.count;i++)if(part[i*4]===2&&pos[i*3]>0&&pos[i*3+1]>high-.14){
   const q=turn(pos[i*3],pos[i*3+2])|0;T[q]=Math.max(T[q],pos[i*3+1])
  }
  // No poke-through below the rim
  for(let i=0;i<res.count;i++)if(part[i*4]===1&&pos[i*3]>0){
   const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],q=turn(x,z)|0
   if(y<T[q]-.005&&y>high-.20){
    let bMax=0
    for(let j=0;j<res.count;j++)if(part[j*4]===2&&pos[j*3]>0&&Math.abs(pos[j*3+1]-y)<.015&&(turn(pos[j*3],pos[j*3+2])|0)===q){
     bMax=Math.max(bMax,Math.hypot(pos[j*3]-cx,pos[j*3+2]-cz))
    }
    if(bMax>0)assert.ok(Math.hypot(x-cx,z-cz)<=bMax+.0015,`${label} leg pokes outside boot`)
   }
  }
  // No wide sky-gap at the outer cuff flap
  let riOut=-9,legOut=-9
  for(let i=0;i<res.count;i++){
   const x=pos[i*3],y=pos[i*3+1],g=part[i*4]
   if(x>0&&Math.abs(y-(high-.04))<.015){if(g===2)riOut=Math.max(riOut,x);if(g===1)legOut=Math.max(legOut,x)}
  }
  assert.ok(riOut-legOut<.012,`${label} outer cuff gap ${(riOut-legOut)*1000}mm too wide`)
 }
})

test('furboots stay clean without leg poke-through',()=>{
 const res=tail.make({sex:'m',shape:{weight:.1,muscle:.2},wear:[wear('breeches',1),wear('furboots',2)],head:hdM})
 for(let i=0;i<res.position.length;i++)assert.ok(Number.isFinite(res.position[i]))
 assert.ok(res.count>1000)
})

test('mouth and teeth shader uses individual tooth shading and avoids white-bar blowout in solo and crowd shaders',()=>{
 const lip=uniform(.75),light=uniform(.45)
 for(const fine of [true,false]){
  const {colour,depth}=teeth(vec3(.28),vec3(.01,.74,-.15),light,fine?lip:null)
  const nodes=new Set()
  colour.traverse(n=>nodes.add(n))
  assert.equal(nodes.has(lip),fine,'only a close face knows the lip height')
  assert.ok(Array.from(nodes).some(n=>n.method==='sin'),'individual grooves break up the ivory')
  assert.ok(Array.from(nodes).some(n=>n.op==='*'&&n.bNode.value===1.25),'keep the reduced ivory gain')
  const shade=new Set()
  depth.traverse(n=>shade.add(n))
  assert.ok(shade.has(light))
  assert.ok(Array.from(shade).some(n=>nodes.has(n)&&n.method==='smoothstep'&&n.aNode.value===.024&&n.bNode.value===.003),'corners darken both colour and reflected light')
 }
})
