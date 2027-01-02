import test from 'node:test'
import assert from 'node:assert/strict'
import {anchorCivic,anchorSeats,hillMill} from '../shared/anchorWards.js'
import {otherCivic,otherHalls} from '../shared/otherWards.js'
import {lotById} from '../shared/lots.js'
import {profile} from '../src/lots/kits/profile.js'
import {Mason,pigments} from '../src/portsMason.js'
import {drawCivic,landmark,highMarket,chapel} from '../src/lots/civic.js'

test('Ward fittings and silhouettes use the port materials at both distances',()=>{
 const {palette}=pigments()
 function check(b,label){
  for(const [key,batch] of Object.entries(b.batches)){
   assert.ok(palette[key],label+' '+key)
   const g=batch.geometry()
   for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite),label+' '+key)
   g.dispose()
  }
 }
 const seen=new Set()
 for(const o of [...anchorCivic,...otherCivic]){
  const name=o.city+' '+o.kind
  if(seen.has(name))continue
  seen.add(name)
  const b=new Mason()
  for(const stage of [0,1])drawCivic(b,o,stage)
  drawCivic(b,{...o,kind:'lamp',flag:true},1)
  check(b,name)
  if(o.kind==='stall'){
   check(b.fx.wares,name+' stock')
   check(b.fx.covers,name+' oilcloth')
  }
 }
 for(const id of [...anchorSeats.map(s=>s.hall),hillMill,highMarket,chapel,...otherHalls])for(const near of [false,true]){
  const q=lotById(id),b=new Mason()
  assert.ok(q?.seat||q?.kind===(id===chapel?'chapel':id===highMarket?'market':'mill'),id)
  landmark(b,q,near)
  check(b,id)
  if(id!==hillMill){
   let bottom=Infinity,peak=-Infinity
   for(const batch of Object.values(b.batches)){
    const g=batch.geometry()
    g.computeBoundingBox()
    bottom=Math.min(bottom,g.boundingBox.min.y)
    peak=Math.max(peak,g.boundingBox.max.y)
    g.dispose()
   }
   assert.ok(bottom>=profile(q).eave-.02,id+' enters the room')
   if(q.city==='crown')assert.ok(peak>34,id+' below the skyline')
  }
 }
})

test('The long crossings at Ragged Hem carry lights on land clear of the carriageway',async()=>{
 const {standards}=await import('../src/lots/streetWorks.js')
 const {bridges,roadAt}=await import('../shared/roads.js')
 const {loadAtlas}=await import('../server/atlas.js')
 const atlas=loadAtlas(),lights=[]
 for(let i=418;i<=421;i++)for(let j=-100;j<=-98;j++)lights.push(...standards(i,j))
 const spans=bridges.filter(b=>b.road===2162||b.road===2174).filter(b=>b.long>12&&Math.hypot(b.x-33600,b.z+7900)<200)
 assert.equal(spans.length,3)
 for(const b of spans)for(const [x,,z] of [b.p[0],b.p.at(-1)]){
  const pair=lights.filter(o=>o.flag&&Math.hypot(o.x-x,o.z-z)<4)
  assert.equal(pair.length,2,b.id)
  for(const o of pair){
   assert.ok(roadAt(o.x,o.z).edge>.85)
   assert.ok(atlas.height(o.x,o.z)>.25)
  }
 }
})

test('Stalls lace down at night, reopen and leave no fittings behind on departure',async()=>{
 const {Scene}=await import('three')
 const {lotShop}=await import('../shared/lotShops.js')
 const {streetWorks}=await import('../src/lots/streetWorks.js')
 const scene=new Scene(),city=streetWorks({scene,chart:{height:()=>10}})
 const camera={position:{x:33174.62,z:-8697.65}}
 function show(time,shops){city.update(camera,{w:{time,shops},clock:time})}
 try{
  for(let i=0;i<180;i++)show(550)
  const stalls=anchorCivic.filter(o=>o.kind==='stall').map(o=>scene.children.find(g=>g.position.x===o.x&&g.position.z===o.z))
  for(const [time,day] of [[79,false],[80,true],[1479,true],[1480,false],[1740,false],[680,true]]){
   show(time)
   for(const group of stalls){
    assert.ok(group)
    assert.equal(group.children.at(-2).visible,day)
    assert.equal(group.children.at(-1).visible,!day)
   }
  }
  const {id}=lotShop(anchorCivic.find(o=>o.kind==='stall'))
  show(680,{[id]:{until:735}})
  assert.equal(stalls[0].children.at(-1).visible,true)
  assert.ok(stalls.slice(1).every(group=>group.children.at(-2).visible))
  camera.position={x:0,z:0}
  show(680)
  assert.ok(stalls.every(g=>!g.parent))
 }finally{city.dispose()}
 assert.equal(scene.children.length,0)
})
