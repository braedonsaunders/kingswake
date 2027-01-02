import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {shopPoint} from '../shared/shops.js'
import {tickThieves} from '../server/cutpurse.js'
import {rogues,cries,pages,rogueOf,held,pace,locked} from '../shared/cutpurse.js'
import {keeps} from '../shared/keeps.js'

const copy=v=>JSON.parse(JSON.stringify(v)),atlas=loadAtlas()
function street(port='west',set=()=>{}){
 const events=[],w=new World(null,e=>events.push(copy(e))),p=w.add('one','Iris');w.action(p,{type:'expedition',op:'land'})
 const d=district(atlas,atlas.ports.find(o=>o.id===port)),at=(x,z)=>{const q=d.world(x,z);Object.assign(p.travel,q,{y:d.ground(q.x,q.z),swim:false,depth:0})}
 p.gold=50;at(1.2,d.street-6);set(w,p);let k=0
 // Up and down the middle of the square, looking the other way.
 const stroll=n=>{for(let i=0;i<n*10;i++){p.hp=100;p.food=100;k++;const t=(k*.42)%36,z=d.street-6-(t<18?t:36-t);at(1.2,z*1+0);p.travel.yaw=d.yaw+(t<18?0:Math.PI);w.tick();if(w.jobs.some(j=>j.state==='run'||j.state==='leave'))return w.jobs[0]}}
 return {w,p,d,at,events,stroll,thief:op=>events.filter(e=>e.type==='thief'&&(!op||e.op===op)),book:w.w.province.thieves}
}
const until=(f,n=12)=>{for(let i=0;i<n;i++){const q=f();if(q)return q}}

test('every town has one of the four, and somewhere to put them',()=>{
 for(const p of atlas.ports){
  assert.ok(rogues[rogueOf(p.id)],p.id)
  const d=district(atlas,p),b=d.boards;assert.ok(b,p.id+' has no stocks');assert.ok(b.y>1,p.id)
  assert.ok(d.blocked(b.x,b.z),'they are solid')
  // Nobody has to walk through them.
  for(const {points} of d.paths)for(let i=1;i<points.length;i++)for(let k=0;k<=20;k++){const x=points[i-1][0]+(points[i][0]-points[i-1][0])*k/20,z=points[i-1][1]+(points[i][1]-points[i-1][1])*k/20;assert.ok(Math.hypot(x-b.u,z-b.v)>1.2,p.id)}
 }
 for(const [k,r] of Object.entries(rogues)){
  assert.ok(keeps[r.keep],k);for(const e of ['look','bump','run','away','caught','gift'])assert.ok(cries[k][e]?.length,k+' '+e)
  for(const e of ['down','grudge','free','watch','again','twice','boards','pear','out'])assert.ok(pages[k][e],k+' '+e)
  assert.ok(pace(k,1)>pace(k,12)&&pace(k,12)>pace(k,40),'nobody can keep it up')
 }
})
test('Mrs Dunnock waits outside the general store and can still lift a purse in the street',()=>{
 const {w,p,d,at,thief}=street('powder')
 const l=d.shops.find(l=>l.shop.kind==='general'),c=l.shop.counters[0]
 const counter=shopPoint(l,c.x,c.z+1.5),streetSide=shopPoint(l,0,l.d/2+1.5)
 at(streetSide.x,streetSide.z)
 const now=w.w.time,j={...p.travel,id:p.id,d,port:d.port.id,who:rogueOf(d.port.id),kind:'purse',
  state:'stalk',since:now,at:now,walk:1,angle:0,watched:0,been:[],route:[],routeAt:0}
 w.jobs.push(j)
 const door=shopPoint(l,0,l.d/2-.4)
 for(let i=0;i<20;i++){
  const s=Math.min(1,i/12)
  at(door.x+(counter.x-door.x)*s,door.z+(counter.z-door.z)*s)
  p.travel.yaw=Math.atan2(p.travel.x-j.x,j.z-p.travel.z)
  w.w.time+=.1;tickThieves(w)
 }
 assert.equal(j.state,'stalk')
 assert.equal(j.walk,0)
 assert.equal(p.gold,50)
 at(streetSide.x,streetSide.z)
 w.w.time+=.1;tickThieves(w)
 assert.equal(thief('snatch').length,1)
 assert.equal(j.state,'run')
})
test('a purse is taken from somebody walking about, and given back when they are caught',()=>{
 const s=until(()=>{const s=street('west'),j=s.stroll(200);return j&&s})
 const j=s.w.jobs[0];assert.equal(j.state,'run');assert.equal(j.gold,10);assert.equal(s.p.gold,40);assert.equal(s.thief('snatch')[0].gold,10)
 s.w.action(s.p,{type:'thief',op:'grab',who:'magpie'});assert.equal(j.state,'run','not in the first moment')
 for(let i=0;i<30&&j.state==='run';i++){s.w.tick()}
 Object.assign(s.p.travel,{x:j.x+.6,y:j.y,z:j.z});s.w.action(s.p,{type:'thief',op:'grab',who:'magpie'})
 assert.equal(j.state,'down');assert.equal(s.p.gold,50);assert.ok(s.p.keeps.includes('cuff'))
 // Whistle for the watch, and they are in the square until the same time tomorrow.
 const marks=s.p.gold||0;s.w.action(s.p,{type:'thief',op:'watch',who:'magpie'})
 const book=s.w.w.province.thieves;assert.equal(held(book,'west',s.w.w.time),'magpie');assert.equal(held(book,'saint',s.w.w.time),undefined)
 assert.equal(s.p.gold,marks+10);assert.equal(s.w.jobs.length,0);assert.equal(held(book,'west',s.w.w.time+locked+1),undefined)
 // The key costs ten, and they remember who paid.
 Object.assign(s.p.travel,{x:s.d.boards.x+1,y:s.d.boards.y,z:s.d.boards.z+1.4});s.w.action(s.p,{type:'thief',op:'out',who:'magpie'})
 assert.equal(s.p.gold,marks);assert.ok(book.magpie.friend);assert.equal(held(book,'west',s.w.w.time),undefined)
})
test('somebody who was let go puts something in',()=>{
 const s=until(()=>{const s=street('west',w=>{w.w.province.thieves.magpie={friend:true,gift:0}}),j=s.stroll(200);return j&&s})
 assert.equal(s.w.jobs[0].state,'leave');const g=s.thief('gift')[0];assert.ok(g.map?s.p.maps.length===1:s.p.gold>=62);assert.equal(s.thief('snatch').length,0)
})
test('double or nothing',()=>{
 // Now and then the watch has an arm out first, and that is another story.
 const nabbed=s=>s.thief('nabbed').length>0
 const chase=()=>{
  const s=until(()=>{const s=street('oak'),j=s.stroll(200);return j&&s}),j=s.w.jobs[0]
  const catchUp=()=>{for(let i=0;i<500&&j.state==='run'&&!nabbed(s);i++){s.w.tick();if(i>26){Object.assign(s.p.travel,{x:j.x+.5,y:j.y,z:j.z});s.w.action(s.p,{type:'thief',op:'grab',who:'dunnock'})}}}
  catchUp();if(nabbed(s))return;assert.equal(j.state,'down');assert.equal(s.p.gold,50)
  s.w.tick()
  const stake=()=>s.w.w.province.rogues.find(r=>r.who==='dunnock').gold
  assert.equal(stake(),10)
  s.p.gold=9.999
  s.w.action(s.p,{type:'thief',op:'again',who:'dunnock'})
  assert.equal(j.state,'down');assert.equal(s.p.gold,9.999)
  s.p.gold=50
  s.w.action(s.p,{type:'thief',op:'again',who:'dunnock'});assert.equal(j.state,'run');assert.equal(s.p.gold,40)
  catchUp();if(nabbed(s))return;assert.equal(j.state,'down');assert.equal(s.p.gold,60);assert.equal(s.thief('caught').at(-1).page,'twice')
  s.w.tick();assert.equal(stake(),undefined)
  return {s,j}
 }
 const {s,j}=until(chase)
 s.w.action(s.p,{type:'thief',op:'again',who:'dunnock'});assert.equal(j.state,'down','only the once')
 s.w.action(s.p,{type:'thief',op:'free',who:'dunnock'});assert.equal(j.state,'leave');assert.ok(s.w.w.province.thieves.dunnock.friend)
})
test('nobody with an empty pocket is worth the trouble, and saves do not carry a thief about',()=>{
 const s=street('cairn',w=>{[...w.active.values()][0].gold=3});s.stroll(120);assert.equal(s.w.jobs.length,0)
 const again=new World(copy(s.w.save()),()=>{});assert.deepEqual(again.jobs,[]);assert.ok(again.w.province.thieves)
})
