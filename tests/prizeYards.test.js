import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshStandardMaterial} from 'three'
import {vessel} from '../shared/navy.js'
import {deckLoads} from '../shared/hullDeck.js'
import {lines} from '../src/shipLines.js'
import {Mason} from '../src/portsMason.js'
import {bankShip,bankCourse} from '../src/ironLedger.js'
import {beast} from '../src/beasts.js'
import {rookery,roostFlight} from '../src/pinionRoost.js'
import {galeGear,runnerSpar,grownMast} from '../src/galeSpire.js'
import {sailPlan} from '../src/navyLoft.js'

import {patrols} from '../src/prizeWorks.js'

function build(hull,hunt,gear,post=0){
 const ship=vessel(-1,{id:'elm',x:0,z:0},hull)
 ship.hunt=hunt;ship.post=post
 const b=new Mason(),fine=new Mason(),root=new Group(),lights=[],own=[]
 const palette=Object.fromEntries(['oak','brass','canvas','hemp','plain'].map(key=>[key,new MeshStandardMaterial()]))
 const update=gear(b,fine,lines(ship),ship,root,palette,lights,own)
 for(const batch of [b,fine])for(const [key,g] of Object.entries(batch.batches)){
  assert.ok(g.vertices.subarray(0,11*g.count).every(Number.isFinite),key)
  assert.ok(g.used<75000,key)
 }
 return {ship,root,lights,update,own}
}

test('Pike’s bank brig mounts the vault between the masts and loses its copied colours',()=>{
 const {ship,root,lights,update}=build('brig','raid',bankShip)
 const k=lines(ship),vault=deckLoads(ship).find(l=>l.kind==='vault')
 assert.equal(k.people,'dwarf')
 assert.equal(lines({...ship,hunt:undefined}).people,'human')
 assert.ok(k.width(0)-vault.w>2)
 assert.equal(lights.filter(l=>l[0]==='halo').length,2)
 assert.ok(lights.some(([what,x,y,z])=>what==='smoke'&&y>10&&Math.abs(x)<vault.w&&Math.abs(z-vault.z)<vault.d))
 ship.ruse={stage:0}
 update(ship,1,80)
 assert.ok(root.children[0].visible)
 ship.ruse.stage=1
 update(ship,2,80)
 assert.ok(!root.children[0].visible)
})

test('the Iron-Ledger’s full main course clears the chimney on either tack',async()=>{
 const {sailcloth}=await import('../src/shipwright.js')
 const {sailPlan}=await import('../src/navyLoft.js')
 const ship=vessel(-1,{id:'elm',x:0,z:0},'brig')
 ship.hunt='raid';ship.fit.rig='square'
 const k=lines(ship),q=sailPlan(ship,k,1),mat=new MeshStandardMaterial()
 const cut=sailcloth(new Group(),mat,'square',q.width,q.fall,true)
 const p=cut.mesh.geometry.attributes.position
 for(let step=0;step<16;step++){
  cut.draw(1+step/6,1,1,1,bankCourse.depth)
  for(let j=-8;j<=8;j++){
   const a=j*bankCourse.brace/8,c=Math.cos(a),s=Math.sin(a)
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=q.head+p.getY(i),z=p.getZ(i)-q.r*.82*.7
    if(y>k.H+11.14)continue
    const gap=Math.hypot(x*c+z*s+.36,q.z-q.r*1.7+z*c-x*s+.83)
    assert.ok(gap>(y>k.H+10.3?.72:.48))
   }
  }
 }
 cut.mesh.geometry.dispose();mat.dispose()
})

test('the four eagles flush in turn and clear the ledges on both tacks',t=>{
 const {ship,root,update,own}=build('barge','bellows',rookery)
 assert.equal(root.children.length,4)
 const pair=[beast('eagleperch'),beast('eaglefly')]
 const ready=pair.map(o=>o.ready)
 t.after(()=>pair.forEach((o,i)=>o.ready=ready[i]))
 pair[0].ready=true
 pair[1].ready=false
 update(ship,0,64)
 update(ship,.4,64)
 assert.ok(own.every(b=>b.up.visible&&!b.pose.air))
 pair[1].ready=true
 update(ship,.6,110)
 for(const b of own)assert.ok(!b.pose.air)
 update(ship,1,69)
 update(ship,1.14,69)
 assert.equal(own.filter(b=>b.pose.air).length,1)
 update(ship,2,65)
 assert.ok(own.every(b=>b.pose.air))
 for(const e of [-1,1])for(let t=.05;t<23;t+=.05){
  const p=roostFlight([e*5,18,3,e],t,t)
  assert.ok(p.x*e>5&&p.y>18)
 }
 update(ship,17,450)
 assert.ok(root.children.every(o=>!o.visible))
 for(const b of own)b.dispose()
})

test('the racer keeps its mast steps clear and loses the hooks when the spar is targeted',()=>{
 const {ship,root,update}=build('heron','needle',galeGear)
 const k=lines(ship)
 for(const i of [0,1]){
  const q=sailPlan(ship,k,i),height=q.height
  runnerSpar(q,i)
  assert.ok(q.height>height&&q.head-q.fall>k.floorY+2)
  const b=new Mason()
  grownMast(b,b,q,k.H,y=>q.z+.119*(y-k.H))
  for(const g of Object.values(b.batches))assert.ok(g.vertices.subarray(0,g.count*11).every(Number.isFinite))
 }
 update(ship,1,40)
 assert.ok(root.children[0].visible)
 ship.ruse={stage:1}
 update(ship,2,40)
 assert.ok(!root.children[0].visible)
})

test('the silk fills on the new tack without moving either end off the spar',async()=>{
 const {sailcloth}=await import('../src/shipwright.js')
 const mat=new MeshStandardMaterial()
 const cut=sailcloth(new Group(),mat,'silk',12,17,true)
 const p=cut.mesh.geometry.attributes.position
 const belly=()=>{
  let reach=0
  for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i))>Math.abs(reach))reach=p.getX(i)
  return reach
 }
 cut.draw(1,1,.1,-1)
 const spar=()=>{
  const tip=cut.mesh.geometry.parameters.widthSegments
  assert.ok(p.getY(0)===0&&p.getZ(0)===0)
  assert.ok(Math.abs(p.getX(tip))<.001&&p.getY(tip)===-17&&Math.abs(p.getZ(tip)+12*.28)<.001)
 }
 spar()
 const slack=belly()
 cut.draw(2,1,1,1)
 assert.ok(slack<0&&belly()>-slack)
 spar()
 cut.mesh.geometry.dispose();mat.dispose()
})

test('The Lock carries both fire baskets, Latch and Bar a single one each',()=>{
 for(const post of [0,1,2]){
  const {ship,root,update}=build('gunscow','gate',patrols.gate.yard,post)
  const [hooks,fire]=root.children
  const sites=fire.geometry.getAttribute('site')
  assert.equal(new Set(Array.from({length:sites.count},(_,i)=>sites.getX(i))).size,post?1:2)
  if(post)assert.equal(Math.sign(sites.getX(0)),post===1?-1:1)
  update(ship,1,20)
  const angle=hooks.rotation.x
  update(ship,2,20)
  assert.notEqual(hooks.rotation.x,angle)
  update(ship,3,120)
  assert.ok(!hooks.visible&&fire.visible)
  update(ship,4,400)
  assert.ok(root.children.every(o=>!o.visible))
 }
})

test('The Press Gang beats both drums outboard and stows the beaters at distance',()=>{
 const {ship,root,update}=build('crown','press',patrols.press.yard)
 const [a,b]=root.children
 update(ship,1,20)
 assert.ok(a.position.x<-5&&b.position.x>5)
 assert.equal(a.rotation.z,-b.rotation.z)
 const angle=a.rotation.z
 update(ship,2,20)
 assert.notEqual(a.rotation.z,angle)
 update(ship,3,400)
 assert.ok(root.children.every(o=>!o.visible))
})

test('The Snip draws up the chain weights for her shot and drops them again',()=>{
 const {ship,root,update}=build('heron','snip',patrols.snip.yard)
 const [shot]=root.children
 ship.aimAt=3
 update(ship,2,30)
 assert.ok(shot.visible&&shot.rotation.x<-.5)
 update(ship,4,30)
 assert.ok(Math.abs(shot.rotation.x)<.2)
 update(ship,5,400)
 assert.ok(!shot.visible)
})
