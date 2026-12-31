// Lake-wide census of automatic yards across every settlement and source file.
// Every category of fault must end at zero.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import * as T from 'three'
import {sites} from '../shared/sites.js'
import {startYardFoliage,addYardHedgeSegment,addYardShrubInstance,finishYardFoliage} from '../src/settle/yardFoliage.js'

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

test('every yard across the lake has valid shared shape, >= 1.2 m gate clearance, and species traits',()=>{
 const bad=[]
 let yards=0,hedges=0,shrubs=0,gardens=0,woodpiles=0
 const hedgeMix={},shrubMix={}
 for(const s of sites){
  if(!s.settle)continue
  for(const b of s.settle.buildings||[]){
   const y=b._yard
   if(!y)continue
   yards++
   if(!(y.x0<y.x1&&y.z0<y.z1&&y.gateW>=1.2))bad.push(s.id+'.'+b.id+' invalid bounds/gateW '+y.gateW)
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

test('src/settle/yards.js and yardFoliage.js are deterministic with zero plastic green boxes',()=>{
 const yardsSrc=fs.readFileSync('src/settle/yards.js','utf8')
 const folSrc=fs.readFileSync('src/settle/yardFoliage.js','utf8')
 assert.ok(!/\.box\(\s*'green'/.test(yardsSrc),'found plastic green box in yards.js')
 assert.ok(!/\.face\(\s*'green'/.test(yardsSrc),'found raw green face in yards.js')
 assert.ok(!/BLOOM_COLS|HEDGE_COLS/.test(yardsSrc),'legacy toy hedge/bloom colour arrays left in yards.js')
 assert.ok(!/Math\.random/.test(yardsSrc),'non-deterministic Math.random in yards.js')
 assert.ok(!/Math\.random/.test(folSrc),'non-deterministic Math.random in yardFoliage.js')
})

test('kit.yardFoliage exposes deterministic collision geometry with exact height thresholds',()=>{
 const kit={root:null,site:{r:45}}
 startYardFoliage(kit)
 for(let seed=1;seed<=25;seed++){
  for(const sp of VALID_SPECIES){
   addYardHedgeSegment(kit,{x:0,y:0,z:0,ang:0,len:1.05,wScale:1,hScale:.90+(seed%5)*.05,species:sp,seed})
   addYardShrubInstance(kit,{x:0,y:0,z:0,ang:0,r:.68+(seed%5)*.055,species:sp,seed})
  }
 }
 finishYardFoliage(kit)
 assert.ok(Array.isArray(kit.yardFoliage)&&kit.yardFoliage.length>0,'kit.yardFoliage missing')
 const v=new T.Vector3()
 for(const entry of kit.yardFoliage){
  assert.ok(entry.geometry&&entry.matrices.length===25,'bad entry '+entry.key)
  entry.geometry.computeBoundingBox()
  const maxLocalY=entry.geometry.boundingBox.max.y
  for(const mat of entry.matrices){
   v.set(0,maxLocalY,0).applyMatrix4(mat)
   if(entry.kind==='hedge'&&(entry.part==='cedar'||entry.part==='decid')){
    assert.ok(v.y>=.95,`${entry.key}.${entry.part} top ${v.y.toFixed(2)} < 0.95 m`)
   }else if(entry.kind==='shrub'&&entry.species==='lilac'&&entry.part==='decid'){
    assert.ok(v.y>=.95,`tall lilac bush top ${v.y.toFixed(2)} < 0.95 m`)
   }else if(entry.kind==='shrub'&&entry.species!=='lilac'){
    assert.equal(entry.batch,'bough','small shrub parts should be in leaf batch')
    if(entry.part==='wood')assert.ok(v.y<.60,`small shrub ${entry.key} stem top ${v.y.toFixed(2)} >= 0.60 m`)
    else assert.ok(v.y<.95,`small shrub ${entry.key}.${entry.part} top ${v.y.toFixed(2)} >= 0.95 m`)
   }
  }
 }
})
