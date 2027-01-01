import test from 'node:test'
import assert from 'node:assert/strict'
import {suits} from '../shared/armourRack.js'
import {Scene} from 'three'
import {World} from '../server/world.js'
import {townAt,pierLanding,walkable} from '../shared/lakeside.js'
import {district} from '../shared/streets.js'
import {portFinds,diveBed,diveFind} from '../shared/dives.js'
import {diveSites} from '../src/dives.js'

const first=portFinds[0]
function swim(t,{x,z}){
 const y=t.height(x,z)+.1
 return {x,y,z,depth:-.59-y,swim:true}
}
function claim(game,p,id=first.id){
 game.action(p,{type:'dive',id})
}

test('every find lies within reach of a diver and outside town structures',()=>{
 const game=new World(),p=game.add('one','Gannet'),t=game.atlas
 p.gear.stormHead=3
 let gold=0
 for(const site of portFinds){
  const q=swim(t,site),town=townAt(t,q.x,q.z)
  assert.ok(q.depth>.44&&q.depth<=10,site.id)
  assert.ok(diveBed(t,site)<-2,site.id)
  assert.equal(town.port.id,site.id)
  assert.equal(town.reserved(q.x,q.z),false)
  p.travel=q
  assert.deepEqual(diveFind(game.w,p,t),{id:site.id,label:site.label})
  claim(game,p,site.id)
  gold+=site.gold
  assert.equal(p.gold,gold)
  assert.equal(diveFind(game.w,p,t),null)
 }
 for(const k of suits.storm)assert.equal(p.gear[k],k==='stormHead'?3:1)
})

test('an authoritative dive pose beats a forged claim and only one crew member can recover a find',()=>{
 const game=new World(),a=game.add('one','Gannet'),b=game.add('two','Kestrel')
 const chest=swim(game.atlas,first)
 game.action(a,{type:'dive',id:first.id,...chest})
 assert.equal(diveFind(game.w,{...a,hp:0,travel:chest},game.atlas),null)
 assert.equal(diveFind(game.w,{...a,travel:null},game.atlas),null)
 for(const invalid of [{swim:false},{depth:0,y:-.59},{depth:.41,y:-1},{x:first.x+3},{x:NaN},{depth:10.5,y:-11.09}])
  assert.equal(diveFind(game.w,{...a,travel:{...chest,...invalid}},game.atlas),null)
 for(const p of [a,b]){
  p.travel={...chest}
  assert.equal(diveFind(game.w,p,game.atlas)?.id,first.id)
 }
 for(const id of [undefined,null,{},'__proto__',portFinds[1].id])game.action(a,{type:'dive',id})
 assert.equal(a.gold+b.gold,0)
 claim(game,b)
 claim(game,a)
 claim(game,b)
 assert.equal(b.gold,first.gold)
 assert.equal(game.w.salvage[first.id],b.name)
 const saved=new World(JSON.parse(JSON.stringify(game.save())))
 claim(saved,saved.add('one','Gannet'))
 assert.equal(saved.people.two.gold,first.gold)
 assert.equal(saved.w.salvage[first.id],b.name)
})

test('a buried site cannot be claimed or rendered, and locating it never edits the bed',()=>{
 const game=new World(),p=game.add('one','Gannet'),t=game.atlas,scene=new Scene(),q=p.travel=swim(t,first)
 const update=diveSites(scene,t)
 update(game,{position:q})
 const art=scene.getObjectByName(first.label)
 assert.ok(art.visible)
 assert.equal(diveFind(game.w,p,t)?.id,first.id)
 assert.equal(game.earth.length,0)
 t.apply({x:q.x,z:q.z,y:q.y,r:1.3,fill:true})
 const bed=t.height(q.x,q.z)
 update(game,{position:q})
 assert.equal(art.visible,false)
 claim(game,p)
 assert.equal(p.gold,0)
 assert.equal(t.height(q.x,q.z),bed)
})

test('the Still Water pilot’s chest is a short swim from the starting pier',()=>{
 const game=new World(),p=game.add('one','Gannet')
 const site=portFinds.find(s=>s.id==='west')
 const town=district(game.atlas,game.atlas.ports[0]),from=town.local(p.travel.x,p.travel.z),to=town.local(site.x,site.z)
 // Off the side of the pier one starts on, a few steps back along the planks.
 assert.ok(Math.abs(to.x)<22&&to.z>10&&to.z<town.tip+4,JSON.stringify(to))
 // Back along the pier, past the skiff, and in over the side.
 function move(u,v,depth){
  const at=town.world(u,v);game.action(p,{type:'expedition',op:'move',x:at.x,z:at.z,yaw:0,pitch:-.7,depth})
  game.tick()
 }
 for(let i=1;i<=30;i++)move(from.x,from.z+(to.z-from.z)*i/30,0)
 for(let i=1;i<=32;i++)move(from.x+(to.x-from.x)*i/32,to.z,0)
 assert.equal(p.travel.swim,true)
 claim(game,p,site.id)
 assert.equal(p.gold,0)
 for(let i=1;i<=14;i++)move(to.x,to.z,.25*i)
 assert.equal(diveFind(game.w,p,game.atlas)?.id,site.id)
 claim(game,p,site.id)
 assert.equal(p.gold,site.gold)
})

test('offshore art stays dormant at sea and revisiting reuses the same meshes',()=>{
 const game=new World(),scene=new Scene(),update=diveSites(scene,game.atlas)
 const far={position:{x:0,z:0}},near={position:portFinds[0]}
 update(game,far)
 assert.equal(scene.children.length,0)
 update(game,near)
 assert.equal(scene.children.length,1)
 const site=scene.children[0]
 update(game,far)
 assert.equal(site.visible,false)
 update(game,near)
 assert.equal(scene.children.length,1)
 assert.equal(scene.children[0],site)
 assert.equal(site.visible,true)
})

test('all 18 piers have open grips, unusable underwater or from beyond reach, and a walkable slip',()=>{
 const game=new World(),chart=game.atlas
 for(const port of chart.ports){
  const t=townAt(chart,port.landX,port.landZ)
  assert.equal(t.port.id,port.id)
  // The steps are at the side, out of the way of whatever lies across the head.
  const s=t.decks.find(p=>p.type==='slip'),out=-s.cross,q={...t.world(s.x+out*2.4,s.z),y:-.59,swim:true,depth:0,yaw:t.yaw}
  assert.ok(s.front<t.tip-6,t.port.name)
  for(let i=0;i<=26;i++){
   const pos=t.world(s.x+out*(2.4-i*.2),s.z)
   assert.ok(walkable(chart,q,pos.x,pos.z,game.w.province),t.port.name+' '+i)
  }
  assert.ok(!q.swim&&q.y>1)
  const h={...t.world(0,t.tip+.6),y:-.59,swim:true,depth:0,yaw:t.yaw},on=pierLanding(t,h)
  assert.ok(on&&on.y===1.29&&!t.blocked(on.x,on.z),t.port.name+' has nothing to hold on to at the head')
  assert.equal(pierLanding(t,{...h,yaw:h.yaw+Math.PI}),null)
  assert.equal(pierLanding(t,{...h,...t.world(0,t.tip+1.4)}),null)
  for(const side of [-1,1]){
   const w={...t.world(4.35*side,t.tip-2.5),y:-.59,swim:true,depth:0,yaw:t.yaw-side*Math.PI/2}
   const top=pierLanding(t,w)
   assert.ok(top&&!t.blocked(top.x,top.z)&&top.y===1.29,t.port.name)
   assert.equal(pierLanding(t,{...w,depth:.6}),null)
   // Beside a mooring post there is a place for two hands a little further along.
   assert.ok(pierLanding(t,{...w,...t.world(4.35*side,t.tip-1.5)}),t.port.name+' leaves a swimmer at the post')
   assert.equal(pierLanding(t,{...w,yaw:w.yaw+Math.PI}),null)
   assert.equal(pierLanding(t,{...w,...t.world(6*side,t.tip-2.5)}),null)
  }
 }
})

test('a hand on the pier counts where the swimmer is, and a miss puts nobody back',()=>{
 const said=[],w=new World(undefined,m=>said.push(m)),p=w.add('sam','Sam'),port=w.atlas.ports[0],t=townAt(w.atlas,port.landX,port.landZ)
 const wall={...t.world(0,t.tip+.6),y:-.59,swim:true,depth:0,yaw:t.yaw,pitch:0,steps:0}
 const heard=()=>said.splice(0).filter(m=>m.type==='expedition'&&m.only===p.id)
 // The server last heard of them half a metre further out, looking the other way.
 p.travel={...wall,...t.world(0,t.tip+1.4),yaw:t.yaw+2.4};heard()
 w.action(p,{type:'expedition',op:'haul',x:wall.x,z:wall.z,yaw:wall.yaw});let m=heard()[0]
 assert.equal(m.haul,true);assert.equal(p.travel.swim,false);assert.ok(p.travel.y>1)
 // Too far off to be a stroke, or nothing to hold on to: they stay in the water where they are.
 p.travel={...wall,...t.world(0,t.tip+9)};const was={...p.travel};heard()
 w.action(p,{type:'expedition',op:'haul',x:wall.x,z:wall.z,yaw:wall.yaw});m=heard()[0]
 assert.equal(m.refused,true);assert.equal(m.travel,undefined);assert.deepEqual(p.travel,was)
})
