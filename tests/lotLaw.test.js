import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {onFire,tickField,landingHeight} from '../server/field.js'
import {openShop} from '../shared/shops.js'
import {books} from '../server/shops.js'
import {lotsNear,wardAt} from '../shared/lots.js'
import {lotBase,lotWorld,lotPlan} from '../shared/lotPlan.js'
import {lotShop} from '../shared/lotShops.js'
import {lawAt} from '../shared/lawPlaces.js'
import {jurisdiction,clear} from '../server/justice.js'

const l=lotsNear(33800,-9150,4000).find(l=>Math.hypot(l.x-33800,l.z+9150)>800&&
 wardAt(l.x,l.z)?.city==='crown'&&lotShop(l)?.kind==='general'&&lotPlan(l).stairs)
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

test('one change drawer per night, common to both players, with a witness in the room',()=>{
 const g=new World(),p=g.add('iris','Iris'),b=g.add('reed','Reed')
 g.w.time=500
 const q=visit(g,p)
 visit(g,b)
 const take=o=>g.action(o,{type:'shop',op:'pilfer',id:s.id})
 const before=p.gold
 take(p)
 g.w.time=1800
 q.y+=3.3;take(p);q.y-=3.3
 assert.equal(p.gold,before)
 const till=books(g.w,s),total=till.gold+p.gold+b.gold
 take(p)
 assert.equal(p.gold,before+2)
 assert.equal(p.justice?.charge,'burglary')
 g.w.time=2401
 take(b)
 assert.equal(till.gold,118+(s.large?120:0))
 assert.equal(till.gold+p.gold+b.gold,total)
})

test('fire stays on the struck floor and bills property damage once, a hearth does neither',()=>{
 const g=new World(),p=g.add('iris','Iris')
 g.w.time=500
 const q=visit(g,p),game=g.marches,at={...q,y:q.y+3.3+.45}
 at.y=landingHeight(game,at)
 assert.ok(Math.abs(at.y-q.y-3.3)<.001)
 onFire(game,at,p.id)
 game.w.fields.at(-1).hearth=true
 tickField(game)
 assert.ok(openShop(g.w,s))
 onFire(game,at,p.id)
 tickField(game)
 const fine=p.justice?.fine
 assert.ok(fine>0)
 assert.equal(p.justice.charge,'vandalism')
 assert.ok(!openShop(g.w,s))
 tickField(game)
 assert.equal(p.justice.fine,fine)
 g.w.time+=301
 assert.ok(openShop(g.w,s))
})
