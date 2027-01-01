import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from './sailors.js'
import {reserveAt} from '../shared/reserves.js'
import {ports} from '../shared/harbors.js'
import {nearestRoad,freePlots} from '../shared/roadside.js'
import {sites,siteBlocked,siteOver} from '../shared/sites.js'
import {roadAt,roadBlocked,posts,roadFloor,roadLines,track} from '../shared/roads.js'
import {cliffGap} from '../shared/cliffs.js'
import {bulk,nearbyGrove} from '../shared/grove.js'
import {bushNear} from '../shared/forestThings.js'
import {vergeBlocked} from '../shared/roadVerge.js'
import {lotAt} from '../shared/farmland.js'
import {farmBlocked,farmFloor,homeAt,yardAt} from '../shared/farms.js'
import {homePortOf} from '../shared/ferries.js'
import {winterBerths} from '../shared/layUp.js'
import {country,driveStep,park} from '../shared/driving.js'
import {vehicle,wrap} from '../shared/transport.js'

const {hypot,min,max,abs,atan2,ceil}=Math
test('surveyed lines share junctions and have no duplicates or extra ends',()=>{
 const edges=new Set(),degree=new Map(),metres={king:0,main:0,lane:0,forest:0}
 for(const r of roadLines){
  if(!r[4]){
   assert.ok(ports.some(p=>p.id===r[0])&&['gate','camp','path'].includes(r[1]))
   continue
  }
  metres[r.class]+=r.length_
  const line=r[3]
  for(let i=2;i<line.length;i+=2){
   const a=line[i-2]+','+line[i-1],b=line[i]+','+line[i+1],k=[a,b].sort().join('/')
   assert.notEqual(a,b)
   assert.ok(!edges.has(k),k)
   edges.add(k)
   for(const q of [a,b])degree.set(q,(degree.get(q)||0)+1)
  }
 }
 // Independent clipped-source comparison and totals in tools/roadGraph.py.
 assert.equal([...degree.values()].filter(d=>d===1).length,2157)
 assert.deepEqual(Object.values(metres).map(Math.round),[277680,290137,2036693,395053])
 for(const [x,z] of posts)assert.ok(!track(x,z,.4)&&!reserveAt(x,z))
 for(const s of sites)for(const d of s.dirt||[])for(const [dx,dz] of d.p||[])assert.ok(hypot(dx,dz)<(s.r||40)+30)
})
test('free plots leave the full verge and any occupied land clear',()=>{
 const [x,z]=roadLines[0][3],a=new World().atlas
 const first=freePlots(a,x,z,{reach:800,radius:5}).next().value
 assert.ok(first)
 const road=nearestRoad(first.x,first.z)
 assert.ok(road.d>road.width/2+5)
 assert.equal(road.side,first.side)
 for(const p of freePlots(a,x,z,{reach:800,radius:5,occupied:[{...first,r:100}]})){
  assert.ok(hypot(p.x-first.x,p.z-first.z)>=105)
  assert.ok(!reserveAt(p.x,p.z))
 }
})

test('every port has a winter lay-up home with berths',()=>{
 const w=new World(),a=w.atlas
 const faults=[]
 for(const id of ports.map(p=>p.id)){
  const home=homePortOf(a,id)
  if(!home||!winterBerths(a,home).length)faults.push('no lay-up home for '+id)
 }
 assert.deepEqual(faults,[])
})

test('drive a complete surveyed line in both directions in each class',()=>{
 const w=new World(),a=w.atlas,g=country(a,w.w.province),faults=[]
 const drive=(roadIdx,fromS,toS)=>{
  const r=roadLines[roadIdx],l=r[3],S=r.S,dir=toS>fromS?1:-1
  const point=d=>{
   const c=min(r.length_,max(0,d)),i=max(1,S.findIndex(v=>v>=c))
   const t=(c-S[i-1])/(S[i]-S[i-1])
   return [l[2*i-2]*(1-t)+l[2*i]*t,l[2*i-1]*(1-t)+l[2*i+1]*t]
  }
  const [x0,z0]=point(fromS),[x1,z1]=point(fromS+dir*5)
  const v=park(g,vehicle(200,'buggy',1,{x:x0,z:z0,y:roadAt(x0,z0).y,yaw:atan2(x1-x0,z0-z1)}))
  let along=fromS,stuck=0
  const limit=ceil(abs(toS-fromS)/.24)+400
  for(let step=0;step<limit&&(dir>0?along<toS-6:along>toS+6);step++){
   const [X,Z]=point(along+dir*3.6),prevY=v.y,prevX=v.x,prevZ=v.z
   driveStep(g,v,{go:v.u<3.1?1:0,turn:wrap(atan2(X-v.x,v.z-Z)-v.yaw)*5},.1)
   if(abs(v.y-prevY)>.2){faults.push('road '+roadIdx+' step '+abs(v.y-prevY).toFixed(3)+' at '+along.toFixed(0)+' '+v.x+' '+v.z);return}
   const q=roadAt(v.x,v.z,10)
   if(!q){faults.push('road '+roadIdx+' off road at '+along.toFixed(0)+' '+v.x+' '+v.z);return}
   if(q.road===roadIdx&&abs(q.at-along)<5)along=dir>0?max(along,q.at):min(along,q.at)
   else along+=dir*hypot(v.x-prevX,v.z-prevZ)
   stuck=hypot(v.x-prevX,v.z-prevZ)<.02?stuck+1:0
   if(stuck>=30){faults.push('road '+roadIdx+' speed '+v.u+' y '+v.y+' dir '+dir+' jammed at '+along.toFixed(0)+' '+v.x+' '+v.z);return}
  }
  if(dir>0?along<toS-8:along>toS+8)faults.push('road '+roadIdx+' short '+along.toFixed(0)+'/'+toS.toFixed(0))
 }
 for(const [i,kind] of [[2611,'king'],[2995,'main'],[3088,'lane'],[380,'forest']]){
  const r=roadLines[i]
  assert.equal(r.class,kind)
  drive(i,0,r.length_)
  drive(i,r.length_,0)
 }
 assert.deepEqual(faults,[])
})

test('sample every road for obstacles and zero farms dropped or touching a road',()=>{
 const w=new World(),chart=w.atlas,a=chart.source,faults=[]
 for(let r=0;r<roadLines.length;r++){
  const line=roadLines[r][3],y=roadLines[r][4],half=roadLines[r][2]/2,S=roadLines[r].S,len=roadLines[r].length_
  if(!y)continue
  for(let d=min(3,len/2);d<len;d+=max(100,len/8)){
   let i=1;while(i<S.length-1&&S[i]<d)i++
   const t=(d-S[i-1])/max(1e-6,S[i]-S[i-1])
   const x=line[2*i-2]*(1-t)+line[2*i]*t,z=line[2*i-1]*(1-t)+line[2*i+1]*t
   const hy=max(chart.height(x,z),roadFloor(x,z,Infinity))
   const dx=line[2*i]-line[2*i-2],dz=line[2*i+1]-line[2*i-1],L=hypot(dx,dz)||1
   for(const o of nearbyGrove(a,x,z,half+2))if(hypot(o.x-x,o.z-z)<half+bulk(o)-.1)faults.push('grove on road '+r+' at '+d)
   for(const o of bushNear(a,x,z,half+2,[]))if(hypot(o.x-x,o.z-z)<half+bulk(o)-.1)faults.push('bush('+o.id+') on road '+r+' at '+d)
   for(const off of [0,-(half-.4),half-.4]){
    const px=x-dz/L*off,pz=z+dx/L*off
    if(cliffGap(a,px,hy,pz,1.65)<1)faults.push('cliff on road '+r+' at '+d)
    if(vergeBlocked(chart,px,pz,hy))faults.push('verge on road '+r+' at '+d)
    if(roadBlocked(px,pz,hy))faults.push('roadBlocked on road '+r+' at '+d)
    if(farmBlocked(a,px,pz,hy,w.w.province))faults.push('farmBlocked on road '+r+' at '+d)
    if(siteBlocked(px,hy,pz)||siteOver(px,pz,hy+.5,hy+1.6))faults.push('site on road '+r+' at '+d)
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
 assert.equal(farms,928)
 assert.ok(homeAt(a,-221,19)?.pens.some(p=>p.kind==='sheepfold'))
 assert.ok(homeAt(a,-87,-44)?.pens.length)
 assert.deepEqual(faults,[])
})

test('two older lakes keep a player building and the trees felled beside it',()=>{
 for(const [i,n] of [2611,2995].entries()){
  const lake=new World(),p=lake.add('traveller','Traveller')
  const save=JSON.parse(JSON.stringify(lake.save())),land=save.w.province
  const r=roadLines[n],x=r[3][0],z=r[3][1],y=lake.atlas.height(x,z),id=++save.w.serial
  const build={id,owner:p.id,x,z,y,kind:'deck',r:0,done:true,total:3,count:3,hp:72}
  land.builds.push(build)
  const tree=nearbyGrove(lake.atlas.source,x,z,90).find(o=>o.type==='tree')
  land.felled[tree.id]=-1
  if(i)land.roadside=5
  else delete land.roadside
  const next=new World(save)
  next.add('traveller','Traveller')
  for(let t=0;t<1200;t++)next.tick()
  const kept=next.w.province.builds.find(b=>b.id===id)
  assert.deepEqual([kept.x,kept.z,kept.y,kept.owner,kept.hp],[x,z,y,p.id,72])
  assert.equal(next.w.province.felled[tree.id],-1)
 }
})
