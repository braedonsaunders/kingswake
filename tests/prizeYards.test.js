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

function build(hull,hunt,gear){
 const ship=vessel(-1,{id:'elm',x:0,z:0},hull)
 ship.hunt=hunt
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
