import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {sites,toWorld} from '../shared/sites.js'
import {allowed} from '../shared/talk.js'
import {reserveAt} from '../shared/reserves.js'
import {track} from '../shared/roads.js'

const roosts=sites.filter(s=>s.settle?.race==='krell')
function visit(s){
 const w=new World(),p=w.add('visitor','Visitor')
 const {x,z}=toWorld(s,0,9)
 p.travel={x,z,y:w.atlas.height(x,z),yaw:0,pitch:0,steps:0}
 return {w,p}
}
test('every roost has a dry climb outside roads and reserves, with a watch that warns first',()=>{
 assert.equal(roosts.length,5)
 for(const s of roosts){
  const {w,p}=visit(s)
  if(s.id==='high-pinion')assert.ok(s.y>139)
  for(const [a,b,c,d] of s.settle.paths){
   let last
   for(let i=0;i<=40;i++){
    const {x,z}=toWorld(s,a+(c-a)*i/40,b+(d-b)*i/40),y=w.atlas.height(x,z)
    assert.ok(!track(x,z,6)&&!reserveAt(x,z)&&!w.atlas.water(x,z),s.id)
    if(last!=null)assert.ok(Math.abs(y-last)<.9*Math.hypot(c-a,d-b)/40,s.id+' slope '+[x,z])
    last=y
   }
  }
  for(let i=0;i<50;i++)w.tick()
  const e=w.w.province.enemies.find(e=>e.group==='watch:'+s.id)
  assert.equal(e.act,'warn')
  assert.equal(p.hp,100)
  for(let i=0;i<35;i++)w.tick()
  assert.equal(e.target,p.id)
  p.standing={krell:1}
  w.tick()
  assert.ok(e.calm&&!e.wind&&!e.target)
 }
})
test('the keeper of weights only deals with welcome visitors',()=>{
 const s=roosts.find(o=>o.id==='high-pinion'),{p,w}=visit(s)
 const mark=s.marks.find(m=>m.personId==='skarra')
 const trades=mark.talk.nodes.first.choices.filter(c=>c.cost)
 assert.equal(trades.length,4)
 for(const c of trades){
  p.standing={krell:0}
  assert.ok(!allowed(c,p,w.w,s))
  p.standing.krell=1
  assert.ok(allowed(c,p,w.w,s))
 }
})
