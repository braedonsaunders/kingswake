// Lake-wide census of automatic yards across every settlement and source file.
// Every category of fault must end at zero.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {sites} from '../shared/sites.js'

const VALID_SPECIES=new Set(['cedar','lilac','currant','rose'])

function walkJs(dir,out=[]){
 for(const ent of fs.readdirSync(dir,{withFileTypes:true})){
  const p=path.join(dir,ent.name)
  if(ent.isDirectory())walkJs(p,out)
  else if(ent.name.endsWith('.js'))out.push(p)
 }
 return out
}

test('no b.custom building leaks an automatic _yard unless yard:true',()=>{
 const bad=[]
 for(const s of sites){
  if(!s.settle)continue
  for(const b of s.settle.buildings||[]){
   if(b.custom&&b._yard&&b.yard!==true)bad.push(s.id+'.'+b.id+' ('+b.custom+')')
  }
 }
 assert.deepEqual(bad,[],'custom buildings leaking _yard: '+bad.join(', '))
})

test('no private _yard = null hacks remain anywhere in src/',()=>{
 const bad=[]
 for(const f of walkJs('src')){
  const src=fs.readFileSync(f,'utf8')
  if(/\._yard\s*=\s*null/.test(src))bad.push(f)
 }
 assert.deepEqual(bad,[],'private _yard=null hacks left in: '+bad.join(', '))
})

test('no needless yard:false flags remain on b.custom buildings',()=>{
 const bad=[]
 for(const s of sites){
  if(!s.settle)continue
  for(const b of s.settle.buildings||[]){
   if(b.custom&&b.yard===false)bad.push(s.id+'.'+b.id+' ('+b.custom+')')
  }
 }
 assert.deepEqual(bad,[],'needless yard:false on custom buildings: '+bad.join(', '))
})

test('every yard across the lake has valid shared shape and species traits',()=>{
 const bad=[]
 let yards=0,hedges=0,shrubs=0,gardens=0,woodpiles=0
 const hedgeMix={},shrubMix={}
 for(const s of sites){
  if(!s.settle)continue
  for(const b of s.settle.buildings||[]){
   const y=b._yard
   if(!y)continue
   yards++
   if(!(y.x0<y.x1&&y.z0<y.z1&&y.gateW>0))bad.push(s.id+'.'+b.id+' invalid bounds')
   if(y.style==='hedge'){
    hedges++
    if(!VALID_SPECIES.has(y.hedgeSpecies))bad.push(s.id+'.'+b.id+' bad hedgeSpecies '+y.hedgeSpecies)
    hedgeMix[y.hedgeSpecies]=(hedgeMix[y.hedgeSpecies]||0)+1
   }
   for(const [i,sh] of (y.shrubs||[]).entries()){
    shrubs++
    if(!(sh.r>0&&VALID_SPECIES.has(sh.species)))bad.push(s.id+'.'+b.id+' shrub '+i+' bad '+JSON.stringify(sh))
    shrubMix[sh.species]=(shrubMix[sh.species]||0)+1
   }
   if(y.garden)gardens++
   if(y.woodpile)woodpiles++
  }
 }
 assert.deepEqual(bad,[],'yard shape/species faults: '+bad.join(', '))
 assert.ok(yards>300,'expected lake-wide yards, got '+yards)
 assert.ok(hedges>50,'expected lake-wide hedges, got '+hedges)
 assert.ok(shrubs>180,'expected lake-wide shrubs, got '+shrubs)
 for(const sp of VALID_SPECIES){
  assert.ok((hedgeMix[sp]||0)>0,'expected '+sp+' hedges across lake')
  assert.ok((shrubMix[sp]||0)>0,'expected '+sp+' shrubs across lake')
 }
})

test('src/settle/yards.js uses zero plastic green boxes/faces or oak flower cubes',()=>{
 const src=fs.readFileSync('src/settle/yards.js','utf8')
 assert.ok(!/\.box\(\s*'green'/.test(src),'found plastic green box in yards.js')
 assert.ok(!/\.face\(\s*'green'/.test(src),'found raw green face in yards.js')
 assert.ok(!/BLOOM_COLS|HEDGE_COLS/.test(src),'legacy toy hedge/bloom colour arrays left in yards.js')
})
