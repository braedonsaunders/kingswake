import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {carry} from '../server/marches.js'

test('a rescue clears the old wounds and any pending blow before the next health tick',()=>{
 const world=new World(),p=world.add('dead','Sailor')
 Object.assign(p,{travel:{x:-19394,z:-1218,y:2},hp:0,ills:{bleeding:2,burning:1,poison:30},heal:{left:18},tool:'sword'})
 const c=world.marches.combat
 c.cuts.push({p});c.shots.push({source:p})
 carry(world,p)
 assert.deepEqual(p.ills,{})
 assert.equal(p.heal,undefined)
 assert.equal(p.tool,'hands')
 assert.equal(c.cuts.length+c.shots.length,0)
})
test('a rescue beside the ship names the landing, even far from her home port',()=>{
 const heard=[],world=new World(undefined,m=>heard.push(m)),p=world.add('lost','Sailor')
 Object.assign(p.ship,{active:true,port:'west',x:-19778.46,z:-711.19,yaw:1.044})
 world.w.province.holds=[{id:1,x:-19704,z:-750.5,name:'Button Bay'}]
 for(const name of ['Button Bay','the landing']){
  Object.assign(p,{travel:{x:-17772,z:-7613,y:2},hp:0})
  carry(world,p)
  assert.equal(heard.at(-1).fell,name)
  world.w.province.holds=[]
 }
})
