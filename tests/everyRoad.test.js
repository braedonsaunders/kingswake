import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from './sailors.js'
import {district} from '../shared/streets.js'
import {ports} from '../shared/harbors.js'
import {marches} from '../shared/marches.js'
import {sites,siteBlocked,siteOver} from '../shared/sites.js'
import {roadAt,roadBlocked,roadEnds,roadLines,track} from '../shared/roads.js'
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

test('zero unexplained dead ends across every road and wilderness track',()=>{
 const lines=[],atlas=new World().atlas
 roadLines.forEach((r,i)=>lines.push({id:'road['+i+'] '+r[0]+'->'+r[1],flat:r[3],ends:r.ends,gate:r[1]==='gate'&&ports.find(p=>p.id===r[0])}))
 const explains=(o,which,x,z)=>{
  if(which==='start'&&o.gate){
   const d=district(atlas,o.gate),q=d.local(x,z)
   if(d.paved(q.x,q.z))return 'town steps'
  }
  if(o.ends?.[which])return o.ends[which]
  if(lines.some(q=>q.id!==o.id&&lineDist(x,z,q.flat)<12))return 'junction'
  if(ports.some(p=>hypot(x-p.landX,z-p.landZ)<105))return 'port'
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
  if(roadLines[e.road]?.[1]!=='fleche'||!Number.isFinite(e.x)||!Number.isFinite(e.z)||!Number.isFinite(e.yaw)||!e.label)badEnds.push(e)
 }
 assert.deepEqual(badEnds,[])
 const strayTracks=[]
 for(const s of sites)if(s.dirt){
  for(const d of s.dirt)for(const [dx,dz] of d.p||[])if(hypot(dx,dz)>=(s.r||40)+30)strayTracks.push(s.id)
 }
 assert.deepEqual(strayTracks,[])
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

test('zero drivability faults on the long roads into the towns',()=>{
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
  const limit=ceil(abs(toS-fromS)/.33)+400
  for(let step=0;step<limit&&(dir>0?along<toS-6:along>toS+6);step++){
   const [X,Z]=point(along+dir*5),prevY=v.y,prevX=v.x,prevZ=v.z
   driveStep(g,v,{go:v.u<4.8?1:0,turn:wrap(atan2(X-v.x,v.z-Z)-v.yaw)*5},.1)
   if(abs(v.y-prevY)>.2){faults.push('road '+roadIdx+' step '+abs(v.y-prevY).toFixed(3)+' at '+along.toFixed(0)+' '+v.x+' '+v.z);return}
   const q=roadAt(v.x,v.z,10)
   if(!q){faults.push('road '+roadIdx+' off road at '+along.toFixed(0)+' '+v.x+' '+v.z);return}
   if(q.road===roadIdx)along=dir>0?max(along,q.at):min(along,q.at)
   stuck=hypot(v.x-prevX,v.z-prevZ)<.02?stuck+1:0
   if(stuck>=30){faults.push('road '+roadIdx+' jammed at '+along.toFixed(0)+' '+v.x+' '+v.z);return}
  }
  if(dir>0?along<toS-8:along>toS+8)faults.push('road '+roadIdx+' short '+along.toFixed(0)+'/'+toS.toFixed(0))
 }
 for(const [i,r] of roadLines.entries())if(r[4]&&r[2]>3){
  const run=min(550,r.length_-60)
  drive(i,30,30+run)
  drive(i,r.length_-30,r.length_-30-run)
 }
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
 assert.equal(farms,928)
 assert.ok(homeAt(a,-221,19)?.pens.some(p=>p.kind==='sheepfold'))
 assert.ok(homeAt(a,-87,-44)?.pens.length)
 assert.deepEqual(faults,[])
})
