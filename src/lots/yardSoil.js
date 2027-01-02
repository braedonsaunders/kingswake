// A metre-scale impression in the shore material. As with the roadbed,
// there is no second surface to lift off the ground at a change of LOD.
import * as T from 'three'
import {texture,uniform,smoothstep} from 'three/tsl'
import {lotRevision,loadedLots,lotCuts,lotExcluded,lotsAround} from '../../shared/lots.js'
import {reserveAt,reserves} from '../../shared/reserves.js'
import {courtPath} from '../../shared/workCourts.js'
import {courtMap} from '../../shared/courtMap.js'
import {backlot,rearWard,yardEnd} from '../../shared/backlots.js'

const {min,max,abs,floor,cos,sin,round}=Math
const n=1024,scale=1.25,span=n*scale
const centre=new T.Vector3(1e7,1e7,1)
const map=new T.DataTexture(new Uint8Array(n*n*4),n,n,T.RGBAFormat)
map.minFilter=map.magFilter=T.LinearFilter
map.needsUpdate=true
export function yardSoil(p,origin){
 const at=uniform(centre),uv=p.sub(at.xy.sub(origin)).div(span)
 const edge=uv.x.abs().max(uv.y.abs())
 return texture(map,uv.add(.5)).mul(smoothstep(.38,.49,edge).oneMinus(),at.z)
}

// Red removes the distant forest canopy. Green is beaten earth, blue
// cobbles, alpha garden soil. Maxima make overlapping paths independent
// of the order that the city sheets came in.
function* stamp(buf,q,X,Z,chart){
 const c=cos(q.yaw),s=sin(q.yaw),x=(q.x-X)/scale+n/2,z=(q.z-Z)/scale+n/2
 const r=q.d/2,w=q.w/2,p=backlot(q)
 function brush(u,v,a,b,channel,strength,blur,C=c,S=s){
  const h=x+(c*u+s*v)/scale,k=z+(-s*u+c*v)/scale
  const dx=(abs(C)*a+abs(S)*b+blur)/scale,dz=(abs(S)*a+abs(C)*b+blur)/scale
  const x0=max(0,floor(h-dx)),x1=min(n,h+dx),z1=min(n,k+dz)
  for(let j=max(0,floor(k-dz));j<z1;j++){
   const B=(j+.5-k)*scale
   let A=(x0+.5-h)*scale,l=C*A-S*B,t=S*A+C*B
   for(let i=x0,index=(j*n+x0)*4+channel;i<x1;i++,index+=4,l+=scale*C,t+=scale*S){
    const d=min(a-abs(l),b-abs(t))
    const value=strength*min(1,.5+d/blur)
    if(value>buf[index])buf[index]=value
   }
  }
 }
 // An open green extends past the last fence. The shoulder thins
 // gradually, leaving the original grass outside the settled streets.
 if(p){
  // Connect the threshold to the work, following the actual turns
  // in a resident's route. Leave the gate and open aisles worn through.
  if(p.parcels)for(const a of p.parcels){
   yield
   const l=a.size+1.82,u=a.u,v=-r-a.t
   brush(u,v,l+3,l+3,0,255,7)
   brush(u,v,l+1,l+1,1,a.paved?232:a.kind==='orchard'?83:158,2.1)
   if(a.paved)brush(u,v,l+.65,l+.46,2,255,1.8)
   brush(u,v+a.size+.77,l+1.1,1.15,1,252,1.4)
   if(a.kind==='orchard'){
    brush(u,v,1,l,1,237,1.18)
    if(q.tier===3)brush(u,v-a.size-1.38,l+.9,1.28,2,255,1.5)
   }
   if(!a.walk){
    const side=u<0?-1:1,edge=side*(w+1.24)
    const lane=v<0?-r-1.5:r+1.65
    brush(edge,(lane+r)/2,.94,abs(lane-r)/2+1,1,240,1.32)
    brush((u+edge)/2,lane,abs(u-edge)/2+1,1.1,1,245,1.62)
    brush(u,(lane+v)/2,1.12,abs(lane-v)/2+.9,1,224,1.76)
   }
   if(a.walk){
    let A=0,B=r
    for(const point of courtPath(q,a)){
     const U=(point.x-q.x)*c-(point.z-q.z)*s,V=(point.x-q.x)*s+(point.z-q.z)*c
     const dx=U-A,dz=V-B,d=Math.hypot(dx,dz)
     if(d>.1)brush((U+A)/2,(V+B)/2,1.04,d/2+.76,1,255,1.56,(c*dz-s*dx)/d,(s*dz+c*dx)/d)
     A=U;B=V
    }
   }
  }
  for(const o of p.items)if(o.court){
   if(o.type==='bed'||o.type==='apple')brush(o.u,-r-o.t,o.type==='bed'?o.w/2:1.25,.86,3,213,1.35)
  }else if(o.common){
   brush(o.u,-r-o.t,7,7,0,255,11)
   brush(o.u,-r-o.t,1.55,1.55,3,141,1.85)
  }
 }
 brush(0,p?-7:0,w+(p?15:8),r+(p?15:8),0,255,p?19:14)
 brush(0,-1,w+1,r+2.3,1,168+q.seed%66,2.8)
 if(!p?.end)return
 const end=chart?yardEnd(chart,q,p.end):p.end,edge=min(end,p.edge),{kind,paved}=p
 if(end<2)return
 brush(0,-r-edge/2,w+.3,edge/2,1,paved?194:kind==='orchard'?48:89+q.seed%53,2)
 if(paved)brush(0,-r-edge/2,w-.25,edge/2,2,255,1.35)
 // A side path feeds a cross walk between the house and the first post.
 const side=q.seed&1?-1:1
 brush(side*(w+.6),0,.81,r+2,1,228,1.63)
 brush(0,-r-1.56,w+.54,.87,1,245,1.4)
 brush(0,-r-end/2,1,end/2,1,227,1.6)
 if(end>9)brush(0,-r-edge,w+.8,1,1,194,1.9)
 for(const o of p.items){
  if(o.common||o.t>end)continue
  if(o.type==='bed')brush(o.u,-r-o.t,o.w/2,.58,3,255,.92)
  if(o.type==='apple')brush(o.u,-r-o.t,1.5,1.5,3,139,2.2)
  if(o.type==='wall'||o.type==='rail')brush(o.u,-r-o.t,.53,o.d/2,3,132,1.4)
 }
}

const bounds=reserves.flatMap(o=>o.rings.map(p=>{
 let l=Infinity,t=l,r=-l,b=r
 for(let i=0;i<p.length;i+=2){l=min(l,p[i]);t=min(t,p[i+1]);r=max(r,p[i]);b=max(b,p[i+1])}
 return {l,t,r,b}
}))
export function* impression(buf,X,Z,rows,chart){
 // Keep the old texture and origin together until every channel of
 // the spare is complete. Even a clear touches four MiB on arrival.
 for(let j=0;j<n;j+=32){
  buf.fill(0,j*n*4,(j+32)*n*4)
  yield
 }
 let i=0,ink=false
 for(const q of rows){
  if((rearWard(q)||courtMap[q.id])&&abs(q.x-X)<span/2+76&&abs(q.z-Z)<span/2+76){
   yield* stamp(buf,q,X,Z,chart);ink=true
   yield
  }else if(++i%256===0)yield
 }
 if(!ink)return
 // A green may be long in either direction. Fill only between
 // opposing yards, with houses on at least three sides. Keep the fill
 // below the edge threshold so it never seeds another span.
 for(const across of [true,false])for(let j=0;j<n;j++){
  const row=j*(across?n:1)*4,step=across?4:n*4
  let left=-n
  for(let i=0,k=row;i<n;i++,k+=step){
   if(buf[k]<242)continue
   const gap=i-left
   if(gap>1&&gap<108){
    const centre=(left+i)/2
    const x=X+((across?centre:j)+.5-n/2)*scale,z=Z+((across?j:centre)+.5-n/2)*scale
    if(gap<9||lotsAround(x,z,64)>=3){
     const value=min(241,(108-gap)*9)
     for(let t=k-step;t>k-gap*step;t-=step)buf[t]=max(buf[t],value)
    }
   }
   left=i
  }
  if(j%4===0)yield
 }
 const near=bounds.some(({l,t,r,b})=>X>l-span/2-64&&X<r+span/2+64&&Z>t-span/2-64&&Z<b+span/2+64)
 if(near||lotCuts()?.cuts.size){
  for(let j=0;j<n;j++){
   const z=Z+(j+.5-n/2)*scale
   for(let i=0;i<n;i++){
    if(i%128===0)yield
    const k=(j*n+i)*4
    if(!buf[k])continue
    const x=X+(i+.5-n/2)*scale
    if(near&&reserveAt(x,z)||lotExcluded(x,z,1.9))buf.fill(0,k,k+4)
   }
  }
 }
}
export function yardMap(chart){
 let X=Infinity,Z=Infinity,revision,steps,spare=new Uint8Array(n*n*4)
 return {
  get pending(){return !!steps},
  draw(on){centre.z=on?1:0},
  update(x,z,deadline){
   if(revision!==lotRevision||max(abs(X-x),abs(Z-z))>(steps?420:124)){
    X=round(x/64)*64;Z=round(z/64)*64;revision=lotRevision
    steps=impression(spare,X,Z,loadedLots(),chart)
   }
   while(steps&&performance.now()<deadline)if(steps.next().done){
    const old=map.image.data
    map.image.data=spare;spare=old;centre.set(X,Z,centre.z)
    map.needsUpdate=true
    steps=null
   }
  },
  dispose(){centre.set(1e7,1e7,1);steps=null}
 }
}
