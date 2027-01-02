import test from 'node:test'
import {play} from './greatHunts.mjs'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {launch} from '../shared/skiffs.js'
import {dens,awake} from '../shared/greatBeasts.js'
import {openLake,shoalShot} from '../server/deep.js'

function water(n=1,ship=false){
 const world=new World(),{w}=world,people=[]
 w.time=600
 const {x,z}=dens.ironjaw
 for(let i=0;i<n;i++){
  const p=world.add('deep'+i,'deep'+i),at={x,z:z-10,yaw:0}
  people.push(p)
  if(ship){
   p.travel=null;Object.assign(p.ship,at,{active:true,anchor:true,yard:false,port:''})
  }else{
   const row='canoe'+i
   p.travel={...at,y:-.5,steps:0,row,seat:0,pitch:0}
   w.province.skiffs[row]=launch(x,z-10,0)
  }
 }
 const tick=(n=1)=>{while(n-->0)world.tick()}
 const e=()=>w.province.tracks['den:ironjaw/0']
 tick()
 return {world,w,tick,e,people,b:ship?people[0].ship:w.province.skiffs.canoe0}
}

test('a crew can beat Iron-Jaw with one tick of delay on every cast, and a later crew gets a whole fish',()=>{
 const {world,w,crew:people}=play('ironjaw')
 const e=()=>w.province.tracks['den:ironjaw/0']
 const tick=n=>{while(n-->0)world.tick()}
 assert.ok(e().maxHp>dens.ironjaw.quarry.hp)
 for(const p of people){
  assert.ok(p.gifts.bloodcurrent)
  assert.equal(p.gear.scalebuckler,9)
  world.action(p,{type:'blood',hold:true})
  assert.ok(awake(p,'bloodcurrent',w.time))
 }
 tick(128);assert.ok(!e())
 const p=world.add('third','third')
 p.travel={...people[0].travel,row:'third'}
 w.province.skiffs.third={...w.province.skiffs[people[0].travel.row]}
 tick(7);assert.equal(e().hp,e().maxHp)
})

test('a marked keel can clear the blow and lead her onto a charted shoal',()=>{
 const {world,tick,people:[p],e,b}=water()
 tick(36)
 assert.ok(e().wind)
 const move=(x,z)=>{Object.assign(p.travel,{x,z});Object.assign(b,{x,z})}
 move(b.x+9,b.z)
 tick(28)
 assert.equal(p.hp,100)
 assert.ok(!b.heaveAt)
 assert.ok(world.atlas.height(15375,-1325)>-2.65)
 move(15375,-1325)
 tick(223)
 assert.ok(e().caught)
})

test('a hole fills the bilge, a bolt catches the exposed flank, and even the last plank stays afloat',()=>{
 const {world,tick,people:[p],e,b}=water(1,true)
 const shot=()=>shoalShot(world,{x:e().x,z:e().z,id:p.id,alt:.3,dmg:40})
 assert.ok(!shot())
 tick(62)
 assert.ok(b.flood>0&&b.breaches.length)
 assert.ok(shot())
 assert.ok(e().hp<e().maxHp)
 b.hp=3
 tick(99)
 assert.ok(b.hp>0&&b.active)
})

test('a sleeping boat and a new claim cancel a strike before it lands',()=>{
 const {world,w,tick,people:[p],e,b}=water()
 world.add('elsewhere','elsewhere');tick(40);world.still.add(p.id);tick(30)
 assert.ok(!b.heaveAt&&!e())
 world.still.delete(p.id);tick(9);assert.ok(e())
 w.province.holds=[{x:b.x+399,z:b.z}]
 assert.equal(openLake(world,b),false)
 world.marches.hunt.next=0;tick();assert.ok(!e())
})

import {bell,ringStones,ringFloor} from '../shared/greatBeasts.js'
import {fogAt} from '../shared/fog.js'

test('a hunter can dive without taking a step as the bell stones flood, then stand on the ebb',()=>{
 const world=new World(),{w}=world,p=world.add('diver','Diver')
 w.time=2211
 p.travel={...bell,y:-2.45,swim:true,depth:1.86,steps:0,yaw:0,pitch:0}
 world.tick()
 world.action(p,{type:'blood',bell:true})
 const e=w.province.tracks['den:drowned/0']
 const {x,z}=dens.drowned,s=ringStones[0]
 const at={x:x+s.x,z:z+s.z}
 Object.assign(p.travel,at,{y:ringFloor(at.x,at.z),depth:0,swim:false})
 for(let i=0;i<360;i++){
  world.tick()
  world.action(p,{type:'expedition',op:'move',...at,yaw:0,pitch:0,depth:e.tide>1.7?.62:0})
  if(e.flooded&&e.open>w.time)assert.ok(p.travel.swim&&p.travel.depth>.32)
 }
 assert.ok(e.beat>=3&&!e.tide)
 assert.ok(!p.travel.swim&&!p.travel.tide)
 assert.equal(p.travel.y,ringFloor(at.x,at.z))
})

test('the submerged bell answers only in night fog',()=>{
 const world=new World(),{w}=world,home=dens.drowned
 const people=['one','two'].map(k=>{
  const p=world.add(k,k)
  p.travel={x:bell.x,z:bell.z,y:-2.46,depth:1.87,swim:true,steps:0,pitch:0,yaw:0}
  return p
 })
 const [p]=people,ring=()=>world.action(p,{type:'blood',bell:true}),guardian=()=>w.province.tracks['den:drowned/0']
 w.time=450;world.tick();ring();assert.ok(!guardian())
 w.time=1700;ring();assert.ok(!guardian())
 w.time=2211
 assert.ok(fogAt(w.time,home.x,home.z).inside>.42)
 assert.ok(world.atlas.height(home.x,home.z)<-13)
 ring()
 const e=guardian()
 assert.ok(e)
})

test('a pair can follow the tide and strike from both water and stone',()=>{
 const {e,crew:people}=play('drowned')
 assert.equal(e.hp,0)
 assert.ok(e.dived&&e.stood)
 for(const o of people){
  assert.ok(Number.isFinite(ringFloor(o.travel.x,o.travel.z)))
  assert.ok(o.gifts.deepcurrent)
  assert.ok(o.goods.nsteel+o.held.nsteel>=4)
 }
})

import {below} from '../server/skyWatch.js'
import {tickWaterMeetings,waterMeetings} from '../server/waterMeetings.js'
import {meetingAt,knocking} from '../shared/waterMeetings.js'
import {thrownBack} from '../server/boarders.js'
function crossing(rep=0,t=1700,n=1){
 const world=new World(),{w,waterMeetings:st}=world
 const members=Array.from({length:n},(_,i)=>world.add('sail'+i,'sail'+i)),p=members[0],b=p.ship
 w.time=t
 Object.assign(b,{active:true,port:'',yard:false,anchor:false,x:20700,z:-3400,yaw:0,speed:1.3})
 for(const o of members){
  o.travel=null;o.ship=b;o.standing.gral=rep;st.newUntil.delete(o.id)
 }
 st.rng=()=>.03;st.sea=()=>.2
 b.goods.fish=4
 const v={...b,p,key:'S:'+b.id,isShip:true,members}
 const start=()=>below(world,v,st)
 const tick=(n=1)=>{while(n-->0){w.time+=.1;tickWaterMeetings(world)}}
 const current=()=>waterMeetings(world)[0]
 return {world,w,p,b,start,tick,current,members}
}
test('a quiet stretch of deep water brings a slow boat company, and welcome keeps the hooks down',()=>{
 for(const [standing,t] of [[0,360],[26,1700]]){
  const {tick,current,w,b}=crossing(standing,t)
  const hp=b.hp
  tick(186)
  assert.equal(current()?.kind,'sturgeon')
  assert.ok(Math.abs(meetingAt(current(),w.time+5).x-b.x)<7)
  tick(260)
  assert.ok(!current())
  assert.equal(b.hp,hp)
 }
})
test('the knock stays answerable for the whole watch after the notice fades',()=>{
 const {start,tick,current,members:[p,o],w}=crossing(-40,1700,2)
 assert.ok(start());tick(115)
 const view={time:w.time,meetings:[current()]}
 for(const who of [p,o])assert.equal(knocking(view,who.id)?.id,current().id)
 assert.equal(knocking(view,-1),undefined)
 tick(10)
 assert.equal(knocking({...view,time:w.time},p.id),undefined)
 assert.equal(knocking({...view,meetings:[current()]},o.id),undefined)
})

test('the whole watch hears the answer once, from either hand on board',()=>{
 for(const food of [true,false]){
  const {world,start,tick,current,members:[p,o]}=crossing(-40,1700,2)
  assert.ok(start());tick(115)
  const give=()=>world.action(o,{type:'meeting',id:current().id,food})
  give();give()
  tick(55)
  assert.equal(o.goods.food,food?3:4)
  assert.equal(p.standing.gral,food?-35:-38)
  assert.equal(o.standing.gral,p.standing.gral)
  assert.equal(o.travel,null)
 }
})
test('cutters leave the last meal, the hold and sleeping sailors alone',()=>{
 for(const how of ['cut','last','still','claim','escape']){
  const {world,start,tick,p,b,w}=crossing()
  if(how==='last')b.goods.fish=1
  assert.ok(start());tick(110);b.anchor=true
  if(how==='still')world.still.add(p.id)
  if(how==='claim')w.province.holds=[{x:b.x-390,z:b.z}]
  if(how==='escape')b.x+=50
  tick(30)
  assert.equal(b.anchor,!['cut','last'].includes(how))
  assert.equal(b.goods.fish,how==='last'?1:how==='cut'?3:4)
 }
})
test('the pike and the sturgeon both release on a fixed line with time to turn',()=>{
 for(const seq of [0,1]){
  const {world,start,tick,current,b,w}=crossing(-40,1700,2)
  world.waterMeetings.seq=seq
  assert.equal(start().pike,!seq)
  tick(123)
  const {mark,strike}=current(),hp=b.hp
  assert.ok(strike>w.time+3)
  b.x+=8
  tick(41)
  assert.equal(current().mark.x,mark.x)
  assert.equal(b.hp,hp)
  assert.equal(current().state,'leave')
 }
})
test('the drover holds the mark, a brace or a turn saves the deck, and hooks use the ordinary deck fight',()=>{
 for(const how of ['turn','brace','fight','loss','still']){
  const {world,start,tick,current,p,w,b}=crossing(-40)
  assert.ok(start());tick(123)
  assert.equal(current().state,'ram')
  if(how==='turn')b.x+=8
  if(how==='brace')b.brace=9
  if(how==='still')world.still.add(p.id)
  tick(41)
  const raiders=()=>w.province.enemies.filter(e=>e.keel===b.id)
  if(!['fight','loss'].includes(how)){
   assert.ok(!raiders().length&&!p.travel);continue
  }
  assert.equal(p.travel.deck.visitor,b.id)
  assert.ok(raiders().length===2&&raiders().every(e=>!e.gun&&e.people==='gral'))
  for(let i=0;i<35;i++)world.tick()
  assert.ok(raiders().some(e=>e.target===p.id||e.walk||e.wind))
  const count=b.crew
  if(how==='loss')thrownBack(world,p)
  else for(const o of raiders())o.hp=0
  world.tick()
  assert.ok(!p.travel&&!raiders().length)
  assert.equal(b.crew,count)
  assert.ok(b.active&&b.hp>0)
 }
})

import {navyAction} from '../server/navy.js'
test('the helm can land a real bolt and a broadside on the exposed flank',()=>{
 for(const bank of ['deck','right']){
  const {world,b,e,tick,people:[p]}=water(1,true)
  tick(63)
  const foe=e()
  Object.assign(foe,{x:b.x+(bank==='right'?36:0),z:b.z-(bank==='deck'?36:0),yaw:0,y:.12,caught:world.w.time+5})
  navyAction(world,p,{op:'fire',bank,target:{x:foe.x,z:foe.z}})
  assert.ok(world.w.fleet.shots.some(o=>o.id===b.id))
  tick(8)
  assert.ok(foe.hp<foe.maxHp,bank)
 }
})

import {castMember} from '../shared/cast.js'
import {buildTalk} from '../shared/settle/kit.js'
import {choices} from '../shared/talk.js'
test('Uruul gives directions until the Warden bows, and recalls him afterwards',()=>{
 const site={id:'white',town:true},role={id:'court',...castMember('white','court')}
 const talk=buildTalk(site,role)
 for(const done of [false,true]){
  const ask=choices(site,{id:role.id,talk},'first',{gifts:{deepcurrent:done}},{province:{}}).filter(o=>o.say.includes('rings'))
  assert.equal(ask.length,1)
  assert.match(talk.nodes[ask[0].to].line,done?/breakfast/:/bell/)
 }
})

test('two sailors can stand their own deck together and both receive the salute',()=>{
 const {start,tick,members,w,world,b}=crossing(-25,1700,2)
 assert.ok(start());tick(162)
 world.tick()
 const [a,c]=members.map(p=>p.travel.deck)
 assert.equal(a.id,c.id)
 assert.ok(Math.hypot(a.x-c.x,a.z-c.z)>.85)
 for(const e of w.province.enemies)if(e.keel===b.id)e.hp=0
 world.tick()
 for(const p of members){assert.ok(!p.travel);assert.equal(p.standing.gral,-22)}
})
