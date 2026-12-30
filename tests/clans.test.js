// Friends who share everything, and strangers who share nothing.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {clanOf,asksFor,ours} from '../shared/clans.js'
import {manages,mayBuild} from '../shared/stores.js'
import {canBuild} from '../server/goods.js'
import {chestOwner} from '../shared/goods.js'
import {vehicle} from '../shared/transport.js'
const lake=()=>{const heard=[],world=new World(undefined,m=>heard.push(structuredClone(m))),[a,b,c]=['Ash','Birch','Cedar'].map(n=>world.add(n.toLowerCase(),n));const act=(p,op,o={})=>world.action(p,{type:'clan',op,...o});return {world,heard,a,b,c,act,w:world.w,said:p=>heard.filter(m=>m.only===p.id).map(m=>m.text).join(' | ')}}
const join=(l,p,q)=>{l.act(p,'invite',{id:q.id});l.act(q,'join',{clan:clanOf(l.w,p).id})}
test('when friends invite each other at once the first invitation still works',()=>{
 const l=lake(),{a,b,w}=l
 l.act(a,'invite',{id:b.id})
 l.act(b,'invite',{id:a.id})
 assert.equal(w.clans.length,1)
 assert.match(l.said(b),/already invited/)
 l.act(b,'join',{clan:clanOf(w,a).id})
 assert.ok(ours(b.id,a)&&ours(a.id,b))
})
test('one invitation shares towns, buildings and chests both ways, wherever they stand',()=>{
 const l=lake(),{a,b,c,w}=l,v=w.province
 v.holds=[{id:900,name:'Ash Town',x:0,z:0,owner:a.id,with:[]}]
 const cabin={kind:'deck',x:5000,z:5000,owner:b.id},inTown={kind:'deck',x:10,z:0,owner:a.id},box={owner:a.id,locked:true}
 assert.ok(!manages(v.holds[0],b)&&!mayBuild(v,a,cabin)&&!canBuild(w,b,inTown)&&!chestOwner(box,b))
 l.act(a,'invite',{id:b.id});assert.ok(!manages(v.holds[0],b),'an invitation alone shares nothing');assert.equal(asksFor(w,b).length,1);assert.match(l.said(b),/Ash invites you/)
 l.act(b,'join',{clan:clanOf(w,a).id})
 assert.ok(manages(v.holds[0],b)&&mayBuild(v,a,cabin)&&canBuild(w,b,inTown)&&chestOwner(box,b))
 assert.ok(!manages(v.holds[0],c)&&!mayBuild(v,c,cabin)&&!chestOwner(box,c))
 l.act(b,'leave');assert.ok(!manages(v.holds[0],b)&&!mayBuild(v,a,cabin)&&!chestOwner(box,b));assert.equal(w.clans.length,0);assert.ok(!a.kin&&!b.kin)
})
test('it still holds while the owner is away and after a restart, and whoever is away can be asked',()=>{
 const l=lake(),{a,b,c,w,world}=l;join(l,a,b);world.remove(b)
 assert.ok(ours(b.id,a));world.remove(c);l.act(a,'invite',{name:'CEDAR'});assert.equal(asksFor(w,c).length,1)
 const again=new World(JSON.parse(JSON.stringify(world.save())),()=>{}),p=again.add('birch','Birch'),q=again.add('cedar','Cedar')
 assert.ok(ours(a.id,p)&&!again.active.has(a.id));again.action(q,{type:'clan',op:'join',clan:again.w.clans[0].id});assert.deepEqual(q.kin.sort(),[a.id,b.id].sort());assert.deepEqual(p.kin.sort(),[a.id,c.id].sort())
 const seen=again.snap();assert.equal(seen.w.roll[a.id],'Ash');assert.equal(seen.players.find(o=>o.id===q.id).kin.length,2)
})
test('only the leader renames, removes and hands over, and a clan always has a leader',()=>{
 const l=lake(),{a,b,c,w}=l;join(l,a,b);join(l,b,c);const k=clanOf(w,a);assert.equal(k.with.length,3)
 l.act(b,'remove',{id:c.id});l.act(b,'name',{name:'Mine'});assert.equal(k.with.length,3);assert.match(l.said(b),/Only the clan leader/)
 l.act(a,'name',{name:' The  <b>Otters</b> '});assert.equal(k.name,'The bOttersb');l.act(a,'lead',{id:b.id});assert.equal(k.lead,b.id)
 l.act(b,'remove',{id:a.id});assert.ok(!clanOf(w,a)&&!a.kin);l.act(b,'leave');assert.equal(w.clans.length,0)
 for(const o of [{op:'invite'},{op:'invite',id:a.id},{op:'invite',name:'nobody'},{op:'invite',name:{}},{op:'join',clan:5},{op:'join'},{op:'leave'},{op:'remove',id:b.id},{op:'__proto__'},{}])l.world.action(a,{type:'clan',...o})
 assert.equal(w.clans.length,0)
})
test('an answer needs an invitation, and one person is in one clan',()=>{
 const l=lake(),{a,b,c,w}=l;l.act(a,'invite',{id:b.id});const k=clanOf(w,a);l.act(c,'join',{clan:k.id});assert.equal(k.with.length,1)
 l.act(b,'decline',{clan:k.id});assert.equal(w.clans.length,0);join(l,a,b);l.act(c,'invite',{id:b.id});l.act(b,'join',{clan:clanOf(w,c).id});assert.equal(clanOf(w,b).lead,a.id)
})
test('the clan drives what the clan owns, one at the reins and the others beside',()=>{
 const l=lake(),{a,b,c,w,world}=l,at=world.atlas;join(l,a,b)
 let s=null;for(let i=0;i<4000&&!s;i++){const x=-19000+i%80*14,z=1500+(i/80|0)*14,y=at.height(x,z);if(y>2&&[[4,0],[-4,0],[0,4],[0,-4]].every(([p,q])=>Math.abs(at.height(x+p,z+q)-y)<.5))s={x,z,y}}
 const v=vehicle(++w.serial,'buggy',a.id,{...s,yaw:0});w.province.vehicles[v.id]=v
 for(const p of [a,b,c]){p.ship.active=false;p.travel={x:s.x+1.6,z:s.z,y:s.y,yaw:0,pitch:0,steps:0}}
 const go=(p,op)=>world.action(p,{type:'transport',op,id:v.id})
 go(c,'take');assert.ok(!c.travel.ride);go(b,'take');assert.equal(b.travel.ride,v.id);assert.ok(!b.travel.passenger)
 go(a,'take');assert.ok(!a.travel.ride,'two at the reins');go(a,'passenger');assert.ok(a.travel.passenger)
 world.action(b,{type:'transport',op:'move',x:v.x,y:v.y,z:v.z-.4,yaw:0,v:3});assert.equal(v.v,3)
 world.action(b,{type:'transport',op:'move',x:v.x,y:v.y,z:v.z,yaw:0,v:0});go(b,'stop');assert.ok(!b.travel.ride);assert.equal(v.owner,a.id)
})
