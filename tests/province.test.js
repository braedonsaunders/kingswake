import {costs} from '../shared/combat.js'
import {carried} from '../shared/goods.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3,MeshBasicMaterial,DoubleSide} from 'three'
import {World} from './sailors.js'
import {ashore} from '../server/expedition.js'
import {loadAtlas} from '../server/atlas.js'
import {loadAtlas as charted} from './bareLake.mjs'
import {outpostError,realmLand,square,walkable} from '../shared/lakeside.js'
import {marches} from '../shared/marches.js'
import {footing,tieFloor} from '../shared/foundation.js'
import {brushAt,plans,structureCollision,distance} from '../shared/rules.js'
import {nearbyGrove,aimGrove} from '../shared/grove.js'
import {treeStrikes,rockStrikes} from '../shared/woods.js'
import {bankTile} from '../src/bank.js'
import {district} from '../shared/streets.js'
import {sitesNear} from '../shared/sites.js'

const atlas=loadAtlas()
const act=(w,p,op,opt={})=>w.action(p,{type:'expedition',op,...opt})
const ticks=(w,n)=>{while(n-->0)w.tick()}
function party(){
 const w=new World(),p=w.add('sea','Iris'),friend=w.add('hill','Gareth')
 act(w,p,'land')
 return {w,p,friend,v:w.w.province}
}
function setup(p,x=-21000,z=383,yaw=0,pitch=-1){
 p.travel={x,y:atlas.height(x,z),z,yaw,pitch,steps:0}
 p.district='west'
}

test('survey preserves the shoreline, 1,686 island rings and all 19 landings',()=>{
 assert.equal(atlas.coast.length,1687)
 let area=0,east=-Infinity,west=Infinity,north=Infinity,south=-Infinity
 for(const ring of atlas.coast){
  assert.deepEqual(ring[0],ring.at(-1))
  for(let i=1;i<ring.length;i++){
   const [x,z]=ring[i]
   area+=x*ring[i-1][1]-z*ring[i-1][0]
   east=Math.max(east,x);west=Math.min(west,x)
   north=Math.min(north,z);south=Math.max(south,z)
  }
 }
 assert.ok(Math.abs(Math.abs(area)/2e6-920.9357)<.001)
 assert.ok(Math.abs(east-west-93600)<50)
 assert.ok(Math.abs(south-north-37466)<50)
 assert.equal(new Set(atlas.ports.map(p=>p.id)).size,19)
 for(const port of atlas.ports){
  assert.equal(atlas.nearest(port.x,port.z),port)
  assert.equal(atlas.water(port.x,port.z),true)
  assert.ok(atlas.height(port.x,port.z)<-4)
  assert.ok(Math.abs(atlas.height(port.landX,port.landZ))<.025)
  const {lon,lat}=atlas.lonlat(port.x,port.z)
  assert.ok(lon> -80.46&&lon< -79.36&&lat>46.11&&lat<46.38)
  const town=district(atlas,port)
  assert.ok(!town.blocked(town.spawn.x,town.spawn.z))
  assert.ok(town.npc.every(a=>Number.isFinite(a.y)))
 }
})

test('landfall is authorized by the vessel, and where everybody stands survives a reload',()=>{
 const {w,p,friend,v}=party()
 assert.equal(p.district,'west')
 const original={...p.travel}
 act(w,p,'move',{...original,x:original.x+1000})
 assert.deepEqual(p.travel,original)
 act(w,p,'plan',{kind:'deck',r:0,x:original.x,z:original.z})
 act(w,p,'plan',{kind:'wall',r:0,x:original.x+65,z:original.z})
 assert.equal(v.builds.length,0)
 friend.shipless=false;p.shipless=false
 act(w,friend,'yard')
 act(w,friend,'land',{port:'crown'})
 assert.ok(!friend.travel)
 const reload=new World(JSON.parse(JSON.stringify(w.save())))
 const a=reload.add('sea','Iris')
 assert.deepEqual(a.travel,original)
 act(reload,a,'yard')
 assert.ok(a.atYard&&!a.travel)
 assert.ok(reload.add('hill','Gareth').atYard)
})
test('whoever comes to the lake stands on it: on a pier, in the yard or at sea, never nowhere',()=>{
 const w=new World(),p=w.add('sea','Iris')
 assert.ok(p.travel&&p.district==='west')
 p.shipless=false;act(w,p,'yard')
 assert.ok(!p.travel&&!w.add('sea','Iris').travel,'the yard is somewhere')
 p.atYard=false
 assert.ok(ashore(w,p)&&p.travel&&p.district==='west')
 assert.equal(ashore(w,p),false)
 p.hp=0;w.remove(p)
 const back=new World(JSON.parse(JSON.stringify(w.save()))).add('sea','Iris')
 assert.ok(back.hp>0&&back.travel,'the ferryman has been')
})

test('shore trees settle, split once and share timber with a partner in town, granite breaks in stages',()=>{
 const {w,p,v}=party()
 for(const type of ['tree','rock']){
  const n=nearbyGrove(atlas,-21000,383,35).find(o=>o.type===type&&o.y>1)
  setup(p,n.x,n.z+2,0,0)
  const node=aimGrove(atlas,p.travel,v.felled)
  assert.equal(node?.id,n.id)
  const wood=type==='tree'
  p.tool=wood?'axe':'pick'
  const strikes=wood?treeStrikes(n):rockStrikes(n)
  for(let i=0;i<strikes;i++){
   assert.ok(!v.felled[n.id])
   act(w,p,'attack')
   act(w,p,'attack')
   ticks(w,4)
  }
  assert.ok(v.felled[n.id])
  if(wood){
   assert.ok(v.logs[n.id])
   act(w,p,'attack')
   assert.equal(p.goods.wood,0)
   ticks(w,23)
   for(let i=0;i<2;i++){act(w,p,'attack');ticks(w,4)}
   assert.ok(!v.logs[n.id])
   w.action(p,{type:'goods',op:'take',id:v.piles.find(o=>o.timber).id})
   assert.equal(p.goods.wood,6)
  }else{
   assert.equal(p.goods.stone,5)
   assert.equal(p.goods.ore,2)
  }
 }
})

test('bank tiles meet the survey across seams and render a walkable cut',()=>{
 const map=realmLand({height:()=>4,water:()=>false})
 map.apply({x:16,y:4,z:8,r:1.4})
 const mat=new MeshBasicMaterial({side:DoubleSide})
 const tiles=[0,16].map(x=>bankTile(map,mat,x,0,map.map.get(square(x,0))))
 for(const m of tiles)m.updateMatrixWorld()
 for(const x of [.001,8,15.83,16,16.1,25,31.999]){
  const hit=new Raycaster(new Vector3(x,7,8),new Vector3(0,-1,0)).intersectObjects(tiles)[0]
  assert.ok(hit&&Math.abs(hit.point.y-map.height(x,8))<.14,'mesh fits the bank at '+x)
 }
 for(const t of tiles)t.geometry.dispose()
 mat.dispose()
})

test('cutting below lake level stays dry until a breakthrough, then a dam isolates the cut again',()=>{
 const chart={height:x=>x<0?-2:3,water:x=>x<0,nearest:()=>({landX:700,landZ:200})}
 const t=realmLand(chart)
 for(const x of [6,4.4,2.8])t.apply({x,y:0,z:0,r:1.85})
 assert.equal(t.water(6,0),false)
 assert.equal(t.height(6,0),3)
 const p={x:6,y:-1.85,z:0}
 assert.ok(walkable(t,p,6,0))
 assert.equal(p.y,-1.85)
 t.apply({x:1.2,y:0,z:0,r:1.85})
 assert.equal(t.water(6,0),true)
 assert.ok(walkable(t,p,6,0))
 assert.ok(p.swim)
 t.apply({x:2.1,y:0,z:0,fill:true,r:2})
 assert.equal(t.water(6,0),false)
})

test('shore cuts and backfill survive a reload with the same measured grade and stock',()=>{
 const {w,p}=party()
 setup(p)
 p.tool='shovel'
 for(let i=0;i<2;i++){
  act(w,p,'attack',{stroke:1})
  ticks(w,5)
 }
 assert.equal(w.earth.length,2)
 assert.equal(p.goods.stone,1)
 p.travel.pitch=-.62
 act(w,p,'attack',{stroke:0,fill:true})
 assert.equal(w.earth.length,3)
 assert.equal(p.goods.stone,1)
 const reloaded=new World(JSON.parse(JSON.stringify(w.save())))
 for(const {x,z} of w.earth)assert.equal(w.atlas.height(x,z),reloaded.atlas.height(x,z))
})

test('outpost crews skip stalled plans, protect offline occupants, obey priority and refund only once',()=>{
 const {w,p,friend,v}=party()
 setup(p)
 const plan=(kind,x)=>act(w,p,'plan',{kind,x,z:383,r:0})
 plan('wall',-21008);plan('deck',-21015)
 assert.equal(v.builds.length,2)
 const [wall,deck]=v.builds
 p.goods.wood=3
 ticks(w,25)
 assert.ok(deck.done)
 assert.equal(wall.count,0)
 act(w,p,'salvage',{id:deck.id})
 act(w,p,'salvage',{id:deck.id})
 assert.equal(p.goods.wood,3)
 plan('cottage',-21015)
 const house=v.builds.at(-1)
 act(w,p,'priority',{id:house.id})
 assert.equal(v.builds[0],house)
 ticks(w,15)
 assert.ok(house.count)
 act(w,p,'cancel',{id:house.id})
 assert.equal(p.goods.wood,3)
 assert.equal(v.builds.length,1)
 setup(friend,wall.x,wall.z)
 w.remove(friend)
 p.goods.stone=3
 ticks(w,30)
 assert.ok(wall.done)
 assert.ok(!structureCollision(wall,friend.travel,.15))
 assert.ok(distance(wall,friend.travel)>.5)
 const reloaded=new World(JSON.parse(JSON.stringify(w.save())))
 const other=reloaded.add('hill','Gareth')
 assert.ok(!structureCollision(wall,other.travel,.15))
 act(reloaded,other,'salvage',{id:wall.id})
 assert.equal(reloaded.w.province.builds.length,1)
 assert.ok(outpostError(v,w.atlas,wall))
})

test('trestles join a clifftop exactly, price every pile and reject distant or forged floor levels',()=>{
 const {w,p,v}=party()
 setup(p)
 const deck={kind:'deck',r:0,z:383,trestle:true}
 act(w,p,'plan',{...deck,x:-21010,rise:9,datum:23})
 const high=v.builds[0]
 assert.ok(high&&high.y<10)
 act(w,p,'plan',{...deck,x:-21013,tie:high.id,datum:42})
 const low=v.builds[1]
 assert.ok(low.tied)
 assert.equal(low.y,high.y)
 assert.ok(low.posts.every((depth,i)=>depth>high.posts[i]))
 assert.ok(low.cost.wood>plans.deck.cost.wood)
 act(w,p,'plan',{...deck,x:-21016,tie:high.id,datum:42})
 assert.ok(!v.builds[2].tied)
 assert.ok(v.builds[2].y<low.y-4)
 const rotated={...deck,kind:'arch',r:1,x:-21008}
 assert.ok(tieFloor(rotated,v.builds,high.id))
 assert.equal(footing(rotated,w.atlas,plans.arch).y,high.y)
 assert.ok(!tieFloor({...rotated,rise:1},v.builds,high.id))
 const deep={...w.atlas,height:()=>-10}
 const over={kind:'deck',x:-21033,z:383,r:0}
 assert.match(outpostError(v,deep,over),/trestles/)
 assert.equal(outpostError(v,deep,{...over,trestle:true}),'')
 assert.match(outpostError(v,deep,{...over,trestle:true,rise:16}),/18 m/)
})

test('centimetre settings apply to server cuts and reject invalid widths without changing presets',()=>{
 for(let width=70;width<=320;width+=5){
  assert.equal(brushAt(0,width).r,width/200)
  assert.equal(brushAt(3,width).level,true)
 }
 for(const invalid of [0,67,73,701,Infinity,'90',null])assert.equal(brushAt(0,invalid).r,.46)
 const {w,p}=party()
 setup(p)
 p.tool='shovel'
 act(w,p,'attack',{stroke:1,width:85})
 assert.equal(w.earth[0].r,.425)
 ticks(w,5)
 act(w,p,'attack',{stroke:0,width:9000})
 assert.equal(w.earth[1].r,.46)
 assert.ok(Math.abs(atlas.sounding(10000,0)-9.1)<.2)
})

test('all nineteen road parties spawn in their own clearing, apart from the towns and one another',()=>{
 const {w,p,v,friend}=party()
 for(const c of marches){
  setup(p,c.x,c.z+7)
  w.tick()
  const enemies=v.enemies.filter(e=>e.group===c.id&&!e.beast)
  assert.equal(enemies.length,c.members.length,c.name)
  assert.ok(v.encounters[c.id].discovered)
  assert.deepEqual(enemies.map(e=>e.kind),c.members)
  assert.ok(enemies.every(e=>e.y>0&&distance(c,e)<8))
 }
 assert.equal(marches.length,19)
 assert.equal(friend.hp,100)
 assert.equal(w.marches.active.size,2)
 w.remove(p)
 assert.equal(w.marches.active.size,1)
})

test('road combat uses the shared kit, pays one chest to two arrivals, persists on rejoin',()=>{
 const {w,p,v,friend}=party(),c=marches[0]
 setup(p,c.x,c.z+7)
 p.tool='sword'
 w.tick()
 const e=v.enemies[0]
 // He may well stop the first cut. This is about the cut that lands.
 e.disarmed=1e12
 setup(p,e.x,e.z+1.4,0,0)
 const hp=e.hp
 // Caught off balance: a guard who is ready may well stop the first cut.
 e.open=w.w.time+1
 act(w,p,'attack')
 ticks(w,4)
 assert.ok(e.hp<hp,'shore sword hits an actual guard')
 w.action(p,{type:'combat',move:'dodge',fwd:0,right:-1})
 assert.equal(p.stamina,100-costs.light-costs.dodge)
 for(const foe of v.enemies)w.marches.strike(foe,p.travel,foe.hp)
 const before=carried(p),own=p.gold
 setup(friend,c.x,c.z+1)
 setup(p,c.x+1,c.z)
 ticks(w,30)
 assert.ok(v.encounters[c.id].looted)
 assert.equal(friend.gold,0,'only the finder received the cache')
 assert.ok(own>=0)
 for(const [k,n] of Object.entries(c.reward))assert.equal(carried(p)[k],before[k]+n+(k==='gold'?6:0))
 const again=new World(JSON.parse(JSON.stringify(w.save())))
 const pilot=again.add('sea','Iris')
 ticks(again,15)
 assert.equal(pilot.gold,p.gold)
 assert.equal(again.w.province.enemies.length,0)
 assert.deepEqual(pilot.growth.choices,p.growth.choices)
 assert.ok(pilot.growth.total>=p.growth.total)
})


test('cached shoreline parity agrees with the exact polygon through corners and islands',()=>{
 // The polygon is the chart's. Beside it the laser has the last word.
 const atlas=charted()
 // Scan whole rings at selected latitudes, including shared endpoints and
 // cache boundaries. This reference bypasses both acceleration structures.
 for(const i of [0,7,46,201,399,650,712,917,1037]){
  const [u,v]=atlas.coast[i][0]
  for(const z of [v,Math.floor(v/48)*48,v+.03]){
   const intersections=[]
   for(const ring of atlas.coast){
    for(let j=1;j<ring.length;j++){
     const [x0,z0]=ring[j-1],[x1,z1]=ring[j]
     if((z0>z)!==(z1>z))intersections.push(x0+(x1-x0)*((z-z0)/(z1-z0)))
    }
   }
   intersections.sort((x,y)=>x-y)
   const band=Math.floor(u/1024)*1024
   const probes=[u,Math.floor(u/64)*64,u-.01,u+.01,band-.01,band,band+.01,band+1024]
   for(let x=-44544;x<44544;x+=192)probes.push(x)
   probes.sort((x,y)=>x-y)
   let k=0
   for(const x of probes){
    while(k<intersections.length&&intersections[k]<=x)k++
    // Hand-built places move the shore a little. Those have their own tests.
    if(sitesNear(x,z).some(s=>s.shape.length))continue
    assert.equal(atlas.water(x,z),!!((intersections.length-k)%2),'water at '+x+','+z)
   }
  }
 }
})


test('server keeps a raised blueprint level through changes of material and rejects stale grid anchors',()=>{
 const {w,p,v}=party()
 setup(p)
 const plan=(x,opts)=>act(w,p,'plan',{kind:'deck',r:0,z:383,x,...opts})
 plan(-21010,{trestle:true,rise:4})
 const first=v.builds[0]
 plan(-21013,{grid:true,tie:first.id,block:true,baseDepth:.1,datum:33})
 const solid=v.builds[1]
 assert(solid.block&&solid.baseDepth>.5&&solid.cost.stone)
 plan(-21016,{grid:true,tie:solid.id})
 assert.equal(v.builds[2].y,first.y)
 assert.equal(solid.y,first.y)
 plan(-21019,{grid:true,tie:123456})
 assert.equal(v.builds.length,3)
})
