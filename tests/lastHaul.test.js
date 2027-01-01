import test from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts} from '../server/starts.js'
import {haul,haulTask,lineEnd,pegs,turns} from '../shared/lastHaul.js'
import {yearStartFor} from '../shared/season.js'
import {checkIce} from '../server/ice.js'
import {surveyDens} from '../server/greatBeasts.js'
import {casts,worldPose} from '../shared/population.js'

function narrows(){
 const world=buildStart(starts.get('lasthaul'),[{key:'a',name:'Rowan'},{key:'b',name:'Iris'}],()=>{})
 const [a,b]=world.active.values(),{w}=world,v=w.province
 world.tick()
 const s=v.encounters.lasthaul
 const stand=(p,q)=>Object.assign(p.travel,{x:q.x,z:q.z})
 const net=(p,net)=>world.action(p,{type:'blood',net})
 const tick=n=>{for(let i=0;i<n;i++)world.tick()}
 return {world,w,v,s,a,b,stand,net,tick}
}
for(const duo of [false,true])test('Sivven counts every hand '+(duo?'on both ends':'alone')+' with a quarter second delay',()=>{
 const {a,b,v,s,w,stand,net,tick}=narrows()
 assert.equal(v.tracks['den:lasthaul/0'],undefined)
 // The starting card now opens within speaking distance.
 stand(a,{x:haul.x,z:haul.z+12})
 net(a,'join')
 assert.equal(s.pull,undefined)
 for(const p of duo?[a,b]:[a]){
  stand(p,haul)
  net(p,'pull')
  assert.equal(s.turn,0)
  net(p,'join')
 }
 const start=w.time
 let misses=0,last=-1
 while(!s.home&&w.time-start<190){
  const f=haulTask(s,a,w.time)
  if(f.ready){
   if(f.op==='pay'&&s.turn%3===2&&last!==s.turn){
    last=s.turn;misses++;tick(32);continue
   }
   const p=duo&&f.op==='hitch'?b:a
   stand(p,f.at)
   tick(3);net(p,f.op);tick(5)
  }else tick(1)
 }
 assert.equal(misses,3)
 assert.equal(s.turn,turns)
 assert.ok(a.gifts.lifeline)
 assert.equal(a.stores['hunt-lifeline'],1)
 assert.equal(b.stores['hunt-lifeline']||0,duo?1:0)
 assert.equal(!!b.gifts?.lifeline,duo)
 assert.equal(s.hitched,duo?b.id:a.id)
 tick(190)
 assert.equal(v.encounters.lasthaul.turn,duo?turns:0)
 if(duo){
  tick(900)
  assert.ok(s.here&&s.home,'the tracks stay through daylight')
 }
})
test('the net, its keeper and the work yield to a claim, thin ice and absence',()=>{
 const {world,a,b,s,stand,v,net,tick,w}=narrows()
 const c=casts.find(c=>c.id==='lasthaul')
 const here=()=>worldPose(c,c.people[0],w,world.atlas)
 assert.equal(here().y,.075)
 stand(a,haul);net(a,'join')
 stand(a,lineEnd);tick(63);net(a,'pay');tick(20);net(a,'pull')
 assert.equal(s.turn,1)
 const away={x:haul.x+280,z:haul.z}
 stand(a,away);stand(b,away)
 const survey=()=>surveyDens(world.marches,[a.travel,b.travel])
 survey()
 assert.ok(!here())
 stand(a,haul);survey()
 assert.equal(s.turn,1)
 assert.ok(here())
 v.holds=[{x:haul.x+410,z:haul.z}]
 survey()
 assert.ok(!here())
 v.holds.pop()
 w.yearStart=yearStartFor(w.time,7,5);checkIce(world);survey()
 assert.ok(!here())
 assert.equal(s.turn,1)
})
test('the caster cannot move an unwilling swimmer or lift a stranger who is down',()=>{
 const {world,a,b,stand,v,w}=narrows()
 a.blood='lifeline';a.gifts={lifeline:{at:w.time}};a.will=100
 stand(a,pegs[0]);stand(b,{x:a.travel.x,z:a.travel.z-10})
 Object.assign(b.travel,{swim:true,y:-.63})
 const cast=()=>world.action(a,{type:'blood',tap:true})
 cast()
 assert.equal(v.encounters.lifelines[a.id].to,b.id)
 assert.equal(a.will,84)
 assert.ok(b.travel.swim)
 world.action(b,{type:'blood',line:a.id})
 assert.equal(b.travel.swim,false)
 assert.equal(b.travel.z,a.travel.z)
 stand(b,{x:a.travel.x,z:a.travel.z-10})
 a.untilBlood=a.nextGift=0;b.hp=0;b.down={at:w.time,k:0}
 cast()
 assert.equal(a.will,84)
 b.kin=[a.id];a.kin=[b.id]
 cast()
 assert.equal(b.travel.z,a.travel.z)
 assert.ok(b.down)
})
