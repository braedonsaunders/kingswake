import {buildingsAlong,lotBlocked} from '../shared/lotRules.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {nearbyGrove} from '../shared/grove.js'
import {barrel,shotResult,obstacle} from '../shared/cover.js'

test('the pistol clears the granite west of The Last Hand when the muzzle rises',()=>{
 const game=new World().marches,x=-19394,z=-1218,eye={x,z,y:game.t.height(x,z)+1.6}
 const nodes=nearbyGrove(game.t.source,x,z,6)
 const aim=a=>barrel(game,eye,{x:Math.cos(a),y:Math.sin(a),z:0},false,nodes)
 assert.equal(aim(-.48).what,'s')
 assert.equal(aim(0),null)
})
test('the whole discharge gets one answer, even for a mixed pattern',()=>{
 assert.equal(shotResult({what:'-g',far:[0,13]}),'miss')
 assert.equal(shotResult({what:'s',far:[2]}),'cover')
 assert.equal(shotResult({what:'wsb',far:[1,2,9]}),'hit')
})

import {siteBlocked,sitesAlong,siteById,toWorld} from '../shared/sites.js'
import {approach,visible} from '../server/combat.js'
import {putFighter} from '../server/muster.js'

test('the ice house at the Pound stops attacks in both directions and leaves the doorway clear',()=>{
 const game=new World().marches,s=siteById.get('the-pound')
 const {x,z,a}=s.settle.buildings.find(b=>b.id==='icehouse')
 const at=(u,v)=>({...toWorld(s,x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v),y:s.y+.1})
 const aim=q=>({...q,y:q.y+1.4})
 for(const [u,v,door] of [[4,0,false],[-4,0,false],[0,-4,false],[0,4,true]]){
  const centre=at(0,0),outside=at(u,v)
  for(const [from,to] of [[centre,outside],[outside,centre]]){
   assert.equal(visible(game,from,to),door)
   assert.equal(obstacle(game,aim(from),aim(to))?.what,door?undefined:'w')
  }
 }
})

test('pursuing guards use the ice house door from all four sides',()=>{
 const world=new World(),game=world.marches,s=siteById.get('the-pound')
 const {x,z,a}=s.settle.buildings.find(b=>b.id==='icehouse')
 const at=(u,v)=>{
  const q=toWorld(s,x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v)
  return {...q,y:game.t.height(q.x,q.z)}
 }
 const target=at(0,0)
 for(const [u,v] of [[4,0],[-4,0],[0,-4],[0,4]]){
  const start=at(u,v),e=putFighter(world,'bandit',start,'job:test',0,{jobSpawn:{owner:1,jobId:'test'}})
  for(const dest of [target,start]){
   const far=()=>Math.hypot(e.x-dest.x,e.z-dest.z)>.4
   for(let i=0;i<85&&far();i++){
    approach(game,e,dest,2.8)
    assert.ok(!siteBlocked(e.x,e.y,e.z,game.w.sites),'walked through the wall')
   }
   assert.ok(!far(),'stuck at '+[u,v]+' towards '+(dest===start?'outside':'inside'))
  }
  game.w.enemies.pop()
 }
})

test('short sight lines only skip empty ground across house, yard, ward and site boundaries',()=>{
 const {marches:g}=new World(),chart=g.t
 const bay=siteById.get('shanty-bay')
 let empty=0,solid=0,site=0
 for(const [x,z] of [[33900,-9000],[33174,-8697],[5364,2846],[bay.x,bay.z]]){
  for(let i=0;i<140;i++){
   const a={x:x-27+(i*37%55),z:z-28+(i*11%57)}
   const dx=15*Math.cos(i),dz=15*Math.sin(i),b={x:a.x+dx,z:a.z+dz}
   const buildings=buildingsAlong(a,b,15),sites=sitesAlong(a,b)
   if(!buildings)empty++
   for(let j=0;j<=30;j++){
    const u=a.x+dx*j/30,v=a.z+dz*j/30,y=chart.height(u,v)+1
    if(lotBlocked(chart,u,y,v,0,0)){assert.ok(buildings);solid++}
    if(siteBlocked(u,y,v,g.w.sites,'shot')){assert.ok(sites);site++}
   }
  }
 }
 assert.ok(empty&&solid&&site,[empty,solid,site].join('/'))
})
