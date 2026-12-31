// People are solid, at arm's length, and there is a way round every one of them.
import test from 'node:test'
import assert from 'node:assert/strict'
import {makeCrowd} from '../src/crowd.js'
const {hypot}=Math
function street(people,wall=()=>false){
 const g={clock:0,p:{id:1},w:{province:{}},players:[],folk:[],walker:{x:0,z:0,y:0},sound:{bark(){}},towns:{near:()=>people.map(p=>({x:p.x,y:0,z:p.z,r:.3,who:p}))}}
 const c=makeCrowd(g),walk=(vx,vz,secs)=>{let least=9;for(let i=0;i<secs*60;i++){g.clock+=1/60;const [a,b]=c.step(vx,vz),x=g.walker.x+a/60,z=g.walker.z+b/60;if(!wall(x,g.walker.z))g.walker.x=x;if(!wall(g.walker.x,z))g.walker.z=z;for(const p of people)least=Math.min(least,hypot(p.x-g.walker.x,p.z-g.walker.z))}return least}
 return {g,walk}
}
test('walking straight at somebody stops at arm’s length, and then goes round them',()=>{
 for(const off of [0,.02,-.05,.2]){
  const {g,walk}=street([{x:off,z:-3,voice:1}]);walk(0,-4,.9);const d=hypot(g.walker.x-off,g.walker.z+3);if(Math.abs(off)<.1)assert.ok(d>.8&&d<1.1,'stopped at '+d)
  const least=walk(0,-4,2);assert.ok(g.walker.z<-4.5,'still there at '+[g.walker.x,g.walker.z]);assert.ok(least>.5,'walked through them: '+least)
 }
})
test('a shopper in front of a stall makes you go round, one on the floor above does not',()=>{
 for(const y of [0,3]){
  const {g,walk}=street([])
  g.towns.throng={closePeople:[{shown:true,x:0,y,z:-3}]}
  walk(0,-4,.8)
  if(y===0)assert.ok(hypot(g.walker.x,g.walker.z+3)>.5)
  else assert.ok(Math.abs(g.walker.z+3.2)<.001)
  walk(0,-4,3)
  assert.ok(g.walker.z<-4)
 }
})
test('past somebody there is as much room as ever, and none of it applies to a fight',()=>{
 const a=street([{x:.7,z:-3,voice:1}]);a.walk(0,-4,1.5);assert.ok(a.g.walker.z<-5.5&&Math.abs(a.g.walker.x)<.1,'pushed aside to '+a.g.walker.x)
 const b=street([]);b.g.w.province.enemies=[{id:7,hp:50,x:0,y:0,z:-3}];b.walk(0,-4,.8);assert.ok(hypot(b.g.walker.x,b.g.walker.z+3)<.95)
})
test('nobody is shut in by somebody standing in a passage',()=>{
 const {g,walk}=street([{x:0,z:-3,voice:1}],x=>Math.abs(x)>.35);walk(0,-4,6);assert.ok(g.walker.z<-4,'shut in at '+[g.walker.x,g.walker.z])
})
