import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {siteById,toWorld,siteFloor} from '../shared/sites.js'
import {reserveAt} from '../shared/reserves.js'
import {villagePoses} from '../shared/villager.js'
import {castPeople} from '../shared/population.js'
import {walkable,nearbyGround} from '../shared/lakeside.js'
import {cutPoint} from '../shared/spells.js'
import {opening,choices} from '../shared/talk.js'

const world=new World(),{atlas,w}=world,site=siteById.get('corkwater')
const deck=id=>site.floors.find(f=>f._prop?.id===id)
test('both stages can be walked and the mouth of the Cut is visible from the long one',()=>{
 for(let x=-68;x<=68;x+=2)for(let z=-68;z<=68;z+=2)assert.ok(!reserveAt(site.x+x,site.z+z))
 for(const [id,start] of [['line',-4],['short',9]]){
  const pier=deck(id),x=pier.x,p=toWorld(site,x,start)
  p.y=atlas.height(p.x,p.z)
  for(let z=start+.1;z<pier._prop.to[1];z+=.1){
   const q=toWorld(site,x,z)
   assert.ok(walkable(atlas,p,q.x,q.z,w.province),id+' blocked at '+z)
   Object.assign(p,q,{y:nearbyGround(atlas,p,q.x,q.z,w.province)})
  }
  assert.ok(Math.abs(p.y-pier.y-site.y)<.02)
  assert.ok(atlas.height(p.x,p.z)<-1)
 }
 const q=toWorld(site,.1,44.8),end=cutPoint(68,2),h=site.y+deck('line').y+1.65
 for(let i=1;i<=600;i++){
  const t=i/600
  assert.ok(atlas.height(q.x+t*(end.x-q.x),q.z+t*(end.z-q.z))<h*(1-t)+1.5*t)
 }
})

test('the families walk up from both jetties on the boards, shelter, and keep a night watch',()=>{
 const visits=new Set(),outside={}
 for(let t=0;t<2400;t++){
  w.time=t
  const folk=castPeople(world,site,68,true)
  for(const p of folk){
   assert.ok(p.y>.05,p.key+' below the surface at '+t)
   const y=siteFloor(p.x,p.z,8)
   if(atlas.height(p.x,p.z)<0){
    assert.ok(Math.abs(p.y-y)<.04,p.key+' off the boards at '+t)
    visits.add(p.key)
   }
  }
  if([580,720,1458,1790].includes(t))outside[t]=[...villagePoses(site,w).values()].filter(p=>!p.hidden&&!p.indoors).length
 }
 assert.ok(visits.has('corkwater.sella')&&visits.has('corkwater.nev'))
 assert.ok(outside[720]>=8&&outside[580]===0)
 assert.ok(outside[1790]>=2&&outside[1790]<outside[1458])
})

test('Sella waits for each question, including a second hearing in another order',()=>{
 const mark=site.marks.find(m=>m.id==='sella'),p={tales:[]}
 w.time=720
 let id=opening(mark.talk,p,w,site,false)
 for(const [key,word] of [['east','turned over'],['chain','lips'],['break','spring'],['soldiers','frost'],['chain','lips']]){
  const ask=choices(site,mark,id,p,w,false).find(c=>c.to===key+'0')
  assert.ok(ask,key)
  id=ask.to
  const more=choices(site,mark,id,p,w,false)
  if(more.length===1)id=more[0].to
  assert.ok(mark.talk.nodes[id].line.includes(word))
 }
})
