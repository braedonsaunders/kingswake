// node tests/deepPerf.mjs
// Repeated stretches of the same foggy night. Two canoes on the shoal,
// two divers at the bell, two hostile barges and two friendly sturgeon.
// Include the full deck pursuit and water meeting sweep. Exclude the rest
// of the world, rendering, and the first pass through the deck chart.
import {World} from './sailors.js'
import {surveyDens,tickBlood} from '../server/greatBeasts.js'
import {tickHunt} from '../server/hunt.js'
import {tickWaterMeetings} from '../server/waterMeetings.js'
import {below} from '../server/skyWatch.js'
import {boarderTick,tickBoarders} from '../server/boarders.js'
import {launch} from '../shared/skiffs.js'
import {bell} from '../shared/greatBeasts.js'
import assert from 'node:assert/strict'

const world=new World(),{w,marches:game,waterMeetings:st}=world
w.time=2211
const people=[]
for(let i=0;i<8;i++){
 const p=world.add('hunter'+i,'hunter'+i)
 if(i<2){
  const x=15490,z=-1420,row='v'+i
  p.travel={x,y:0,z,yaw:0,row,seat:0,steps:0,pitch:0}
  w.province.skiffs[row]={...launch(x,z,0),v:1}
 }else if(i<4)p.travel={...bell,y:-2.46,depth:1.87,swim:true,steps:0,pitch:0,yaw:0}
 else{
  p.travel=null
  Object.assign(p.ship,{x:16500+i*600,z:-3400,active:true,port:'',yard:false,anchor:true,yaw:0,speed:0})
  p.standing.gral=i<6?-40:41
 }
 people.push(p)
}
world.tick()
world.action(people[2],{type:'blood',bell:true})
st.rng=()=>.02
const refs={defend(){return 'block'}},walkers=people.slice(0,4).map(p=>p.travel)
const rounds=300,steps=236,times=new Float64Array(rounds*steps)
let boards=0
for(let j=0;j<=rounds;j++){
 w.time=2211;st.live.clear();st.lastSweep=-1
 for(const e of Object.values(game.hunt.animals))e.next=e.wind=e.open=0
 for(const p of people.slice(4)){
  const b=p.ship
  p.skyRest=0;p.hp=100;p.safe=2300;p.travel=null;b.hp=100
  assert.ok(below(world,{...b,p,key:'S:'+b.id,isShip:true,members:[p]},st))
 }
 for(let i=0;i<steps;i++){
  w.time+=.1
  const t=performance.now()
  if(!(i%5))surveyDens(game,walkers)
  tickHunt(game,walkers,refs)
  tickBlood(world);tickWaterMeetings(world);tickBoarders(world)
  for(const o of w.province.enemies)if(o.keel){boarderTick(world,o);boards++}
  if(j)times[(j-1)*steps+i]=performance.now()-t
 }
}
assert.ok(boards>rounds*200)
assert.ok(game.hunt.animals['den:drowned/0']&&game.hunt.animals['den:ironjaw/0'])
times.sort()
const n=times.length,mean=times.reduce((x,y)=>x+y)/n
console.log('Milliseconds per tick',{n,mean,p95:times[Math.floor(.95*n)],p99:times[Math.floor(.99*n)],max:times.at(-1),over:times.filter(t=>t>.3).length})
