import {gzipSync} from 'node:zlib'
import {mkdirSync} from 'node:fs'
import {hashOf} from '../server/library.js'
import {writeFileSync,readFileSync} from 'node:fs'
import {loadAtlas} from '../server/atlas.js'
import {survey} from '../shared/streets.js'
import {clearings} from '../shared/clearings.js'
import {planner,ease,even} from './lib/roadPlan.mjs'
import {dealers} from '../shared/dealers.js'
import {reserveAt} from '../shared/reserves.js'
const {hypot,abs,min,max,round,ceil}=Math
const atlas=loadAtlas(),a={...atlas,height:atlas.raw}
const holds=[]
for(const file of process.argv.slice(3)){
 const save=JSON.parse(readFileSync(file)),land=save.w?.province||save.province
 for(const b of land.builds)holds.push({x:b.x,z:b.z,r:10})
}
// The way out of a town is the stair behind its great hall.
const gates=[],camps=[],anchor={}
for(const port of atlas.ports){
 const d=survey(atlas,port,true),c=clearings[port.id]
 const doors=d.decks.filter(k=>(k.type==='trail'||k.type==='bridge')&&k.back<d.back-10)
 // Straight on, unless that is wet: then whichever way out is the driest.
 const ways=doors.flatMap(k=>Array.from({length:15},(_,i)=>{
  const t=(i-7)*.2,w=t+(k.cross||0)*Math.PI/2,x=k.x+(k.cross||0)*k.w/2,z=k.cross?k.z:k.back,A=d.world(x,z),at=n=>d.world(x+n*Math.sin(w),z-n*Math.cos(w)),B=at(12);let dry=0
  for(let n=3;n<75;n+=6){const q=at(n);if(a.height(q.x,q.z)>.7&&!d.blocked(q.x,q.z))dry++;else if(n<16)dry-=9}
  return {A,B,v:dry-abs(t)*1.5-hypot(A.x-c[0],A.z-c[1])*.01}
 }))
 const best=ways.sort((p,q)=>q.v-p.v)[0];if(!best||best.v<0){console.log('no way out of',port.name);continue}
 const {A,B}=best
 gates.push([port.id,'gate',2.15,[A.x,A.z,B.x,B.z]]);anchor[port.id]=[B.x,B.z]
}
const P=planner(a,{holds,keep:dealers.map(d=>({x:d.x,z:d.z,r:d.r+1.5,id:d.id}))})
for(const [id,A] of Object.entries(anchor)){
 // The marsh separates Powder Quay from its camp. The pathfinder
 // would ford water more than three metres deep here.
 if(id==='powder')continue
 const [x,z]=clearings[id],l=hypot(x-A[0],z-A[1]);if(l<24)continue
 P.free.clear();P.free.add('camp.'+id)
 const f=P.find(A,[x,z],{limit:2e5});if(!f){console.log('no path to the camp of',id);continue}
 let way=even(f.path,5);while(way.length>2&&hypot(way.at(-1)[0]-x,way.at(-1)[1]-z)<19)way.pop()
 camps.push([id,'camp',2.15,even(ease(way,{step:5,sigma:9,passes:2}),8).flat()])
}
// Measure the laser bed every two metres. Keep short, detailed profiles
// in survey sheets. Only junction geometry, bridge decks and the broad
// heights needed by the chart and distant traffic travel with the graph.
const folder='public/lake/roads/'
const tiles=new Map(),rows=[],widths={king:7.6,main:5.4,lane:3.8,forest:2.9}
const graph=JSON.parse(readFileSync(process.argv[2]))
const cm=y=>round(y*100)
// A short walk may join a gate to an existing road. Do not extend
// a street over water, through a building, or out to a remote highway.
const walks=[...gates,...camps]
for(const [id] of gates){
 const town=survey(atlas,atlas.ports.find(p=>p.id===id),true)
 const links=[]
 for(const [,,,l] of walks.filter(r=>r[0]===id))for(let u=2;u<l.length;u+=2){
  const X=l[u],Z=l[u+1]
  for(const [,path] of graph)for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1],dx=path[i][0]-a,dz=path[i][1]-b
   if(abs(a-X)>120+abs(dx)||abs(b-Z)>120+abs(dz))continue
   const t=max(0,min(1,((X-a)*dx+(Z-b)*dz)/(dx*dx+dz*dz)))
   const q=a+dx*t,r=b+dz*t,d=hypot(X-q,Z-r)
   if(d<=110)links.push({d,X,Z,q,r})
  }
 }
 for(const {d,X,Z,q,r} of links.sort((a,b)=>a.d-b.d)){
  if(d<3)break
  const path=even([[X,Z],[q,r]],1.5)
  if(path.some(([x,z])=>a.height(x,z)<(a.still(x,z)??0)+.42||reserveAt(x,z)||town.blocked(x,z)||holds.some(b=>hypot(x-b.x,z-b.z)<b.r)))continue
  walks.push([id,'path',1.8,[X,Z,q,r]])
  console.log('gate path',id,round(d))
  break
 }
}
const forks=new Map(),seen=new Set(),links=[]
const key=(x,z)=>round(x*10)+2000000*round(z*10)
for(const [,path] of graph)for(const [x,z] of path){
 const id=key(x,z)
 if(seen.has(id))forks.set(id,0)
 seen.add(id)
}
// A source vertex can sit partway along a crossing line without being
// a legal turn. Match the running height there, preserving the topology.
const contacts=new Map(),cell=(x,z)=>Math.floor(x/64)+Math.floor(z/64)*2048
for(const [,path] of graph)for(const [x,z] of path){
 const id=cell(x,z)
 if(!contacts.has(id))contacts.set(id,[])
 contacts.get(id).push([x,z])
}
let steep=0,corrected=0,draws=0,spans=0,total=0
for(const pass of [0,1]){
 if(pass){
  // Propagate each climb through every connected fork, including
  // short ramps between two longer roads. Level decks cost no rise.
  let changed=true
  while(changed){
   changed=false
   for(const [a,b,d] of links){
    const x=forks.get(a),y=forks.get(b)
    if(x>y+d+.001){forks.set(b,x-d);changed=true}
    if(y>x+d+.001){forks.set(a,y-d);changed=true}
   }
  }
 }
 for(const [kind,path] of graph){
  const points=[],S=[],road=rows.length
  let length=0
  function peg(x,z,keep){
   const p=points.at(-1)
   if(p)length+=hypot(x-p.x,z-p.z)
   const h=a.height(x,z),level=a.still(x,z)??0
   points.push({x,z,h,level,y:max(level+.14,h),keep,wet:h<level})
   S.push(length)
  }
  peg(...path[0],true)
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z,n=ceil(hypot(dx,dz)/2)
   const start=points.length-1
   for(let j=1;j<n;j++)peg(x+dx*j/n,z+dz*j/n,false)
   peg(...path[i],true)
   const L=hypot(dx,dz)
   for(let j=0;j<=ceil(L/32);j++){
    const t=j/ceil(L/32)
    for(const [u,v] of contacts.get(cell(x+dx*t,z+dz*t))||[]){
     const f=((u-x)*dx+(v-z)*dz)/(L*L)
     if(f<=0||f>=1||abs((u-x)*dz-(v-z)*dx)>.01*L)continue
     const k=key(u,v)
     if(!forks.has(k))forks.set(k,0)
     points[start+round(n*f)].contact=k
    }
   }
  }
  const decks=[],N=points.length
  for(let i=0;i<N;i++){
   if(!points[i].wet)continue
   let last=i,level=points[i].level
   for(let j=i+1;j<N&&S[j]-S[last]<8;j++)if(points[j].wet){last=j;level=max(level,points[j].level)}
   const s=max(0,i-1),e=min(N-1,last+1),long=S[e]-S[s]
   if(long>2.8){
    const y=max(level+(long>=50?2.65:1.75),points[s].y,points[e].y)
    const b=[s,e,cm(level)/100]
    points[s].keep=points[e].keep=true
    let start=null,best=0,mid=0
    for(let j=s;j<=e;j++){
     const p=points[j]
     p.y=y;p.deck=true
     if(level===0&&p.h< -2.85){
      start??=S[j]
      if(S[j]-start>best){best=S[j]-start;mid=(start+S[j])/2-S[s]}
     }else start=null
    }
    if(best>=26&&mid>28&&mid<long-28&&!points.slice(s,e+1).some(p=>reserveAt(p.x,p.z))){
     // At Stone Keel the northbound paddle wheel runs just outside
     // the centre of deep water. Give it two extra metres to port.
     const offset=hypot(points[s].x+20219,points[s].z+8043)<10?-2:0
     b.push([round((mid+offset)*10)/10,18]);draws+=pass
    }
    decks.push(b);spans+=pass
   }
   i=last
  }
  // Project only excessive grades onto a pair of limiting slopes.
  // A deck is a lower bound, so the approaches climb to meet it.
  const slope=kind==='forest'||kind==='lane'?.125:.105
  for(let i=1;i<N;i++)if(abs(points[i].y-points[i-1].y)>slope*(S[i]-S[i-1]))steep+=pass*(S[i]-S[i-1])
  // A tall bank on a steep approach must not force the road at the
  // bottom of the hill up into mid-air. Cut the excess at the top first,
  // retaining a little headroom to fill the hollows below. The deck
  // itself must always clear the water.
  for(const p of points)p.low=p.y
  for(const dir of [1,-1])for(let i=dir>0?1:N-2;i>=0&&i<N;i+=dir){
   const p=points[i],q=points[i-dir]
   p.low=min(p.low,q.low+slope*abs(S[i]-S[i-dir]))
  }
  for(const p of points)if(!p.deck)p.y=min(p.y,p.low+2.4)
  for(const p of points){
   const k=p.contact??(p.keep?key(p.x,p.z):null)
   if(forks.has(k)){
    p.fork=k
    if(pass)p.y=max(p.y,forks.get(k))
   }
  }
  // A drawbridge has to remain level through the whole lift. Carry
  // the higher approach over the deck, then ease both banks again.
  for(const dir of [1,-1,1,-1])for(let i=dir>0?1:N-2;i>=0&&i<N;i+=dir){
   const p=points[i],q=points[i-dir],d=p.deck&&q.deck?0:slope*abs(S[i]-S[i-dir])
   p.y=max(p.y,q.y-d)
  }
  if(!pass){
   let last,cost=0
   for(let i=0;i<N;i++){
    const p=points[i],k=p.fork
    if(i&&!(p.deck&&points[i-1].deck))cost+=slope*(S[i]-S[i-1])
    if(k===undefined)continue
    forks.set(k,max(forks.get(k),p.y))
    if(last!==undefined)links.push([last,k,cost])
    last=k;cost=0
   }
   continue
  }
  for(const p of points)if(abs(p.y-p.h)>.12&&!p.deck)corrected++
  total+=N
  const kept=[],index=new Map()
  for(let i=0;i<N;i++)if(points[i].keep){
   index.set(i,kept.length)
   const {x,z,y}=points[i]
   kept.push([round(x*10),round(z*10),cm(y)])
  }
  for(const b of decks){b[0]=index.get(b[0]);b[1]=index.get(b[1])}
  const safe=length>1000&&kind!=='forest'&&!points.some((p,i)=>i%5===0&&reserveAt(p.x,p.z))
  rows.push({kind,kept,decks,safe})
  // Store profiles once per tile touched, including the shoulder halo.
  let k=0
  for(let i=1;i<N;i++)if(points[i].keep){
   const p=points[k],q=points[i],profile=[road,index.get(k),i-k+1]
   for(let j=k;j<=i;j++)profile.push(cm(points[j].y))
   for(let u=Math.floor((min(p.x,q.x)-16)/2304);u<=Math.floor((max(p.x,q.x)+16)/2304);u++)
    for(let v=Math.floor((min(p.z,q.z)-16)/2304);v<=Math.floor((max(p.z,q.z)+16)/2304);v++){
     const name=u+'_'+v
     if(!tiles.has(name))tiles.set(name,[])
     tiles.get(name).push(...profile)
    }
   k=i
  }
 }
}
console.log({steep,corrected,total,spans,draws,tiles:tiles.size})
mkdirSync(folder,{recursive:true})
let bytes=0
for(const [name,values] of tiles){
 if(values.some(v=>v<0||v>65535))throw Error('Road profile outside range')
 const data=gzipSync(Buffer.from(Uint16Array.from(values).buffer))
 bytes+=data.length
 writeFileSync(folder+name+'.bin',data)
}
const header=Buffer.from(JSON.stringify(rows.map(({kind,kept,decks,safe})=>[kind,widths[kind],kept.length,decks,+safe])))
const data=Buffer.alloc(4+header.length+rows.reduce((n,r)=>n+8+r.kept.length*6,0))
data.writeUInt32LE(header.length)
header.copy(data,4)
let off=4+header.length
for(const {kept} of rows){
 let [x,z]=kept[0]
 data.writeInt32LE(x,off);data.writeInt32LE(z,off+4);off+=8
 for(const [u,v,h] of kept){
  data.writeInt16LE(u-x,off);data.writeInt16LE(v-z,off+2);data.writeUInt16LE(h,off+4)
  x=u;z=v;off+=6
 }
}
const network=gzipSync(data,{level:9})
writeFileSync(folder+'network.bin',network)
console.log('graph',network.length,'profiles',bytes)
const names=[...tiles.keys()].map(s=>s.split('_').map(Number))
writeFileSync(folder+'sheets.json',JSON.stringify([...tiles.keys()].map(s=>s+'.bin'))+'\n')
const hash=hashOf(network)
writeFileSync('shared/roadIndex.js','// Generated by tools/roads.mjs. Town walks and survey sheet directory.\nexport const walks='+JSON.stringify(walks)+'\nexport const roadSheets='+JSON.stringify(names)+'\nexport const roadVersion="'+hash+'"\n')
