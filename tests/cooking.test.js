import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {emptyGoods} from '../server/goods.js'
import {cookFire,cookPantry,panelHearths} from '../shared/cookFire.js'
import {bestDish,cookable,dishes} from '../shared/meals.js'
import {warmAt} from '../shared/conditions.js'
import {tickMeals} from '../server/meals.js'
import {tickConditions} from '../server/conditions.js'
import {lift} from '../shared/joinery.js'
import {clearing} from './huntSites.mjs'

function houseSetup(){
 const world=new World(),p=world.add('one','Pine'),other=world.add('two','Lark'),{w}=world,v=w.province
 clearing(world,p,'deer',22)
 const {x,y,z}=p.travel
 const bayA={id:++w.serial,kind:'deck',x,y,z,r:0,done:true,owner:p.id,joinRev:1,
  joinery:{e00:{kind:'hearth'},e02:{kind:'door'},e03:{kind:'wall'},floor:{kind:'pine'},roof:{kind:'gable'}},furniture:[]}
 const bayB={id:++w.serial,kind:'deck',x:x+3,y,z,r:0,done:true,owner:p.id,joinRev:1,
  joinery:{e00:{kind:'wall'},e01:{kind:'wall'},e02:{kind:'wall'},floor:{kind:'pine'},roof:{kind:'gable'}},furniture:[]}
 const chest={id:++w.serial,kind:'largeChest',x:x+3,y,z:z-.5,r:0,done:true,owner:p.id,goods:{...emptyGoods(),grain:2,berries:2}}
 const locked={id:++w.serial,kind:'largeChest',x:x+3,y,z:z+.5,r:0,done:true,owner:other.id,locked:true,goods:{...emptyGoods(),sugar:5,fish:5}}
 v.builds.push(bayA,bayB,chest,locked)
 p.travel={x,y,z:z+.6,yaw:Math.PI,pitch:0,steps:0}
 return {world,w,v,p,other,bayA,bayB,chest,locked}
}

test('panel fireplace counts for cooking inside, not through the back wall, and cooks best dish from pack + house chest',()=>{
 const {world,w,v,p,bayA,chest}=houseSetup()
 assert.equal(panelHearths(bayA).length,1)
 const fire=cookFire(world.atlas,v,p.travel)
 assert.ok(fire&&fire.kind==='hearth'&&fire.label==='Fireplace')
 // Standing behind the chimney outside cannot cook.
 assert.equal(cookFire(world.atlas,v,{...p.travel,z:bayA.z+2.2}),null)
 // Pack has 4 meat, chest in next bay of the same house has berries + grain -> best dish is Bear stew.
 p.goods.meat=4
 const pantry=cookPantry(w,p,fire)
 assert.equal(bestDish(pantry.goods),'bearstew')
 assert.ok(pantry.fromChest(dishes.bearstew.cost))
 assert.ok(cookable(pantry.goods).includes('roast'))
 // Locked chest belonging to another player is excluded.
 assert.equal(pantry.goods.sugar||0,0)
 // One press ('best') starts Bear stew and debits pack + house chest atomically on finish.
 const at=w.time
 world.action(p,{type:'roast',op:'start',key:'best'})
 w.time+=2.6
 world.action(p,{type:'roast',op:'finish',at})
 assert.equal(p.goods.bearstew,2)
 assert.equal(p.goods.meat,0)
 assert.equal(chest.goods.berries,1)
 assert.equal(chest.goods.grain,1)
})

test('panel fireplaces and furniture fires (ground & upper floor) warm a cold player and allow cooking',()=>{
 const world=new World(),p=world.add('one','Pine'),{w}=world,v=w.province
 clearing(world,p,'deer',22)
 const {x,y,z}=p.travel
 // Open deck (not a closed house!) with a panel fireplace on ground and ember bowl upstairs.
 const deck={id:++w.serial,kind:'deck',x,y,z,r:0,done:true,owner:p.id,joinRev:1,
  joinery:{e00:{kind:'hearth'},loft:{kind:'loft'}},
  furniture:[],
  upper:{1:[{id:++w.serial,kind:'brazen',x,z,r:0}]}}
 v.builds.push(deck)
 // Ground floor beside panel fireplace: warm and cookable.
 p.travel={x,y,z:z+.6,yaw:Math.PI,pitch:0,steps:0}
 p.chill=50
 assert.ok(warmAt(w,p))
 tickConditions(world,p,1,{})
 assert.ok(p.chill<50,'panel fireplace warms a cold player')
 assert.ok(cookFire(world.atlas,v,p.travel))
 // Upper floor beside ember bowl: warm and cookable.
 p.travel={x,y:y+lift,z:z+.8,yaw:0,pitch:0,steps:0}
 assert.ok(warmAt(w,p))
 const upFire=cookFire(world.atlas,v,p.travel)
 assert.ok(upFire&&upFire.kind==='brazen')
 p.goods.grain=2
 world.action(p,{type:'roast',op:'start',key:'bannock'})
 w.time+=4.1;tickMeals(world)
 assert.equal(p.goods.bannock,1)
 assert.equal(p.goods.grain,0)
 // Far away from the deck: not warm.
 p.travel={x:x+25,y,z:z+25,yaw:0,pitch:0,steps:0}
 assert.equal(warmAt(w,p),false)
})
