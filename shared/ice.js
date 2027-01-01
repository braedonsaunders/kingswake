import {slip,outer} from './longSlip.js'
import {seasonAt,dayOfYear} from './season.js'
import {ways} from './galleyWays.js'
import {berthOf,isPier} from './works.js'

// One truth about the ice. The sheet is made of plates that lie where they lie
// in the world, and a plate either holds or it does not. Nothing here knows who
// is looking, from where, or how finely it is drawn: the walker, the sleigh, the
// hull and the picture all ask about the same plate.
// The front travels out from sheltered, shallow water. A track that the Line's
// galleys use stays broken all winter. No changes to the atlas or bathymetry.
const {floor,max,min,hypot,imul}=Math
const waters=new WeakMap()
export const waterfrontOf=chart=>view||previews.has(chart)?null:waters.get(chart)
const previews=new WeakSet(),lakes=new WeakMap(),years=new WeakMap(),seasons=new WeakMap(),nets=new WeakMap()
const cell=(x,z)=>floor(x/192)+2048*floor(z/192)
const project=(l,x,z)=>max(0,min(1,((x-l.x)*l.u+(z-l.z)*l.v)*l.inv))
// --- Plates ------------------------------------------------------------------
// The very same sums are done on the graphics card (src/ice.js), in whole
// numbers, so that both come out at the same plate to the last corner.
export const plateSize=6.2,ragged=2.6
export function hash(i,j){
 let h=imul(i,0x27d4eb2d)^imul(j,0x165667b1)
 h=imul(h^h>>>15,0x85ebca6b);h=imul(h^h>>>13,0xc2b2ae35)
 return (h^h>>>16)>>>0
}
// Where the middle of a plate lies, and how much sooner than its neighbours it
// broke away: 11 bits, 11 bits and 10.
export function plate(i,j,out={}){
 const h=hash(i,j)
 out.i=i;out.j=j
 out.u=.1+.8*(h&2047)/2047
 out.v=.1+.8*(h>>>11&2047)/2047
 out.x=(i+out.u)*plateSize
 out.z=(j+out.v)*plateSize
 out.loose=((h>>>22)/1023*2-1)*ragged
 return out
}
const trial={}
export function plateAt(x,z,out={}){
 const a=floor(x/plateSize),b=floor(z/plateSize)
 let best=1e9,bi=a,bj=b
 for(let j=b-1;j<=b+1;j++)for(let i=a-1;i<=a+1;i++){
  plate(i,j,trial)
  const d=(trial.x-x)**2+(trial.z-z)**2
  if(d<best){best=d;bi=i;bj=j}
 }
 return plate(bi,bj,out)
}
// Smooth noise from -1 to 1 on a lattice so many metres wide.
const knot=(i,j)=>hash(i+7919,j-104729)/2147483647.5-1
function swell(x,z,size){
 x/=size;z/=size
 const i=floor(x),j=floor(z);let u=x-i,v=z-j
 u*=u*(3-2*u);v*=v*(3-2*v)
 return (knot(i,j)*(1-u)+knot(i+1,j)*u)*(1-v)+(knot(i,j+1)*(1-u)+knot(i+1,j+1)*u)*v
}
// No ship keeps to the same line twice. The track is wide where they have met
// and turned out for each other, and narrow where it is only just kept open.
const wander=(x,z)=>6*swell(x,z,137)+3.4*swell(x+611,z-277,49)
// --- The tracks --------------------------------------------------------------
function segment(a,b,r){
 const u=b.x-a.x,v=b.z-a.z
 return {x:a.x,z:a.z,u,v,r,inv:1/(u*u+v*v||1)}
}
function index(lines){
 const bins=new Map()
 for(const l of lines){
  const n=max(1,Math.ceil(hypot(l.u,l.v)/96))
  let last
  for(let i=0;i<=n;i++){
   const k=cell(l.x+l.u*i/n,l.z+l.v*i/n)
   if(k===last)continue
   last=k
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    const key=k+a+2048*b
    let bin=bins.get(key)
    if(!bin)bins.set(key,bin=[])
    if(!bin.includes(l))bin.push(l)
   }
  }
 }
 return bins
}
const track=22
let trunk
// The fishers keep short branches open from the winter packet route.
// The first follows the shallow canoe passage through the unaltered Cut.
const landingTracks=[
 [[-36032,4784],[-35966,4748],[-35876,4838],[-35846,4852],[-35756,4834],[-35696,4838],[-35666,4856],[-35546,4840],[-35516,4870],[-35486,4890],[-35456,4906],[-35400,4918],[-35336,4912],[-35276,4902],[-35246,4880],[-35157,4966],[-35144,4947],[-35084,4887],[-34568,4643]],
 [[-35157,4966],[-35150,4927],[-35144,4887]],
 [[-34568,4643],[-34592,4478],[-34517,4478]],
 [[-34486,4365],[-34447,4300],[-34443,4268]],
 [[-33608,2723],[-33542,2693],[-33560,2766],[-33500,2766],[-33320,2646]],
 [[-34160,-2994],[-33920,-2994],[-33860,-2934],[-33500,-2994],[-33484,-3024]]
]
function mainCuts(){
 if(trunk)return trunk
 trunk=[]
 for(const way of Object.values(ways))for(const [,p] of way){
  let a
  for(let i=0;i<p.length;i+=3){
   const b={x:p[i]/10,z:p[i+1]/10}
   if(a)trunk.push(segment(a,b,track))
   a=b
  }
  // At either end she lies at the wharf, and her bow is ahead of her place.
  const end=(i,j)=>{const x=p[i]/10,z=p[i+1]/10,u=x-p[j]/10,v=z-p[j+1]/10,k=27/(hypot(u,v)||1);trunk.push(segment({x,z},{x:x+u*k,z:z+v*k},track))}
  if(p.length>5){end(0,3);end(p.length-3,p.length-6)}
 }
 for(const road of landingTracks)for(let i=1;i<road.length;i++){
  const [x,z]=road[i-1],[X,Z]=road[i]
  trunk.push(segment({x,z},{x:X,z:Z},32))
 }
 return trunk
}
function closest(p){
 const near=[]
 for(const l of mainCuts()){
  const f=project(l,p.x,p.z),x=l.x+f*l.u,z=l.z+f*l.v
  near.push({x,z,d:hypot(x-p.x,z-p.z)})
 }
 return near.sort((a,b)=>a.d-b.d)
}
function joinPier(lines,chart,p,plot){
 const near=closest(p)
 let from=p
 // An unfinished approach in shallow water must not cause a route
 // search to every single segment of the shipping network.
 const tried=[]
 for(const q of near){
  if(q.d<55||tried.length===4||chart.height(p.x,p.z)>-.58)break
  if(tried.some(a=>hypot(a.x-q.x,a.z-q.z)<80))continue
  tried.push(q)
  // Go round a point or island, using the same planner that steers a ship.
  const path=plot?.(chart,p,q,{draft:.58})
  if(!path?.length)continue
  for(const to of path){lines.push(segment(from,to,24));from=to}
  return
 }
 lines.push(segment(from,near[0],24))
}
// The tracks as they are cut, and what the harbours and piers add to them.
function network(chart,w,plot){
 const piers=w.province.builds.filter(b=>b.done&&isPier(b.kind))
 const id=piers.map(b=>[b.id,b.x,b.z,b.r,b.jetty].join(',')).join('|')
 const leadOpen=!!w.province.jobs?.changes?.['sunday.weight']
 const old=nets.get(chart);if(old?.id===id&&old.leadOpen===leadOpen)return old
 const lines=mainCuts().slice(),served=[]
 // The forge keeps a return open along both sides of the west wall.
 if(leadOpen){
  const end=slip.z+148
  for(const x of [slip.x+slip.axis,slip.x+outer]){
   lines.push(segment({x,z:slip.z+(x===slip.x+outer?42:100)},{x,z:end},18))
  }
  lines.push(segment({x:slip.x+outer,z:end},{x:slip.x+slip.axis,z:end},37))
 }
 // Room off every town to swing the largest hull, and a way out from there.
 for(const o of chart.ports)lines.push(segment(o,o,46),segment(o,closest(o)[0],27))
 for(const b of piers){
  const p=berthOf(b)
  lines.push(segment(b,p,40))
  if(!served.some(o=>hypot(o.x-p.x,o.z-p.z)<42)){joinPier(lines,chart,p,plot);served.push(p)}
 }
 const net={id,leadOpen,lines,bins:index(lines),own:index(lines.slice(trunk.length)),tiles:new Map(),version:(old?.version||0)+1}
 // A new pier changes the few tiles about it, and nobody else has to wait.
 if(old)for(const [k,t] of old.tiles)if(t.cuts===cutsOf(net,t.a,t.b))net.tiles.set(k,t)
 nets.set(chart,net);return net
}
// Where the galleys go, for whoever would like to lie out of their way.
let main
export const cutsFor=chart=>nets.get(chart)?.bins||(main??=index(mainCuts()))
// --- The lattice -------------------------------------------------------------
// Whatever decides about the ice is written down once for every third plate, in
// whole numbers, and read between those points in the same way by everybody. A
// tile is four bytes for each of 64 by 64 points: metres to the nearest track,
// how soon it freezes, how shallow it is, and whether there is a lake near.
export const every=3
const mesh=plateSize*every
export const tileSize=64
const tileSpan=mesh*tileSize
function cutsOf(net,a,b){
 const seen=new Set()
 for(let x=floor(a*tileSpan/192)-1;x<=(a+1)*tileSpan/192+1;x++)for(let z=floor(b*tileSpan/192)-1;z<=(b+1)*tileSpan/192+1;z++)for(const l of net.own.get(x+2048*z)||[])seen.add([l.x,l.z,l.u,l.v,l.r].join())
 return [...seen].sort().join('|')
}
// A second lead can snake away from the galley and rejoin her farther on.
// Keep the water she needs even where the two tracks fork.
function lead(net,x,z,gap){
 const dx=54*swell(x,z,231)+16*swell(x,z,63),dz=54*swell(z+721,x,204)+16*swell(z,x,81)
 return min(gap+wander(x,z),trackGap(net,x+dx,z+dz)+7+10*swell(x,z,112))
}
const byte=v=>max(0,min(255,Math.round(v)))
export function iceTile(chart,net,a,b){
 const key=a+4096*b
 let t=net.tiles.get(key);if(t)return t
 const n=tileSize,data=new Uint8Array(n*n*4)
 for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k+=4){
  const x=(a*n+i)*mesh,z=(b*n+j)*mesh,rise=chart.fast(x,z),depth=max(0,-rise),gap=trackGap(net,x,z)
  // Where opposing banks pinch below a hundred metres, faster water
  // leaves a dark seam. Use the survey, even off the galley routes.
  const neck=depth>1.2&&depth<9&&(
   chart.fast(x-52,z)>.1&&chart.fast(x+52,z)>.1||
   chart.fast(x,z-52)>.1&&chart.fast(x,z+52)>.1)
  const room=gap>=100?100:lead(net,x,z,gap)
  data[k]=byte(4*((neck?min(room,3+2.4*swell(x,z,76)):room)+32))
  data[k+1]=byte(500*(.06+.39*min(1,depth/12)+.032*Math.sin(.013*x+.023*z)+.023*Math.sin(.054*x-.071*z)))
  data[k+2]=byte(255*(1-depth/1.7))
  data[k+3]=rise<3?255:0
 }
 t={a,b,data,cuts:cutsOf(net,a,b)}
 if(net.tiles.size>1500)net.tiles.clear()
 net.tiles.set(key,t);return t
}
const four=[0,0,0,0]
function nodes(chart,net,i,j,u,v,out){
 // One tile nearly always has all four.
 const n=tileSize
 let q=0
 for(let c=0;c<4;c++){
  const x=i+(c&1),z=j+(c>>1),a=floor(x/n),b=floor(z/n)
  if(!q||q.a!==a||q.b!==b)q=net.tiles.get(a+4096*b)||iceTile(chart,net,a,b)
  four[c]=4*((z-b*n)*n+x-a*n)
  const w=(c&1?u:1-u)*(c>>1?v:1-v),d=q.data,k=four[c]
  out.gap+=w*d[k];out.base+=w*d[k+1];out.shallow+=w*d[k+2]
 }
 out.gap=out.gap/4-32;out.base=out.base/500+.15;out.shallow/=255
 return out
}
// --- The season --------------------------------------------------------------
// The ice there is at the date of w, whichever date that is. Two people who are
// shown different months on one lake get one of these each.
export function iceFor(chart,w,plot){
 if(!w?.province?.builds||!chart)return
 const d=dayOfYear(w)
 let all=seasons.get(chart);if(!all)seasons.set(chart,all=new Map())
 if(d>=48&&d<129&&!w.province.fields?.some(f=>(f.plate||f.spell==='breakwater')&&f.until>w.time)){all.delete(w.yearStart);return}
 const second=floor(w.time)
 let ice=all.get(w.yearStart)
 if(ice){ice.waterfront=w.province;ice.time=w.time}
 if(ice&&ice.second===second)return ice
 if(!ice){if(all.size>13)all.clear();all.set(w.yearStart,ice={})}
 const net=network(chart,w,plot)
 return Object.assign(ice,{time:w.time,waterfront:w.province,second,key:w.yearStart,level:seasonAt(w).ice,thaw:d>28&&d<48?min(1,(d-28)/12):0,id:net.id,net,bins:net.bins,lines:net.lines})
}
// The lake's own date, for everybody who has not asked to be shown another.
export function iceClock(chart,w,plot){
 if(!w?.province?.builds||!chart)return
 const ice=iceFor(chart,w,plot)
 if(w.lakeYear!==undefined)previews.add(chart);else previews.delete(chart)
 waters.set(chart,w.province)
 years.set(chart,w.yearStart)
 if(ice)lakes.set(chart,ice);else lakes.delete(chart)
 return ice
}
// Whoever previews a month stands in that month. While something is done on
// their behalf every question about the ice is answered for the date they see.
let view
export function under(seen,fn){
 const was=view;view=seen
 try{return fn()}finally{view=was}
}
export const iceState=chart=>view?view.ice:lakes.get(chart)
export const previewing=chart=>!!view||previews.has(chart)
export const yearOf=chart=>view?view.year:years.get(chart)
// --- What holds --------------------------------------------------------------
// Metres to the side of the nearest track. Negative is inside of it.
export function trackGap(ice,x,z){
 const list=ice?.bins.get(cell(x,z))
 if(!list)return 100
 let gap=100
 for(const l of list){
  const f=project(l,x,z),dx=x-l.x-l.u*f,dz=z-l.z-l.v*f
  if(dx*dx+dz*dz<(gap+l.r)**2)gap=Math.sqrt(dx*dx+dz*dz)-l.r
 }
 return gap
}
export function channelGap(ice,x,z){
 const gap=trackGap(ice,x,z)
 return gap>=100?gap:lead(ice,x,z,gap)
}
// What the lattice says about a place, whether or not a plate begins there.
const soundings=(chart,ice,x,z)=>{
 x/=mesh;z/=mesh
 const i=floor(x),j=floor(z)
 return nodes(chart,ice.net,i,j,x-i,z-j,{gap:0,base:0,shallow:0})
}
// How cold a winter it takes to close the water so far from a track. Runoff
// opens a narrow lead at the waterline while sheltered bays farther out still
// bear, and the deep centre breaks up first.
const closes=gap=>gap<=0?1.28:1.09-.04*gap
const found={gap:0,base:0,shallow:0}
export function plateFreeze(chart,ice,q){
 const i=floor(q.i/every),j=floor(q.j/every)
 found.gap=found.base=found.shallow=0
 nodes(chart,ice.net,i,j,(q.i-i*every+q.u)/every,(q.j-j*every+q.v)/every,found)
 const gap=found.gap-q.loose
 return gap<=0?1.28:max(found.base+ice.thaw*.56*found.shallow,closes(gap))
}
// Swell does not run far under a frozen lake: 1 is open water, 0 flat calm. A
// track is too narrow for waves of its own.
export function swellAt(chart,x,z){
 const ice=iceState(chart);if(!ice||ice.level<.055)return 1
 if(ice.waterfront?.floes?.some(f=>(x-f.x)**2+(z-f.z)**2<36**2))return .06
 const q=soundings(chart,ice,x,z),m=ice.level-q.base-ice.thaw*.56*q.shallow
 return 1-.94*max(0,min(1,(m+.16)/.14))
}
const spot={}
export const freezeAt=(chart,ice,x,z)=>plateFreeze(chart,ice,plateAt(x,z,spot))
// Needles bind from the centre out. When the edge breaks away the
// footing retreats with it. Both shores use this same clock.
export function frostRadius(f,t){
 if(!f.plate||t<f.land||t>=f.until)return 0
 return f.plate*min(1,.08+.46*(t-f.land),(f.until-t)*1.6)
}
export function iceMargin(chart,x,z){
 const ice=iceState(chart)
 if(!ice||!chart.water(x,z))return -2
 if(ice.waterfront?.fields?.some(f=>f.plate&&f.until>ice.time&&(x-f.x)**2+(z-f.z)**2<frostRadius(f,ice.time)**2))return .3
 if(!ice.level)return -2
 if(ice.waterfront?.breathing?.some(h=>(h.x-x)**2+(h.z-z)**2<.84**2))return -1
 const c=ice.waterfront?.fracture
 if(c&&ice.time>=c.at&&ice.time<c.until&&(x-c.x)**2+(z-c.z)**2<c.r*c.r)return -1
 if(ice.waterfront?.floes?.some(f=>{
  const u=x-f.x,v=z-f.z
  return Math.abs(u)<38&&Math.abs(v)<38&&hypot(u,v)<32+2*Math.sin(u*.57+v*.3)+1.7*Math.sin(v*.91)+.6*Math.sin(u*2)
 }))return .31
 return ice.level-freezeAt(chart,ice,x,z)
}
export const bearingIce=(chart,x,z)=>iceMargin(chart,x,z)>=0
export const iceHeight=.075
