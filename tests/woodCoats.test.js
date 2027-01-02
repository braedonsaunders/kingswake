import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {BufferGeometry,Vector3} from 'three'
import {loadAtlas} from '../server/atlas.js'
import {herdById,activeHerd,habitat,roam} from '../shared/wildlife.js'
import {yearStartFor} from '../shared/season.js'
import {quarry,butcher} from '../shared/hunt.js'
import cast from '../src/wildCast.js'
import {unpack,makeBeast,manners} from '../src/beasts.js'
import {relatives,cutCoat,shapeOf} from '../src/woodCoats.js'

const chart=loadAtlas()
const trails={marten:'-63.7.marten',fisher:'-63.8.fisher',muskrat:'-62.7.muskrat',mink:'-12.-25.mink',lynx:'-64.9.trail1',elk:'-63.7.trail4',wolverine:'-62.9.trail4',coyote:'-51.4.trail1'}
for(const [kind,id] of Object.entries(trails))test(kind+' has a survey address, a working trail, a use and an hour',()=>{
 const h=herdById(chart,id)
 assert.equal(h.kind,kind)
 const pts=new Set()
 for(let t=0;t<500;t+=5){
  const p=roam(chart,h,0,t)
  assert.ok(habitat(chart,h,p.x,p.z))
  pts.add(Math.floor(p.x*10)+','+Math.floor(p.z))
 }
 assert.ok(pts.size>3)
 const winter={time:2230,yearStart:yearStartFor(2230,1)}
 if(kind==='muskrat'){assert.ok(!activeHerd(h,winter));winter.yearStart=yearStartFor(2230,7)}
 assert.ok(activeHerd(h,winter))
 assert.ok(quarry[kind]&&Object.keys(butcher(kind,true)).length)
})
for(const kind of new Set([...Object.keys(trails),...Object.keys(relatives)]))test(kind+' keeps all three levels, skin weights and planted soles through a step',()=>{
 const r=manners[kind],skin=r.skin||kind,source=cast[skin],shaped=shapeOf(cast,kind)
 const raw=readFileSync('public/wild/'+skin+'.bin')
 const levels=source.lods.map(()=>new BufferGeometry())
 unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),source,levels)
 assert.equal(levels.length,3)
 for(const g of levels){
  const {position:p,skinWeight:w}=g.attributes,n=p.count
  if(relatives[kind])cutCoat(kind,source,g)
  assert.ok(p.count===n&&p.array.every(Number.isFinite)&&n>100)
  for(let i=0;i<n;i+=9)assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<.02)
 }
 const a=makeBeast(kind),floor=()=>0,toe=new Vector3()
 for(let i=0;i<100;i++){
  a.update(i/60,1/60,i<30?0:r.walk,{floor},4)
  a.group.updateMatrixWorld(true)
  let bottom=Infinity
  for(const k of ['ff1','ff-1','bf1','bf-1']){
   a.bones[k].localToWorld(toe.set(0,-shaped.joints[k][2],0))
   bottom=Math.min(bottom,toe.y)
  }
  assert.ok(Math.abs(bottom)<.039,kind+' at '+i+' sole '+bottom)
 }
 a.dispose()
})

for(const kind of ['marten','fisher'])test(kind+' has a raised back and keeps guard hairs clear of its soles',()=>{
 const raw=readFileSync('public/wild/'+kind+'.bin')
 const levels=cast[kind].lods.map(()=>new BufferGeometry())
 unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),cast[kind],levels)
 const skin=levels[0]
 skin.computeBoundingBox()
 const {max,min}=skin.boundingBox
 assert.ok(min.y>-.002&&min.y<.002)
 assert.ok(kind==='marten'?max.z-min.z>.53&&max.z-min.z<.69:max.z-min.z>.9&&max.z-min.z<1.2)
 assert.ok(skin.index.count<=7900*3)
 assert.deepEqual(levels.slice(1).map(g=>g.index.count/3),[1974,658])
 const p=skin.attributes.position
 function ridge(z){
  let y=0
  for(let i=0;i<p.count;i++)if(Math.abs(p.getZ(i)-z)<.012)y=Math.max(y,p.getY(i))
  return y
 }
 assert.ok(ridge(max.z*.21)>ridge(0)+.011)
})
