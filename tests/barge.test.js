// A barge of one's own: where a landing can be built, how it is loaded, what
// she earns, what she brings home, and what happens when the server goes away.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {tickHolds,hearths} from '../server/holds.js'
import {outpostError,nearbyGround} from '../shared/lakeside.js'
import {moorage,berthOf,jettyEnd,jetty} from '../shared/works.js'
import {whereBarge,runs,offer,asks,wanted,vesselOf,pace} from '../shared/barges.js'
import {around,boatById} from '../shared/traffic.js'
import {boatPrices} from '../shared/afloat.js'
import {towns} from '../shared/realm.js'
const X=-18390,Z=2271,{round,hypot,abs,PI}=Math
function setting(saved){
 const heard=[],world=new World(saved,m=>heard.push(m)),p=world.add('k','Tester')
 p.ship.active=false;p.travel={x:X,z:Z+8,y:world.atlas.height(X,Z+8),yaw:0,pitch:0,steps:0}
 const plan=(kind,x,z,r=0)=>{p.travel.x=x+4;p.travel.z=z+5;const v=world.w.province,n=v.builds.length;world.action(p,{type:'expedition',op:'plan',kind,x,z,r});return v.builds.length>n?v.builds.at(-1):null}
 const finish=b=>{b.done=true;b.count=b.total;b.paid={...b.cost};return b}
 const run=(s,until)=>{for(let i=0;i<s*10;i++){world.w.time=round((world.w.time+.1)*10)/10;tickHolds(world);if(until?.())return true}return false}
 return {world,heard,p,plan,finish,run,v:world.w.province,lines:ev=>heard.filter(m=>m.type==='hold'&&m.op==='line'&&m.ev===ev)}
}
const s=setting(),{world}=s;s.p.goods.wood=2;world.w.time=2340
let stock,h,d,b
test('a landing goes where a barge floats and nowhere else',()=>{
 s.finish(s.plan('camp',X,Z));h=s.v.holds[0];h.grade=1;d=s.v.hearths[h.id];stock=d.stock;Object.assign(stock,{wood:200,stone:60,food:80,ore:20,gold:20})
 for(const [x,z,r] of [[X,Z-20,0],[-18318,2280,2],[X+9,Z+9,1]])assert.match(outpostError(s.v,world.atlas,{kind:'wharf',x,z,r}),/\w/)
 const spots=[];for(let x=X-110;x<X+110;x+=2)for(let z=Z-110;z<Z+110;z+=2)if(world.atlas.height(x,z)>.05&&world.atlas.height(x,z)<1.7)for(let r=0;r<4;r++)if(hypot(x-X,z-Z)<112&&!outpostError(s.v,world.atlas,{kind:'wharf',x,z,r}))spots.push({x,z,r})
 assert.ok(spots.length>2,'only '+spots.length)
 const o=spots.map(q=>({...q,...moorage(q,world.atlas)})).sort((a,b)=>a.jetty-b.jetty)[0]
 b=s.plan('wharf',o.x,o.z,o.r);assert.ok(b);assert.equal(b.jetty,o.jetty);assert.ok(b.jetty<=jetty.longest);assert.ok(b.cost.wood>10)
 const q=berthOf(b);assert.ok(world.atlas.height(q.x,q.z)<-1);assert.match(outpostError(s.v,world.atlas,{kind:'wharf',x:o.x,z:o.z,r:o.r}),/One barge/)
 s.finish(b);const e=jettyEnd(b);assert.equal(nearbyGround(world.atlas,{x:e.x,y:b.y+.1,z:e.z},e.x,e.z,s.v),b.y)
})
test('the way there and the way back are smooth, wet and end at the jetty',()=>{
 world.action(s.p,{type:'hold',hold:h.id,op:'line',to:'elm'});const l=d.line;assert.equal(l.to,'elm');assert.equal(l.want,'gold')
 const t={...l,at:100},R=runs(t),a={},c={};whereBarge(t,100,a);const home={...a};assert.ok(hypot(a.x-berthOf(b).x,a.z-berthOf(b).z)<.5)
 for(let q=100;q<R.all+130;q+=.5){whereBarge(t,q,c);assert.ok(hypot(c.x-a.x,c.z-a.z)<pace*.75,'jump at '+q);const y=abs(((c.yaw-a.yaw)%(2*PI)+3*PI)%(2*PI)-PI);assert.ok(y<.6,'spin at '+q+' '+y);assert.ok(world.atlas.height(c.x,c.z)<-.6,'aground at '+q);Object.assign(a,c)}
 assert.ok(hypot(a.x-home.x,a.z-home.z)<.1);assert.ok(abs(a.yaw-home.yaw)<.01)
})
test('two people carry it out, one sails, she sells it and comes home with the money',()=>{
 assert.ok(s.run(200,()=>d.folk.length===2));for(const q of d.folk){q.j=b.id;q.own=0}
 const before={...stock},made=stock.gold
 assert.ok(s.run(900,()=>d.line.at),'she never left: '+JSON.stringify(d.line.load));const took=d.line.load
 assert.ok(took.n>=12&&took.n<=36&&took.n%12===0);assert.ok(stock[took.k]<=before[took.k]-took.n+30);assert.equal(d.folk.filter(q=>q.a==='aboard').length,1)
 const o=vesselOf(h.id,d.line);assert.ok(boatById(world.atlas,o.id));assert.ok(around(world.atlas,world.w.time,berthOf(b).x,berthOf(b).z,900).some(q=>q.id===o.id));assert.equal(boatPrices(o,0),null)
 const R=runs(d.line);assert.ok(s.run(R.all+5,()=>!d.line.at),'she never came home');const e=s.lines('back')[0];assert.ok(e.gold>3);assert.ok(stock.gold>=made+e.gold);assert.equal(d.line.n,1);assert.equal(e.gold,d.line.made)
 assert.ok(s.run(4,()=>!d.folk.some(q=>q.a==='aboard')))
})
test('she brings what was asked for, or people, if there are beds for them',()=>{
 world.action(s.p,{type:'hold',hold:h.id,op:'line',want:'ore'});assert.equal(d.line.want,'ore');world.action(s.p,{type:'hold',hold:h.id,op:'line',want:'moon'});assert.equal(d.line.want,'ore')
 world.w.time=2400*2+2340;Object.assign(stock,{wood:200,stone:30,ore:0,food:80})
 assert.ok(s.run(900,()=>d.line.at));assert.ok(s.run(runs(d.line).all+5,()=>!d.line.at));const e=s.lines('back')[1];assert.equal(e.got.k,'ore');assert.ok(e.got.n>1);assert.ok(stock.ore>=e.got.n)
 assert.ok(s.finish(s.plan('cabin',X+14,Z+6)));world.action(s.p,{type:'hold',hold:h.id,op:'line',want:'folk'});world.w.time=2400*4+2340;d.next=1e9
 assert.ok(s.run(900,()=>d.line.at));const n=d.folk.length;assert.ok(s.run(runs(d.line).all+5,()=>!d.line.at));assert.ok(d.folk.length>=n);if(d.folk.length>n)assert.equal(s.lines('back')[2].folk.length,d.folk.length-n)
})
test('it all survives the server going away in the middle of a voyage',()=>{
 world.w.time=2400*6+2340;world.action(s.p,{type:'hold',hold:h.id,op:'line',want:'gold'});Object.assign(stock,{wood:200});assert.ok(s.run(900,()=>d.line.at));s.run(20)
 const saved=JSON.parse(JSON.stringify(world.save())),n=d.line.n,t=setting(saved),D=t.v.hearths[h.id];assert.equal(D.line.at,d.line.at);assert.ok(hearths(t.world)[h.id].line.go.length>4)
 t.run(1);assert.ok(boatById(t.world.atlas,vesselOf(h.id,D.line).id));assert.ok(t.run(runs(D.line).all,()=>!D.line.at));assert.equal(D.line.n,n+1)
 // And if the landing goes, so does she.
 t.v.builds.splice(t.v.builds.findIndex(b=>b.kind==='wharf'),1);t.run(2);assert.equal(D.line,null);assert.equal(boatById(t.world.atlas,vesselOf(h.id,{}).id),null)
})
test('nobody gets rich by carrying the same crate to and fro',()=>{
 for(const id in towns)for(const k of ['wood','stone','food','ore'])for(const km of [3,14]){assert.ok(offer(id,k,km)>0);assert.ok(asks(id,k)>0)}
 assert.equal(offer('nowhere','wood',3),0);assert.ok(Object.keys(wanted).length===6)
})
