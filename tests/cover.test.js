import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {nearbyGrove} from '../shared/grove.js'
import {barrel,shotResult} from '../shared/cover.js'

test('the pistol clears the granite west of The Last Hand when the muzzle rises',()=>{
 const game=new World().marches,x=-19394,z=-1218,eye={x,z,y:game.t.height(x,z)+1.6}
 const nodes=nearbyGrove(game.t.source,x,z,6)
 const aim=a=>barrel(game,eye,{x:Math.cos(a),y:Math.sin(a),z:0},false,nodes)
 assert.equal(aim(-.48).what,'s')
 assert.equal(aim(0),null)
})
test('the whole discharge gets one answer, even for a mixed pattern',()=>{
 assert.equal(shotResult({what:'-g',far:[0,13]}),'MISS')
 assert.equal(shotResult({what:'s',far:[2]}),'COVER · STONE')
 assert.equal(shotResult({what:'wsb',far:[1,2,9]}),'HIT')
})
