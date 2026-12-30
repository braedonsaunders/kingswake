// The shared lake goes on when everybody has left it, and nobody is punished for that.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {homecoming} from '../server/homecoming.js'
import {raid} from '../server/raids.js'
import {tickHolds} from '../server/holds.js'
import {outpostError} from '../shared/lakeside.js'
const X=-18350,Z=2231,{sin,cos,PI,round,floor,min}=Math
function town(){
 const heard=[],world=new World(null,m=>heard.push(m)),p=world.add('k','Rowan'),v=world.w.province;world.standing=true
 p.ship.active=false;p.travel={x:X,z:Z+8,y:world.atlas.height(X,Z+8),yaw:0,pitch:0,steps:0}
 const stores=()=>Object.assign(v.hearths[v.holds[0].id].stock,{wood:60,stone:60,food:60,ore:20,gold:50});p.goods.wood=2
 const plan=(kind,x,z,r=0)=>{p.travel.x=x+7;p.travel.z=z;const n=v.builds.length;world.action(p,{type:'expedition',op:'plan',kind,x,z,r});return v.builds.length>n?v.builds.at(-1):null}
 const place=kind=>{for(let r=6;r<60;r+=2)for(let i=0;i<24;i++)for(let k=0;k<4;k++){const b={kind,x:round(X+r*sin(i*PI/12)),z:round(Z+r*cos(i*PI/12)),r:k};if(!outpostError(v,world.atlas,b)){const o=plan(kind,b.x,b.z,k);if(o)return o}}}
 plan('camp',X,Z);for(const k of ['store','cabin','cabin','cottage','fishery']){stores();const b=place(k);if(b){b.done=true;b.count=b.total;b.paid={...b.cost}}}
 p.travel.x=X;p.travel.z=Z+6
 const run=s=>{for(let i=0;i<s*10;i++)world.tick()}
 for(let i=0;i<2400&&(v.hearths[v.holds[0].id]?.folk.length||0)<6;i+=20){run(20);p.hp=p.food=100}
 return {world,p,v,heard,run,h:v.holds[0],d:v.hearths[v.holds[0].id],trouble:()=>heard.filter(m=>m.type==='hold'&&['raid','caller','left','matter'].includes(m.op))}
}
test('ten days with nobody there: nobody leaves, goes hungry or is raided, and the store is as full as it was',()=>{
 const {world,p,run,d,h,trouble,heard}=town();assert.ok(d.folk.length>3,'only '+d.folk.length)
 Object.assign(d.stock,{food:1,wood:3});d.raidAt=round(world.w.time+100);d.callAt=round(world.w.time+100);d.edge=40
 d.asks=[{id:1,q:d.folk[0].id,k:'sit',day:d.day||1,gold:2,text:'',hint:''}]
 const folk=d.folk.length,mood=min(...d.folk.map(q=>q.m)),grade=h.grade,gap=d.raidAt-world.w.time,t=world.w.time
 world.remove(p);heard.length=0;run(24000)
 assert.ok(world.w.time-t>23990,'the lake stood still');assert.deepEqual(trouble(),[])
 assert.ok(d.folk.length>=folk);assert.ok(min(...d.folk.map(q=>q.m))>=mood);assert.ok(d.stock.food>=1&&d.stock.wood>=3,JSON.stringify(d.stock))
 assert.ok(d.edge>=40);assert.equal(d.hungry,0);assert.equal(d.cold,0);assert.ok(d.asks.some(o=>o.id===1),'a favour ran out');assert.equal(h.grade,grade)
 assert.ok(Math.abs(d.raidAt-world.w.time-gap)<12,'they are at the door on the first evening')
})
test('a raid that nobody is left to see goes home, and gives back what it had',()=>{
 const {world,p,v,run,h,d}=town();h.grade=1;let c
 // The town's own record is only handed out while it is being run.
 const near=v.holds.map(o=>o.id);assert.ok(near.length)
 d.raidAt=world.w.time-1;d.next=1e9;d.boat=null;world.w.time=floor(world.w.time/2400)*2400+2400+700
 for(let i=0;i<9000&&!h.warning;i++){world.tick();p.hp=p.food=100}
 assert.ok(h.warning,'no letter came')
 world.w.time=h.warning.at
 for(let i=0;i<9000&&d.boat?.k!=='raid';i++){world.tick();p.hp=p.food=100}
 assert.equal(d.boat?.k,'raid','no raid came');run(20)
 world.remove(p);run(10);assert.ok(d.boat?.k!=='raid');assert.ok(!(v.enemies||[]).some(e=>e.group==='raid:'+h.id));assert.ok(d.raidAt>world.w.time)
})
test('a private voyage still waits for its people',()=>{
 const world=new World(),p=world.add('k','Rowan');world.remove(p);const t=world.w.time;for(let i=0;i<50;i++)world.tick();assert.equal(world.w.time,t)
})
test('whoever comes back is told who was here and what there is now, and nobody is told after a minute',()=>{
 const {world,p,v,h,d}=town(),w=world.w;world.remove(p);assert.equal(homecoming(world,world.add('k','Rowan')),null)
 world.remove(p);p.left.at-=5*36e5;const buddy=world.add('b','Buddy');d.stock.gold+=12;w.serial++
 v.builds.push({id:w.serial,kind:'cabin',x:X+80,z:Z,r:0,owner:buddy.id,done:true,paid:{},cost:{},count:1,total:1});d.log=[...(d.log||[]),[round(w.time)+1,'Two came to stay.','came']];w.time+=5000
 world.remove(buddy);const n=homecoming(world,world.add('k','Rowan'))
 assert.deepEqual(n.others,['Buddy']);assert.equal(n.hours,5);assert.equal(n.days,2);assert.ok(n.built.some(b=>b.by==='Buddy'));assert.equal(n.stock.gold,12);assert.ok(n.lines.some(l=>l.text==='Two came to stay.'&&l.at===h.name))
 assert.ok(!JSON.stringify(world.snap()).includes('"left":{'),'everybody is sent when somebody left')
})

test('the return letter puts the town with least food per person first',async()=>{
 const {whileAway}=await import('../src/homecoming.js')
 const {world,p,v,h,d}=town()
 d.stock.food=38
 v.holds.push({...h,id:9001,name:'A & B'})
 v.hearths[9001]={stock:{...d.stock,food:40},folk:Array(18)}
 world.remove(p)
 d.stock.food+=1
 const n=homecoming(world,p,p.left.at+48*36e5)
 assert.deepEqual(n.stores.map(o=>o.food),[40,39])
 assert.match(whileAway(n),/A &#38; B.*40 rations for 18 people/)
})
