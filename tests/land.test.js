import test from 'node:test'
import assert from 'node:assert/strict'
import {sites,toWorld,siteBlocked,markAt} from '../shared/sites.js'
import {reserveAt} from '../shared/reserves.js'
import {track,toRoad} from '../shared/roads.js'
import {nearbyGrove} from '../shared/grove.js'
import {realmLand,walkable} from '../shared/lakeside.js'
import {clearings} from '../shared/clearings.js'
import {loadAtlas} from '../server/atlas.js'
import {rows} from '../shared/roadLines.js'
import {spotter} from '../tools/lib/spotPlan.mjs'
import {landPlaces} from '../shared/landPlaces.js'
import {cargoNames} from '../shared/goods.js'

test('Land stops have a source or a model, a working lead or known goods',()=>{
 const all=new Set(landPlaces.map(t=>t.id))
 assert.equal(all.size,landPlaces.length)
 for(const t of landPlaces){
  assert.ok(t.text&&t.name&&(t.invented?t.model:t.year)&&t.action.label,t.id)
  if(t.action.type==='work')for(const k of Object.keys(t.action.need))assert.ok(!t.action.give[k],t.id+' pays in its own input')
  if(t.action.target)assert.ok(all.has(t.action.target),t.id)
  for(const k of Object.keys({...t.action.give,...t.action.need}))assert.ok(k==='gold'||cargoNames[k],k)
 }
})
test('Dry approaches, clear plots, no reserve or road under a stop',()=>{
 const atlas=loadAtlas(),plan=spotter(atlas)
 for(const s of sites)if(s.way&&!s.land)plan.take(s.id,s,s.r,5)
 for(const s of sites.filter(s=>s.land)){
  for(const [x,z,,radius=12] of Object.values(clearings))assert.ok(Math.hypot(x-s.x,z-s.z)>radius+s.r+5,s.id+' in camp')
  assert.equal(!!plan.claimed(s.x,s.z,s.r),false,s.id+' '+plan.claimed(s.x,s.z,s.r))
  plan.take(s.id,s,s.r,5)
  // Under a floor the ground is cut away, so that no bank comes through the boards.
  const drop=s.y-atlas.height(s.x,s.z)
  assert.ok(Math.abs(drop)<.08||s.house&&drop>0&&drop<.45,s.id+' is off the ground by '+drop)
  for(const o of s.solids)assert.ok([o.x,o.z,o.top].every(Number.isFinite),s.id)
  for(const m of s.marks)if(m.talk)for(const page of Object.values(m.talk.nodes))assert.ok(page.text,s.id)
  const {w,d}=s.shape[0]
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
   const {x,z}=toWorld(s,i*w/8,j*d/8)
   assert.ok(!reserveAt(x,z)&&!track(x,z,2)&&!atlas.water(x,z)&&atlas.still(x,z)===null,s.id+' at '+x+','+z)
  }
  for(const m of [...s.marks,...s.folk]){
   const q=markAt(s,m)
   assert.ok(!siteBlocked(q.x,q.y,q.z,{}),s.id+' '+m.id)
  }
 }
})

test('No trunks between the road and each sign, doorway, keeper or find',()=>{
 const atlas=loadAtlas()
 for(const s of sites.filter(s=>s.way&&!s.settle)){
  const h=s.house,start=s.gate&&toRoad(s.x,s.z)||toWorld(s,0,h?16:8)
  const targets=[...s.folk||[],...s.marks.filter(m=>!['ledger','bunk','up','down'].includes(m.id))]
  if(h){
   targets.push({x:h.x,z:h.z+h.d/2})
   for(const end of [-1,1])targets.push(s.board?{x:-3.2+end*1.75,z:7.14}:{x:h.x+end*1.92,z:h.z+h.d/2+.22})
  }else if(s.land)targets.push({x:0,z:0})
  else for(const x of [-6,-3,0,3,6])targets.push({x,z:1})
  const trees=nearbyGrove(atlas,s.x,s.z,Math.max(22,Math.hypot(s.x-start.x,s.z-start.z)+5)).filter(n=>n.type==='tree')
  for(const target of targets)for(const side of [-2,0,2]){
   const a={x:start.x+s.c*side,z:start.z-s.n*side},b=toWorld(s,target.x,target.z),dx=b.x-a.x,dz=b.z-a.z
   for(const tree of trees){
    const x=tree.x-a.x,z=tree.z-a.z,t=Math.max(0,Math.min(1,(x*dx+z*dz)/(dx*dx+dz*dz||1)))
    assert.ok(Math.hypot(x-dx*t,z-dz*t)>tree.radius+.7,s.id+' hidden by '+tree.id)
   }
  }
 }
})

test('Walk from the road or woods to each stop and through each open door',()=>{
 const chart=realmLand(loadAtlas()),land={builds:[],felled:{},tracks:{},sites:{}}
 for(const s of sites.filter(s=>s.land)){
  const h=s.house,start=s.gate?toRoad(s.x,s.z):toWorld(s,0,h?12:4),q={...start,y:chart.height(start.x,start.z)}
  function go(u,v){
   const {x,z}=toWorld(s,u,v),dx=x-q.x,dz=z-q.z,n=Math.ceil(Math.hypot(dx,dz)/.22)
   for(let i=0;i<n;i++){
    assert.ok(walkable(chart,q,q.x+dx/n,q.z+dz/n,land)&&!q.swim,s.id+' at '+q.x+','+q.z)
   }
  }
  if(!h)go(0,2)
  else{
   go(0,5.1)
   go(s.counter,5.1)
   go(h.x,5.1)
   go(h.x,h.z)
  }
 }
})

import {World} from '../server/world.js'
import {give} from '../server/goods.js'
import {purse} from '../shared/stores.js'
import {siteAction} from '../server/places.js'

test('A meal costs berries, directions mark the map, one tool and a night in a bunk',()=>{
 const world=new World(null,()=>{}),p=world.add('walker','Walker')
 const act=(id,mark)=>{
  const s=sites.find(s=>s.land?.id===id),m=s.marks.find(o=>o.id===mark)
  world.w.time+=1
  p.travel={...markAt(s,m),steps:0,yaw:0,pitch:0}
  siteAction(world,p,{site:s.id,mark,node:'first',choice:0})
 }
 act('bearpan','keeper')
 assert.equal(purse(p,'grunt'),0)
 give(p,{berries:1})
 act('bearpan','keeper')
 assert.equal(purse(p,'berries'),0)
 assert.equal(purse(p,'grunt'),1)
 act('letters-for-a-bear','look')
 assert.ok(p.heard.includes('land.bearpan'))
 act('the-red-wheel','look')
 act('the-red-wheel','look')
 assert.equal(purse(p,'tools'),1)
 world.w.time=1600
 act('oats-at-all-hours','bunk')
 assert.equal(world.rest.till,2434)
})

test('Every road has a stop within 900 metres and a change of scene at each one',()=>{
 // The surveyed highways join the old roads at both ends and share their stops.
 for(const line of spotter(loadAtlas()).lines.filter(l=>rows[l.n]&&rows[l.n][6]!=='join')){
  const road=line.from+'-'+line.to
  const group=landPlaces.filter(t=>t.road===road&&t.distance<60).sort((a,b)=>a.along-b.along)
  assert.ok(group.length,road)
  let at=0,last
  for(const t of group){
   assert.notEqual(t.kind,last,t.id)
   assert.ok(t.along-at<=900,t.id)
   at=t.along;last=t.kind
  }
  // The existing end of Salt to Rook enters the exclusion area.
  for(let m=at+900;m<line.long;m+=20){
   const q=line.at(m)
   assert.ok(reserveAt(q.x,q.z),road+' at '+m)
  }
 }
})

test('All land rumours have the right destination and the carries are text only',()=>{
 const open=sites.filter(s=>s.land)
 assert.equal(open.length,landPlaces.length)
 for(const s of open){
  const a=s.land.action
  if(a.target){
   const mark=s.marks.find(m=>m.talk)
   assert.deepEqual(mark.talk.nodes.first.choices[0].heard,['land.'+a.target],s.id)
  }
  if(s.land.community){
   assert.ok(s.name.includes('◆')&&s.marks[0].read)
   assert.equal(s.solids.length+s.folk.length+s.dirt.length,0)
  }
 }
})
