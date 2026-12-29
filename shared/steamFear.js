import {places,floorY} from './steamLife.js'
import {Y0,plank,sheer,pacing,unwalled,standing} from './steamDeck.js'
import {chartDeck,wayTo} from './deckChart.js'
// What the passengers of a steamer do when somebody has a sword out. Where each
// of them has got to follows from the moment it began, so that everybody aboard
// sees the same person behind the same funnel, and the server knows it as well.
const {hypot,abs,max,atan2,floor,PI}=Math
export const boards=chartDeck({start:{x:5.75,z:plank.z,y:Y0},pacing,unwalled})
export const seated=new Set(['sit','dine'])
// Most get down. Some put their hands up. A good third run, and one in ten has
// something to say about it.
export const temper=p=>p.nerve<.3?'duck':p.nerve<.5?'hands':p.nerve<.88?'run':'brave'
// Where there is to run to, deck by deck: the two ends, as a rule.
const ends=[[[0,-20.2],[0,20.6]],[[0,-11.0],[0,14.2],[4.2,16.2],[-4.2,16.2]],[[3.4,11.9],[-3.4,11.9],[3.2,-9.9],[-3.2,-9.9]]]
const strides=3.4,stroll=1.25,kept=new Map()
const deckHeight=p=>p.l?floorY[p.l]:max(Y0,sheer(p.z))
export const spot=p=>({x:p.x,z:p.z,y:deckHeight(p),a:p.a})
function bolt(id,p,fear){
 const k=[id,p.i,p.key,fear.at].join();let w=kept.get(k);if(w!==undefined)return w
 const a=spot(p.place),far=ends[p.place.l].map(([x,z])=>[x,z,hypot(x-fear.x,z-fear.z)-hypot(x-a.x,z-a.z)*.45]).sort((u,v)=>v[2]-u[2])
 const [x,z]=far[p.nerve>.8&&far.length>2?1:0],s=((p.i*7)%5-2)*.55,t=((p.i*3)%4-1.5)*.5
 w=wayTo(boards,a,{x:x+s,z:z+t,y:a.y});if(w&&w.long<1.5)w=null
 if(kept.size>240)kept.delete(kept.keys().next().value);kept.set(k,w);return w
}
const along=(w,d)=>{let i=1;while(i<w.length-1&&w[i].at<d)i++;const a=w[i-1],b=w[i],f=max(0,Math.min(1,(d-a.at)/((b.at-a.at)||1)));return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,y:a.y+(b.y-a.y)*f,a:atan2(-(b.x-a.x),-(b.z-a.z))}}
// fear: {at, x, z, y, end}. p: one of the roster. Gives where they are, what
// they are doing, and how far they have run, or null for somebody who has not
// noticed yet, or has got over it.
export function whereabouts(id,p,fear,now){
 if(!fear||!p.place||now<fear.at)return null
 const a=spot(p.place),gap=hypot(a.x-fear.x,a.z-fear.z)+abs(a.y-fear.y)*2,late=.25+p.nerve*.7+gap*.05,t=now-fear.at-late;if(t<0)return null
 const kind=temper(p),low=seated.has(p.place.clip),up=fear.end?now-fear.end-1.5-p.luck*7:-1
 if(kind==='run'){
  const w=bolt(id,p,fear)
  if(w){
   const gone=Math.min(w.long,strides*t)
   if(up<=0){if(gone<w.long)return {...along(w,gone),do:'run',run:gone};const e=w.at(-1);return {x:e.x,z:e.z,y:e.y,a:along(w,w.long).a+PI,do:'crouch'}}
   // And back to where they were sitting, once it is over, as if nothing had been the matter.
   const left=gone-stroll*up;if(left<=0)return null
   const q=along(w,left);return {...q,a:q.a+PI,do:'walk',run:gone-left}
  }
 }
 if(up>0)return null
 return {...a,do:kind==='brave'&&!low?'shout':kind==='hands'&&!low?'surrender':low?'huddle':'crouch'}
}
