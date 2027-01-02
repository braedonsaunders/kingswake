// node tools/lots.mjs /path/to/boxes.json [--anchor]
// Survey only. Never read lake saves into a public data product.
import {readFileSync,writeFileSync,mkdirSync,readdirSync,unlinkSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {loadAtlas} from '../server/atlas.js'
import {roadLines,spans,toRoad} from '../shared/roads.js'
import {sheetKey,sheetSide} from '../shared/lidar.js'
import {easternLimit} from '../shared/mattawa.js'
import {reserveAt} from '../shared/reserves.js'
import {siteAt,bigCutBank} from '../shared/sites.js'
import {harbourCourts} from '../shared/harbourCourts.js'
import {district,plot} from '../shared/streets.js'
import {yardAt} from '../shared/farms.js'
import {reservedGround} from '../shared/grove.js'
import {districtAt,leaveOpen} from '../shared/lotDistricts.js'
import {prepareCountry,dressCountry} from './countryLots.mjs'

const {abs,atan2,cos,sin,hypot,ceil,floor,min,max,round}=Math
const chart=loadAtlas(),anchor=process.argv.includes('--anchor')
const cm=x=>round(100*x)/100,band=x=>floor(x/sheetSide),grid=n=>floor(n/32)
const bounds=(x,z)=>x>=-49996&&x<easternLimit(z,50000)-4&&abs(z)<21996
const wanted=(x,z)=>!anchor||band(x)>=12&&band(x)<=16&&band(z)>=-6&&band(z)<=-3
const bin=(i,j)=>i+j*4096
const buildings=[],streets=new Map(),stats={}
function hash(text){
 let h=2166136261
 for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619)
 return h>>>0
}
function house(q){
 return {x:q.x,z:q.z,c:cos(q.yaw),s:sin(q.yaw),a:q.w/2,b:q.d/2}
}
function path(q,p){
 const reach=hypot(q.road.x-q.x,q.road.z-q.z)-p.b
 return {...p,x:p.x+p.s*(p.b+reach/2),z:p.z+p.c*(p.b+reach/2),a:1.05,b:reach/2}
}
// Separating axes in the frames of both houses. Also test each wall
// against the other front walk. Two walks may meet.
function apart(p,q,gap){
 const x=q.x-p.x,z=q.z-p.z,dot=abs(p.c*q.c+p.s*q.s),cross=abs(p.c*q.s-p.s*q.c)
 return abs(p.c*x-p.s*z)>=p.a+q.a*dot+q.b*cross+gap||
  abs(p.s*x+p.c*z)>=p.b+q.b*dot+q.a*cross+gap||
  abs(q.c*x-q.s*z)>=q.a+p.a*dot+p.b*cross+gap||
  abs(q.s*x+q.c*z)>=q.b+p.b*dot+p.a*cross+gap
}
function touches(p,s){
 const x=s.u+s.dx*.5-p.x,z=s.v+s.dz*.5-p.z
 const dx=(p.c*s.dx-p.s*s.dz)*.5,dz=(p.s*s.dx+p.c*s.dz)*.5
 const u=x*p.c-z*p.s,v=x*p.s+z*p.c,r=s.r+1.05
 return abs(u)<abs(dx)+p.a+r&&abs(v)<abs(dz)+p.b+r&&
  abs(u*dz-v*dx)<abs(dx)*p.b+abs(dz)*p.a+s.long*.5*r
}
function covered(q,p,walk,save){
 const halo=11
 for(let j=grid(min(q.z,q.road.z)-halo);j<=grid(max(q.z,q.road.z)+halo);j++)
  for(let i=grid(min(q.x,q.road.x)-halo);i<=grid(max(q.x,q.road.x)+halo);i++){
   const k=bin(i,j),list=streets.get(k)
   if(save){
    if(list)list.push(save)
    else streets.set(k,[save])
   }else if(list)for(const b of list){
    if(!apart(p,b.p,.34)||!apart(walk,b.p,.18)||!apart(b.walk,p,.18))return true
   }
  }
 return false
}
function bad(x,z,r){
 return !bounds(x,z)||reserveAt(x,z)||siteAt(x,z,r)||bigCutBank(x,z,r)||yardAt(chart,x,z,r)||leaveOpen(x,z,r)
}
// Protect the actual turned gardens, not only the centres of the
// cottages. Their front paths are already in the street plan.
const old=chart.ports.map(port=>{
 const d=district(chart,port)
 const yards=d.lots.filter(l=>l.use==='outskirts').map(l=>{
  const g=plot(l),u=(g.X0+g.X1)/2,v=(g.z1+l.d/2)/2
  const centre=d.world(l.x,l.z),c=cos(l.a-d.yaw),s=sin(l.a-d.yaw)
  return {x:centre.x+c*u+s*v,z:centre.z-s*u+c*v,c,s,a:(g.X1-g.X0)/2+2,b:(l.d/2-g.z1)/2+3}
 })
 return {port,yards}
})
function survey(q){
 const p=house(q),walk=path(q,p)
 if(covered(q,p,walk))return 'occupied'
 if(bad(q.x,q.z,hypot(p.a,p.b)))return 'reserved'
 for(const {port,yards} of old)if(abs(q.x-port.landX)<520&&abs(q.z-port.landZ)<520){
  if(yards.some(y=>!apart(p,y,.5)||!apart(walk,y,.5)))return 'garden'
 }
 if(spans(q.x,q.z,16).some(s=>touches(p,s)))return 'street'
 let lo=Infinity,hi=-Infinity,last
 for(const u of [-p.a,0,p.a])for(const v of [-p.b,0,p.b]){
  const x=p.x+p.c*u+p.s*v,z=p.z-p.s*u+p.c*v
  if(bad(x,z,.8)||reservedGround(chart,x,z))return 'plan'
  const h=chart.height(x,z)
  if(!(h>(chart.still(x,z)??0)+.36))return 'wet'
  lo=min(lo,h);hi=max(hi,h)
  if(hi-lo>min(2,q.w*.23))return 'slope'
  if(!u&&v>0)last=h
 }
 const n=ceil(walk.b)
 for(let i=1;i<=n;i++){
  const v=p.b+walk.b*2*i/n,x=p.x+p.s*v,z=p.z+p.c*v
  if(bad(x,z,1.1))return 'blocked'
  const h=chart.height(x,z)
  if(!(h>(chart.still(x,z)??0)+.2)||abs(h-last)>.18+.26*walk.b*2/n)return 'approach'
  last=h
 }
 covered(q,p,walk,{p,walk})
 buildings.push(q)
 return null
}
function seat(road,at,side){
 const r=roadLines[road],S=r.S,l=r[3]
 if(at<0||at>r.length_)return
 let i=0,end=S.length-1
 while(end-i>1){const mid=i+end>>1;if(S[mid]<=at)i=mid;else end=mid}
 if(r[5]?.some(([a,b])=>i>=a&&i<b))return
 const length=S[i+1]-S[i]
 if(!length)return
 const dx=(l[2*i+2]-l[2*i])/length,dz=(l[2*i+3]-l[2*i+1])/length
 return {x:l[2*i]+(at-S[i])*dx,z:l[2*i+1]+(at-S[i])*dz,r:r[2]/2,tx:dx,tz:dz,side}
}
function variety(tier,seed,big){
 if(big){
  if(!tier)return 'barn'
  // A modern wide frontage becomes a row, with a working end to it.
  return ['row','row','row','row','warehouse','market','shop','workshop','row','house'][seed%10]
 }
 if(!tier)return 'house'
 const v=seed%100
 if(v<47)return tier===3?'row':'house'
 if(v<72)return 'house'
 if(v<84)return 'shop'
 if(v<90)return 'workshop'
 return ['inn','smithy','stable','warehouse','hall','shop','workshop','school','bath','chapel'][v-90]
}
function make(o,front,w,d,set,tag,big=false){
 const reach=front.r+set+d*.5
 const x=cm(front.x-front.tz*front.side*reach),z=cm(front.z+front.tx*front.side*reach)
 const yaw=round(atan2(front.tz*front.side,-front.tx*front.side)*1e6)/1e6
 const district=districtAt(x,z),tier=district?.tier??o.tier
 const people=district?.people||o.people
 const seed=hash(tag),kind=variety(tier,seed,big)
 const floors=kind==='barn'?1:tier>=2?2+(seed>>>8)%(tier===3?3:2):1+(seed>>>8)%2
 const n=seed*65536+(hash('lot/'+tag)&65535)
 const id='L'+sheetKey(band(x),band(z))+'.'+n
 return {id,x,z,yaw,w,d,floors,kind,people,seed,tier,road:{x:cm(front.x),z:cm(front.z)},set}
}
// The headlands with no road have hand-sited courts on dry rock.
// The open end of each walk is on a shared landing instead of a road.
const courts={}
if(!anchor)for(const q of harbourCourts){
 const tag='court/'+q.x+'/'+q.z
 q.seed=hash(tag)
 q.id='L'+sheetKey(band(q.x),band(q.z))+'.'+(q.seed*65536+(hash('lot/'+tag)&65535))
 const city=districtAt(q.x,q.z)?.city
 const result=survey(q)||city
 courts[result]=(courts[result]||0)+1
}
console.log('Courts',courts)
const shapes=JSON.parse(readFileSync(process.argv[2]))
const homes=new Map(),sources=[]
for(const corners of shapes){
 const [[a,b],,[u,v]]=corners,x=cm((a+u)*.5),z=cm((b+v)*.5)
 if(!bounds(x,z))continue
 const k=bin(floor(x/160),floor(z/160))
 homes.set(k,(homes.get(k)||0)+1)
 if(wanted(x,z))sources.push({x,z,corners})
}
function village(x,z){
 let n=0
 for(let i=floor(x/160)-1;i<=floor(x/160)+1;i++)for(let j=floor(z/160)-1;j<=floor(z/160)+1;j++)n+=homes.get(bin(i,j))||0
 return n>=15?1:0
}
const folk=chart.ports.filter(p=>!['white','ash','rook'].includes(p.id))
function regional(x,z){
 let d=Infinity,people='human'
 for(const p of folk){
  const r=(x-p.x)**2+(z-p.z)**2
  if(r<d){d=r;people=p.people.length>1?'human':p.people[0]}
 }
 return people
}
function place(o){
 const {x,z,corners}=o
 const p=toRoad(x,z,168)
 if(!p)return 'remote'
 const {tx,tz,at,road}=p,side=Math.sign(tx*(z-p.z)-tz*(x-p.x))||1
 const ward=districtAt(x,z)
 o.tier=ward?.tier??village(x,z)
 o.people=ward?.people||regional(x,z)
 const core=o.tier===3
 const width=2*max(...corners.map(([u,v])=>abs(tx*(u-x)+tz*(v-z))))
 const depth=2*max(...corners.map(([u,v])=>abs(tx*(v-z)-tz*(u-x))))
 const tag=JSON.stringify(corners),n=width>19&&depth>10?min(28,round(width/9)):1
 const w=cm(min(11,max(5,width/n-.55))),d=cm(min(16,max(7,depth)))
 const setback=cm(max(2.65,min(core?3.55:o.tier===2?8:158,p.d-p.r-d/2)))
 let made=0,reason
 for(let j=0;j<n;j++){
  const key=tag+'/'+j
  for(const shift of [0,1.6,-1.6,3.2,-3.2,6,-6]){
   const f=seat(road,at+(j-(n-1)*.5)*(w+.58)+shift,side)
   if(!f)continue
   const q=make(o,f,shift?max(5,cm(w*.76)):w,shift?max(7,cm(d*.8)):d,setback,key,n>1)
   reason=survey(q)
   if(!reason){made++;break}
   if(reason==='reserved'||reason==='wet')break
  }
 }
 return made?'placed':reason||'end'
}
const sheet=q=>sheetKey(band(q.x),band(q.z))
sources.sort((a,b)=>sheet(a)-sheet(b)||a.z-b.z||a.x-b.x)
for(const o of sources){
 const reason=place(o)
 stats[reason]=(stats[reason]||0)+1
}
console.log('Sources',sources.length,stats,'Plans',buildings.length)
// Measure street frontage along surveyed arclength, on both sides. Fit a
// whole run of fronts at once so one broad end house can't strand a gap.
function strip(f){
 const r=f.r+6.65,s=f.tz*f.side,c=-f.tx*f.side
 return {x:f.x-r*s,z:f.z-r*c,c,s,a:.01,b:3.9}
}
function wall(p){
 const list=streets.get(bin(grid(p.x),grid(p.z)))
 return list?.some(b=>!apart(p,b.p,0))
}
function fill(road,side,a,b){
 const n=ceil((b-a)/11.45),pitch=(b-a)/n
 if(pitch<5.45)return
 for(let j=0;j<n;j++){
  const at=a+(j+.5)*pitch,f=seat(road,at,side)
  if(!f)continue
  const tag='row/'+cm(f.x)+'/'+cm(f.z)+'/'+side
  for(const trim of [0,.75,2,4,6]){
   const w=cm(min(11,max(5,pitch-.48-trim)))
   const q=make({},f,w,trim?7:9+hash(tag)%5,2.7,tag)
   if(q.tier!==3)break
   q.kind='row'
   const fault=survey(q)
   if(!fault||fault==='reserved'||fault==='wet'||w===5&&trim)break
  }
 }
}
function streetRuns(add){
 let frontage=0,built=0
 for(const [id,road] of roadLines.entries()){
  if(!road.class)continue
  const l=road[3],S=road.S
  for(const side of [-1,1]){
   let a=null,b
   const finish=()=>{if(a!==null&&add)fill(id,side,a,b);a=null}
   for(let i=0;i<S.length-1;i++){
    if(!wanted(l[2*i],l[2*i+1])){finish();continue}
    const len=S[i+1]-S[i],n=ceil(len),step=len/n
    // Test the district in short sections; most roads are in the country.
    for(let j=0;j<n;){
     const at=S[i]+step*(j+.5),f=seat(id,at,side)
     if(!f){finish();break}
     const p=strip(f)
     if(districtAt(p.x,p.z)?.tier!==3){finish();j+=20;continue}
     j++
     if(wall(p)){built+=step;frontage+=step;finish();continue}
     if(add){
      if(a===null)a=at-step/2
      b=at+step/2
     }else if(!bad(p.x,p.z,0)&&!reservedGround(chart,p.x,p.z)&&chart.height(p.x,p.z)>(chart.still(p.x,p.z)??0)+.36){
      frontage+=step
     }
    }
   }
   finish()
  }
 }
 if(!add)console.log('Core street sides',round(built),'of',round(frontage),'m',cm(100*built/frontage)+'%')
}
streetRuns(true)
streetRuns(false)
prepareCountry(buildings,chart)
const folder='public/lake/lots',tiles=new Map(),ids=new Set(),tiers=[0,0,0,0]
for(const q of buildings){
 if(ids.has(q.id))throw Error('Duplicate survey id '+q.id)
 ids.add(q.id)
 if(q.tier<2)dressCountry(q)
 tiers[q.tier]++
 const i=band(q.x),j=band(q.z),key=sheetKey(i,j)
 if(!tiles.has(key))tiles.set(key,{i,j,rows:[]})
 tiles.get(key).rows.push([Number(q.id.split('.')[1]),q.x,q.z,q.yaw,q.w,q.d,q.floors,q.kind,q.people,q.seed,q.tier,q.road.x,q.road.z,q.set])
}
mkdirSync(folder,{recursive:true})
const list=[],files=[]
let bytes=0
for(const {i,j,rows} of [...tiles.values()].sort((a,b)=>a.j-b.j||a.i-b.i)){
 const chunks=[]
 for(let k=0;k<rows.length;k+=96)chunks.push(JSON.stringify(rows.slice(k,k+96)).slice(1,-1))
 const name=i+'_'+j+'.bin',data=gzipSync('['+chunks.join(',\n')+']',{level:9})
 writeFileSync(folder+'/'+name,data)
 list.push([i,j]);files.push(name)
 bytes+=data.length
}
for(const f of readdirSync(folder))if(/^-?\d+_-?\d+\.bin$/.test(f)&&!files.includes(f))unlinkSync(folder+'/'+f)
const format=['number','x','z','yaw','width','depth','floors','kind','people','seed','tier','roadX','roadZ','setback']
writeFileSync(folder+'/sheets.json',JSON.stringify({format,files})+'\n')
writeFileSync('shared/lotIndex.js','// Generated by tools/lots.mjs\nexport const lotSheets='+JSON.stringify(list)+'\n')
console.log('Lots',ids.size,tiers,'sheets',tiles.size,'bytes',bytes)
