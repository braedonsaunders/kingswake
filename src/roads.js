import {texture,uniform,vec2,vec4,smoothstep} from 'three/tsl'
// Drawn into the terrain itself, so a cut, rock shelf or LOD change never
// exposes the underside of a floating road. The lower half of the picture is
// the ground about one's feet, two texels to the metre: how much of it is road,
// and distance from the middle, with the sign marking the road surface. The upper half is everything out to a kilometre.
import * as T from 'three'
import {shores} from '../shared/harbors.js'
import {roadAt as nearest,spans,roadLines} from '../shared/roads.js'
import {districtAt} from '../shared/lotDistricts.js'
import {otherSquares} from '../shared/otherWards.js'
import {anchorSquares,marketOrigin} from '../shared/anchorWards.js'
import {lotsNear,lotRevision,loadedLots} from '../shared/lots.js'
import {courtWalks} from '../shared/courtWalks.js'
import {trodden} from '../shared/sites.js'
const {abs,min,max,floor,sqrt}=Math
// The stalls follow the two axes of the crossing. Use the diagonal for
// culling so a corner is still paved when the well is off the texture.
const marketHalf=25.5
const market={...marketOrigin,r:Math.SQRT2*marketHalf}
const squares=[market,...anchorSquares.slice(1),...otherSquares]
const NEAR=256,FAR=2560
// The carts turn just beyond the east cottages at Stone Keel. Follow
// the existing road for thirty metres each way from that bend. The
// wheel tracks and the grass between them must use the same survey.
const bendX=shores.lamp.landX-48,bendZ=shores.lamp.landZ+55
export function* cartBend(x,z,reach){
 if(abs(x-bendX)>reach+34||abs(z-bendZ)>reach+34)return
 const lane=nearest(bendX,bendZ,2)
 if(!lane)return
 for(const s of spans(bendX,bendZ,34)){
  if(s.road!==lane.road||s.bridge)continue
  const start=max(0,lane.at-30-s.at),end=min(s.long,lane.at+30-s.at)
  if(end<=start)continue
  const c=s.dx/s.long,t=s.dz/s.long
  yield {x:s.u+c*start,z:s.v+t*start,c,t,length:end-start,r:s.r}
 }
}

export function roadMap(){
 const n=512,buf=new Uint8Array(n*n*8),words=new Uint32Array(buf.buffer)
 const blank=new Uint32Array(new Uint8Array([0,127,0,0]).buffer)[0],map=new T.DataTexture(buf,n,n*2,T.RGBAFormat)
 map.minFilter=map.magFilter=T.LinearFilter
 const centre=new T.Vector4(1e8,1e8,1e8,1e8)
 let nearEmpty=false,farEmpty=false,revision=-1
 // One stroke of the brush, u,v to u+dx,v+dz.
 // Alpha 24 marks continuous paving, 25..255 measures the distance
 // inside the kerb. Walks (4) and packed verges (5) carry no wheel marks.
 // Use the deepest road at a fork so gutters turn the corner.
 // mark: 0 = plain trodden earth, 1 = gravel road, -1 = cart street (ruts + grassy middle + puddles)
 function stroke(base,size,x,z,u,v,dx,dz,edge,blur,mark,kerb=edge){
  const k=n/size,X=(u-x+size/2)*k,Z=(v-z+size/2)*k,R=(mark&&mark<4?max(5,edge+blur):edge+blur)*k+1,rr=dx*dx+dz*dz||1,invK=1/k,invB=255/blur,reach=edge+blur*.5
  const i0=max(0,floor(X+min(0,dx*k)-R)),i1=min(n,X+max(0,dx*k)+R),j0=max(0,floor(Z+min(0,dz*k)-R)),j1=min(n,Z+max(0,dz*k)+R)
  for(let j=j0;j<j1;j++){
   const b=(j+.5-Z)*invK,row=base+j*n*4
   for(let i=i0;i<i1;i++){
    const a=(i+.5-X)*invK,t=min(1,max(0,(a*dx+b*dz)/rr)),px=a-t*dx,pz=b-t*dz,d=sqrt(px*px+pz*pz),q=row+i*4,c=min(255,(reach-d)*invB)
    // At a junction keep the higher class through the fork. The
    // outside verge fades only after leaving both carriageways.
    if(mark===6){if(c>buf[q+3])buf[q+3]=c;continue}
    if(c>buf[q])buf[q]=c
    if(mark&&c>0){
     if(mark>=2&&mark<=4)buf[q+2]=max(buf[q+2],c)
     if(mark===3||mark===4){
      const inside=mark===3?max(0,kerb+.35-d):0
      buf[q+3]=max(buf[q+3],min(255,24+inside*128))
     }
     if(mark===-2)buf[q+3]=max(buf[q+3],c)
    }
    // The two halves of green are the old and numbered roads. Beyond
    // five metres both meet at neutral, leaving room for the wet ditch.
    if(mark&&mark<4){
     const value=127-d*25.4
     if(value>abs(buf[q+1]-127))buf[q+1]=127+(mark>0?value:-value)
    }
   }
  }
 }
 // Keep the broad first seven metres at the back door and the narrow
 // passage to the street together. The aerial map has a spare channel,
 // so a new sheet can update its courts without repainting every road.
 function court(q,base,size,x,z){
  const c=Math.cos(q.yaw),s=Math.sin(q.yaw),u=q.x+s*q.d/2,v=q.z+c*q.d/2
  const blur=base?5:.95,r=base?2:1.25
  stroke(base,size,x,z,q.road.x,q.road.z,u-q.road.x,v-q.road.z,r,blur,base?6:5)
  rectangle(base,size,u+s*3.5-x,v+c*3.5-z,c,s,q.w/2,3.5,blur,false)
 }
 function rectangle(base,size,u,v,c,s,w,h,blur,paved){
  const k=n/size,X=u*k+n/2,Z=v*k+n/2
  const R=(max(w,h)*1.42+blur)*k
  for(let j=max(0,floor(Z-R));j<min(n,Z+R);j++){
   const b=(j+.5-Z)/k,row=base+j*n*4+(base&&!paved?3:0)
   for(let i=max(0,floor(X-R));i<min(n,X+R);i++){
    const a=(i+.5-X)/k,d=min(w-abs(c*a-s*b),h-abs(s*a+c*b))
    const t=row+i*4,value=min(255,255*(.5+d/blur))
    if(value<=0)continue
    buf[t]=max(buf[t],value)
    if(paved){
     buf[t+2]=max(buf[t+2],value)
     if(!base)buf[t+3]=max(buf[t+3],24)
    }
   }
  }
 }
 function square(p,base,size,x,z){
  if(p===market){
   rectangle(base,size,p.x-x,p.z-z,Math.cos(p.yaw),Math.sin(p.yaw),marketHalf,marketHalf,size/n,true)
  }else stroke(base,size,x,z,p.x,p.z,0,0,base?p.r:p.r-.5,base?5:.96,base?2:4)
 }
 function update(x,z){
  const step=max(abs(x-centre.x),abs(z-centre.y))
  if(step<48&&revision===lotRevision)return
  const changed=revision!==lotRevision
  revision=lotRevision
  x=Math.round(x);z=Math.round(z);centre.x=x;centre.y=z
  let dirty=false,drewNear=false
  const clearNear=()=>{if(!nearEmpty){words.fill(blank,0,n*n);dirty=true}}
  for(const s of spans(x,z,NEAR/2+9))if(!s.bridge){
   if(!drewNear){clearNear();drewNear=true}
   const ward=s.on&&districtAt(s.u+s.dx/2,s.v+s.dz/2)
   if(ward?.paved){
    if(ward.tier===2)stroke(0,NEAR,x,z,s.u,s.v,s.dx,s.dz,s.r+4.3,1.5,5)
    stroke(0,NEAR,x,z,s.u,s.v,s.dx,s.dz,s.r+(ward.tier===3?4.3:.92),.86,3,s.r+.48)
   }
   else stroke(0,NEAR,x,z,s.u,s.v,s.dx,s.dz,s.r,min(2.18,s.r*1.15),s.r>3?2:s.r>2.4?1:s.r>1.6?-1:s.r>1.3?-2:0)
   // The first landing outside the city stair is still stone. Let the
   // split flags thin into dirt before the footpath reaches its fork.
   const line=roadLines[s.road]
   if(s.i===0&&line[1]==='gate'){
    const t=min(1,6/s.long)
    stroke(0,NEAR,x,z,s.u,s.v,s.dx*t,s.dz*t,1.77,1.44,2)
   }
  }
  function walk(u,v,dx,dz,r,mark=4){
   if(!drewNear){clearNear();drewNear=true}
   stroke(0,NEAR,x,z,u,v,dx,dz,r,.76,mark)
  }
  // Connect the road to each actual sill. Narrow walks continue through
  // the breaks in the front row, leaving the beds in the yards alone.
  for(const q of lotsNear(x,z,NEAR*.71+42)){
   if(q.tier<2||!q.city||!q.road)continue
   const c=Math.cos(q.yaw),s=Math.sin(q.yaw),u=q.x+s*q.d/2,v=q.z+c*q.d/2
   const {x:a,z:b}=q.road
   if(abs(u-x)>NEAR/2+55||abs(v-z)>NEAR/2+55)continue
   if(q.court){
    if(!drewNear){clearNear();drewNear=true}
    court(q,0,NEAR,x,z)
   }else{
    walk(a,b,u-a,v-b,1.3)
    const r=Math.max(1.3,q.set*.5+.5),w=q.w*.5
    walk(u+s*(r-.5)-w*c,v+c*(r-.5)+w*s,2*w*c,-2*w*s,r,q.tier===3?4:5)
   }
  }
  for(const line of courtWalks(x,z,NEAR/2))walk(...line)
  for(const p of squares){
   if(p.green||abs(p.x-x)>NEAR/2+p.r||abs(p.z-z)>NEAR/2+p.r)continue
   if(!drewNear){clearNear();drewNear=true}
   square(p,0,NEAR,x,z)
  }
  // Narrow the worn bed to the two wheelways through the turn.
  for(const q of cartBend(x,z,NEAR/2)){
   stroke(0,NEAR,x,z,q.x,q.z,q.c*q.length,q.t*q.length,q.r,1.52,-2)
  }
  // Only long village streets carry a wheel track. The same soft
  // shoulder follows all the short walks to the steps and gates.
  for(const [u,v,dx,dz,r] of trodden(x,z,NEAR/2)){if(!drewNear){clearNear();drewNear=true}stroke(0,NEAR,x,z,u,v,dx,dz,r,min(2.65,r*1.48),r>=2.8&&dx*dx+dz*dz>=324?-1:0)}
  if(drewNear){nearEmpty=false;dirty=true}
  else if(!nearEmpty){words.fill(blank,0,n*n);nearEmpty=true;dirty=true}
  const moved=max(abs(x-centre.z),abs(z-centre.w))>240
  if(moved){
   centre.z=x;centre.w=z;const o=n*n*4
   let drewFar=false
   const clearFar=()=>{if(!farEmpty){buf.fill(0,o);dirty=true}}
   for(const s of spans(x,z,FAR/2)){if(!drewFar){clearFar();drewFar=true}
    const ward=s.on&&districtAt(s.u+s.dx*.5,s.v+s.dz*.5)
    stroke(o,FAR,x,z,s.u,s.v,s.dx,s.dz,ward?.paved?s.r+(ward.tier===3?4.3:.92):s.r,5,ward?.paved?2:0)
   }
   for(const p of squares){
    if(p.green||abs(p.x-x)>FAR/2+p.r||abs(p.z-z)>FAR/2+p.r)continue
    if(!drewFar){clearFar();drewFar=true}
    square(p,o,FAR,x,z)
   }
   for(const [u,v,dx,dz,r] of trodden(x,z,FAR/2)){if(!drewFar){clearFar();drewFar=true}stroke(o,FAR,x,z,u,v,dx,dz,r,5,0)}
   if(drewFar){farEmpty=false;dirty=true}
   else if(!farEmpty){buf.fill(0,o);farEmpty=true;dirty=true}
  }
  if(changed||moved){
   const o=n*n*4
   if(!moved&&!farEmpty)for(let i=o+3;i<buf.length;i+=4)buf[i]=0
   for(const q of loadedLots()){
    if(!q.court||q.tier<2||!q.city||abs(q.x-centre.z)>FAR/2+75||abs(q.z-centre.w)>FAR/2+75)continue
    court(q,o,FAR,centre.z,centre.w)
    farEmpty=false
   }
   dirty=true
  }
  if(dirty)map.needsUpdate=true
 }
 return {update,uniforms:{roadbed:{value:map},roadCentre:{value:centre}}}
}
// For the ground's own shader. cart is what the picture says about this spot.

export function roadAt(roads,p,base){
 const centre=uniform(roads.roadCentre.value),map=roads.roadbed.value
 const q=p.sub(centre.xy.sub(base)).div(NEAR).add(.5),r=p.sub(centre.zw.sub(base)).div(FAR).add(.5)
 const edge=at=>at.x.sub(.5).abs().max(at.y.sub(.5).abs())
 const roadNear=smoothstep(.4,.48,edge(q)).oneMinus()
 const uv=(at,offset)=>vec2(at.x,at.y.clamp(.002,.998).mul(.5).add(offset))
 const cartTrack=roadNear.greaterThan(0).select(texture(map,uv(q,0)),vec4(0,127/255,0,0))
 const far=texture(map,uv(r,.5)).mul(smoothstep(.42,.49,edge(r)).oneMinus())
 return {cartTrack,roadNear,roadFar:far.r.max(far.a),farStone:far.b}
}
