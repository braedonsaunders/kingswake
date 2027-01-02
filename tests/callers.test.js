import {boatTargets,crewAfloat} from '../server/getaway.js'
// The nights of a town: a bear that can be talked out of it, and two thieves
// who can be run down before they reach their boat.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {tickHolds,hearths} from '../server/holds.js'
import {recover} from '../server/callers.js'
import {outpostError} from '../shared/lakeside.js'
import {whereIs,DAY,span} from '../shared/holds.js'
import {homes} from '../shared/homes.js'
import {matterById} from '../shared/townLife.js'
const X=-18350,Z=2231,{sin,cos,PI,round,hypot}=Math
function town(o={}){
 const heard=[],world=new World(undefined,m=>heard.push(m)),p=world.add('k','Tester'),v=world.w.province
 p.ship.active=false;p.travel={x:X,z:Z+8,y:world.atlas.height(X,Z+8),yaw:0,pitch:0,steps:0}
 p.goods.wood=2
 const plan=(kind,x,z,r=0)=>{p.travel.x=x+7;p.travel.z=z;const n=v.builds.length;world.action(p,{type:'expedition',op:'plan',kind,x,z,r});return v.builds.length>n?v.builds.at(-1):null}
 const place=kind=>{for(let r=6;r<44;r+=2)for(let i=0;i<24;i++)for(let k=0;k<4;k++){const b={kind,x:round(X+r*sin(i*PI/12)),z:round(Z+r*cos(i*PI/12)),r:k};if(!outpostError(v,world.atlas,b)){const q=plan(kind,b.x,b.z,b.r);if(q){q.done=true;q.count=q.total;q.paid={...q.cost};return q}}}}
 const run=(s,until)=>{for(let i=0;i<s*10;i++){world.w.time=round((world.w.time+.1)*10)/10;tickHolds(world);if(until?.())return true}return false}
 plan('camp',X,Z);const h=v.holds[0],d=v.hearths[h.id];Object.assign(d.stock,{wood:80,stone:60,food:40,ore:6,gold:40});h.grade=2;for(const k of ['store','cabin','cabin','cabin',...(o.tower?['watchtower']:[])])assert.ok(place(k),k)
 run(260,()=>d.folk.length>=2);d.next=1e9;while(d.folk.length<4)d.folk.push({...d.folk[0],id:900+d.folk.length,n:'Extra Hand'+d.folk.length,j:0,h:0})
 if(o.tower){const b=v.builds.find(b=>b.kind==='watchtower');Object.assign(d.folk[3],{j:b.id,own:0})}
 // To an evening on which something is due.
 const night=(kind)=>{const s=span(world.w.time);world.w.time+=((1500-s)+DAY)%DAY+DAY;d.callAt=world.w.time;d.boat=null;d.matter=null;delete d.court;if(kind==='thieves'){d.bear={n:3,pact:'high'};d.robbed=0}d.due=kind||'bear';Object.assign(d.stock,{wood:80,stone:60,food:40,ore:6,gold:40});Object.assign(p.travel,{x:X+3,z:Z+3})}
 return {world,heard,p,v,h,d,run,night,stock:d.stock,call:()=>hearths(world)[h.id].call,of:op=>heard.filter(m=>m.type==='hold'&&m.op===op),ev:e=>heard.filter(m=>m.op==='caller'&&m.ev===e)}
}
const at=(t,e)=>whereIs(e,t.world.w.time)
test('a bear comes for the food, stands up when shouted at, and leaves when it is told twice',()=>{
 const t=town();t.night();assert.ok(t.run(400,()=>t.call()?.k==='bear'),'nobody came')
 assert.ok(t.run(120,()=>t.call().who[0].st==='eat'));assert.ok(t.ev('bear').length===1)
 const b=at(t,t.call().who[0]);Object.assign(t.p.travel,{x:b.x+7,z:b.z})
 t.world.action(t.p,{type:'hold',op:'shoo',hold:t.h.id});assert.equal(t.call().who[0].st,'up')
 t.run(1);t.world.action(t.p,{type:'hold',op:'shoo',hold:t.h.id});t.run(.2);assert.equal(t.call().who[0].st,'go')
 assert.equal(t.d.bear.n,1);assert.ok(t.ev('fled')[0].named);assert.ok(t.run(60,()=>!t.call()));assert.ok(t.stock.food>=30);assert.ok(t.d.callAt>t.world.w.time+DAY)
 assert.ok(t.d.folk.every(q=>q.ups.some(u=>u.why==='The bear is gone')))
})
test('standing too close to it and saying nothing is a mistake',()=>{
 const t=town();t.night();t.run(400,()=>t.call()?.who[0]?.st==='eat');const b=at(t,t.call().who[0]);Object.assign(t.p.travel,{x:b.x+1.4,z:b.z})
 t.world.action(t.p,{type:'hold',op:'shoo',hold:t.h.id});t.run(3.4);assert.equal(t.p.hp,82);assert.equal(t.call().who[0].st,'eat')
})
test('left to it, the town comes out with its pans, and never loses more than it can bear',()=>{
 const t=town();t.night();t.run(400,()=>t.call()?.who[0]?.st==='eat');Object.assign(t.p.travel,{x:X-40,z:Z-20});const was=t.stock.food
 assert.ok(t.run(4+90,()=>t.d.folk.some(q=>q.a==='pans')),'nobody came out')
 assert.ok(t.run(120,()=>!t.call()));assert.ok(was-t.stock.food<=15);assert.ok(t.d.folk.every(q=>Number.isFinite(q.x)))
})
test('two thieves row in, take what there is most of, and row away with it',()=>{
 const t=town();t.night('thieves');assert.ok(t.run(200,()=>t.d.boat?.k==='thief'),'nobody came');Object.assign(t.p.travel,{x:X-80,z:Z-30})
 assert.ok(t.run(300,()=>t.call()?.who.length===2));assert.ok(t.run(200,()=>t.ev('away').length));assert.ok(!t.d.loot);assert.ok(t.run(560,()=>!t.call()))
 assert.ok(t.ev('none').length);assert.ok(Object.values(t.d.loot).reduce((a,b)=>a+b,0)>=8);assert.ok(t.run(200,()=>!t.d.boat))
 const wood=t.stock.wood;assert.match(recover(t.world),/timber/);assert.ok(t.stock.wood>wood);assert.equal(t.d.loot,undefined);assert.equal(recover(t.world),'')
})
test('and go home with nothing if they are run down',()=>{
 const t=town();t.night('thieves');t.run(200,()=>t.d.boat?.k==='thief');Object.assign(t.p.travel,{x:X-80,z:Z-30});const had=()=>['wood','stone','food'].map(k=>t.stock[k]).join()
 t.run(300,()=>t.call()?.who.some(e=>e.load));const full=t.stock.gold
 for(const id of ['t1','t2']){assert.ok(t.run(30,()=>{const e=t.call()?.who.find(e=>e.id===id);if(!e)return true;const w=at(t,e);Object.assign(t.p.travel,{x:w.x+.3,z:w.z});return e.st==='down'}),id);assert.ok(t.of('nabbed').some(m=>m.q===id))}
 assert.ok(t.run(120,()=>!t.call()));assert.equal(t.ev('both').length,1);assert.equal(t.stock.gold,full+12);assert.equal(t.d.loot,undefined);assert.ok(had())
})
test('a guard in the tower sees them first, and does something about it',()=>{
 const t=town({tower:true});t.night('thieves');t.run(200,()=>t.d.boat?.k==='thief');Object.assign(t.p.travel,{x:X-60,z:Z-20})
 assert.ok(t.run(200,()=>t.ev('bell').length));assert.equal(t.call().who.length,0);assert.ok(t.run(400,()=>!t.call()));assert.ok(t.of('nabbed').some(m=>m.by===0),'nobody was caught')
})
test('when nobody is at home there is only something to read about at breakfast',()=>{
 const t=town();t.night();Object.assign(t.p.travel,{x:X-900,z:Z});t.d.dawn=0;const was=t.stock.food;assert.ok(t.run(1000,()=>t.of('dawn').some(m=>m.news.some(n=>/footprint/.test(n)))));assert.ok(t.stock.food<was);assert.equal(t.call(),null)
 const g=town({tower:true});g.night();Object.assign(g.p.travel,{x:X-900,z:Z});assert.ok(g.run(1000,()=>g.of('dawn').some(m=>m.news.some(n=>/bell|tower/.test(n)))))
})
test('after the second time they want to know what is to be done about it',()=>{
 const t=town();t.d.bear={n:2};const s=span(t.world.w.time);t.world.w.time+=((1300-s)+DAY)%DAY;t.d.callAt=1e9;assert.ok(t.run(300,()=>t.d.matter?.id==='bear'))
 t.world.action(t.p,{type:'hold',op:'settle',hold:t.h.id,n:0});assert.equal(t.d.bear.pact,'fish');assert.ok(matterById.get('bear').only)
 t.night();assert.ok(t.run(300,()=>t.call()?.tame));assert.ok(t.run(220,()=>!t.call()));assert.ok(t.stock.food>30)
 // It has had its plate and does not come back for the larder that night, whatever else is due.
 t.d.callAt=t.world.w.time;assert.ok(!t.run(60,()=>t.call()?.k==='bear'),'the bear came back for the larder')
 assert.equal(t.d.bear.n,2)
 assert.ok(!JSON.stringify(t.v).includes('"nerve"'))
})
test('a child who has to make room for a new building goes back to playing, not to work',()=>{
 const t=town();t.d.callAt=1e12;const A=t.d.folk[0],k={id:7001,kid:1,n:'Wren Small',k:'lass',s:5,of:[A.id],x:X+4,z:Z+4,at:t.world.w.time,a:'idle',c:0};(t.d.kids??=[]).push(k)
 const day=()=>{const s=span(t.world.w.time);if(s>500||s<150)t.world.w.time+=(300-s+DAY)%DAY};day();t.run(3)
 for(let n=0;n<4;n++){
  day();assert.ok(t.run(600,()=>k.a!=='sleep'&&!whereIs(k,t.world.w.time).walking))
  // The side wall goes up right where the child is standing.
  const b={id:++t.world.w.serial,kind:'cabin',x:k.x+homes.cabin.w/2-.1,z:k.z,y:t.world.atlas.height(k.x,k.z),r:0,done:true,count:1,total:1,paid:{}};t.v.builds.push(b)
  t.run(150,()=>{t.stock.wood=t.stock.stone=0;t.stock.food=40;assert.ok(!['chop','pick','hammer','saw','split','angle'].includes(k.a),'a child was put to work: '+k.a)})
  t.v.builds.splice(t.v.builds.indexOf(b),1);t.run(2)
 }
})
test('children come with their people, play tag, sleep at home and leave when they do',()=>{
 const t=town();t.d.callAt=1e12;for(const q of t.d.folk)q.h||=t.v.builds.find(b=>b.kind==='cabin').id
 // Which morning it is, is up to them. Ten days is nearly always enough; sixty is.
 assert.ok(t.run(144000,()=>{t.stock.food=40;t.stock.wood=80;return t.d.kids?.length}),'no children');const k=t.d.kids[0];assert.ok(k.kid&&t.d.folk.some(q=>k.of.includes(q.id)));assert.ok(t.d.log.some(l=>l[1].includes(k.n.split(' ')[0])))
 t.run(2400,()=>span(t.world.w.time)>150&&span(t.world.w.time)<500);t.run(4)
 const go=()=>{t.run(600,()=>k.a!=='sleep');const o=whereIs(k,t.world.w.time);Object.assign(t.p.travel,{x:o.x+1,z:o.z+1});t.world.action(t.p,{type:'hold',op:'tag',hold:t.h.id,id:k.id})}
 go();assert.ok(k.tag);const gold=t.stock.gold;t.run(4);assert.ok(t.run(30,()=>{const o=whereIs(k,t.world.w.time);Object.assign(t.p.travel,{x:o.x+.4,z:o.z});return !k.tag}));assert.equal(t.of('tag').at(-1).ev,'caught');assert.ok(t.stock.gold>=gold+1)
 t.run(6);go();assert.ok(k.tag);Object.assign(t.p.travel,{x:X-30,z:Z-20});assert.ok(t.run(60,()=>!k.tag));assert.equal(t.of('tag').at(-1).ev,'away')
 assert.ok(t.run(2400,()=>k.a==='sleep'&&k.in),'never went to bed');assert.ok(Math.hypot(k.x-t.h.x,k.z-t.h.z)<70)
 const saved=JSON.parse(JSON.stringify(t.world.save())),again=new World(saved,()=>{});again.add('k','Tester');for(let i=0;i<50;i++){again.w.time+=.1;tickHolds(again)}assert.equal(again.w.province.hearths[t.h.id].kids[0].n,k.n)
 t.d.folk=t.d.folk.filter(q=>!k.of.includes(q.id));t.v.hearths[t.h.id].folk=t.d.folk;assert.ok(t.run(3000,()=>!t.d.kids.includes(k)))
})
test('a short store gets advance warning and the bear leaves a meal for each neighbour',()=>{
 const t=town();t.night();t.stock.food=8
 assert.ok(t.run(300,()=>t.call()?.k==='bear'))
 Object.assign(t.p.travel,{x:X+75,z:Z})
 assert.ok(t.run(140,()=>t.ev('bear').length))
 const warned=t.world.w.time
 assert.ok(t.call().said)
 assert.ok(t.run(90,()=>t.call()?.who[0].st==='eat'))
 assert.ok(t.world.w.time-warned>=11.5)
 assert.ok(t.run(40,()=>t.ev('fed').length))
 assert.ok(t.ev('fed')[0].took<=2)
 assert.equal(t.ev('bear').length,1)
})
test('a returning bear still leaves on the second well timed bang',()=>{
 const t=town();t.night();t.d.bear={n:5,pact:'pans'}
 assert.ok(t.run(400,()=>t.call()?.who[0]?.st==='eat'))
 const b=at(t,t.call().who[0]);Object.assign(t.p.travel,{x:b.x+8,z:b.z})
 const bang=()=>t.world.action(t.p,{type:'hold',op:'shoo',hold:t.h.id})
 bang();bang();assert.equal(t.call().who[0].st,'up')
 t.run(1);bang();assert.equal(t.call().who[0].st,'go')
 assert.equal(t.ev('fled')[0].took,0)
})

test('one early bang pauses the bear on its path, out of reach of the store',()=>{
 const t=town();t.night()
 assert.ok(t.run(300,()=>t.call()?.k==='bear'))
 t.run(1)
 const b=at(t,t.call().who[0]);Object.assign(t.p.travel,{x:b.x+8,z:b.z})
 t.world.action(t.p,{type:'hold',op:'shoo',hold:t.h.id})
 assert.equal(t.call().who[0].st,'up')
 t.run(7)
 const e=t.call().who[0]
 assert.equal(e.st,'come')
 assert.ok(hypot(at(t,e).x-b.x,at(t,e).z-b.z)<8)
 assert.ok(t.run(120,()=>t.call()?.who[0].st==='eat'))
})
test('both Magpies can be struck in every part of a theft and stay down',()=>{
 const t=town(),{world,p}=t
 t.night('thieves');assert.ok(t.run(200,()=>t.d.boat?.k==='thief'))
 Object.assign(p.travel,{x:X-80,z:Z-30})
 assert.ok(t.run(240,()=>t.call()?.who.length===2))
 const party=crewAfloat(world,t).foot
 assert.equal(party.length,2)
 for(const m of party){
  for(const state of ['sneak','take','carry','run','down','free']){
   m.s_=state
   const e=boatTargets(world,p.travel).find(o=>o.id===m.actor),hp=m.hp
   world.marches.strike(e,p,2);assert.equal(m.hp,hp-2,state)
  }
  world.marches.strike(boatTargets(world,p.travel).find(o=>o.id===m.actor),p,90)
  assert.equal(m.s_,'fallen')
 }
 assert.ok(Object.values(p.standing).some(n=>n<0))
 assert.ok(t.run(2,()=>!t.call()));assert.ok(!crewAfloat(world,t).men.length)
})
