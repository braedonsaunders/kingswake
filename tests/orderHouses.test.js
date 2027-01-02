import assert from 'node:assert/strict'
import test from 'node:test'
import {siteById,siteFloor,toWorld} from '../shared/sites.js'
import {buildStart,starts} from '../server/starts.js'
import {groundBase} from '../shared/settle/kit.js'
import {reserveAt} from '../shared/reserves.js'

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
