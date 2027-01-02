import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {dens} from '../shared/greatBeasts.js'
import {monsters} from '../shared/monsters.js'
import {keepsakes,trophyKey} from '../shared/huntTrophies.js'
import {cleat,furniture} from '../shared/workshop.js'
import {at} from '../shared/foundation.js'
import {giveTrophies} from '../server/workshop.js'
import {furnish} from '../src/furnishings.js'
import {stuff} from '../src/buildBook.js'
import {roomBuilder} from '../src/roomBuild.js'
import {PerspectiveCamera} from 'three'
import {Mason} from '../src/portsMason.js'

const gifts=[...Object.values(dens),...Object.values(monsters)].filter(d=>d.gift).map(d=>d.gift)
test('every hunt has a distinct mount within its fitting, including the two from deep water',()=>{
 assert.deepEqual(new Set(Object.keys(keepsakes)),new Set(gifts))
 const sizes=new Set()
 for(const k of gifts){
  const kind=trophyKey(k),f=furniture[kind]
  assert.ok(f.trophy&&f.gift===k)
  const b=new Mason()
  furnish(b,kind)
  let n=0
  for(const a of Object.values(b.batches)){
   n+=a.used/3
   for(let i=0;i<a.count;i++){
    const j=i*11,v=a.vertices
    assert.ok(Math.abs(v[j])<=f.w/2&&v[j+1]>=0&&v[j+1]<=f.h&&Math.abs(v[j+2])<=f.d/2,k)
   }
  }
  assert.ok(n>700&&n<7000)
  sizes.add(n)
 }
 assert.equal(sizes.size,gifts.length)
})

test('the cleat follows the actual solid wall on every storey and turn',()=>{
 for(let r=0;r<4;r++)for(let d=0;d<4;d++)for(let l=0;l<4;l++){
  const slot='e'+l+d
  const deck={x:5,z:-3,r,kind:'deck',joinery:{[slot]:{kind:'wall'}}}
  const f={kind:trophyKey('lifeline'),r:(r+d+2)%4}
  Object.assign(f,at({...deck,r:f.r},0,-.95))
  assert.ok(cleat(deck,f,l))
  assert.equal(cleat(deck,{...f,r:(f.r+2)%4},l),0)
  deck.joinery[slot].kind='window'
  assert.equal(cleat(deck,f,l),0)
  assert.ok(cleat({...deck,kind:'cottage',r:f.r},{...f,...at({...deck,r:f.r},0,-1.85)}))
 }
})

test('a hunt pays once across reloads, even with the mount in a friend’s house',()=>{
 const lake=new World(),player=lake.add('one','Rowan')
 player.gifts=Object.fromEntries(gifts.map(k=>[k,{at:5}]))
 player.gifts.veilsight.bowed=true
 giveTrophies(player)
 const reload=w=>new World(JSON.parse(JSON.stringify(w.save())))
 const game=reload(lake),p=game.add('one','Rowan'),friend=game.add('two','Iris')
 p.kin=[friend.id]
 const wall={id:++game.w.serial,kind:'deck',x:-21000,z:383,y:4,r:0,owner:friend.id,done:true,joinery:{e02:{kind:'wall'}}}
 game.w.province.builds.push(wall)
 p.travel={x:wall.x,y:4,z:wall.z+.7}
 const act=(op,f)=>game.action(p,{type:'workshop',base:wall.id,op,...f})
 assert.equal(p.gifts.veilsight.bowed,true)
 for(const key of gifts){
  const kind=trophyKey(key)
  const f={x:wall.x,z:wall.z-.95,r:0,kind}
  assert.equal(p.stores[kind],1)
  for(const source of ['buy','make'])act('place',{...f,source})
  assert.ok(!wall.furniture?.length)
  act('place',{...f,source:'stores'})
  const item=wall.furniture[0]
  assert.ok(cleat(wall,item))
  assert.equal(p.stores[kind],0)
  const camera=new PerspectiveCamera()
  camera.position.set(p.travel.x,p.travel.y+1.64,p.travel.z)
  camera.updateMatrixWorld()
  const g={mode:'survey',p,w:game.w,walker:p.travel,survey:{room:{kind}}}
  assert.equal(roomBuilder(g,{}).aim(camera).error,'Already fitted')
  giveTrophies(p)
  assert.equal(p.stores[kind],0)
  if(key===gifts.at(-1))break
  act('move',{...item,z:wall.z})
  assert.equal(item.rev,1)
  assert.equal(cleat(wall,item),0)
  act('store',item)
  assert.equal(p.stores[kind],1)
 }
 const last=reload(game),o=last.add('one','Rowan')
 assert.equal(o.stores[trophyKey(gifts.at(-1))],0)
 assert.equal(last.w.province.builds.find(b=>b.id===wall.id).furniture.length,1)
 assert.equal(o.stores[trophyKey('lifeline')],1)
})

test('placing the last trophy leaves no source swatch, and a borrowed copy does not replace your own',()=>{
 const kind=trophyKey('raftwood')
 const p={gifts:{raftwood:{at:46}},stores:{[kind]:1}}
 giveTrophies(p)
 giveTrophies(p)
 assert.equal(p.stores[kind],2)
 const g={survey:{room:{kind}},rooms:{sources:()=>[]}}
 assert.equal(stuff(g),null)
})
