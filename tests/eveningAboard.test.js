import test from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts} from '../server/starts.js'
import {World} from '../server/world.js'
import {callsAt} from '../shared/galleys.js'
import {Y0,Y1,Y2} from '../shared/galleyDeck.js'
import {range} from '../shared/navy.js'

function evening(id){
 const people=['Rowan','Iris'].map((name,i)=>({key:String(i+1).repeat(64),name}))
 const save=buildStart(starts.get(id),people).save(),world=new World(JSON.parse(JSON.stringify(save)))
 const [a,b]=people.map(({name,key})=>world.add(key,name))
 return {world,a,b}
}
test('Two fares at Powder Quay, through the office, saloon and wheelhouse and back to separate ships',()=>{
 const {world,a,b}=evening('plank'),{ship}=callsAt('powder',world.w.time)[0]
 for(const p of [a,b]){
  world.action(p,{type:'galley',op:'board',id:ship.id})
  assert.equal(p.travel.deck?.id,ship.id)
 }
 assert.ok(range(a.travel.deck,b.travel.deck)>.7)
 const visit=(x,z,y)=>{
  for(let i=0;i<80;i++){
   for(const p of [a,b]){
    const d=p.travel.deck,n=Math.hypot(x-d.x,z-d.z),k=Math.min(1,.39/n)
    if(n>.01)world.action(p,{type:'expedition',op:'move',tool:p.tool,pitch:0,deck:{id:d.id,x:d.x+(x-d.x)*k,z:d.z+(z-d.z)*k,yaw:0}})
   }
   world.tick()
   if([a,b].every(p=>range(p.travel.deck,{x,z})<.02))break
  }
  for(const p of [a,b]){
   const d=p.travel.deck
   assert.ok(!p.travel.swim&&range(d,{x,z})<.02&&(!y||Math.abs(d.y-y)<.1),p.name+' to '+[x,z,y]+' reached '+[d.x,d.z,d.y])
  }
 }
 const path=[[4,-8.35],[1,-8.35,Y0],[3.8,-8.35],[3.8,-11.2],[.83,-11.2],[.83,-16.25],[0,-16.25],[0,-10.5,Y1],[0,-5,Y1],[1,-2],[1,2],[0,3],[0,13.6,Y1],[-2,13.6],[-2,15.8],[-3.45,15.8],[-3.45,11.8,Y2],[0,11.8],[0,8,Y2]]
 for(const p of [...path,...path.slice(0,-1).reverse(),[5.75,-7.2,Y0]])visit(...p)
 for(const p of [a,b]){
  world.action(p,{type:'galley',op:'leave',how:'plank'})
  assert.equal(p.district,'powder')
  assert.equal(p.ship.port,'powder')
 }
 assert.ok(range(a.travel,b.travel)>.7)
 assert.ok(range(a.ship,b.ship)>15,'both sloops lie on top of one another')
})
