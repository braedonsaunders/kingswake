// Buildings that stand on floors somebody has laid. A deck, a stone foundation
// or a trestle carries whatever has no business with the soil: a cabin, a forge,
// a chest, a stall. All of it has to rest on floor of one height, and nothing
// that is fitted to those bays may be in its way.
import {plans,size} from './rules.js'
import {homes} from './homes.js'
import {pieces} from './carpentry.js'
import {works} from './works.js'
import {lift,line,floors,roofLevel} from './joinery.js'
import {doorway} from './foundation.js'
const {abs,min,max,ceil}=Math
// What digs, grows, grazes, floats or falls trees stays on the ground. A fire on
// a hearthstone and a pump through the boards do not mind a floor.
const earthbound=new Set(['mine','rootCellar','garden','wharf','harbour','slipway','coveredBridge','balcony','footpath','henHouse','pigsty','sheepfold','byre'])
export const mayStand=k=>k!=='deck'&&!earthbound.has(k)&&Object.hasOwn(plans,k)
// Boards on boards would fight over which is seen. A floor of its own lies on top.
export const above=k=>works[k]?.floor||homes[k]&&k!=='wall'?.05:.015
// Metres from the floor to the highest point of it.
export const tall=k=>homes[k]?.top??(pieces[k]?({canopy:3.7,window:2.6,arch:3.2,rail:1.1,trophy:2.2}[k]??3):max(.4,...(works[k]?.solids||[]).map(s=>s[4]))+(works[k]?.solids?.length>1?.9:.05))
// How far an eave or a doorstep may stand out over the edge of the floor.
const lip=.3
const overlap=(a,b)=>min(a[1],b[1])-max(a[0],b[0])
const span=(b,pad=0)=>{const [w,d]=size(b);return [[b.x-w/2+pad,b.x+w/2-pad],[b.z-d/2+pad,b.z+d/2-pad]]}
const bay=q=>[[q.x-1.5,q.x+1.5],[q.z-1.5,q.z+1.5]]
export function bearing(b,builds){
 const [X,Z]=span(b)
 return builds.filter(q=>q.kind==='deck'&&abs(q.x-b.x)<14&&abs(q.z-b.z)<14&&overlap(X,bay(q)[0])>.02&&overlap(Z,bay(q)[1])>.02)
}
const mats=n=>ceil((n-.6)/3)*3
// null: there is no floor here at all, and the ground is what counts.
export function stand(b,builds){
 if(!mayStand(b.kind))return null
 const decks=bearing(b,builds);if(!decks.length)return null
 const [X,Z]=span(b),[x,z]=span(b,lip)
 const y=decks.reduce((best,q)=>{const n=overlap(X,bay(q)[0])*overlap(Z,bay(q)[1]);return n>best[0]?[n,q.y]:best},[0,0])[1]
 const [w,d]=size(b),out={y:Math.round((y+above(b.kind))*1000)/1000,level:y,decks,error:''}
 const laid=decks.reduce((n,q)=>n+max(0,overlap(x,bay(q)[0]))*max(0,overlap(z,bay(q)[1])),0),need=max(0,x[1]-x[0])*max(0,z[1]-z[0])
 if(laid<need-.02)out.error='It needs '+mats(w)+' × '+mats(d)+' m of floor under all of it'
 else if(decks.some(q=>abs(q.y-y)>.03))out.error='The floor under it is not level'
 else if(decks.some(q=>!q.done))out.error='Finish the floor under it first'
 else for(const q of decks){const why=clash(b,q,q.joinery);if(why){out.error=why;break}
  if(q.furniture?.some(f=>abs(f.x-b.x)<(X[1]-X[0])/2+.1&&abs(f.z-b.z)<(Z[1]-Z[0])/2+.1)){out.error='Move the furniture out of the way first';break}}
 return out
}
// Anything fitted to one bay that this building would have to share its room with.
function clash(b,q,joinery){
 if(!joinery)return ''
 const [X,Z]=span(b,.08),top=tall(b.kind)
 for(const [slot,part] of Object.entries(joinery)){
  if(!part)continue
  if(/^e\d\d$/.test(slot)){
   if(+slot[1]*lift>top-.05)continue
   const r=(+slot[2]+(q.r||0))&3,dx=[0,1,0,-1][r],dz=[1,0,-1,0][r],px=q.x+dx*line,pz=q.z+dz*line
   const along=dx?overlap([q.z-1.5,q.z+1.5],Z):overlap([q.x-1.5,q.x+1.5],X)
   if(along>.05&&(dx?px>X[0]&&px<X[1]:pz>Z[0]&&pz<Z[1]))return 'There is a wall in the way'
  }else if(slot==='roof'){if(roofLevel(joinery)*lift<top)return 'It does not fit under the roof'}
  else{const n=floors.indexOf(slot);if(n>=0&&(part.kind==='stairs'&&!n||(n+1)*lift-.25<top))return part.kind==='stairs'?'The stairs are in the way':'It does not fit under the floor above'}
 }
 return ''
}
// Written on the plan itself before it is measured. Whoever sends one is asked
// nothing about it: the lake looks for the floor again.
export function restOn(b,builds,t){
 for(const k of ['on','floor','ledge','flaw'])delete b[k]
 const s=stand(b,builds);if(!s)return b
 b.on=true;b.floor=s.y;b.flaw=s.error;b.trestle=false;b.rise=0;delete b.tie;delete b.datum
 if(homes[b.kind]&&b.kind!=='wall'){
  const door=doorway(b,.22),under=s.decks.concat(builds).filter(q=>q.kind==='deck'&&q.done&&abs(q.x-door.x)<=1.5&&abs(q.z-door.z)<=1.5&&q.y<s.y+.1)
  b.ledge=max(-.55,t.height(door.x,door.z),...under.map(q=>q.y))
 }
 return b
}
// What stands on this bay, and what may still be fitted to the bay beneath it.
export const standingOn=(builds,q)=>builds.filter(b=>b.on&&abs(b.x-q.x)<14&&abs(b.z-q.z)<14&&abs(b.y-above(b.kind)-q.y)<.1&&overlap(span(b)[0],bay(q)[0])>.02&&overlap(span(b)[1],bay(q)[1])>.02)
export const refitError=(builds,q,joinery)=>{for(const b of standingOn(builds,q)){const why=clash(b,q,joinery);if(why)return 'The '+plans[b.kind].name.toLowerCase()+' stands in the way'}return ''}
// The nearest place round here where all of it rests on floor. Edges are lined up
// with the edges of the floor before anything else.
export function settleOn(b,builds,reach=3){
 const near=builds.filter(q=>q.kind==='deck'&&abs(q.x-b.x)<14+reach&&abs(q.z-b.z)<14+reach);if(!near.length)return null
 const [w,d]=size(b),fine=w<3.2&&d<3.2&&!pieces[b.kind],step=fine?.1:.5,round=n=>Math.round(n/step)*step
 const lines=(c,half,key)=>{const out=new Set([round(c)]);for(const q of near)for(const e of [q[key]-1.5,q[key]+1.5])for(const f of [e+half,e-half])if(abs(f-c)<=reach)out.add(round(f));for(let i=-reach;i<=reach+.01;i+=.5)out.add(round(c+i));return [...out]}
 const flush=(c,half,key)=>near.some(q=>abs(abs(c-half-q[key])-1.5)<.06||abs(abs(c+half-q[key])-1.5)<.06)
 const tries=[]
 for(const x of lines(b.x,w/2,'x'))for(const z of lines(b.z,d/2,'z')){const far=Math.hypot(x-b.x,z-b.z);if(far>reach)continue;tries.push([far-(flush(x,w/2,'x')?.35:0)-(flush(z,d/2,'z')?.35:0),x,z])}
 tries.sort((p,q)=>p[0]-q[0])
 for(const [,x,z] of tries){const s=stand({...b,x,z},near);if(s&&!s.error)return {x:Math.round(x*100)/100,z:Math.round(z*100)/100}}
 return null
}
// Put up by one pair of hands, at once: floors, loose timber work, chests, lamps.
export const handmade=b=>{
 const p=plans[b.kind];if(!p||b.kind==='camp')return false
 return b.kind==='deck'||b.kind==='wall'||!!pieces[b.kind]||p.w<=3.2&&p.d<=3.2&&(p.d<=1.2||Object.values(p.cost).reduce((n,k)=>n+k,0)<=6)
}
