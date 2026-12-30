import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {realmLand,strokeLow} from '../shared/lakeside.js'
import {earthArchive,receiveEarth,receiveStroke,worked} from '../shared/earthArchive.js'
import {chamberAt,probe} from '../shared/mineChambers.js'
import {checkStroke,PATCH_LIMIT} from '../shared/digging.js'

const base={height:()=>6,water:()=>false},wire=o=>JSON.parse(JSON.stringify(o))
const rooms={},chart=realmLand(base)
for(let i=-1312;i< -1152;i++)for(let j=-18;j< -14;j++){
 const r=chamberAt(i,j,24)
 if(r&&!rooms[r.kind]&&r.cuts.every(hit=>checkStroke({atlas:chart,v:{},hit}).ok))rooms[r.kind]=r
}
const approach=r=>({x:r.x,y:r.y+1.4,z:r.z+4.1,r:1.35,hi:r.y+2.7,lo:r.y})
test('the same fold holds six different rooms and gives a warning before the breakthrough',()=>{
 assert.equal(Object.keys(rooms).length,6)
 for(const r of Object.values(rooms)){
  const chart=realmLand(base),hit=approach(r)
  assert.deepEqual(probe(chart,{},hit)?.cuts,r.cuts)
  if(['dry','river','crystal'].includes(r.kind))assert.ok(r.cuts[0].hi-r.y>=6)
  if(r.kind==='crystal')assert.ok(r.cuts.some(c=>c.lo>r.y+1))
  assert.ok(probe(chart,{},{...hit,z:r.z+6.85})?.hint)
  const e=r.cuts.at(-1)
  chart.apply({...e,fill:true})
  assert.equal(probe(chart,{},hit),undefined)
  assert.equal(probe(realmLand(base),{mineProps:[{...e,h:4}]},hit),undefined)
 }
})
test('a protected site touching only the far wall keeps the whole working closed',()=>{
 const room=chamberAt(-1309,-16,24)
 assert.equal(room.kind,'book')
 assert.equal(checkStroke({atlas:chart,v:{},hit:room.cuts[2]}).reason,'site')
 assert.equal(probe(chart,{},approach(room)),undefined)
})
test('natural chambers spend no stroke allowance',()=>{
 const r=rooms.crystal,chart=realmLand(base),hit=approach(r)
 for(let i=0;i<PATCH_LIMIT;i++)chart.apply(r.cuts[i%r.cuts.length])
 assert.ok(checkStroke({atlas:chart,v:{},hit}).ok)
})

test('one stroke opens the whole room to a second tunnel, late arrivals and a restart',()=>{
 const r=rooms.crystal,{x,y,z}=r,events=[]
 let saved
 const game=new World(null,m=>{
  if(m.type==='earthPage')saved=wire(game.save())
  events.push(m)
 })
 const p=game.add('p','Miner'),friend=game.add('q','Friend')
 for(const [who,dx] of [[p,0],[friend,5]]){
  const e={x:x+dx,y:y+1,z:z+6.25,r:1.53,lo:y,hi:y+2.9}
  game.earth.push(e);game.atlas.apply(e)
  who.travel={x:e.x,y,z:e.z,steps:0,yaw:0,pitch:0};who.ship.active=false
 }
 p.tool='shovel'
 const watch=earthArchive(game.earth),peer=watch(),far=watch(),join=watch()
 const distant={travel:{x:x+800,z}}
 function start(who,at){
  const {earth,earthPage}=wire(who.welcome(at)),land=realmLand(base,earth)
  receiveEarth(earth,earthPage,land)
  return {earth,land}
 }
 const other=start(peer,friend),late=start(far,distant)
 game.action(p,{type:'expedition',op:'attack',stroke:2})
 const messages=events.filter(e=>e.type==='earthPage')
 assert.equal(messages.length,1,JSON.stringify(events.slice(-3)))
 const m=wire(messages[0]),now=start(join,friend)
 assert.equal(worked(game.earth),3)
 assert.ok(peer.includes(m.e)&&!far.includes(m.e))
 receiveEarth(other.earth,m,other.land)
 receiveEarth(now.earth,m,now.land)
 receiveEarth(late.earth,wire(far.move(friend)),late.land)
 const restart=new World(saved)
 const legacy=realmLand(base)
 for(const [i,e] of m.rows)legacy.apply(e,i)
 for(const c of r.cuts)assert.ok(!legacy.solid(c.x,c.y,c.z))
 for(const {earth,land} of [other,late,now,{earth:restart.earth,land:restart.atlas}]){
  assert.deepEqual(earth,game.earth)
  assert.equal(worked(earth),3)
  for(const c of r.cuts){
   assert.equal(land.floor(c.x,c.y,c.z),game.atlas.floor(c.x,c.y,c.z))
   assert.ok(land.floor(c.x,c.y,c.z)<=strokeLow(c))
   assert.equal(land.solid(c.x,c.y,c.z),false)
  }
 }
})

test('only the first working in a harbour district has the pay book',()=>{
 const atlas={...chart,nearest:()=>({id:'west',landX:0,landZ:0})}
 const hit=approach(rooms.book),first=probe(atlas,{},hit)
 assert.equal(first.district,'west')
 const next=probe(atlas,{mine:{books:{west:true}}},hit)
 assert.equal(next.cuts[0].discovery,'working')
 assert.ok(!next.notice.includes('pay book'))
})

test('a distant breakthrough costs only its opening stroke when the next local cut arrives',()=>{
 const page=[]
 receiveStroke(page,{e:approach(rooms.crystal),index:8,worked:2})
 assert.equal(worked(page),2)
})

test('a local pool can be pumped without flooding a lower passage',async()=>{
 const {drainMap,poolAt,mineTool}=await import('../shared/mineWater.js')
 const {cuts,x,y,z}=rooms.pool
 const earth=[...cuts,{x,y:y-4,z,r:1.1,lo:y-6,hi:y}]
 const land=realmLand(base,earth),mine={leaks:[],pumps:[],pools:[{sump:true,runs:[0,cuts.length-1],floor:y-2.1,level:y-.13}]}
 drainMap(land,earth,mine)
 assert.equal(poolAt(land,mine,x,y-4,z),undefined)
 assert.ok(poolAt(land,mine,x,y-1,z))
 mineTool(land,{mine},{x:x+2.02,y,z},'pump',()=>true,1)
 assert.equal(mine.pumps.length,1)
})

test('the river grows louder towards the step and goes quiet after pumping',async()=>{
 const {Director}=await import('../src/audioDirector.js')
 const {cuts,x,y,z}=rooms.river,chart=realmLand(base,cuts)
 const pool={sump:true,runs:[0,cuts.length-1],level:y-.13,floor:y-.68}
 const director=new Director({emit(){}}),g={walker:{x,y,z},p:{},earth:cuts,w:{province:{mine:{leaks:[],pools:[pool]}}},day:1,weather:{}}
 const volume=()=>director.look(g,{chart}).plan['cave-falls']
 const near=volume()
 g.walker.z+=2.4
 assert.ok(near>volume())
 pool.level=pool.floor
 assert.equal(volume(),undefined)
})

test('new basins have sloping wet shelves as well as deep water',()=>{
 for(const r of [rooms.pool,rooms.river]){
  const chart=realmLand(base,r.cuts)
  let shallow=0,deep=0
  for(let i=-24;i<=24;i++)for(let j=-24;j<=24;j++){
   const x=r.x+i*.1,z=r.z+j*.1,d=r.water-chart.floor(x,r.water,z)
   if(d>.04&&d<.42)shallow++
   if(d>.5)deep++
  }
  assert.ok(shallow>80&&deep>180)
 }
})
