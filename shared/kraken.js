// The Kraken's body, told in the frame of the ship it has hold of: x across,
// z along with the bow at -z, y above her waterline. Everything follows from
// the meeting and the clock.
import {form,spars} from './hullDeck.js'
import {ease,toShip} from './monsters.js'

const {sin,cos,min,max,hypot,PI,abs,sign}=Math
export const armCount=8,points=25
export const windup={lash:2.4,grab:3.1},slam=.34,lie=1.5,lift=1.4
export const headRadius=3.1
const face=.95
const mix=(a,b,t)=>a+(b-a)*t
const blend=(a,b,t)=>a.map((p,i)=>({x:mix(p.x,b[i].x,t),y:mix(p.y,b[i].y,t),z:mix(p.z,b[i].z,t)}))
const bezier=(a,b,c,d,s)=>{const r=1-s,A=r*r*r,B=3*r*r*s,C=3*r*s*s,D=s*s*s;return {x:A*a.x+B*b.x+C*c.x+D*d.x,y:A*a.y+B*b.y+C*c.y+D*d.y,z:A*a.z+B*b.z+C*c.z+D*d.z}}
const curve=(a,b,c,d)=>Array.from({length:points},(_,i)=>bezier(a,b,c,d,i/(points-1)))
export const deckAt=(hull,x,z)=>{const f=form(hull),t=max(-1,min(1,z/f.half));return {y:f.sheer(t)+.04,half:f.width(t)}}
const railWall=(hull,z)=>{const f=form(hull);return f.wall(max(-1,min(1,z/f.half)))}
export const radius=(s,arm)=>(1.06*(1-s)**.82+.09)*(arm?.thick??1)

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
 return {x:b.x,z:b.z,y:-13*(1-u)+.75+2.9*r+.22*sin(t*.9),r,u}
}
export const headCentre=(m,s,t)=>{const b=body(m,s,t);return {x:b.x,y:b.y+.4,z:b.z}}
// Where arm i leaves the body, and which way it naturally reaches.
function root(m,s,arm,t){
 const b=body(m,s,t),toward=Math.atan2(-b.z,-b.x)
 // Arms stand out to either side and behind, and leave the face open to her.
 const a=toward+face+(arm.id+.5)/armCount*2*(PI-face)
 return {b,a,p:{x:b.x+cos(a)*3.2,y:min(b.y-1.6,-1.2),z:b.z+sin(a)*3.2}}
}
// Keep a loose arm outside the planks.
const clear=(hull,p)=>{
 const f=form(hull)
 if(abs(p.z)<f.half+1.5){
  const beam=deckAt(hull,0,p.z).half+2.2
  if(abs(p.x)<beam&&p.y<f.sheer(0)+7)p.x=(sign(p.x)||1)*beam
 }
 return p
}
function idle(m,s,arm,t){
 const {b,a,p}=root(m,s,arm,t),i=arm.id,swing=a+.35*sin(t*.41+i*2.1),out=10+2.4*sin(t*.33+i)
 const u=b.u,high=(3.2+2.6*sin(t*.57+i*1.7)+(i%3)*1.1)*u
 const tip=clear(s.hull,{x:b.x+cos(swing)*out,y:b.y+1.1+high,z:b.z+sin(swing)*out})
 const first={x:p.x+cos(a)*2.4,y:p.y+7.5*u,z:p.z+sin(a)*2.4}
 const second=clear(s.hull,{x:tip.x-cos(swing)*3.2+sin(swing)*2*sin(t*.8+i),y:tip.y+3.4*u,z:tip.z-sin(swing)*3.2-cos(swing)*2*sin(t*.8+i)})
 return curve(p,first,second,tip)
}
// An arm thrown up high, then down across the deck at (lx,lz).
function raised(m,s,arm,t){
 const {p}=root(m,s,arm,t),d=deckAt(s.hull,arm.lx,arm.lz),side=arm.side
 const tip={x:arm.lx+side*2.6,y:d.y+11.5+.5*sin(t*9),z:arm.lz+1.2*sin(t*3+arm.id)}
 return curve(p,{x:p.x,y:p.y+13,z:p.z},{x:side*(d.half+4),y:d.y+15,z:arm.lz},tip)
}
function struck(m,s,arm,t){
 const {p}=root(m,s,arm,t),d=deckAt(s.hull,arm.lx,arm.lz),side=arm.side,wall=railWall(s.hull,arm.lz)
 const rail={x:side*(d.half+.25),y:d.y+wall+.35,z:arm.lz},end={x:-side*min(d.half*.9,abs(arm.lx)+2.2),y:d.y+.3,z:arm.lz+.5}
 const over=Math.round(points*.52)
 const up=curve(p,{x:p.x,y:p.y+7,z:p.z},{x:side*(d.half+4.5),y:d.y+6,z:arm.lz},rail)
 return Array.from({length:points},(_,i)=>{
  if(i<=over)return up[min(points-1,Math.round(i/over*(points-1)))]
  const u=(i-over)/(points-1-over)
  // From the rail it falls to the boards and lies across them.
  return {x:mix(rail.x,end.x,u),y:mix(rail.y,d.y+.3,ease(u*3.2))+.14*sin(u*9+t*5)*u,z:mix(rail.z,end.z,u)+.3*sin(u*6+arm.id)}
 })
}
// Up over the rail and round the mast, or across the whole of a boat without one.
const mastFor=(hull,z)=>spars(hull).reduce((best,o)=>!best||abs(o.z-z)<abs(best.z-z)?o:best,null)
function held(m,s,arm,t){
 const {p}=root(m,s,arm,t),mast=mastFor(s.hull,arm.lz),side=arm.side,z=mast?mast.z:arm.lz,d=deckAt(s.hull,0,z),wall=railWall(s.hull,z)
 const rail={x:side*(d.half+.3),y:d.y+wall+.5,z}
 const split=Math.round(points*.46),squeeze=.06*sin(t*2.3+arm.id)
 const up=curve(p,{x:p.x,y:p.y+7.5,z:p.z},{x:side*(d.half+4.2),y:d.y+5.4,z},rail)
 const R=(mast?mast.r:.2)+.62-squeeze,th0=side>0?0:PI,base=d.y+1.1+arm.id%3*1.5
 return Array.from({length:points},(_,i)=>{
  if(i<=split)return up[min(points-1,Math.round(i/split*(points-1)))]
  const u=(i-split)/(points-1-split)
  if(!mast){
   const x=mix(rail.x,-side*(d.half+1.1),u)
   return {x,y:mix(rail.y,d.y+.45,ease(u*4))+.5*sin(u*PI)-2.2*ease((u-.74)/.26),z:z+.35*sin(u*4+arm.id)}
  }
  if(u<.25){
   const k=u/.25,on={x:cos(th0)*R,z:z+sin(th0)*R}
   return {x:mix(rail.x,on.x,k),y:mix(rail.y,base,k)+.4*sin(k*PI),z:mix(rail.z,on.z,k)}
  }
  const k=(u-.25)/.75,th=th0+side*k*PI*3.7
  return {x:cos(th)*R,y:base+k*2.1,z:z+sin(th)*R}
 })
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
   return {x:o.x+sin(age*9+i*.5)*.5*(1-k)*u,y:o.y+2.5*u*(1-k)-sink,z:o.z+cos(age*8+i*.4)*.5*(1-k)*u}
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
 }else if(arm.act==='hold'){path=held(m,s,arm,t);still=.12}
 else if(arm.act==='recoil')path=blend(held(m,s,arm,arm.t0),idle(m,s,arm,t),ease(age/1.2))
 else path=idle(m,s,arm,t)
 // A fresh arm comes up out of the deep.
 if(arm.back&&arm.act==='idle'&&t-arm.t0<3){const down=13*(1-ease((t-arm.t0)/3));path=path.map(q=>({x:q.x,y:q.y-down,z:q.z}))}
 // A live wave runs from the root to the tip.
 const b=body(m,s,t)
 return path.map((q,i)=>{
  const u=i/(points-1),a=q.x-b.x,c=q.z-b.z,n=hypot(a,c)||1,w=sin(u*8.5-t*2.6+arm.id*1.9)*.95*u*(1-u*.4)*still
  return {x:q.x-c/n*w,y:q.y+cos(u*7-t*2+arm.id)*.42*u*still,z:q.z+a/n*w}
 })
}
export const alive=arm=>arm.act!=='cut'
