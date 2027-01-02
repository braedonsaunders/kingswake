import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {gunzipSync,brotliCompressSync,constants} from 'node:zlib'
import {cuts} from '../shared/cuts.js'
import {loadAtlas} from '../server/atlas.js'
import {coverage,measured,readRelief,sheetSide,sheetKey} from '../shared/lidar.js'
import {sheets} from '../shared/laserIndex.js'
import {surveyCountry} from '../shared/country.js'
import {dressPoint} from '../src/ground.js'
import {surveySheets} from '../src/surveySheets.js'
import {surveyQueue} from '../src/atlas.js'
import {assemble} from '../src/landing.js'
import {decodeAtlas,decodeTiledAtlas,tiledSurvey} from '../shared/atlas.js'
import {decodeCountry} from '../shared/country.js'
import {ports} from '../shared/harbors.js'
import {headOf} from '../shared/ferries.js'
import {berthOf} from '../shared/galleys.js'
import {buildLakeSplit,buildPropsSplit,computeKtxCuts} from '../tools/packPlugin.mjs'
import {sliceKtx2Prefix} from '../src/ktxStream.js'

const root=new URL('..',import.meta.url).pathname
const pub=join(root,'public')
const cache=join(root,'node_modules','.cache','kingswake-pack')

test('tiled lake atlas matches monolithic server atlas bit-for-bit at every port and seam',()=>{
 const shoreRaw=gunzipSync(readFileSync(join(pub,'lake','shore.bin')))
 const landRaw=gunzipSync(readFileSync(join(pub,'lake','land.bin')))
 // The Narrows laser survey arrives with its tile, including the shore at Lothalen.
 const relief=gunzipSync(readFileSync(join(pub,'lake','narrows.bin')))
 const mono=decodeAtlas(
  shoreRaw.buffer.slice(shoreRaw.byteOffset,shoreRaw.byteOffset+shoreRaw.byteLength),
  decodeCountry(landRaw.buffer.slice(landRaw.byteOffset,landRaw.byteOffset+landRaw.byteLength),null,relief.buffer.slice(relief.byteOffset,relief.byteOffset+relief.byteLength))
 )

 const files=buildLakeSplit(pub,cache)
 assert.ok(files['/lake/base.bin'],'base.bin generated')
 const baseBuf=files['/lake/base.bin']
 const baseAB=baseBuf.buffer.slice(baseBuf.byteOffset,baseBuf.byteOffset+baseBuf.byteLength)
 const tiled=decodeTiledAtlas(baseAB)

 // Even with ZERO spatial tiles loaded (base.bin only), all 18 ports must have
 // bit-for-bit exact galley berths and ferry heads so distant galleys/woodland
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

test('landings share one seating budget and can overtake a distant survey',async()=>{
 const saved=globalThis.requestAnimationFrame,frames=[],order=[]
 globalThis.requestAnimationFrame=run=>frames.push(run)
 try{
  const seat=surveyQueue()
  function* work(name){
   order.push(name)
   yield
   return name
  }
  const far=seat(work('far'),4),near=seat(work('near'),0)
  assert.equal(frames.length,1)
  while(frames.length)frames.shift()()
  assert.deepEqual(order,['near','far'])
  assert.deepEqual(await Promise.all([far,near]),['far','near'])
 }finally{
  if(saved)globalThis.requestAnimationFrame=saved
  else delete globalThis.requestAnimationFrame
 }
})

test('the laser shore lands with its crowns and keeps its navigable channel',async()=>{
 const files=buildLakeSplit(pub,cache)
 const buffer=name=>{
  const b=files['/lake/'+name+'.bin']
  return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
 }
 const server=loadAtlas(),client=decodeTiledAtlas(buffer('base'))
 const x=-31384.5,z=3044
 assert.equal(client.surveyAt(x,z),0)
 const stamp=client.country.stamp,tile=buffer('t_1_2')
 const seating=client.tileSteps(tile)
 let steps=0
 for(const step of seating){
  steps++
  assert.equal(client.hasAt(x,z),false)
 }
 assert.ok(steps>1)
 assert.equal(client.hasAt(x,z),true)
 structuredClone(tile,{transfer:[tile]})
 assert.equal(client.country.stamp,stamp+1)
 assert.equal(client.surveyAt(x,z),1)
 assert.equal(client.surveyAt(x+2000,z),0)
 assert.equal(client.height(x,z),7.15)
 assert.ok(client.heightBeforeSurvey(x,z)<4)
 assert.ok(client.country.crowns(x,z).trees.length>1000)
 assert.deepEqual(client.country.crowns(x,z).trees,server.country.crowns(x,z).trees)
 const land=surveyCountry(structuredClone(client.country.snapshot()))
 const a=new Uint8Array(4),b=new Uint8Array(4)
 dressPoint(a,b,0,x,z,client.height(x,z),land)
 assert.ok(a[3]>220&&b[3]<30)
 for(const [u,v] of [[-31055,2604]]){
  assert.equal(client.height(u,v),server.heightBeforeSurvey(u,v))
 }
 assert.ok(client.height(-31055,2604)<=-3.7)
 await surveySheets(Object.assign(client,{ensureAt:async()=>{},prefetchNear:()=>{}}),x,z,async name=>{
  const b=gunzipSync(readFileSync(join(pub,'lake',name)))
  return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
 })
 for(let u=-31729;u<=-30329;u+=13.125)for(let v=1904;v<=3304;v+=23.75){
  assert.equal(client.height(u,v),server.height(u,v))
  assert.equal(client.heightBeforeSurvey(u,v),server.heightBeforeSurvey(u,v))
 }
})

test('West Arm sheets stream only on approach and both sides of a join match the server',async()=>{
 const files=buildLakeSplit(pub,cache)
 const bytes=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
 const a=decodeTiledAtlas(bytes(files['/lake/base.bin']))
 const server=loadAtlas(),reads=[]
 const soundCuts=()=>{
  for(const run of cuts)for(let i=1;i<run.length;i++){
   const p=run[i-1],q=run[i]
   for(let k=0;k<=500;k++){
    const x=p.x+(q.x-p.x)*k/500,z=p.z+(q.z-p.z)*k/500
    assert.equal(a.height(x,z),server.height(x,z))
   }
  }
 }
 soundCuts() // First chart, before the detailed tiles arrive.
 for(const i of [0,1])for(const j of [1,2])a.applyTile(bytes(files['/lake/t_'+i+'_'+j+'.bin']))
 soundCuts()
 const read=async name=>{
  reads.push(name)
  return bytes(gunzipSync(readFileSync(join(pub,'lake',name))))
 }
 const client=await surveySheets(Object.assign(a,{ensureAt:async()=>{},prefetchNear:()=>{}}),41000,21000,read)
 // Far from the shore there is only the land behind it.
 assert.ok(reads.length&&reads.every(n=>/^(inland|crags|woods|roads|lots)\//.test(n)))
 assert.ok(reads.some(n=>n.startsWith('roads/')))
 const x=-39844,z=-1699
 assert.ok(!client.hasAt(x,z))
 await Promise.all([client.ensureAt(x,z,2100),client.ensureAt(x,z,2100)])
 assert.equal(new Set(reads).size,reads.length)
 assert.ok(client.hasAt(x,z))
 assert.equal(client.surveyAt(x,z),1)
 assert.ok(client.height(x,z-8)>8)
 assert.equal(client.height(x,z+4),server.height(x,z+4))
 // A nearby pond used to put a three metre wall across open water.
 assert.ok(client.heightBeforeSurvey(-39860,-1690)>3)
 for(let v=-1699;v<-1680;v+=.25){
  assert.equal(client.water(-39860,v),server.water(-39860,v))
  assert.ok(client.height(-39860,v)<2,client.height(-39860,v)+' at '+v)
 }
 assert.equal(client.surveyAt(-39535,-257),0)
 await client.ensureAt(-36864,0,100)
 const worker=surveyCountry(structuredClone(client.country.snapshot()))
 let seams=0
 for(const u of [-39844,-36864])for(let v=-2100;v<200;v+=5.5){
  for(const d of [-.01,.01]){
   assert.equal(client.height(u+d,v),server.height(u+d,v))
   assert.equal(client.surveyAt(u+d,v),server.surveyAt(u+d,v))
   if(worker.crowns(u+d,v))seams++
  }
 }
 assert.ok(seams>20)
 await client.ensureAt(-36000,5500,1200)
 soundCuts()
 client.country.dropCrags(sheetKey(-16,2))
 soundCuts()
})

test('a brook bank stops at the lake even in ankle deep water',()=>{
 const chart=loadAtlas()
 for(const z of [-13312.01,-13311.99]){
  assert.ok(chart.water(-14096.5,z))
  assert.ok(chart.height(-14096.5,z)<0)
 }
})

test('the approaches to lakeside stops keep their grade across the lookup grid',()=>{
 const chart=loadAtlas()
 for(const [x,z,dx,dz] of [[2304,-1861.5,.01,0],[-33686.5,2304,0,.01]]){
  assert.ok(Math.abs(chart.height(x-dx,z-dz)-chart.height(x+dx,z+dz))<.03)
 }
})

test('the survey preserves high cliffs and every shared bank sample fits the adjacent sheet',()=>{
 const east=loadAtlas().country.crowns(11031.5,5100.5)
 // Over seventeen metres of relief in a single eight metre square.
 assert.ok(measured(east,11031.5,5100.5)-measured(east,11024.5,5100.5)>16)
 const tiles=new Map()
 let total=0,points=0
 for(const [i,j] of sheets){
  const file=readFileSync(join(pub,'lake','relief',i+'_'+j+'.bin'))
  total+=file.length
  const b=gunzipSync(file),tile=readRelief(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))
  assert.equal(tile.x,i*sheetSide)
  assert.equal(tile.z,j*sheetSide)
  tiles.set(i+','+j,tile)
 }
 assert.ok(total<40000000)
 for(const a of tiles.values())for(const [dx,dz] of [[1,0],[0,1]]){
  const b=tiles.get((a.x/sheetSide+dx)+','+(a.z/sheetSide+dz))
  if(!b)continue
  for(let k=.5;k<sheetSide;k++){
   const x=b.x+k*dz,z=b.z+k*dx,w=coverage(a,x,z)
   assert.equal(w,coverage(b,x,z))
   if(!w)continue
   assert.equal(measured(a,x,z),measured(b,x,z))
   assert.equal(measured(a,x,z,true),measured(b,x,z,true))
   points++
  }
 }
 assert.ok(points>200000)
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
