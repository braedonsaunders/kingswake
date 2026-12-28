// Getting out of corners no mason ever meant a person to see the inside of.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {district} from '../shared/streets.js'
import {townAt} from '../shared/lakeside.js'
import {ways,wedged} from '../shared/unstuck.js'

const world=()=>{const news=[],w=new World(null,()=>{}),p=w.add('one','Rowan');w.emit=e=>news.push(e);p.atYard=false;w.w.province.encounters??={};return {w,p,news}}
const stand=(w,p,id,x,z)=>{const d=district(w.atlas.source,w.atlas.ports.find(o=>o.id===id)),q=d.world(x,z);p.travel={...q,y:d.ground(q.x,q.z),yaw:0,pitch:0,steps:0,swim:false,depth:0};p.district=id;return d}

test('whoever is walled in is handed out, close by and on the same floor',()=>{
 for(const [id,x,z] of [['west',4.4,-66.6],['west',4.4,-67.4],['pine',4,-64],['salt',-9.5,-50]]){
  const {w,p,news}=world(),d=stand(w,p,id,x,z),was={...p.travel}
  if(!wedged(w.atlas,p.travel,w.w.province))continue
  w.w.time+=5;w.action(p,{type:'expedition',op:'free',auto:true})
  const q=p.travel,r=Math.hypot(q.x-was.x,q.z-was.z)
  assert.ok(r>.3&&r<17,id+' '+r.toFixed(1));assert.ok(!d.blocked(q.x,q.z));assert.ok(ways(w.atlas,q,w.w.province)>=12,id)
  assert.ok(news.some(e=>e.type==='expedition'&&e.only===p.id&&e.travel),'nobody told them')
 }
})
test('nobody is moved for leaning on a wall, and nobody asks their way out of a fight',()=>{
 const {w,p}=world(),d=stand(w,p,'west',0,-20),was=p.travel.x;w.w.time+=5
 w.action(p,{type:'expedition',op:'free',auto:true});assert.equal(p.travel.x,was)
 w.w.time+=5;w.action(p,{type:'expedition',op:'free'});assert.notEqual(p.travel.x,was)
 assert.ok(d.ground(p.travel.x,p.travel.z)>0)
})
test('asked again and again it ends up in the open square',()=>{
 const {w,p}=world(),d=stand(w,p,'west',4.4,-66.6)
 for(let i=0;i<4;i++){w.w.time+=4;w.action(p,{type:'expedition',op:'free'})}
 assert.ok(Math.hypot(p.travel.x-d.spawn.x,p.travel.z-d.spawn.z)<1.5)
 assert.equal(townAt(w.atlas,p.travel.x,p.travel.z).port.id,'west')
})
