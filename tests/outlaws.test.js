import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from '../server/world.js'
import {notice,occupy,ignite,cutRope} from '../server/outlaws.js'
import {outlawOps} from '../server/combat.js'
import {byRoad} from '../shared/marches.js'
import {blockedBy,campSite,takings,leader} from '../shared/outlaws.js'
import {ports} from '../shared/harbors.js'
import {campPoint} from '../shared/combat.js'
import {distance} from '../shared/rules.js'
import {DAY} from '../shared/skies.js'

const trial=campSite(['trial',0,'Trial','See the sentry','Purse','cloth','bandit outrider bandit',[],[[1,4,0,6],[5,2,6,4]]],[-20842,-1263,-.7211,10],ports)
function field(){
 const w=new World(),p=w.add('test','Traveller'),a=w.marches,c=trial
 const q=p.travel={...campPoint(c,0,13),id:p.id,yaw:-c.facing,hp:100}
 q.y=a.t.height(q.x,q.z)
 w.w.time=700
 const s=a.w.encounters[c.id]={}
 const step=()=>{w.w.time+=.1;occupy(a,c,[q],{...outlawOps,ground:(a,x,z)=>({x,z,y:a.t.height(x,z)}),fight:()=>{}})}
 step()
 return {w,p,q,c,s,step,a}
}
test('a sentry needs light, an open line and a facing. A gun carries through cover',()=>{
 const e={x:0,z:0,angle:0},q={x:0,z:-23}
 const sees=(now=700,rain=0,clear=true)=>notice(e,q,now,rain,()=>clear)
 assert.ok(sees());assert.ok(!sees(1700));assert.ok(!sees(700,1));assert.ok(!sees(700,0,false))
 q.posture=1;assert.ok(!sees());q.posture=0
 q.z=7;assert.ok(!sees());q.moving=700;assert.ok(sees())
 q.z=65;q.gunAt=700;assert.ok(sees(700,0,false));assert.ok(!sees(702))
})
test('stopping the runner keeps the reserve away. A single chest survives a reload, then a new crew returns',()=>{
 const {w,p,q,c,s,a,step}=field()
 assert.ok(s.runner)
 const e=a.w.enemies.find(e=>e.id===s.runner)
 a.strike(e,{ally:true},e.hp)
 step();assert.ok(s.silent)
 for(const o of a.w.enemies)if(o.hp)a.strike(o,{ally:true},o.hp)
 step();assert.ok(s.cleared&&!s.rang&&!s.looted)
 const gold=p.gold
 Object.assign(q,{x:c.x,z:c.z,y:a.t.height(c.x,c.z)})
 w.w.time+=2;step();step()
 assert.ok(s.looted&&p.gold===gold+takings(c).marks)
 assert.ok(a.w.loot.length>=2)
 const copy=new World(JSON.parse(JSON.stringify(w.save())))
 const state=copy.w.province.encounters[c.id]
 assert.ok(state.looted)
 copy.w.time+=4*DAY
 occupy(copy.marches,c,[q],outlawOps);assert.ok(state.looted)
 occupy(copy.marches,c,[],outlawOps)
 const next=copy.w.province.encounters[c.id]
 assert.ok(!next.cleared&&next.round===1)
 assert.notEqual(leader(c),leader(c,1));assert.notDeepEqual(takings(c),takings(c,1))
})
test('a living runner pulls the rope before any reserve can start',()=>{
 const {c,s,w,q,a,step}=field()
 const runner=a.w.enemies.find(e=>e.id===s.runner)
 Object.assign(runner,campPoint(c,...c.bell))
 for(let i=0;i<11;i++)step()
 assert.ok(!s.rang)
 for(let i=0;i<8;i++)step()
 assert.ok(s.rang&&s.due>w.w.time)
 for(let i=0;i<36;i++)step()
 const relief=a.w.enemies.find(e=>e.relief)
 assert.ok(relief&&distance(q,relief)>45)
 assert.equal(s.ringer,runner.name)
 assert.equal(s.entries.length,s.sent)
 const spot={...relief}
 occupy(a,c,[],outlawOps);assert.equal(distance(spot,relief),0)
})

import {hideouts} from '../shared/marches.js'
import {landPlaces} from '../shared/landPlaces.js'
import {reserveAt} from '../shared/reserves.js'
import {stockAt} from '../shared/transport.js'
test('every post is on open ground and the whole clearing is outside protected ground and away from stops',()=>{
 const a=new World().marches,bear={x:-19638,z:-774}
 assert.equal(hideouts.filter(c=>!c.size&&distance(c,bear)<1500).length,2)
 for(const c of hideouts){
  const n=c.members.length,r=c.kind==='toll'?22:c.radius
  assert.ok(n>=[2,6,12][c.size]&&n<=[4,12,20][c.size])
  assert.ok(c.posts.length>=n-c.reserve)
  assert.ok(distance(c,bear)>400+r&&landPlaces.every(o=>distance(c,o)>40+r),c.id)
  for(let i=-r;i<=r;i+=2)for(let j=-r;j<=r;j+=2)assert.ok(!reserveAt(c.x+i,c.z+j),c.id)
  for(const [u,v,x=u,z=v] of [...c.posts,c.bell,...(c.dog?[c.dog]:[])])for(const q of [campPoint(c,u,v),campPoint(c,x,z)])
   assert.ok(outlawOps.ground(a,q.x,q.z),c.id+' '+[u,v,x,z])
 }
})
test('a stolen horse can be ridden away, only once',()=>{
 const {w,p,a,q}=field(),c=hideouts.find(c=>c.kind==='horses')
 Object.assign(q,campPoint(c,0,26));q.y=a.t.height(q.x,q.z);p.district=''
 occupy(a,c,[q],outlawOps)
 const v=a.w.encounters[c.id].horses[0]
 Object.assign(q,{x:v.x,y:v.y,z:v.z+1})
 assert.ok(stockAt(w.w,q,5).includes(v))
 w.action(p,{type:'transport',op:'take',id:v.id})
 assert.ok(p.travel.ride)
 assert.ok(!stockAt(w.w,q,5).includes(v))
})

import {walkable} from '../shared/lakeside.js'
import {tickMarches} from '../server/marches.js'
test('the stockade is within reach of Bear Landing, and a player can cross the rope bridge',()=>{
 const c=hideouts.find(c=>c.kind==='crag'),a=new World().marches
 assert.ok(hideouts.some(o=>o.size===1&&distance(o,{x:-19638,z:-774})<4000))
 const q=campPoint(c,6,11.5)
 q.y=a.t.height(q.x,q.z)
 const base=q.y
 for(let v=11.25;v>=-11.5;v-=.25){
  const at=campPoint(c,6,v)
  assert.ok(walkable(a.t,q,at.x,at.z,a.w),'bridge '+v)
  Object.assign(q,at)
  if(v===0)assert.ok(q.y>base+2)
 }
 assert.ok(Math.abs(q.y-base)<.5)
})
test('a ball hitting the powder kegs clears the obstruction, harms the nearby crew and cannot detonate twice',()=>{
 const c=hideouts.find(c=>c.kind==='quarry'),{w,p,q,a}=field()
 Object.assign(q,campPoint(c,4,24));q.y=a.t.height(q.x,q.z);p.district=''
 occupy(a,c,[q],outlawOps)
 const s=a.w.encounters[c.id],at=campPoint(c,4,4)
 assert.ok(s.spawned&&!outlawOps.ground(a,at.x,at.z))
 const victim=a.w.enemies.find(e=>e.group===c.id&&e.index===2)
 const hp=victim.hp
 const start=campPoint(c,9,3)
 Object.assign(q,start,{y:a.t.height(start.x,start.z)})
 q.yaw=Math.atan2(at.x-q.x,q.z-at.z);q.pitch=Math.atan2(a.t.height(at.x,at.z)-q.y-1,distance(q,at))
 p.tool='repeater';p.gear.repeater=2;p.loaded={repeater:5};p.aim=true
 w.action(p,{type:'combat',move:'attack',seed:341})
 w.w.time+=.1;tickMarches(w)
 assert.ok(s.blown&&outlawOps.ground(a,at.x,at.z))
 assert.ok(victim.hp<hp)
 const again=()=>assert.fail('powder already spent')
 ignite(a,q,{...at,y:a.t.height(at.x,at.z)+.5},again,again)
})

test('the squads stay separate until warned and the strongroom pays only after the captain falls',()=>{
 const forts=hideouts.filter(o=>o.size===2)
 assert.equal(forts.length,5)
 for(const c of forts){
  const {w,p,q,a}=field()
  const go=(x,z)=>{
   Object.assign(q,campPoint(c,x,z))
   q.y=a.t.height(q.x,q.z)
  }
  go(0,27);q.gunAt=w.w.time
  const step=()=>{w.w.time+=.1;occupy(a,c,[q],outlawOps)}
  step()
  const s=a.w.encounters[c.id],troop=a.w.enemies.filter(e=>e.group===c.id)
  const captain=troop.find(e=>e.command)
  assert.ok(captain&&captain.name===leader(c)&&!captain.target)
  assert.deepEqual(new Set(troop.map(e=>e.squad)),new Set(['gate','yard','vault']))
  assert.ok(troop.some(e=>e.target))
  assert.equal(captain.gun,c.kind==='keep'?'pistol':c.kind==='wreck'?'musket':undefined)
  for(const e of troop)if(e!==captain)a.strike(e,{ally:true},e.hp)
  go(0,-8);step()
  assert.ok(!s.cleared&&captain.target)
  a.strike(captain,{ally:true},captain.hp)
  go(0,1);step();w.w.time+=2;step()
  assert.ok(s.cleared&&!s.looted)
  const gold=p.gold,k=takings(c).weapon
  go(0,-10);step();step()
  assert.ok(s.looted&&p.gear[k]>=2&&p.gold===gold+takings(c).marks)
 }
})

import {pays} from '../shared/market.js'
import {cargoNames} from '../shared/goods.js'
test('each company has a different first leader, ammunition and something its harbour pays for',()=>{
 assert.equal(new Set(hideouts.map(c=>leader(c))).size,hideouts.length)
 for(const c of hideouts){
  const {goods}=takings(c)
  assert.ok(goods.shot&&goods.powder)
  assert.ok(Object.entries(goods).some(([k,n])=>k!=='shot'&&k!=='powder'&&pays({time:700},c.port.id,k,n)>0),c.id)
  for(let j=0;j<5;j++)for(const k of Object.keys(takings(c,j).goods))assert.ok(cargoNames[k],k)
 }
})

test('a cut before the pull ends the alarm even if the runner survives',()=>{
 const {a,c,s,q,step}=field(),at=campPoint(c,c.bell[0]-.78,c.bell[1])
 Object.assign(q,{x:at.x,z:at.z+1,y:a.t.height(at.x,at.z),yaw:Math.PI})
 assert.ok(!cutRope(a,q,2,()=>true,[c]))
 q.yaw=0
 assert.ok(!cutRope(a,q,2,()=>false,[c]))
 assert.ok(cutRope(a,q,2,()=>true,[c]))
 const runner=a.w.enemies.find(e=>e.id===s.runner)
 Object.assign(runner,at)
 for(let i=0;i<65;i++)step()
 assert.ok(s.cut&&s.silent&&!s.rang&&!s.sent&&runner.hp)
})

test('the reserve turns back when the entire watch has fallen after the bell',()=>{
 const {c,s,w,a,step}=field()
 const runner=a.w.enemies.find(e=>e.id===s.runner)
 Object.assign(runner,campPoint(c,...c.bell))
 for(let i=0;i<19;i++)step()
 assert.ok(s.rang&&s.due>w.w.time)
 for(const e of a.w.enemies)if(e.group===c.id)a.strike(e,{ally:true},e.hp)
 step();step()
 assert.ok(s.cleared&&!s.due&&!s.sent)
})

test('the short stockades at the Vault stop a chest-high shot and leave a path to the rope',()=>{
 const c=byRoad.get('den-keep')
 for(const [u,v] of [[1.6,20],[-3.6,7]]){
  assert.equal(blockedBy(c,u,v,1.42,true),'pale')
  assert.ok(!blockedBy(c,u,v,2.8,true))
  for(const side of [-1,1])assert.ok(!blockedBy(c,u+side*2.3,v,0,false))
 }
 for(let v=23;v>=3;v-=.25)assert.ok(!blockedBy(c,v>8?-1.85:-1.2,v,0,false),'blocked at '+v)
 for(let u=-1.2;u>=-5;u-=.25)assert.ok(!blockedBy(c,u,3,0,false),'blocked at '+u)
})
