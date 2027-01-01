// Positions stay in the hull's own frame even during fast passage.
import {form,hullPlan,stowage} from './hullDeck.js'
import {chartDeck,wayTo} from './deckChart.js'
import {hulls,gunAt} from './navy.js'
const {hypot,abs,sin,cos,PI}=Math
const decks=new Map()
export const runSpeed=6
export const battery=k=>k==='left'||k==='right'||k==='deck'
// Eye point for a gun station in the hull's local frame, clear of bow timber,
// catheads, bowsprit and broadside rails on every hull.
export function gunEye(hull,job,q,o){
 const h=hulls[hull],f=form(hull)
 if(job==='deck'){
  const bowRail=f.sheer(-1)+f.wall(-1)
  return [h.plant?0:.65,Math.max(bowRail+.95,h.plant?h.H+2.2:h.H+3.15),-h.L*.48]
 }
 const side=job==='left'?-1:1,z=o?.z??q.z,t=z/f.half
 // The raised bulwark on the flagship can hide the entire target.
 return [side*(h.B*.48-1.18),Math.max(q.y+1.29,f.sheer(t)+f.wall(t)+.26),z]
}
// Whether a deckhand at (x, z) stands in front of an aiming gunner.
export function blocksSight(sight,x,z){
 if(!sight)return false
 const vx=x-sight.x,vz=z-sight.z
 if(hypot(vx,vz)<1.85)return true
 const proj=vx*sight.dx+vz*sight.dz,perp=abs(vx*sight.dz-vz*sight.dx)
 return proj>-.35&&proj<9.5&&perp<1.25+Math.max(0,proj)*.55
}
export function crewDeck(hull){
 if(decks.has(hull))return decks.get(hull)
 const h=hulls[hull],{L,B}=h,d=hullPlan(hull),{stairs}=form(hull),stores=stowage(hull)
 const best=(x,z,l=0)=>d.spots.filter(o=>o.l===l).reduce((a,q)=>!a||hypot(q.x-x,q.z-z)<hypot(a.x-x,a.z-z)?q:a,null)
 const start=h.oared?best(0,L*.3):best(stairs.at(-1).x,L*.3+.4,1),posts=[]
 // A post has both an object to look at and somewhere reachable to stand.
 function post(job,x,z,l=0,yaw,at=best(x,z,l)){
  let u=x-at.x,v=z-at.z
  // On a narrow bow the forward gun is served from behind the crossbeam.
  if(hypot(u,v)>1.55){const k=1.1/hypot(u,v);u*=k;v*=k;x=at.x+u;z=at.z+v}
  posts.push({job,x,z,at,yaw:yaw??Math.atan2(u,-v),reach:1.65,i:posts.length})
 }
 for(const side of [-1,1])for(let i=0;i<h.guns;i++){
  post(side<0?'left':'right',side*(B*.48-(B<4.5?1.1:.45)),gunAt(h,i),0,side*PI/2,best(side*Math.max(.35,B*.48-1.5),gunAt(h,i)))
 }
 // Face along the sheet and out over the bow. Looking straight at the
 // mast from the foot of it fills the trimmer's whole view with wood.
 if(!h.steam)for(const [m] of h.masts){
  const l=m>.3?1:0,at=best(0,m*L,l)
  post('trim',0,m*L,l,at.x<0?-.84:.84,at)
 }
 post('wheel',0,L*(h.oared?.27:.38),h.oared?0:1)
 post('mend',d.chest.x,d.chest.z,h.oared?0:1)
 post('bail',0,stores.hole*L)
 post('watch',-B*.24,-L*.26,0,0)
 if(!h.oared)post('deck',0,-L*.395,0,0)
 // A post points at the thing in use. A place is where a pair of feet goes.
 const places=posts.map(({job,i,yaw,at:{x,y,z}})=>({place:job+i,x,y,z,yaw,kind:job}))
 // Build the walking chart only when a hand actually needs a route.
 let chart
 const way=(from,to)=>wayTo(chart??=chartDeck(d),from,to)
 const plan={B,start,posts,pacing:d.pacing,places,way}
 decks.set(hull,plan);return plan
}
export const inReach=(q,o)=>abs(o.at.y-q.y)<.83&&hypot(o.x-q.x,o.z-q.z)<=o.reach
export function facingPost(deck,q,yaw){
 let best=null,score=Infinity
 for(const o of deck.posts){
  if(!inReach(q,o))continue
  const dx=o.x-q.x,dz=o.z-q.z,d=hypot(dx,dz),dot=(dx*sin(yaw)-dz*cos(yaw))/(d||1)
  if(dot<.1&&d>.43)continue
  const cost=d/o.reach-dot*.94
  if(cost<score){best=o;score=cost}
 }
 return best
}
