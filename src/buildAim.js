// The camera ray is in world metres. House sockets are in the rotated frame
// of the deck. Resolve a shared edge to the bay which already owns the wall.
import {frameCoords,slotFor,opposite,lift} from '../shared/joinery.js'
const {abs,min,max,hypot}=Math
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

const dx=[0,1,0,-1],dz=[1,0,-1,0]
const side=(u,v)=>abs(u)>abs(v)?u>0?1:3:v>0?0:2
// Looking along the edge of a deck extends the floor, even over a drop
// where a ray down to the ground would land far beyond the next bay.
export function extension(builds,{origin:o,direction:d},reach=10){
 let best=null,limit=reach
 if(d.y>=-.025)return
 for(const b of builds){
  if(b.kind!=='deck')continue
  const t=(b.y-o.y)/d.y
  if(t<0||t>=limit)continue
  const x=o.x+t*d.x-b.x,z=o.z+t*d.z-b.z,r=side(x,z)
  const distance=max(abs(x),abs(z))
  if(distance<.78||distance>=4.5||min(abs(x),abs(z))>1.5)continue
  const u=b.x+dx[r]*3,v=b.z+dz[r]*3
  if(builds.some(k=>k.kind==='deck'&&k.x===u&&k.z===v))continue
  best={x:u,z:v,id:b.id};limit=t
 }
 return best
}

// Aim at an existing panel to refit it. On an open bay, aiming down picks
// the closest edge of the plank under the sight. At eye height the frame
// itself is a target. A small bias keeps a corner steady while walking.
export function panelAim(builds,{origin:o,direction:d},group,level,previous){
 let hit,score=Infinity,block=Infinity
 const edge=group==='edge'
 function offer(b,r,t,weight){
  if(t<.15||t>12)return
  const slot=slotFor(group,level,r)
  const n=weight-(previous?.id===b.id&&previous.slot===slot ? .09 : 0)
  if(n<score){score=n;hit={b,r,slot,t}}
 }
 for(const b of builds){
  if(b.kind!=='deck'||!b.done||hypot(b.x-o.x,b.z-o.z)>15)continue
  const y=b.y+(edge?level*lift:0)
  const [u,v]=frameCoords(b,o.x,o.z),[x,z]=frameCoords(b,b.x+d.x,b.z+d.z)
  // A real wall masks sockets behind it. Empty frames do not obscure a
  // deliberate shot at the floor or the base of a wall further away.
  for(let r=0;r<4;r++){
   const a=(r+b.r)&3,den=dx[a]*d.x+dz[a]*d.z
   if(abs(den)<.0001)continue
   const t=(1.36-(u*dx[r]+v*dz[r]))/den
   if(t<.15||t>12)continue
   const across=abs((u+x*t)*dz[r]-(v+z*t)*dx[r]),high=o.y+d.y*t-b.y
   if(across>1.51||high<-.09||high>lift*2+.06)continue
   const storey=high<lift?0:1,part=b.joinery?.[slotFor('edge',storey,r)]
   const rise=high-lift*storey
   const open=part?.kind==='arch'||part?.open
   const solid=part&&!(open&&across<.59&&rise<2.16)&&!(part.kind==='rail'&&rise>1.06)&&part.kind!=='ladder'
   if(solid)block=min(block,t)
   if(edge&&(high<level*lift-.12||high>(level+1)*lift+.08))continue
   const penalty=part?0:edge?2+max(0,-d.y)*18:5
   offer(b,r,t,t+penalty+across*.22)
  }
  // For roof and upper-floor tools, the underside can also be targeted.
  const planes=[y]
  if(group==='roof'||group==='loft')planes.push(b.y+lift*(group==='roof'&&b.joinery?.loft?2:1))
  for(const height of planes){
   if(abs(d.y)<.0001)continue
   const t=(height-o.y)/d.y
   if(t<.15||t>12)continue
   const a=u+x*t,c=v+z*t,r=side(a,c),dist=max(abs(a),abs(c))
   if(dist>1.65)continue
   const priority=t+dist*.42+(dist>1.5?.45:0)
   offer(b,r,t,priority)
   if(edge&&abs(abs(a)-abs(c))<.09){
    const other=r%2?c>0?0:2:a>0?1:3
    offer(b,other,t,priority+abs(abs(a)-abs(c))+.01)
   }
  }
 }
 if(!hit||hit.t>block+.28)return null
 return edge?ownedEdge(builds,hit):hit
}
