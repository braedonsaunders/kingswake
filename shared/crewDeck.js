// Positions stay in the hull's own frame even during fast passage.
import {form,hullPlan,stowage} from './hullDeck.js'
import {hulls,gunAt} from './navy.js'
const {hypot,abs,sin,cos,PI}=Math
const decks=new Map()
export const runSpeed=6
export const battery=k=>k==='left'||k==='right'||k==='deck'
export function crewDeck(hull){
 if(decks.has(hull))return decks.get(hull)
 const h=hulls[hull],{L,B}=h,d=hullPlan(hull),{stairs}=form(hull),stores=stowage(hull)
 const best=(x,z,l=0)=>d.spots.filter(o=>o.l===l).reduce((a,q)=>!a||hypot(q.x-x,q.z-z)<hypot(a.x-x,a.z-z)?q:a,null)
 const start=best(stairs.at(-1).x,L*.3+.4,1),posts=[]
 // A post has both an object to look at and somewhere reachable to stand.
 function post(job,x,z,l=0,yaw,at=best(x,z,l)){
  let u=x-at.x,v=z-at.z
  // On a narrow bow the forward gun is served from behind the crossbeam.
  if(hypot(u,v)>1.55){const k=1.1/hypot(u,v);u*=k;v*=k;x=at.x+u;z=at.z+v}
  posts.push({job,x,z,at,yaw:yaw??Math.atan2(u,-v),reach:1.65,i:posts.length})
 }
 for(const side of [-1,1])for(let i=0;i<h.guns;i++){
  post(side<0?'left':'right',side*(B*.48-.45),gunAt(h,i),0,side*PI/2,best(side*Math.max(.35,B*.48-1.5),gunAt(h,i)))
 }
 if(!h.steam)for(const [m] of h.masts)post('trim',0,m*L,m>.3?1:0)
 post('wheel',0,L*.38,1)
 post('mend',d.chest.x,d.chest.z,1)
 post('bail',0,stores.hole*L)
 post('watch',-B*.24,-L*.26,0,0)
 post('deck',0,-L*.395,0,0)
 const plan={B,start,posts,pacing:d.pacing}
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
