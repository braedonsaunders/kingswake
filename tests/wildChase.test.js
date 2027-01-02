import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {herdById,roam} from '../shared/wildlife.js'
import {yearStartFor} from '../shared/season.js'
import {trailEnd} from '../src/wildSigns.js'
import {describeSign} from '../shared/wildSigns.js'
import {forage} from '../server/forage.js'

test('watch a wild pack break cover, scatter the hares and feed without rewarding the watcher',()=>{
 const world=new World(),p=world.add('w','Wren'),a=world.atlas,g=world.marches,w=world.w
 w.time=1220;w.yearStart=yearStartFor(1220,7,2)
 const h=herdById(a,'-38.-4.glade4'),q=roam(a,h,0,w.time)
 p.travel={x:q.x+46,z:q.z,y:a.height(q.x+46,q.z),yaw:0,pitch:0,steps:0}
 const herdId='-38.-4.wood4',id=herdId+'/1',s={type:'tracks',kind:'hare',index:1,herdId,x:q.x,z:q.z}
 const gold=p.gold,skill=(p.growth.xp.blade||0)
 let chase=false,flight=false,fed=false
 for(let i=0;i<158;i++){
  world.tick()
  const hunter=g.hunt.animals[h.id+'/0'],prey=g.hunt.animals[id]
  if(hunter?.stalk){chase=true;assert.ok(!hunter.target)}
  if(prey?.flee>w.time&&prey.hp>0){
   flight=true
   const seen=trailEnd(a,w,s,new Map([[herdId+'/0',{at:q}]]))
   assert.equal(seen,prey)
  }
  if(hunter?.feeding>w.time)fed=true
 }
 assert.ok(chase&&flight&&fed)
 assert.ok(w.province.taken[id]>w.time)
 const body=w.province.bodies.find(o=>o.actor===id)
 assert.ok(body)
 assert.ok(!w.province.loot.some(o=>o.id===body.id))
 assert.equal(p.gold,gold);assert.equal((p.growth.xp.blade||0),skill)
 const end=trailEnd(a,w,s,new Map())
 assert.equal(end.x,body.x)
 assert.match(describeSign(s,end,.6),/trail ends/)
})
test('a predator ignores a young animal, submerged or wounded quarry, a village animal and a quest animal',()=>{
 for(const change of [{young:true},{submerged:true},{hp:4},{placeAnimal:true},{jobSpawn:true},{testing:true},{den:'wolf'}]){
  const h={id:'h',kind:'lynx',seed:.17},e={x:0,y:1,z:0,id:'h/0',kind:'lynx',hp:32}
  const p={x:1,y:1,z:2,id:'p/0',kind:'hare',hp:13,...change}
  const game={w:{time:8},hunt:{animals:{[e.id]:e,[p.id]:p},herds:new Map()}}
  assert.equal(forage(game,e,h,[e,p],[],{visible:()=>true}),false)
 }
})
