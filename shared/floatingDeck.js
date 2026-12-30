import {seaAt} from './seaState.js'

// The same rigid deck under everybody's feet, regardless of frame rate or
// water detail. Average the sea over a long hull. A short raft rides higher.
// Use world seconds, never the time since this page opened.
const {sin,cos,min,max,hypot,floor,ceil}=Math
const samples=new WeakMap()
export function floatingPose(deck,time){
 if(time==null)return {x:deck.x,y:0,z:deck.z,yaw:deck.yaw||0,pitch:0,roll:0,sea:0}
 let saved=samples.get(deck)
 if(saved?.time===time&&saved.x===deck.x&&saved.z===deck.z&&saved.yaw===(deck.yaw||0))return saved
 const {x,z,L=deck.length||20,B=deck.beam||14,heave=1,tilt=1,yaw=0}=deck,at=floor(time/10)*10
 const X=Math.round(x/50)*50,Z=Math.round(z/50)*50
 if(!saved||saved.at!==at||X!==saved.X||Z!==saved.Z){
  const a=saved?.at===at-10&&saved.X===X&&saved.Z===Z?saved.b:seaAt(X,Z,at).height
  saved={at,X,Z,a,b:seaAt(X,Z,at+10).height}
  samples.set(deck,saved)
 }
 const sea=min(2,saved.a+(saved.b-saved.a)*(time-at)/10)
 const k=deck.fixed?0:(.038+sea*.26)*min(1,24/L)
 const p=x*.042-z*.023-time*1.12,q=x*.019+z*.053-time*1.61
 const y=!k||!heave?0:k*heave*(.7*sin(p)+.35*sin(q))
 const pitch=k*tilt*(.63*cos(p)-.31*cos(q))*min(.13,1.7/L)
 const roll=k*tilt*(.85*cos(q)+.21*cos(p))*min(.21,1.7/B)
 return Object.assign(saved,{time,x,y,z,yaw,pitch,roll,sea})
}
// Displacement at a point in the plane through the pivot. A site that
// already knows the height of its floor only needs this much.
export function floatingHeightAt(deck,u,v,time){
 const p=floatingPose(deck,time)
 return p.y+u*sin(p.roll)*cos(p.pitch)-v*sin(p.pitch)
}
export function floatingLocal(deck,x,z){
 const a=deck.yaw||0,c=cos(a),s=sin(a),dx=x-deck.x,dz=z-deck.z
 return {u:dx*c+dz*s,v:dz*c-dx*s}
}
// The renderer uses rotation.set(pitch,-yaw,roll,'YXZ').
export function floatingPoint(deck,u,v,time){
 const p=floatingPose(deck,time),c=cos(p.yaw),s=sin(p.yaw)
 const h=typeof deck.floor==='function'?deck.floor(u,v):deck.floor||0
 const y=p.y+(sin(p.roll)*u+cos(p.roll)*h)*cos(p.pitch)-sin(p.pitch)*v
 return {x:p.x+c*u-s*v,z:p.z+s*u+c*v,y}
}
// Validate every span, including a long update from a slow connection.
// Never move the caller part way on a refusal.
export function floatingStep(deck,q,x,z,time){
 if(!Number.isFinite(x)||!Number.isFinite(z))return false
 const a=floatingLocal(deck,q.x,q.z),b=floatingLocal(deck,x,z)
 const du=b.u-a.u,dv=b.v-a.v,n=max(1,ceil(hypot(du,dv)/.12))
 if(n>1024)return false
 if(deck.inside)for(let i=1;i<=n;i++)if(!deck.inside(a.u+du*i/n,a.v+dv*i/n))return false
 q.x=x;q.z=z;q.y=floatingPoint(deck,b.u,b.v,time).y
 return true
}
