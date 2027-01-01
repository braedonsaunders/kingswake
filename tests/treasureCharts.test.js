import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {World} from './sailors.js'
import {grantMap,pirateMap} from '../server/drift.js'
import {places} from '../shared/gazetteer.js'
import {markAt,siteById} from '../shared/sites.js'
import {charts,hoardIds,readable,reachChest} from '../shared/treasure.js'

const first=['gullWake','rushes','redThwart','thimble','littleOak','table','gullWing','redWater','fiddle','plum']
const stand=(w,h,d=0)=>({x:h.x,z:h.z+d,y:w.atlas.height(h.x,h.z+d),yaw:0,pitch:-.72,steps:0})
function match(w,p,id){
 const h=charts[id],[site,mark]=h.half.split('.'),s=siteById.get(site),m=s.marks.find(m=>m.id===mark)
 const ask=()=>w.action(p,{type:'site',op:'match',site,mark})
 ask();assert.equal(readable(h,p,w.w),false)
 p.travel={...markAt(s,m,w.w.time,w.w),yaw:0,pitch:0,steps:0}
 ask();assert.ok(readable(h,p,w.w))
}
test('pirate charts and clan copies persist without giving away a finished hole',()=>{
 const w=new World(),p=w.add('a','Al'),q=w.add('b','Bea'),r=w.add('c','Cal')
 p.kin=[q.id];q.kin=[p.id]
 for(let i=0;i<=hoardIds.length;i++)pirateMap(w,p,1)
 assert.deepEqual(p.maps.slice().sort(),hoardIds.slice().sort())
 for(let i=0;i<2;i++)w.action(p,{type:'treasure',op:'unfold',id:'rushes'})
 assert.deepEqual(q.maps,['rushes']);assert.deepEqual(r.maps,[])
 const next=new World(JSON.parse(JSON.stringify(w.save())))
 assert.deepEqual(next.add('b','Bea').maps,['rushes'])
})
for(const id of first)test('follow the leaf to '+id+' and take it once',()=>{
 const events=[],w=new World(null,m=>events.push(m)),p=w.add('a','Ada'),h=charts[id],book=w.w.province.sites
 w.w.time=670
 assert.equal(grantMap(w,p,id),id)
 if(h.view)assert.ok(existsSync(new URL('../public/treasure/'+h.view+'.webp',import.meta.url)))
 for(const k of h.bearings||[])assert.ok(places.some(v=>v.name===k),k)
 if(h.half)match(w,p,id)
 if(h.night){assert.equal(readable(h,p,w.w),false);w.w.time=1700}
 assert.ok(readable(h,p,w.w))
 const open=()=>w.action(p,{type:'treasure',op:'open',id})
 const claim=()=>book.found['hoard.'+id]
 open();assert.ok(!claim())
 if(h.cache||h.bed!=null){
  p.travel=stand(w,h)
  if(h.bed!=null){
   p.travel.y=2;open();assert.ok(!claim())
   const depth=Math.max(0,-h.bed-1.4)
   Object.assign(p.travel,{y:-.59-depth,swim:true,depth})
  }
  assert.equal(reachChest(w.w,p,p.travel,w.atlas)?.id,id)
  open()
 }else{
  p.travel=stand(w,h,1.6)
  p.gear.shovel=true;p.tool='shovel'
  for(let i=0;i<6&&!claim();i++){
   w.action(p,{type:'expedition',op:'attack',tool:'shovel',stroke:0})
   for(let t=0;t<6;t++)w.tick()
  }
 }
 assert.equal(claim(),p.name)
 const gold=p.gold;open();assert.equal(p.gold,gold)
 assert.equal(events.filter(e=>e.type==='hoard').length,1)
 assert.ok(gold>0)
})
