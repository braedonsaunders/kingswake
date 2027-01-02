// Run separately with node tests/courtProof.mjs. Walking alone cannot see
// a rendered fence, lintel or stack of goods across a walkable passage.
import assert from 'node:assert/strict'
import {groups} from './wardProof.mjs'
import {World} from '../server/world.js'
import {reserveAt} from '../shared/reserves.js'
import {lotBase,lotWorld} from '../shared/lotPlan.js'
import {Mason} from '../src/portsMason.js'
import {profile} from '../src/lots/kits/profile.js'
import {yard,courtView} from '../src/lots/kits/yards.js'

const {min,max,abs}=Math
const land=new World().atlas
const grounded=new Set(['basket','bucket','barrel','hay','cabbage','pumpkin','carrots','herbs'])
let courts=0,goods=0,probes=0
function outside(q,u,v){
 const {x,z}=lotWorld(q,u,v)
 probes++
 if(reserveAt(x,z))assert.fail(q.id+' enters the protected buffer')
}
function inspect(q,full){
 const base=lotBase(land,q),p=profile(q),m=new Mason()
 const height=(u,v)=>{
  const {x,z}=lotWorld(q,u,v)
  return land.height(x,z)-base
 }
 m.style=p.l.style
 if(full)yard(m,q,p,height)
 else courtView(m,q,p,false,height)
 for(const g of m.goods){
  const [u,y,v]=g.matrix.elements.slice(12,15)
  goods++
  assert.ok(abs(u)>=.65,q.id+' passage obstructed by '+g.name)
  if(grounded.has(g.name))assert.ok(y-height(u,v)<=.28,q.id+' raised '+g.name)
 }
 // Mason batches use eleven floats per vertex. Scan triangles rather
 // than vertices so the beam spanning a gate is checked in the middle.
 for(const [name,{indices,vertices:a,used}] of Object.entries(m.batches)){
  for(let i=0;i<used;i+=3){
   const j=11*indices[i],k=11*indices[i+1],l=11*indices[i+2]
   if(min(a[j],a[k],a[l])>.4||max(a[j],a[k],a[l])<-.4)continue
   const z=(a[j+2]+a[k+2]+a[l+2])/3,ground=height(0,z)
   const low=min(a[j+1],a[k+1],a[l+1]),high=max(a[j+1],a[k+1],a[l+1])
   if(low<ground+2&&high>ground+.28)assert.fail(q.id+' check '+name+' across passage at '+z)
  }
 }
}

for(const lots of groups().values())for(const q of lots){
 const W=q.w/2,Z=q.d/2
 // Check the ends of the garden as well as the centre and sides of
 // each approach. reserveAt already includes the exclusion distance.
 for(let v=-Z;v<=Z+(q.court?8:3);v++)for(const u of [-W-.25,0,W+.25])outside(q,u,v)
 for(let v=Z;v<=Z+q.set;v++)for(const u of [-1.25,0,1.25])outside(q,u,v)
 assert.ok(!reserveAt(q.road.x,q.road.z),q.id)
 if(!q.court)continue
 courts++
 inspect(q,true)
 inspect(q,false)
}
assert.ok(courts&&goods)
console.log({courts,goods,probes})
