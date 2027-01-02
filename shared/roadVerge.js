// The game and the stage ask for the same 256 m patch of roadside posts.
// Only the ground outside the ditch decides whether there is a drop.
import {spans,roadLines,track,posts} from './roads.js'
import {lotCleared,lotExcluded,lotRevision} from './lots.js'
import {gameScope} from './gameScope.js'
import {reserveAt} from './reserves.js'
const {hypot,abs,floor,atan2}=Math
const tile=256,cache=new WeakMap()
const key=(i,j)=>i+2048*j
function sample(r,s){
 const [,,,l,y]=r
 let a=0,b=y.length-1
 while(b-a>1){const k=(a+b)>>1;if(r.S[k]<s)a=k;else b=k}
 const dx=l[b*2]-l[a*2],dz=l[b*2+1]-l[a*2+1],d=r.S[b]-r.S[a],t=(s-r.S[a])/d
 return {x:l[a*2]+t*dx,z:l[a*2+1]+t*dz,y:y[a]+t*(y[b]-y[a]),u:dx/d,v:dz/d}
}
export function forgetVerges(chart,under){
 const tiles=cache.get(chart.source||chart)
 if(!tiles)return
 for(const k of tiles.keys()){
  const j=Math.round(k/2048),i=k-2048*j
  if(under(i*tile,j*tile,tile))tiles.delete(k)
 }
}
function candidates(chart,i,j){
 const a=chart.source||chart,k=key(i,j)
 if(!cache.has(a))cache.set(a,new Map())
 const tiles=cache.get(a)
 if(tiles.has(k))return tiles.get(k)
 const inside=(x,z)=>floor(x/tile)===i&&floor(z/tile)===j
 const list=[]
 for(const s of spans(i*tile+128,j*tile+128,136)){
  if(!s.on||s.bridge||s.r<1.6)continue
  const r=roadLines[s.road]
  for(let at=Math.ceil(s.at/12)*12;at<s.at+s.long;at+=12){
   if(at<15||at>r.length_-15)continue
   const q=sample(r,at),l=sample(r,at-12),h=sample(r,at+12),turn=l.u*h.v-l.v*h.u
   for(const f of [-1,1]){
    const x=q.x+f*q.v*(s.r+.68),z=q.z-f*q.u*(s.r+.68)
    if(!inside(x,z))continue
    const low=a.height(x+q.v*f*4,z-q.u*f*4)
    if(turn*f<.16&&a.height(q.x,q.z)-low<1.8)continue
    if(track(x,z,.4)||reserveAt(x,z)||posts.some(p=>hypot(p[0]-x,p[1]-z)<4))continue
    list.push({x,z,y:chart.height(x,z),a:atan2(q.u,q.v)})
   }
  }
 }
 const entry={list,games:new WeakMap()}
 tiles.set(k,entry)
 return entry
}
// Only the ground survey is common to every save. A sheet may arrive
// after this bend is already on screen. Reuse the visible list (and
// its stage batch) when an unrelated sheet changes.
export function verge(chart,i,j){
 const {list,games}=candidates(chart,i,j)
 if(!list.length)return list
 const scope=gameScope()||chart
 let state=games.get(scope)
 if(state?.revision===lotRevision)return state.posts
 const posts=list.filter(q=>!lotCleared(q.x,q.z,.45)&&!lotExcluded(q.x,q.z,.45))
 if(!state||state.posts.length!==posts.length||posts.some((q,i)=>q!==state.posts[i])){
  state={posts}
  games.set(scope,state)
 }
 state.revision=lotRevision
 return state.posts
}
export function vergeBlocked(chart,x,z,y){
 if(!track(x,z,1.8))return false
 for(let u=floor((x-.4)/tile);u<=floor((x+.4)/tile);u++)for(let v=floor((z-.4)/tile);v<=floor((z+.4)/tile);v++){
  for(const q of verge(chart,u,v))if(y>=q.y-.5&&y<=q.y+.93&&abs(x-q.x)<.29&&hypot(x-q.x,z-q.z)<.29)return true
 }
 return false
}
