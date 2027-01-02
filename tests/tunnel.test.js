import test from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,PerspectiveCamera,Raycaster,Vector3} from 'three/webgpu'
import {bankGround,bankTile,bankOrigin} from '../src/bank.js'
import {mineEye,overCut,mineView} from '../src/earthworks.js'
import {Director} from '../src/audioDirector.js'
import {loadAtlas} from '../server/atlas.js'
import {realmLand,stride} from '../shared/lakeside.js'

// A crooked, narrow cut with a low roof at the sides, such as a spade makes,
// through a ridge that stands in the lake.
test('nobody gets wedged under the roof of a home-made tunnel',()=>{
 let tried=0
 const ridge={...loadAtlas(),height:(x,z)=>Math.abs(z)<8?4:-2,water:(x,z)=>Math.abs(z)>=8,still:null}
 for(let shape=0;shape<8;shape++){
  const t=realmLand(ridge)
  for(let z=9;z>-9;z-=.45)t.apply({x:.6+Math.sin(z*.7+shape)*.5,y:.1+.25*Math.sin(z*1.9+shape*2),z,r:1.15+.05*shape+.35*Math.sin(z*1.3+shape)})
  let seed=5+shape;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
  for(let k=0;k<60;k++){
   const x=.6+(rnd()-.5)*2,z=(rnd()-.5)*12;if(!t.water(x,z)||t.solid(x,-.4,z))continue
   const q={x,y:Math.max(-.59,t.floor(x,.35,z)),z,yaw:0,depth:0},go=(yaw,n)=>{for(let i=0;i<n;i++)stride(t,q,2.5*Math.sin(yaw),-2.5*Math.cos(yaw),1/60)}
   const room=()=>{let far=0;for(let d=0;d<8;d++){const at={x:q.x,z:q.z};go(d*Math.PI/4,20);far=Math.max(far,Math.hypot(q.x-at.x,q.z-at.z))}return far}
   if(room()<.12)continue // nobody could have come in here
   tried++
   for(let i=0;i<30;i++)go(rnd()*7,14)
   assert.ok(room()>.12,`stuck at ${q.x.toFixed(2)}, ${q.y.toFixed(2)}, ${q.z.toFixed(2)}`)
  }
 }
 assert.ok(tried>100,'only '+tried)
})

test('all four corners of the near plane stay clear of rock through a change of stance',()=>{
 const land=realmLand({height:()=>4,water:()=>false})
 land.apply({x:0,y:1,z:0,r:1.25,lo:0,hi:1.8})
 for(const state of [{},{posture:1},{posture:2},{lift:.8},{rung:{}},{aim:true}]){
  const q={x:1.21,y:0,z:0,...state}
  for(const pitch of [-1.45,0,.8,1.45]){
   const camera=new PerspectiveCamera(q.aim?29:96,2.33,.18,18000)
   camera.position.set(q.x,(q.posture===2?.41:q.posture?1.09:1.67)+(q.lift||0),0)
   camera.rotation.set(pitch,-Math.PI/2,0,'YXZ')
   assert.ok(mineEye(land,camera,q))
   const h=Math.tan(camera.fov*Math.PI/360)*camera.near
   for(const u of [-1,1])for(const v of [-1,1]){
    const p=camera.position.clone().set(u*h*camera.aspect,v*h,-camera.near).applyQuaternion(camera.quaternion).add(camera.position)
    assert.ok(land.density(p.x,p.y,p.z)>.05)
   }
  }
 }
})

test('a new shaft restores the outside only where it can be seen',()=>{
 const land=realmLand({height:()=>5,water:()=>false})
 const hidden=mineView(land),camera=new PerspectiveCamera(75,1.7,.06,18000)
 for(let z=-10;z<=0;z++)land.apply({x:0,y:1,z,r:1.3,lo:0,hi:2})
 camera.position.set(0,1.6,0)
 camera.rotation.x=1.5
 assert.equal(hidden(camera),true)
 land.apply({x:0,y:3,z:0,r:1.3,lo:1,hi:6})
 assert.equal(hidden(camera),false)
 camera.rotation.x=-1.5
 assert.equal(hidden(camera),true)
 camera.position.z=-10;camera.rotation.set(.4,Math.PI,0,'YXZ')
 assert.equal(hidden(camera),true)
})

test('the two copies of a rim have identical GPU coordinates even at different digging depths',()=>{
 const x=-20992,z=384,origin=bankOrigin(x,z),mat=new MeshBasicMaterial()
 const land=realmLand({height:()=>6,water:()=>false})
 const cut={x,y:.45,z:z+8,r:1.45},lower={x:x+10,y:-5,z:z+8,r:1}
 land.apply(cut);land.apply(lower)
 const rim=(u,edits)=>{
  const tile=bankTile(land,mat,u,z,edits,origin),a=tile.geometry.attributes.position
  const entries=[]
  for(let i=0;i<a.count;i++){
   const px=a.getX(i)*tile.scale.x+tile.position.x
   if(px>=x-1/3&&px<x)entries.push([a.getX(i),a.getY(i),a.getZ(i)])
  }
  tile.geometry.dispose()
  return {entries,at:tile.position.toArray(),scale:tile.scale.toArray()}
 }
 const left=rim(x-16,[cut]),right=rim(x,[cut,lower])
 assert.ok(left.entries.length>48)
 assert.deepEqual(left,right)
 mat.dispose()
})

test('a deep shaft keeps its walls at every band and the bottom follows the last stroke',()=>{
 const x=8,z=8,mat=new MeshBasicMaterial({side:DoubleSide})
 const t=realmLand({height:()=>3,water:()=>false}),edits=[],bank=bankGround(t,mat,0,0)
 const add=e=>{edits.push(e);t.apply(e)}
 for(let y=0;y>=-300;y-=2)add({x,y:y+1,z,r:1.25,lo:y,hi:y?y+2.3:4})
 assert.equal(t.floor(x,0,z),-300)
 for(let y=0;y>=-300;y-=8){
  const group=bank.update(edits,Math.floor(y/8),true)
  group.updateMatrixWorld()
  assert.ok(group.children.length<=13)
  for(const dy of [-.01,.01]){
   const hit=new Raycaster(new Vector3(x,y+dy,z),new Vector3(1,0,0)).intersectObject(group)[0]
   assert.ok(hit&&Math.abs(hit.distance-1.25)<.08,'wall at '+(y+dy))
  }
 }
 add({x,y:-299,z,r:.8,lo:-300,hi:-299,fill:true})
 const group=bank.update(edits,-38,true)
 group.updateMatrixWorld()
 const floor=new Raycaster(new Vector3(x,-298,z),new Vector3(0,-1,0)).intersectObject(group)[0]
 assert.ok(Math.abs(floor.point.y-t.floor(x,-298,z))<.08)
 bank.dispose();mat.dispose()
})

test('the birds stay above the shaft and a bigger room returns a longer echo',()=>{
 const director=new Director({emit(){}}),walker={x:0,y:-100,z:0}
 const g={walker,p:{},w:{province:{}},day:1,weather:{storm:1,rain:1}}
 const chart=realmLand({height:()=>4})
 chart.apply({x:0,y:-98,z:0,r:1.42,box:1,lo:-100,hi:6})
 const shaft=director.look(g,{chart})
 assert.deepEqual(Object.keys(shaft.plan).sort(),['drip','hollow'])
 assert.equal(director.ground(),'stone')
 chart.apply({x:0,z:0,y:-99,r:5})
 assert.ok(director.look(g,{chart}).cave>shaft.cave)
})

test('the end of a loaded stretch of stairs does not uncover the underside of the map',()=>{
 const chart=realmLand({height:()=>5}),camera=new PerspectiveCamera(68,1.78,.04,18000)
 const hidden=mineView(chart)
 for(let j=0;j<55;j++){
  const z=j*1.41,y=-13.13+j*.36
  chart.apply({x:0,z,y:y+1,r:1.45,lo:y,hi:y+2.65})
 }
 camera.position.set(0,-11.46,0)
 camera.rotation.set(.12,Math.PI,0,'YXZ')
 assert.ok(hidden(camera))
 camera.position.set(0,3.8,60)
 assert.equal(hidden(camera),false)
})

test('the lake can be heard through the roof and a climbing miner catches their breath',()=>{
 const sounds=[],director=new Director({emit:key=>sounds.push(key)})
 const walker={x:0,y:-12,z:0},chart=realmLand({height:()=>-4,water:()=>true})
 chart.apply({x:0,z:0,y:-11,r:1.5,lo:-12,hi:-9})
 const g={walker,pace:.8,p:{},w:{province:{}}}
 director.at['miner-breath']=0
 const room=director.look(g,{chart})
 assert.ok(room.plan.wash>0&&room.spots.wash.y>walker.y)
 assert.ok(sounds.some(s=>s.startsWith('winded-')))
 walker.rung={e:'track'}
 assert.ok(director.look(g,{chart}).plan['ride-board'])
})

test('a belt lamp lights a new mouth before the digger steps inside',()=>{
 const t=realmLand({height:(x,z)=>z<0?6:1,water:()=>false}),q={x:0,z:2,y:1,yaw:0,pitch:0}
 t.apply({x:0,y:2,z:-.4,r:1.25,lo:1,hi:3.4})
 assert.equal(t.height(0,-.4),6)
 assert.ok(overCut(t,q))
 assert.ok(!overCut(t,{...q,yaw:Math.PI}))
})

test('a belt lamp reaches across the rim even if the shaft bottom is out of reach',()=>{
 const land=realmLand({...loadAtlas(),height:()=>5,water:()=>false,still:null})
 const q={x:2,z:17,y:5,yaw:0,pitch:-1}
 assert.equal(overCut(land,q),false)
 land.apply({x:2,z:14,y:-5,r:1.2,lo:-10,hi:0})
 assert.equal(overCut(land,q),false)
 land.apply({x:2,z:14,y:3,r:1.2,lo:-1,hi:6})
 assert.equal(overCut(land,q),true)
 assert.equal(overCut(land,{...q,yaw:Math.PI}),false)
 assert.equal(overCut(land,{...q,pitch:.1}),false)
})
