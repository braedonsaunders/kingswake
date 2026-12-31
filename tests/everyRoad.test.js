import './cityPreview.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from '../server/world.js'
import {ports} from '../shared/harbors.js'
import {marches} from '../shared/marches.js'
import {sites,siteBlocked,siteOver} from '../shared/sites.js'
import {from} from '../shared/plan.js'
import {cities} from '../shared/cities/blocks.js'
import {ferryRoad} from '../shared/cities/waterfront.js'
import {posts,roadAt,roadBlocked,roadEnds,roadLines,track,wagonDistance} from '../shared/roads.js'
import {cliffGap} from '../shared/cliffs.js'
import {bulk,nearbyGrove} from '../shared/grove.js'
import {bushNear} from '../shared/forestThings.js'
import {vergeBlocked} from '../shared/roadVerge.js'
import {lotAt} from '../shared/farmland.js'
import {farmBlocked,farmFloor,homeAt,yardAt} from '../shared/farms.js'
import {byRoad,progress,station,waiting} from '../shared/wayfarers.js'
import {alongside,headOf,homePortOf,visit,fare,wharves} from '../shared/ferries.js'
import {winterBerths} from '../shared/layUp.js'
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
const landPoint=c=>c.house?from(c.origin,0,-59):{x:c.x,z:c.z}

test('zero unexplained dead ends across every road, city street and wilderness track',()=>{
 const lines=[]
 roadLines.forEach((r,i)=>lines.push({id:'road['+i+'] '+r[0]+'->'+r[1],flat:r[3],ends:r.ends}))
 lines.push({id:'ferryRoad',flat:ferryRoad[3]})
 for(const c of cities){
  if(c.route?.length){
   lines.push({id:c.id+'.route',flat:[c.route[0].start.x,c.route[0].start.z,...c.route.flatMap(s=>[s.end.x,s.end.z])]})
  }
  if(c.city?.rows)c.city.rows.forEach((r,i)=>{
   const flat=[];for(let k=3;k<r.length;k+=2)flat.push(c.x+r[k],c.z+r[k+1])
   lines.push({id:c.id+'.row['+i+']',flat})
  })
 }
 const doors=cities.filter(c=>c.house).map(c=>from(c.origin,0,-59))
 const squares=[
  ...cities.flatMap(c=>c.squares.map(s=>({x:s.x,z:s.z,r:max(s.w,s.d)/2+14}))),
  ...cities.filter(c=>c.market).map(c=>({x:c.market.x,z:c.market.z,r:40}))
 ]
 const quays=cities.flatMap(c=>c.quays.filter(q=>q.wall).map(q=>({x:q.wall.x,z:q.wall.z,r:max(q.wall.w,q.wall.d)+12})))
 const explains=(o,which,x,z)=>{
  if(o.ends?.[which])return o.ends[which]
  if(lines.some(q=>q.id!==o.id&&lineDist(x,z,q.flat)<12))return 'junction'
  if(ports.some(p=>hypot(x-p.landX,z-p.landZ)<105))return 'port'
  if(doors.some(d=>hypot(x-d.x,z-d.z)<10))return 'door'
  if(squares.some(s=>hypot(x-s.x,z-s.z)<s.r))return 'square'
  if(quays.some(q=>hypot(x-q.x,z-q.z)<q.r))return 'wharf'
  if(marches.some(m=>hypot(x-m.x,z-m.z)<25))return 'camp'
  if(roadEnds.some(e=>hypot(x-e.x,z-e.z)<4))return 'end'
  return null
 }
 const dead=[]
 for(const o of lines){
  for(const [which,x,z] of [['start',o.flat[0],o.flat[1]],['end',o.flat.at(-2),o.flat.at(-1)]]){
   if(!explains(o,which,x,z))dead.push(o.id+' '+which+' ('+x.toFixed(0)+','+z.toFixed(0)+')')
  }
 }
 assert.deepEqual(dead,[])
 const badEnds=[]
 for(const e of roadEnds){
  if(!['barrier','trailhead'].includes(e.kind)||!Number.isFinite(e.x)||!Number.isFinite(e.z)||!Number.isFinite(e.yaw)||!e.label)badEnds.push(e)
 }
 assert.deepEqual(badEnds,[])
 const strayTracks=[]
 for(const s of sites)if(s.dirt){
  for(const d of s.dirt)for(const [dx,dz] of d.p||[])if(hypot(dx,dz)>=(s.r||40)+30)strayTracks.push(s.id)
 }
 assert.deepEqual(strayTracks,[])
})

test('zero cities missing road links, live signposts or two-way coach stops',()=>{
 const faults=[]
 for(const c of cities){
  const pt=landPoint(c)
  for(const other of cities)if(other!==c&&!Number.isFinite(wagonDistance(pt,landPoint(other)))){
   faults.push('disconnected '+c.id+'->'+other.id)
  }
  const nearPosts=posts.filter(p=>hypot(p[0]-pt.x,p[1]-pt.z)<260)
  if(!nearPosts.length)faults.push('missing signpost near '+c.id)
  else for(const post of nearPosts)for(const [, ...arms] of post[2])for(const [name,d] of arms){
   if(!name||!Number.isFinite(d)||d<0)faults.push('bad signpost arm '+c.id+':'+name)
  }
  if(c.coachStop){
   const hit=roadAt(c.coachStop.x,c.coachStop.z,45)
   const mail=hit&&byRoad.get(hit.road)?.find(j=>j.role==='mail')
   if(!mail){faults.push('missing mail coach for '+c.id);continue}
   const half=Math.round(mail.length/mail.leg)
   let stops=0
   for(let trip=0;trip<2*half;trip++){
    const t=trip*mail.period+5,q=station(mail,progress(mail,t))
    if(waiting(mail,t)>0&&hypot(q.x-c.coachStop.x,q.z-c.coachStop.z)<90){
     if(siteBlocked(q.x,q.y,q.z))faults.push('blocked coach stop '+c.id+' trip '+trip)
     stops++
    }
   }
   if(stops<2)faults.push('coach stops < 2 for '+c.id+' ('+stops+')')
  }
 }
 assert.deepEqual(faults,[])
})

test('zero waterfront berths failing depth, smooth packet calls, two-way boarding or lay-up',()=>{
 const w=new World(),a=w.atlas,lanes=laneBoats(a)
 const faults=[]
 // Every port and every city wharf has a valid winter lay-up home port with berths.
 for(const id of [...ports.map(p=>p.id),...wharves.map(p=>p.id)]){
  const home=homePortOf(a,id)
  if(!home||!winterBerths(a,home).length)faults.push('no lay-up home for '+id)
 }
 // Every city wharf has working two-way packet calls, deep-water approach and server boarding.
 for(const wharf of wharves){
  for(const [fromId,toId] of [[wharf.id,wharf.home],[wharf.home,wharf.id]]){
   const h=headOf(a,fromId),dest=headOf(a,toId)
   if(!h||!dest){faults.push('missing head '+fromId+'->'+toId);continue}
   const pkt=lanes.find(o=>o.city&&((o.a===fromId&&o.b===toId)||(o.a===toId&&o.b===fromId)))
   if(!pkt){faults.push('missing packet '+fromId+'->'+toId);continue}
   const at=pkt.b===fromId?pkt.run:pkt.P/2+pkt.run
   const since=((700+pkt.start-at)%pkt.P+pkt.P)%pkt.P
   let began=since<visit.all?700-since:700-since+pkt.P
   for(let k=0;k<6&&!alongside(a,lanes,pkt,fromId,began);k++)began+=pkt.P
   if(!alongside(a,lanes,pkt,fromId,began)){faults.push('no free call '+fromId+'->'+toId);continue}
   let prev=null
   for(let s=-2;s<visit.all+2;s+=.5){
    const b=whereAt(pkt,began+s,{})
    if(a.height(b.x,b.z)>=-.6){faults.push(fromId+' aground at '+s);break}
    if(prev&&hypot(b.x-prev.x,b.z-prev.z)>=3.2){faults.push(fromId+' jump at '+s);break}
    prev={x:b.x,z:b.z}
   }
   const world=new World(),p=world.add('f'.repeat(64)+fromId,'Traveller')
   world.w.time=began+visit.in+10
   const q=h.D.world(0,h.front-2.4)
   p.travel={x:q.x,z:q.z,y:h.top,yaw:0,pitch:0,steps:0};p.hp=100;p.gold=20
   world.action(p,{type:'ferry',id:pkt.id})
   if(p.gold!==20-fare)faults.push(fromId+'->'+toId+' fare mismatch')
   if(hypot(p.travel.x-dest.x,p.travel.z-dest.z)>=10)faults.push(fromId+'->'+toId+' wrong arrival')
   if(siteBlocked(p.travel.x,p.travel.y,p.travel.z))faults.push(fromId+'->'+toId+' blocked arrival')
  }
 }
 assert.deepEqual(faults,[])
})

test('zero car drivability faults across every city street and through-highway approach',()=>{
 const w=new World(),a=w.atlas,g=country(a,w.w.province),faults=[]
 const drive=(roadIdx,fromS,toS)=>{
  const r=roadLines[roadIdx],l=r[3],S=r.S,dir=toS>fromS?1:-1
  const point=d=>{
   const c=min(r.length_,max(0,d)),i=max(1,S.findIndex(v=>v>=c))
   const t=(c-S[i-1])/(S[i]-S[i-1])
   return [l[2*i-2]*(1-t)+l[2*i]*t,l[2*i-1]*(1-t)+l[2*i+1]*t]
  }
  const [x0,z0]=point(fromS),[x1,z1]=point(fromS+dir*5)
  const v=park(g,vehicle(200,'car',1,{x:x0,z:z0,y:a.height(x0,z0),yaw:atan2(x1-x0,z0-z1)}))
  let along=fromS,stuck=0
  const limit=ceil(abs(toS-fromS)/.5)+400
  for(let step=0;step<limit&&(dir>0?along<toS-6:along>toS+6);step++){
   const [X,Z]=point(along+dir*7),prevY=v.y,prevX=v.x,prevZ=v.z
   driveStep(g,v,{go:v.u<8?1:0,turn:wrap(atan2(X-v.x,v.z-Z)-v.yaw)*5},.1)
   if(abs(v.y-prevY)>.2){faults.push('road '+roadIdx+' step '+abs(v.y-prevY).toFixed(3)+' at '+along.toFixed(0));return}
   const q=roadAt(v.x,v.z,10)
   if(!q){faults.push('road '+roadIdx+' off road at '+along.toFixed(0));return}
   if(q.road===roadIdx)along=dir>0?max(along,q.at):min(along,q.at)
   stuck=hypot(v.x-prevX,v.z-prevZ)<.02?stuck+1:0
   if(stuck>=30){faults.push('road '+roadIdx+' jammed at '+along.toFixed(0));return}
  }
  if(dir>0?along<toS-8:along>toS+8)faults.push('road '+roadIdx+' short '+along.toFixed(0)+'/'+toS.toFixed(0))
 }
 // Every city-added street in roadLines driven both ways.
 roadLines.forEach((r,idx)=>{
  if(!r.street)return
  drive(idx,2,r.length_-2)
  drive(idx,r.length_-2,2)
 })
 // Through-highway approaches serving Corvenne, Government Dock, Bellows Fork, Glasshouse and Deux-Rives.
 const r42=roadLines[42]
 drive(42,r42.length_-1400,r42.length_-40)
 drive(42,r42.length_-4200,r42.length_-3200)
 drive(43,3900,30)
 drive(63,14950,15650)
 assert.deepEqual(faults,[])
})

test('zero obstacles on any road and zero farms dropped or touching a road',()=>{
 const w=new World(),chart=w.atlas,a=chart.source,faults=[]
 for(let r=0;r<roadLines.length;r++){
  const line=roadLines[r][3],y=roadLines[r][4],half=roadLines[r][2]/2,S=roadLines[r].S,len=roadLines[r].length_
  if(!y)continue
  const isFootTrail=!roadLines[r][0]&&roadLines[r][2]<3
  for(let d=3;d<len-3;d+=4){
   let i=1;while(i<S.length-1&&S[i]<d)i++
   const t=(d-S[i-1])/max(1e-6,S[i]-S[i-1])
   const x=line[2*i-2]*(1-t)+line[2*i]*t,z=line[2*i-1]*(1-t)+line[2*i+1]*t
   const hy=max(a.height(x,z),y[i-1]*(1-t)+y[i]*t)
   const dx=line[2*i]-line[2*i-2],dz=line[2*i+1]-line[2*i-1],L=hypot(dx,dz)||1
   for(const o of nearbyGrove(a,x,z,half+2))if(hypot(o.x-x,o.z-z)<half+bulk(o)-.1)faults.push('grove on road '+r+' at '+d)
   for(const o of bushNear(a,x,z,half+2,[]))if(hypot(o.x-x,o.z-z)<half+bulk(o)-.1)faults.push('bush('+o.id+') on road '+r+' at '+d)
   for(const off of [0,-(half-.4),half-.4]){
    const px=x-dz/L*off,pz=z+dx/L*off
    if(cliffGap(a,px,hy,pz,1.65)<1)faults.push('cliff on road '+r+' at '+d)
    if(vergeBlocked(chart,px,pz,hy))faults.push('verge on road '+r+' at '+d)
    if(roadBlocked(px,pz,hy))faults.push('roadBlocked on road '+r+' at '+d)
    if(farmBlocked(a,px,pz,hy,w.w.province))faults.push('farmBlocked on road '+r+' at '+d)
    if((!isFootTrail||d<len-25)&&(siteBlocked(px,hy,pz)||siteOver(px,pz,hy+.5,hy+1.6)))faults.push('site on road '+r+' at '+d)
   }
  }
 }
 let farms=0
 for(let i=-285;i<=285;i++)for(let j=-60;j<=60;j++){
  const h=homeAt(a,i,j)
  if(!h)continue
  farms++
  for(const p of Object.values(h.parts)){
   if(track(p.x,p.z,hypot(p.w,p.d)/2+2))faults.push(h.id+' '+p.id+' on road')
   const l=lotAt(p.x,p.z)
   if(l.i!==i||l.j!==j)faults.push(h.id+' '+p.id+' left lot')
  }
  for(const b of h.pens){
   if(track(b.x,b.z,9))faults.push(b.id+' on road')
   if(yardAt(a,b.x,b.z)!==h)faults.push(b.id+' outside yard')
  }
  if(yardAt(a,h.x,h.z)!==h)faults.push(h.id+' center outside yard')
  if(farmFloor(a,h.parts.barn.x,h.parts.barn.z,h.parts.barn.y)!==h.parts.barn.y)faults.push(h.id+' bad barn floor')
 }
 assert.equal(farms,925)
 assert.ok(homeAt(a,-221,19)?.pens.some(p=>p.kind==='sheepfold'))
 assert.ok(homeAt(a,-87,-44)?.pens.length)
 assert.deepEqual(faults,[])
})
