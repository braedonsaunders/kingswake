import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {poseOf} from '../server/steamers.js'
import {damageBoat,tickWrecks} from '../server/marine.js'
import {survivors} from '../shared/marine.js'
import {craft} from '../shared/traffic.js'
import {defeat} from '../server/navy.js'
import {vessel} from '../shared/navy.js'

test('Two witnesses see the same Augusta passengers leave their decks, swim and get picked up',async()=>{
 const g=new World(),p=g.add('a','One'),other=g.add('b','Two'),w=g.w
 w.time=640
 const at=poseOf(g,'augusta'),s={...at,id:'augusta',key:'saugusta',type:'steamer',name:'Augusta',crew:12,B:12,L:46}
 for(const o of [p,other])o.travel={...at,y:7.5,deck:{id:s.id,x:0,z:-8,y:7.5}}
 damageBoat(g,null,{pirate:true,s,x:s.x,z:s.z},2000)
 const d=w.province.damageAtSea.saugusta
 assert.ok(d.people?.length>12)
 assert.ok(p.travel.swim&&other.travel.swim&&!p.travel.deck&&!other.travel.deck)
 const {castaway}=await import('../shared/marine.js')
 const copy=JSON.parse(JSON.stringify(d))
 for(let i=0;i<d.crew;i++){
  const from=castaway(d,w.time,i)
  assert.ok(Number.isFinite(from.y)&&from.y>0)
  for(const age of [.8,2,4,8,35]){
   const q=castaway(d,w.time+age,i)
   assert.deepEqual(q,castaway(copy,w.time+age,i))
   if(age>=4)assert.ok(q.y<-.9&&q.y>-1.65&&Math.hypot(q.x-d.x,q.z-d.z)>6)
  }
 }
 w.time+=12;p.travel=null
 Object.assign(p.ship,survivors(d,w.time),{speed:0,sway:0,active:true})
 tickWrecks(g);assert.equal(d.rescued,d.crew)
})
test('Sunken fighting ships and traffic leave their crews in the water',async()=>{
 const g=new World(),w=g.w
 const e=vessel(-100,{x:0,z:0,yaw:1},'brig')
 defeat(g,e)
 const d=w.province.damageAtSea?.['crew-100']
 assert.ok(d?.crew>0)
 const {castaway}=await import('../shared/marine.js')
 assert.ok(Number.isFinite(castaway(d,w.time+1,0).x))
 for(const [type,c]of Object.entries(craft)){
  const s={...c,x:0,z:0,yaw:.8,type,key:'test'+type}
  damageBoat(g,null,{pirate:true,s,x:1,z:1},2000)
  const loss=w.province.damageAtSea[s.key]
  for(let i=0;i<c.crew;i++)assert.ok(castaway(loss,w.time+6,i).y<-.9,type)
 }
 w.time+=90;tickWrecks(g);assert.equal(d.drowned,d.crew)
})
