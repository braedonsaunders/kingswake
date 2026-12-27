import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {World} from '../server/world.js'
import {townAt,pierLanding,walkable} from '../shared/lakeside.js'
import {bayFinds,portFinds,diveBed,diveFind} from '../shared/dives.js'
import {diveSites} from '../src/dives.js'

const first=bayFinds[0]
function swim(t,{x,z}){
 const y=t.height(x,z)+.1
 return {x,y,z,depth:-.59-y,swim:true}
}
function claim(game,p,id=first.id){
 game.action(p,{type:'dive',id})
}

test('both shores have reachable submerged finds outside town structures',()=>{
 const game=new World(),p=game.add('one','Gannet')
 let gold=0
 for(const site of [...bayFinds,...portFinds]){
  const abroad=portFinds.includes(site),t=abroad?game.atlas:game.t
  const q=swim(t,site)
  assert.ok(q.depth>.44&&q.depth<=10,site.id)
  assert.ok(diveBed(t,site)<-2,site.id)
  if(abroad){
   const town=townAt(t,q.x,q.z)
   assert.equal(town.port.id,site.id)
   assert.equal(town.reserved(q.x,q.z),false)
   p.travel=q
  }else Object.assign(p,q)
  assert.deepEqual(diveFind(game.w,p,t),{id:site.id,label:site.label})
  claim(game,p,site.id)
  gold+=site.gold
  assert.equal(game.w.stock.gold,gold)
  assert.equal(diveFind(game.w,p,t),null)
 }
})

test('an authoritative dive pose beats a forged claim and only one crew member can recover a find',()=>{
 const game=new World(),a=game.add('one','Gannet'),b=game.add('two','Kestrel')
 const chest=swim(game.t,first)
 game.action(a,{type:'dive',id:first.id,...chest})
 for(const invalid of [{boat:true},{hp:0},{ship:{active:true}},{atYard:true},{swim:false},
   {travel:chest},{depth:0,y:-.59},{depth:.41,y:-1},{x:first.x+3},{x:NaN},{depth:10.5,y:-11.09}]){
  assert.equal(diveFind(game.w,{...a,...chest,...invalid},game.t),null)
 }
 for(const p of [a,b]){
  Object.assign(p,{x:chest.x,y:-.59,z:chest.z})
  game.action(p,{type:'pose',...chest,yaw:0,pitch:0,tool:'hands'})
  assert.equal(diveFind(game.w,p,game.t)?.id,first.id)
 }
 for(const id of [undefined,null,{},'__proto__',portFinds[0].id,bayFinds[1].id])game.action(a,{type:'dive',id})
 assert.equal(game.w.stock.gold,0)
 claim(game,b)
 claim(game,a)
 claim(game,b)
 assert.equal(game.w.stock.gold,first.gold)
 assert.equal(game.w.salvage[first.id],b.name)
 const saved=new World(JSON.parse(JSON.stringify(game.save())))
 claim(saved,saved.add('one','Gannet'))
 assert.equal(saved.w.stock.gold,first.gold)
 assert.equal(saved.w.salvage[first.id],b.name)
})

test('a buried site cannot be claimed or rendered, and locating it never edits the bed',()=>{
 const game=new World(),p=game.add('one','Gannet'),t=game.t,scene=new Scene()
 Object.assign(p,swim(t,first))
 const update=diveSites(scene,t,false)
 update(game,{position:p})
 const art=scene.getObjectByName(first.label)
 assert.ok(art.visible)
 assert.equal(diveFind(game.w,p,t)?.id,first.id)
 assert.equal(game.edits.length,0)
 t.edit({x:p.x,z:p.z,y:p.y,r:1.3,fill:true})
 const bed=t.height(p.x,p.z)
 update(game,{position:p})
 assert.equal(art.visible,false)
 claim(game,p)
 assert.equal(game.w.stock.gold,0)
 assert.equal(t.height(p.x,p.z),bed)
})

test('the West Reach pilot’s chest is a short swim north of the starting pier',()=>{
 const game=new World(),p=game.add('one','Gannet')
 const site=portFinds.find(s=>s.id==='west')
 game.action(p,{type:'expedition',op:'land',port:'west'})
 const {x,z}=p.travel
 function move(z,depth){
  game.action(p,{type:'expedition',op:'move',x,z,yaw:0,pitch:-.7,depth})
  game.tick()
 }
 for(let i=1;i<=32;i++)move(z-i*.4,0)
 assert.equal(p.travel.swim,true)
 claim(game,p,site.id)
 assert.equal(game.w.stock.gold,0)
 for(let i=1;i<=14;i++)move(z-12.8,.25*i)
 assert.equal(diveFind(game.w,p,game.atlas)?.id,site.id)
 claim(game,p,site.id)
 assert.equal(game.w.stock.gold,site.gold)
})

test('offshore art stays dormant at sea and revisiting reuses the same meshes',()=>{
 const game=new World(),scene=new Scene(),update=diveSites(scene,game.atlas,true)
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
  const q={...t.world(0,t.tip+5),y:-.59,swim:true,depth:0,yaw:t.yaw}
  for(let i=0;i<=31;i++){
   const pos=t.world(0,t.tip+5-i*.2)
   assert.ok(walkable(chart,q,pos.x,pos.z,game.w.province),t.port.name)
  }
  assert.ok(!q.swim&&q.y>1)
  for(const side of [-1,1]){
   const w={...t.world(4.35*side,t.tip-2.5),y:-.59,swim:true,depth:0,yaw:t.yaw-side*Math.PI/2}
   const top=pierLanding(t,w)
   assert.ok(top&&!t.blocked(top.x,top.z)&&top.y===1.29,t.port.name)
   assert.equal(pierLanding(t,{...w,depth:.6}),null)
   assert.equal(pierLanding(t,{...w,...t.world(4.35*side,t.tip-1.5)}),null)
   assert.equal(pierLanding(t,{...w,yaw:w.yaw+Math.PI}),null)
   assert.equal(pierLanding(t,{...w,...t.world(6*side,t.tip-2.5)}),null)
  }
 }
})
