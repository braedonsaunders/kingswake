import './cityPreview.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from '../server/world.js'
import {ports} from '../shared/harbors.js'
import {marches} from '../shared/marches.js'
import {sites,siteBlocked} from '../shared/sites.js'
import {from} from '../shared/plan.js'
import {cities} from '../shared/cities/blocks.js'
import {deux} from '../shared/cities/plan.js'
import {ferryRoad,river} from '../shared/cities/waterfront.js'
import {posts,roadAt,roadEnds,roadLines,wagonDistance} from '../shared/roads.js'
import {byRoad,progress,station,waiting} from '../shared/wayfarers.js'
import {alongside,headOf,visit,fare} from '../shared/ferries.js'
import {laneBoats,whereAt} from '../shared/traffic.js'
import {country,driveStep,park} from '../shared/driving.js'
import {vehicle,wrap} from '../shared/transport.js'

const {hypot,min,max,abs,atan2,ceil}=Math
const segDist=(px,pz,ax,az,bx,bz)=>{
 const dx=bx-ax,dz=bz-az,rr=dx*dx+dz*dz
 const t=rr?max(0,min(1,((px-ax)*dx+(pz-az)*dz)/rr)):0
 return hypot(px-ax-dx*t,pz-az-dz*t)
}
const lineDist=(px,pz,flat)=>{
 let best=Infinity
 for(let i=2;i<flat.length;i+=2)best=min(best,segDist(px,pz,flat[i-2],flat[i-1],flat[i],flat[i+1]))
 return best
}

test('every drawn road, street and track ends at a junction, town, door, wharf, camp or visible end',()=>{
 const gov=cities.find(c=>c.id==='government')
 const dCity=cities.find(c=>c.id==='deux')
 const glass=cities.find(c=>c.id==='glasshouse')
 const fork=cities.find(c=>c.fork)
 // Collect every drawn road polyline in world coordinates.
 const lines=[]
 roadLines.forEach((r,i)=>lines.push({id:'road['+i+'] '+r[0]+'->'+r[1],flat:r[3]}))
 lines.push({id:'ferryRoad',flat:ferryRoad[3]})
 lines.push({id:'stationStreet',flat:[glass.route[0].start.x,glass.route[0].start.z,...glass.route.flatMap(s=>[s.end.x,s.end.z])]})
 const deuxPolys=deux.rows.map((r,i)=>{
  const flat=[];for(let k=3;k<r.length;k+=2)flat.push(river.x+r[k],river.z+r[k+1])
  return {id:'deux.row['+i+']',flat}
 })
 const all=[...lines,...deuxPolys]
 // Valid non-junction destinations: port gates, city doors/squares, camps, quays, and marked visible ends.
 const doors=[from(gov.origin,0,-59)]
 const squares=[
  ...dCity.squares.map(s=>({x:s.x,z:s.z,r:max(s.w,s.d)/2+14})),
  {x:fork.market.x,z:fork.market.z,r:40}
 ]
 const quays=dCity.quays.map(q=>({x:q.wall.x,z:q.wall.z,r:max(q.wall.w,q.wall.d)+12}))
 const explains=(id,x,z)=>{
  if(all.some(o=>o.id!==id&&lineDist(x,z,o.flat)<12))return 'junction'
  if(ports.some(p=>hypot(x-p.landX,z-p.landZ)<105))return 'port'
  if(doors.some(d=>hypot(x-d.x,z-d.z)<10))return 'door'
  if(squares.some(s=>hypot(x-s.x,z-s.z)<s.r))return 'square'
  if(quays.some(q=>hypot(x-q.x,z-q.z)<q.r))return 'wharf'
  if(marches.some(m=>hypot(x-m.x,z-m.z)<25))return 'camp'
  if(roadEnds.some(e=>hypot(x-e.x,z-e.z)<4))return 'end'
  return null
 }
 const dead=[]
 for(const o of all){
  for(const [tag,x,z] of [['start',o.flat[0],o.flat[1]],['end',o.flat.at(-2),o.flat.at(-1)]]){
   if(!explains(o.id,x,z))dead.push(o.id+' '+tag+' ('+x.toFixed(0)+','+z.toFixed(0)+')')
  }
 }
 assert.deepEqual(dead,[])
 for(const e of roadEnds){
  assert.ok(['barrier','trailhead'].includes(e.kind),e.label)
  assert.ok(Number.isFinite(e.x)&&Number.isFinite(e.z)&&Number.isFinite(e.yaw)&&e.label)
 }
 // Every wilderness site dirt track stays inside its own site yard/shore footprint.
 for(const s of sites)if(s.dirt){
  for(const d of s.dirt)for(const [dx,dz] of d.p||[])assert.ok(hypot(dx,dz)<(s.r||40)+30,s.id)
 }
})

test('every city connects to signposts, coaches and packet wharves',()=>{
 const w=new World(),a=w.atlas,lanes=laneBoats(a)
 const gov=cities.find(c=>c.id==='government')
 const dCity=cities.find(c=>c.id==='deux')
 const fork=cities.find(c=>c.fork)
 // Signposts stand at the Bellows Fork, Government Dock and Deux-Rives junctions.
 for(const [name,x,z] of [['Bellows Fork',fork.x,fork.z],['Government Dock',33170,-8768],['Deux-Rives N',-30718,3754],['Deux-Rives S',-30674,4076]]){
  assert.ok(posts.some(p=>hypot(p[0]-x,p[1]-z)<120),name+' signpost')
 }
 // Mail coach on Road 63 halts at Deux-Rives La Gare in both directions.
 const mail63=byRoad.get(63)?.find(j=>j.role==='mail')
 assert.ok(mail63,'Road 63 mail coach')
 const half=Math.round(mail63.length/mail63.leg)
 let stopsAtDeux=0
 for(let trip=0;trip<2*half;trip++){
  const t=trip*mail63.period+5,q=station(mail63,progress(mail63,t))
  if(waiting(mail63,t)>0&&hypot(q.x-(river.x+16),q.z-(river.z+156))<90){
   assert.ok(!siteBlocked(q.x,q.y,q.z),'Deux-Rives mail stop '+trip)
   stopsAtDeux++
  }
 }
 assert.ok(stopsAtDeux>=2,'Deux-Rives mail stops both ways: '+stopsAtDeux)
 // Both waterfront cities have packet calls and working server-side boarding both ways.
 for(const [city,port] of [['deux','thorn'],['government','crown']]){
  for(const [fromId,toId] of [[city,port],[port,city]]){
   const h=headOf(a,fromId),dest=headOf(a,toId)
   assert.ok(h&&dest,fromId+'->'+toId+' heads')
   // Find the next uncontested call by this city's packet at fromId.
   const pkt=lanes.find(o=>o.city&&((o.a===fromId&&o.b===toId)||(o.a===toId&&o.b===fromId)))
   assert.ok(pkt,fromId+'->'+toId+' packet')
   const at=pkt.b===fromId?pkt.run:pkt.P/2+pkt.run
   const since=((700+pkt.start-at)%pkt.P+pkt.P)%pkt.P
   let began=since<visit.all?700-since:700-since+pkt.P
   for(let k=0;k<6&&!alongside(a,lanes,pkt,fromId,began);k++)began+=pkt.P
   assert.ok(alongside(a,lanes,pkt,fromId,began),fromId+'->'+toId+' free call')
   // Smooth approach/departure in deep water.
   let prev=null
   for(let s=-2;s<visit.all+2;s+=.5){
    const b=whereAt(pkt,began+s,{})
    assert.ok(a.height(b.x,b.z)<-.6,fromId+' aground at '+s)
    if(prev)assert.ok(hypot(b.x-prev.x,b.z-prev.z)<3.2,fromId+' jump at '+s)
    prev={x:b.x,z:b.z}
   }
   // Board the packet on the server and arrive on walkable deck at the other wharf.
   const world=new World(),p=world.add('f'.repeat(64)+fromId,'Traveller')
   world.w.time=began+visit.in+10
   const q=h.D.world(0,h.front-2.4)
   p.travel={x:q.x,z:q.z,y:h.top,yaw:0,pitch:0,steps:0};p.hp=100;p.gold=20
   world.action(p,{type:'ferry',id:pkt.id})
   assert.equal(p.gold,20-fare,fromId+'->'+toId+' fare')
   assert.ok(hypot(p.travel.x-dest.x,p.travel.z-dest.z)<10,fromId+'->'+toId+' arrived at '+toId)
   assert.ok(!siteBlocked(p.travel.x,p.travel.y,p.travel.z),fromId+'->'+toId+' clear deck')
  }
 }
 // True road distances exist from Government Dock and Bellows Fork to every connected neighbour.
 const dockDoor=from(gov.origin,0,-59)
 assert.ok(Number.isFinite(wagonDistance(dockDoor,{x:fork.x,z:fork.z})),'dock->fork')
 assert.ok(Number.isFinite(wagonDistance({x:fork.x,z:fork.z},{x:dCity.x,z:dCity.z})),'fork->deux')
})

test('a car drives cleanly along Government Dock road, Bellows Fork approaches and Deux-Rives Highway 64',()=>{
 const w=new World(),a=w.atlas,g=country(a,w.w.province)
 const drive=(roadIdx,fromS,toS)=>{
  const r=roadLines[roadIdx],l=r[3],S=r.S,dir=toS>fromS?1:-1
  const point=d=>{
   const c=min(r.length_,max(0,d)),i=max(1,S.findIndex(v=>v>=c))
   const t=(c-S[i-1])/(S[i]-S[i-1])
   return [l[2*i-2]*(1-t)+l[2*i]*t,l[2*i-1]*(1-t)+l[2*i+1]*t]
  }
  const [x0,z0]=point(fromS),[x1,z1]=point(fromS+dir*5)
  const v=park(g,vehicle(200,'car',1,{x:x0,z:z0,y:a.height(x0,z0),yaw:atan2(x1-x0,z0-z1)}))
  let along=fromS,maxStep=0,stuck=0
  const limit=ceil(abs(toS-fromS)/.5)+400
  for(let step=0;step<limit&&(dir>0?along<toS-6:along>toS+6);step++){
   const [X,Z]=point(along+dir*7),prevY=v.y,prevX=v.x,prevZ=v.z
   driveStep(g,v,{go:v.u<8?1:0,turn:wrap(atan2(X-v.x,v.z-Z)-v.yaw)*5},.1)
   maxStep=max(maxStep,abs(v.y-prevY))
   assert.ok(abs(v.y-prevY)<=.2,'road '+roadIdx+' vertical step '+abs(v.y-prevY).toFixed(3)+' at '+along.toFixed(0))
   assert.ok(roadAt(v.x,v.z,10),'road '+roadIdx+' off road at '+along.toFixed(0))
   const q=roadAt(v.x,v.z,10)
   if(q.road===roadIdx)along=dir>0?max(along,q.at):min(along,q.at)
   if(hypot(v.x-prevX,v.z-prevZ)<.02)stuck++
   else stuck=0
   assert.ok(stuck<30,'road '+roadIdx+' jammed at '+along.toFixed(0))
  }
  assert.ok(dir>0?along>=toS-8:along<=toS+8,'road '+roadIdx+' reached '+along.toFixed(0)+'/'+toS.toFixed(0))
  return maxStep
 }
 // 1. Government Dock cartway: Tall House back door to Road 42 junction and back.
 const dockIdx=roadLines.findIndex(r=>r[1]==='government')
 assert.ok(dockIdx>=0)
 drive(dockIdx,2,roadLines[dockIdx].length_-2)
 drive(dockIdx,roadLines[dockIdx].length_-2,2)
 // 2. Road 42: Bellows Fork through Government Dock junction to Corvenne, and south toward Bellsound.
 const r42=roadLines[42]
 drive(42,r42.length_-1400,r42.length_-40)
 drive(42,r42.length_-4200,r42.length_-3200)
 // 3. Road 43: Bellows Fork through Glasshouse Station approach toward Corvenne.
 drive(43,3900,30)
 // 4. Road 63 (Highway 64): north approach through Deux-Rives across the bascule bridge to La Gare.
 drive(63,14950,15650)
})
