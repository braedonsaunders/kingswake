// A ship in port lies where people can see her: along the pier, with a plank down.
import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {World} from '../server/world.js'
import {realmLand,townAt,walkable} from '../shared/lakeside.js'
import {pierside} from '../shared/harbours.js'
import {hulls,specs,vessel} from '../shared/navy.js'
import {hull as steam,routeOf,ships,steamAt} from '../shared/steamers.js'
import {laneBoats,craft,whereAt} from '../shared/traffic.js'
import {slipOf,hull as skiff} from '../shared/skiffs.js'
const {sin,cos,abs,hypot,max}=Math
const chart=realmLand(loadAtlas()),kinds=Object.keys(hulls)
const lies=kinds.flatMap(k=>chart.ports.map(p=>({k,p,at:pierside(chart,p,vessel('a',p,k))}))).filter(o=>o.at)
// Two hulls as oblongs. How far apart they are, or less than nothing.
function gap(a,b){
 let far=-1e9
 for(const o of [a,b])for(const [x,z] of [[sin(o.yaw),-cos(o.yaw)],[cos(o.yaw),sin(o.yaw)]]){
  const reach=s=>abs(sin(s.yaw)*x-cos(s.yaw)*z)*s.L/2+abs(cos(s.yaw)*x+sin(s.yaw)*z)*s.B/2
  far=max(far,abs((a.x-b.x)*x+(a.z-b.z)*z)-reach(a)-reach(b))
 }
 return far
}
test('a first ship has a berth at every town, and most others at most of them',()=>{
 for(const k of ['swift','heron'])assert.equal(lies.filter(o=>o.k===k).length,chart.ports.length,k)
 for(const k of ['trader','brig'])assert.ok(lies.filter(o=>o.k===k).length>=11,k)
})
test('she floats, touches nothing and her plank comes down on bare boards',()=>{
 for(const {k,p,at} of lies){
  const what=k+' at '+p.id,h=specs({...vessel('a',p,k)}),me={...at,L:h.L,B:h.B}
  assert.ok(at.clear,what+': something stands where the plank comes down')
  for(let u=-h.L/2;u<=h.L/2;u+=1)for(const v of [-h.B/2,0,h.B/2]){const x=at.x+sin(at.yaw)*u+cos(at.yaw)*v,z=at.z-cos(at.yaw)*u+sin(at.yaw)*v;assert.ok(chart.height(x,z)<-.7,what+' is aground')}
  const s=slipOf(chart,p.id);assert.ok(!s||gap(me,{...s,L:skiff.L,B:skiff.B})>1.5,what+' lies on the skiff')
  for(const b of at.D.boats){const w=at.D.world(b.x,b.z);assert.ok(gap(me,{...w,yaw:at.D.yaw,L:b.rig?7.6:4.8,B:1.9})>.2,what+' lies on a small boat')}
  const q={...at.gate,yaw:0,swim:false,depth:0};assert.ok(walkable(chart,q,at.gate.x,at.gate.z,{builds:[]}),what+': nobody can stand at the plank')
 }
})
test('neither the steamers nor the packets come anywhere near her',()=>{
 let near=1e9,seen=0
 const out={},check=(id,o,L,B)=>{for(const l of lies){if(id&&l.p.id!==id||hypot(o.x-l.at.x,o.z-l.at.z)>L/2+30)continue;seen++;const h=l.at.h,g=gap({...l.at,L:h.L,B:h.B},{...o,L,B});if(g<near)near=g;assert.ok(g>.3,l.k+' at '+l.p.id+' is '+g.toFixed(2)+' m from '+(o.what||'a steamer'))}}
 for(const s of new Map(ships.map(s=>[s.round.id,s])).values()){const {P}=routeOf(s.round);for(let t=0;t<P;t+=1.5)check(0,steamAt(chart,s,t,null,out),steam.L,steam.W)}
 for(const o of laneBoats(chart))if(o.k==='packet')for(let t=0;t<o.P;t+=1){const q=whereAt(o,t,out);if(q&&q.x!=null)check(0,{...q,what:'a packet'},craft.packet.L,craft.packet.B)}
 assert.ok(seen>500,'nobody came to a pier at all: '+seen)
})
test('the server puts her there, and casts off from the open water beyond',()=>{
 const world=new World(undefined,()=>{}),p=world.add('k','Newcomer'),s=p.ship,at=pierside(world.atlas,world.atlas.ports[0],s)
 assert.ok(hypot(s.x-at.x,s.z-at.z)<.01,'a new ship lies '+hypot(s.x-at.x,s.z-at.z).toFixed(0)+' m from her berth')
 world.action(p,{type:'expedition',op:'land',port:'west'});assert.equal(townAt(world.atlas,p.travel.x,p.travel.z)?.port.id,'west')
 assert.ok(hypot(p.travel.x-s.x,p.travel.z-s.z)<16,'she cannot be seen from where one comes ashore')
 world.action(p,{type:'expedition',op:'yard'});world.action(p,{type:'navy',op:'depart',rev:s.rev,port:'west'})
 assert.ok(s.active);assert.ok(hypot(s.x-at.x,s.z-at.z)>40);assert.ok(world.atlas.height(s.x,s.z)<-3)
})
