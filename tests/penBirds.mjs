// A yard stays resident beyond the range of its flock. Come back to
// the same pen and check that its moving birds return, too.
import assert from 'node:assert/strict'
import {voyage} from './harness.mjs'
import {district} from '../shared/streets.js'
import {gate} from '../shared/pens.js'

let pen
const v=await voyage('pen-birds',({world,w,p,ashore})=>{
 w.time=680;p.shipless=false;p.ship.active=false
 const d=district(world.atlas.source,world.atlas.ports.find(o=>o.id==='veil'))
 pen=d.pens.find(o=>o.kind==='henHouse')
 const q=gate(pen,7)
 ashore(q.x,q.z,undefined,-q.a)
 p.district='veil'
},{quality:'low'})
try{
 const {page}=v
 await v.key('F4')
 await page.waitForFunction(()=>kw.soar?.body)
 for(const [name,distance] of [['near',6],['far',150],['back',6]]){
  const {x,y,z,a}=gate(pen,distance),n=distance<120?8:0
  await page.evaluate(q=>Object.assign(kw.soar.body,q),{x,y:y+3.8,z,yaw:-a,pitch:-.49})
  await page.waitForFunction(({id,n})=>{
   const yard=kw.stockyards.live.get(id)?.yard
   return yard?.root.children.some(m=>m.living?.mode===7&&m.count===n)
  },{id:pen.id,n},{timeout:15000})
  const state=await page.evaluate(id=>{
   const o=kw.stockyards.live.get(id).yard.root.children.find(m=>m.living?.mode===7)
   return {visible:o.visible,radius:o.geometry.boundingSphere?.radius,pose:o.geometry.attributes.pose.version}
  },pen.id)
  assert.equal(state.visible,n>0)
  assert.ok(state.radius>0&&state.radius<2)
  if(n){
   assert.ok(state.pose>0)
   await v.wait(650)
   await v.snap(name)
  }
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
