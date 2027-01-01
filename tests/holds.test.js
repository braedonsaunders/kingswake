// The life of a town somebody founds: a fire, two settlers, their yard, what
// they bring home, and everything still there after the server has been away.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {tickHolds,hearths} from '../server/holds.js'
import {distance} from '../shared/rules.js'
import {outpostError} from '../shared/lakeside.js'
import {buildsOf,partOf,grades,wornBy,whereIs,reach,census,nextSettlers,goalsOf,holdError,placeName,newcomer,wants,traits,jobs,helper} from '../shared/holds.js'
import {works,roleOf,spotsOf,swath} from '../shared/works.js'
import {roomNews} from '../shared/rooms.js'
import {reserves} from '../shared/reserves.js'
import {plans,inside} from '../shared/rules.js'
import {nearbyGrove} from '../shared/grove.js'
const X=-18350,Z=2231,{sin,cos,PI,round,hypot}=Math
function setting(saved){
 const heard=[],world=new World(saved,m=>heard.push(m)),p=world.add('k','Tester')
 p.ship.active=false;p.travel={x:X,z:Z+8,y:world.atlas.height(X,Z+8),yaw:0,pitch:0,steps:0}
 const plan=(kind,x,z,r=0)=>{p.travel.x=x+7;p.travel.z=z;const n=world.w.province.builds.length;world.action(p,{type:'expedition',op:'plan',kind,x,z,r});return world.w.province.builds.length>n?world.w.province.builds.at(-1):null}
 const place=kind=>{for(let r=6;r<44;r+=2)for(let i=0;i<24;i++)for(let k=0;k<4;k++){const b={kind,x:round(X+r*sin(i*PI/12)),z:round(Z+r*cos(i*PI/12)),r:k};if(!outpostError(world.w.province,world.atlas,b))return plan(kind,b.x,b.z,k)}}
 const finish=b=>{b.done=true;b.count=b.total;b.paid={...b.cost};return b}
 // The town by itself, without the rest of the lake.
 const run=(s,until)=>{for(let i=0;i<s*10;i++){world.w.time=round((world.w.time+.1)*10)/10;tickHolds(world);if(until?.())return true}return false}
 return {world,heard,p,plan,place,finish,run,v:world.w.province,of:op=>heard.filter(m=>m.type==='hold'&&m.op===op)}
}
test('a dismantled camp leaves no town business for a replacement fire',()=>{
 const {world,v,p,plan,run}=setting()
 p.goods.wood=2
 const b=plan('camp',X,Z)
 run(.1)
 world.action(p,{type:'expedition',op:'salvage',id:b.id})
 assert.equal(v.holds.length,0)
 // Reuse the number so a stale path grid and its town record cannot hide.
 world.w.serial=b.id-1
 p.goods.wood=2
 const next=plan('camp',X,Z)
 assert.equal(next.id,b.id)
 world.action(p,{type:'hold',op:'rename',hold:next.id,name:'New Landing'})
 assert.match(v.hearths[next.id].log[0][1],/New Landing/)
})
test('a new room on a cleared floor does not inherit the previous room’s sign',()=>{
 const {world,v,p,plan,run,of}=setting()
 p.goods.wood=5
 plan('camp',X,Z)
 const b=plan('deck',X+6,Z)
 const walls={e00:{kind:'door'},e01:{kind:'wall'},e02:{kind:'wall'},e03:{kind:'wall'},roof:{kind:'gable',r:0}}
 b.joinery=walls;b.joinRev=1;b.furniture=[{id:1,kind:'cot',x:b.x,z:b.z,r:0}]
 run(1)
 b.joinery={};b.joinRev++;b.furniture=[]
 run(1)
 b.joinery=walls;b.joinRev++;b.furniture=[{id:2,kind:'pot',x:b.x,z:b.z,r:0}]
 run(1)
 assert.equal(buildsOf(v,v.holds[0],world.atlas).find(o=>o.kind==='room')?.as,'kitchen')
 assert.equal(of('room').length,0)
})
test('a worker sitting down for the night gets up if dawn passes during the walk',()=>{
 const {world,v,p,plan,run}=setting()
 p.goods.wood=2
 const fire=plan('camp',X,Z),d=v.hearths[fire.id]
 assert.ok(run(200,()=>d.folk.length===2))
 world.w.time=1700
 assert.ok(run(180,()=>d.folk.some(q=>q.a==='sit'&&q.at>=1700)))
 const sitter=d.folk.find(q=>q.a==='sit'&&q.at>=1700)
 world.w.time=2340
 assert.ok(run(60,()=>sitter.at>=2340),'still off duty after dawn')
})
const s=setting();s.p.goods.wood=2
let h,d
test('a fire on a free shore becomes a named place, and two people see the smoke',()=>{
 assert.match(holdError(s.v,s.world.atlas,{kind:'store',x:X,z:Z,r:0}),/fire/)
 const wood=s.p.goods.wood,b=s.plan('camp',X,Z);assert.ok(b?.done);assert.equal(s.p.goods.wood,wood-2)
 h=s.v.holds[0];d=s.v.hearths[h.id];Object.assign(d.stock,{wood:40,stone:30,food:20,ore:6,gold:10});assert.equal(h.id,b.id);assert.match(h.name,/\w+ (Landing|Harbour|Hearth|Cross)/);assert.equal(s.of('found').length,1)
 assert.ok(s.run(200,()=>d.folk.length===2),'nobody came');assert.equal(s.of('came')[0].first,true)
 for(const q of d.folk){assert.ok(traits[q.t]&&wants[q.w]);assert.ok(distance(q,h)<reach);assert.ok(s.world.atlas.height(q.x,q.z)>-.5)}
})
test('they build what is planned, fell real trees and carry the timber home',()=>{
 assert.ok(s.place('store'));assert.ok(s.place('woodyard'));assert.ok(s.place('cabin'))
 assert.ok(s.run(560,()=>s.v.builds.every(b=>b.done)),'still unfinished: '+s.v.builds.filter(b=>!b.done).map(b=>b.kind))
 const was=Object.keys(s.v.felled).filter(k=>s.v.felled[k]>0).length,wood=d.stock.wood,home=()=>s.of('brought').reduce((n,m)=>n+(m.goods.wood||0),0),before=home()
 assert.ok(s.run(400,()=>home()>before),'no timber brought')
 assert.ok(Object.keys(s.v.felled).filter(k=>s.v.felled[k]>0).length>=was);assert.ok(d.stock.wood>wood)
 assert.ok(Object.values(d.wear).some(n=>wornBy(n)>0),'no path worn');assert.ok(s.of('worn').length)
})
test('a tree by the wall is taken down with the plan, one out in the wood is not',()=>{
 for(const b of s.v.builds)for(const n of nearbyGrove(s.world.atlas.source,b.x,b.z,9))if(inside(b,n,swath(b,n)))assert.ok(s.v.felled[n.id],b.kind+' '+n.id)
})
test('a new pair of hands comes when there is a bed, and the place grows a grade',()=>{
 d.stock.food=60;d.stock.wood=90
 for(let i=0;i<2;i++)s.finish(s.place('cabin'))
 assert.ok(s.run(400,()=>d.folk.length>=4),'still '+d.folk.length);const left=goalsOf(census(s.v,h,d.folk,d.stock,s.world.atlas),0).filter(g=>!g.ok)
 for(const g of left)if(g.kind&&g.kind!=='camp')s.finish(s.place(g.kind));d.stock.food=80
 assert.ok(s.run(300,()=>h.grade>0),JSON.stringify(goalsOf(census(s.v,h,d.folk,d.stock,s.world.atlas),0)))
 assert.equal(s.of('grade')[0].grade,1);assert.equal(s.of('grade')[0].gold,grades[1].gold)
})
test('you can give work, stop somebody for a word, and send them to a tree',()=>{
 const q=d.folk[0],yard=s.v.builds.find(b=>b.kind==='woodyard'),act=a=>s.world.action(s.p,{type:'hold',hold:h.id,...a})
 act({op:'assign',id:q.id,to:yard.id});assert.equal(q.j,yard.id);assert.ok(d.folk.filter(o=>o.j===yard.id).length<=roleOf('woodyard').jobs)
 act({op:'assign',id:q.id,to:0});assert.equal(q.j,0);s.run(5);assert.equal(q.j,0,'was put back to work by itself')
 const at=whereIs(q,s.world.w.time);Object.assign(s.p.travel,{x:at.x+1.4,z:at.z});act({op:'talk',id:q.id});s.run(8);const still=whereIs(q,s.world.w.time);assert.ok(hypot(still.x-at.x,still.z-at.z)<.3)
 act({op:'bye',id:q.id});const tree=[...nearbyGrove(s.world.atlas.source,h.x,h.z,60)].filter(n=>n.type==='tree'&&!s.v.felled[n.id]).sort((a,b)=>distance(a,h)-distance(b,h))[0];act({op:'send',id:q.id,at:tree.id})
 assert.ok(s.run(260,()=>s.v.felled[tree.id]),'the tree still stands')
 act({op:'rename',name:'  <b>Port   Nowhere</b> '});assert.equal(h.name,'bPort Nowhereb')
})
test('nobody is anywhere they could not walk',()=>{
 for(let i=0;i<80;i++){s.run(3);for(const q of d.folk){const o=whereIs(q,s.world.w.time);assert.ok(Number.isFinite(o.x+o.z+o.a));assert.ok(distance(o,h)<reach+20);assert.ok(s.world.atlas.height(o.x,o.z)>-1.1||s.v.builds.some(b=>b.kind==='deck'&&inside(b,o,1)),q.a+' in the lake')}}
})
test('a house drawn by hand is a home, a cookhouse or a forge, by what stands in it',()=>{
 const wall=(kind='wall')=>({kind,mat:'timber'}),bay=(x,z,joinery,furniture=[])=>{const b={id:++s.world.w.serial,kind:'deck',x,z,y:0,r:0,owner:1,done:true,count:3,total:3,paid:{wood:3},joinery,joinRev:1,furniture};s.v.builds.push(b);return b}
 let at=null;for(let r=8;r<60&&!at;r+=2)for(let i=0;i<24&&!at;i++){const x=round(X+r*sin(i*PI/12)),z=round(Z+r*cos(i*PI/12)),h=(a,b)=>s.world.atlas.height(x+a,z+b);if(!s.v.builds.some(b=>hypot(b.x-x,b.z-z)<11)&&[[0,0],[3,0],[0,3.2],[-2,0],[5,0]].every(([a,b])=>Math.abs(h(a,b)-h(0,0))<.45)&&h(0,0)>.3)at={x,z}}
 assert.ok(at);const y0=s.world.atlas.height(at.x,at.z)+.35
 const a=bay(at.x,at.z,{e00:wall('door'),e02:wall(),e03:wall(),roof:{kind:'gable',mat:'shake',r:0}}),b=bay(at.x+3,at.z,{e00:wall('window'),e01:wall(),e02:wall()});a.y=b.y=y0
 const house=()=>buildsOf(s.v,h,s.world.atlas).find(o=>o.kind==='room'&&o.bays.some(q=>q.id===a.id))
 s.run(2);let o=house();assert.equal(o.bays.length,2);assert.equal(o.done,false);assert.match(roomNews(o),/one bay without a roof/)
 b.joinery={...b.joinery,roof:{kind:'gable',mat:'shake',r:0}};b.joinRev++;s.run(2);o=house();assert.ok(o.ready);assert.equal(o.done,false);assert.match(roomNews(o),/cot/)
 b.furniture=[{id:901,kind:'cot',x:at.x+3.6,z:at.z,r:0}];s.run(2);o=house();assert.ok(o.done);assert.equal(o.name,'Cottage');assert.equal(o.beds,1);assert.equal(s.of('room').length,1)
 b.furniture=[...b.furniture,{id:902,kind:'pot',x:at.x+2.6,z:at.z-.7,r:0}];s.run(2);o=house();assert.equal(o.as,'kitchen');assert.equal(o.role.jobs,1);assert.equal(s.of('room').length,2)
 // And somebody goes in by the door and cooks there.
 const q=d.folk[0];s.world.action(s.p,{type:'hold',op:'assign',hold:h.id,id:q.id,to:o.id});assert.equal(q.j,o.id)
 while(partOf(s.world.w.time)!=='work')s.world.w.time=round(s.world.w.time+10)
 assert.ok(s.run(200,()=>q.a==='stir'&&distance(q,b)<2.2),'never cooked: '+q.a+' '+distance(q,b).toFixed(1))
 // Closed walls are gone round.
 assert.ok(s.run(120,()=>q.a!=='stir'&&distance(q,b)>2.6))
})
test('a saved town wakes up as it was',()=>{
 const again=setting(JSON.parse(JSON.stringify(s.world.save()))),a=again.v.hearths[h.id]
 assert.deepEqual(a.folk.map(q=>[q.id,q.n,q.w,q.g]),d.folk.map(q=>[q.id,q.n,q.w,q.g]));assert.equal(again.v.holds[0].name,h.name)
 const n=again.heard.length;again.run(60);assert.ok(again.heard.slice(n).some(m=>m.op==='folk'));assert.ok(hearths(again.world)[h.id].worn)
 assert.equal(JSON.stringify(again.world.snap()).includes('hearths'),false)
})
test('some land is not for the taking',()=>{
 for(const r of reserves){const [x,z]=r.at||r.points?.[0]||r.ring?.[0]||[];if(x===undefined)continue}
 assert.match(outpostError(s.v,s.world.atlas,{kind:'camp',x:X+200,z:Z,r:0}),/./)
 assert.ok(placeName(X,Z).name.length<27)
})
test('names, wishes and jobs hold together',()=>{
 const all=[];for(let i=0;i<40;i++)all.push(newcomer(i+5,all));assert.equal(new Set(all.map(q=>q.n)).size,40)
 for(const [k,b] of Object.entries(works)){assert.ok(plans[k]?.name&&plans[k].desc,k);if(b.jobs)assert.ok(jobs[b.job],k);for(const q of spotsOf({kind:k,x:0,z:0,y:0,r:1,id:1}))assert.ok(Number.isFinite(q.x+q.z+q.a))}
 assert.ok(helper.name)
})
test('there is room for many towns, and a plain answer when there is none left',()=>{
 const world=new World(null),v=world.w.province,at={kind:'camp',x:X,z:Z,r:0}
 v.holds=Array.from({length:39},(_,i)=>({id:i+1,x:1e6+i*1000,z:0,name:'Far '+i,grade:0}))
 assert.equal(outpostError(v,world.atlas,at),'');v.holds.push({id:99,x:2e6,z:0,name:'Last',grade:0});assert.match(outpostError(v,world.atlas,at),/40 towns on the lake already/)
 v.holds=[];v.builds=Array.from({length:4999},(_,i)=>({id:i+1,kind:'lamp',x:1e6+i*9,z:0,r:0,done:true}))
 assert.equal(outpostError(v,world.atlas,at),'');v.builds.push({id:5000,kind:'lamp',x:2e6,z:0,r:0,done:true});assert.match(outpostError(v,world.atlas,at),/5,000 buildings/)
})

test('the packet forecast follows the actual food, mood, berth and bed limits',()=>{
 const h={grade:1},d={next:123,folk:[{m:40},{m:40}],crossing:60},t={beds:2,stock:{food:0}}
 const boat=()=>nextSettlers(h,d,t,100)
 assert.equal(boat().need,'beds')
 t.beds++
 assert.equal(boat().short,2)
 t.stock.food=2
 assert.equal(boat().need,'mood')
 d.folk[1].m++
 assert.deepEqual(boat(),{at:125,seats:1,in:185})
 t.beds++
 d.boat={k:'trade',in:90,at:30,stay:45}
 assert.deepEqual(boat(),{at:200,seats:2,in:260})
 d.boat={k:'settlers',n:2,in:111}
 t.stock.food=0
 assert.deepEqual(boat(),{in:111,aboard:2})
})

test('only the founder can refit the town, without changing a saved plan',()=>{
 const {world,v,p,plan,run,of}=setting()
 p.goods.wood=2
 plan('camp',X,Z)
 run(.1)
 const h=v.holds[0],before=JSON.stringify(v.builds),other=world.add('guest','Guest')
 h.with.push(other.name)
 const choose=(who,people)=>world.action(who,{type:'hold',hold:h.id,op:'builders',people})
 other.standing.elf=60
 choose(other,'elf')
 Object.assign(p.standing,{dwarf:19,elf:60,orc:20,human:-80,gral:100})
 choose(p,'dwarf')
 assert.equal(h.builders,undefined)
 p.standing.dwarf=20
 for(const id of ['gral','toString',null])choose(p,id)
 assert.equal(h.builders,undefined)
 for(const id of ['dwarf','orc','human','elf']){
  choose(p,id)
  assert.equal(h.builders,id)
  assert.equal(of('builders').at(-1).people,id)
 }
 assert.equal(JSON.stringify(v.builds),before)
 p.standing.elf=-40
 const saved=setting(JSON.parse(JSON.stringify(world.save())))
 assert.equal(saved.v.holds[0].builders,'elf')
})
