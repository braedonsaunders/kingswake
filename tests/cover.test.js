import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {nearbyGrove} from '../shared/grove.js'
import {barrel,shotResult,obstacle} from '../shared/cover.js'

test('the pistol clears the granite west of The Last Hand when the muzzle rises',()=>{
 const game=new World().marches,x=-19394,z=-1218,eye={x,z,y:game.t.height(x,z)+1.6}
 const nodes=nearbyGrove(game.t.source,x,z,6)
 const aim=a=>barrel(game,eye,{x:Math.cos(a),y:Math.sin(a),z:0},false,nodes)
 assert.equal(aim(-.48).what,'s')
 assert.equal(aim(0),null)
})
test('the whole discharge gets one answer, even for a mixed pattern',()=>{
 assert.equal(shotResult({what:'-g',far:[0,13]}),'miss')
 assert.equal(shotResult({what:'s',far:[2]}),'cover')
 assert.equal(shotResult({what:'wsb',far:[1,2,9]}),'hit')
})

import {siteById,toWorld} from '../shared/sites.js'
import {visible} from '../server/combat.js'

test('the ice house at the Pound stops attacks in both directions and leaves the doorway clear',()=>{
 const game=new World().marches,s=siteById.get('the-pound')
 const {x,z,a}=s.settle.buildings.find(b=>b.id==='icehouse')
 const at=(u,v)=>({...toWorld(s,x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v),y:s.y+.1})
 const aim=q=>({...q,y:q.y+1.4})
 for(const [u,v,door] of [[4,0,false],[-4,0,false],[0,-4,false],[0,4,true]]){
  const centre=at(0,0),outside=at(u,v)
  for(const [from,to] of [[centre,outside],[outside,centre]]){
   assert.equal(visible(game,from,to),door)
   assert.equal(obstacle(game,aim(from),aim(to))?.what,door?undefined:'w')
  }
 }
})
