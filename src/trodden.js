import {texture,uniform} from 'three/tsl'
// Ground that people live on. One soft map of where it has been walked bare,
// a metre to the texel, read by the earth itself and by whatever grows there.
import * as T from 'three'
import {cartBend} from './roads.js'
import {track} from '../shared/roads.js'
import {feet} from '../shared/holds.js'
import {roleOf} from '../shared/works.js'
import {size} from '../shared/rules.js'
const {W,R}=feet,{max,min,abs,hypot,floor}=Math
const data=new Uint8Array(W*W),map=new T.DataTexture(data,W,W,T.RedFormat);map.magFilter=map.minFilter=T.LinearFilter;map.unpackAlignment=1;map.needsUpdate=true
const trodden={treadMap:{value:map},treadAt:{value:new T.Vector4(1e6,1e6,1/W,0)}}
let home=null,owner=''
export const tread={revision:0,cells:new Set()}
const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
// `worn` holds a level from 1 to 7 for every metre somebody crosses often.
export function wearIn(h,worn,builds){
 home={x:h.x,z:h.z,s:1};owner='hold';data.fill(0)
 const put=(i,j,v)=>{if(i<1||j<1||i>=W-1||j>=W-1)return;const k=i+j*W,n=floor(v*255);if(data[k]<n)data[k]=n}
 for(const id in worn){const i=id%W,j=(id-i)/W,v=.3+.7*worn[id]/7;put(i,j,v);const s=v*.66,c=v*.42;put(i+1,j,s);put(i-1,j,s);put(i,j+1,s);put(i,j-1,s);put(i+1,j+1,c);put(i-1,j-1,c);put(i+1,j-1,c);put(i-1,j+1,c)}
 // Round every door and every yard the ground is bare from the first day.
 for(const b of builds){
  if(!b.done||!roleOf(b)||b.kind==='garden')continue
  const drawn=b.kind==='room',[w,d]=drawn?[b.w,b.d]:size(b),fire=b.kind==='camp',a=w/2,e=d/2,pad=fire?1.6:b.kind==='footpath'?-.25:b.kind==='lamp'?.2:.35,fade=fire?3.2:b.kind==='footpath'?.88:1.9,f=drawn?[Math.round(Math.sin(b.doors[0]?.a||0)),Math.round(Math.cos(b.doors[0]?.a||0))]:[[0,1],[1,0],[0,-1],[-1,0]][b.r&3],home_=drawn||roleOf(b).beds||b.kind==='tavern'
  const x0=b.x-h.x+R,z0=b.z-h.z+R,r=Math.ceil(max(a,e)+pad+fade+2)
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
   const X=Math.round(x0+i),Z=Math.round(z0+j),dx=X-x0,dz=Z-z0
   let q=fire?hypot(dx,dz)-3.4:hypot(max(0,abs(dx)-a),max(0,abs(dz)-e))
   // The doorstep gets most of it, the back wall least.
   if(home_)q+=max(0,1.4-(dx*f[0]+dz*f[1])/(f[0]?a:e)*1.4)*.8
   put(X,Z,smooth(1-(q-pad)/fade)*.9)
  }
 }
 trodden.treadAt.value.set(h.x,h.z,1/W,1);map.needsUpdate=true
 index()
}
function index(){
 const {x,z,s}=home
 tread.cells.clear();for(let j=0;j<W;j+=8)for(let i=0;i<W;i+=8){let any=false;for(let v=j;v<min(W,j+8)&&!any;v++)for(let u=i;u<min(W,i+8);u++)if(data[u+v*W]>110){any=true;break}
  if(any)for(const [u,v] of [[i,j],[i+7,j],[i,j+7],[i+7,j+7]])tread.cells.add(floor((x+(u-R)*s)/32)+8192*floor((z+(v-R)*s)/32))}
 tread.revision++
}
export function overgrow(){if(!home)return;home=null;owner='';trodden.treadAt.value.w=0;tread.cells.clear();tread.revision++}
// The edges of an old town: bare earth round the houses that stand off the
// paving, and the paths from door to door. A hold of one's own comes first.
export function wearTown(d){
 const key=d?.lanes.length?'town:'+d.port.id:''
 if(owner==='hold'||owner===key)return
 if(!key){if(!owner.startsWith('farm'))overgrow();return}
 const homes=d.lots.filter(l=>l.use==='outskirts')
 // The texture is aligned with the lake. Bounds taken along the streets
 // clip the outer rows in towns whose quays run on a diagonal.
 const extents=homes.map(l=>d.world(l.x,l.z))
 for(const p of d.decks)if(p.type==='trail')extents.push(d.world(p.x,p.back))
 for(const [x,z,u,v] of d.lanes)extents.push(d.world(x,z),d.world(u,v))
 const x=extents.map(o=>o.x),z=extents.map(o=>o.z)
 const c={x:(min(...x)+max(...x))/2,z:(min(...z)+max(...z))/2}
 const s=max(.55,(max(max(...x)-min(...x),max(...z)-min(...z))+36)/W)
 home={x:Math.round(c.x),z:Math.round(c.z),s,town:d};owner=key;data.fill(0)
 const spot=(X,Z,r,v,fade=1.5)=>{
  const u=(X-home.x)/s+R,w=(Z-home.z)/s+R,n=Math.ceil((r+fade)/s)+1
  for(let j=floor(w)-n;j<=floor(w)+n;j++)for(let i=floor(u)-n;i<=floor(u)+n;i++){
   if(i<1||j<1||i>=W-1||j>=W-1)continue
   const q=floor(smooth(1-(hypot(i-u,j-w)*s-r)/fade)*v*255),k=i+j*W;if(data[k]<q)data[k]=q
  }
 }
 for(const [ax,az,bx,bz] of d.lanes){const l=hypot(bx-ax,bz-az),n=Math.ceil(l/.8)
  for(let i=0;i<=n;i++){const t=i/n,o=.55*Math.sin(t*l*.31+ax)*min(1,t*4,(1-t)*4),p=d.world(ax+(bx-ax)*t+(bz-az)/l*o,az+(bz-az)*t-(bx-ax)/l*o);spot(p.x,p.z,.38+.15*Math.cos(i*.33+az),1,1.37+s*.34)}}
 // No scrub through the flags up to the grindstone.
 if(d.port.id==='ash')for(let i=0;i<16;i++){
  const p=d.world(25+.17*Math.max(0,i-9),-20-i*.78)
  spot(p.x,p.z,.99,1,1.37)
 }
 // Stray feet wear the ground as they cut in from either side of
 // the last tread. Thin patches run along the base of each kerb.
 for(const p of d.decks)if(p.type==='trail'&&!p.cross){
  for(let i=0;i<9;i++){
   const u=d.world(p.x+.24*Math.sin(i*.7),p.back-i*.59)
   spot(u.x,u.z,1.12-i*.107,.92-i*.071,1.88)
  }
  for(const f of [-1,1])for(let i=0;i<p.d;i++){
   const t=i*.97+p.x
   const q=d.world(p.x+f*(p.w/2+.41+.46*Math.sin(t)),p.back+i)
   spot(q.x,q.z,.46,.66+.22*Math.cos(t*1.11),1.83)
   if(i%4===0){
    const w=d.world(p.x+f*(p.w/2+1.58+.61*Math.cos(t)),p.back+i)
    spot(w.x,w.z,.4,.67,1.66)
   }
  }
 }
 for(const l of homes){
  const ca=Math.cos(l.a),sa=Math.sin(l.a),at=(u,v)=>d.world(l.x+ca*u+sa*v,l.z-sa*u+ca*v),a=l.w/2,e=l.d/2
  // The door opens onto the lane, while the corners and the back
  // are softer, broken by feet fetching washing, wood and water.
  for(const v of [.38,1.02,1.52]){const q=at(0,e+v);spot(q.x,q.z,.69,1,1.23)}
  for(let u=-a;u<=a+.01;u+=a/4){
   const k=Math.sin(l.x+u*1.53)
   let p=at(u,e+.52);spot(p.x,p.z,.31,.69+.15*k,1.62+k*.34)
   p=at(u,-e-.1);spot(p.x,p.z,.2,.48-.19*k,1.78)
  }
  for(let v=-e;v<=e+.01;v+=e/4)for(const f of [-1,1]){const p=at(f*(a+.2),v);spot(p.x,p.z,.17,.63+.18*Math.sin(l.z+v*1.71),1.68)}
 }
 trodden.treadAt.value.set(home.x,home.z,1/(W*s),1);map.needsUpdate=true;index()
}
// A farmyard: in from the road, round the doors, and out to the well and back.
export function wearFarm(h){
 if(owner==='hold'||owner.startsWith('town')||owner===h.id)return
 owner=h.id;home={x:Math.round(h.x),z:Math.round(h.z),s:1};data.fill(0)
 const spot=(u,v,r,s,fade=1.5)=>{
  const p=h.at(h.m*u,v),X=p.x-home.x+R,Z=p.z-home.z+R,n=Math.ceil(r+fade)+1
  for(let j=floor(Z)-n;j<=floor(Z)+n;j++)for(let i=floor(X)-n;i<=floor(X)+n;i++){if(i<1||j<1||i>=W-1||j>=W-1)continue;const q=floor(smooth(1-(hypot(i-X,j-Z)-r)/fade)*s*255),k=i+j*W;if(data[k]<q)data[k]=q}
 }
 const walk=(list,r,s)=>{for(let i=1;i<list.length;i++){const [a,b]=list[i-1],[c,d]=list[i],l=hypot(c-a,d-b),n=Math.ceil(l/.7);for(let k=0;k<=n;k++){const t=k/n,o=.3*Math.sin(t*l*.4+a);spot(a+(c-a)*t+(d-b)/l*o,b+(d-b)*t-(c-a)/l*o,r,s)}}}
 // Two wheels up the lane, and the turn in front of the barn.
 walk([[-.78,33],[-.78,14],[4.5,5],[10.6,.5],[10.6,-3]],.34,.95);walk([[.78,33],[.78,15],[6.2,6],[12.4,.5],[12.4,-3]],.34,.95)
 for(const [u,v,r,s] of [[11.5,-2.2,3.4,.95],[-11.5,13.6,1.5,.95],[.6,3.6,1.9,.94],[-14.5,-7.4,2.2,.95],[-4.5,-10.8,1.6,.93],[4,7,2.6,.62]])spot(u,v,r,s,2.2)
 walk([[-11.5,13.6],[-6,12.5],[.6,5.2]],.55,.92);walk([[-6,12.5],[-2.6,3],[-4.5,-10.6]],.5,.88);walk([[-3.4,0],[-14.5,-7.2]],.45,.86);walk([[.6,5],[9,-1]],.55,.9)
 trodden.treadAt.value.set(home.x,home.z,1/W,1);map.needsUpdate=true;index()
}
export function overgrowFarm(){if(owner.startsWith('farm')&&!owner.startsWith('farm:'))overgrow()}

// A surveyed croft shares the same one-metre wear map and grass mask
// as the older yards. Neither a town nor a player's hold can be displaced.
export function wearCroft(yard){
 if(!yard){if(owner.startsWith('farm:'))overgrow();return}
 if(owner&&(!owner.startsWith('farm:')||home?.yard===yard))return
 owner='farm:'+yard.id
 const {x,z,yaw,set}=yard.lot,mid=set*.35
 home={x:Math.round(x+Math.sin(yaw)*mid),z:Math.round(z+Math.cos(yaw)*mid),s:1,yard}
 data.fill(0)
 function spot(x,z,r,power,fade){
  const u=x-home.x+R,v=z-home.z+R,n=Math.ceil(r+fade)
  for(let j=max(1,floor(v)-n);j<=min(W-2,v+n);j++)for(let i=max(1,floor(u)-n);i<=min(W-2,u+n);i++){
   const k=j*W+i
   data[k]=max(data[k],floor(255*power*smooth(1-(hypot(i-u,j-v)-r)/fade)))
  }
 }
 for(const {a,b,width,wear} of yard.lines){
  const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz),n=Math.ceil(d*2)
  for(let i=0;i<=n&&d;i++){
   const t=i/n,offset=.16*Math.sin(t*7)*Math.sin(t*Math.PI)/d
   spot(a.x+dx*t+dz*offset,a.z+dz*t-dx*offset,width,wear,width<.3?.68:1.35)
  }
 }
 for(const p of yard.spots)spot(p.x,p.z,p.r,1,2.17)
 trodden.treadAt.value.set(home.x,home.z,1/W,1)
 map.needsUpdate=true
 index()
}
// How bare it is at a point, from 0 to 1.
function bareAt(x,z){
 if(!home)return 0
 const u=(x-home.x)/home.s+R,v=(z-home.z)/home.s+R,i=floor(u),j=floor(v);if(i<0||j<0||i>=W-1||j>=W-1)return 0
 const f=u-i,g=v-j,k=i+j*W;return ((data[k]*(1-f)+data[k+1]*f)*(1-g)+(data[k+W]*(1-f)+data[k+W+1]*f)*g)/255
}
// Where the grass holds out against the feet, in patches.
const patchy=(x,z)=>.5+.11*Math.sin(x*.83+1.7*Math.sin(z*.31))+.11*Math.cos(z*.97+1.3*Math.sin(x*.43))
export const isBare=(x,z)=>!!home&&bareAt(x,z)>patchy(x,z)

export function trod(local,base){
 const at=uniform(trodden.treadAt.value),q=local.sub(at.xy.sub(base)).mul(at.z).add(.5)
 const b=texture(map,q).r,edge=q.x.sub(.5).abs().max(q.y.sub(.5).abs())
 const phase=(u,b,k)=>u.mul(k).add(b.mul(k).mod(2*Math.PI))
 const x=phase(local.x,base.x,.83).add(phase(local.y,base.y,.31).sin().mul(1.7)).sin()
 const y=phase(local.y,base.y,.97).add(phase(local.x,base.x,.43).sin().mul(1.3)).cos()
 return at.w.lessThan(.5).or(edge.greaterThan(.496)).or(b.lessThan(.01)).select(0,b.sub(x.add(y).mul(.11)))
}

// At the edge of a path the same fescue as in the fields grows through
// the taller planting. Only ask for blades within a few paces of the eye.
// Sample the worn map first so the cost falls away in the paved centre.
export function grassByPath(x,z,range,tuft,excluded){
 const d=home?.town
 if(!d||range<=0)return
 const r=min(range,11),step=.66
 // A clipped crown between the wheels, taller grass on the shoulders.
 if(d.port.id==='lamp')for(const q of cartBend(x,z,r)){
  for(let i=.23;i<q.length;i+=.43){
   const angle=7*Math.sin(i*4.1+q.x)
   for(const f of [-1,0,1]){
    const offset=f*(q.r+.25)+.084*Math.sin(angle)
    const X=q.x+i*q.c+offset*q.t,Z=q.z+i*q.t-offset*q.c
    const dist=(X-x)**2+(Z-z)**2
    if(dist>=r*r||excluded({x:X,z:Z}))continue
    const p=d.local(X,Z)
    if(d.paved(p.x,p.z)||d.blocked(X,Z))continue
    const h=(f?.42:.24)*(.94+.26*Math.sin(angle+f))*smooth((1-dist/(r*r))*1.9)
    if(h>.067)tuft(X,d.height(p.x,p.z),Z,h,dist,3,angle,excluded)
   }
  }
 }
 for(let i=floor((x-r)/step);i*step<x+r;i++)for(let j=floor((z-r)/step);j*step<z+r;j++){
  const angle=9*Math.sin(i*15.17+j*1.43)
  const X=i*step+.27*Math.cos(angle),Z=j*step+.27*Math.sin(angle)
  const dist=(X-x)**2+(Z-z)**2
  if(dist>r*r)continue
  const wear=bareAt(X,Z)
  if(wear<.032||wear>patchy(X,Z)+.035)continue
  const p=d.local(X,Z)
  if(d.paved(p.x,p.z)||d.blocked(X,Z)||track(X,Z,.51)||excluded({x:X,z:Z}))continue
  const y=d.height(p.x,p.z)
  if(y<.55)continue
  const h=(.49+.13*Math.sin(angle*2))*(1-wear)*smooth((1-dist/(r*r))*1.9)
  if(h>.067)tuft(X,y,Z,h,dist,3,angle,excluded)
 }
}
