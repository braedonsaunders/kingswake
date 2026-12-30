// The camera ray is in world metres. House sockets are in the rotated frame
// of the deck. Resolve a shared edge to the bay which already owns the wall.
import {panels,frameCoords,slotFor,opposite,bays,lift,line,storeys,floors,roofLevel} from '../shared/joinery.js'
const {abs,min,max,hypot,floor}=Math
export function ownedEdge(builds,hit){
 if(!hit||hit.b.joinery?.[hit.slot])return hit
 const far=opposite(builds,hit.b,hit.slot)
 return far?.b.joinery?.[far.slot]?{...far,r:+far.slot[2]}:hit
}

// Use a short ray march with a binary refinement. A horizontal gaze carries
// a plan a few paces ahead, while looking down brings it to your feet.
export function groundAim(chart,{origin:o,direction:d},reach){
 const flat=hypot(d.x,d.z)
 const limit=min(32,reach/flat)
 const above=t=>o.y+d.y*t-max(0,chart.height(o.x+d.x*t,o.z+d.z*t))
 let t=0
 while(t<limit&&above(t)>0)t=min(limit,t+.5)
 if(t<limit){
  let a=max(0,t-.5)
  for(let i=0;i<6;i++){
   const m=(a+t)*.5
   if(above(m)>0)a=m
   else t=m
  }
 }
 return {x:o.x+d.x*t,z:o.z+d.z*t}
}

// The floor under the sight, unless the ground comes first.
export function deckAim(builds,{origin:o,direction:d},reach,chart){
 if(d.y>=-.01)return null
 let best=reach,at=null
 for(const b of builds){
  if(b.kind!=='deck')continue
  const t=(b.y-o.y)/d.y;if(t<=.2||t>=best)continue
  const x=o.x+t*d.x,z=o.z+t*d.z
  if(abs(x-b.x)<=1.5&&abs(z-b.z)<=1.5){best=t;at={x,z}}
 }
 if(!at)return null
 if(chart)for(let t=.5;t<best-.3;t+=.5)if(chart.height(o.x+d.x*t,o.z+d.z*t)>o.y+d.y*t+.05)return null
 return at
}

const dx=[0,1,0,-1],dz=[1,0,-1,0]
const side=(u,v)=>abs(u)>abs(v)?u>0?1:3:v>0?0:2
// Looking along the edge of a deck extends the floor, even over a drop
// where a ray down to the ground would land far beyond the next bay.
export function extension(builds,{origin:o,direction:d},reach=10){
 let best=null,limit=reach
 const free=(u,v)=>!builds.some(k=>k.kind==='deck'&&k.x===u&&k.z===v)
 if(d.y>=-.025||builds.some(b=>b.kind==='deck'&&o.y<b.y+.5&&hypot(b.x-o.x,b.z-o.z)<reach+3)){
  // From below, the side of a raised floor is all one sees of it.
  for(const b of builds)if(b.kind==='deck'&&hypot(b.x-o.x,b.z-o.z)<reach+3)for(let r=0;r<4;r++){
   const den=dx[r]*d.x+dz[r]*d.z,t=(1.5-((o.x-b.x)*dx[r]+(o.z-b.z)*dz[r]))/den
   if(den>=0||!(t>0&&t<limit))continue
   const across=(o.x+d.x*t-b.x)*dz[r]-(o.z+d.z*t-b.z)*dx[r],high=o.y+d.y*t-b.y
   if(abs(across)>1.5||high>.12||high<-max(.5,b.baseDepth||max(...(b.posts||[.6]))))continue
   const u=b.x+dx[r]*3,v=b.z+dz[r]*3
   if(!free(u,v))continue
   best={x:u,z:v,id:b.id};limit=t
  }
  if(best||d.y>=-.025)return best||undefined
 }
 for(const b of builds){
  if(b.kind!=='deck')continue
  const t=(b.y-o.y)/d.y
  if(t<0||t>=limit)continue
  const x=o.x+t*d.x-b.x,z=o.z+t*d.z-b.z,r=side(x,z)
  const distance=max(abs(x),abs(z))
  if(distance<.78||distance>=4.5||min(abs(x),abs(z))>1.5)continue
  const u=b.x+dx[r]*3,v=b.z+dz[r]*3
  if(!free(u,v))continue
  best={x:u,z:v,id:b.id};limit=t
 }
 if(best)return best
 // In the middle of a floor the next bay is the first gap the way one is looking.
 const at=deckAim(builds,{origin:o,direction:d},limit)
 if(!at)return null
 const far=abs(d.x)>abs(d.z),i=far?Math.sign(d.x):0,k=far?0:Math.sign(d.z)
 let b=builds.find(b=>b.kind==='deck'&&abs(at.x-b.x)<=1.5&&abs(at.z-b.z)<=1.5&&d.y*(b.y-o.y)>0)
 for(let n=0;b&&n<6;n++){
  const u=b.x+3*i,v=b.z+3*k,q=builds.find(q=>q.kind==='deck'&&q.x===u&&q.z===v)
  if(!q)return {x:u,z:v,id:b.id}
  b=q
 }
 return null
}

// Aim at an existing panel to refit it. On an open bay, aiming down picks the
// closest edge of the plank under the sight. At eye height the frame itself is a
// target. A small bias keeps a corner steady while walking. storeyOf tells which
// storey of a bay is being worked on.
export function panelAim(builds,{origin:o,direction:d},group,storeyOf,previous){
 let hit,score=Infinity,block=Infinity
 const edge=group==='edge',at=bays(builds),level=typeof storeyOf==='function'?storeyOf:()=>storeyOf
 function offer(b,r,t,weight,n){
  if(t<.15||t>12)return
  const slot=slotFor(group,n,r)
  const k=weight-(previous?.id===b.id&&previous.slot===slot ? .09 : 0)
  if(k<score){score=k;hit={b,r,slot,t}}
 }
 for(const b of builds){
  if(b.kind!=='deck'||!b.done||hypot(b.x-o.x,b.z-o.z)>15)continue
  const n=level(b),y=b.y+(edge?n*lift:0),j=b.joinery
  const [u,v]=frameCoords(b,o.x,o.z),[x,z]=frameCoords(b,b.x+d.x,b.z+d.z)
  // A real wall masks sockets behind it. Empty frames do not obscure a
  // deliberate shot at the floor or the base of a wall further away.
  for(let r=0;r<4;r++){
   const a=(r+b.r)&3,den=dx[a]*d.x+dz[a]*d.z
   if(abs(den)<.0001)continue
   const t=(line-(u*dx[r]+v*dz[r]))/den
   if(t<.15||t>12)continue
   const across=abs((u+x*t)*dz[r]-(v+z*t)*dx[r]),high=o.y+d.y*t-b.y
   if(across>1.51||high<-.09||high>lift*storeys+.06)continue
   const storey=min(storeys-1,max(0,floor(high/lift))),slot=slotFor('edge',storey,r),part=j?.[slot]
   const rise=high-lift*storey
   const open=part?.kind==='arch'||part?.open
   const solid=part&&!(open&&across<.59&&rise<2.16)&&!(part.kind==='rail'&&rise>1.06)&&part.kind!=='ladder'&&part.kind!=='steps'
   if(solid)block=min(block,t)
   if(edge&&(high<n*lift-.12||high>(n+1)*lift+.08))continue
   const penalty=part||edge&&opposite(at,b,slot)?.b.joinery?.[opposite(at,b,slot).slot]?0:edge?2+max(0,-d.y)*18:5
   offer(b,r,t,t+penalty+across*.22,n)
  }
  if(abs(d.y)<.0001)continue
  // Floors are solid as well, from either side.
  if(j)for(let i=0;i<3;i++)if(j[floors[i]]?.kind==='loft'&&!(edge&&d.y>0&&n===i+1)){const t=(b.y+lift*(i+1)-(d.y>0?.2:0)-o.y)/d.y;if(t>.15&&t<block&&abs(u+x*t)<1.5&&abs(v+z*t)<1.5)block=t}
  // For roof and upper-floor tools, the underside can also be targeted.
  const planes=group==='loft'?[b.y+n*lift,b.y+lift*(n+1)]:[y]
  if(group==='roof'){planes[0]=b.y+lift*max(0,storeyBelow(b,o.y));planes.push(b.y+lift*roofTop(b))}
  for(const height of planes){
   const t=(height-o.y)/d.y
   if(t<.15||t>12)continue
   const a=u+x*t,c=v+z*t,r=side(a,c),dist=max(abs(a),abs(c))
   if(dist>1.65)continue
   const priority=t+dist*.42+(dist>1.5?.45:0)
   offer(b,r,t,priority,n)
   if(edge&&abs(abs(a)-abs(c))<.09){
    const other=r%2?c>0?0:2:a>0?1:3
    offer(b,other,t,priority+abs(abs(a)-abs(c))+.01,n)
   }
  }
 }
 if(!hit||hit.t>block+(edge?.28:.7))return null
 return edge?ownedEdge(builds,hit):hit
}
// The storey somebody's feet are on, and where a roof is or would be.
export const storeyBelow=(b,y)=>max(0,min(storeys-1,floor((y-b.y-.9)/lift)))
const roofTop=b=>b.joinery?.roof?roofLevel(b.joinery):max(1,1+floors.reduce((n,k,i)=>b.joinery?.[k]?i+1:n,0))

// Holding the button lays on along a row: the same piece, the same way round, on
// every free place the sight passes. It never replaces anything by itself.
export function layOn(g,down,place){
 const s=g.survey,h=s?.house
 if(g.mode!=='survey'||!s.first||s.palette||!down||s.pin||!h)return s&&(s.run=null)
 const a=!h.base&&h.target?.action,edge=a&&panels[h.kind][1]==='edge',b=a&&g.w.province.builds.find(b=>b.id===a.id)
 const at=h.base?s.ghost&&s.ghost.x+'/'+s.ghost.z:a&&a.id+a.slot,way=edge&&b?(b.r+ +a.slot[2])%2+a.slot[1]:''
 const now=performance.now()
 if(!s.run||s.run.kind!==h.kind)return s.run={kind:h.kind,way,next:now+260,done:new Set([at]),last:h.base&&s.ghost&&{x:s.ghost.x,z:s.ghost.z}}
 if(!at||s.error||s.run.done.has(at)||way!==s.run.way||now<s.run.next||a&&b?.joinery?.[a.slot])return
 // A floor goes on from the last bay laid, not wherever the eye wanders.
 if(h.base){const l=s.run.last;if(!l)return
  const dx=Math.abs(s.ghost.x-l.x),dz=Math.abs(s.ghost.z-l.z)
  if(Math.min(dx,dz)>.01||Math.abs(dx+dz-3)>.1)return
  s.run.last={x:s.ghost.x,z:s.ghost.z}}
 s.run.done.add(at);s.run.next=now+120;place()
}
