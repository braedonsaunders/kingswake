import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {byRoad} from '../shared/marches.js'
import {nearbyGrove} from '../shared/grove.js'
import {setRank,choose} from '../shared/growth.js'
import {gravity} from '../shared/combat.js'

function field(){
 const camp=byRoad.get('road-ash'),x=camp.x+9,z=camp.z+9
 const world=new World(),p=world.add('test','Test'),w=world.w.province
 for(const n of nearbyGrove(world.atlas.source,x,z,30))w.felled[n.id]=-1
 Object.assign(w.encounters[camp.id],{spawned:true,looted:false,cleared:true})
 p.tool='sword';p.district=''
 const y=world.atlas.height(x,z)
 p.travel={x,y,z,yaw:0,pitch:0,steps:0}
 world.tick()
 const game=world.marches,s=game.combat.stances.get(p.id)
 const e={id:++world.w.serial,hp:300,wild:true,kind:'vanguard',group:camp.id,x,z:z-1.7,y,angle:Math.PI,wind:0,beat:0,walk:0,next:w.time+20,rooted:w.time+20}
 w.enemies.push(e)
 const action=move=>world.action(p,{type:'combat',move,zone:'right',right:0,fwd:-1})
 const advance=n=>{while(n--)world.tick()}
 return {world,game,w,p,s,e,action,advance}
}

test('Loose wrist keeps the chain through a dodge, Narrow miss keeps it on empty air',()=>{
 for(const rank of [1,20,75]){
  const {p,s,e,action,advance}=field()
  setRank(p,'oneHanded',rank)
  if(rank===75)choose(p,'narrowMiss')
  e.z=p.travel.z+3
  action('attack');advance(3)
  assert.equal(s.step,rank===75?1:0)
  assert.ok(!p.growth.xp.blade)
  s.step=p.chain=2
  action('dodge')
  assert.equal(s.step,rank>=20?2:0)
 }
})
test('a bleeding knight can still stop the second cut until Bind',()=>{
 for(const n of [59,60]){
  const {p,s,w,e,action,advance}=field()
  setRank(p,'blade',n)
  s.last=w.time-.48;s.step=1
  e.guard=true;e.bleed={until:w.time+2,at:w.time+1,by:p.id}
  action('attack');advance(3)
  assert.equal(e.hp<300,n===60)
 }
})
test('a hammer counter gains a second hammer’s weight',()=>{
 const strike=n=>{
  const {w,p,e,action,advance}=field()
  p.gear.maul=1;p.tool='maul'
  setRank(p,'hammer',n)
  e.open=w.time+2
  action('heavy');advance(8)
  return 300-e.hp
 }
 const before=strike(89)
 // The same blow with the weight of another, before the foe's dress takes its share.
 assert.ok(before>0&&strike(90)>before*1.4)
})
test('a clean parry returns damage with Return stroke',()=>{
 for(const n of [19,20]){
  const {p,s,e,game,w,advance}=field()
  setRank(p,'block',n)
  s.guard=p.guard=true
  s.guardAt=w.time-.18
  game.combat.contacts.push({p:p.travel,e,move:'cut',damage:18,front:1,time:w.time,from:e})
  advance(1)
  assert.equal(p.hp,100)
  assert.equal(e.hp<300,n===20)
 }
})
test('only trained and aimed arrows pierce a helmet, and the long shot adds its force',()=>{
 const shoot=(n,focused=true,body=false)=>{
  const {game,p,e,w,advance}=field(),q=p.travel
  setRank(p,'marksman',n)
  e.z=q.z-16
  e.y=game.t.height(e.x,e.z)
  if(body){e.guard=true;e.bleed={at:w.time+1,until:w.time+2,by:p.id}}
  const t=.5,pos={x:q.x,y:q.y+1.61,z:q.z}
  const v={x:0,y:(e.y+(body?1:1.68)-pos.y)/t+gravity*t/2,z:-16/t}
  game.combat.shots.push({id:1,source:q,pos,v,life:1,t:0,damage:30,arrow:'plain',focused})
  advance(6)
  return 300-e.hp
 }
 assert.equal(shoot(9),30)
 assert.equal(shoot(10,false),30)
 assert.equal(shoot(10),53)
 assert.equal(shoot(100),83)
 assert.equal(shoot(59,true,true),0)
 assert.equal(shoot(60,true,true),30)
})
test('Point up permits an earlier switch, Close watch permits one at the last instant',()=>{
 for(const [tree,n,lead] of [['oneHanded',45,.19],['dualWield',75,.025]]){
  for(const learned of [false,true]){
   const {world,p,game,action}=field()
   setRank(p,tree,learned?n:n-1)
   if(tree==='dualWield'){
    p.gear.knife=1;p.belt=['sword','knife']
    assert.equal(choose(p,'twinWatch'),learned)
   }
   action('heavy')
   const [cut]=game.combat.cuts
   world.w.time=cut.at-lead
   world.action(p,{type:'combat',move:'feint',zone:'left'})
   assert.equal(cut.zone,learned?'left':'right',tree)
   assert.equal(!!cut.changed,learned)
  }
 }
})
test('the heavy palm opens a matched guard, while the knuckle draws blood',()=>{
 for(const palm of [false,true]){
  const {p,e,w,action,advance}=field()
  setRank(p,'unarmed',75)
  assert.ok(choose(p,palm?'fistPalm':'fistKnuckle'))
  p.tool='hands';e.z=p.travel.z-.95;e.guard=true;e.zone='right'
  action('heavy');advance(4)
  assert.ok(e.hp<300)
  assert.equal(e.open>w.time,palm)
  assert.equal(!!e.bleed,!palm)
 }
})
