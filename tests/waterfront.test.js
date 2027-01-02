import {setRank} from '../shared/growth.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {industryTown,run} from './industryTown.mjs'
import {footing,floorAt,at} from '../shared/foundation.js'
import {workCollision,works} from '../shared/works.js'
import {storesOf,roomFor} from '../shared/stores.js'
import {loadBarrow} from '../server/routes.js'
import {navyAction} from '../server/navy.js'
import {barrow} from '../shared/routes.js'

test('the roofed crossing has a level deck over water, solid rails and open ends in every orientation',()=>{
 for(let r=0;r<4;r++)for(const kind of ['coveredBridge','balcony']){
  const b={x:12,z:9,kind,r},plan=works[kind]
  Object.assign(b,footing(b,{height:()=>-3},plan))
  assert(!b.error)
  for(let i=-plan.d/2;i<=plan.d/2;i+=.25){
   const p=at(b,0,i)
   assert.equal(floorAt(b,p.x,p.z,b.y),.33)
   if(kind==='coveredBridge'||i<1)assert(!workCollision(b,p.x,b.y,p.z,.24))
  }
  const side=at(b,1.8,0)
  assert(workCollision(b,side.x,b.y,side.z,.24))
  assert.equal(floorAt(b,0,0,b.y),-Infinity)
 }
})

test('a cellar expands stores and sawyers and smokers use real materials and research',()=>{
 const world=new World(),p=world.add('stores','Hazel')
 const {h,d,yard,order}=industryTown(world,p),v=world.w.province
 const before=roomFor('fish',storesOf(v,h))
 yard('rootCellar')
 assert.equal(roomFor('fish',storesOf(v,h)),before+250)
 const saw=yard('sawpit'),shed=yard('smokeShed')
 run(world,2)
 order('assign',{id:d.folk[0].id,to:saw.id})
 order('assign',{id:d.folk[1].id,to:shed.id})
 d.stock.fish=80
 run(world,140)
 assert(d.stock.peg>=3)
 assert.equal(d.stock.whitefish,0)
 world.w.workshop.known.salt=true
 assert(run(world,240,()=>d.stock.whitefish>0))
 assert.equal(d.stock.fish,78)
})

test('a crane doubles the next load only within reach and slipway repairs respect timber reserves',()=>{
 const world=new World(),p=world.add('harbour','Joel')
 const {h,d,wharf:b,yard}=industryTown(world,p)
 const crane=yard('dockCrane'),slip=yard('slipway')
 const l=d.lines[b.id],c={h,d,near:()=>[crane]}
 l.at=0;l.to='';l.load=null
 const wood=d.stock.wood
 crane.x=b.x+24;crane.z=b.z
 assert(loadBarrow(world,c,b,l,'wood'))
 assert.equal(l.load.n,barrow*2)
 crane.x+=.1
 assert(loadBarrow(world,c,b,l,'wood'))
 assert.equal(l.load.n,barrow*3)
 assert.equal(d.stock.wood,wood-l.load.n)
 p.travel=null
 const s=p.ship
 Object.assign(s,{active:true,hp:20,anchor:true,speed:0,x:slip.x+30,z:slip.z,kits:0})
 const n=d.stock.wood
 d.keep={wood:n-1}
 navyAction(world,p,{op:'repair'})
 assert(!s.repair)
 d.keep.wood=n-2
 setRank(p,'shipwright',60);s.rig=10
 navyAction(world,p,{op:'repair'})
 assert.equal(s.repair,7);assert.equal(s.rig,100)
 assert.equal(d.stock.wood,n-2)
})
