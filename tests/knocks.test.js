import test from 'node:test'
import assert from 'node:assert/strict'
import {right} from '../shared/knocks.js'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {realmLand,stride} from '../shared/lakeside.js'

const beat=(...g)=>g.reduce((l,x)=>[...l,l.at(-1)+x],[0])
test('two knocks, a breath and three more are an answer at any pace',()=>{
 for(const k of [.55,1,1.6])assert.ok(right(beat(.34*k,.84*k,.34*k,.34*k)),'pace '+k)
 assert.ok(right(beat(.42,.95,.3,.5)),'nobody is a metronome')
 for(const [why,...g] of [['even',.4,.4,.4,.4],['three and two',.3,.3,.9,.3],['all in a rush',.1,.15,.1,.1],['fallen asleep',.3,3,.3,.3],['dawdling',1.2,2,1.2,1.2]])assert.ok(!right(beat(...g)),why)
 assert.ok(!right([0,.3,.9]));assert.ok(!right([]))
})
test('nobody sticks to the side of a planter, whichever way it was built',()=>{
 const atlas=loadAtlas(),chart=realmLand(atlas,[]),w={builds:[]}
 for(const id of ['west','oak','bell']){
  const d=district(chart,chart.ports.find(p=>p.id===id)),l=d.lots.find(o=>o.type==='planter');if(!l)continue
  let n=0
  for(const [sx,sz] of [[0,-1],[0,1],[1,0],[-1,0]])for(let i=0;i<48;i++){
   const a=i*Math.PI/24,vx=Math.cos(a),vz=Math.sin(a),into=-(vx*sx+vz*sz);if(into<=0||into>.9)continue
   const lx=l.x+sx*(l.w/2+.32),lz=l.z+sz*(l.w/2+.32),p=d.world(lx,lz),o=d.world(lx+vx,lz+vz);if(d.blocked(p.x,p.z))continue
   const q={x:p.x,z:p.z,y:d.ground(p.x,p.z),steps:0};for(let t=0;t<45;t++)stride(chart,q,(o.x-p.x)*4.4,(o.z-p.z)*4.4,1/60,w)
   assert.ok(Math.hypot(q.x-p.x,q.z-p.z)>.5,id+' '+sx+' '+sz+' '+i);n++
  }
  assert.ok(n>20)
 }
})
