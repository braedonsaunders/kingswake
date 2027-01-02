// The Kraken's body, told in the frame of the ship it has hold of: x across,
// z along with the bow at -z, y above her waterline. Everything follows from
// the meeting and the clock.
import {form,spars,hullPlan,lowerDeck} from './hullDeck.js'
import {crewDeck} from './crewDeck.js'
import {ease,toShip} from './monsters.js'

const {sin,cos,min,max,hypot,PI,abs,sign}=Math
export const armCount=8,points=49
// It comes at her a little side on, so that one eye bears. heave is how far the
// head rears.
export const headTurn=.36,heave=3.6
export const windup={lash:2.4,grab:3.1},slam=.34,lie=1.5,lift=1.4
export const headRadius=4.6,bulk=1.5
const face=1.05,flank=2.45
const mix=(a,b,t)=>a+(b-a)*t
const blend=(a,b,t)=>a.map((p,i)=>({x:mix(p.x,b[i].x,t),y:mix(p.y,b[i].y,t),z:mix(p.z,b[i].z,t)}))
const bezier=(a,b,c,d,s)=>{const r=1-s,A=r*r*r,B=3*r*r*s,C=3*r*s*s,D=s*s*s;return {x:A*a.x+B*b.x+C*c.x+D*d.x,y:A*a.y+B*b.y+C*c.y+D*d.y,z:A*a.z+B*b.z+C*c.z+D*d.z}}
const curve=(a,b,c,d)=>Array.from({length:points},(_,i)=>bezier(a,b,c,d,i/(points-1)))
// Where one stretch of an arm is joined to the next, ease the corner out: a
// limb bends, it does not fold.
function ease3(path,upto=points){
 for(let n=0;n<3;n++){
  let before=path[0]
  for(let i=1;i<min(upto,points-1);i++){
   const q=path[i],after=path[i+1]
   path[i]={x:.25*before.x+.5*q.x+.25*after.x,y:.25*before.y+.5*q.y+.25*after.y,z:.25*before.z+.5*q.z+.25*after.z}
   before=q
  }
 }
 return path
}
export const deckAt=(hull,x,z)=>{const f=form(hull),t=max(-1,min(1,z/f.half));return {y:f.sheer(t)+.04,half:f.width(t)}}
const railWall=(hull,z)=>{const f=form(hull);return f.wall(max(-1,min(1,z/f.half)))}
// Thick as a mast where it leaves the body, and slim enough at the far end to
// be fought on a deck.
export const radius=(s,arm)=>(1.75*max(0,1-s)**1.3+.1)*(arm?.thick??1)

// How far the beast has come up: 0 is out of sight on the bottom.
function surfaced(m,t){
 if(m.phase==='signs')return 0
 if(m.phase==='rise')return ease((t-m.at)/m.dur)
 if(m.phase==='leave')return 1-ease((t-m.at)/m.dur)
 if(m.phase==='dying')return 1-ease((t-m.at)/m.dur*1.15-.15)
 return 1
}
// The head: low in the water until arms are lost, then reared.
export const reared=(m,t)=>m.phase==='dying'?1:m.up>t?ease((t-m.upAt)/1.2)*ease((m.up-t)/1.2):0
export function body(m,s,t){
 const b=toShip(s,m.x,m.z),u=surfaced(m,t),r=reared(m,t)
 return {x:b.x,z:b.z,y:-20*(1-u)+.7+heave*r+.25*sin(t*.9),r,u}
}
export const headCentre=(m,s,t)=>{const b=body(m,s,t);return {x:b.x,y:b.y+.6,z:b.z}}
// Where arm i leaves the body, deep inside it, and which way it naturally reaches.
function root(m,s,arm,t){
 const b=body(m,s,t),toward=Math.atan2(-b.z,-b.x)
 // Arms are rooted round the mouth side, four to each, clear of the mantle
 // behind and leaving the face open to her.
 const half=armCount/2,side=arm.id<half?1:-1,rank=side>0?arm.id:armCount-1-arm.id
 const a=toward+side*(face+(rank+.5)/half*(flank-face))
 return {b,a,p:{x:b.x+cos(toward)*1.4+cos(a)*3.8,y:min(b.y-4,-3.4),z:b.z+sin(toward)*1.4+sin(a)*3.8}}
}
// Keep a loose arm outside the planks.
const clear=(hull,p)=>{
 const f=form(hull)
 if(abs(p.z)<f.half+2){
  const beam=deckAt(hull,0,p.z).half+3.4
  if(abs(p.x)<beam&&p.y<f.sheer(0)+9)p.x=(sign(p.x)||1)*beam
 }
 return p
}
function idle(m,s,arm,t){
 const {b,a,p}=root(m,s,arm,t),i=arm.id,swing=a+.35*sin(t*.41+i*2.1),out=13+3.2*sin(t*.33+i)
 // A third of them stand as high as a masthead.
 const u=b.u,high=(5+3.8*sin(t*.57+i*1.7)+(i%3)*3.6)*u
 const tip=clear(s.hull,{x:b.x+cos(swing)*out,y:b.y+1.4+high,z:b.z+sin(swing)*out})
 const first={x:p.x+cos(a)*4.2,y:p.y+12*u,z:p.z+sin(a)*4.2}
 const second=clear(s.hull,{x:tip.x-cos(swing)*4.6+sin(swing)*3*sin(t*.8+i),y:tip.y+4.8*u,z:tip.z-sin(swing)*4.6-cos(swing)*3*sin(t*.8+i)})
 return curve(p,first,second,tip)
}
// An arm thrown up high, then down across the deck at (lx,lz).
function raised(m,s,arm,t){
 const {p}=root(m,s,arm,t),d=deckAt(s.hull,arm.lx,arm.lz),side=arm.side
 const tip={x:arm.lx+side*3.4,y:d.y+17+.6*sin(t*9),z:arm.lz+1.6*sin(t*3+arm.id)}
 return curve(p,{x:p.x,y:p.y+19,z:p.z},{x:side*(d.half+6),y:d.y+21,z:arm.lz},tip)
}
// The first part of a reach: out of the water and up to her rail.
const toRail=(p,d,side,rail,n)=>Array.from({length:n+1},(_,i)=>bezier(p,{x:p.x,y:p.y+12,z:p.z},{x:side*(d.half+6.5),y:d.y+8,z:rail.z},rail,i/n))
const over=Math.round((points-1)*.52),split=Math.round((points-1)*.46)
function struck(m,s,arm,t){
 const {p}=root(m,s,arm,t),d=deckAt(s.hull,arm.lx,arm.lz),side=arm.side,wall=railWall(s.hull,arm.lz)
 const rail={x:side*(d.half+.25),y:d.y+wall+.6,z:arm.lz},end={x:-side*min(d.half*.9,abs(arm.lx)+2.2),y:d.y+.3,z:arm.lz+.5}
 const path=toRail(p,d,side,rail,over)
 for(let i=over+1;i<points;i++){
  const u=(i-over)/(points-1-over),r=radius(i/(points-1),arm)
  // From the rail it falls to the boards and lies across them.
  path.push({x:mix(rail.x,end.x,u),y:mix(rail.y,d.y+r*.7,ease(u*2.6))+.14*sin(u*9+t*5)*u,z:mix(rail.z,end.z,u)+.3*sin(u*6+arm.id)})
 }
 return ease3(path)
}
// Up over the rail and round the mast, or across the whole of a boat without one.
// No arm comes nearer the wheel than this, so whoever has it can see to steer.
const aft=5.5
export const reachAft=hull=>(crewDeck(hull).posts.find(o=>o.job==='wheel')?.at.z??form(hull).half*.7)-aft
const mastFor=(hull,z)=>spars(hull).reduce((best,o)=>o.z<=reachAft(hull)&&(!best||abs(o.z-z)<abs(best.z-z))?o:best,null)
const turns=1.6,lead=.24
function held(m,s,arm,t){
 const {p}=root(m,s,arm,t),mast=mastFor(s.hull,arm.lz),side=arm.side,z=mast?mast.z:arm.lz,d=deckAt(s.hull,0,z),wall=railWall(s.hull,z)
 const rail={x:side*(d.half+.4),y:d.y+wall+.8,z}
 const squeeze=1+.07*sin(t*2.3+arm.id),th0=side>0?0:PI,base=d.y+1.2+arm.id%3*1.7
 const path=toRail(p,d,side,rail,split),last=points-1
 const round=u=>mast?(mast.r+radius(u,arm)*.94)*(1+(squeeze-1)*.5):0
 let y=base,k0=0
 for(let i=split+1;i<points;i++){
  const u=(i-split)/(last-split),r=radius(i/last,arm)
  if(!mast){
   const x=mix(rail.x,-side*(d.half+1.8),u)
   path.push({x,y:mix(rail.y,d.y+r*.8,ease(u*4))+.8*sin(u*PI)-3*ease((u-.74)/.26),z:z+.35*sin(u*4+arm.id)})
   continue
  }
  const R=round(i/last)
  if(u<lead){
   const q=u/lead
   path.push({x:mix(rail.x,cos(th0)*R,q),y:mix(rail.y,base,q)+.7*sin(q*PI),z:mix(rail.z,z+sin(th0)*R,q)})
   continue
  }
  // Each turn lies clear above the one before it.
  const k=(u-lead)/(1-lead),th=th0+side*k*turns*2*PI
  y+=(k-k0)*turns*(r*2.7+.2);k0=k
  path.push({x:cos(th)*R,y,z:z+sin(th)*R})
 }
 // The corners are at the rail and where it meets the mast. The coil is true.
 return ease3(path,mast?split+Math.round((last-split)*lead)+2:points)
}
// How long a hand it has hold of can be saved.
export const dragTime=9
// The open stair is no place to stand or to be dragged across.
const hatch=(hull,x,z)=>{const d=lowerDeck(hull);return !!d&&abs(x-d.x)<.75&&(z-d.top)*d.dir>-.4&&(z-d.foot)*d.dir<.4}
// Where the feet of the hand it has taken are, being drawn to that rail and
// then up over it.
function taken(m,s,t){
 const arm=m.arms[m.drag.arm],mast=mastFor(s.hull,arm.lz),half=deckAt(s.hull,0,arm.lz).half
 const k=max(0,min(1,(t-m.drag.t0)/dragTime)),over=ease((k-.88)/.12),middle=mast?mast.z:arm.lz,z=middle+([.6,1.8].some(u=>hatch(s.hull,arm.side*u,middle+1.3))?-1.3:1.3)
 const x=arm.side*mix((mast?mast.r:0)+1,half-.25,ease(k/.88))+arm.side*over*1.6
 return {x,y:deckAt(s.hull,0,z).y+over*(railWall(s.hull,z)+.5),z,over,side:arm.side}
}
const taking=(m,s,arm)=>m.drag?.arm===arm.id&&m.drag.ship===s.id&&arm.act==='hold'
// It lets go of the mast and reaches down the deck for their ankles.
function hauling(m,s,arm,t){
 const {p}=root(m,s,arm,t),q=taken(m,s,t),d=deckAt(s.hull,0,q.z)
 const rail={x:arm.side*(d.half+.3),y:d.y+railWall(s.hull,q.z)+.7,z:q.z+.2}
 const path=toRail(p,d,arm.side,rail,over)
 // It arches clear of the bulwark and comes down on them from above.
 const high={x:mix(rail.x,q.x,.4),y:rail.y+.6,z:mix(rail.z,q.z,.4)},low={x:q.x+arm.side*.2,y:q.y+1.5,z:q.z},last=points-8
 for(let i=over+1;i<points;i++){
  const u=min(1,(i-over)/(last-over)),p=bezier(rail,high,low,{x:q.x,y:q.y+.3,z:q.z},u)
  p.z+=.22*sin(u*7+t*6)*(1-u)
  path.push(p)
 }
 // The last of it goes once round their legs.
 for(let i=points-8;i<points;i++){const k=(i-points+8)/7,a=k*2.2*PI;path[i]={x:q.x-arm.side*k*.4,y:q.y+.24+.22*cos(a),z:q.z+.26*sin(a)}}
 return ease3(path,points-8)
}
// Where an arm lies on her wood: from how far along it, and what it hugs.
export function gripOf(s,arm,t,m){
 if(m&&taking(m,s,arm))return {from:over/(points-1),mast:null}
 if(arm.act==='hold'||arm.act==='grab'&&t-arm.t0>windup.grab*.8){
  const mast=mastFor(s.hull,arm.lz)
  return {from:split/(points-1),mast:mast&&{x:0,z:mast.z}}
 }
 const age=t-arm.t0-windup.lash-slam
 return arm.act==='lash'&&age>-.1&&age<lie?{from:over/(points-1),mast:null}:null
}
// The arm as it lies now: a list of points from the root to the tip.
export function armPath(m,s,arm,t){
 const age=t-arm.t0
 let path,still=1
 if(arm.act==='cut'){
  // What is left curls back and goes under.
  const whole=idle(m,s,arm,t),k=ease(age/1.1),sink=max(0,age-1.4)*1.6
  return whole.map((q,i)=>{
   const u=min(1,i/(points-1))*.4,o=whole[Math.round(u*(points-1))]
   return {x:o.x+sin(age*9+i*.25)*.8*(1-k)*u,y:o.y+3.8*u*(1-k)-sink,z:o.z+cos(age*8+i*.2)*.8*(1-k)*u}
  })
 }
 if(arm.act==='lash'){
  const w=windup.lash
  if(age<w)path=blend(idle(m,s,arm,t),raised(m,s,arm,t),ease(age/w*1.25))
  else if(age<w+slam){const k=(age-w)/slam;path=blend(raised(m,s,arm,t),struck(m,s,arm,t),k*k);still=.1}
  else if(age<w+slam+lie){path=struck(m,s,arm,t);still=.18}
  else path=blend(struck(m,s,arm,t),idle(m,s,arm,t),ease((age-w-slam-lie)/lift))
 }else if(arm.act==='grab'){
  const k=ease(age/windup.grab)
  path=blend(idle(m,s,arm,t),held(m,s,arm,t),k);still=1-.85*k
 }else if(taking(m,s,arm)){path=blend(held(m,s,arm,t),hauling(m,s,arm,t),ease((t-m.drag.t0)/.7));still=.06}
 else if(arm.act==='hold'){path=held(m,s,arm,t);still=.12}
 else if(arm.act==='recoil')path=blend(held(m,s,arm,arm.t0),idle(m,s,arm,t),ease(age/1.2))
 else path=idle(m,s,arm,t)
 // A fresh arm comes up out of the deep.
 if(arm.back&&arm.act==='idle'&&t-arm.t0<3){const down=20*(1-ease((t-arm.t0)/3));path=path.map(q=>({x:q.x,y:q.y-down,z:q.z}))}
 // A live wave runs from the root to the tip.
 const b=body(m,s,t)
 return path.map((q,i)=>{
  const u=i/(points-1),a=q.x-b.x,c=q.z-b.z,n=hypot(a,c)||1,w=sin(u*8.5-t*2.6+arm.id*1.9)*1.4*u*(1-u*.4)*still
  return {x:q.x-c/n*w,y:q.y+cos(u*7-t*2+arm.id)*.6*u*still,z:q.z+a/n*w}
 })
}
export const alive=arm=>arm.act!=='cut'

// The nearest free place to stand, on her own planks.
function place(spots,x,z,taken){
 let best,near=Infinity
 for(const p of spots){
  const d=hypot(p.x-x,p.z-z)
  if(d<near&&!taken.some(q=>hypot(q.x-p.x,q.z-p.z)<.7)){best=p;near=d}
 }
 return best
}
// The watch while it has hold of her: up from whatever they were doing, round
// every arm that lies on the planks with their axes, the rest at that rail
// facing it, and now and then one of them being hauled to the side. The gunners
// stay at their guns while there is a head to shoot at.
export function fray(m,s,t,watch,players=[]){
 if(m?.kind!=='kraken'||m.phase!=='fight'&&m.phase!=='rise'||!(m.ship===s.id||m.with?.includes(s.id)))return
 const gone=m.gone?.ship===s.id&&m.gone.until>t?m.gone.seat:-1
 if(watch[gone])watch[gone]=false
 const drag=m.drag?.ship===s.id&&watch[m.drag.seat]?m.drag:null,up=reared(m,t)>0
 const spots=hullPlan(s.hull,s).spots.filter(p=>!p.l&&!hatch(s.hull,p.x,p.z)),used=[...players]
 const home=q=>q.track?.path[0]||q
 const free=new Set(watch.flatMap((q,i)=>q&&!(up&&q.track?.gunner)&&i!==drag?.seat?[i]:[]))
 const put=(q,at,tx,tz,job)=>Object.assign(q,{x:at.x,y:at.y,z:at.z,yaw:Math.atan2(at.x-tx,at.z-tz),walk:0,job,height:0,cabin:false,below:false,hidden:false,hammock:false,place:null,lower:false})
 // Whoever's station is nearest takes the place.
 const send=(x,z,tx,tz,job)=>{
  let who=-1,near=Infinity
  for(const i of free){const d=hypot(home(watch[i]).x-x,home(watch[i]).z-z);if(d<near){near=d;who=i}}
  const at=who>=0&&place(spots,x,z,used)
  if(!at)return
  free.delete(who);used.push(at);put(watch[who],at,tx,tz,job)
 }
 if(drag){
  const at=taken(m,s,t)
  // Flat on their back, feet first for the rail and head inboard.
  put(watch[drag.seat],{x:at.x,y:at.y+.16,z:at.z},at.x+at.side,at.z,'dragged')
  const head={x:at.x-at.side*1.7,z:at.z}
  used.push(at,{x:at.x-at.side*.8,z:at.z},head)
  send(head.x-at.side*.4,at.z+.9,head.x,at.z,'alarm')
  for(const [u,e] of [[.4,-1],[1.1,1]])send(at.x-at.side*u,at.z+e*.9,at.x,at.z,'hack')
 }
 const holds=[],lashes=[]
 for(const a of m.arms){
  const grip=a.ship===s.id&&alive(a)&&!taking(m,s,a)&&gripOf(s,a,t)
  if(grip)(a.act==='lash'?lashes:holds).push({a,grip})
 }
 for(const {a} of holds){
  const mast=mastFor(s.hull,a.lz),z=mast?mast.z:a.lz,R=(mast?.r??.2)+radius(.7,a)+.8,out=a.side>0?0:PI
  for(const turn of [PI*.6,-PI*.6,PI])send(cos(out+turn)*R,z+sin(out+turn)*R,0,z,'hack')
 }
 for(const {a} of lashes){
  const half=deckAt(s.hull,0,a.lz).half,off=radius(.8,a)+.8
  for(const [u,e] of [[.5,1],[0,-1]])send(a.side*half*u,a.lz+e*off,a.side*half*u,a.lz,'hack')
 }
 const side=sign(toShip(s,m.x,m.z).x)||m.side
 for(const i of free){
  const q=watch[i],z=home(q).z,half=deckAt(s.hull,0,z).half
  const at=place(spots,side*(half-.9),z,used)
  if(!at)continue
  used.push(at);put(q,at,side*(half+7),z,'ward')
 }
}
