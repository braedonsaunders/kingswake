import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {tickWaypoints} from '../server/waypoint.js'
import {shipOf,steamAt} from '../shared/steamers.js'
import {placeCard} from '../src/waypoint.js'
import {places,kinds} from '../shared/gazetteer.js'

test('the chart can point to a town label without opening a gazetteer entry',()=>{
 const inn={name:'The inn',x:18,z:-3},bay=places[0]
 assert.deepEqual(placeCard(inn),{...inn,kindName:'Waypoint'})
 assert.deepEqual(placeCard(bay),{...bay,key:'p.'+bay.id,place:true,kindName:kinds[bay.kind]})
})

test('markers stay with a character, survive a restart and clear on arrival, even in a skiff',()=>{
 const world=new World(null,()=>{}),a=world.add('a','Ada'),b=world.add('b','Ben')
 const send=(p,data)=>world.action(p,{type:'waypoint',op:'set',...data})
 const dest={x:2300,z:-500,name:'Cove'}
 send(a,dest)
 for(const x of ['xyz',Infinity,NaN,-1e7])send(a,{x,z:0})
 assert.deepEqual(a.waypoint,dest);assert(!b.waypoint)
 const copy=new World(JSON.parse(JSON.stringify(world.save())),()=>{}),p=copy.add('a','Ada')
 assert.deepEqual(p.waypoint,dest)
 Object.assign(p.travel,{x:dest.x+14.1,z:dest.z,row:true})
 tickWaypoints(copy);assert(p.waypoint)
 p.travel.x-=1;tickWaypoints(copy);assert(!p.waypoint)
 a.travel=null;Object.assign(a.ship,{active:true,x:dest.x+28,z:dest.z})
 tickWaypoints(world);assert(!a.waypoint)
})
test('a ship marker follows the named steamer, a chart click does not engage the pilot',()=>{
 const world=new World(null,()=>{}),p=world.add('a','Ada'),id='augusta'
 world.w.time=560
 const s=steamAt(world.atlas,shipOf.get(id),560)
 world.action(p,{type:'waypoint',op:'set',x:s.x,z:s.z,track:'steamer',id,name:'Augusta'})
 world.w.time+=20;tickWaypoints(world)
 assert.notEqual(p.waypoint.x,s.x)
 assert(!p.ship.pilot)
 world.action(p,{type:'waypoint',op:'clear'})
 assert(!p.waypoint)
})
