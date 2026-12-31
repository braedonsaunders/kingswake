import test from 'node:test'
import assert from 'node:assert/strict'
import {announce,bladeNear,sawFight} from '../server/blade.js'
const foe=()=>({id:1,x:0,y:0,z:0,move:'thrust',duration:.53,wind:10.53})
const feet=()=>({id:2,x:0,y:0,z:3.08})
test('the last step of a thrust cannot hit before the defender sees it',()=>{
 const e=foe(),p=feet()
 sawFight(p,9.56,10);announce(e,p,10)
 assert.ok(e.wind>=10.79)
 e.z=.48
 sawFight(p,10.34,10.8)
 assert.equal(bladeNear(e,p,10.8),false)
 p.z=2.3
 assert.equal(bladeNear(e,p,10.8),true)
 p.z=3.3
 assert.equal(bladeNear(e,p,10.8),false)
})
test('both views use the floor of the same moving ship and a shorter knife stays short',()=>{
 const e=foe(),p=feet()
 e.deck={id:8,x:1,y:1,z:0};p.deck={id:8,x:1,y:1,z:2.3}
 announce(e,p,10)
 e.x+=60;p.x+=60
 assert.equal(bladeNear(e,p,10.6),true)
 e.move='knife'
 assert.equal(bladeNear(e,p,10.6),false)
 p.deck.z=1.6;p.deck.y=3
 assert.equal(bladeNear(e,p,10.6),false)
})
test('a forged time cannot lengthen a wind-up or give a blade extra reach',()=>{
 const e=foe(),p=feet()
 for(const t of [NaN,-100,99,Infinity,'9.8'])sawFight(p,t,10)
 announce(e,p,10)
 assert.equal(e.wind,10.53)
 assert.equal(bladeNear(e,p,10.6),false)
})
