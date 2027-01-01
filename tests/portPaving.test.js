import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {Mason,pigments} from '../src/portsMason.js'
import {banks,yard} from '../src/portsYards.js'
import {offPath} from '../shared/streetYards.js'
import {deck} from '../src/portsQuay.js'
import {grassByPath,wearTown,isBare,overgrow} from '../src/trodden.js'
import {roadMap} from '../src/roads.js'
import {roadAt,track} from '../shared/roads.js'
import {roadbed,footing,laidBy} from '../src/portsPaving.js'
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
 for(const port of atlas.ports){
  const d=district(atlas,port),who=crew(d)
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

test('the seven street bonds stay fixed on a 64 metre shift of the floating origin',()=>{
 const patterns=new Set()
 for(const id of d.port.people){
  const [x,y]=laidBy(id)
  assert.ok(Number.isInteger(64*x)&&Number.isInteger(64*y))
  assert.ok(Math.abs(x*y)*(x<0?2:1)>1.875*2.4375)
  patterns.add([x,y].join('/'))
 }
 assert.equal(patterns.size,7)
})

test('the landward stair carries the country bond onto the last six treads and out to the fork',()=>{
 const p=d.decks.find(p=>p.type==='trail'&&p.x>0)
 const b=new Mason()
 deck(b,p,1,d)
 const {uv,position}=b.batches.street.geometry().attributes
 let loose=0,sill=0
 for(let i=0;i<uv.count;i+=4)if(uv.getX(i)===0){
  assert.ok(Math.abs(uv.getY(i)-p.x)<.01)
  if(position.getZ(i)<-p.d/2){
   const gap=p.y+position.getY(i)-d.height(p.x,p.back)
   assert.ok(gap>0&&gap<.04)
   sill++
  }else loose++
 }
 assert.equal(sill,1)
 assert.equal(loose,6)
 const start=d.world(p.x,p.back-1)
 const roads=roadMap()
 roads.update(start.x,start.z)
 const {data,width}=roads.uniforms.roadbed.value.image
 const {x,y}=roads.uniforms.roadCentre.value
 function stone(z){
  const q=d.world(p.x,z)
  const i=Math.floor((q.x-x)*2+width/2),j=Math.floor((q.z-y)*2+width/2)
  return data[4*(j*width+i)+2]
 }
 assert.equal(stone(p.back-1),255)
 assert.equal(stone(p.back-11),0)
})

test('Still Water wears a pale path down one stone flight right to the sill',()=>{
 const town=district(atlas,atlas.ports.find(p=>p.id==='west'))
 const flights=town.decks.filter(p=>p.type==='trail')
 assert.equal(flights.length,2)
 for(const p of flights){
  const b=new Mason()
  deck(b,p,1,town)
  const {position:v,normal:n,uv,color}=b.batches.street.geometry().attributes
  const [x,y]=laidBy('human')
  let count=0
  for(let i=0;i<v.count;i+=4){
   if(v.getZ(i)<-p.d/2)continue
   assert.equal(uv.getX(i),x)
   assert.equal(uv.getY(i),y)
   assert.equal(n.getY(i),1)
   assert.ok(Math.abs(v.getX(i+2))<.1&&color.getX(i+2)>color.getX(i))
   count++
  }
  assert.equal(count,2*Math.ceil(Math.abs(p.end-p.y)/.165))
 }
})

test('each doorstep in the outer wards is faced by the household that built it',()=>{
 const who=crew(d),seen=new Set()
 for(const p of d.lots.filter(p=>p.type==='house'&&p.use==='outskirts')){
  const b=new Mason().at(p.x,p.y,p.z,p.a),l=who(p)[1]
  yard(b,p,l,1,d)
  const {uv,normal}=b.batches.street.geometry().attributes
  const [x,y]=laidBy(l.style.id)
  seen.add(l.style.id)
  for(let i=0;i<uv.count;i++){
   assert.equal(uv.getX(i),x)
   assert.equal(uv.getY(i),y)
   assert.equal(normal.getY(i),1)
  }
 }
 assert.ok(seen.has('krell'))
})

test('the paving wraps the surveyed cartway at every bend and covers the entire deck',()=>{
 for(const port of atlas.ports){
  const town=district(atlas,port)
  for(const p of town.decks.filter(p=>p.road||['quay','court','dais'].includes(p.type))){
   const b=new Mason()
   roadbed(b,p,town,0)
   const {position:v,snowCoord:axis}=b.batches.street.geometry().attributes
   assert.equal(axis.count,v.count)
   let area=0
   const seams=new Map()
   for(let i=0;i<v.count;i+=4){
    const front=v.getZ(i),back=v.getZ(i+2)
    const w=v.getX(i+1)-v.getX(i),q=v.getX(i+2)-v.getX(i+3)
    assert.ok(w>0&&q>0&&front>back,port.id)
    area+=(w+q)*.5*(front-back)
    for(let j=i;j<i+4;j++){
     const z=v.getZ(j)
     assert.ok(Math.abs(v.getX(j))<=p.w/2+.00001)
     const offset=v.getY(j)-(p.end-p.y)*(.5-z/p.d)
     assert.ok(Math.abs(offset)<.05)
     if(seams.has(z))assert.equal(axis.getX(j),seams.get(z))
     seams.set(z,axis.getX(j))
    }
   }
   if(port.id==='thorn'){
    const {position:c}=b.batches.pave.geometry().attributes
    let cobbles=0
    for(let i=0;i<c.count;i+=4){
     const front=c.getZ(i),back=c.getZ(i+2)
     for(let j=i;j<i+4;j++)assert.ok(Math.abs(Math.abs(c.getX(j)-seams.get(c.getZ(j)))-2.48)<.0001)
     cobbles+=(c.getX(i+1)-c.getX(i))*(front-back)
    }
    assert.ok(Math.abs(cobbles-4.96*p.d)<.001)
    area+=cobbles
   }
   assert.ok(Math.abs(area-p.w*p.d)<.001,port.id)
   for(const [x,z] of town.square?.through||[])if(Math.abs(x-p.x)<p.w/2&&z>=p.back&&z<=p.front){
    assert.ok(Math.abs(seams.get(Math.fround(z-p.z))-(x-p.x))<.0001,port.id)
   }
  }
 }
})

test('the path under each resident stays bare even at the ends of the outer lanes',()=>{
 try{
  for(const port of atlas.ports){
   const town=district(atlas,port)
   wearTown(town)
   for(const [x,z,u,v] of town.lanes){
    const l=Math.hypot(x-u,z-v),n=Math.max(2,Math.ceil(l/2.2))
    for(let i=0;i<=n;i++){
     const t=i/n,o=.55*Math.sin(t*l*.31+x)*Math.min(1,t*4,4-t*4)
     const p=town.world(x+(u-x)*t+(v-z)/l*o,z+(v-z)*t-(u-x)/l*o)
     assert.ok(isBare(p.x,p.z),port.id+' lane '+x+','+z+' at '+t)
    }
   }
  }
 }finally{overgrow()}
})

test('the metal strips in Stone Keel turn with the gutter around the tower',()=>{
 const town=district(atlas,atlas.ports.find(p=>p.id==='lamp'))
 const through=town.square.through
 for(const p of town.decks.filter(p=>p.road||p.type==='court'||p.type==='quay')){
  const b=new Mason()
  roadbed(b,p,town,1)
  const v=b.batches.brass.geometry().attributes.position
  for(const [x,z] of through)if(z>p.back&&z<p.front){
   const bands=[]
   for(let i=0;i<v.count;i++)if(Math.abs(v.getZ(i)+p.z-z)<.0001)bands.push(v.getX(i)-x)
   for(const offset of [-7.86,-3.89,3.89,7.86]){
    assert.ok(bands.some(u=>Math.abs(u-offset)<.015))
   }
  }
 }
})

test('timber squares have cedar wings, lashed mats or charred sleepers bedded in gravel',()=>{
 const seen=new Set()
 for(const port of atlas.ports){
  const town=district(atlas,port)
  for(const p of town.decks.filter(p=>p.type==='boards')){
   const b=new Mason()
   roadbed(b,p,town,1)
   const {position:v,normal:n}=b.batches.boardwood.geometry().attributes
   const id=port.people[0]
   for(let i=0;i<v.count;i++){
    assert.ok(n.getY(i)>.99)
    assert.ok(Math.abs(v.getX(i))<=p.w/2+.001&&Math.abs(v.getZ(i))<=p.d/2+.001)
   }
   if(port.id==='powder'){
    for(let i=0;i<v.count;i++){
     const y=(p.end-p.y)*(.5-v.getZ(i)/p.d)
     assert.ok(Math.abs(v.getY(i)-y)<.005)
    }
    continue
   }
   seen.add(id)
   if(id==='elf'){
    assert.ok(b.batches.moss&&b.batches.green)
    let wings=0
    for(let i=0;i<v.count;i+=4)if(Math.abs(v.getZ(i)-v.getZ(i+1))>.5)wings++
    assert.ok(wings>p.d)
   }else if(id==='vesk')assert.ok(b.batches.hemp&&b.batches.oak)
   else{
    const uv=b.batches.street.geometry().attributes.uv
    const [x,y]=laidBy('orc')
    assert.equal(uv.getX(0),x)
    assert.equal(uv.getY(0),y)
   }
  }
 }
 assert.deepEqual(seen,new Set(['elf','vesk','orc']))
})

test('the planted banks leave the footway open through every crossing',()=>{
 for(const port of atlas.ports){
  const town=district(atlas,port)
  const b=new Mason()
  for(const _ of banks(b,town)){}
  if(!town.lanes.length){
   assert.equal(town.lots.filter(p=>p.use==='outskirts').length,0)
   assert.equal(b.batches.green,undefined)
   continue
  }
  const v=b.batches.green.geometry().attributes.position
  let plants=0
  for(let i=0;i<v.count;i+=6){
   const x=(v.getX(i)+v.getX(i+1))/2,z=(v.getZ(i)+v.getZ(i+1))/2
   assert.ok(offPath(town,x,z)>=1.119,port.id)
   const o=town.world(x,z)
   assert.ok(!town.paved(x,z)&&!track(o.x,o.z,.939),port.id)
   assert.ok(Math.abs(v.getY(i)+.068-town.height(x,z))<.001)
   plants++
  }
  assert.ok(plants>town.lanes.length*30,port.id)
 }
})

test('the grass around town paths stays close to the eye and off the paving and the gate road',()=>{
 try{
  for(const port of atlas.ports){
   const d=district(atlas,port)
   wearTown(d)
   let count=0
   function sample(x,z,r=15){
    const o=d.world(x,z)
    grassByPath(o.x,o.z,r,(X,y,Z,h,dist)=>{
     assert.ok(dist<=121&&h>0)
     const p=d.local(X,Z)
     assert.equal(y,d.height(p.x,p.z))
     assert.ok(!d.paved(p.x,p.z)&&!d.blocked(X,Z)&&!track(X,Z,.51))
     count++
    },()=>false)
   }
   sample(0,d.street)
   assert.equal(count,0,port.id)
   if(!d.lanes.length){
    for(const p of d.decks)sample(p.x,p.z)
    assert.equal(count,0,'No grass under the paved wards or mills')
    continue
   }
   const [x,z,u,v]=d.lanes[0]
   sample(x,z,0)
   assert.equal(count,0)
   sample((x+u)/2,(z+v)/2)
   assert.ok(count>0,port.id)
  }
 }finally{overgrow()}
})

test('Stone Keel carts turn on two bare wheelways with grass between them and on both banks',()=>{
 const town=district(atlas,atlas.ports.find(p=>p.id==='lamp'))
 const {x,z}=town.world(48,-54.78)
 const map=roadMap()
 map.update(x,z)
 const {data,width}=map.uniforms.roadbed.value.image
 const center=map.uniforms.roadCentre.value
 const channel=(X,Z)=>{
  const i=Math.floor((X-center.x)*2+width/2),j=Math.floor((Z-center.y)*2+width/2)
  return data[4*(j*width+i)+3]
 }
 assert.equal(channel(x,z),255)
 const count=[0,0,0]
 try{
  wearTown(town)
  grassByPath(x,z,15,(X,y,Z)=>{
   const q=roadAt(X,Z)
   if(!q||q.edge>.45)return
   assert.ok(q.gap<.14||q.edge>0)
   if(q.gap<.14){
    assert.equal(channel(X,Z),255)
    count[1]++
   }else count[X<q.x?0:2]++
  },()=>false)
 }finally{overgrow()}
 assert.ok(count.every(n=>n>20))
})

test('the mill walk is pegged on its pitch and the paint follows the decking',()=>{
 const town=district(atlas,atlas.ports.find(p=>p.id==='powder'))
 const p=town.decks.find(p=>p.type==='boards'&&p.x===42&&p.front>37&&p.back<37)
 assert.ok(p&&p.end>p.y)
 const b=new Mason()
 roadbed(b,p,town,1)
 for(const key of ['boardwood','dressed']){
  const {position:v,normal:n}=b.batches[key].geometry().attributes
  let lo=Infinity,hi=-Infinity
  for(let i=0;i<v.count;i++){
   const x=v.getX(i),z=v.getZ(i),floor=(p.end-p.y)*(.5-z/p.d)
   assert.ok(n.getY(i)>.99)
   assert.ok(Math.abs(v.getY(i)-floor)<.031)
   assert.ok(Math.abs(x)<=2.002&&Math.abs(z)<=23.001)
   lo=Math.min(lo,z);hi=Math.max(hi,z)
  }
  if(key==='dressed')assert.ok(p.z+lo>36.2&&p.z+lo<36.5&&p.z+hi>37.51&&p.z+hi<37.82)
  else assert.ok(lo< -22.95&&hi>22.95)
 }
})

test('both painted faces stand clear of the mill walk posts',()=>{
 const town=district(atlas,atlas.ports.find(p=>p.id==='powder'))
 const p=town.decks.find(p=>p.type==='boards'&&p.x===42)
 const b=new Mason()
 roadbed(b,p,town,1)
 const floor=(p.end-p.y)*(p.front-37)/p.d
 for(const f of [-1,1]){
  let wood=0,front=0,back=0
  for(const key of ['oak','plain']){
   const v=b.batches[key].geometry().attributes.position
   for(let i=0;i<v.count;i++){
    if(v.getY(i)<floor+1.15)continue
    const x=v.getX(i)-f*(p.w/2+.009),z=v.getZ(i)-(37-p.z)
    if(Math.hypot(x,z)>.55)continue
    const depth=x*Math.sin(f*Math.PI/6)+z*Math.cos(f*Math.PI/6)
    if(key==='oak'){assert.ok(Math.abs(depth)<.06);wood++}
    else if(depth>.06)front++
    else if(depth<-.06)back++
   }
  }
  assert.ok(wood&&front&&back)
 }
})
