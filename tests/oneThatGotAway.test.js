import assert from 'node:assert/strict'
import test from 'node:test'
import {PerspectiveCamera} from 'three'
import {roomBuilder} from '../src/roomBuild.js'
import {makeLine} from '../src/line.js'
import {World} from '../server/world.js'
import {buildStart,starts} from '../server/starts.js'
import {checkIce} from '../server/ice.js'
import {yearStartFor} from '../shared/season.js'
import {iceHeight} from '../shared/ice.js'
import {seeded} from '../shared/rules.js'
import {fishPeg,placementError} from '../shared/workshop.js'
import {species,feeding,seasons,shoal,castLane,seam,spot,haunt,gramsAt,rod} from '../shared/angling.js'
import {greatFish,mountKey} from '../shared/greatFish.js'

const crew=['Rowan','Iris'].map(name=>({key:name.toLowerCase(),name}))
const fresh=()=>buildStart(starts.get('one-that-got-away'),crew)
function load(game){
 const world=new World(JSON.parse(JSON.stringify(game.save())))
 return [world,...crew.map(o=>world.add(o.key,o.name))]
}
test('the lift waits for a confirmed tick when a frame runs ahead of the lake',()=>{
 const line=makeLine()
 line.hear(974.4)
 assert.ok(line.now(performance.now()/1000+.3)>974.628)
 assert.equal(line.confirmed,974.4)
 line.hear(974.7)
 assert.equal(line.confirmed,974.7)
})
test('the guide, seasonal preferences and game clock describe the same water',()=>{
 assert.equal(Object.values(species).filter(s=>!s.inland).length,18)
 const game=fresh(),p=game.active.values().next().value,q=p.travel
 const lane=castLane(game.atlas,q,2)
 for(const [i,season] of seasons.entries()){
  const {w}=game
  w.yearStart=yearStartFor(w.time,[4,7,10,1][i],7)
  const a=spot(game.atlas,q,lane,.6,w.time,w)
  assert.equal(a.season,season)
  for(const [id,s] of Object.entries(species)){
   const {depth,rate}=shoal(id,season)
   assert.ok(depth>0&&rate>0&&greatFish[id].trick)
   const score=d=>feeding({...a,depth:d,...s.inland?{level:2,fish:s.name}:{}},s.bait.indexOf(1)).find(o=>o.id===id).weight
   assert.ok(score(depth)>score(depth/2)&&score(depth)>score(depth*2),id)
  }
 }
 assert.ok(shoal('burbot','Winter').rate>shoal('burbot','Summer').rate)
 assert.ok(shoal('perch','Spring').depth<shoal('perch','Autumn').depth)
 assert.equal(new Set(Object.values(greatFish).map(f=>f.lift)).size,20)
})

function hooked(ice=false){
 const game=fresh(),{w,atlas}=game,[a,b]=game.active.values(),tale=ice?greatFish.burbot:greatFish.perch
 game.anglerRandom=seeded(615)
 if(ice){
  w.time=1760;w.yearStart=yearStartFor(w.time,1,9);checkIce(game)
  Object.assign(a.travel,{x:tale.x,z:tale.z+1.45,y:iceHeight,yaw:0})
 }
 const q=a.travel,lane=castLane(atlas,q,rod(a))
 const aim=seam(q,lane,w.time),held=Math.acos(1-2*aim)*1.32/Math.PI
 const act=(op,params={})=>game.action(a,{type:'angling',op,...params})
 assert.equal(haunt(spot(atlas,q,lane,aim,w.time,w),tale.lure),ice?'burbot':'perch')
 act('wind',{lure:tale.lure})
 for(let n=0;n<Math.round(held*10);n++)game.tick()
 act('cast',{held})
 const f=a.fishing
 assert.ok(f.accurate)
 assert.equal(f.trail,ice?'burbot':'perch')
 assert.equal(f.season,ice?'Winter':'Summer')
 for(let i=0;i<150&&f.phase!=='bite';i++){
  if(f.phase==='wait'&&w.time>=f.tugAt+.1&&f.tug==null)act('tug')
  game.tick()
 }
 assert.equal(f.phase,'bite')
 game.tick();game.tick();game.tick()
 act('strike')
 assert.ok(f.great&&f.phase==='fight')
 return {game,a,b,act,f}
}
test('a lighter reel gives line under the same pull, tight drag holds the fish',()=>{
 const turns=[-1,0,1].map(drag=>{
  const {game,f,act}=hooked()
  for(let n=0;n<11;n++){
   act('play',{reeling:n<3,lean:0,drag:n?drag:7})
   if(!n)assert.equal(f.drag,0)
   game.tick()
  }
  assert.ok(f.run)
  return f
 })
 for(let i=1;i<3;i++){
  assert.ok(turns[i].payout<turns[i-1].payout)
  assert.ok(turns[i].tension>turns[i-1].tension)
 }
})
function tire({game,f,act}){
 let reeling=true,slipped=false
 for(let n=0;n<240&&f.phase==='fight';n++){
  if(f.tension>.6)reeling=false
  if(f.tension<.38)reeling=true
  act('play',{reeling,lean:-f.side,drag:f.run?-1:0})
  game.tick();game.tick()
  if(f.payout)slipped=true
 }
 assert.equal(f.phase,'net')
 return slipped
}
test('Coal Wick takes line down through the hole and comes back up to the net',()=>{
 const trip=hooked(true),{f}=trip,{x,z}=f
 assert.ok(f.down>=4)
 assert.ok(tire(trip))
 assert.equal(f.down,0)
 assert.deepEqual([f.x,f.z],[x,z])
})
test('a friend nets Brass Button once, the angler releases, hangs, moves and packs the replica',()=>{
 const trip=hooked(),{game,a,b,f,act}=trip
 tire(trip)
 const help=at=>game.action(b,{type:'angling',op:'assist',who:a.id,at})
 const before=b.growth.xp.fishing
 b.travel.x+=9;help(f.at);b.travel.x-=9
 help(f.at-1)
 assert.equal(b.growth.xp.fishing,before);assert.equal(a.angling.catch,null)
 help(f.at);help(f.at)
 assert.equal(b.growth.xp.fishing,(before||0)+3)
 assert.equal(b.angling.landed,0)
 assert.equal(a.angling.catch.netter,b.name)
 assert.equal(a.angling.catch.g,Math.round(gramsAt(species.perch,36)))
 const kind=mountKey('perch'),base=game.w.province.builds[0]
 const place=(op,params)=>game.action(a,{type:'workshop',base:base.id,op,kind,source:'stores',...params})
 const peg=fishPeg(base,kind,2,0)
 place('place',peg)
 assert.equal(base.furniture.length,0)
 act('harvest',{choice:'release'})
 place('place',{...peg,z:base.z})
 assert.equal(a.stores[kind],1)
 place('place',peg)
 assert.equal(a.stores[kind],0)
 const item=base.furniture[0]
 assert.ok(item.hung)
 const strip=()=>game.action(a,{type:'joinery',id:base.id,slot:'e02',kind:'strip',rev:base.joinRev})
 strip()
 assert.ok(base.joinery.e02)
 const [saved,back]=load(game)
 assert.ok(saved.w.province.builds[0].furniture[0].hung)
 assert.equal(back.stores[kind],0)
 place('move',{x:base.x,z:base.z-.48,r:0,id:item.id,rev:item.rev})
 assert.equal(item.hung,false)
 strip();assert.ok(!base.joinery.e02)
 place('store',{id:item.id,rev:item.rev})
 assert.equal(a.stores[kind],1)
})
test('the largest carving fits each solid side but no empty bay, door or window',()=>{
 const kind=mountKey('sturgeon')
 for(let r=0;r<4;r++)for(let side=0;side<4;side++){
  const b={kind:'deck',r,x:3,z:-9,joinery:{}}
  const slot='e0'+((side-r+4)%4)
  for(const kindOf of ['door','window','arch','rail','wall']){
   b.joinery[slot]={kind:kindOf}
   const peg=fishPeg(b,kind,side,0)
   if(kindOf!=='wall'){assert.ok(!peg);continue}
   assert.equal(placementError(b,{kind,...peg}),'')
   assert.ok(placementError(b,{...peg,kind:'bed'}))
  }
 }
})

test('the ordinary room sight on the fishing stage chooses wall or floor and the server accepts the ghost',()=>{
 const [game,p]=load(fresh()),kind=mountKey('perch'),q=p.travel,base=game.w.province.builds[0]
 p.stores[kind]=1
 const g={mode:'survey',p,w:game.w,walker:q,survey:{room:{kind,r:1}}}
 const rooms=roomBuilder(g,{pose(){},send:(type,args)=>game.action(p,{type,...args})})
 const camera=new PerspectiveCamera()
 camera.position.set(q.x,q.y+1.64,q.z)
 function aim(y,z){
  camera.lookAt(q.x,y,z)
  camera.updateMatrixWorld()
  const o=rooms.aim(camera)
  assert.equal(o.error,'')
  return o.hung
 }
 assert.equal(aim(q.y,base.z-.25),false)
 assert.equal(aim(q.y+1.51,base.z-1.4),true)
 assert.ok(rooms.place())
 assert.equal(base.furniture[0].hung,true)
 assert.equal(p.stores[kind],0)
 assert.equal(rooms.aim(camera).error,'Already fitted')
 assert.equal(rooms.place(),false)
})
