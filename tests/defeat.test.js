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
