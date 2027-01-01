// The band can be heard from the wheel at Still Water. It should take a
// request from the skiff without taking the helm away from the captain.
import assert from 'node:assert/strict'
import {voyage} from './harness.mjs'
import {atWheel,gangway} from '../shared/gangway.js'
import {bearing,offset} from '../shared/navy.js'
import {launch} from '../shared/skiffs.js'
import {canHelpCompany,companyAt} from '../shared/wayfarers.js'

for(const skiff of [false,true]){
 let dock
 const v=await voyage('band-at-wheel',({world,p,w,ashore})=>{
  // The fourth afternoon of the tour, after the band berths and before the packet blocks the exit.
  w.time=3*2400+1220
  p.shipless=false
  const band=companyAt('band',w)
  assert.equal(band.port,'west')
  assert.ok(band.playing)
  if(skiff){
   const x=band.x+11,z=band.z,yaw=bearing({x,z},band)
   ashore(x,z,-.5,yaw)
   w.province.skiffs={west:{...launch(x,z,yaw),at:w.time}}
   Object.assign(p.travel,{row:'west',seat:0})
  }else{
   dock=gangway(world.atlas,w.province,p.ship)
   const {x,z,y}=dock.wheel.at,at=offset(p.ship,x,z)
   ashore(at.x,at.z,y,bearing(at,band))
   p.travel.aboard=true
  }
 })
 try{
  const {page,state,key,until,snap}=v
  const prompt=skiff?/Ask to hear the bass horn/:/Cast off Daybreak/
  await until(s=>prompt.test(s.prompt),8000)
  const {travel:q,time}=await state(),band=companyAt('band',{time})
  // Only the skiff can hail a show. At the wheel it is still in range.
  assert.equal(canHelpCompany(q,band),skiff)
  assert.ok(band.playing)
  assert.ok(Math.hypot(q.x-band.x,q.z-band.z)<17)
  assert.ok(Math.cos(q.yaw-bearing(q,band))>.96,'facing the band')
  if(skiff)assert.equal(q.row,'west')
  else assert.ok(atWheel(dock,q))
  const name=skiff?'skiff':'wheel'
  await snap(name)
  await key('KeyE')
  if(skiff){
   await page.waitForFunction(()=>kw.w.province.sites.state['road.band']?.at>0,null,{timeout:5000})
   assert.equal((await state()).travel.row,'west')
  }else{
   await until(s=>s.mode==='nav'&&s.nav?.page==='helm'&&s.player.ship.active,5000)
   assert.equal(await page.evaluate(()=>kw.w.province.sites.state['road.band']),undefined)
  }
  await snap(name+'-after')
  assert.deepEqual(v.errors,[])
  console.log(name,'ok')
 }finally{await v.close()}
}
