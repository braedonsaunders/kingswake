import {bridgePlan,bridgePoint,opening,obstacles,liftApproach,relative,leafAngle} from './bridgePlan.js'
// The roads of the lake: where they run, how high they lie and what carries
// them over the water. The ground itself is cut and filled to them, so that
// trees, tyres, feet and the picture all agree. Laid out by tools/roads.mjs.
import {ports} from './harbors.js'
import {forkOrigin,forkRoads,dockRoad} from './cities/forkRoads.js'
import {cityPreview,ferryRoad,river} from './cities/waterfront.js'
import {rows,posts as rawPosts} from './roadLines.js'
const {hypot,min,max,abs,floor,exp,sin,cos,atan2,round}=Math
const runs=(a,k)=>{const out=new Array(a.length);if(k===2){let x=0,z=0;for(let i=0;i<a.length;i+=2){out[i]=(x+=a[i])/10;out[i+1]=(z+=a[i+1])/10}}else{let y=0;for(let i=0;i<a.length;i++)out[i]=(y+=a[i])/100}return out}
// The optional last pair marks the stretch of an old road shared with a highway.
export const unpack=table=>table.map(([from,to,width,line,y,bridges,,wide])=>{
 const r=y?[from,to,width,runs(line,2),runs(y,1),bridges||[]]:[from,to,width,line]
 if(wide)r.wide=wide
 return r
})
export const roadLines=unpack(rows)
if(cityPreview)roadLines.push(...forkRoads,dockRoad)
// The number applies only to the shared stretch of an older road.
for(const [number,ids] of [[17,[40,41,42,52,53,54,55,56,57,59,60]],[11,[43,58,65,66]],[64,[61,62,63]],[535,[64]],[654,[44,67,68]],[534,[69,70,71]]]){
 for(const id of ids)if(roadLines[id])roadLines[id].number=number
}
export const isRoad=r=>r.length>4
const index=new Map(),fine=new Map(),cell=n=>floor(n/128),key=(x,z)=>x+z*2048,small=n=>floor(n/48)
// Metres of bank beyond the shoulder, at the most.
const REACH=9.4,SHOULDER=.9,put=(map,k,s)=>{const l=map.get(k);l?l.push(s):map.set(k,[s])}
export const bridges=[]
// Include the footbridge in the deck survey, outside the wagon network.
for(const [n,r] of (cityPreview?[...roadLines,ferryRoad]:roadLines).entries()){
 const [from,to,base,line,y,spans]=r,N=line.length/2,S=new Float64Array(N)
 for(let i=1;i<N;i++)S[i]=S[i-1]+hypot(line[2*i]-line[2*i-2],line[2*i+1]-line[2*i-1])
 r.S=S;r.length_=S[N-1]
 liftApproach(n,S,y,spans)
 const widthAt=i=>r.wide&&i>=r.wide[0]&&i<r.wide[1]?4.9:base
 const over=i=>spans?.find(b=>i>=b[0]&&i<b[1])
 // A road takes hold of the ground a little way outside the town gate.
 const ease=i=>!y?0:from&&!r.street&&rows[n][6]!=='join'?min(S[i]/30,1):1
 for(let i=1;i<N;i++){
  const u=line[2*i-2],v=line[2*i-1],dx=line[2*i]-u,dz=line[2*i+1]-v,rr=dx*dx+dz*dz
  if(!rr)continue
  const width=widthAt(i-1)
  const b=over(i-1),span={u,v,dx,dz,rr,r:width*.5,road:n,at:S[i-1],long:S[i]-S[i-1],y0:y?.[i-1],y1:y?.[i],f0:0,f1:0,bridge:b||null,on:!!y}
  for(let c=cell(min(u,u+dx)-9);c<=cell(max(u,u+dx)+9);c++)for(let d=cell(min(v,v+dz)-9);d<=cell(max(v,v+dz)+9);d++)put(index,key(c,d),span)
  if(!y)continue
  span.f0=ease(i-1);span.f1=ease(i)
  if(b&&S[b[1]]-S[b[0]]<28){
   span.bank0=S[i-1]-S[b[0]]
   span.bank1=S[b[1]]-S[i-1]
  }
  // The Sturgeon has high approaches on both sides of a wide channel.
  // Let the fill fan out at the abutments, clear of the river centre.
  span.reach=n===52&&!b&&spans.some(([s,e])=>(i===s||i===e+1)&&S[e]-S[s]>50)?18:REACH
  const R=width*.5+SHOULDER+span.reach
  for(let c=small(min(u,u+dx)-R);c<=small(max(u,u+dx)+R);c++)for(let d=small(min(v,v+dz)-R);d<=small(max(v,v+dz)+R);d++)put(fine,key(c,d),span)
 }
 for(const [s,e,level] of spans||[]){const p=[];for(let i=s;i<=e;i++)p.push([line[2*i],y[i],line[2*i+1]]);const o={id:'bridge'+(r===ferryRoad?72:n)+'.'+s,road:n,w:widthAt(s)+.5,p,level,x:(p[0][0]+p.at(-1)[0])/2,z:(p[0][2]+p.at(-1)[2])/2,long:S[e]-S[s],at:S[s]};bridges.push(Object.assign(o,bridgePlan(o)))}
}
export const drawbridge=bridges.find(o=>o.road===64&&o.long>100)
export const crossings=bridges.filter(o=>o.mid!==undefined)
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
  // The northern cut and both highway crossings have shoals between
  // the piers. Keep the dredged reach local to these three channels.
  if(o.approach&&o.radius===16){
   for(let i=small(o.channel.x-70);i<=small(o.channel.x+70);i++)for(let j=small(o.channel.z-70);j<=small(o.channel.z+70);j++){
    const k=key(i,j)
    if(!fine.has(k))fine.set(k,[])
    fine.get(k).cut=o
   }
  }
  for(const s of spans(o.x,o.z,o.long)){
   if(s.road===o.road&&s.at>=o.at&&s.at<o.at+o.long-.01){
    s.crossing=o
    // Stop the embankment at the stone abutment, clear of both fenders.
    if(o.approach){
     s.bank0=s.at-o.at
     s.bank1=o.long-s.bank0
    }
   }
  }
 }
 o.boxes=obstacles(o)
 const R=o.long/2+12
 for(let i=cell(o.x-R);i<=cell(o.x+R);i++)for(let j=cell(o.z-R);j<=cell(o.z+R);j++)put(marine,key(i,j),o)
}
// Chart legs can be kilometres long. A sounding under a fixed approach
// says nothing about the mast. Lead the pilot through the two piers,
// with enough straight water on either side to finish the turn.
export function fairways(start,path,beam,clear){
 const route=[]
 let from=start
 for(const to of path){
  const cuts=[]
  for(const o of crossings){
   const a=relative(o,from),b=relative(o,to)
   if(a.across*b.across>0||a.across===b.across)continue
   const t=a.across/(a.across-b.across),u=a.along+t*(b.along-a.along)
   if(u< -o.mid-beam||u>o.long-o.mid+beam)continue
   const slope=abs((a.along-b.along)/(a.across-b.across))
   if(abs(u)+beam*.5+6*slope<o.radius-3)continue
   cuts.push({t,o,a,b})
  }
  for(const {o,a,b} of cuts.sort((p,q)=>p.t-q.t)){
   const {x,z,a:yaw}=o.channel
   const mark=d=>({x:x+cos(yaw)*d,z:z-sin(yaw)*d})
   const approach=mark(max(-45,min(45,a.across*.66)))
   const exit=mark(max(-45,min(45,b.across*.66)))
   if(!clear(route.at(-1)||from,approach)||!clear(approach,exit)||!clear(exit,to))return []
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
   const lift=o.channel?planning?1:opening(w,o).lift:0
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
 const list=index.get(key(cell(x),cell(z)))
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
 return found
}
// The nearest road within a stone's throw: how far off its middle, which way it
// runs and how far along it one is.
export function roadAt(x,z,reach=9){
 let best=null,edge=reach
 for(const s of index.get(key(cell(x),cell(z)))||[]){
  const a=x-s.u,b=z-s.v,t=min(1,max(0,(a*s.dx+b*s.dz)/s.rr)),d=hypot(a-t*s.dx,b-t*s.dz)
  if(d-s.r<edge){edge=d-s.r;best={road:s.road,gap:d,edge:d-s.r,x:s.u+t*s.dx,z:s.v+t*s.dz,y:s.on?s.y0+(s.y1-s.y0)*t:null,at:s.at+t*s.long,yaw:atan2(s.dx,-s.dz),width:s.r*2,bridge:s.bridge,wagon:s.r>1.5&&s.on}}
 }
 return best
}
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
// The bed is level across, the banks run out into the land, and a wagon road
// has a ditch on either side where the land lets one be dug.
export function grade(x,z,h){
 const list=fine.get(key(small(x),small(z)))
 if(!list)return h
 if(list.cut){
  const {along,across}=relative(list.cut,{x,z})
  const edge=max((abs(along)-13)/3,(abs(across)-41)/21,0)
  if(edge<1)h=min(h,h+(-3.7-h)*(1-smooth(edge)))
 }
 let near=Infinity,limit=REACH,Y=0,W=0,F=0,wide=false,crowned=false,bank=1
 for(const s of list){
  if(s.bridge){
   // Round ends on the two banks can meet under a short deck and dam
   // the stream. Run the fill out in the first two metres on each side.
   if(s.bank0!==undefined){
    const a=x-s.u,b=z-s.v,t=(a*s.dx+b*s.dz)/s.long
    if(t>=0&&t<=s.long){
     const edge=abs(a*s.dz-b*s.dx)/s.long-s.r
     bank=min(bank,max(smooth(edge/10),1-smooth(min(s.bank0+t,s.bank1-t)/2)))
    }
   }
   continue
  }
  const a=x-s.u,b=z-s.v,t=min(1,max(0,(a*s.dx+b*s.dz)/s.rr)),e=hypot(a-t*s.dx,b-t*s.dz)-s.r
  if(e>s.reach+SHOULDER)continue
  const f=s.f0+(s.f1-s.f0)*t
  if(!f)continue
  // Weight each span by its active grading strength so an easing-in spur
  // cannot pull a fully graded junction back toward raw ground.
  const w=f/(.06+max(0,e))**3
  Y+=w*(s.y0+(s.y1-s.y0)*t);F+=w*f;W+=w
  if(e<near){
   near=e;wide=s.r>1.5;crowned=s.r>2.4;limit=s.reach
   // Spread across the road more than along it, leaving the channel open.
   if(limit>REACH)limit=min(limit,12+.4*abs(a*s.dz-b*s.dx)/s.long)
  }
 }
 if(!W)return h
 Y/=W;F/=W
 const off=near-SHOULDER,dy=Y-h
 // A shallow crown drains the numbered gravel roads to both sides.
 let y=Y+(near<0&&crowned?.035*smooth(-near/2.45):0)
 if(off>0){const reach=min(dy>0?limit:REACH,max(2.2,abs(dy)*2.4));y=Y+(h-Y)*smooth(off/reach);if(wide&&h>1.5&&Y>1.5)y-=.17*exp(-(((off-.75)/.55)**2))}
 return h+(y-h)*F*bank
}
// What one stands on when a road goes over the water, and the rail beside it.
// End the deck at the abutments instead of projecting its elevation out onto a sloped approach.
export function roadFloor(x,z,y,step=.62,w){
 const list=fine.get(key(small(x),small(z)))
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
const room={horse:1.44,buggy:4,carriage:4.86,car:2.15}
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
 const list=fine.get(key(small(x),small(z)))
 if(list)for(const s of list)if(s.bridge){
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

// Wagon distances are measured from door to verge, along the network and
// back to the other door. A fork may meet the middle of a long segment.
// Build the small table of junction distances only when first needed.
let network
function junctions(){
 const stops=roadLines.map(()=>[]),nodes=[]
 for(const r of roadLines)if(isRoad(r))for(const i of [0,r[3].length-2]){
  const x=r[3][i],z=r[3][i+1]
  if(nodes.some(q=>hypot(x-q.x,z-q.z)<1))continue
  const n=nodes.length
  nodes.push({x,z})
  const joins=new Map()
  for(const s of spans(x,z,1))if(s.on){
   const a=x-s.u,b=z-s.v,t=max(0,min(1,(a*s.dx+b*s.dz)/s.rr)),d=hypot(a-t*s.dx,b-t*s.dz)
   if(d<1&&d<(joins.get(s.road)?.d??Infinity))joins.set(s.road,{n,d,at:s.at+t*s.long})
  }
  for(const [road,q] of joins)stops[road].push(q)
 }
 const dist=nodes.map((_,i)=>nodes.map((_,j)=>i===j?0:Infinity))
 for(const line of stops)for(const a of line)for(const b of line)dist[a.n][b.n]=min(dist[a.n][b.n],abs(a.at-b.at))
 for(const k of dist.keys())for(const a of dist)for(const j of dist.keys())a[j]=min(a[j],a[k]+dist[k][j])
 return {stops,dist}
}
export function wagonDistance(from,to){
 const a=toRoad(from.x,from.z,200),b=toRoad(to.x,to.z,200)
 if(!a||!b)return Infinity
 const {stops,dist}=network??=junctions()
 let d=a.road===b.road?abs(a.at-b.at):Infinity
 for(const u of stops[a.road])for(const v of stops[b.road])d=min(d,abs(a.at-u.at)+dist[u.n][v.n]+abs(b.at-v.at))
 return d+a.d+b.d
}

// Every non-junction road terminal that is not a town gate, camp clearing or
// declared door gets a visible provincial barrier or trailhead post automatically.
const portName=Object.fromEntries(ports.map(p=>[p.id,p.name]))
const portAt=Object.fromEntries(ports.map(p=>[p.id,{x:p.landX,z:p.landZ}]))
const endNames={brigade:'Brigade Camp',ferrymen:'Ferry Keepers',music:'Midsummer Stage',fleche:'The Long Shoot',lavase:'Fort La Vase',duchesnay:'Duchesnay Falls'}
export const roadEnds=[]
for(const [n,r] of roadLines.entries()){
 const l=r[3]
 for(const [which,i,j] of [['start',0,2],['end',l.length-2,l.length-4]]){
  if(r.ends?.[which]||which==='start'&&r[1]==='gate'||which==='end'&&r[1]==='camp')continue
  const x=l[i],z=l[i+1]
  let joined=false
  for(const s of spans(x,z,12)){
   if(s.road===n)continue
   const a=x-s.u,b=z-s.v,t=min(1,max(0,(a*s.dx+b*s.dz)/s.rr))
   if(hypot(a-t*s.dx,b-t*s.dz)<12){joined=true;break}
  }
  if(joined)continue
  const kind=r.number?'barrier':'trailhead'
  const dx=kind==='barrier'?l[j]-x:x-l[j],dz=kind==='barrier'?l[j+1]-z:z-l[j+1]
  const id=which==='end'&&r[1]!=='gate'?r[1]:r[0]
  const name=(endNames[id]||portName[id]||id||'Trailhead').toUpperCase()
  const label=r.endLabel||(r.number?'PROVINCE LINE\nHIGHWAY '+r.number:r[1]==='gate'?name+'\nISLAND LANE':name+'\nTRAILHEAD')
  roadEnds.push({road:n,which,kind,x,z,yaw:atan2(dx,-dz),label})
 }
}
// City junction signposts measure distances live along the wagon road graph.
const km=(a,b)=>max(.1,round(wagonDistance(a,typeof b==='string'?portAt[b]:b)/100)/10)
const signpost=(x,z,arms)=>[x,z,arms.map(([yaw,...to])=>[yaw,...to.map(([name,at])=>[name,typeof at==='number'?at:km({x,z},at)])])]
const lavaseEnd={x:roadLines[50][3].at(-2),z:roadLines[50][3].at(-1)}
const dockDoor={x:dockRoad[3][0],z:dockRoad[3][1]}
const hwy535Junction={x:roadLines[63][3].at(-2),z:roadLines[63][3].at(-1)}
export const posts=[...rawPosts.map(p=>cityPreview&&p[0]===36714.3&&p[1]===-7112.4
 ?signpost(p[0],p[1],[[-.94,['Bellows Fork',forkOrigin],['Corvenne','crown']],[-.18,['Rookhaven','rook'],['Deux-Rives',river]],[2.34,['Fort La Vase',lavaseEnd],['Bellsound','bell']]]):p),
 [-22180.9,-547.5,[[.588,['Cairnmarket',4.2],['The Midsummer Stage',2.7]],[-1.344,['Veilwater',7.7],['Lamplighters’ Rest',18.2]]]],
 [-5892.3,1802.1,[[-1.855,['Elmwatch',9.9],['The Ferry Keepers',6.2]],[2.068,['Red Kilns',11.9]]]],
 ...(cityPreview?[
  signpost(36699.7,-7194.7,[[-2.12,['Bellows Fork',forkOrigin]],[-.25,['Corvenne','crown'],['Rookhaven','rook']],[2.94,['Bellsound','bell']]]),
  signpost(33170,-8768,[[-1.49,['Government Dock',dockDoor]],[2.57,['Corvenne','crown'],['Bellows Fork',forkOrigin]],[-.58,['Rookhaven','rook']]]),
  signpost(-30718,3754,[[-.13,['West Reach','west'],['Lamplighters’ Rest','lamp']],[3.01,['Highway 535',hwy535Junction]],[1.45,['Place de la Cloche',.1]]]),
  signpost(-30674,4076,[[-.13,['Deux-Rives',.3],['West Reach','west']],[3.02,['Highway 535',hwy535Junction]],[-1.51,['La Gare',.1]]])
 ]:[])]
