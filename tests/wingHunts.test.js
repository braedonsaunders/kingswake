import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {play} from './greatHunts.mjs'
import {dens,remembered} from '../shared/greatBeasts.js'
import {behindLog,inThread,swarming,timeToHatch} from '../shared/wingHunts.js'
import {surveyDens,bloodAction} from '../server/greatBeasts.js'
import {launchSpell} from '../server/magic.js'
import {landFall} from '../shared/deckLanding.js'
import {steerFall} from '../shared/deckJump.js'
import {reserveAt} from '../shared/reserves.js'

function shore(kind='reddrummer',time=1432){
 const lake=new World(null,()=>{}),p=lake.add('walker','Rowan'),w=lake.w,v=w.province,h=dens[kind]
 w.time=time
 const x=h.x,z=h.z+8
 p.travel={x,z,y:lake.atlas.height(x,z),yaw:0,pitch:0,steps:0}
 lake.tick()
 return {lake,p,w,v,q:p.travel,game:lake.marches}
}
for(const kind of ['reddrummer','lasthatch']){
 test(kind+' yields to a claim, even during a windup',()=>{
  const {lake,p,v,game}=shore(kind),id='den:'+kind+'/0'
  const h=dens[kind]
  assert.ok(!reserveAt(h.x,h.z))
  for(let i=0;i<40&&!v.tracks[id]?.wind;i++)lake.tick()
  assert.ok(v.tracks[id]?.wind)
  v.builds.push({kind:'claim',x:h.x-399,z:h.z})
  surveyDens(game,[p.travel])
  assert.ok(!v.tracks[id])
 })
 test(kind+' allows for a quarter second and every third tell missed',()=>{
  for(const n of [1,2]){
   const opts={delay:250,mistakes:3}
   const {crew,seconds,bag}=play(kind,n,false,true,false,opts)
   assert.ok(crew.every(p=>remembered(p,kind)))
   assert.ok(seconds>=60&&seconds<=180&&bag)
   assert.ok(!play(kind,n,false,false,false,opts).won)
  }
 })
}
test('a hollow trunk casts a narrow shadow and three threads leave two clear lanes',()=>{
 const h=dens.reddrummer
 assert.ok(behindLog(h,h,{x:h.x-8,z:h.z+4.8}))
 assert.ok(!behindLog(h,h,{x:h.x,z:h.z+6}))
 for(const yaw of [0,1,2,3]){
  const cross=x=>inThread({x:0,z:0,yaw},{x:x*Math.cos(yaw),z:x*Math.sin(yaw)})
  assert.deepEqual([-3.6,-1.8,0,1.8,3.6].map(cross),[true,false,true,false,true])
 }
})
test('a sidestep off the bank ends the attack and leaves the same wounded nymph',()=>{
 const {lake,q,v,p}=shore('lasthatch'),id='den:lasthatch/0'
 const e=v.tracks[id]
 for(let i=0;i<40&&!e.wind;i++)lake.tick()
 assert.ok(e.wind)
 e.hp-=127
 const hp=e.hp
 Object.assign(q,{swim:true,z:dens.lasthatch.z+26,y:-.59})
 for(let i=0;i<32;i++)lake.tick()
 assert.equal(v.tracks[id],e)
 assert.ok(!e.target&&!e.wind)
 assert.equal(p.hp,100)
 Object.assign(q,{swim:false,z:dens.lasthatch.z+12,y:lake.atlas.height(q.x,dens.lasthatch.z+12)})
 for(let i=0;i<32&&!e.wind;i++)lake.tick()
 assert.equal(e.hp,hp)
 assert.equal(e.target,p.id)
 assert.ok(e.wind)
})
test('the little flies have the previous dusk to themselves',()=>{
 const {w}=shore('lasthatch')
 assert.ok(timeToHatch(w))
 w.time+=2400
 assert.ok(swarming(w)&&!timeToHatch(w))
 w.time+=2400
 assert.ok(timeToHatch(w))
})
for(const spell of [false,true])test('Hold the Note catches one hostile '+(spell?'spell':'arrow')+' and keeps its strength',()=>{
 const {lake,p,game,q,w}=shore()
 p.blood='holdnote';p.gifts={holdnote:{at:w.time}};p.will=100
 const tap=()=>bloodAction(lake,p,{tap:true})
 tap()
 const {shots}=game.combat,source={id:'archer',wild:true},pos={x:q.x,y:q.y+1.3,z:q.z-.81},v={x:0,y:0,z:16}
 if(spell)launchSpell(game,source,'fire',pos,v,1,23)
 else shots.push({id:97,t:0,source,pos,v,life:1,damage:23,arrow:'arrow'})
 lake.tick()
 assert.equal(p.hp,100)
 assert.equal(p.note?.damage,23)
 tap()
 const s=game.combat.shots.find(s=>s.source.id===p.id)
 assert.equal(s?.damage,23)
 assert.equal(s?.spell?.spell,spell?'fire':undefined)
 assert.ok(s.v.z<0&&Math.abs(Math.hypot(s.v.x,s.v.y,s.v.z)-16)<1e-6)
 assert.ok(!p.note&&!p.untilBlood)
 tap()
 assert.equal(game.combat.shots.filter(s=>s.source.id===p.id).length,1)
})
test('Hatch-Wing spends nothing on the ground and steers a falling hunter',()=>{
 const {lake,p,w,q}=shore()
 p.blood='hatchwing';p.gifts={hatchwing:{at:w.time}};p.will=100
 const tap=()=>bloodAction(lake,p,{tap:true})
 tap()
 assert.equal(p.will,100)
 lake.action(p,{type:'expedition',op:'move',tool:'hands',x:q.x,z:q.z,yaw:0,pitch:0,air:.27})
 tap()
 assert.ok(q.fall?.wings>w.time)
 assert.equal(p.will,82)
 const y=q.y+=12,x=q.x
 for(let i=0;i<10;i++){
  steerFall(q.fall,5,0,.1)
  landFall(q,.1,lake.atlas,w,[])
 }
 assert.ok(q.x>x+4&&q.y>y-2&&q.y<y)
 w.time+=8
 landFall(q,.2,lake.atlas,w,[])
 assert.ok(q.fall.vy< -4)
})

test('the Last Hatch takes a bearing once and leaves both gaps still before striking',()=>{
 const {lake,q,v,p,w}=shore('lasthatch'),e=v.tracks['den:lasthatch/0']
 Object.assign(e,{stage:2,hp:e.maxHp*.2,wind:0,next:0,warn:0,move:'filaments'})
 q.yaw=-1.4
 lake.tick()
 assert.equal(e.move,'afterwind')
 const a=e.aim,face=q.yaw
 assert.ok(e.launch-a.still>=1.7)
 assert.ok(Math.abs(a.turn)>1)
 q.yaw+=Math.PI
 for(let i=0;i<10;i++)lake.tick()
 assert.ok(Math.cos(face-a.yaw)>.999)
 const yaw=a.yaw
 q.x=a.x+1.8*Math.cos(yaw);q.z=a.z+1.8*Math.sin(yaw)
 q.y=lake.atlas.height(q.x,q.z)
 for(let i=0;i<20&&e.wind;i++){
  lake.tick()
  assert.equal(a.yaw,yaw)
 }
 assert.ok(e.open>w.time)
 assert.equal(p.hp,100)
})
