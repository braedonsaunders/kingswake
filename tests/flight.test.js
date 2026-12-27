import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {siteById,markAt} from '../shared/sites.js'
import {route,aloft,step,guest,spotOf} from '../shared/flight.js'

const copy=v=>JSON.parse(JSON.stringify(v))
function party(){
 const events=[],w=new World(null,e=>events.push(copy(e))),p=w.add('one','Iris'),q=w.add('two','Gareth')
 for(const a of [p,q])w.action(a,{type:'expedition',op:'land'})
 return {w,p,q,events}
}
const beside=(p,id)=>{const s=siteById.get(id),at=markAt(s,s.marks.find(m=>m.id==='pilot'));p.travel={x:at.x+.6,y:at.y,z:at.z,yaw:0,pitch:0,steps:0};return s}
function fly(w,p,from,to){
 const s=beside(p,from),m=s.marks.find(m=>m.id==='pilot')
 for(const [node,n] of Object.entries(m.talk.nodes))for(const [choice,c] of (n.choices||[]).entries())if(c.fly===to&&!p.flight){w.action(p,{type:'site',site:from,mark:'pilot',node,choice});for(let i=0;i<4;i++)w.tick()}
 return p.flight
}
const keys=['westair>roundair','roundair>westair','westair>eastair','eastair>westair']

test('every route starts and ends on its own raft, and never comes near the trees',()=>{
 for(const k of keys){
  const r=route(k);assert.ok(r,k)
  const a=spotOf(r.from),b=spotOf(r.to,guest),p=aloft(r,0),q=aloft(r,r.time)
  assert.ok(Math.hypot(p.x-a.x,p.z-a.z)<3&&Math.hypot(q.x-b.x,q.z-b.z)<3,k)
  let last=p
  for(let t=0;t<=r.time;t+=.5){
   const n=aloft(r,t),v=Math.hypot(n.x-last.x,n.y-last.y,n.z-last.z)*2
   assert.ok(v<190,k+' jumps at '+t+' by '+v.toFixed(0));if(t>40&&t<r.time-50)assert.ok(n.y>38,k+' too low at '+t);last=n
  }
 }
 assert.equal(route('westair>nowhere'),null)
})

test('a flight carries you, holds you, wakes you and lands you',()=>{
 const {w,p,events}=party();w.w.stock.gold=20
 assert.ok(fly(w,p,'westair','roundair'),'off the ground');assert.equal(w.w.stock.gold,20,'the first one is free')
 const r=route('westair>roundair')
 for(let i=0;i<300;i++)w.tick()
 assert.ok(p.travel.y>12);const x=p.travel.x
 w.action(p,{type:'expedition',op:'move',x:0,y:0,z:0,yaw:1,pitch:.2});assert.equal(p.travel.x,x);assert.equal(p.travel.yaw,1)
 for(const a of [{type:'expedition',op:'home'},{type:'site',site:'westair',mark:'pilot',node:'first',choice:0},{type:'navy',op:'sail'}])w.action(p,a)
 assert.ok(p.flight,'nobody gets out half way')
 w.action(p,{type:'flight',op:'sleep'})
 const left=r.time-(w.w.time-p.flight.at);assert.ok(left>25&&left<=31,left)
 for(let i=0;i<330&&p.flight;i++)w.tick()
 assert.equal(p.flight,null);const at=spotOf('roundair',step);assert.ok(Math.hypot(p.travel.x-at.x,p.travel.z-at.z)<.1)
 assert.ok(events.some(e=>e.landed==='roundair'))
})

test('a friend on the raft has time to climb in, and gets their own place at the rail',()=>{
 const {w,p,q}=party();w.w.stock.gold=20
 beside(q,'westair');fly(w,p,'westair','roundair');assert.ok(p.flight.at>w.w.time+5)
 fly(w,q,'westair','roundair');assert.equal(q.flight.at,p.flight.at);assert.notEqual(q.flight.seat,p.flight.seat)
 const r=party();fly(r.w,r.p,'westair','roundair');for(let i=0;i<200;i++)r.w.tick()
 assert.ok(!fly(r.w,r.q,'westair','roundair'),'he is not back yet')
})

test('a save made in the air can be opened again',()=>{
 const {w,p}=party();fly(w,p,'westair','roundair');for(let i=0;i<100;i++)w.tick()
 const next=new World(copy(w.save())),again=next.add('one','Iris')
 for(let i=0;i<30;i++)next.tick()
 assert.ok(Number.isFinite(again.travel.x+again.travel.y+again.travel.z))
 if(again.flight)assert.ok(route(again.flight.key))
})
