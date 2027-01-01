import {gangway,dockStep,atWheel} from '../shared/gangway.js'
import {offset} from '../shared/navy.js'
import {helm} from './helm.js'
// A ship pier in a town of one's own: where it can stand, and that it is a port
// in every way that matters to somebody with a ship.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {settle} from '../server/navy.js'
import {tickHolds} from '../server/holds.js'
import {outpostError,nearbyGround,pierLanding} from '../shared/lakeside.js'
import {moorage,berthOf,jettyEnd,pier,onWharf} from '../shared/works.js'
import {harbours,harbour,ownId,mooring,planks,duesOf} from '../shared/harbours.js'
import {specs,range} from '../shared/navy.js'
const X=-16217,Z=-2207,{round,hypot,abs}=Math
function setting(){
 const heard=[],world=new World(undefined,m=>heard.push(m)),p=world.add('k','Tester')
 p.shipless=false;p.ship.active=false;p.travel={x:X,z:Z+8,y:world.atlas.height(X,Z+8),yaw:0,pitch:0,steps:0}
 const plan=(kind,x,z,r=0)=>{p.travel.x=x+4;p.travel.z=z+5;const v=world.w.province,n=v.builds.length;world.action(p,{type:'expedition',op:'plan',kind,x,z,r});return v.builds.length>n?v.builds.at(-1):null}
 const finish=b=>{b.done=true;b.count=b.total;b.paid={...b.cost};return b}
 const run=(s,until)=>{for(let i=0;i<s*10;i++){world.w.time=round((world.w.time+.1)*10)/10;tickHolds(world);if(until?.())return true}return false}
 return {world,heard,p,plan,finish,run,v:world.w.province}
}
const s=setting(),{world,p,v}=s,A=world.atlas,navy=(op,o={})=>{world.action(p,{type:'navy',op,rev:p.ship.rev,...o});settle(world,p.ship)},land=(op,o={})=>world.action(p,{type:'expedition',op,...o})
s.p.goods.wood=2;world.w.time=2500
let stock,h,d,b,home
test('a ship pier stands where there is really water for a ship',()=>{
 s.finish(s.plan('camp',X,Z));h=v.holds[0];d=v.hearths[h.id];stock=d.stock;Object.assign(stock,{wood:300,stone:200,food:300,ore:60,gold:200})
 assert.match(outpostError(v,A,{kind:'harbour',x:X+30,z:Z,r:0}),/when .* is a/);h.grade=2
 let best=null;for(let x=X-60;x<X+60;x+=3)for(let z=Z-60;z<Z+60;z+=3)if(A.height(x,z)>.05&&A.height(x,z)<2.3)for(let r=0;r<4;r++)if(hypot(x-X,z-Z)<112&&!outpostError(v,A,{kind:'harbour',x,z,r})){const m=moorage({kind:'harbour',x,z,r},A);if(!best||abs(m.jetty-14)<abs(best.jetty-14))best={x,z,r,...m}}
 assert.ok(best,'nowhere to put one')
 b=s.plan('harbour',best.x,best.z,best.r);assert.ok(b);assert.ok(b.jetty>=pier.least&&b.jetty<=pier.longest);assert.ok([1,-1].includes(b.way));assert.ok(b.cost.wood>26)
 assert.equal(harbours(v).length,0)
 for(const hull of ['swift','crown']){const q=berthOf(b,specs({...p.ship,hull}).B+.9),L=specs({...p.ship,hull}).L/2;for(const f of [-1,-.5,0,.5,1])assert.ok(A.height(q.x+Math.sin(q.yaw)*L*f,q.z-Math.cos(q.yaw)*L*f)<-1.6,hull+' '+f)}
 s.run(2);s.finish(b);home=harbours(v)[0];assert.equal(home.name,h.name);assert.equal(harbour(v,ownId(b)),home)
 s.run(3);assert.ok(s.heard.some(m=>m.op==='pier'),'nobody said it was finished')
 assert.match(outpostError(v,A,{kind:'harbour',x:best.x,z:best.z,r:best.r}),/One ship pier/)
})
test('the planks can be walked from the bank to the end',()=>{
 const J=pier,c=[1,0,-1,0][b.r],k=[0,1,0,-1][b.r],at=(u,w)=>[b.x+c*u+k*w,b.z-k*u+c*w];let y=A.height(...at(0,-J.back-3.4)),worst=0
 for(let w=-J.back-3.4;w<J.back+b.jetty+J.deep-.3;w+=.15){const [x,z]=at(0,w),n=nearbyGround(A,{x,z,y},x,z,v);worst=Math.max(worst,abs(n-y));y=n}
 assert.ok(worst<.5,'a step of '+worst);assert.equal(y,b.y)
 // And out of the water, by the ladder of one's own arms.
 const [x,z]=at(5,J.back+b.jetty+J.deep+.6),q={x,z,y:-.4,swim:true,depth:0,yaw:Math.atan2(-k,c)};const to=pierLanding(null,q,v);assert.ok(to);assert.equal(to.y,b.y);assert.ok(onWharf(b,to.x,to.z));assert.equal(pierLanding(null,{...q,yaw:q.yaw+Math.PI},v),null)
})
test('a ship docks there, and her captain steps out onto the planks',()=>{
 p.travel=null;p.atYard=true;const gold=p.gold,S=p.ship
 Object.assign(S,{active:true,x:home.x+home.sx*50,z:home.z+home.sz*50,speed:0,hp:40,kits:0,passage:false});world.w.fleet.enemies.length=0;navy('dock')
 assert.equal(S.active,false);assert.equal(S.port,home.id);assert.ok(S.hp>100);assert.equal(p.gold,gold,'nobody pays you for coming home');assert.ok(S.known.includes(home.id))
 const m=mooring(home,S);assert.ok(range(S,m)<.01)
 // Everybody stays aboard until they walk off: she is stood at the wheel with the lines fast.
 assert.ok(p.travel?.aboard&&atWheel(gangway(A,v,S),p.travel));p.travel=null;p.atYard=true
 land('land',{port:S.port});assert.ok(p.travel);const e=planks(home);assert.ok(hypot(p.travel.x-e.x,p.travel.z-e.z)<.01);assert.equal(p.travel.y,b.y);assert.ok(onWharf(b,p.travel.x,p.travel.z))
})
test('the player pier and the side of a moored ship meet in both directions',()=>{
 const g=gangway(A,v,p.ship),q={...g.foot}
 assert.ok(onWharf(b,q.x,q.z))
 const walk=u=>{
  const to=offset(p.ship,g.side*u,g.along)
  if(!dockStep(g,q,to.x,to.z,false))assert.ok(onWharf(b,to.x,to.z))
  assert.ok(!q.swim)
 }
 for(let u=g.outer-.1;u>Math.abs(g.inside.x)-.15;u-=.1)walk(u)
 assert.ok(q.aboard)
 for(let u=Math.abs(g.inside.x)+.1;u<g.outer+.2;u+=.1)walk(u)
 assert.ok(!q.gang&&!q.aboard)
})
test('and she sails from there again, with the lake in front of her',()=>{
 land('yard');assert.equal(p.atYard,true)
 // Fitted out here like anywhere else, and moved over for her new sides.
 const before={x:p.ship.x,z:p.ship.z};navy('refit',{design:{hull:'crown',fit:{...p.ship.fit},name:p.ship.name}});if(p.ship.hull==='crown')assert.ok(range(p.ship,before)>1)
 helm(p);navy('depart',{port:home.id});assert.equal(p.ship.active,true);assert.ok(range(p.ship,home)<60)
 const a=p.ship;for(const far of [20,40,60])assert.ok(A.height(a.x+Math.sin(a.yaw)*far,a.z-Math.cos(a.yaw)*far)<-.6,'aground after '+far)
})
test('a lost ship is towed home to it',()=>{
 navy('tow');assert.equal(p.ship.active,false);assert.equal(p.ship.port,home.id);assert.ok(range(p.ship,home)<8)
})
test('nobody takes the pier away from under a ship',()=>{
 land('land');const n=v.builds.length;p.travel.x=h.x;p.travel.z=h.z+3;land('salvage',{id:b.id});assert.equal(v.builds.length,n);assert.match(s.heard.filter(m=>m.text).at(-1)?.text||'',/Sail her out first/)
})
test('with somebody to keep it, traders tie up and pay',()=>{
 for(let i=0;i<3;i++){s.finish(s.plan('cabin',h.x-14+i*14,h.z-22)||{cost:{}})}
 d.next=0;s.run(400,()=>d.folk.length>3);assert.ok(d.folk.length>1,'nobody came')
 for(const o of d.folk)Object.assign(o,{j:0,own:1});const q=d.folk[0];q.j=b.id;h.grade=2;d.next=0;stock.food=3;d.trade=0
 const gold=stock.gold;assert.ok(s.run(700,()=>s.heard.some(m=>m.op==='due')),'no trader came')
 const m=s.heard.find(m=>m.op==='due');assert.equal(m.gold,duesOf(h.grade,d.folk.length));assert.ok(stock.gold>=gold+m.gold);assert.equal(d.dues.n,1);assert.ok(d.boat.quay)
 const L=d.boat.p;assert.ok(hypot(L.at(-2)-home.x,L.at(-1)-home.z)<16,'she lies at the pier')
 // The harbourmaster gets out to the end of it on foot.
 const e=jettyEnd(b);assert.ok(s.run(500,()=>hypot(q.x-e.x,q.z-e.z)<14),'never walked the planks')
})
