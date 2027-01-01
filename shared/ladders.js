import {trackAt} from './mineWorks.js'
import {caveById} from './caves/index.js'
// Ladders are climbed, rung by rung, by whoever holds the stick forward. Both
// ends of the wire ask this where one stands, how high it goes and what is at
// the top of it, so that nobody is ever simply somewhere else.
import {at,doorway} from './foundation.js'
import {homes,lofts} from './homes.js'
import {structureCollision} from './rules.js'
import {nearbyGround,walkable} from './lakeside.js'
const {hypot,abs,max,min,atan2,sin,cos}=Math
export const pace={walk:1.9,run:2.8}
const facing=(b,u,v)=>{const o=at(b,0,0),p=at(b,u,v);return atan2(p.x-o.x,o.z-p.z)}
// Every ladder on one building, without saying yet how far down it reaches.
function rungs(b){
 const list=[]
 if(!b.done)return list
 const loft=Object.hasOwn(lofts,b.kind)&&lofts[b.kind]
 if(loft)list.push({b,e:'loft',...at(b,...loft.at),top:at(b,...loft.off),yaw:facing(b,...loft.face),y1:b.y+loft.y,...loft.back?{drop:2}:{y0:b.y}})
 if(b.ladder)list.push({b,e:'step',...at(b,0,homes[b.kind].d/2+1.14),top:doorway(b,.42),yaw:facing(b,0,-1),y1:b.y,drop:b.ladder})
 if(b.kind==='deck'&&b.joinery)for(let i=0;i<4;i++){
  const part=b.joinery['e0'+i];if(part?.kind!=='ladder')continue
  const side={...b,r:(b.r+i)%4};list.push({b,e:'e0'+i,...at(side,0,1.86),top:at(side,0,1.36),yaw:facing(side,0,-1),y1:b.y,drop:part.drop})
 }
 return list
}
// Where its foot is: the ground, somebody else's boards, or the lake.
function foot(l,chart,w,y){
 if(l.y0===undefined){
  const h=nearbyGround(chart,{y:min(y,l.y1-.8)},l.x,l.z,w);l.y0=h<-.59&&chart.water(l.x,l.z)?-.59:h
  if(l.y0<l.y1-l.drop-1||l.y1-l.y0<.7)return null
 }
 return l
}
function caveLadders(c){
 return (c?.ladders||[]).map(l=>({b:{id:'cave:'+c.id},e:l.id,x:c.x+l.at[0],z:c.z+l.at[2],top:{x:c.x+l.top[0],z:c.z+l.top[2]},yaw:l.yaw||0,y0:c.y+l.at[1],y1:c.y+l.top[1],cave:c.id}))
}
function tram(t,down){
 const p=trackAt(t,down?t.length:0)
 return {b:t,e:'track',x:t.x,z:t.z,y0:0,y1:t.length,yaw:atan2(p.dx,-p.dz),down}
}
export function rungOf(w,chart,q){
 // A rope hung from a vessel has no building at its foot. The server
 // puts a swimmer on it and either end drops them back in the lake.
 if(q?.rung?.e==='lee')return {...q.rung,x:q.x,z:q.z,yaw:q.yaw}
 if(q?.rung?.e==='track'){
  const t=w.mineRails?.find(t=>t.id===q.rung.id)
  return t?tram(t):null
 }
 if(q?.rung?.id?.startsWith?.('shaft:')){
  const l=w.shafts?.find(o=>o.id===q.rung.id)
  return l&&hypot(l.x-q.x,l.z-q.z)<.15?{...l,b:l,e:'shaft'}:null
 }
 if(q?.rung?.id?.startsWith?.('cave:')){
  const l=caveLadders(caveById.get(q.rung.id.slice(5))).find(o=>o.e===q.rung.e)
  return l&&hypot(l.x-q.x,l.z-q.z)<.15?Object.assign(l,{y0:q.rung.y0}):null
 }
 const b=q?.rung&&w.builds.find(b=>b.id===q.rung.id),l=b&&rungs(b).find(l=>l.e===q.rung.e)
 return l&&hypot(l.x-q.x,l.z-q.z)<.1?Object.assign(l,{y0:q.rung.y0}):null
}
const faced=(q,x,z)=>{const dx=x-q.x,dz=z-q.z,d=hypot(dx,dz);return q.yaw===undefined||d<.3||(dx*sin(q.yaw)-dz*cos(q.yaw))/d>.35}
// The ladder somebody is standing at, at its foot or over its top.
export function nearestLadder(w,chart,q){
 if(q.rung||q.row||q.deck||q.aboard||q.gang)return null
 let best=null,least=1e9
 for(const t of w.mineRails||[]){
  const e=trackAt(t,t.length),a=abs(q.y-t.y)>.6?9:hypot(t.x-q.x,t.z-q.z),b=abs(q.y-e.y)>.6?9:hypot(e.x-q.x,e.z-q.z)
  if(min(a,b)<min(1.35,least)){least=min(a,b);best=tram(t,b<a)}
 }
 for(const l of w.shafts||[]){
  const down=abs(q.y-l.y1)<.6&&hypot(l.top.x-q.x,l.top.z-q.z)<1.45
  const d=hypot(l.x-q.x,l.z-q.z),under=l.y0-q.y
  // The floor may have been dug away from under it: the lowest rungs are still in reach.
  if(!down&&(under<-.75||under>2.1||d>(under>.75?2.2:1.45))||d>=least||!faced(q,l.x,l.z))continue
  least=d;best={...l,b:l,e:'shaft',down}
 }
 for(const b of w.builds){
  if(!b.done||abs(b.x-q.x)>9||abs(b.z-q.z)>9||!b.ladder&&!b.joinery&&!Object.hasOwn(lofts,b.kind))continue
  for(const l of rungs(b)){
   const low=hypot(l.x-q.x,l.z-q.z),high=hypot(l.top.x-q.x,l.top.z-q.z)
   if(abs(q.y-l.y1)<.5&&(high<1.05||low<1.05)){
    // Down is for whoever looks at the hole, not for all who pass it.
    if(!faced(q,l.x,l.z))continue
    if(high<least&&foot(l,chart,w,q.y)){least=high;best={...l,down:true}}
   }else if(q.y<l.y1-.5&&low<1.3&&low<least&&(q.swim||faced(q,l.x+.45*sin(l.yaw),l.z-.45*cos(l.yaw)))&&foot(l,chart,w,q.y)&&q.y>l.y0-.9&&q.y<l.y0+.9&&!structureCollision(b,{...l.top,y:l.y1},.12)){least=low;best={...l,down:false}}
  }
 }
 if(q.cave)for(const l of caveLadders(caveById.get(q.cave))){
  const low=hypot(l.x-q.x,l.z-q.z),high=hypot(l.top.x-q.x,l.top.z-q.z)
  if(abs(q.y-l.y1)<.65&&(high<1.35||low<1.35)){
   if(faced(q,l.x,l.z)&&high<least){least=high;best={...l,down:true}}
  }else if(q.y<l.y1-.5&&low<1.55&&low<least&&q.y>l.y0-1&&q.y<l.y0+1.1){
   least=low;best={...l,down:false}
  }
 }
 return best
}
export const progress=q=>q.rung.at??q.y
export const ridePace=l=>l.e==='track'?7:l.hoist?5:0
export function mount(q,l){
 if(l.b?.freight)delete l.b.freight
 if(l.e==='track'){
  const {id,dx,dz,x,z,length}=l.b,at=l.down?length:0,p=trackAt(l.b,at)
  Object.assign(q,{x:p.x,z:p.z,y:p.y,swim:false,depth:0,rung:{id,e:l.e,at,x,z,dx,dz,y0:0,y1:length}})
  return q
 }
 Object.assign(q,{x:l.x,z:l.z,y:l.down?l.y1-.02:l.y0+.02,swim:false,depth:0,rung:{id:l.b.id,e:l.e,y0:l.y0,y1:l.y1}})
 return q
}
// Hand over hand. Says 'top' or 'foot' when there is no more of it that way.
export function climb(q,dy,l){
 const {y0,y1}=q.rung,y=progress(q)+dy,d=max(y0,min(y1,y))
 if(q.rung.e==='track'){
  const r=q.rung
  const t=l?.b,p=trackAt(t?.pts?t:{x:r.x,y:q.y,z:r.z,dx:r.dx,dz:r.dz},d)
  r.at=d;q.x=p.x;q.y=p.y;q.z=p.z
 }else q.y=d
 return dy>0&&y>=y1?'top':dy<0&&y<=y0?'foot':''
}
export function dismount(chart,w,q,l,end){
 delete q.rung
 if(l.e==='lee')return Object.assign(q,{y:-.59,swim:true,depth:0})
 if(l.e==='track')return q
 if(end==='top'){Object.assign(q,{x:l.top.x,z:l.top.z,y:l.y1,...(l.cave?{cave:l.cave}:{})});return q}
 q.y=l.y0;const p={...q};if(walkable(chart,p,q.x,q.z,w))Object.assign(q,p)
 return q
}
// Whoever loses their hold is found at the bottom.
export function letGo(q){
 if(!q?.rung)return false
 if(q.rung.e!=='track')q.y=q.rung.y0
 delete q.rung;return true
}
