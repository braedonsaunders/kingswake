import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {quayLanes} from '../shared/quayLanes.js'
import {streetPlan,whereabouts} from '../shared/streetLife.js'
import {Mason} from '../src/portsMason.js'
import {quayside} from '../src/portsLanding.js'

const atlas=loadAtlas()
for(const [id,{yard,loads}] of Object.entries(quayLanes)){
 const d=district(atlas,atlas.ports.find(q=>q.id===id))
 const blocked=(x,z)=>{const w=d.world(x,z);return d.blocked(w.x,w.z)}
 test(id+' · the landing has clear headroom and a way past the yard',()=>{
  const b=new Mason()
  for(const p of d.decks)if(!p.x)quayside(b.at(0,p.y,p.z),p,d)
  assert.ok(b.batches.oak)
  if(yard)assert.ok(blocked(yard[0],yard[1]))
  let total=0
  for(const [material,batch] of Object.entries(b.batches)){
   total+=batch.used/3
   for(let j=0;j<batch.count*11;j+=11){
    const [x,y,z]=batch.vertices.subarray(j,j+3)
    assert.ok(Number.isFinite(x+y+z))
    const rise=y-d.level(x,z)
    if(material!=='green'&&rise>.18&&rise<2.25)assert.ok(blocked(x,z),[x,y,z].join(' '))
   }
  }
  assert.ok(total>200&&total<8000,total+' triangles')
 })
 test(id+' · existing hands keep the landing busy at noon',()=>{
  const plan=streetPlan(d)
  let r
  do{r=plan.next()}while(!r.done)
  const {list}=r.value
  const hands=list.filter(q=>q.delivery)
  const runs=loads.map(([load,on])=>hands.find(q=>q.load===load&&q.on===on))
  assert.ok(runs.every(Boolean))
  // Two trips with a shared length repeat at the same passing places.
  for(let i=0;i<480;i++){
   const traffic=runs.map(q=>whereabouts(q,528+i*.1))
   for(const [j,a] of traffic.entries()){
    assert.ok(!blocked(a.x,a.z))
    for(const b of traffic.slice(j+1))assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>.68)
   }
  }
  for(const q of hands)for(const l of q.legs)for(const [x,z] of l.r.points)assert.ok(!blocked(x,z),[x,z].join(' '))
  let visible=0
  for(let t=550;t<630;t+=2)for(const q of list){
   const a=whereabouts(q,t)
   if(a&&a.z<2&&a.z>-17&&Math.abs(a.x)<Math.min(6.6,(3-a.z)*.68))visible++
  }
  assert.ok(visible>=80,'mean of '+visible/40+' people in the approach')
 })
}

test('Ash Isle · walk or run past the cooling shelves to the turn for the shop',()=>{
 const d=district(atlas,atlas.ports.find(q=>q.id==='kiln'))
 const line=[[-22.74,-23],[-22.84,-27],[-23.44,-31],[-25.36,-33.77]]
 for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[u,v]=line[i]
  for(let j=0;j<=40;j++){
   const p=d.world(a+(u-a)*j/40,b+(v-b)*j/40)
   assert.ok(!d.runner(p.x,p.z))
  }
 }
})
