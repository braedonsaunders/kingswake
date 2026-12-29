// Aboard a ship in a crowded yard: she stays yours, and there is always a way off.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {testDock} from '../tools/testyard-dock.mjs'
import {gangway,besidePier,atWheel} from '../shared/gangway.js'
import {crewDeck} from '../shared/crewDeck.js'
import {offset} from '../shared/navy.js'
import {takeShip,untangle} from '../server/flotilla.js'
import {harbour} from '../shared/harbours.js'
function yard(){
 const game=new World(),p=game.add('wayfarer','Wayfarer'),w=game.w
 p.first={s:9};w.serial=30
 w.province.holds=[{id:3,owner:p.id,x:-19638.5,z:-774.5,grade:1,name:'Bear Landing'}]
 w.province.builds=[{id:30,kind:'deck',x:-19627,z:-760.5,y:1.33,r:0,done:true,owner:p.id}]
 testDock(game,p);return {game,p}
}
const aboard=(game,p)=>{const s=p.ship,at=crewDeck(s.hull).posts.find(o=>o.job==='wheel').at;p.atYard=false;p.travel={...offset(s,at.x,at.z),y:at.y,aboard:true,yaw:0,pitch:0,steps:0}}
test('nobody is moved to the next ship while they walk their own deck, and everybody can go ashore',()=>{
 const {game,p}=yard()
 for(const name of p.ships.filter(s=>s.yardHull).map(s=>s.name)){
  assert.ok(takeShip(game,p,p.ships.find(s=>s.name===name)),name)
  const s=p.ship,g=gangway(game.atlas,game.w.province,s);assert.ok(g.foot,name)
  for(const spot of g.plan.spots){
   const q={...offset(s,spot.x,spot.z),y:spot.y,aboard:true}
   assert.equal(besidePier(game.atlas,game.w.province,p,q,p.ships),s,name+' lost at '+[spot.x,spot.z])
  }
  aboard(game,p)
  game.action(p,{type:'expedition',op:'returnPier',rev:s.rev})
  assert.ok(!p.travel.aboard&&Math.hypot(p.travel.x-g.foot.x,p.travel.z-g.foot.z)<.01&&Math.abs(p.travel.y-g.foot.y)<.01,name+' cannot go ashore')
  assert.equal(p.ship.name,name)
 }
})
test('two ships never lie in one slip, however the save was left',()=>{
 const {game,p}=yard(),[a,b]=p.ships.filter(s=>s.yardHull),was=b.port,far=a.port
 Object.assign(b,{port:far,x:a.x,z:a.z})
 p.travel={x:0,z:0,y:0};untangle(game,p)
 const all=[p.ship,...p.ships].filter(s=>harbour(game.w.province,s.port)&&!s.waiting)
 assert.equal(new Set(all.map(s=>s.port)).size,all.length);assert.notEqual(a.port,b.port);assert.ok(was)
})

test('opening the shipyard and closing it returns you to where you were standing',()=>{
 const game=new World(),p=game.add('gus','Gus')
 p.first={s:9};p.ship.active=false;p.ship.port='west'
 const spot={x:-22164,y:4.2,z:-437,yaw:1.3,pitch:-.1,steps:5}
 p.travel={...spot};p.district='west'
 game.action(p,{type:'expedition',op:'yard'})
 assert.equal(p.atYard,true);assert.equal(p.travel,null)
 game.action(p,{type:'expedition',op:'land',port:'west'})
 assert.equal(p.atYard,false);assert.ok(p.travel)
 assert.equal(p.travel.x,spot.x);assert.equal(p.travel.z,spot.z);assert.equal(p.travel.yaw,spot.yaw)
})
