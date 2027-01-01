import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {dealers} from '../shared/dealers.js'
import {planeParts,planeRecipes,planeGoldCost,builtPlaneCost} from '../shared/planeCraft.js'
import {tech,learned,prerequisites} from '../shared/workshop.js'
import {usesOf,sourcesOf} from '../shared/craftGuide.js'
import {works} from '../shared/works.js'

test('build-your-own floatplane chain: research through Smithing, bench parts, craftGuide, stage-by-stage boathouse and launch',()=>{
 assert.deepEqual(tech.flight.parents,['forge'])
 const cheapestBought=Math.min(...dealers.filter(d=>d.kind==='hangar').flatMap(d=>d.bays.flatMap(b=>b.of.map(o=>o.cost))))
 const directGold=planeGoldCost()
 assert(directGold+(works.airSlip.cost.gold||0)<cheapestBought,'building costs less gold than buying ('+(directGold+(works.airSlip.cost.gold||0))+' < '+cheapestBought+')')
 assert(directGold<cheapestBought*.5,'per-plane gold is well below buying')
 // craftGuide finds every step from raw/refined materials to parts to boathouse stages to plane.
 for(const k of Object.keys(planeParts)){
  const src=sourcesOf(k),use=usesOf(k)
  assert(src.length>=1,'sourcesOf('+k+')')
  assert(src.some(r=>r.need==='flight'),k+' requires Aviation')
  assert(use.length>=1,'usesOf('+k+')')
  assert(use.some(r=>r.at===works.airSlip.name),k+' used at Plane boathouse')
 }
 assert(sourcesOf('plane').some(r=>r.at===works.airSlip.name),'sourcesOf(plane) finds boathouse')
 assert(usesOf('maple').some(r=>r.id==='airframe'),'maple leads to airframe')
 assert(usesOf('gum').some(r=>r.id==='floats'),'gum leads to floats')
 assert(usesOf('cloth').some(r=>r.id==='wings'),'cloth leads to wings')
 assert(usesOf('oil').some(r=>r.id==='engine'),'oil leads to engine')

 // End-to-end server build: workshop research -> 4 components -> shore boathouse -> 4 stages -> save/reload -> launch.
 const world=new World(null,()=>{}),p=world.add('b1','Ada'),land=world.w.province
 // Find a clean shore town spot near a known dry shore next to deep water.
 const h={id:101,name:'Birch Landing',x:-14120,z:1100,owner:p.id,grade:1}
 // Pick a real dry shore coordinate with open deep water nearby.
 let sx=0,sz=0,found=false
 for(let x=-14500;x<-13500&&!found;x+=20)for(let z=600;z<1600&&!found;z+=20){
  const y=world.atlas.height(x,z)
  if(y>.35&&y<1.2&&world.atlas.height(x,z+24)<-1.2&&world.atlas.height(x+6,z+24)<-.8&&world.atlas.height(x-6,z+24)<-.8){sx=x;sz=z;found=true}
 }
 assert(found,'found clean shore site for boathouse')
 h.x=sx;h.z=sz
 ;(land.holds??=[]).push(h)
 ;(land.hearths??={})[h.id]={stock:{wood:0,stone:0,ore:0,food:20,gold:0},folk:[],lines:{},board:{},next:9e9,wear:{}}
 const hall={id:102,kind:'cottage',x:sx-10,z:sz-6,y:world.atlas.height(sx-10,sz-6),r:0,owner:p.id,done:true,paid:{wood:6,stone:4},total:10,count:10,
  furniture:[{id:201,kind:'table',x:sx-10.5,z:sz-6,r:0,rev:0},{id:202,kind:'bench',x:sx-9.2,z:sz-6,r:0,rev:0}]}
 const slip={id:103,kind:'airSlip',x:sx,z:sz,y:world.atlas.height(sx,sz),r:0,owner:p.id,done:true,paid:{...works.airSlip.cost},total:61,count:61}
 land.builds.push(hall,slip)

 // Give materials and verify Aviation cannot be studied before Smithing (forge).
 Object.assign(p.goods,{wood:60,maple:10,peg:40,bar:30,gum:10,cloth:20,ore:15,oil:10})
 p.gold=100
 p.travel={x:hall.x,z:hall.z,y:hall.y,yaw:0,pitch:0,steps:0}
 assert.deepEqual(prerequisites(world.w.workshop,'flight'),['forge'])
 world.action(p,{type:'workshop',op:'study',base:hall.id,kind:'flight'})
 assert(!learned(world.w.workshop,'flight'),'blocked until Smithing learned')
 world.w.workshop.known.fire=world.w.workshop.known.join=world.w.workshop.known.forge=true
 world.action(p,{type:'workshop',op:'study',base:hall.id,kind:'flight'})
 assert(learned(world.w.workshop,'flight'),'Aviation studied through Smithing')

 // Craft all four components on Crafting table and Weapons bench.
 for(const [id,fid] of [['airframe',201],['floats',201],['wings',201],['engine',202]]){
  world.action(p,{type:'workshop',op:'craft',base:hall.id,id:fid,kind:id})
  assert.equal(p.goods[id],1,'crafted '+id)
 }
 assert.equal(p.gold,100-planeRecipes.engine[3].gold)

 // Assemble stages 1 and 2 at the Plane boathouse, verify joinRev advances and salvage is blocked mid-build.
 p.travel={x:slip.x,z:slip.z+3,y:slip.y,yaw:0,pitch:0,steps:0}
 world.action(p,{type:'hold',hold:h.id,b:slip.id,op:'plane-build'})
 assert.equal(slip.planeStage,1);assert.equal(slip.joinRev,1);assert.equal(p.goods.airframe,0)
 world.action(p,{type:'hold',hold:h.id,b:slip.id,op:'plane-build'})
 assert.equal(slip.planeStage,2);assert.equal(slip.joinRev,2);assert.equal(p.goods.floats,0)
 world.action(p,{type:'expedition',op:'salvage',id:slip.id})
 assert(land.builds.some(b=>b.id===slip.id),'cannot dismantle boathouse with unfinished plane')

 // Save and reload mid-build: planeStage and remaining parts survive cleanly.
 const saved=JSON.parse(JSON.stringify(world.save()))
 const world2=new World(saved,()=>{})
 const p2=world2.add('b1','Ada'),slip2=world2.w.province.builds.find(b=>b.id===slip.id)
 assert.equal(slip2.planeStage,2)
 p2.travel={x:slip2.x,z:slip2.z+3,y:slip2.y,yaw:0,pitch:0,steps:0}
 world2.action(p2,{type:'hold',hold:h.id,b:slip2.id,op:'plane-build'})
 assert.equal(slip2.planeStage,3);assert.equal(p2.goods.wings,0)
 world2.action(p2,{type:'hold',hold:h.id,b:slip2.id,op:'plane-build'})
 assert.equal(slip2.planeStage,4);assert.equal(p2.goods.engine,0)
 assert.equal(p2.gold,100-directGold,'exact direct gold spent')

 // Launch into open water!
 world2.action(p2,{type:'hold',hold:h.id,b:slip2.id,op:'plane-launch',paint:'teal',name:'Birch Goose'})
 assert.equal(slip2.planeStage,0,'slipway cleared after launch')
 const craft=Object.values(world2.w.province.vehicles).find(v=>v.kind==='plane'&&v.name==='Birch Goose')
 assert(craft,'launched plane exists')
 assert.equal(craft.owner,p2.id)
 assert.equal(craft.look?.paint,'teal')
 assert.equal(craft.cost,builtPlaneCost)
 assert(world2.atlas.height(craft.x,craft.z)<-.5,'launched onto open water')
})
