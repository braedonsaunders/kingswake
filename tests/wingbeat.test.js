import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World} from './sailors.js'
import {fly} from '../server/wingbeat.js'
import {siteById,toWorld} from '../shared/sites.js'
import {pinions} from '../src/pinions.js'
import {unfold} from '../src/tailor.js'
import {beatWing,silhouette} from '../src/wingPose.js'

test('a watch runs, climbs, banks into a circle, stoops and settles back onto its mark',()=>{
 const w=new World(),s=siteById.get('high-pinion'),home={...toWorld(s,-2,10),y:s.y}
 const e={...home,angle:Math.PI},target={...toWorld(s,0,42),y:s.y+32,radius:22}
 const poses=new Set()
 for(let i=0;i<240;i++){
  fly(e,target,'circle',w.atlas,i/10)
  poses.add(e.flight.pose)
  assert.ok(e.y>=w.atlas.height(e.x,e.z))
 }
 assert.ok(Math.abs(Math.hypot(e.x-target.x,e.z-target.z)-22)<3)
 assert.ok(Math.abs(e.flight.bank)>.1)
 assert.deepEqual([...poses],['run','lift','flap','circle'])
 fly(e,home,'stoop',w.atlas,24)
 assert.equal(e.flight.pose,'stoop')
 for(let i=241;i<370&&e.flight;i++)fly(e,home,'land',w.atlas,i/10)
 assert.ok(!e.flight)
 assert.equal(e.y,home.y)
})
test('the same shoulders and spurs serve both wing cuts with a continuous fan between them',async()=>{
 const pair=await Promise.all(['folded','spread'].map(n=>unfold(new Response(readFileSync('public/folk/wear/'+n+'.bin')))))
 const {fans,body}=pinions(...pair)
 assert.ok(body.a.t0.length>0&&body.a.t0.length<pair[0].a.t0.length)
 const out=fans.cuts[0].slice()
 let width=0
 for(let i=0;i<=100;i++){
  beatWing(out,fans.cuts,i/100,0,0)
  assert.ok(out.every(Number.isFinite))
  const next=Math.max(...out.filter((_,i)=>i%3===0))
  if(i)assert.ok(Math.abs(next-width)<.04)
  width=next
 }
 assert.ok(width>1.85)
 assert.equal(silhouette().group.geometry.attributes.position.count,24)
})
