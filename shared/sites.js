import {gameScope} from './gameScope.js'
import {nightglass} from './siteNightglass.js'
import {mine,brigade} from './sitesDeep.js'
import {gullrock,duchesnay,wasi,sisters} from './sitesEast.js'
import {lavase,sturgeon,gold,fraser,wisps} from './sitesIsles.js'
import {manitou} from './sitesManitou.js'
import {mistHookCycle} from './mistHook.js'
import {gatePosition,lockedDoor} from './swing.js'
// Hand-built places outside the towns. One plan supplies the ground a player
// stands on, the walls that stop them and whatever can be used there. The
// server walks the same plan the renderer builds from.
import {settleSites} from './settle/index.js'
import {waySites} from './waySites.js'
import {balloons} from './siteBalloons.js'
import {fleche} from './siteArchery.js'
import {awake} from './echoes.js'
import {dug} from './fairways.js'
import {reserveAt} from './reserves.js'
import {toRoad,track} from './roads.js'
import {wireSiteMarks} from './siteRounds.js'
import {markReach} from './stopReach.js'
import {floatingPose,floatingHeightAt} from './floatingDeck.js'
import {dogPatch} from './residents.js'
import {movingSiteById,movingToWorld,movingWaveAt,movingSiteFloor,movingSiteOver,carryOnMovingSite} from './movingSites.js'
import {drawnAt} from './solid.js'

const {sin,cos,hypot,abs,min,max,floor,ceil,atan2,PI}=Math
const tau=2*PI
// These landmarks shape their own ledges, pools and pads. Their lookup
// bounds also include long watercourses and outlying notice boards. Treating
// the whole disc as a town erases surveyed creeks far beyond the falls.
const landmarks=[nightglass,mine,brigade,gullrock,duchesnay,wasi,sisters,lavase,sturgeon,gold,fraser,wisps,...manitou]
for(const s of landmarks)s.keepSurvey=true
for(const s of settleSites)if(s.id==='long-slip'||s.id==='still-pool')s.keepSurvey=true
// Existing site indices choose the storyteller at the inn and seed parts
// of the landscape. New shores go after the last of the old lake.
const added=s=>s.settle.id==='drifting-house'||s.settle.id==='corkwater'||s.settle.id==='watch-store'||s.settle.id==='long-slip'
export const sites=[...balloons,fleche,...waySites,...settleSites.filter(s=>!added(s)),...landmarks,...settleSites.filter(added)].map((s,index)=>{
 const c=cos(s.yaw||0),n=sin(s.yaw||0)
 // Whatever does not say where it stands is in the middle.
 for(const o of [...s.solids||[],...s.floors||[],...s.shape||[]]){o.x??=0;o.z??=0}
 return Object.assign(s,{index,c,n,r:s.r||30,floors:s.floors||[],solids:s.solids||[],marks:s.marks||[],clear:[...s.clear||[],...(s.dirt||[]).map(([x0,z0,x1,z1,r])=>({x0,z0,x1,z1,r,path:true}))],shape:s.shape||[]})
})
wireSiteMarks(sites)
for(const s of sites)if(s.beasts&&!s.settle?.floating)dogPatch(s.beasts,s.solids)
export const siteById=new Map(sites.map(s=>[s.id,s]))
export const toWorld=(s,x,z)=>({x:s.x+s.c*x+s.n*z,z:s.z-s.n*x+s.c*z})
export const toLocal=(s,x,z)=>{const dx=x-s.x,dz=z-s.z;return {x:s.c*dx-s.n*dz,z:s.n*dx+s.c*dz}}

// Where the other lake comes through there is only a stone. The trees stand back
// from what it shows, and nobody builds on it.
const echoed=awake.map(e=>({id:'echo.'+e.id,echo:e,x:e.x,z:e.z,y:0,c:cos(e.yaw),n:sin(e.yaw),r:max(e.off+9,min(e.half*1.05+3,38)+4),floors:[],marks:[],shape:[],
 solids:e.stand==='water'?[]:[{x:0,z:e.off,r:.52,y:e.sy-1,top:e.sy+1.5}],
 clear:e.stand==='water'?[]:[{x:0,z:0,r:min(e.half*1.05+3,38),lawn:true},{x:0,z:e.off,r:2.6},{x:0,z:e.off+3,r:5,lawn:true},{x:0,z:e.off*.72,w:max(9,e.half*.9),d:e.off*.62,lawn:true},{x:0,z:e.off*.4,w:max(12,e.half*1.5),d:e.off*.8,lawn:true}]}))
// 256 m squares. Almost every query on the lake ends at the first lookup.
// Every roadside stop gets a verge sightline cut in both directions and a hung
// entrance sign perpendicular to the road so riders can read it from the saddle.
export const roadStops=[]
for(const s of sites){
 if(s.settle?.wild)continue
 const road=s.way?toRoad(s.x,s.z,s.settle?.on==='road'?88:65):null
 if(!road)continue
 const tx=road.tx,tz=road.tz
 let nx=s.x-road.x,nz=s.z-road.z
 const dot=nx*tx+nz*tz;nx-=dot*tx;nz-=dot*tz
 const nl=hypot(nx,nz)||1;nx/=nl;nz/=nl
 const L=(wx,wz)=>toLocal(s,wx,wz)
 // Post on the site verge clear of the ditch; arm reaches out toward the shoulder.
 // It stands beside the lane that comes in here, never in the middle of it.
 const off=road.r+2.2,q0=L(road.x,road.z),lanes=[...(s.dirt||[]),[s.house?.x||0,s.house?.z||0,q0.x,q0.z,2.4]]
 const clear=(x,z)=>{const p=L(x,z);return lanes.every(([ax,az,bx,bz,w=2.4])=>{const u=bx-ax,v=bz-az,t=max(0,min(1,((p.x-ax)*u+(p.z-az)*v)/(u*u+v*v||1)));return hypot(p.x-ax-u*t,p.z-az-v*t)>w+.7})&&!track(x,z,.4)}
 let along=0;for(let k=0;k<=28;k++){const d=ceil(k/2)*.75*(k%2?1:-1);if(clear(road.x+nx*off+tx*d,road.z+nz*off+tz*d)){along=d;break}}
 const px=road.x+nx*off+tx*along,pz=road.z+nz*off+tz*along
 if(reserveAt(px,pz)||reserveAt(s.x,s.z)||!clear(px,pz))continue
 let a=atan2(tx,tz)
 // Keep local +X pointing from the post toward the road centerline.
 if(cos(a)*(-nx)-sin(a)*(-nz)<0)a+=PI
 s.roadStop={id:s.id,name:s.name,kind:s.kind||s.label||'',x:px,z:pz,a,rx:road.x,rz:road.z,tx,tz,nx,nz,d:road.d}
 roadStops.push(s.roadStop)
 // Approach sightline fans from 30 m down the road in both directions into the stop,
 // plus a verge apron along the shoulder so trunks never screen the sign or house.
 const aim=s.house?s.house:{x:0,z:0}
 const a0=L(road.x-tx*30+nx*1.5,road.z-tz*30+nz*1.5),a1=L(road.x+tx*30+nx*1.5,road.z+tz*30+nz*1.5)
 const v0=L(road.x-tx*28+nx*4.5,road.z-tz*28+nz*4.5),v1=L(road.x+tx*28+nx*4.5,road.z+tz*28+nz*4.5)
 const p0=L(px,pz),r0=L(road.x,road.z)
 const stop=s.settle?.size==='stop',cover=stop?{sight:true}:{lawn:true}
 s.clear.push(
  {x0:a0.x,z0:a0.z,x1:aim.x,z1:aim.z,r:stop?3.4:6.2,...cover,path:true},
  {x0:a1.x,z0:a1.z,x1:aim.x,z1:aim.z,r:stop?3.4:6.2,...cover,path:true},
  {x0:v0.x,z0:v0.z,x1:v1.x,z1:v1.z,r:stop?3.0:5.6,...cover,path:true},
  {x0:r0.x,z0:r0.z,x1:aim.x,z1:aim.z,r:stop?3.2:6.5,...cover,path:true},
  {x:p0.x,z:p0.z,r:stop?2.2:4.2,...cover}
 )
 if(s.settle&&!(s.dirt&&s.dirt.length))s.dirt=[[aim.x,aim.z,r0.x,r0.z,stop?.8:2.4]]
}
const cell=256,grid=new Map(),key=(i,j)=>i+j*4096
for(const s of [...sites,...echoed,...dug]){
 // Land may be shaped further out than anyone can walk on the building.
 // The way in from the road is trodden and not levelled, and a slip is dug into the lake:
 // neither is settled ground, which would fill the shore in before a boathouse.
 const span=o=>hypot(o.x,o.z)+(o.ring?o.ring+o.t/2+o.out:(o.r??hypot(o.w,o.d)/2)+(o.fall||0)),built=max(s.r,...s.shape.map(span)),r=max(built,...(s.dirt||[]).map(o=>max(hypot(o[0],o[1]),hypot(o[2],o[3]))+o[4]+4))
 const clearSpan=o=>o.x1!==undefined?max(hypot(o.x0,o.z0),hypot(o.x1,o.z1))+o.r:hypot(o.x||0,o.z||0)+(o.r??hypot(o.w||0,o.d||0)/2)
 // A landing can extend beyond the village. Include its last board in
 // floor tests without extending settlement, clearing or terrain shaping.
 s.floorReach=max(s.r,...s.floors.filter(f=>f._prop?.to).map(span))
 const edge=max(r,...s.clear.map(clearSpan))
 // A single 256 m square can hold the whole village. Most wildlife
 // samples in it miss every yard, building pad and room by a long way.
 if(s.settle)s.clearEdge=max(0,...s.clear.map(clearSpan))
 s.reach=edge;s.settled=s.way?max(s.r,...s.shape.filter(o=>o.mode!=='cut').map(span)):built
 for(let i=floor((s.x-edge)/cell);i<=floor((s.x+edge)/cell);i++)for(let j=floor((s.z-edge)/cell);j<=floor((s.z+edge)/cell);j++){
  if(!grid.has(key(i,j)))grid.set(key(i,j),[])
  grid.get(key(i,j)).push(s)
 }
}
// Whether somebody has been there. Places with people and sights are two lists
// in the same book.
export const visited=(p,s)=>!!(s.way?p?.ways:p?.sights)?.includes(s.id)
// Where somebody had built before there was a place there, there is no place.
const page={gone:new Set(),cells:new Map()}
export function retire(ids){
 const state=gameScope()||page
 for(const id of ids){
  const s=siteById.get(id);if(!s||state.gone.has(id))continue
  // The survey and all its geometry stay shared. Only cells that have
  // lost a site need a private list. Direct lookups see the same absence.
  if(!Object.hasOwn(s,'gone'))Object.defineProperty(s,'gone',{get:()=>(gameScope()||page).gone.has(id)})
  state.gone.add(id)
  for(const [k,list] of grid)if(list.includes(s))state.cells.set(k,list.filter(o=>!o.gone))
 }
}
const none=[]
export function sitesNear(x,z){
 const k=key(floor(x/cell),floor(z/cell)),list=(gameScope()||page).cells.get(k)||grid.get(k)||none
 for(const s of list)if(s.seat)s.seat()
 return list
}
// Protect the surveyed narrows and their rock faces as well as Dorn's
// camp. This line only bounds work. It never changes the survey heights.
export function bigCutBank(x,z,pad=0){
 const u=x+35503,v=z-4879
 if(u< -26-pad||u>99+pad||v< -26-pad||v>59+pad)return false
 const along=Math.max(0,Math.min(1,(73*u+33*v)/(73*73+33*33)))
 return Math.hypot(u-73*along,v-33*along)<26+pad
}
export const cutWarning='The Big Cut is protected. Dig on the slope east of camp.'
export function siteAt(x,z,pad=0,big){
 let best
 for(const s of sitesNear(x,z)){if(s.drift||s.crawler||s.echo||s.dug||big&&s.way)continue;const d=hypot(s.x-x,s.z-z);if(d<s.r+pad&&(!best||s.r<best.r))best=s}
 return best
}

// Ground is moulded before anything else reads it, so trees, ships, shadows
// and the chart all agree with the new lie of the land.
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
// Shield granite comes away in columns and shelves. `t` runs from the brink to
// the foot, `along` in metres along the wall.
const chance=(i,k)=>{const v=sin(i*127.1+k*311.7)*43758.5453;return v-floor(v)}
function column(i,t){
 const f=min(1,max(0,1-t*(.86+.5*chance(i,1))+.1*chance(i,2)*(1-t))),n=2+floor(chance(i,3)*4),s=f**(.8+.6*chance(i,4))*n,g=floor(s)
 return t>=1?0:(.13*f+.87*min(1,(g+smooth((s-g)*2.3))/n))*smooth((1-t)*5)
}
function crag(t,along){
 const u=along/6.4+.42*sin(along*.23)+.3*t*sin(along*.071),i=floor(u),q=u-i,w=smooth((q-.84)/.16)
 return column(i,t)*(1-w)+(w?column(i+1,t)*w:0)
}
function shapeOn(s,o,u,v,h){
 let a=u-o.x,b=v-o.z
 if(o.turn){const [c,n]=o.turn,k=c*a-n*b;b=n*a+c*b;a=k}
 if(o.ring){
  // A wall of rock all the way round, uneven along the top.
  const d=max(0,abs(hypot(a,b)-o.ring)-o.t/2),inner=hypot(a,b)<o.ring,reach=inner?o.in:o.out
  if(d>=reach)return h
  const k=atan2(a,b),y=o.y+(o.rough||0)*(sin(5*k+1)+.6*sin(11*k+2)+.4*sin(23*k))
  return max(h,h+(y-h)*(o.ledge&&!inner?crag(d/reach,k*o.ring):1-smooth(d/reach)))
 }
 const d=o.w?hypot(max(0,abs(a)-o.w/2),max(0,abs(b)-o.d/2)):hypot(a,b)
 const reach=o.w?o.fall||4:o.r+(o.fall||0)
 if(d>=reach)return h
 const t=o.w?1-smooth(d/reach):1-smooth((d-o.r)/(o.fall||.001))
 const base=o.y??(s.y+(o.dy||0))
 const y=o.slope?base+(o.w?b:0)*o.slope:base
 if(o.mode==='add')return h+y*t*(o.rough?.72+.28*sin(u*.11+2*sin(v*.07))*cos(v*.13+sin(u*.05)):1)
 if(o.mode==='raise')return max(h,h+(y-h)*t)
 if(o.mode==='cut')return min(h,h+(y-h)*t)
 return h+(y-h)*t
}
export function mould(x,z,h){
 const list=sitesNear(x,z)
 if(!list)return h
 let rooms=false
 for(const s of list){
  if(s.gone||!s.shape.length||abs(x-s.x)>s.shapeEdge||abs(z-s.z)>s.shapeEdge)continue
  const dx=x-s.x,dz=z-s.z,u=s.c*dx-s.n*dz,v=s.n*dx+s.c*dz
  for(const o of s.shape){
   if(o.room){rooms=true;continue}
   h=shapeOn(s,o,u,v,h)
  }
 }
 // Room cuts run after every neighbour's terrace blend so an uphill plot
 // beside a building can never push ground back up through its floor.
 if(rooms)for(const s of list){
  if(s.gone||!s.shape.length||abs(x-s.x)>s.shapeEdge||abs(z-s.z)>s.shapeEdge)continue
  const dx=x-s.x,dz=z-s.z,u=s.c*dx-s.n*dz,v=s.n*dx+s.c*dz
  for(const o of s.shape)if(o.room)h=shapeOn(s,o,u,v,h)
 }
 return h
}

function level(f,x,z,y){
 if(f.r){
  const a=x-f.x,b=z-f.z,d=hypot(a,b)
  if(d>f.r||d<(f.hole||0))return -Infinity
  if(f.turns){
   // A winding stair. Take the highest tread the climber can step up to.
   const t=((atan2(a,b)*(f.hand||1)-(f.from||0))/tau%1+1)%1
   let k=floor((y-f.y)/f.rise-t)
   k=max(0,min(k,Math.ceil(f.turns)-1))
   return t+k>f.turns?-Infinity:f.y+(t+k)*f.rise
  }
  if(f.arc){
   const t=((atan2(a,b)-f.arc[0])%tau+tau)%tau
   if(t>f.arc[1])return -Infinity
   return f.to===undefined?f.y:f.y+(f.to-f.y)*t/f.arc[1]
  }
  return f.y
 }
 const c=f.a?cos(f.a):1,n=f.a?sin(f.a):0,dx=x-f.x,dz=z-f.z,u=c*dx-n*dz,v=n*dx+c*dz
 if(abs(u)>f.w/2||abs(v)>f.d/2)return -Infinity
 return f.to===undefined?f.y:f.y+(f.to-f.y)*(v/f.d+.5)
}

// Moored floating settlements share shared/floatingDeck.js so server, walkers,
// seaPosts, and WebGPU meshes all ride the exact same wave pose.
function floatDeck(s){
 let d=s._floatDeck
 if(!d||d.x!==s.x||d.z!==s.z||d.yaw!==-(s.yaw||0)){
  const main=s.settle?.decks?.[0]
  d=s._floatDeck={id:s.id,x:s.x,z:s.z,yaw:-(s.yaw||0),L:main?.d||(main?.r?main.r*2:20),B:main?.w||(main?.r?main.r*2:14),floor:0}
 }
 return d
}
export function floatPose(s,time,state){
 const m=s&&movingSiteById(s.id)
 if(m?.crawler)return m.pose(time,state)
 if(!s?.settle?.floating||time==null||!Number.isFinite(time))return {x:s?.x||0,y:0,z:s?.z||0,yaw:-(s?.yaw||0),pitch:0,roll:0}
 return floatingPose(floatDeck(s),time)
}
export function floatHeightAt(s,lx,lz,time){
 if(!s?.settle?.floating||time==null||!Number.isFinite(time))return 0
 return floatingHeightAt(floatDeck(s),lx,lz,time)
}
const fogAbsent=(s,time,state)=>!!s?.settle?.fogOnly&&time!=null&&!mistHookCycle(time,state).active
export function rideFloatingSite(q,time,state){
 if(!q||time==null||q.swim||q.aboard||q.air||q.deck)return false
 if(carryOnMovingSite(q,time,state))return true
 for(const s of sitesNear(q.x,q.z)){
  if(!s.settle?.floating||s.crawler||fogAbsent(s,time,state)||hypot(s.x-q.x,s.z-q.z)>s.r)continue
  const p=toLocal(s,q.x,q.z),fy=floatHeightAt(s,p.x,p.z,time)
  let best=-Infinity
  for(const f of s.floors){
   const h=s.y+fy+level(f,p.x,p.z,q.y-s.y-fy+1.25)
   if(h<=q.y+1.25&&h>best)best=h
  }
  if(best>-Infinity&&Math.abs(best-q.y)<1.25){q.y=best;return true}
 }
 return false
}
export function siteFloor(x,z,y,step=.62,time,state){
 let best=movingSiteFloor(x,z,y,step,time,state)
 for(const s of sitesNear(x,z)){
  if(s.gone||s.crawler||fogAbsent(s,time,state))continue
  if(hypot(s.x-x,s.z-z)>s.floorReach)continue
  const p=toLocal(s,x,z)
  for(const f of s.floors){
   const fy=s.settle?.floating&&time!=null?floatHeightAt(s,p.x,p.z,time):0
   const h=s.y+fy+level(f,p.x,p.z,y-s.y-fy+step)
   if(h<=y+step&&h>best)best=h
  }
 }
 return best
}
// A floor that is too low to stand under and too high to step onto.
export function siteOver(x,z,lo,hi,time,state){
 if(movingSiteOver(x,z,lo,hi,time,state))return true
 for(const s of sitesNear(x,z)){
  if(s.gone||s.crawler)continue
  if(!s.floors.length||hypot(s.x-x,s.z-z)>s.floorReach)continue
  const p=toLocal(s,x,z)
  for(const f of s.floors){const h=s.y+level(f,p.x,p.z,lo-s.y);if(h>lo&&h<hi)return true}
 }
 return false
}
// A shoulder-wide column from the knee up.
function hits(o,x,z,girth=.27){
 if(o.ring){
  const a=x-o.x,b=z-o.z,d=hypot(a,b)
  if(abs(d-o.ring)>(o.t||.5)/2+girth)return false
  if(!o.gaps)return true
  const t=atan2(a,b)
  for(const [at,half] of o.gaps){
   const off=abs(((t-at+PI)%tau+tau)%tau-PI)
   if(off<half-girth/d)return false
  }
  return true
 }
 if(o.r)return hypot(x-o.x,z-o.z)<o.r+girth
 const c=o.a?cos(o.a):1,n=o.a?sin(o.a):0,dx=x-o.x,dz=z-o.z
 return abs(c*dx-n*dz)<o.w/2+girth&&abs(n*dx+c*dz)<o.d/2+girth
}
export function siteBlocked(x,y,z,state,sight=false){
 const shot=sight==='shot'
 for(const s of sitesNear(x,z)){
  if(s.gone||s.crawler)continue
  if(hypot(s.x-x,s.z-z)>s.r)continue
  const p=toLocal(s,x,z),h=y-s.y
  for(const o of s.solids){
   if(sight===true&&o.talkOver||h+(shot?0:1.7)<(o.y||0)||h+(shot?0:.62)>(o.top??3))continue
   if(o.lock&&!lockedDoor(state,s.id,o.lock))continue
   if(o.gate&&state?.open?.[s.id+'.'+o.gate]){
    const k=gatePosition(state,s.id+'.'+o.gate)
    if(k===1)continue
    const span=o.w*(1-Math.cos(k*1.5))
    if(Math.abs(p.x-o.x)<span/2-.5)continue
   }
   if(hits(o,p.x,p.z,shot?.05:undefined))return true
  }
 }
 return false
}
const within=(o,x,z)=>{const c=o.a?cos(o.a):1,n=o.a?sin(o.a):0,dx=x-o.x,dz=z-o.z;return abs(c*dx-n*dz)<o.w/2+.3&&abs(n*dx+c*dz)<o.d/2+.6}
// What a place is drawn with, sliced at the height of a body. 1 stops a walker,
// 2 is leaves. Whoever says where they come from may always go back out.
export function siteDrawn(x,y,z,fromX,fromZ,state,time){
 let met=0
 for(const s of sitesNear(x,z)){
  // The cleft and the far slipway run beyond the occupied part of a hamlet.
  if(s.gone||s.crawler||fogAbsent(s,time,state)||hypot(s.x-x,s.z-z)>max(s.r+30,s.settle?s.reach:0))continue
  const p=toLocal(s,x,z),h=y-s.y-(s.settle?.floating?floatHeightAt(s,p.x,p.z,time):0)
  // A gate is drawn shut. Whether it is, only the lake knows, and siteBlocked asks it.
  if(!s.settle&&(s.gates??=s.solids.filter(o=>o.gate||o.lock)).some(o=>abs(p.x-o.x)<(o.w||2*o.r)/2+.8&&abs(p.z-o.z)<(o.d||2*o.r)/2+.8))continue
  const from=fromX===undefined?undefined:toLocal(s,fromX,fromZ)
  // The next treads of a stair are higher than the one underfoot, not in the way.
  const stair=(s.stairs??=s.floors.filter(o=>o.to!==undefined&&(!s.settle||o._on||o.stair))).some(o=>within(o,p.x,p.z)&&(!s.settle||abs(level(o,p.x,p.z,h)-h)<.1))
  const v=drawnAt(s.id,p.x,h,p.z,from?.x,from?.z,undefined,stair?1.15:undefined)
  if(v===1)return 1
  met=max(met,v)
 }
 return met
}
// Nothing grows, and nobody builds, on ground that is spoken for.
// A lawn keeps the trees off and lets the grass come back.
function inClear(o,p,k){
 if(o.x1!==undefined){const dx=o.x1-o.x0,dz=o.z1-o.z0,t=min(1,max(0,((p.x-o.x0)*dx+(p.z-o.z0)*dz)/(dx*dx+dz*dz||1)));return hypot(p.x-o.x0-t*dx,p.z-o.z0-t*dz)<o.r+k}
 if(o.w){
  const dx=p.x-o.x,dz=p.z-o.z
  if(o.a){const c=cos(o.a),n=sin(o.a);return abs(c*dx-n*dz)<o.w/2+k&&abs(n*dx+c*dz)<o.d/2+k}
  return abs(dx)<o.w/2+k&&abs(dz)<o.d/2+k
 }
 return hypot(p.x-o.x,p.z-o.z)<o.r+k
}
export function siteCleared(x,z,pad=0,low=false){
 for(const s of sitesNear(x,z)){
  if(s.gone||s.settle&&max(abs(x-s.x),abs(z-s.z))>s.clearEdge+max(0,pad)*1.42)continue
  const p=toLocal(s,x,z)
  for(const o of s.clear){
   if(low&&(o.lawn||o.sight))continue
   if(inClear(o,p,o.path?Math.min(pad,.6):pad))return s
  }
 }
 return null
}
// Settlement lawns stop crops and tall weeds at the yard fence, leaving short grass.
export function siteLawn(x,z,list=sitesNear(x,z),verge=0){
 for(const s of list){
  if(!s.settle||s.gone||abs(x-s.x)>s.reach+max(0,verge)||abs(z-s.z)>s.reach+max(0,verge))continue
  const p=toLocal(s,x,z)
  // Stops have a worn path but no lawn. Let short grass edge just
  // that path, leaving the rest of the sightline wild.
  for(const o of s.clear)if(o.lawn?inClear(o,p,verge):verge>0&&o.path&&!o.sight&&inClear(o,p,verge))return true
 }
 return false
}
// Ground that feet and hoofs have worn bare about a place, in strokes.
export function* trodden(x,z,r){
 for(const s of sites)if(s.dirt&&!s.gone&&hypot(s.x-x,s.z-z)<r*1.42+s.reach)for(const [x0,z0,x1,z1,w] of s.dirt){const a=toWorld(s,x0,z0),b=toWorld(s,x1,z1);yield [a.x,a.z,b.x-a.x,b.z-a.z,w]}
}
// A chart entry can change berths without moving the original survey.
// A saved pin follows the same hull as a tracked conversation.
export function chartSite(s,w){
 if(!s.settle?.stations||!w)return s
 const {x,z}=s.crawler(w.time,w)
 return {...s,x,z,track:'site'}
}
export const markAt=(s,m,time,w)=>{
 s.seat?.()
 const p=m.at&&time!==undefined?m.at(time,w):m
 if(s.crawler&&time!=null){
  const here=s.crawler(time,w),lx=p.x||0,lz=p.z||0
  const at=movingToWorld(lx,lz,here),fy=movingWaveAt(lx,lz,here)
  return {x:at.x,z:at.z,y:s.y+fy+(p.y||0)}
 }
 const fy=s.settle?.floating&&time!=null?floatHeightAt(s,p.x||0,p.z||0,time):0
 return {...toWorld(s,p.x,p.z),y:s.y+fy+(p.y||0)}
}
export function reachMark(q,s,m,radius,time,w){
 const at=markAt(s,m,time,w),{r,dy}=markReach(q,s,m,radius)
 return hypot(at.x-q.x,at.z-q.z)<r&&abs(at.y-q.y)<dy
}
