import test from 'node:test'
import assert from 'node:assert/strict'
import {makePerson} from '../src/people.js'
import {Vector3} from 'three'
import {announce,bladeLength,bladeNear,bladeSlack,sawFight} from '../server/blade.js'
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
 e.deck={id:8,x:1,y:1,z:0};p.deck={id:8,x:1,y:1,z:2.2}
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
test('the longest allowed hit is within a hand’s width of the drawn sword',()=>{
 const hilt=new Vector3(),tip=new Vector3()
 for(const kind of ['bandit','corsair','vanguard','captain','duelist']){
  const a=makePerson(kind)
  for(const zone of [undefined,'left','right','top','low'])for(const move of ['cut','thrust','pair','return']){
   const e={...foe(),kind,move,zone,duration:.8,target:2,wind:2}
   for(let i=0;i<60;i++)a.update(1+i/60,0,0,false,e,1+i/60)
   e.wind=0;e.swung=2
   a.update(2,0,0,false,e,2)
   assert.ok(a.edge(hilt,tip))
   const p={...feet(),z:bladeLength(e)+bladeSlack+.385-.001}
   assert.ok(bladeNear(e,p,2))
   assert.ok(Math.hypot(tip.x,p.z+tip.z)-.385<=.35,kind+' '+move+' '+zone)
   p.z+=.002
   assert.equal(bladeNear(e,p,2),false)
  }
 }
})
