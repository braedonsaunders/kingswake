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
