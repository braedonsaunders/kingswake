import {test} from 'node:test'
import assert from 'node:assert/strict'
import {campObstacle} from '../shared/combat.js'
import {World} from './sailors.js'
import {fort,emplacements,boom,chest,blockedFort} from '../shared/islandFort.js'
import {offset,specs} from '../shared/navy.js'
import {navyAction,tickNavy} from '../server/navy.js'
import {guardBoom} from '../server/islandFort.js'
import {touching} from '../shared/fending.js'

function siege(){
 const g=new World(),p=g.add('pilot','Pilot'),s=p.ship,f=g.w.fleet
 g.w.time=700;p.shipless=false;p.travel=null;p.atYard=false
 Object.assign(s,offset(fort,-6,-150),{hull:'brig',yaw:fort.yaw+Math.PI,active:true,anchor:true,grace:1e8,ambush:1e8})
 s.crew=20;s.powder=true;s.fit.deck='falcon';s.hp=specs(s).hp
 g.helms.get(p.id).calm=0
 const run=n=>{for(let i=0;i<n;i++){g.w.time+=.1;tickNavy(g)}}
 run(1)
 const state=f.havens[fort.id]
 state.lost={0:true,1:true};f.enemies=[]
 return {g,p,s,f,run,state}
}
test('the fort keeps firing on the ship when a crewmate takes over a lost line',()=>{
 const {g,p,s,run,state}=siege(),b=g.add('crew','Crew')
 b.shipless=false;g.action(b,{type:'mate',op:'join',id:p.id})
 assert.equal(b.ship,s)
 const hp=s.hp
 run(10);g.remove(p,true);run(60)
 assert.ok(state.reload)
 assert.equal(s.hp,hp-22)
})
test('Batteries fire staggered rounds, then stop when the ship pulls away',()=>{
 const {s,run,state}=siege(),hp=s.hp
 run(36);assert.equal(s.hp,hp)
 run(23);assert.equal(s.hp,hp-22)
 run(30);assert.equal(s.hp,hp-44)
 Object.assign(s,offset(fort,0,-350))
 run(100);assert.ok(!state.reload);assert.equal(s.hp,hp-44)
})
test('A brig can shoot away the boom and silence each gun from the water',()=>{
 const {g,s,p,run,state}=siege()
 const closed=()=>{const list=[];guardBoom(g,boom,list);return !!touching(list,boom,specs(s),s.yaw)}
 assert.ok(closed())
 const shoot=(target,n)=>{
  for(let i=0;i<n;i++){
   navyAction(g,p,{op:'fire',bank:'deck',target})
   run(Math.ceil((s.ready.deck-g.w.time)*10)+1)
  }
 }
 shoot(boom,3)
 assert.ok(state.chain<=0&&!closed())
 for(const q of emplacements)shoot(q,4)
 assert.ok(state.guns.every(hp=>hp<=0))
 const hp=s.hp;run(100);assert.ok(hp>0&&s.hp===hp)
 const saved=new World(JSON.parse(JSON.stringify(g.save())))
 assert.deepEqual(saved.w.fleet.havens[fort.id].guns,state.guns)
})
test('The gate is open, the payroll locked until the guards fall, and the money paid only inside',()=>{
 const {g,p,run}=siege(),w=g.w.province,mark=w.encounters[fort.id]
 const wall=(x,z)=>{const q=offset(fort,x,z);return blockedFort(q.x,q.z,w)}
 assert.ok(wall(-9,.8)&&wall(-8,-9)&&!wall(-4.5,-9))
 const shot={...offset(fort,-9,.8),y:2.85}
 assert.ok(campObstacle(w,shot,g.atlas,true))
 p.travel={...fort,y:1.5}
 const gold=p.gold
 w.enemies=w.enemies.filter(o=>o.group!==fort.id)
 run(12);assert.ok(mark.cleared&&!mark.looted&&!wall(-9,.8)&&wall(-6,.8))
 assert.ok(!campObstacle(w,shot,g.atlas,true))
 Object.assign(p.travel,chest)
 run(15);assert.ok(mark.looted);assert.equal(p.gold,gold+fort.bounty)
})
