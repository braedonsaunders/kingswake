import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {nearbyGrove} from '../shared/grove.js'

const X=-18321,Z=2187
function shore(wood=400,stone=400){
 const world=new World(),{w}=world,p=world.add('ada','Ada');p.shipless=false;w.time=700;p.ship.active=false
 p.travel={x:X,z:Z+8,y:world.atlas.height(X,Z+8),yaw:0,pitch:0,steps:0};p.district=''
 for(const o of nearbyGrove(world.atlas.source||world.atlas,X+14,Z+4,30))w.province.felled[o.id]=o.type==='rock'?w.time+6000:-1
 const said=[];world.msg=m=>said.push(m)
 const act=o=>world.action(p,{type:'expedition',r:0,...o}),builds=w.province.builds
 p.goods.wood=900;act({op:'plan',kind:'camp',x:X,z:Z});for(const b of builds)Object.assign(b,{done:true,count:b.total,paid:{...b.cost}})
 Object.assign(p.goods,{wood,stone})
 return {world,w,p,act,builds,said}
}
const floor={op:'plan',kind:'deck',x:X+12,z:Z,grid:true}

test('a foundation stands as soon as it is laid, in any of its materials, and is paid for once',()=>{
 for(const o of [{},{trestle:true,rise:2},{block:true},{block:true,skin:'brick'}]){
  const {act,builds,p,said}=shore(),had=p.goods.wood+p.goods.stone
  act({...floor,...o});const b=builds.at(-1)
  assert.equal(b.kind,'deck',said.join('; '));assert.equal(b.done,true)
  assert.equal(had-p.goods.wood-p.goods.stone,Object.values(b.cost).reduce((a,n)=>a+n,0))
  assert.equal(b.skin,o.skin)
 }
})
test('short of materials it is left as a plan, and holding the button raises it when there are some',()=>{
 const {w,act,builds,p,said}=shore(1,0)
 act(floor);const b=builds.at(-1);assert.equal(b.kind,'deck',said.join('; '));assert.equal(b.done,false)
 for(let i=0;i<4;i++){w.time+=.2;act({op:'raise',id:b.id})}
 assert.equal(b.done,false);assert.match(said.join(),/needed/)
 p.goods.wood=p.goods.stone=50
 for(let i=0;i<40&&!b.done;i++){w.time+=.2;act({op:'raise',id:b.id})}
 assert.equal(b.done,true)
})
test('a large building is a plan first, raised by holding the button, and not from the far shore',()=>{
 const {w,act,builds,p}=shore()
 act({op:'plan',kind:'cabin',x:X+12,z:Z+3});const b=builds.at(-1);assert.equal(b.kind,'cabin');assert.equal(b.done,false)
 const at={...p.travel};p.travel.x-=60;act({op:'raise',id:b.id});assert.equal(b.count||0,0);Object.assign(p.travel,at)
 // Pressing faster than the hammer does not hurry it.
 for(let i=0;i<30;i++)act({op:'raise',id:b.id})
 assert(!b.done)
 for(let i=0;i<60&&!b.done;i++){w.time+=.13;act({op:'raise',id:b.id})}
 assert.equal(b.done,true)
})
