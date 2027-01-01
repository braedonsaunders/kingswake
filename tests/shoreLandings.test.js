import {readJob,stepTarget} from '../shared/jobs.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {siteById,toWorld,sites,siteFloor} from '../shared/sites.js'
import {walkable} from '../shared/lakeside.js'

test('A crouching player can cross the last board at Gander, and every landing has a floor out to its tip',()=>{
 const world=new World(),s=siteById.get('gander-station'),a=world.atlas
 const q={...toWorld(s,0,24),posture:1}
 q.y=a.height(q.x,q.z)
 for(let i=241;i<=480;i++){
  const {x,z}=toWorld(s,0,i/10)
  assert.ok(walkable(a,q,x,z,world.w.province),'blocked at '+i/10)
  if(i>280)assert.ok(Math.abs(q.y-Math.max(a.height(x,z),s.y+s.settle.props.find(o=>o.type==='jetty')._y))<.001,'fell through at '+i/10)
 }
 assert.ok(!q.swim)
 for(const site of sites)for(const f of site.floors)if(f._prop?.to){
  const {x,z}=toWorld(site,...f._prop.to),y=site.y+f.y
  assert.ok(Math.abs(siteFloor(x,z,y)-y)<.01,site.id)
 }
})

test('A swimmer can climb the Glass-Well steps and reach Bea on the deck named in the journal',()=>{
 const world=new World(),s=siteById.get('glass-well-scow')
 world.w.time=600
 const t=stepTarget(readJob('shoal.saw',{}),600,world.w)
 assert.equal(t.y,s.y)
 const q={...toWorld(s,0,13),swim:true,y:-.59,depth:0}
 for(const [x,z] of [[0,5],[-3.8,5],[-3.8,-4]]){
  const to=toWorld(s,x,z),steps=Math.ceil(Math.hypot(q.x-to.x,q.z-to.z)/.15)
  for(let i=steps;i>0;i--)assert.ok(walkable(world.atlas,q,q.x+(to.x-q.x)/i,q.z+(to.z-q.z)/i,world.w.province))
 }
 assert.ok(!q.swim&&Math.abs(q.y-t.y)<.2&&Math.hypot(q.x-t.x,q.z-t.z)<t.r)
})
