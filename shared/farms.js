import {yardClearance} from './backlots.js'
import {inCroft} from './countryFields.js'
// What stands on the clay plain: the farms along the roads, the rails between
// the lots, and whatever is out in the fields. One lot looks after itself, its
// west line and its near end. The country decides where any of it may stand.
import {lotAt,lotLine,wide,deep,frontageGap,mown} from './farmland.js'
import {seedAt} from './grove.js'
import {reserveAt} from './reserves.js'
import {siteCleared} from './sites.js'
import {clearings} from './clearings.js'
import {lotCleared,lotRevision} from './lots.js'
import {gameScope} from './gameScope.js'
import {track} from './roads.js'
const {floor,abs,sin,cos,PI,hypot,min,max}=Math
const roll=(i,j,k)=>seedAt(i*7+k*131,j*11-k*59)/4294967296
const field=(c,x,z)=>c.country.kind(x,z)===5

// --- the farm itself ------------------------------------------------------------
// Around the middle of the yard, +z towards the road. m mirrors the arrangement
// but never the buildings.
export const plots={
 house:{x:-11.5,z:7.5,w:9,d:7},
 barn:{x:11.5,z:-9,w:13.4,d:9.4},
 shed:{x:-15.5,z:-10.5,w:4.6,d:3.8},
 oven:{x:-4.5,z:-13.5,w:2.4,d:2.8},
 well:{x:.6,z:3.6,w:1.7,d:1.7}
}
const books=new WeakMap()
// Laid out again if more of the survey has arrived since.
const book=chart=>{let b=books.get(chart);const stamp=chart.country?.stamp;if(!b||b.stamp!==stamp)books.set(chart,b={stamp,homes:new Map(),lots:new Map()});return b}
const key=(i,j)=>(i+2048)*4096+j+2048
export function homeAt(chart,i,j){
 const homes=book(chart).homes,k=key(i,j)
 let h=homes.get(k)
 if(h!==undefined)return h
 homes.set(k,h=settle(chart,i,j));return h
}
// The old brook banks ran through these two lots, and nobody farms them. A
// farm that turned up now could land on somebody's camp.
const empty=new Set(['-12.-39','-140.-29'])
function settle(chart,i,j){
 if(!chart.country||roll(i,j,1)>.5||empty.has(i+'.'+j))return null
 const f=(j&1)===0?1:-1,road=deep*(f>0?j:j+1),z0=road+f*33,u0=.34+.32*roll(i,j,2)
 const a=f>0?PI:0,c=cos(a),s=sin(a),m=roll(i,j,3)<.5?1:-1,lie=chart.raw||chart.height
 // Where a farm may stand was settled on the older, smoother survey, and
 // the families stay. The buildings are set down on the ground as it is.
 const was=chart.rawBeforeLaser||lie
 // Try the lot's usual spot first; if a road touches a building, shift the yard
 // aside within the same lot instead of dropping the farm.
 const place=(x,z,checkRoad,level,shift=false)=>{
  if(!field(chart,x,z)||!shift&&!field(chart,x,road))return null
  for(const p of chart.ports)if(hypot(p.landX-x,p.landZ-z)<(p.kind==='capital'?700:430))return null
  for(const c of Object.values(chart.clearings||clearings))if(hypot(c[0]-x,c[1]-z)<95)return null
  if(reserveAt(x,z)||siteCleared(x,z,60))return null
  let grown=0
  for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){const X=x+u*12,Z=z+v*12;if(chart.country.still(X,Z)!==null||was(X,Z)<.9)return null;grown+=field(chart,X,Z)}
  if(grown<(shift?12:21))return null
  const at=(u,v)=>({x:x+c*u+s*v,z:z-s*u+c*v}),parts={}
  let onRoad=false,uneven=false
  for(const [id,p] of Object.entries(plots)){
   const q=at(m*p.x,p.z);let low=1e9,high=-1e9
   if(track(q.x,q.z,hypot(p.w,p.d)/2+2)){if(checkRoad)return 'road';onRoad=true}
   const most=id==='house'?1:.75
   let bottom=1e9,top=-1e9
   for(const u of [-1,0,1])for(const v of [-1,0,1]){const y=was(q.x+u*p.w/2,q.z+v*p.d/2);low=min(low,y);high=max(high,y)}
   if(high-low>most)return null
   for(const u of [-1,0,1])for(const v of [-1,0,1]){const y=lie(q.x+u*p.w/2,q.z+v*p.d/2);bottom=min(bottom,y);top=max(top,y)}
   if(top-bottom>most){if(level)return 'slope';uneven=true}
   high=top
   parts[id]={id,x:q.x,z:q.z,y:high+(id==='house'?.32:id==='barn'?.12:.02),w:p.w,d:p.d}
  }
  // The house steps have to reach the ground.
  const house=parts.house,foot=at(m*plots.house.x,plots.house.z+6.1),least=lie(foot.x,foot.z)+1.3
  if(house.y>least){if(level)return 'slope';uneven=true}
  house.y=min(house.y,least)
  return onRoad?'road':{x,z,at,parts,uneven}
 }
 // Elsewhere in the same lot, along the concession road first and then
 // deeper in if the track runs parallel.
 function aside(level){
  for(const dz of [0,16,32,48,64,80,96,112]){
   const z=z0+f*dz
   for(const du of [0,.08,-.08,.16,-.16,.24,-.24,.32,-.32,.4,-.4]){
    const u=u0+du
    if(u<.22||u>.78||(!dz&&!du))continue
    const hit=place(lotLine(i+u,z),z,true,level)
    if(hit&&typeof hit!=='string')return hit
   }
  }
  return null
 }
 let placed=place(lotLine(i+u0,z0),z0,false)
 if(placed==='road'){
  placed=aside(false)
  // At a narrow headland, try the gaps between the usual pitches.
  for(let d=28;!placed&&d<=145;d+=4){
   const z=road+f*d
   for(let u=.2;u<=.8;u+=.025){
    const hit=place(lotLine(i+u,z),z,true,false,true)
    if(hit&&typeof hit!=='string'){placed=hit;break}
   }
  }
 }
 // A ledge the old survey never saw moves the yard off it, if the lot has room.
 if(placed?.uneven)placed=aside(true)||placed
 if(!placed)return null
 const {x,z,at,parts}=placed
 const id='farm'+i+'.'+j,pens=[]
 // Behind the windbreak, on the same concession. Check the whole field
 // before placing it. The farmer and children use the front of the barn.
 for(const [k,kind] of ['byre','pigsty','sheepfold'].entries()){
  for(const [dx,dz] of [[(k-1)*15,-41],[0,-41],[-15,-41],[15,-41],[-31*m,-10],[-31*m,7],[31*m,10],[31*m,-13],[-31*m,-30],[31*m,-30]]){
   const p=at(dx,dz)
   if(pens.some(o=>abs(o.x-p.x)<14&&abs(o.z-p.z)<16)||siteCleared(p.x,p.z,12)||track(p.x,p.z,9))continue
   let dry=true
   for(let u=-6;u<=6;u+=2)for(let v=-6;v<=6;v+=2)
    if(was(p.x+u,p.z+v)<.7||chart.country.still(p.x+u,p.z+v)!==null)dry=false
   // A gate down by the water line stops nobody.
   const y=chart.height(p.x,p.z+c*5.72)
   if(!dry||y<.45)continue
   pens.push({kind,...p,y,id:id+'.'+kind,a})
   break
  }
 }
 return {id,pens,i,j,x,z,y:chart.height(x,z),a,c,s,m,f,road,look:floor(roll(i,j,4)*4),seed:seedAt(i,j)>>>4,parts,at}
}
export const homeNear=(chart,x,z)=>{const l=lotAt(x,z);return homeAt(chart,l.i,l.j)}
// The farm whose yard this is. Nothing is sown there and no tree comes up.
export function yardAt(chart,x,z,pad=0){
 if(!chart.country)return null
 const gap=frontageGap(z);if(gap>200+pad)return null
 const h=homeNear(chart,x,z);if(!h)return null
 const u=h.c*(x-h.x)-h.s*(z-h.z),v=h.s*(x-h.x)+h.c*(z-h.z)
 if(v<-30||abs(u)>23)return h.pens.some(p=>abs(x-p.x)<6.4+pad&&abs(z-p.z)<6.5+pad)?h:null
 // The lane up from the road is kept clear too, however far back the house is.
 return abs(u)<23+pad&&v>-20-pad&&v<27+pad||abs(u)<3.4+pad&&v>0&&v<abs(h.z-h.road)+1?h:null
}
// Elms by the house, and spruces where the wind comes from.
export function planted(chart,x,z){
 const gap=frontageGap(z);if(gap<4||gap>185)return 0
 const h=homeNear(chart,x,z);if(!h)return 0
 const u=(h.c*(x-h.x)-h.s*(z-h.z))*h.m,v=h.s*(x-h.x)+h.c*(z-h.z)
 if(v<-23&&v>-32&&abs(u)<26)return 3
 return v>19&&v<27&&u<-6&&u>-23?14:0
}

// --- the lines and the fields -------------------------------------------------------
export const panel=2.9,sway=.4
const wet=(chart,x,z)=>chart.country.still(x,z)!==null
// Everything one lot has, worked out once: rails as [x,z,y,angle,length,kind,tilt]
// and things as [kind,x,z,y,angle,size].
function fieldSurvey(chart,i,j){
 const lots=book(chart).lots,k=key(i,j)
 let l=lots.get(k)
 if(l)return l
 if(lots.size>240)lots.delete(lots.keys().next().value)
 const z0=j*deep,mid=lotAt(lotLine(i+.5,z0+deep/2),z0+deep/2)
 l={i,j,crop:mid.crop,mown:mown(mid),across:mid.across,rails:[],things:[],home:homeAt(chart,i,j)}
 lots.set(k,l)
 if(!chart.country)return l
 let any=false
 for(let a=0;a<4&&!any;a++)for(let b=0;b<9;b++)if(field(chart,lotLine(i+a/3,z0+b*deep/8),z0+b*deep/8)){any=true;break}
 if(!any)return l
 const clear=(x,z,pad)=>{for(const p of chart.ports)if(hypot(p.landX-x,p.landZ-z)<(p.kind==='capital'?520:265))return false;return !siteCleared(x,z,pad)}
 const fence=(n,point,seed,kind)=>{
  let last=null
  for(let q=0;q<=n;q++){
   const [x,z]=point(q),ok=field(chart,x,z)&&!wet(chart,x,z)&&chart.height(x,z)>.5
   if(ok&&last){
    const r=roll(i*3+seed,j*5+q,7),mx=(x+last[0])/2,mz=(z+last[1])/2,dx=x-last[0],dz=z-last[1]
    // Leave a gap where a path to a roadside stop crosses the fence.
    if(r>.035&&!yardGate(chart,mx,mz)&&!track(mx,mz,1.9)&&(q%24||clear(mx,mz,6))&&(l.free??=clear(mx,mz,6))&&!siteCleared(mx,mz,panel/2)?.way)l.rails.push([mx,mz,(chart.height(x,z)+last[2])/2,Math.atan2(dx,dz)-PI/2,hypot(dx,dz),r<.09?'down':kind,(chart.height(x,z)-last[2])/hypot(dx,dz)])
   }
   last=ok?[x,z,chart.height(x,z)]:null
  }
 }
 const kind=roll(i,j,8)
 const side=(j&1)===0?[4.6,0]:[0,4.6],long=floor((deep-4.6)/panel)
 if(kind<.68)fence(long,q=>{const z=z0+side[0]+q*panel;return [lotLine(i,z)+(q%2?sway:-sway),z]},1,'snake')
 // Along the road there is one on either side. In the middle of nowhere, one will do.
 for(const f of (j&1)===0?[-1,1]:[0]){
  if(roll(i,j,f?11+f:13)>(f?.74:.5))continue
  const n=floor(wide/panel);fence(n,q=>{const z=z0+f*4.6+(q%2?sway:-sway);return [lotLine(i,z)+q*(wide/n),z]},f?3+f:2,'snake')
 }
 // Out in the field.
 const put=(what,x,z,a,s=1)=>{
  if(!field(chart,x,z)||wet(chart,x,z)||!(chart.height(x,z)>.6)||yardAt(chart,x,z,5)||frontageGap(z)<=7||track(x,z,3))return
  // A restored yard can cover an old stook. Keep its slot empty so a saved
  // harvest still refers to the same bundles farther along the field.
  l.things.push(siteCleared(x,z,girth[what]*s,true)?[]:[what,x,z,chart.height(x,z),a,s])
 }
 const grid=(what,U,V,o,skip=0)=>{for(let u=1;u<floor(wide/U);u++)for(let v=1;v<floor(deep/V);v++){const r=roll(i*97+u,j*89+v,21);if(r<skip)continue;const z=z0+(v+.5*(u%2)*o+.28*(r-.5))*V;put(what,lotLine(i,z)+(u+.3*(roll(u+i,v+j,22)-.5))*U,z,r*6.28,.88+.24*r)}}
 if(clear(lotLine(i+.5,z0+deep/2),z0+deep/2,0)){
  if(l.crop===0)grid('stook',14,17,1,.1)
  if(l.mown)grid('cock',21,24,1,.12)
  const spot=(what,k,a=roll(i,j,k)*6.28)=>{const z=z0+deep*(.3+.4*roll(i,j,k+1));put(what,lotLine(i+.3+.4*roll(i,j,k+2),z),z,a)}
  if(l.crop===1&&roll(i,j,30)<.5)spot('scarecrow',31)
  if(l.crop===4&&roll(i,j,34)<.5)spot('plough',35,mid.across?0:PI/2)
  if((l.crop===0||l.mown)&&roll(i,j,38)<.42)spot('wagon',39)
  if(l.crop===2&&roll(i,j,42)<.6){const z=z0+(side[0]?deep-9:9);for(let q=0;q<4;q++)put('skep',lotLine(i+.42,z)+q*1.5,z,0)}
  // Every spring the frost brings up more. Every spring they go on the same heap.
  if(roll(i,j,46)<.5){const z=z0+(side[0]?deep-7:7);put('stones',lotLine(i,z)+6,z,roll(i,j,47)*6)}
 }
 return l
}
// Leave the slot of a hidden sheaf empty. A saved harvest on either
// side of a newly surveyed path must still refer to the same bundles.
const screenings=new WeakMap()
export function lotHas(chart,i,j){
 const base=fieldSurvey(chart,i,j)
 if(!base.rails.length&&!base.things.length)return base
 let scopes=screenings.get(base)
 if(!scopes)screenings.set(base,scopes=new WeakMap())
 const scope=gameScope()||chart,old=scopes.get(scope)
 if(old?.revision===lotRevision)return old.visible
 const rails=base.rails.filter(([x,z])=>!lotCleared(x,z,1.93)&&!yardClearance(x,z,1.93))
 const things=base.things.map(t=>{
  if(!t.length)return t
  const r=girth[t[0]]*t[5]+.36
  return lotCleared(t[1],t[2],r)||yardClearance(t[1],t[2],r)||inCroft(chart,t[1],t[2],r,true)?null:t
 })
 const visible=old&&rails.length===old.visible.rails.length&&rails.every((r,n)=>old.visible.rails[n]===r)&&
  things.every((t,n)=>t?t===old.visible.things[n]:!old.visible.things[n].length)?
  old.visible:{...base,rails,things:things.map(t=>t||[])}
 scopes.set(scope,{visible,revision:lotRevision})
 return visible
}
// The way in from the road.
function yardGate(chart,x,z){const gap=frontageGap(z);if(gap<3||gap>7)return false;const h=homeNear(chart,x,z);return !!h&&abs(h.c*(x-h.x)-h.s*(z-h.z))<3.4}

// The gallery along the front of a house: how deep, and where its rail runs.
export const gallery={from:3.3,to:4.93,half:4.3,step:5.95}
const galleryRail=(u,v,r)=>v>gallery.to-.12-r&&v<gallery.to+r&&abs(u)>1.0+r&&abs(u)<gallery.half+r||abs(abs(u)-gallery.half+.06)<.07+r&&v>gallery.from&&v<gallery.to
const girth={stook:.62,cock:1.15,scarecrow:.2,plough:.7,wagon:1.25,skep:.34,stones:1.5}
// --- walking about in it --------------------------------------------------------
const box=(u,v,x,z,w,d,r)=>abs(u-x)<w/2+r&&abs(v-z)<d/2+r
// Walls of the barn round its open doors, in its own frame.
const walls=[[-6.7+.1,0,.2,9.4],[6.7-.1,0,.2,9.4],[-4.25,4.6,4.9,.2],[4.25,4.6,4.9,.2],[-3.78,-4.6,5.85,.2],[3.78,-4.6,5.85,.2],[-4.9,-1.35,3.4,6.5],[4.95,-2.6,.12,4],[2.9,-.62,.12,.12],[2.9,-4.5,.12,.12]]
export function farmBlocked(chart,x,z,y,w){
 if(!chart.country||y<.4)return false
 const l=lotAt(x,z),R=.2
 const h=homeAt(chart,l.i,l.j)
 if(h&&h.pens.some(b=>abs(x-b.x)<6.21&&abs(z-b.z)<5.2))return true
 if(h&&abs(x-h.x)<32&&abs(z-h.z)<32){
  for(const p of Object.values(h.parts)){
   const dx=x-p.x,dz=z-p.z,u=h.c*dx-h.s*dz,v=h.s*dx+h.c*dz
   if(abs(u)>p.w/2+1||abs(v)>p.d/2+3||y>p.y+3.2)continue
   if(p.id==='barn'){for(const [a,b,W,D] of walls)if(box(u,v,a,b,W,D,R))return true}
   else if(p.id==='well'){if(hypot(u,v)<.78+R)return true}
   else if(p.id==='house'){if(box(u,v,0,0,p.w,6.9,R)||y>p.y-.9&&galleryRail(u,v,R*.6))return true}
   else if(box(u,v,0,0,p.w,p.d,R))return true
  }
 }
 // The lines are only ever near the edges of a lot.
 const to=min(l.u,1-l.u)*wide,end=min(l.v,1-l.v)*deep
 const far=l.u>.5?1:0,down=l.v>.5?1:0
 if(to<1.2&&rail(lotHas(chart,l.i+far,l.j),x,z,w)||end<6&&rail(lotHas(chart,l.i,l.j+down),x,z,w)||end<6&&to<4&&rail(lotHas(chart,l.i+far,l.j+down),x,z,w))return true
 const all=lotHas(chart,l.i,l.j).things
 for(let k=0;k<all.length;k++){if(!all[k].length)continue;const [what,X,Z,Y,a,s]=all[k],r=girth[what]*s+R;if((X-x)**2+(Z-z)**2<r*r&&y<Y+1.6&&!taken(w,X,Z)&&!fetched(w,l.i,l.j,k))return true}
 return false
}
function rail(l,x,z,w){
 for(const [X,Z,Y,a,L,kind] of l.rails){
  const dx=x-X,dz=z-Z;if(dx*dx+dz*dz>4||kind==='down')continue
  const c=cos(a),s=sin(a);if(abs(c*dx-s*dz)<L/2+.12&&abs(s*dx+c*dz)<.3&&!taken(w,X,Z))return true
 }
 return false
}
// What somebody has carried in is no longer out there. Tomorrow there is more.
export function fetched(w,i,j,k){
 if(!w?.farms)return false
 for(let q=i-1;q<=i+1;q++)if(w.farms['farm'+q+'.'+j]?.gone.includes(i+':'+k))return true
 return false
}
// Whoever builds here has the rails down first.
export const taken=(w,x,z)=>{if(w)for(const b of w.builds)if(abs(b.x-x)<11&&abs(b.z-z)<11)return true;return false}
// The threshing floor and the gallery of the house are a step up.
export function farmFloor(chart,x,z,y){
 if(!chart.country||frontageGap(z)>170)return -Infinity
 const h=homeNear(chart,x,z);if(!h)return -Infinity
 let top=-Infinity
 const b=h.parts.barn,dx=x-b.x,dz=z-b.z,u=h.c*dx-h.s*dz,v=h.s*dx+h.c*dz
 if(abs(u)<6.7&&abs(v)<4.7)top=b.y
 else if(abs(u)<1.9&&v>=4.7&&v<7.2)top=b.y-(v-4.7)/2.5*.5
 const o=h.parts.house,X=x-o.x,Z=z-o.z,U=h.c*X-h.s*Z,V=h.s*X+h.c*Z
 if(abs(U)<gallery.half&&V>gallery.from-.6&&V<gallery.to)top=max(top,o.y-.01)
 else if(abs(U)<.98&&V>=gallery.to&&V<gallery.step)top=max(top,o.y-(V-gallery.to)/(gallery.step-gallery.to)*.72)
 return top<=y+.7?top:-Infinity
}
