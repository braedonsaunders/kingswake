import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from '../server/world.js'
import {notice,occupy} from '../server/outlaws.js'
import {outlawOps} from '../server/combat.js'
import {campSite,takings,leader} from '../shared/outlaws.js'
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
 const spot={...relief}
 occupy(a,c,[],outlawOps);assert.equal(distance(spot,relief),0)
})
