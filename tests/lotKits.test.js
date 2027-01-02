import test from 'node:test'
import assert from 'node:assert/strict'
import {belfry} from '../src/lots/kits/belfry.js'
import {yard} from '../src/lots/kits/yards.js'
import {cutRoof} from '../src/lots/kits/roof.js'
import {projections} from '../src/lots/kits/fronts.js'
import {lotTrade} from '../shared/lotShops.js'
import {DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {placesIn} from '../shared/settle/interiors.js'
import {lotPlan,stairGap} from '../shared/lotPlan.js'
import {peoples} from '../shared/peoples.js'
import {profile,light,shell,cap,room} from '../src/lots/kits/index.js'
import {Mason} from '../src/portsMason.js'
import {furnishRoom} from '../src/settle/rooms.js'

const sample={id:'L1.0',x:33040,z:-9100,tier:3,w:10,d:9,floors:2,yaw:.48,seed:4,kind:'inn',people:'human',set:3}
const triangles=m=>Object.values(m.batches).reduce((n,b)=>n+b.used/3,0)
const races=[...Object.keys(peoples),'shoal']
function draw(fn,lot){
 const a=new Mason(),m=a.at(17,3,8,lot.yaw)
 fn(m,lot,{height:(x,z)=>-.71+.03*x-.055*z,lights:[]})
 for(const [name,b] of Object.entries(a.batches)){
  assert.ok(b.vertices.subarray(0,b.count*11).every(Number.isFinite),lot.people+' '+lot.kind+' '+name)
  assert.ok(b.indices.subarray(0,b.used).every(i=>i<b.count),name)
 }
 return a
}

test('six street forms at every tier, with pitched roofs and a bounded middle distance batch',()=>{
 for(const people of races)for(let tier=0;tier<4;tier++){
  const forms=new Set()
  for(let seed=0;seed<90;seed++){
   const lot={...sample,tier,seed,people,floors:1+seed%4,kind:'house'}
   const p=profile(lot)
   forms.add(p.form)
   assert.ok(p.ridge>p.eave+1&&p.roof!=='flat')
   if(seed<10){
    const a=draw(light,lot)
    assert.ok(triangles(a)<150)
    assert.ok(a.batches.slate)
   }
  }
  assert.equal(forms.size,6)
 }
})
test('street doors, stairs and rooms all use the shared survey',()=>{
 for(const people of races)for(const [i,kind] of ['house','inn','shop','workshop','smithy','hall','row'].entries()){
  const lot={...sample,people,kind,tier:i%4,w:i%2?10:5,d:i%2?9:7,seed:4*i+(kind==='row'?3:0)}
  const plan=lotPlan(lot)
  assert.ok(triangles(draw(shell,lot))>500)
  assert.equal(triangles(draw(cap,lot))>0,plan.enter)
  const inside=draw(room,lot)
  assert.equal(triangles(inside)>0,plan.enter)
  if(!plan.enter)continue
  assert.ok(inside.goods.length)
  if(kind==='smithy')assert.ok(inside.goods.some(g=>g.name==='anvil'))
 }
})
test('a hollow between any two corners stays behind the masonry at both street distances',()=>{
 const material=new MeshBasicMaterial({side:DoubleSide})
 const lot={...sample,w:9.58,d:13.17,kind:'row'}
 for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const x=nx*lot.w/2+nz*1.37,z=nz*lot.d/2+nx*2.56
  const height=(u,v)=>Math.min(-.24,-3.76+Math.hypot(u-x,v-z))
  for(const [build,rich] of [[shell,false],[light,true],[light,false]]){
   const m=new Mason()
   build(m,lot,{height,rich})
   const b=m.batches[build===shell?'granite':'plain'],mesh=new Mesh(b.geometry(),material)
   const ray=new Raycaster(new Vector3(x+nx,-3.74,z+nz),new Vector3(-nx,0,-nz),.99,1.01)
   assert.ok(ray.intersectObject(mesh).length,[build.name,rich,nx,nz].join(' '))
   mesh.geometry.dispose()
  }
 }
 material.dispose()
})
test('only an inn with a real stair loses the roped-off stair',()=>{
 function inn(stairs){
  const m=new Mason(),sp={w:10,d:9,h:3.3,ridge:0,race:'human',door:1.6,stone:0x654321,wood:0x997766}
  furnishRoom({},m,{type:'inn',id:'test'},sp,{seed:4,place:{id:'inn'},stairs,ridge:0})
  return m
 }
 const village=inn(),alsoVillage=inn(null),ward=inn(lotPlan(sample).stairs)
 assert.equal(village.batches.hemp.used,192)
 assert.deepEqual(village.batches,alsoVillage.batches)
 assert.ok(!ward.batches.hemp)
 assert.deepEqual(village.goods,ward.goods)
})

test('ward bells above the ridge keep the same silhouette across the water',()=>{
 const lot={...sample,kind:'hall',seat:'High Steps',colour:0x345341}
 for(const far of [false,true]){
  const m=new Mason()
  belfry(m,lot,far)
  const y=Math.max(...Object.values(m.batches).map(b=>b.maxY))
  assert.ok(y-profile(lot).ridge>12)
  assert.ok(m.batches.slate&&m.batches.oak)
  if(far)assert.ok(triangles(m)<200)
  else assert.ok(m.batches.brass&&m.batches.flag)
 }
})

test('six built fronts and four roof cuts in every craft, with signs for the local business',()=>{
 for(const people of races){
  const lot={...sample,kind:'workshop',people,seed:62017}
  const p=profile(lot)
  assert.equal(p.trade,lotTrade(lot))
  for(const [key,n] of [['form',6],['cover',4]]){
   const sizes=new Set()
   for(let i=0;i<n;i++){
    const m=new Mason()
    projections(m,lot,{...p,form:0,cover:0,[key]:i})
    const {maxY,minY,maxZ}=m.batches.oak
    sizes.add([maxY,minY,maxZ,triangles(m)].join('/'))
    assert.ok(minY>2.35||people==='krell')
   }
   assert.equal(sizes.size,n,people+' '+key)
  }
 }
})
test('front yards, rear plots and gates keep the centre of the path open on sloping ground',()=>{
 const kinds=['vegetables','orchard','green','yard']
 for(const people of races)for(const court of kinds)for(const w of [5,11]){
  const lot={...sample,people,court,w,set:27,seed:w===5?3:9},m=new Mason()
  m.style=profile(lot).l.style
  yard(m,lot,profile(lot),(x,z)=>-.4+.04*x-.06*z)
  for(const g of m.goods){
   const {elements:a}=g.matrix
   assert.ok(Math.abs(a[12])>1.47)
   assert.ok(a[14]>lot.d/2&&a[14]<lot.d/2+7.1)
  }
  assert.ok(m.batches.slate)
  if(court==='green')assert.ok(m.batches.washing)
  if(court==='vegetables')assert.ok(m.batches.rock)
  if(court==='orchard')assert.ok(m.batches.bark)
  for(const b of Object.values(m.batches)){
   assert.ok(b.vertices.subarray(0,b.count*11).every(Number.isFinite))
   for(let j=0;j<b.count;j++){
    const [x,y,z]=b.vertices.subarray(j*11,j*11+3)
    if(Math.abs(x)<1.2)assert.ok(y>-.4-.06*z+2.32,court+' '+people+' '+[x,y,z])
   }
  }
 }
})

test('the three Gral roof cuts carry ribs at middle distance',()=>{
 const hulls=new Set()
 for(let seed=0;seed<64;seed++){
  const lot={...sample,people:'gral',seed},p=profile(lot),m=new Mason()
  cutRoof(m,lot,p,true)
  assert.ok(m.batches.slate.used>=72&&m.batches.plain.used>=90)
  assert.ok(triangles(m)<150)
  hulls.add(triangles(m))
 }
 assert.equal(hulls.size,3)
})

test('both landing openings have head and shoulder clearance in the actual furniture meshes',()=>{
 const material=new MeshBasicMaterial({side:DoubleSide})
 for(const kind of ['house','inn','shop','smithy','hall','school','stable','mill','boathouse','bath']){
  for(const d of [7,16]){
   const lot={...sample,kind,d},plan=lotPlan(lot),m=new Mason()
   room(m,lot)
   const meshes=Object.values(m.batches).map(b=>new Mesh(b.geometry(),material))
   for(const sign of [-1,1])for(const edge of [-.18,.18])for(const level of [0,plan.h]){
    const z=sign*stairGap(plan).z+edge
    for(const h of [.43,.86,1.25,1.71]){
     const ray=new Raycaster(new Vector3(plan.stairs.x,h+level,z),new Vector3(-1,0,0),0,1.42)
     assert.ok(!ray.intersectObjects(meshes).length,[kind,d,z,h,level].join(' '))
    }
   }
   for(const mesh of meshes)mesh.geometry.dispose()
  }
 }
 material.dispose()
})
test('the right bunk seats move with their beds in a stair house only',()=>{
 const lot={...sample,kind:'bath'},p=lotPlan(lot),m=new Mason()
 const plain={w:p.room.w,d:p.room.d,h:p.room.h}
 const old=placesIn(p,plain),ward=placesIn(p,p.room)
 room(m,lot)
 assert.equal(old.seats.length,ward.seats.length)
 assert.ok(old.seats[0].x-ward.seats[0].x>.9)
 assert.equal(old.seats[1].x,ward.seats[1].x)
 for(const q of ward.seats)assert.ok(m.goods.seats.some(([x,y,z])=>y<1&&Math.abs(x-p.offset-q.x)<.01&&Math.abs(q.z-z)<.5))
})

test('snow replaces flowers with spruce and keeps washing and crops indoors without changing the summer kit',()=>{
 for(const court of ['green','vegetables','orchard']){
  const lot={...sample,w:11,set:25,kind:'row',court}
  let flowers=false,spruce=false,linen=false
  for(let seed=0;seed<9;seed++){
   const q={...lot,seed},before=new Mason(),snow=new Mason(),after=new Mason()
   shell(before,q)
   shell(snow,q,{winter:true})
   shell(after,q)
   assert.equal(triangles(before),triangles(after))
   assert.ok(!snow.batches.washing&&!snow.batches.green)
   assert.ok(!snow.goods.some(g=>['cabbage','pumpkin','carrots'].includes(g.name)))
   flowers||=!!before.batches.green
   linen||=!!before.batches.washing
   spruce||=!!snow.batches.bough
  }
  assert.ok(flowers&&spruce)
  if(court==='green')assert.ok(linen)
 }
})

test('court outlines at middle distance follow the slope without exceeding 86 triangles',()=>{
 for(const court of ['vegetables','orchard','green','yard'])for(const winter of [true,false]){
  const lot={...sample,court,set:35,seed:12}
  const render=q=>{
   const m=new Mason()
   light(m,q,{rich:true,winter,height:(x,z)=>-.5+.08*x-.07*z})
   for(const b of Object.values(m.batches))assert.ok(b.vertices.subarray(0,b.count*11).every(Number.isFinite))
   return triangles(m)
  }
  const extra=render(lot)-render({...lot,court:null})
  assert.ok(extra>24&&extra<=86,court+' '+winter+' '+extra)
 }
})
