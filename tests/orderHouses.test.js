import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from './sailors.js'
import {siteById,siteFloor,toWorld,toLocal} from '../shared/sites.js'
import {rankOf} from '../shared/orders.js'
import {buildStart,starts} from '../server/starts.js'
import {groundBase} from '../shared/settle/kit.js'
import {reserveAt} from '../shared/reserves.js'

const rooms=[
 ['low-water','shoalwalkers','shoal.loft',0,1,.08],
 ['still-pool','tidecallers','tide.kettle',-5,-4,0],
 ['still-pool','tidecallers','tide.kettle',-49,-24,null],
 ['long-slip','wakewrights','sunday.penny',0,-34.5,7.65]
]
for(const [id,order,job,x,z,rise] of rooms){
 const site=siteById.get(id),old=site.settle.previous
 if(!old)continue
 test(id+' at '+x+', '+z+' · the same place, rank, journal and facing on the new shore',()=>{
  const first=new World(),p=first.add('r','Rowan')
  const from=toWorld({...old,c:Math.cos(old.yaw),n:Math.sin(old.yaw)},x,z)
  p.travel={...from,y:rise==null?groundBase(from.x,from.z):old.y+rise,yaw:.22-old.yaw,pitch:0,steps:0}
  p.district=''
  p.jobs.orders={[order]:{standing:10,state:'joined'}}
  p.jobs.open={[job]:{s:0,b:[],n:0}}
  p.jobs.track=job
  p.waypoint={...from,name:site.name}
  const save=structuredClone(first.save())
  delete save.orderHouses
  const next=new World(save),q=next.add('r','Rowan')
  const at=toLocal(site,q.travel.x,q.travel.z)
  assert.ok(Math.hypot(at.x-x,at.z-z)<1e-5)
  assert.ok(Math.abs(q.travel.yaw+site.yaw-.22)<1e-5)
  assert.ok(Math.abs(q.travel.y-(rise==null?next.atlas.height(q.travel.x,q.travel.z):site.y+rise))<.16,q.travel.y)
  assert.equal(q.waypoint.x,q.travel.x)
  assert.equal(q.jobs.track,job)
  assert.deepEqual(q.jobs.open[job],p.jobs.open[job])
  assert.equal(rankOf(q,order),rankOf(p,order))
  for(let i=0;i<1200;i++)next.tick()
  assert.ok(q.jobs.open[job])
  // On the next visit the old coast is an ordinary place again.
  Object.assign(q.travel,from)
  const again=new World(structuredClone(next.save()))
  assert.equal(again.people.r.travel.x,from.x)
 })
}

test('both Low Water slips, dive and outbound channel clear the surveyed bed',()=>{
 const w=buildStart(starts.get('lowwater'),[{key:'a',name:'Ash'},{key:'b',name:'Bee'}])
 const s=siteById.get('low-water')
 for(const p of Object.values(w.people)){
  const {x,z,y}=p.travel
  assert.equal(p.jobs.track,'shoal.loft')
  assert.equal(y,siteFloor(x,z,4))
 }
 for(let z=24;z<=260;z+=2)for(let x=-10;x<=10;x+=2){
  const q=toWorld(s,x,z)
  assert.ok(!reserveAt(q.x,q.z))
  if(z>=45||x===0)assert.ok(groundBase(q.x,q.z)<(z<45?-1.45:-3),x+','+z)
 }
})
