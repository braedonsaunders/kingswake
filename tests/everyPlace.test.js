// The census of every place on the lake. One row for each, out of the same
// registries the game reads, so a new place is counted without anybody doing
// anything. Each kind of fault is one test, and each has to end at none.
// To add a fault: write a test that walks `rows` and collects the bad ones.
// `known` is how many are still wrong. It only ever goes down.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {World} from '../server/world.js'
import {peopleNear,frighten} from '../server/citizens.js'
import {reactionAt} from '../shared/citizens.js'
import {lawAt} from '../shared/lawPlaces.js'
import {castPeople} from '../shared/population.js'
import {sites} from '../shared/sites.js'
import {sitePeople} from '../shared/sitePeople.js'
import {ports} from '../shared/harbors.js'
import {camps} from '../shared/marches.js'
import {placeSize,sizes} from '../shared/residents.js'
import {weatherAt} from '../shared/skies.js'
import {district} from '../shared/streets.js'
import {shopPoint} from '../shared/shops.js'
import {walkable} from '../shared/lakeside.js'
import {Mason} from '../src/portsMason.js'
import {livery} from '../src/portsStreet.js'
import {deck} from '../src/portsQuay.js'
import {square} from '../src/portsCourts.js'
import {walkway} from '../src/portsFronts.js'
import {streets} from '../src/portsCitiesGround.js'
import {glassRoof} from '../src/portsCitiesStation.js'
import {forkStreet} from '../src/portsCitiesFork.js'
import {dressShop} from '../src/shopDressing.js'
import {registerPaving,paving} from '../src/webgpu/paving.js'

export const world=new World(undefined,()=>{})
// id, the kind of size it is, where its middle is and how far its ground goes.
export const rows=[
 ...sites.map(s=>({id:s.id,size:placeSize(s),x:s.x,z:s.z,r:s.r+12,site:s})),
 ...ports.map(p=>({id:p.id,size:'town',x:p.x,z:p.z,r:220,port:p})),
 ...camps.map(c=>({id:c.id,size:'gang',x:c.x,z:c.z,r:60,camp:c}))
]
// Puts the lake's clock at an hour of a dry day at this place.
export function at(row,hour){
 // Dry for an hour before, so nobody is still indoors out of the rain.
 const wet=t=>{const s=weatherAt(t,row.x,row.z);return s.rain>.3||s.storm>.4}
 let day=1
 while(day<40&&[0,30,60,90,120].some(d=>wet(hour*100-620+2400*day-d)))day++
 world.w.time=hour*100-620+2400*day
}
// Those of this place who can be met now.
export function about(row){
 if(row.port)return peopleNear(world,row,row.r).filter(t=>!t.boat&&!t.ship)
 // They are theirs by their key. A wharf can reach past the yard, and
 // whatever drifts is looked for wherever it has got to.
 const reach=row.site?.settle?.floating||row.site?.crawler?4000:row.r+40
 return castPeople(world,row,reach).filter(t=>t.key.startsWith(row.id+'.'))
}
function ends(faults,known,what){
 assert.ok(faults.length<=known,what+': '+faults.length+' places\n '+faults.slice(0,30).join('\n '))
 assert.ok(faults.length>=known,what+': only '+faults.length+' left, lower known to match')
}
const lived=rows.filter(r=>sizes[r.size][0])
// Everybody the place has, asleep or not, is somebody seen at some hour.
const roster=new Map(lived.map(row=>[row,new Set()]))
const seen=new Map(lived.map(row=>[row,new Map()]))
for(const hour of [9,13,18,22,3])for(const row of lived){
 at(row,hour)
 const list=about(row)
 seen.get(row).set(hour,list.length)
 for(const t of list)roster.get(row).add(t.key)
}
const line=row=>row.id+' ('+row.size+') '+[...seen.get(row)].map(([h,n])=>h+'h:'+n).join(' ')

test('every place has the people its size asks for',()=>{
 ends(lived.filter(r=>roster.get(r).size<sizes[r.size][0]).map(r=>line(r)+' roster '+roster.get(r).size),0,'too few people')
})
test('people are about by day',()=>{
 ends(lived.filter(r=>[9,13,18].some(h=>seen.get(r).get(h)<Math.ceil(sizes[r.size][0]*.6))).map(line),0,'empty by day')
})
test('somebody is up at night where many live',()=>{
 ends(lived.filter(r=>sizes[r.size][0]>=5&&(seen.get(r).get(22)<2||seen.get(r).get(3)<1)).map(line),0,'nobody up')
})
test('everybody who lives somewhere comes from the one population',()=>{
 const own=[]
 for(const row of rows){
  if(!row.site||row.site.settle||row.site.city)continue
  at(row,13)
  const known=new Set(castPeople(world,row,row.r+4000).map(t=>t.key))
  const out=sitePeople(row.id,()=>0,{time:world.w.time}).filter(t=>!t.ghost&&(!t.when||t.when(null,0))&&!known.has(row.id+'.'+t.id))
  if(out.length)own.push(row.id+' draws '+out.length+' of its own')
 }
 ends(own,0,'outside shared/population.js')
})

// The law, everywhere.
const governed=rows.filter(r=>(r.size==='village'||r.size==='city'||r.size==='town')&&!r.site?.crawler&&!r.site?.drift&&!r.site?.settle?.floating)
const ground=r=>lawAt(world.atlas,r.port?.landX??r.x,r.port?.landZ??r.z,40)
test('every village, city and town has a watch',()=>{
 ends(governed.filter(r=>!ground(r)).map(r=>r.id),0,'no watch')
})
test('every watch has ground to stand on and boards to sit in',()=>{
 ends(governed.filter(r=>{
  const d=ground(r)
  if(!d?.precinct)return false
  const beats=d.beats()
  return beats.length<2||!d.boards||beats.some(([[u,v]])=>d.blocked(d.port.x+u,d.port.z+v))
 }).map(r=>r.id),0,'no posts or boards')
})
test('a shot beside anybody anywhere sends them for cover',()=>{
 const faults=[]
 for(const row of lived){
  at(row,13)
  const list=about(row).filter(t=>t.key)
  for(const t of list){
   frighten(world,{x:t.x+4,y:t.y,z:t.z,yaw:0},[t],null,null,true)
   if(!reactionAt(world.w,t.key)){faults.push(row.id+' '+t.key);break}
  }
  world.w.province.casualties={}
 }
 ends(faults,0,'carried on as before')
})

// Shops, everywhere: every town and city shop uses the shared base, keeps an open
// doorway-to-counter aisle, locks after hours, and dresses cleanly inside its walls.
test('every shop everywhere is walkable, lockable and dressed from the shared base',()=>{
 const faults=[],{abs}=Math
 for(const row of rows){
  const town=row.port?district(world.atlas,row.port):row.site?.stores
  if(!town?.shops?.length)continue
  for(const l of town.shops){
   const s=l.shop,X=l.w/2,Z=l.d/2,cz=s.counters[0].z
   const pt=(x,z)=>{const q=shopPoint(l,x,z);return {...town.world(q.x,q.z),y:l.y}}
   world.w.time=700
   let prev=pt(0,Z+.8),blocked=false
   for(let z=Z+.6;z>cz+1.25;z-=.2){
    const cur=pt(0,z)
    if(!walkable(world.atlas,prev,cur.x,cur.z,world.w.province)){blocked=true;break}
    prev=cur
   }
   if(blocked){faults.push(s.id+' blocked walkway');continue}
   world.w.time=1510
   const out=pt(0,Z+.32),inDoor=pt(0,Z+.18)
   if(walkable(world.atlas,out,inDoor.x,inDoor.z,world.w.province)){faults.push(s.id+' unlocked after hours');continue}
   const root=new T.Group(),b=new Mason()
   dressShop(root,b,l,{shelf:0x5b3a26})
   let outWall=false,inAisle=false
   for(const batch of Object.values(b.batches)){
    const v=batch.vertices
    for(let i=0;i<batch.count;i++){
     const x=v[i*11],y=v[i*11+1],z=v[i*11+2]
     if(abs(x)>X-.05||abs(z)>Z-.05)outWall=true
     if(y>.12&&y<2.15&&abs(x)<.95&&z>cz+.55&&z<Z-.15)inAisle=true
    }
   }
   for(const g of b.goods){
    const e=g.matrix.elements,x=e[12],y=e[13],z=e[14]
    if(abs(x)>X-.15||abs(z)>Z-.15)outWall=true
    if(y<.85&&abs(x)<.95&&z>cz+.55&&z<Z-.2)inAisle=true
   }
   const hasFire=!!b.fx.flame?.length,cats=root.userData.cats?.length||0
   const hasHat=b.goods.some(g=>g.name.startsWith('hat_'))
   const hasStock=b.goods.some(g=>g.name==='crate'||g.name==='barrel'||g.name==='keg')
   if(outWall)faults.push(s.id+' dressing outside walls')
   else if(inAisle)faults.push(s.id+' dressing blocks aisle')
   else if((s.kind==='general'||s.kind==='hardware')&&!hasFire)faults.push(s.id+' missing stove')
   else if((s.kind==='general'||s.kind==='cloth')&&!cats)faults.push(s.id+' missing cat')
   else if(s.kind==='cloth'&&!hasHat)faults.push(s.id+' missing hats')
   else if(s.kind!=='cloth'&&!hasStock)faults.push(s.id+' missing crates/barrels')
  }
 }
 ends(faults,0,'broken or undressed shops')
})

// Paving, everywhere: no paved town or city has drawn ground poking through its paving.
function sampleTile(h,n,tx,tz,size,wx,wz){
 const step=size/n,fx=(wx-tx)/step,fz=(wz-tz)/step
 const i=Math.min(n-1,Math.max(0,Math.floor(fx))),j=Math.min(n-1,Math.max(0,Math.floor(fz)))
 const u=fx-i,v=fz-j,st=n+1,k=j*st+i
 const h00=h[k*4],h10=h[(k+1)*4],h01=h[(k+st)*4],h11=h[(k+st+1)*4]
 if(u+v<=1)return h00+u*(h10-h00)+v*(h01-h00)
 return h11+(1-u)*(h01-h11)+(1-v)*(h10-h11)
}
test('no paved town or city has drawn ground poking above its paving',()=>{
 const faults=[],a=world.atlas,{floor}=Math
 for(const row of rows){
  let mesh
  if(row.port){
   const d=district(a,row.port),b=new Mason(),l=livery(d)
   for(const q of d.decks){
    const m=b.at(q.x,q.y,q.z,q.a||0)
    if(q.type==='walk')walkway(m,q,1,d,l)
    else{deck(m,q,1,d);square(m,q,l,1)}
   }
   if(!b.batches.pave?.used)continue
   mesh=new T.Mesh(b.batches.pave.geometry())
   mesh.position.set(d.port.x,0,d.port.z);mesh.rotation.y=d.yaw
  }else if(row.site?.city&&row.site.stores){
   const s=row.site,m=new Mason()
   s.vote={flyer:[0,0,1,1],bus:[[0,0,1,1],[0,0,1,1]]}
   if(s.streets)Array.from(streets(m,s,a))
   else for(const r of [{ground:true},{front:true},{sky:true}])Array.from((s.fork?forkStreet:glassRoof)(m,s,r,a))
   if(!m.batches.pave?.used)continue
   mesh=new T.Mesh(m.batches.pave.geometry())
   mesh.position.set(s.x,0,s.z)
  }else continue
  mesh.updateMatrixWorld(true)
  const stage={},paved=paving(stage,48,[])
  registerPaving(stage,mesh)(true)
  const tiles=new Map()
  const getTile=(tx,tz)=>{
   const id=tx*1e6+tz
   let r=tiles.get(id)
   if(!r){
    const packed=new Uint32Array(49*49*4),h=new Float32Array(packed.buffer),step=32/48
    for(let jj=0;jj<=48;jj++)for(let ii=0;ii<=48;ii++)h[(jj*49+ii)*4]=a.height(tx+ii*step,tz+jj*step)
    r=new Float32Array(paved.cover({x:tx,z:tz,size:32,packed}).buffer)
    tiles.set(id,r)
   }
   return r
  }
  const pos=mesh.geometry.attributes.position,idx=mesh.geometry.index,M=mesh.matrixWorld.elements
  let over=0
  for(let j=0;j<idx.count;j+=3){
   const p0=idx.getX(j)*3,p1=idx.getX(j+1)*3,p2=idx.getX(j+2)*3
   const W=k=>{const x=pos.array[k],y=pos.array[k+1],z=pos.array[k+2];return [M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]]}
   const A=W(p0),B=W(p1),C=W(p2)
   const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2]
   const det=ux*vz-vx*uz
   if(det>=-1e-6)continue
   const nx=uy*vz-uz*vy,ny=-det,nz=ux*vy-uy*vx
   if(ny*ny<=.25*(nx*nx+ny*ny+nz*nz))continue
   for(const [wa,wb] of [[.33,.33],[.6,.2],[.2,.6],[.2,.2]]){
    const qx=A[0]+wa*ux+wb*vx,qy=A[1]+wa*uy+wb*vy,qz=A[2]+wa*uz+wb*vz
    if(qy<0)continue
    const tx=floor(qx/32)*32,tz=floor(qz/32)*32
    if(sampleTile(getTile(tx,tz),48,tx,tz,32,qx,qz)>qy+.001)over++
   }
  }
  if(over)faults.push(row.id+' ('+over+' above paving)')
 }
 ends(faults,0,'ground above paving')
})
