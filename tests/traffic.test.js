import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {around,localBoats,boatById,craft,day,laneBoats,whereAt} from '../shared/traffic.js'
import {boatCalls,boatPrices,barge,lines} from '../shared/afloat.js'
import {World} from './sailors.js'
import {harbourWalls} from '../tools/lib/harbour-walls.mjs'
const {hypot,abs,PI}=Math,chart=loadAtlas()
const local=time=>around(chart,time,-21800,900,3600)

test('the quay pass sees every local boat in the same order, without visiting scheduled lanes',()=>{
 for(const p of chart.ports){
  const all=around(chart,680,p.x,p.z,260)
  assert.deepEqual(localBoats(chart,680,p.x,p.z,260).map(o=>o.id),all.filter(o=>!o.quay&&!o.lane).map(o=>o.id),p.id)
 }
})
test('the lake is busy off every town and boats of every sort are out',()=>{
 for(const p of chart.ports){const n=around(chart,700,p.x,p.z,1100).filter(o=>{const q=whereAt(o,700);return hypot(q.x-p.x,q.z-p.z)<1100}).length;assert.ok(n>=5,p.id+' has '+n)}
 const kinds=new Set(laneBoats(chart).map(o=>o.k));for(const p of chart.ports)for(const o of around(chart,700,p.x,p.z,1800))kinds.add(o.k)
 for(const k of Object.keys(craft))assert.ok(kinds.has(k),'no '+k)
})
test('boats move like boats: no jumps, no spinning, never aground',()=>{
 const list=[...local(0).slice(),...laneBoats(chart).filter((o,i)=>i%5===0)],a={},b={};let bad=[]
 for(const o of list)for(const from of [90,1360,2270]){
  whereAt(o,from,a)
  for(let t=from+.5;t<from+60;t+=.5){
   whereAt(o,t,b);const d=hypot(b.x-a.x,b.z-a.z)/.5,turn=abs(((b.yaw-a.yaw)%(2*PI)+3*PI)%(2*PI)-PI)/.5
   if(d>craft[o.k].v*1.9+1)bad.push([o.k,o.id,t,'runs',d])
   if(turn>.6)bad.push([o.k,o.id,t,'spins',turn])
   Object.assign(a,b)
  }
  if(!(chart.height(a.x,a.z)<-.5))bad.push([o.k,o.id,from,'aground',chart.height(a.x,a.z)])
 }
 assert.deepEqual(bad.slice(0,5),[])
})
test('everybody works out the same boats, in whatever order they look',()=>{
 const ids=local(500).map(o=>o.id),other=loadAtlas()
 assert.equal(new Set(ids).size,ids.length)
 around(other,9,-14000,-4000,2000);const again=around(other,500,-21800,900,3600)
 assert.deepEqual(again.map(o=>o.id).sort(),ids.slice().sort())
 for(const o of again.slice(0,60)){const b=boatById(chart,o.id);assert.ok(b,'no boat '+o.id);assert.deepEqual(whereAt(o,777),whereAt(b,777))}
 for(const id of [NaN,'1',1e12,-5,null,{}])assert.equal(boatById(chart,id),null)
})
test('a rowing boat is at anchor at midnight and under way in the morning',()=>{
 const list=local(0).filter(o=>!o.lane&&!o.sails&&!o.stops.length);assert.ok(list.length>3)
 for(const o of list){const n=day*3+1900;assert.ok(whereAt(o,n).speed<.01);const a=whereAt(o,n),b=whereAt(o,n+30);assert.ok(hypot(a.x-b.x,a.z-b.z)<.01);assert.ok(whereAt(o,day*3+700).speed>.3)}
})
test('nothing can be bought off one boat and sold to the next for gain',()=>{
 const buy={},sell={};const see=prices=>{for(const [k,q] of Object.entries(prices||{})){buy[k]=Math.min(buy[k]??9,q.buy/q.n);if(q.sell)sell[k]=Math.max(sell[k]??0,q.sell/q.n)}}
 for(let s=0;s<40;s++)for(const k of ['pedlar','barge','raft']){const o={k,seed:s};see(boatPrices(o,barge(o)))}
 for(const k in sell)assert.ok(buy[k]>=sell[k],k+' '+buy[k]+' < '+sell[k])
})
test('hailing: near enough, one gift a day, news of somewhere new, and trade',()=>{
 const w=new World({seed:4}),p=w.add('one','Wayfarer'),out=[];w.w.time=700;const emit=w.emit;w.emit=e=>{out.push(e);return emit?.call(w,e)}
 const list=around(w.atlas,700,-21800,900,5000).slice(),beside=k=>{const o=list.find(o=>o.k===k),q=whereAt(o,w.w.time);Object.assign(p.ship,{active:true,x:q.x+20,z:q.z});p.travel=null;return o}
 const hail=o=>{out.length=0;w.action(p,{type:'hail',id:o.id});return out.find(e=>e.type==='hailed')}
 const punt=beside('punt'),food=p.goods.food;let e=hail(punt);assert.equal(e.only,p.id);assert.equal(p.goods.food,food+1);assert.equal(lines.punt[+e.line.split('-')[1]][0],e.text)
 e=hail(punt);assert.match(e.line,/^again/);assert.equal(p.goods.food,food+1)
 const packet=beside('packet');e=hail(packet);assert.ok(e.news);assert.ok(p.heard.includes(e.news))
 const raft=beside('raft');e=hail(raft);assert.ok(e.trade);p.gold=16;const wood=p.goods.wood
 w.action(p,{type:'swap',what:'wood',n:1,at:'boat',id:raft.id});assert.equal(p.goods.wood,wood+100);assert.equal(p.gold,1)
 w.action(p,{type:'swap',what:'wood',n:1,at:'boat',id:raft.id});assert.equal(p.goods.wood,wood+100)
 for(const bad of [{what:'gold',n:1},{what:'wood',n:-1e9},{what:'__proto__',n:1},{what:'wood',n:-1}])w.action(p,{type:'swap',at:'boat',id:raft.id,...bad});assert.equal(p.goods.wood,wood+100)
 p.ship.x+=900;assert.equal(hail(raft),undefined);w.action(p,{type:'swap',what:'wood',n:1,at:'boat',id:raft.id});assert.equal(p.gold,1)
 const snap=w.snap();assert.ok(!JSON.stringify(snap.players).includes('"hailed"'))
})
test('every call has its own name, so it can have its own recording',()=>{
 const all=boatCalls();assert.equal(new Set(all.map(c=>c.who+c.event)).size,all.length)
})
test('nothing afloat goes through a pier, a landing stage or a boat that is tied up',()=>{
 const walls=harbourWalls(chart),pos={},bad=[]
 // A city wharf is no harbour of the chart: tests/everyRoad.test.js calls there.
 for(const o of laneBoats(chart))for(const [id,half] of [[o.b,0],[o.a,o.P/2]].filter(([id])=>chart.ports.some(p=>p.id===id))){
  const w=walls(id),c=craft[o.k]
  for(let day=0;day<(o.k==='packet'?6:1);day++)for(let T=o.run-60;T<o.run+o.stay+60;T+=1.5){
   whereAt(o,half+T-o.start+day*o.P,pos)
   // Alongside, she is meant to touch.
   if(w.hits(pos,c,pos.head?0:.3,!!pos.head)){const l=w.d.local(pos.x,pos.z);bad.push([id,o.k,o.a+'>'+o.b,pos.head?'calling':'',l.x.toFixed(0),l.z.toFixed(0),(T-o.run).toFixed(0)].join(' '));break}
  }
 }
 assert.deepEqual([...new Set(bad)].slice(0,12),[])
})
