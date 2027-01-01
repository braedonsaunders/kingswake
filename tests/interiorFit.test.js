import {loadBuilder} from '../src/siteBuilders.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {Mason} from '../src/portsMason.js'
import {stillThings} from '../src/settle/roadside.js'
import {croft} from '../src/settle/buildings.js'
import {places} from '../shared/settle/index.js'
import {placesIn,cramped} from '../shared/settle/interiors.js'
import {BUILDING_TYPES,buildingSpec} from '../shared/settle/kit.js'
import {sieve} from '../tools/solidBake.mjs'
import {offer,drawnAt} from '../shared/solid.js'

await loadBuilder('roadside')
function draw(place,b){
 const m=new Mason(),kit={b:m,site:{settle:place},doors:[],lights:[],chimneys:[],part:()=>({userData:{}})}
 if(b.custom){
  kit.site={id:place.id,settle:{...place,buildings:[b]}}
  kit.g={clock:0,w:{time:600}}
  kit.ground=()=>0
  kit.root=new Group()
  kit.part=kit.moving=()=>new Group()
  for(const name of stillThings(kit))if(name===b.id)break
 }else croft(m,b,0,place,kit)
 for(const q of Object.values(m.batches))assert.ok(q.vertices.every(Number.isFinite),b.id)
 for(const list of Object.values(m.fx))for(const e of list)assert.ok(e.every(x=>x==null||Number.isFinite(x)),b.id)
 return m
}

test('doorways, work stations and keeper routes stay clear in the baked village furniture',()=>{
 const samples={id:'samples',race:'human',buildings:[...BUILDING_TYPES].map(type=>({id:type,type,seed:11,open:true}))}
 const variants=['elf','dwarf','orc','vesk','gral','krell'].map(race=>({
  id:race,race,buildings:samples.buildings.filter(b=>['house','inn','store','smithy','chapel','hut','cabin'].includes(b.type))
 }))
 for(const place of [...places,samples,...variants])for(const entry of place.buildings||[]){
  const b={...entry,x:0,z:0,a:0},sp=buildingSpec(b),id=place.id+' '+b.id
  if(!sp.open||sp.tower||sp.pavilion||cramped(b,sp)||b.ruin>=.4)continue
  const m=draw(place,b),s=sieve(()=>.08,()=>0)
  s.mason(m)
  offer(id,()=>s.rects())
  const clear=(x,z,y=0,r=.27)=>assert.notEqual(drawnAt(id,x,.08+y,z,undefined,undefined,r),1,id+' at '+x+', '+z)
  for(let i=-4;i<=10;i++)clear(0,sp.d/2-i*.1)
  if(b.type==='boathouse')for(let i=-4;i<=10;i++)clear(0,-sp.d/2+i*.1)
  const {seats,stands}=placesIn(b,sp)
  for(const q of stands){
   clear(q.x,q.z,q.y)
   let u=0,v=sp.d/2-.3
   for(const [x,z] of [...q.via||[],[q.x,q.z]]){
    const n=Math.ceil(Math.hypot(x-u,z-v)/.06)
    for(let i=1;i<=n;i++)clear(u+(x-u)*i/n,v+(z-v)*i/n,q.y)
    u=x;v=z
   }
  }
  for(const q of seats){
   // Check the seated torso, leaving room for a backrest and elbows.
   clear(q.x,q.z,.15,.1)
   const builtIn=q.own||(place.race&&place.race!=='human')
   const fits=builtIn?m.goods.seats?.some(([x,,z,a,w])=>{
    const u=q.x-x,v=q.z-z
    return Math.abs(Math.cos(a)*u-Math.sin(a)*v)<=w/2+.06&&Math.abs(Math.sin(a)*u+Math.cos(a)*v)<.15
   }):m.goods.some(g=>g.name==='stool'&&Math.hypot(g.matrix.elements[12]-q.x,g.matrix.elements[14]-q.z)<.03)
   assert.ok(fits,id+' seat at '+q.x+', '+q.z)
  }
 }
})

test('all seven joiners furnish the same rooms, with their own fittings and flame',()=>{
 for(const type of ['house','store','inn','chapel','smithy']){
  const chairs=new Set()
  const b={id:type,type,x:0,z:0,seed:11,open:true}
  const seats=placesIn(b,buildingSpec(b)).seats,seat=seats.find(q=>!q.own)||seats[0]
  for(const race of ['human','elf','dwarf','orc','gral','krell','vesk']){
   const m=draw({id:'test',race},b)
   assert.ok(m.fx.wick?.length&&m.batches.shade.used,type)
   assert.ok(m.batches.oak.used>3000,type)
   if(type!=='smithy'&&type!=='chapel')assert.ok(m.batches.print.used,type)
   // Count the actual geometry within a handspan of a seat. A change of
   // dye, timber, wall or lantern cannot count as a different chair.
   const points=new Set()
   for(const {vertices:v,count} of Object.values(m.batches)){
    for(let j=0;j<count*11;j+=11){
     const x=v[j]-seat.x,y=v[j+1],z=v[j+2]-seat.z
     if(y>.17&&y<.9&&(seat.own?Math.abs(x)<.9&&Math.abs(z)<.28:Math.hypot(x,z)<.32))points.add([x,y,z].map(a=>Math.round(a*1000)).join(','))
    }
   }
   if(race!=='human'){
    assert.ok(points.size>3,type+' '+race)
    chairs.add([...points].sort().join(' '))
   }
  }
  assert.equal(chairs.size,6,type)
 }
})

test('the Gral roof meets both upper corners when seen from the door',()=>{
 const ray=new Raycaster(),material=new MeshBasicMaterial()
 for(const type of ['house','store','inn','chapel','smithy']){
  const b={id:type,type,x:0,z:0,seed:11,open:true},sp=buildingSpec(b)
  const m=draw({id:'west-arm-ferry',race:'gral'},b)
  const roof=['oak','rock','stone'].filter(k=>m.batches[k]).map(k=>new Mesh(m.batches[k].geometry(),material))
  const eye=new Vector3(0,1.68,sp.d/2-.12)
  for(const f of [-1,1])for(let i=0;i<6;i++)for(let j=0;j<=20;j++){
   const edge=new Vector3(f*(sp.w/2-.37+i*.092),sp.h+.04+j*.062,-sp.d/2+.18)
   ray.set(eye,edge.sub(eye).normalize())
   assert.ok(ray.intersectObjects(roof).length,type+' eaves at '+[f,i,j])
  }
 }
})

test('the offset elf and orc gables are closed from inside the doorway',()=>{
 const ray=new Raycaster(),material=new MeshBasicMaterial()
 for(const race of ['elf','orc'])for(const type of ['house','inn','store','smithy','chapel']){
  const b={id:type,type,x:0,z:0,seed:11,open:true},sp=buildingSpec(b)
  const m=draw({id:'west-arm-ferry',race},b)
  const panels=['oak','rock','stone','lime'].filter(k=>m.batches[k]).map(k=>new Mesh(m.batches[k].geometry(),material))
  const eye=new Vector3(0,1.68,sp.d/2-.12)
  for(const f of [-1,1])for(let j=1;j<=5;j++)for(let i=0;i<6;i++){
   const side=new Vector3(f*(sp.w/2-.16),sp.h+j*.25,-sp.d/2+.16+i*sp.d/7)
   const end=new Vector3(f*(sp.w/2-.16)*i/5,sp.h+j*.45,-sp.d/2+.16)
   for(const p of [side,end]){
    ray.set(eye,p.clone().sub(eye).normalize())
    assert.ok(ray.intersectObjects(panels).length,race+' '+type+' gable at '+p.toArray())
   }
  }
 }
})
