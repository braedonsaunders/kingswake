import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {racers,pace,topSpeed,marbleRanks} from '../shared/youngsters.js'
import {townAt} from '../shared/lakeside.js'
// Somebody standing in the middle of West Reach, with two good legs.
function ready(){
 const events=[],w=new World(undefined,e=>events.push(e)),p=w.add('kid','Rowan')
 p.travel={x:-21112,z:376,y:2.2,yaw:0,pitch:0,steps:0};p.district='west'
 const town=townAt(w.atlas,p.travel.x,p.travel.z),end=town.world(0,town.tip)
 return {w,p,events,end,go:op=>w.action(p,{type:'marble',op}),won:()=>events.filter(e=>e.type==='marble')}
}
test('every harbour has a quick child, each with a marble of its own',()=>{
 assert.equal(Object.keys(racers).length,18)
 assert.equal(new Set(Object.values(racers).map(r=>r.marble)).size,18)
 assert.equal(new Set(Object.values(racers).map(r=>r.name)).size,18)
 for(const r of Object.values(racers))assert.match(r.colour,/^#[0-9a-f]{6}$/)
})
test('nobody can be beaten by standing still, and everybody can be beaten',()=>{
 for(let n=0;n<=18;n++)assert.ok(pace(n)>5&&pace(n)<topSpeed)
 assert.ok(pace(17)>=pace(0));assert.equal(marbleRanks.at(-1).n,18)
})
test('a marble is won by running the whole way, and only once',()=>{
 const {w,p,end,go,won}=ready(),gold=w.w.stock.gold
 go('won');assert.equal(won().length,0)
 // There in a blink: nobody runs like that.
 go('start');Object.assign(p.travel,{x:end.x,z:end.z});go('won');assert.equal(won().length,0)
 Object.assign(p.travel,{x:-21112,z:376});go('start');w.w.time+=9
 // Not at the end of the pier yet.
 go('won');assert.equal(won().length,0)
 Object.assign(p.travel,{x:-21112,z:376});go('start');w.w.time+=9;Object.assign(p.travel,{x:end.x,z:end.z});go('won')
 assert.equal(won().length,1);assert.deepEqual(p.marbles,['west']);assert.equal(w.w.stock.gold,gold+3)
 for(const n of [1,0]){Object.assign(p.travel,{x:-21112,z:376});go('start');w.w.time+=9;Object.assign(p.travel,{x:end.x,z:end.z});go('won');assert.equal(won().at(-1).gold,n);assert.equal(won().at(-1).again,true)}
 assert.deepEqual(p.marbles,['west']);assert.equal(w.w.stock.gold,gold+4)
})
test('the last marble makes a name for you, and the marbles are saved',()=>{
 const {w,p,end,go,won}=ready();p.marbles=Object.keys(racers).filter(k=>k!=='west')
 go('start');w.w.time+=9;Object.assign(p.travel,{x:end.x,z:end.z});go('won')
 assert.equal(won()[0].rank,'The Fastest Legs on the Lake');assert.equal(p.honor,won()[0].rank)
 const again=new World(JSON.parse(JSON.stringify(w.save())));assert.equal(again.add('kid','Rowan').marbles.length,18)
})
