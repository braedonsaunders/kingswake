import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {lotsNear,wardAt} from '../shared/lots.js'
import {lotBase,lotWorld} from '../shared/lotPlan.js'
import {lotShop} from '../shared/lotShops.js'
import {lawAt} from '../shared/lawPlaces.js'
import {jurisdiction,clear} from '../server/justice.js'

const l=lotsNear(33800,-9150,4000).find(l=>Math.hypot(l.x-33800,l.z+9150)>800&&
 wardAt(l.x,l.z)?.city==='crown'&&lotShop(l)?.kind==='general'&&l.floors>=2)
const s=lotShop(l),[c]=s.counters
function visit(g,p){
 p.travel={...lotWorld(l,c.x,c.z+1.5),y:lotBase(g.atlas,l),yaw:-l.yaw,pitch:0,steps:0}
 return p.travel
}
test('the street watch answers to the harbour and cannot see through a shop wall',()=>{
 const g=new World(),p=g.add('iris','Iris')
 g.w.time=500
 const shore=p.travel,q=visit(g,p),d=jurisdiction(g,q)
 assert.ok(d.ward)
 assert.equal(d,lawAt(g.atlas,q.x,q.z))
 assert.equal(d.port.id,'crown')
 assert.ok(!clear(d,q,{...lotWorld(l,0,-l.d/2-1),y:q.y}))
 assert.ok(clear(d,q,{...lotWorld(l,c.x,c.z-1),y:q.y}))
 g.tick()
 const post=g.watch.posts.get(d.key)
 assert.ok(post.guards.length)
 for(const guard of post.guards)assert.ok(!d.blocked(guard.x,guard.z))
 p.travel=shore
 g.tick()
 assert.ok(!g.watch.posts.has(d.key))
 visit(g,p)
 p.gear.musket=8;p.loaded={musket:1};p.aim=true;p.tool='musket'
 g.action(p,{type:'shop',id:s.id,op:'rob'})
 for(let i=0;i<45;i++)g.tick()
 assert.equal(p.justice.port,'crown')
 assert.ok(p.justice.fine>0)
})
