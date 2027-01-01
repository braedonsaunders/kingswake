import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {Mason,pigments} from '../src/portsMason.js'
import {roadbed,footing} from '../src/portsPaving.js'
import {crew} from '../src/peoples/index.js'
import {banner,flag} from '../src/portsStreet.js'
import {surfaceKey} from '../src/webgpu/lightPlain.js'

const atlas=loadAtlas(),d=district(atlas,atlas.ports.find(p=>p.id==='crown'))

test('the whole approach registers as paving and follows the surveyed pitch through both gutters',()=>{
 const {palette}=pigments()
 const decks=d.decks.filter(p=>p.road||['quay','court','dais'].includes(p.type))
 assert.ok(decks.some(p=>p.end>p.y))
 for(const p of decks){
  const b=new Mason()
  roadbed(b,p,d,0)
  const spans=[]
  for(const [name,batch] of Object.entries(b.batches)){
   const m=palette[name]
   assert.ok(m.userData.paving)
   assert.equal(surfaceKey(m),surfaceKey(palette.pave))
   const {position:v,normal:n}=batch.geometry().attributes
   for(let i=0;i<v.count;i+=4){
    spans.push([v.getX(i),v.getX(i+1),v.getZ(i+2),v.getZ(i)])
    for(let j=i;j<i+4;j++){
     const t=.5-v.getZ(j)/p.d,offset=v.getY(j)-t*(p.end-p.y)
     assert.ok(Math.abs(offset)<.05)
     assert.ok(n.getY(j)>.5)
    }
   }
  }
  const rows=[...new Set(spans.flatMap(([,,a,b])=>[a,b]))].sort((a,b)=>a-b)
  assert.equal(rows[0],-p.d/2)
  assert.equal(rows.at(-1),p.d/2)
  spans.sort((a,b)=>a[0]-b[0])
  for(let i=1;i<rows.length;i++){
   const z=(rows[i-1]+rows[i])/2
   let x=-p.w/2
   for(const [a,b,back,front] of spans){
    if(z<back||z>front)continue
    assert.equal(a,x)
    assert.ok(b>a)
    x=b
   }
   assert.equal(x,p.w/2)
  }
 }
})

test('footings leave the middle of each front open and stay close to the surveyed wall',()=>{
 const who=crew(d)
 for(const p of d.lots.filter(p=>p.type==='house')){
  const b=new Mason().at(p.x,p.y,p.z,p.a)
  b.style=who(p)[1].style
  footing(b,p,d)
  for(const batch of Object.values(b.batches)){
   const v=batch.geometry().attributes.position
   for(let i=0;i<v.count;i++){
    const x=v.getX(i)-b.x,z=v.getZ(i)-b.z
    const u=Math.abs(x*b.c-z*b.s),w=x*b.s+z*b.c
    assert.ok(Number.isFinite(v.getY(i)))
    assert.ok(u<p.w/2+.64&&Math.abs(w)<p.d/2+.64)
    if(w>p.d/2-.12)assert.ok(u>(p.inside?.door||2)/2)
   }
  }
 }
})

test('streamers and hanging cloth share the flag batch and keep their attachment edges fixed',()=>{
 const b=new Mason()
 flag(b,0,0,0,6,3,0xa34942)
 banner(b,2,6,1,2,5,0x218681)
 const {position:v,uv,normal:n}=b.batches.flag.geometry().attributes
 let mast=0,bar=0
 for(let i=0;i<v.count;i++){
  assert.ok(Math.abs(1-Math.hypot(n.getX(i),n.getY(i),n.getZ(i)))<.001)
  if(uv.getY(i)===-1){bar++;assert.equal(v.getY(i),6)}
  if(uv.getX(i)===0&&uv.getY(i)>=0){mast++;assert.equal(v.getX(i),0);assert.equal(v.getZ(i),0)}
 }
 assert.ok(bar>10&&mast>4)
})
