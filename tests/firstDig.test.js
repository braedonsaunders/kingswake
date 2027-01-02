import test from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts} from '../server/starts.js'
import {World} from '../server/world.js'
import {owns} from '../shared/kit.js'
import {shapes} from '../src/earthBrush.js'
import {brushAt} from '../shared/rules.js'
import {earthArchive,receiveEarth} from '../shared/earthArchive.js'
import {realmLand,walkable} from '../shared/lakeside.js'
import {checkStroke,digCheck,slopeLesson} from '../shared/digging.js'
import {aimGrove} from '../shared/grove.js'
import {rockStrikes} from '../shared/woods.js'

const tunnel=shapes.find(o=>o[0]==='tunnel')[2]
const slope=[-35291,5016,Math.PI],wall=[-35465,4893,Math.PI/4],camp=[-35428,4931,Math.PI]
function spring(){
 const log=[],world=buildStart(starts.get('spring'),[{key:'rowan',name:'Rowan'}],m=>{if(m.type==='notice')log.push(m)})
 const p=world.people.rowan
 function stand(p,[x,z,yaw,pitch=-.06]){
  p.travel={x,z,yaw,pitch,steps:0,y:world.atlas.height(x,z)}
 }
 function hit(p,tool='shovel',stroke=tunnel,width){
  world.w.time+=1
  assert.ok(owns(p,tool))
  world.action(p,{type:'expedition',op:'move',...p.travel,tool})
  assert.equal(p.tool,tool)
  world.action(p,{type:'expedition',op:'attack',stroke,width})
 }
 return {world,p,log,stand,hit}
}

test('the camp and both banks of the Big Cut explain the boundary on the first blow',()=>{
 const {world,p,log,stand,hit}=spring()
 for(const pos of [wall,camp,[-35463,4915,Math.PI]])for(const [tool,stroke] of [['pick',2],['shovel',2],['shovel',tunnel],['shovel',3],['shovel',4],['shovel',5],['shovel',6],['shovel',7]]){
  stand(p,pos)
  log.length=0
  hit(p,tool,stroke)
  assert.match(log[0]?.text||'',/Big Cut.*protected.*east/i,[pos,tool,stroke].join())
  assert.equal(log[0].only,p.id)
  assert.equal(world.earth.length,0)
 }
 assert.ok(!world.w.province.fuses?.length)
 for(const [x,z] of [[-35503,4879],[-35430,4912],[-35465,4899]]){
  const hit={x,z,y:2,r:2.15}
  assert.equal(checkStroke({atlas:world.atlas,hit}).reason,'cut')
 }
})

test('the slope lesson is private and given once per digger, even over a restart',()=>{
 const {world,p,stand,log,hit}=spring(),other=world.add('two','Two')
 const hints=()=>log.filter(m=>m.text?.includes('Tunnel'))
 for(const who of [p,other]){
  stand(who,who===p?slope:[-35289,5015,Math.PI])
  log.length=0
  for(let i=0;i<2;i++)hit(who,'pick')
  assert.equal(hints().length,0)
  hit(who,'pick')
  assert.deepEqual(hints().map(m=>m.only),[who.id])
  hit(who,'pick')
  assert.equal(hints().length,1)
 }
 const lake=new World(JSON.parse(JSON.stringify(world.save())),e=>log.push(e)),a=lake.add('rowan','Rowan')
 log.length=0
 stand(a,camp)
 a.tool='pick'
 for(let i=0;i<4;i++){lake.w.time++;lake.action(a,{type:'expedition',op:'attack'})}
 assert.equal(hints().length,0)
})

test('flat ground and empty swings do not spend the slope lesson',()=>{
 const p={travel:{x:0,y:0,z:0,yaw:0,pitch:-1}}
 const ground=realmLand({height:()=>0,water:()=>false})
 for(let i=0;i<4;i++)assert.equal(slopeLesson(ground,p),undefined)
 p.travel.pitch=.8
 assert.equal(slopeLesson(ground,p),undefined)
 assert.ok(!p.bankBlows)
})

test('breaking an outcrop gives stone without digging, then bare ground takes the same pick',()=>{
 const {world,p,stand,hit}=spring()
 stand(p,[-35369.46009321065,5058.483054941603,Math.PI/4,-.34])
 const rock=aimGrove(world.atlas.source,p.travel)
 assert.equal(rock.type,'rock')
 for(let i=0;i<rockStrikes(rock);i++)hit(p,'pick')
 assert.ok(world.w.province.felled[rock.id])
 assert.equal(world.earth.length,0)
 assert.ok(p.goods.stone>=5)
 stand(p,slope)
 hit(p,'pick')
 assert.equal(world.earth.length,1)
})

test('a first-day spade makes a walkable gallery that a late arrival sees after a restart',()=>{
 const {world,p,stand,hit}=spring()
 stand(p,slope)
 assert.equal(p.growth.xp.gathering||0,0)
 assert.ok(p.belt.includes('lantern'))
 assert.equal(brushAt(tunnel).r*2,2.5)
 const start={...p.travel},[x,z]=slope
 for(let i=0;i<9;i++){
  hit(p)
  if(i===3)p.travel.z+=2
 }
 assert.ok(world.earth.length>=5)
 assert.ok(world.earth.every(e=>!e.fill&&Math.abs(e.lo-start.y)<.01))
 function walk(t){
  const q={...start}
  for(let i=1;i<=60;i++)assert.ok(walkable(t,q,x,z+i/10,world.w.province),'blocked at '+i/10)
  assert.ok(Math.abs(q.y-start.y)<.01)
  assert.ok(t.solid(x,start.y+2.6,z+5))
  assert.ok(!t.solid(x+.92,start.y+1.8,z+5))
  assert.ok(t.solid(x+1.32,start.y+1.8,z+5))
 }
 walk(world.atlas)
 const lake=new World(JSON.parse(JSON.stringify(world.save())))
 walk(lake.atlas)
 const guest=lake.add('two','Two'),peer=earthArchive(lake.earth)(),hello=peer.welcome(guest)
 const chart=realmLand(lake.atlas.source,hello.earth)
 receiveEarth(hello.earth,hello.earthPage,chart)
 guest.travel={...start}
 receiveEarth(hello.earth,peer.move(guest),chart)
 walk(chart)
})

test('Tunnel follows the boots, preserves a low roof and never backfills or cuts empty air',()=>{
 const atlas=realmLand({height:(x,z)=>z<0?3:0,water:()=>false}),q={x:0,z:2,y:0,yaw:0,pitch:.4}
 const stroke=()=>digCheck({atlas,q,tool:'shovel',stroke:tunnel,width:300,level:18})
 const d=stroke()
 assert.ok(d.ok)
 assert.equal(d.hit.r,1.5)
 atlas.apply(d.hit)
 assert.ok(atlas.solid(0,2.65,-.5)&&!atlas.solid(0,1.85,-.5))
 q.yaw=Math.PI
 assert.equal(stroke().reason,'aim')
})
