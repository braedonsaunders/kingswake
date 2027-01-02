import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {industryTown,ridgeTown,run} from './industryTown.mjs'
import {tidings,heed} from '../shared/tidings.js'
import {mineRoute,wallSample,minerAt} from '../shared/mineWorks.js'
import {deposit} from '../shared/resources.js'
import {nearestLadder,mount} from '../shared/ladders.js'

function pit(){
 const events=[],world=new World(null,m=>events.push(m)),p=world.add('one','Owner')
 const {h,mine,d,order}=industryTown(world,p,true),{atlas}=world,v=world.w.province
 const x=ridgeTown[0]-30,z=ridgeTown[1]-4,y=-80,top={x:x-1.5,z}
 function dig(e){world.earth.push(e);atlas.apply(e)}
 for(let i=y;i<atlas.source.height(x,z);i+=2)dig({x,y:i+1,z,lo:i,hi:i+2.55,box:1,r:Math.SQRT2})
 for(let i=1;i<=27;i++)dig({x:x+i,y:y+1,z,lo:y,hi:y+2.9,r:1.5})
 const lift={x,z,top,y0:y,y1:atlas.height(top.x,z),at:y,id:'shaft:0',owner:p.id,hoist:true,yaw:-Math.PI/2}
 const track={x:x+2,z,y,dx:1,dz:0,length:25,id:'track:1',owner:p.id,at:0}
 v.shafts=[lift];v.mineRails=[track]
 order('makes',{b:mine.id,k:'cart'})
 return {world,h,p,mine,v,d,track,lift,atlas,order,events}
}

test('a settler takes a finite wall sample by cart and lift to the store',()=>{
 const {world,v,mine,d,track,lift,atlas}=pit()
 assert.equal(mine.makes,'cart')
 const route=mineRoute(atlas,v,mine)
 assert.equal(route.track,track)
 const sample=wallSample(atlas,world.earth,track)
 assert.ok(sample)
 const {ore,x,y,z}=sample,stock=d.stock[ore]
 assert.ok(run(world,450,()=>track.freight))
 assert.ok(run(world,400,()=>lift.freight))
 assert.ok(run(world,500,()=>d.stock[ore]>stock))
 assert.equal(d.stock[ore],stock+1)
 assert.deepEqual(mine.lastLoad.goods,{[ore]:1})
 assert.equal(deposit(world.earth,x,y,z,100),undefined)
 const restored=new World(JSON.parse(JSON.stringify(world.save())))
 assert.equal(deposit(restored.earth,x,y,z,100),undefined)
})

test('an offline town, an unsafe route and a passenger leave the wall untouched',()=>{
 const {world,v,mine,p,track,lift,atlas}=pit()
 const sample=wallSample(atlas,world.earth,track)
 world.active.delete(p.id)
 run(world,210)
 assert.equal(track.freight,undefined)
 assert.deepEqual(wallSample(atlas,world.earth,track),sample)
 world.active.set(p.id,p)
 lift.hoist=false
 assert.ok(!mineRoute(atlas,v,mine).track)
 lift.hoist=true
 const q={x:track.x,y:track.y,z:track.z}
 mount(q,nearestLadder(v,atlas,q));p.travel=q
 run(world,160)
 assert.equal(track.freight,undefined)
 assert.deepEqual(wallSample(atlas,world.earth,track),sample)
})

test('a full store leaves the seam intact and a player can take over a moving cart',()=>{
 const {world,atlas,d,track,v}=pit()
 const sample=wallSample(atlas,world.earth,track)
 d.stock[sample.ore]=600
 run(world,90)
 assert.equal(track.freight,undefined)
 assert.deepEqual(wallSample(atlas,world.earth,track),sample)
 d.stock[sample.ore]=0
 assert.ok(run(world,320,()=>track.freight))
 const q={x:track.x,y:track.y,z:track.z}
 mount(q,nearestLadder(v,atlas,q))
 assert.equal(track.freight,undefined)
 run(world,5)
 assert.deepEqual(wallSample(atlas,world.earth,track),sample)
})

test('a restart with the load on the surface neither duplicates nor loses it',()=>{
 const {world,d,track,atlas,h}=pit()
 const sample=wallSample(atlas,world.earth,track)
 const before=d.stock[sample.ore]
 assert.ok(run(world,400,()=>d.folk.some(q=>q.pit)))
 const game=new World(JSON.parse(JSON.stringify(world.save())))
 const home=game.w.province.hearths[h.id]
 run(game,10)
 assert.equal(home.stock[sample.ore],before)
 assert.ok(home.folk.some(q=>q.pit))
 game.add('one','Owner')
 assert.ok(run(game,420,()=>home.stock[sample.ore]>before))
 assert.equal(home.stock[sample.ore],before+1)
 assert.equal(deposit(game.earth,sample.x,sample.y,sample.z,sample.depth),undefined)
})

test('a player taking the last ore during a run cannot also pay the store',()=>{
 const {world,track,d,atlas}=pit()
 const sample=wallSample(atlas,world.earth,track)
 const before=d.stock[sample.ore]
 assert.ok(run(world,420,()=>track.freight?.loaded))
 const hit={x:sample.x,y:sample.y,z:sample.z,r:.4,pocket:sample.pocket}
 world.earth.push(hit);atlas.apply(hit)
 run(world,30)
 assert.equal(d.stock[sample.ore],before)
 assert.ok(!d.folk.some(q=>q.pit))
})

test('a flooded track stops the run and pumping it dry makes it usable again',()=>{
 const {world,track,v,mine,atlas}=pit()
 const pool={floor:track.y,level:track.y+1,runs:[0,world.earth.length-1]}
 v.mine={leaks:[],pumps:[],pools:[pool]}
 assert.ok(!mineRoute(atlas,v,mine,world.earth).track)
 pool.level=pool.floor
 assert.equal(mineRoute(atlas,v,mine,world.earth).track,track)
})

test('one miner rides down, steps aside for either visitor and stops on a flood',()=>{
 const {world,p,v,h,d,mine,track,lift}=pit()
 const visitor=world.add('two','Visitor')
 assert.ok(run(world,400,()=>track.crew?.stage==='cage'))
 const q=d.folk.find(q=>q.j===mine.id)
 assert.equal(track.crew.q,q.id)
 assert.equal(track.crew.h,h.id)
 run(world,3)
 const at=minerAt(track,lift,world.w.time)
 assert.ok(at.y<lift.y1&&at.y>lift.y0)
 const book=tidings()
 book.look(world.snap())
 const first=heed(null,JSON.parse(JSON.stringify(book.welcome(book.view(p.id)))))
 assert.ok(run(world,60,()=>track.crew?.stage==='pick'))
 const face=minerAt(track,lift,world.w.time)
 assert.ok(face.pick)
 visitor.travel={x:face.x,y:face.y,z:face.z,yaw:0,pitch:0,steps:0}
 run(world,.8)
 book.look(world.snap())
 const here=heed(first,JSON.parse(book.since(first.rev,book.view(p.id))))
 const join=heed(null,JSON.parse(JSON.stringify(book.welcome(book.view(visitor.id)))))
 const spot=({w})=>minerAt(w.province.mineRails[0],w.province.shafts[0],w.time)
 assert.deepEqual(spot(here),spot(join))
 assert.ok(!spot(here).pick)
 assert.ok(Math.abs(spot(here).x-face.x)>.8)
 visitor.travel.x-=4
 run(world,2)
 assert.ok(minerAt(track,lift,world.w.time).pick)
 v.mine={leaks:[],pumps:[],pools:[{floor:track.y,level:track.y+1,runs:[0,world.earth.length-1]}]}
 run(world,1.4)
 assert.equal(track.crew,undefined)
 assert.ok(!q.haul)
})

test('two assigned miners split the windlass and face and a restart clears the ride',()=>{
 const {world,d,mine,track,lift,order}=pit()
 order('assign',{id:d.folk[1].id,to:mine.id})
 // They set out from different work, and the seam holds two loads, so the
 // second hand may only reach the rim as the first cart comes back.
 const hands=()=>d.folk.filter(q=>q.j===mine.id)
 const rim=()=>hands().find(q=>q.id!==track.crew?.q&&q.a==='lift'&&Math.hypot(q.x-lift.top.x,q.z-lift.top.z)<2)
 assert.ok(run(world,400,()=>track.crew&&rim()))
 assert.equal(hands().length,2)
 const restored=new World(JSON.parse(JSON.stringify(world.save())))
 run(restored,1)
 assert.equal(restored.w.province.mineRails[0].crew,undefined)
 assert.ok(!restored.earth.some(e=>e.worked))
})
