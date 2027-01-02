import test from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {fillTarget} from '../shared/rules.js'
import {realmLand,square} from '../shared/lakeside.js'
import {bankTile,landingBanks} from '../src/bank.js'
import {World} from './sailors.js'

test('stacked banks raise a meadow by the same step each time, and the ground is drawn where it is',()=>{
 const plain={height:()=>2,water:()=>false},t=realmLand(plain),x=8,z=8,edits=[]
 for(let i=0;i<14;i++){
  const y=t.height(x,z),e={x,y:y-.72,z,r:1.16,fill:true}
  t.apply(e);edits.push(e)
  assert.ok(Math.abs(t.height(x,z)-y-.44)<.02)
 }
 assert.ok(t.height(x,z)>7)
 assert.equal(realmLand(plain,edits).height(x,z),t.height(x,z))
 const mat=new MeshBasicMaterial({side:DoubleSide}),tile=bankTile(t,mat,0,0,t.map.get(square(x,z)))
 tile.updateMatrixWorld()
 const hit=new Raycaster(new Vector3(x,19,z),new Vector3(0,-1,0)).intersectObject(tile)[0]
 assert.ok(Math.abs(hit.point.y-t.height(x,z))<.11)
 tile.geometry.dispose();mat.dispose()
})

test('banks cost nothing, and other players cannot be entombed',()=>{
 const g=new World(),p=g.add('a','Elm'),q=g.add('b','Rowan'),t=g.atlas
 p.travel={x:-21000,z:383,y:t.height(-21000,383),yaw:0,pitch:-.48,steps:0};p.tool='shovel'
 const {x,z}=fillTarget(t,p.travel),ground=t.height(x,z)
 const raise=()=>{g.w.time++;g.action(p,{type:'expedition',op:'attack',fill:true})}
 p.goods.stone=0
 q.travel={...p.travel,x,y:ground,z}
 raise()
 assert.equal(g.earth.length,0)
 g.remove(q)
 raise()
 assert.equal(p.goods.stone,0)
 assert.equal(g.earth.length,1)
 assert.equal(g.earth[0].fill,true)
 assert.ok(t.height(x,z)>ground+.32)
 const other=new World(structuredClone(g.save()))
 assert.equal(other.atlas.height(x,z),t.height(x,z))
 assert.equal(Object.values(other.people)[0].goods.stone,0)
 assert.equal(p.growth.xp.gathering||0,0)
})

test('a landing at a root corner fetches every sibling covering the four banks before the skyline',()=>{
 const map=new Map(),x=-8192,z=0
 for(const a of [x-16,x,x+48])for(const b of [-16,0])map.set(square(a,b),[])
 const requested=new Set()
 const wanted=landingBanks(map,x+.1,z+.2,8192,(x,z,s)=>{
  const k=[x,z,s].join()
  assert.ok(!requested.has(k),k)
  requested.add(k)
 })
 assert.equal(wanted.size,4)
 for(const a of [x-16,x])for(const b of [-16,0]){
  assert.ok(wanted.has(square(a,b)))
  for(let s=8192;s>=16;s/=2){
   const u=Math.floor(a/s)*s,v=Math.floor(b/s)*s
   assert.ok(requested.has([u,v,s].join()))
   if(s>16)for(const i of [0,s/2])for(const j of [0,s/2])assert.ok(requested.has([u+i,v+j,s/2].join()))
  }
 }
 assert.equal(landingBanks(map,100,100,8192,()=>assert.fail('unrelated dig')).size,0)
})
