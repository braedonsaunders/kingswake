import {bridgePlan,bridgePoint,opening,obstacles,relative,leafAngle} from './bridgePlan.js'
import {roadLines,posts,profile} from './roadLines.js'
export {roadLines,posts}
const {hypot,min,max,abs,floor,sin,cos,atan2}=Math
export const isRoad=r=>r.length>4
const index=new Map(),cell=n=>floor(n/128),key=(x,z)=>x+z*2048
// Buckets hold packed (road, span) references. Only the neighbourhood
// under the player and the horizon of the road texture need full spans.
const nearby=new Map(),lifts=new WeakMap()
function segment(ref){
 const road=ref>>>16,i=ref&65535,r=roadLines[road],l=r[3],y=r[4]
 const u=l[2*i],v=l[2*i+1],dx=l[2*i+2]-u,dz=l[2*i+3]-v
 const bridge=r[5]?.find(b=>i>=b[0]&&i<b[1])
 return {u,v,dx,dz,rr:dx*dx+dz*dz,r:r[2]/2,road,i,at:r.S[i],long:r.S[i+1]-r.S[i],
  y0:y?.[i],y1:y?.[i+1],bridge:bridge||null,crossing:bridge&&lifts.get(bridge),on:!!y}
}
function bucket(x,z){
 const k=key(cell(x),cell(z)),refs=index.get(k)
 if(!refs)return
 let list=nearby.get(k)
 if(!list){
  list=refs.map(segment)
  if(nearby.size>=768)nearby.delete(nearby.keys().next().value)
  nearby.set(k,list)
 }
 return list
}
const put=(map,k,s)=>{const l=map.get(k);l?l.push(s):map.set(k,[s])}
export const bridges=[]
for(const [n,r] of roadLines.entries()){
 const [,,width,line,y,spans]=r,N=line.length/2,S=new Float64Array(N)
 for(let i=1;i<N;i++)S[i]=S[i-1]+hypot(line[2*i]-line[2*i-2],line[2*i+1]-line[2*i-1])
 r.S=S;r.length_=S[N-1]
 for(let i=1;i<N;i++){
  const u=line[2*i-2],v=line[2*i-1],dx=line[2*i]-u,dz=line[2*i+1]-v,rr=dx*dx+dz*dz
  if(!rr)continue
  const ref=n*65536+i-1
  for(let c=cell(min(u,u+dx)-16);c<=cell(max(u,u+dx)+16);c++)for(let d=cell(min(v,v+dz)-16);d<=cell(max(v,v+dz)+16);d++)put(index,key(c,d),ref)
 }
 for(const [s,e,level,draw] of spans||[]){const p=[];for(let i=s;i<=e;i++)p.push([line[2*i],y[i],line[2*i+1]]);const o={id:'bridge'+n+'.'+s,road:n,w:width+.5,p,level,draw,x:(p[0][0]+p.at(-1)[0])/2,z:(p[0][2]+p.at(-1)[2])/2,long:S[e]-S[s],at:S[s]};bridges.push(Object.assign(o,bridgePlan(o)))}
}
export const crossings=bridges.filter(o=>o.mid!==undefined)
// At a fork in wet ground the adjoining decks share a turning area.
// Keep rails on the outside of the fork only.
for(const o of bridges)if(o.long<12){
 const l=roadLines[o.road][3]
 const meets=([x,,z])=>bucket(x,z)?.some(s=>s.road!==o.road&&s.on&&
  (s.u===x&&s.v===z||s.u+s.dx===x&&s.v+s.dz===z))
 if(o.p.some(meets)){
  o.fork=true
  for(const b of roadLines[o.road][5])if(l[2*b[0]]===o.p[0][0]&&l[2*b[0]+1]===o.p[0][2])b.fork=true
 }
}
nearby.clear()
const marine=new Map()
for(const o of bridges){
 if(o.mid!==undefined){
  o.channel=bridgePoint(o,o.mid)
  o.left=o.piers.findLast(d=>d<o.mid)
  o.right=o.piers.find(d=>d>o.mid)
  o.booth=bridgePoint(o,o.left-7.35,o.w/2+1.83)
  o.radius=(o.right-o.left)/2
  o.clearance=o.channel.y-o.level-o.depth
  o.gates=[o.left-5,o.right+5].map((d,i)=>({...bridgePoint(o,d),dir:i?-1:1}))
  const r=roadLines[o.road]
  lifts.set(r[5].find(b=>r.S[b[0]]===o.at),o)
 }
 o.boxes=obstacles(o)
 if(o.channel)for(const b of o.boxes)b.liftId=o.id
 const R=o.long/2+12
 for(let i=cell(o.x-R);i<=cell(o.x+R);i++)for(let j=cell(o.z-R);j<=cell(o.z+R);j++)put(marine,key(i,j),o)
}
// Chart legs can be kilometres long. A sounding under a fixed approach
// says nothing about the mast. Lead the pilot through the two piers,
// with enough straight water on either side to finish the turn.
export function fairways(start,path,beam,clear){
 const route=[],lead=35
 let from=start
 for(let i=0;i<path.length;i++){
  let to=path[i]
  const cuts=[]
  for(const o of crossings){
   const a=relative(o,from),b=relative(o,to)
   if(a.across*b.across>0||a.across===b.across)continue
   const t=a.across/(a.across-b.across),u=a.along+t*(b.along-a.along)
   if(u< -o.mid-beam||u>o.long-o.mid+beam)continue
   const slope=abs((a.along-b.along)/(a.across-b.across))
   // The centre line can clear a pier while the stern still swings
   // into it on the next turn. Allow room for the hull at grid bends.
   const turn=q=>abs(q.across)<lead&&abs(q.along)+beam*.5>=o.radius-3
   const tight=i>0&&turn(a)||i+1<path.length&&turn(b)
   if(!tight&&abs(u)+beam*.5+6*slope<o.radius-3)continue
   cuts.push({t,o,a,b})
  }
  for(const {o,a,b} of cuts.sort((p,q)=>p.t-q.t)){
   const {x,z,a:yaw}=o.channel
   const mark=d=>({x:x+cos(yaw)*d,z:z-sin(yaw)*d})
   let approach=mark(max(-45,min(45,a.across*.66)))
   // A grid mark can lie alongside a pier on either bank. Finish
   // turning before the bow enters and wait for the stern to clear.
   let exit=mark(max(-45,min(45,b.across*.66)))
   if(cuts.length===1&&abs(a.across)<lead&&route.length){
    const prev=route.at(-2)||start,into=relative(o,prev).across
    const before=mark(max(-45,min(45,into*.66)))
    if(into*a.across>0&&abs(into)>lead&&clear(prev,before)&&clear(before,exit)){
     approach=before;route.pop()
    }
   }
   if(cuts.length===1&&abs(b.across)<lead&&i+1<path.length){
    const next=path[i+1],out=relative(o,next).across
    const beyond=mark(max(-45,min(45,out*.66)))
    if(out*b.across>0&&abs(out)>lead&&clear(approach,beyond)&&clear(beyond,next)){
     exit=beyond;to=next;i++
    }
   }
   if(!clear(route.at(-1)||start,approach)||!clear(approach,exit)||!clear(exit,to))return []
   route.push(approach,exit)
  }
  route.push(to)
  from=to
 }
 return route
}
export function bridgeBarriers(x,z,reach,w,visit,planning=false){
 const seen=new Set()
 for(let i=cell(x-reach);i<=cell(x+reach);i++)for(let j=cell(z-reach);j<=cell(z+reach);j++){
  const list=marine.get(key(i,j))
  if(!list)continue
  for(const o of list)if(!seen.has(o)){
   seen.add(o)
   const lift=o.channel?(planning===true||planning&&planning.some(c=>c.id===o.id)?1:opening(w,o).lift):0
   for(const b of o.boxes){
    if(!b.leaf||!lift)visit(b)
    else{
     // Project the raised leaf horizontally and raise the underside
     // of each slice about its actual trunnion.
     const angle=lift*leafAngle,t=cos(angle),rise=sin(angle)
     const q=bridgePoint(o,b.side<0?o.left:o.right),s=sin(q.a),c=cos(q.a)
     const d=(b.x-q.x)*s+(b.z-q.z)*c
     const slide=d*(t-1)-b.side*o.depth*.5*rise
     const h=(abs(d)-b.d)*rise+o.depth*(1-t)
     visit({...b,x:b.x+s*slide,z:b.z+c*slide,d:b.d*t+o.depth*.5*rise,clearance:b.clearance+h,top:b.top+h})
    }
   }
  }
 }
}
// A report may cover the whole gate in one step. The lane out stays
// open to people on the fixed approach throughout the lift.
export function crossesGate(p,q,w){
 for(const o of crossings){
  const state=opening(w,o)
  if(!state.blocked)continue
  for(const g of o.gates){
   const c=cos(g.a),s=sin(g.a),along=v=>((v.x-g.x)*s+(v.z-g.z)*c)*g.dir
   const a=along(p),b=along(q)
   if(a===b)continue
   const joint=a>0||b<a
   if(joint&&(!state.exit||(a-5)*(b-5)>0)||!joint&&b<0)continue
   const k=(a-(joint?5:0))/(a-b),x=p.x+(q.x-p.x)*k,z=p.z+(q.z-p.z)*k
   const y=p.y+(q.y-p.y)*k
   if(abs((x-g.x)*c-(z-g.z)*s)<o.w/2+.2&&y>g.y-1&&y<g.y+2)return true
  }
 }
 return false
}
export function track(x,z,pad=0){
 // Give the booth and the arc of the balance arms the same clearing
 // as the road, even where they stand out beyond the parapet.
 if(pad)for(const o of marine.get(key(cell(x),cell(z)))||[]){
  if(!o.channel)continue
  if(hypot(x-o.booth.x,z-o.booth.z)<2+pad)return true
  const {along,across}=relative(o,{x,z})
  if(abs(abs(along)-o.radius-1.5)<2.4+pad&&abs(across)<o.w/2+2+pad)return true
 }
 const list=pad<=12?bucket(x,z):spans(x,z,pad+4)
 if(list)for(const {u,v,dx,dz,rr,r} of list){
  const a=x-u,b=z-v,t=min(1,max(0,(a*dx+b*dz)/rr))
  if((a-t*dx)**2+(b-t*dz)**2<=(r+pad)**2)return true
 }
 return false
}
export function spans(x,z,r){
 const found=new Set()
 for(let i=cell(x-r);i<=cell(x+r);i++)for(let j=cell(z-r);j<=cell(z+r);j++){
  const list=index.get(key(i,j))
  if(list)for(const s of list)found.add(s)
 }
 return Array.from(found,segment)
}
// The nearest road within a stone's throw: how far off its middle, which way it
// runs and how far along it one is.
export function roadAt(x,z,reach=9){
 let best=null,edge=reach
 for(const s of (reach<=12?bucket(x,z):spans(x,z,reach+4))||[]){
  const a=x-s.u,b=z-s.v,t=min(1,max(0,(a*s.dx+b*s.dz)/s.rr)),d=hypot(a-t*s.dx,b-t*s.dz)
  if(d-s.r<edge){edge=d-s.r;best={road:s.road,gap:d,edge:d-s.r,x:s.u+t*s.dx,z:s.v+t*s.dz,class:roadLines[s.road].class,y:s.on?height(s,t,x,z):null,at:s.at+t*s.long,yaw:atan2(s.dx,-s.dz),width:s.r*2,bridge:s.bridge,wagon:s.on}}
 }
 return best
}
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
function height(s,t,x,z){
 return profile(s.road,s.i,t,x,z,s.y0+(s.y1-s.y0)*t)
}
// Leave the laser bed alone unless a bank, gully or bridge approach
// disagrees with the continuous running height. Never fill a waterway.
export function grade(x,z,h){
 const list=bucket(x,z)
 if(!list||x>-35700&&x< -35200&&z>4700&&z<5150)return h
 let total=0,w=0,edge=Infinity
 for(const s of list){
  if(!s.on)continue
  const a=x-s.u,b=z-s.v,u=(a*s.dx+b*s.dz)/s.rr,t=min(1,max(0,u))
  const dx=a-t*s.dx,dz=b-t*s.dz,d2=dx*dx+dz*dz
  if(d2>(s.r+6)**2)continue
  if(s.bridge){
   if(u>0&&u<1&&d2<(s.r+.25)**2)return h
   continue
  }
  const e=Math.sqrt(d2)-s.r,k=1/(.16+d2)**2
  total+=k*height(s,t,x,z);w+=k;edge=min(edge,e)
 }
 if(!w)return h
 const dy=total/w-h
 const adjust=abs(dy)<=.12?0:1-.12/abs(dy)*(1-smooth((abs(dy)-.12)/1.4))
 return h+dy*adjust*(1-smooth((edge-.3)/min(5.7,2+abs(dy)*2)))
}
// What one stands on when a road goes over the water, and the rail beside it.
// End the deck at the abutments instead of projecting its elevation out onto a sloped approach.
export function roadFloor(x,z,y,step=.62,w){
 const list=bucket(x,z)
 let top=-Infinity
 if(list)for(const s of list)if(s.bridge){
  const a=x-s.u,b=z-s.v,u=(a*s.dx+b*s.dz)/s.long
  if(u<-.2||u>s.long+.2||(a*s.dz-b*s.dx)**2>(s.r+.25)**2*s.rr)continue
  const t=min(1,max(0,u/s.long)),h=s.y0+(s.y1-s.y0)*t,o=s.crossing
  if(o&&abs(s.at+t*s.long-o.at-o.mid)<o.radius&&opening(w,o).lift)continue
  if(h<=y+step&&h>top)top=h
 }
 return top
}
// The same waterline obstacles stop a swimmer or a rowing skiff. The
// skiff also needs room for a seated rower beneath the spring of an arch.
export function bridgeBlocked(x,z,y,pad=.12,air=0,w){
 const near=marine.get(key(cell(x),cell(z)))
 if(near)for(const o of near)for(const b of o.boxes){
  if(b.clearance!==undefined){
   if(!air)break
   if(b.clearance>=air||b.leaf&&opening(w,o).green)continue
  }
  if(y>b.top||abs(x-b.x)>b.w+b.d+pad||abs(z-b.z)>b.w+b.d+pad)continue
  const dx=x-b.x,dz=z-b.z
  if(abs(dx*cos(b.a)+dz*sin(b.a))<b.w+pad&&abs(dz*cos(b.a)-dx*sin(b.a))<b.d+pad)return true
 }
 return false
}
// As the bell sounds the keeper clears a widening strip from the centre
// outwards. Use the same clock on a rider's machine and the server, so
// standing still, even with no input packets, ends on the fixed road.
const room={horse:1.44,buggy:4,carriage:4.86,wagon:2.15}
export function clearSpan(o,q,state,station){
 if(q.swim||q.aboard||q.air||q.deck||q.row||q.y<o.channel.y-.85||q.y>o.channel.y+3)return
 const at=roadAt(q.x,q.z)
 if(at?.road!==o.road||at.gap>o.w/2+.28)return
 const along=(station??at.at)-o.at-o.mid
 const pad=room[q.kind]||1.38
 if(abs(along)>=o.radius+pad-.02)return
 const target=(o.radius+pad)*state.clear
 if(target>abs(along)){
  const dir=along<-.001?-1:1
  const u=(q.x-at.x)*cos(at.yaw)+(q.z-at.z)*sin(at.yaw)
  const spot=bridgePoint(o,o.mid+dir*target,-min(o.w/2-.48,max(.48-o.w/2,u)))
  q.x=spot.x;q.z=spot.z;q.y=max(spot.y,roadFloor(q.x,q.z,spot.y))
  if(q.kind)q.v=q.turn=0
  return o.at+o.mid+dir*target
 }
 return station??at.at
}
export function rideBridge(q,w){
 if(!w||q.y<.8)return
 for(const o of marine.get(key(cell(q.x),cell(q.z)))||[]){
  if(!o.channel)continue
  const state=opening(w,o)
  if(state.blocked&&clearSpan(o,q,state))return true
 }
}
export function roadBlocked(x,z,y,pad=.12,w,from){
 for(const o of marine.get(key(cell(x),cell(z)))||[]){
  if(!o.channel||y<o.channel.y-.9)continue
  const state=opening(w,o)
  if(!state.blocked)continue
  for(const q of o.gates){
   const a=x-q.x,b=z-q.z,c=cos(q.a),s=sin(q.a),side=a*c-b*s,along=(a*s+b*c)*q.dir
   if(abs(side)>=o.w/2+pad)continue
   const advance=from?((x-from.x)*s+(z-from.z)*c)*q.dir:0
   if(abs(along)<.48+pad&&(!from||advance>0))return true
   // After the exit arm shuts, keep a passenger back from the hinge.
   if(state.exit&&abs(along-5)<.29+pad&&(!from||abs(along-5-advance)>=abs(along-5)&&advance!==0))return true
  }
 }
 if(bridgeBlocked(x,z,y,pad))return true
 for(const p of posts)if(abs(p[0]-x)<.5&&abs(p[1]-z)<.5&&hypot(p[0]-x,p[1]-z)<.16+pad)return true
 const list=bucket(x,z)
 if(list)for(const s of list)if(s.bridge&&!s.bridge.fork){
  const a=x-s.u,b=z-s.v,t=(a*s.dx+b*s.dz)/s.rr
  if(t<0||t>1)continue
  const h=s.y0+(s.y1-s.y0)*t
  if(y>h+.95||y<h-.9)continue
  if(abs(hypot(a-t*s.dx,b-t*s.dz)-s.r-.2)<pad+.05)return true
 }
 return false
}
// The nearest point of any wagon road within R metres of here.
export function toRoad(x,z,R=90){
 let best=null
 for(const s of spans(x,z,R))if(s.on&&!s.bridge){const a=x-s.u,b=z-s.v,t=min(1,max(0,(a*s.dx+b*s.dz)/s.rr)),d=hypot(a-t*s.dx,b-t*s.dz);if(d<R&&(!best||d<best.d)){const L=hypot(s.dx,s.dz)||1;best={d,x:s.u+t*s.dx,z:s.v+t*s.dz,tx:s.dx/L,tz:s.dz/L,r:s.r,road:s.road,at:s.at+t*s.long}}}
 return best
}

// Wagon distances are computed on demand, without an all-pairs table.

let graph,last
// Only survey vertices shared by two arcs are turns. In particular an
// overpass drawn across another line gives no way down onto that line.
function junctions(){
 const seen=new Set(),forks=new Map(),nodes=[]
 const id=(l,i)=>Math.round(l[2*i]*10)+Math.round(l[2*i+1]*10)*2000000
 for(const r of roadLines)if(isRoad(r))for(let i=0;i<r.S.length;i++){
  const k=id(r[3],i)
  if(seen.has(k)&&!forks.has(k)){forks.set(k,nodes.length);nodes.push([])}
  seen.add(k)
 }
 const stops=roadLines.map(r=>{
  const list=[]
  if(isRoad(r))for(let i=0;i<r.S.length;i++){
   const n=forks.get(id(r[3],i))
   if(n!==undefined)list.push({n,at:r.S[i]})
  }
  return list
 })
 // Some surveyed branches stop at the edge of the through road.
 // Allow a turn on the overlapping surface without moving either line.
 for(const [road,r] of roadLines.entries())if(isRoad(r))for(const i of [0,r.S.length-1]){
  if(forks.has(id(r[3],i)))continue
  const x=r[3][2*i],z=r[3][2*i+1],at=r.S[i]
  let best=2.001,tie
  for(const s of bucket(x,z)||[])if(s.on&&s.road!==road&&!s.bridge){
   const a=x-s.u,b=z-s.v,t=min(1,max(0,(a*s.dx+b*s.dz)/s.rr))
   const d=hypot(a-s.dx*t,b-s.dz*t)
   // Use the chart heights so a remote turn never depends on which
   // detailed sheets a player has visited.
   if(d<best&&abs(s.y0+t*(s.y1-s.y0)-r[4][i])<.6){
    best=d;tie={road:s.road,at:s.at+t*s.long}
   }
  }
  if(tie){
   const n=nodes.length
   nodes.push([]);stops[road].push({n,at});stops[tie.road].push({n,at:tie.at})
  }
 }
 for(const [road,list] of stops.entries()){
  list.sort((a,b)=>a.at-b.at)
  for(let i=1;i<list.length;i++){
   const u=list[i-1],{n,at}=list[i]
   nodes[u.n].push({n,road,from:u.at,to:at})
   nodes[n].push({n:u.n,road,from:at,to:u.at})
  }
 }
 return {stops,nodes}
}
function routes(a){
 const {nodes,stops}=graph??=junctions()
 if(last?.road===a.road&&last.at===a.at)return last
 const dist=new Float64Array(nodes.length).fill(Infinity),prev=[],queue=[]
 function offer(n,d,edge){
  if(d>=dist[n])return
  dist[n]=d;prev[n]=edge
  let i=queue.length
  while(i&&queue[(i-1)>>1].d>d){queue[i]=queue[(i-1)>>1];i=(i-1)>>1}
  queue[i]={n,d}
 }
 for(const {n,at} of stops[a.road])offer(n,abs(a.at-at),{road:a.road,from:a.at,to:at})
 while(queue.length){
  const {n,d}=queue[0],q=queue.pop()
  if(queue.length){
   let i=0
   while(2*i+1<queue.length){
    let j=2*i+1
    if(j+1<queue.length&&queue[j+1].d<queue[j].d)j++
    if(queue[j].d>=q.d)break
    queue[i]=queue[j];i=j
   }
   queue[i]=q
  }
  if(dist[n]===d)for(const e of nodes[n])if(d+abs(e.to-e.from)<dist[e.n])offer(e.n,d+abs(e.to-e.from),{...e,n})
 }
 return last={road:a.road,at:a.at,dist,prev}
}
export function wagonRoute(from,to,trace=false){
 const a=toRoad(from.x,from.z,200),b=toRoad(to.x,to.z,200)
 if(!a||!b)return null
 const {dist,prev}=routes(a)
 let best=a.road===b.road?abs(a.at-b.at):Infinity,via
 for(const v of graph.stops[b.road]){
  const d=dist[v.n]+abs(b.at-v.at)
  if(d<best){best=d;via=v}
 }
 if(!Number.isFinite(best))return null
 const distance=best+a.d+b.d
 if(!trace)return {distance}
 const legs=[{road:b.road,from:via?.at??a.at,to:b.at}]
 for(let n=via?.n;n!==undefined;n=prev[n].n)legs.push(prev[n])
 const points=[a]
 for(const e of legs.reverse()){
  const r=roadLines[e.road],l=r[3],dir=e.to>e.from?1:-1
  for(let i=dir>0?0:r.S.length-1;i>=0&&i<r.S.length;i+=dir){
   if((r.S[i]-e.from)*dir>0&&(r.S[i]-e.to)*dir<=0)points.push({x:l[2*i],z:l[2*i+1]})
  }
 }
 points.push(b)
 return {distance,points}
}
export const wagonDistance=(from,to)=>wagonRoute(from,to)?.distance??Infinity
