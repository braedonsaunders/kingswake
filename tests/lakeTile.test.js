import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {gunzipSync,brotliCompressSync,constants} from 'node:zlib'
import {assemble} from '../src/landing.js'
import {decodeAtlas,decodeTiledAtlas,tiledSurvey} from '../shared/atlas.js'
import {decodeCountry} from '../shared/country.js'
import {ports} from '../shared/harbors.js'
import {headOf} from '../shared/ferries.js'
import {berthOf} from '../shared/steamers.js'
import {buildLakeSplit,buildPropsSplit,computeKtxCuts} from '../tools/packPlugin.mjs'
import {sliceKtx2Prefix} from '../src/ktxStream.js'

const root=new URL('..',import.meta.url).pathname
const pub=join(root,'public')
const cache=join(root,'node_modules','.cache','kingswake-pack')

test('tiled lake atlas matches monolithic server atlas bit-for-bit at every port and seam',()=>{
 const shoreRaw=gunzipSync(readFileSync(join(pub,'lake','shore.bin')))
 const landRaw=gunzipSync(readFileSync(join(pub,'lake','land.bin')))
 const mono=decodeAtlas(
  shoreRaw.buffer.slice(shoreRaw.byteOffset,shoreRaw.byteOffset+shoreRaw.byteLength),
  decodeCountry(landRaw.buffer.slice(landRaw.byteOffset,landRaw.byteOffset+landRaw.byteLength))
 )

 const files=buildLakeSplit(pub,cache)
 assert.ok(files['/lake/base.bin'],'base.bin generated')
 const baseBuf=files['/lake/base.bin']
 const baseAB=baseBuf.buffer.slice(baseBuf.byteOffset,baseBuf.byteOffset+baseBuf.byteLength)
 const tiled=decodeTiledAtlas(baseAB)

 // Even with ZERO spatial tiles loaded (base.bin only), all 18 ports must have
 // bit-for-bit exact steamer berths and ferry heads so distant steamers/woodland
 // never compute or cache a null/coarse port layout.
 for(const p of ports){
  const th=headOf(tiled,p.id),mh=headOf(mono,p.id)
  assert.equal(!!th,!!mh,'headOf presence matches for '+p.id)
  if(mh){
   assert.equal(th.x,mh.x,'headOf.x matches for '+p.id)
   assert.equal(th.z,mh.z,'headOf.z matches for '+p.id)
   assert.equal(th.yaw,mh.yaw,'headOf.yaw matches for '+p.id)
  }
  const tb=berthOf(tiled,p.id),mb=berthOf(mono,p.id)
  assert.equal(!!tb,!!mb,'berthOf presence matches for '+p.id)
  if(mb){
   assert.equal(tb.x,mb.x,'berthOf.x matches for '+p.id)
   assert.equal(tb.z,mb.z,'berthOf.z matches for '+p.id)
  }
 }

 // Test each port after loading ONLY its covering tiles (margin 1500m)
 for(const p of ports){
  for(const [tx,ty] of tiled.tilesFor(p.landX,p.landZ,1500)){
   if(!tiled.tileLoaded[ty*tiled.tx+tx]){
    const tb=files[`/lake/t_${tx}_${ty}.bin`]
    tiled.applyTile(tb.buffer.slice(tb.byteOffset,tb.byteOffset+tb.byteLength),false)
   }
  }
  tiled._reseat()
  assert.equal(tiled.hasAt(p.landX,p.landZ,1000),true,'port tile ready: '+p.id)
  for(let dx=-400;dx<=400;dx+=80){
   for(let dz=-400;dz<=400;dz+=80){
    const x=p.landX+dx,z=p.landZ+dz
    assert.equal(tiled.height(x,z),mono.height(x,z),`height mismatch at ${p.id} (${x},${z})`)
    assert.equal(tiled.raw(x,z),mono.raw(x,z),`raw mismatch at ${p.id} (${x},${z})`)
    assert.equal(tiled.water(x,z),mono.water(x,z),`water mismatch at ${p.id} (${x},${z})`)
    assert.equal(tiled.sounding(x,z),mono.sounding(x,z),`sounding mismatch at ${p.id} (${x},${z})`)
    assert.equal(tiled.still(x,z),mono.still(x,z),`still mismatch at ${p.id} (${x},${z})`)
    assert.equal(tiled.country.cover(x,z),mono.country.cover(x,z),`cover mismatch at ${p.id} (${x},${z})`)
    assert.equal(tiled.country.soil(x,z),mono.country.soil(x,z),`soil mismatch at ${p.id} (${x},${z})`)
   }
  }
 }
 // Also test a tile seam directly: x = -51200 + 640*20 = -38400
 const seamX=-38400,seamZ=-5000
 for(const [tx,ty] of tiled.tilesFor(seamX,seamZ,1500)){
  if(!tiled.tileLoaded[ty*tiled.tx+tx]){
   const tb=files[`/lake/t_${tx}_${ty}.bin`]
   tiled.applyTile(tb.buffer.slice(tb.byteOffset,tb.byteOffset+tb.byteLength),false)
  }
 }
 for(let dx=-100;dx<=100;dx+=10){
  const x=seamX+dx,z=seamZ+dx
  assert.equal(tiled.height(x,z),mono.height(x,z),`seam height mismatch (${x},${z})`)
  assert.equal(tiled.country.cover(x,z),mono.country.cover(x,z),`seam cover mismatch (${x},${z})`)
 }
})

test('sliced arrival applies both sides of the starting seam before returning the chart',async()=>{
 const files=buildLakeSplit(pub,cache)
 const bytes=name=>{
  const b=files['/lake/'+name+'.bin']
  return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
 }
 const chart=await assemble(tiledSurvey(bytes('base'),[bytes('t_2_1'),bytes('t_2_2')]))
 assert.ok(chart.hasAt(-22152,-445))
 assert.equal(chart.tileLoaded.reduce((a,b)=>a+b),2)
 const reference=decodeTiledAtlas(bytes('base'))
 for(const z of [1,2])reference.applyTile(bytes('t_2_'+z),false)
 reference._reseat()
 for(let z=-1000;z<=1000;z+=20)assert.equal(chart.height(-22152,z),reference.height(-22152,z))
})

test('props.lo.bin and props.hi.bin reconstruct every prop LOD without duplicate vertices',()=>{
 const files=buildPropsSplit(pub,join(root,'src'),cache)
 const lo=files['/props/props.lo.bin'],hi=files['/props/props.hi.bin']
 assert.ok(lo&&hi)
 assert.equal(lo.readUInt32LE(0),0x4B57504C)
 assert.equal(hi.readUInt32LE(0),0x4B575048)
 const nLoV=lo.readUInt32LE(4),nHiV=hi.readUInt32LE(4)
 const raw=readFileSync(join(pub,'props','props.bin'))
 const totalV=raw.readUInt32LE(0)
 assert.ok(nLoV>0&&nHiV>0&&nLoV+nHiV<=totalV,`compact split: lo=${nLoV} hi=${nHiV} orig=${totalV}`)
 const loBr=brotliCompressSync(lo,{params:{[constants.BROTLI_PARAM_QUALITY]:6}}).length
 const hiBr=brotliCompressSync(hi,{params:{[constants.BROTLI_PARAM_QUALITY]:6}}).length
 assert.ok(loBr<4.5e6,`props.lo.bin.br should be < 4.5 MB, got ${(loBr/1e6).toFixed(2)} MB`)
 assert.ok(hiBr<6.5e6,`props.hi.bin.br should be < 6.5 MB, got ${(hiBr/1e6).toFixed(2)} MB`)
})

test('KTX2 cut table and prefix slicer produce valid BasisLZ headers',()=>{
 const cuts=computeKtxCuts(pub)
 assert.ok(cuts['/materials/ashlar.c.ktx2'])
 assert.ok(cuts['/props/0.c.ktx2'])
 assert.ok(cuts['/forest/crowns.c.ktx2'])
 for(const rel of ['/materials/ashlar.c.ktx2','/props/0.c.ktx2','/forest/crowns.c.ktx2']){
  const [cutByte,drop]=cuts[rel]
  const raw=readFileSync(join(pub,rel.slice(1)))
  const sliced=sliceKtx2Prefix(raw.subarray(0,cutByte),drop)
  assert.ok(sliced&&sliced.byteLength>80,'sliced valid for '+rel)
  const dv=new DataView(sliced)
  assert.equal(dv.getUint32(44,true),1,'supercompression stays BasisLZ')
  assert.ok(dv.getUint32(20,true)<=512,'width capped <=512 for '+rel)
 }
})
