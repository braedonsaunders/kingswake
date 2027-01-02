import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {stringers,veins,stands,outcrops,bend,mineralAt} from '../shared/resources.js'
import {reserveAt} from '../shared/reserves.js'
import {nearbyGrove,aimGrove} from '../shared/grove.js'
import {seamRest,yieldOf,seamOf,seamAt,seams,again,richPocket} from '../shared/materials.js'
import {startFrame} from '../shared/start.js'
import {rockStrikes} from '../shared/woods.js'

const world=new World(),a=world.atlas.source
const dry=(q,r)=>[...nearbyGrove(a,q.x,q.z,r)].filter(n=>n.y>.35&&!reserveAt(n.x,n.z))
const gap=(v,n)=>Math.hypot(n.x-v.x,n.z-v.z)
test('a survey mark leads to the right material on dry, harvestable land',()=>{
 const ids=new Set()
 for(const q of [...veins,...outcrops,...stands]){
  assert.ok(!ids.has(q.id));ids.add(q.id)
  assert.ok(!a.water(q.x,q.z)&&!reserveAt(q.x,q.z)&&a.height(q.x,q.z)>.35,q.name)
  const nearby=dry(q,62)
  if(q.length){
   const rocks=nearby.filter(r=>r.type==='rock'&&r.s>=.7&&seamOf(r)===q.k)
   assert.ok(rocks.length>=10&&rocks.some(r=>gap(q,r)<15),q.name)
  }else if(q.k==='ore'){
   assert.ok(nearby.filter(n=>n.type==='rock').length>=100,q.name)
  }else{
   const kinds={maple:[2],gum:[3,7],wood:[0,4,12]}
   const trees=nearby.filter(n=>n.type==='tree'&&kinds[q.k].includes(n.form))
   assert.ok(trees.length>=70&&trees.some(r=>gap(q,r)<12),q.name)
  }
 }
})
test('wood and iron-bearing rock are in reach of the canoe and the first ship',()=>{
 const west=a.ports.find(q=>q.id==='west'),pier={x:west.landX,z:west.landZ}
 // Measure both walks from the landward end of the pier.
 for(const at of [startFrame().at(3,31),pier]){
  const nodes=dry(at,62)
  // Working an ordinary rock yields both building stone and iron.
  for(const type of ['tree','rock'])assert.ok(nodes.filter(n=>n.type===type).length>=5,type)
 }
 const mark=outcrops.find(o=>o.id==='west')
 assert.ok(gap(pier,mark)<500)
 assert.ok(dry(mark,62).filter(n=>n.type==='rock').length>=100)
})
test('the three largest deposits each span over 700 metres with 250 or more mineable rocks',()=>{
 const giant=veins.filter(v=>v.length>=750)
 assert.deepEqual(new Set(giant.map(q=>q.k)),new Set(['nickel','garnet','soapstone']))
 for(const v of giant){
  const part=dry(v,v.length/2+v.width).filter(r=>r.type==='rock'&&r.s>=.7&&mineralAt(r.x,r.z,0))
  const rocks=part.filter(r=>seamOf(r)===v.k)
  const along=rocks.map(n=>(n.x-v.x)*v.dx+(n.z-v.z)*v.dz)
  assert.ok(rocks.length>=250&&rocks.length>part.length*.32,v.name)
  assert.ok(Math.max(...along)-Math.min(...along)>700,v.name)
  assert.equal(mineralAt(v.x+v.dx*v.length,v.z+v.dz*v.length,0),null)
  for(const r of rocks)assert.equal(seamOf({...r,seam:undefined}),v.k)
 }
})
test('two miners share the same outcrop and can work neighbouring rocks independently after a restart',()=>{
 for(const q of veins.filter(v=>v.length>=750)){
  const game=new World(),p=game.add('rowan','Rowan'),b=game.add('reid','Reid'),{w}=game,v=w.province
  w.time=780
  const rocks=dry(q,55).filter(r=>seamOf(r)===q.k&&!richPocket(r,q.k)&&aimGrove(a,{x:r.x,z:r.z+r.radius+.7,y:r.y,yaw:0})?.id===r.id)
  function mine(player,r){
   delete player.district;player.tool='pick';player.travel={x:r.x,z:r.z+r.radius+.7,y:r.y,yaw:0,pitch:-.2,steps:0}
   for(let i=0;i<=rockStrikes(r)*3;i++){
    w.time+=1.2;game.action(player,{type:'expedition',op:'attack'})
    if(v.felled[r.id])break
   }
   assert.ok(v.felled[r.id],q.name)
  }
  const [first,next,unworked]=rocks
  mine(p,first);mine(b,first)
  assert.equal(p.goods[q.k],seams[q.k].gives)
  assert.equal(b.goods[q.k],0)
  mine(b,next)
  assert.equal(b.goods[q.k],seams[q.k].gives)
  const saved=new World(JSON.parse(JSON.stringify(game.save()))).w.province
  assert.equal(seamAt(saved,first,w.time),null)
  assert.equal(seamAt(saved,next,w.time),null)
  assert.equal(seamAt(saved,unworked,w.time),q.k)
  assert.equal(seamAt(saved,first,w.time+again),q.k)
 }
})
test('basic materials remain in reach, including beyond the Pine-Reach reserve and on the mainland near Ashen Spit',()=>{
 for(const p of a.ports){
  const q={x:p.landX,z:p.landZ}
  // Sample around the known rim rather than loading all of the reserve.
  const radius=reserveAt(q.x,q.z)?1250:p.id==='ash'?500:150
  const types=new Set()
  for(let d=0;d<radius&&types.size<2;d+=10)for(let i=0;i<64;i++){
   const t=i*Math.PI/32,x=q.x+d*Math.cos(t),z=q.z+d*Math.sin(t)
   if(reserveAt(x,z))continue
   for(const n of dry({x,z},5))types.add(n.type)
  }
  assert.ok(types.has('tree')&&types.has('rock'),p.name)
 }
})
test('the visible mineral runs follow the same bends and stop short of the ends',()=>{
 for(const q of veins){
  for(const s of [-.3,0,.3]){
   const t=q.length*s,x=q.x+t*q.dx-bend(t)*q.dz,z=q.z+t*q.dz+bend(t)*q.dx
   assert.equal(mineralAt(x,z,.8),q.k)
   assert.equal(mineralAt(x-q.width*q.dz*1.01,z+q.width*q.dx*1.01,0),null)
  }
  assert.equal(mineralAt(q.x+q.length*.49*q.dx,q.z+q.length*.49*q.dz,.2),null)
 }
})

test('rare seams each give a few loads and stay worked through a restart',()=>{
 assert.equal(stringers.filter(v=>v.k==='goldOre').length,10)
 assert.equal(stringers.filter(v=>v.k==='silverOre').length,16)
 for(const q of stringers){
  assert.ok(!a.water(q.x,q.z)&&!reserveAt(q.x,q.z))
  const rocks=dry(q,60).filter(r=>seamOf(r)===q.k)
  const loads=rocks.reduce((s,n)=>s+yieldOf(n,q.k),0)
  assert.ok(loads>=3&&loads<=6,q.id+' '+loads)
  assert.ok(seams[q.k]&&seamRest(q.k)>again)
  const worked=JSON.parse(JSON.stringify({picked:{['r'+rocks[0].id]:seamRest(q.k)}}))
  assert.equal(seamAt(worked,rocks[0],again),null)
  assert.equal(seamAt(worked,rocks[0],seamRest(q.k)),q.k)
 }
})
