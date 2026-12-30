// Positive is air. Each peer keeps only columns it has touched. In the
// mesh worker the very same columns are read in survey order.
const {min,max,abs,hypot,floor,sin,cos,round}=Math
const cache=new WeakMap()
const pack=f=>f>=0?max(1,min(32000,round(1024*f))):min(-1,max(-32000,round(1024*f)))
export function mouthBasis(m){
 const [ax,az]=m.dir||[0,-1],len=hypot(ax,az)||1
 return [ax/len,az/len]
}
// Broken slabs over the lake. The small ridges used in a narrow passage
// read as parallel waves when the whole cathedral roof is in sight.
function slab(x,z){
 const i=floor(x),j=floor(z),u=x-i,v=z-j
 const corner=(a,b)=>{
  let n=Math.imul(a,374761393)+Math.imul(b,668265263)
  n=Math.imul(n^n>>>13,1274126177)
  return n/2147483648
 }
 return (1-v)*((1-u)*corner(i,j)+u*corner(i+1,j))+v*((1-u)*corner(i,j+1)+u*corner(i+1,j+1))
}
export function survey(c){
 if(cache.has(c))return cache.get(c)
 const [x0,y0,z0,x1,y1,z1]=c.bounds,W=(x1-x0)*2+1,H=(y1-y0)*2+1,D=(z1-z0)*2+1
 const columns=[],solid=new Int16Array(H).fill(-2048)
 const passages=(c.passages||[]).map(p=>{
  const {path,r,h,shape='natural',rough=shape==='mine'?.32:1}=p,segs=[]
  let bx0=Infinity,bz0=Infinity,bx1=-Infinity,bz1=-Infinity
  for(const [px,,pz] of path){bx0=min(bx0,px);bz0=min(bz0,pz);bx1=max(bx1,px);bz1=max(bz1,pz)}
  for(let j=1;j<path.length;j++){
   const [x,y,z]=path[j-1],[u,v,w]=path[j],dx=u-x,dz=w-z,len2=dx*dx+dz*dz
   segs.push({x,y,z,dx,dz,dy:v-y,k:len2>1e-6?1/len2:0})
  }
  const pad=r+2.4
  return {r,h,shape,rough,segs,bx0:bx0-pad,bz0:bz0-pad,bx1:bx1+pad,bz1:bz1+pad}
 })
 const mouths=(c.mouths||[]).map(m=>{
  const [dx,dz]=mouthBasis(m)
  return {...m,dx,dz,h:m.h??3.1,floor:Array.isArray(m.floor)?m.floor:[m.y??0,m.y??0]}
 })
 const rooms=(c.rooms||[]).map(r=>({shape:'dome',rough:1,...r}))
 const shafts=c.shafts||[]
 const pillars=c.pillars||[]
 const ledges=(c.levels||[]).filter(l=>!l.kind||l.kind==='ledge')
 function column(i,j){
  if(i<0||i>=W||j<0||j>=D)return solid
  const n=i+j*W
  if(columns[n])return columns[n]
  const x=x0+i*.5,z=z0+j*.5
  let out
  const grit=sin(x*2.83+cos(z*2.7))*sin(z*3.1-x*.6)
  const broad=sin(x*.23+z*.17)*cos(z*.19-x*.13)
  const strata=.16*sin(x*1.15+z*.75)+.24*cos(z*.61-x*.29)+.18*broad+grit*.09
  function cut(edge,y,h,scale,shape='natural'){
   if(edge< -2.2*scale-.5)return
   out??=new Int16Array(H).fill(-2048)
   const mine=shape==='mine',hall=c.id==='tally'&&(shape==='vault'||shape==='dome')
   const lo=y+(mine?.02:.05)*grit+(mine?.04:.12)*strata
   const block=hall?.55*slab(x*.32+z*.09,z*.28-x*.17)+.19*slab(x*.91,z*.82):0
   const hi=y+h+scale*(hall?block:strata*(mine?.35:.95)+.16*sin(z*2.1+x*.9))
   const first=max(0,floor((lo-y0-1)*2)),end=min(H,floor((hi-y0+1.5)*2)+1)
   const crown=mine?.06:.14,foot=mine?.08:.24
   for(let k=first;k<end;k++){
    const Y=y0+.5*k
    // Canadian Shield fracture: inclined bedding + vertical joint steps.
    const bed=sin(Y*1.85+x*.38-z*.27)*.18+sin(Y*.68-x*.44+z*.51)*.28+cos(Y*3.4-z*1.6+x*.8)*.09
    const upper=hall?min(1,max(0,(Y-y-5)*.25)):0
    const side=edge+scale*(upper?(1-upper)*(strata*.85+bed)+upper*(block+.38*slab(x*.48+Y*.31,z*.36-Y*.24)):strata*.85+bed)
    const f=min(Y-lo,hi-Y,side,(hi-Y+side)*.707-h*crown,(Y-lo+side)*.707-foot)
    out[k]=max(out[k],pack(f))
   }
  }
  for(const r of rooms){
   const t=hypot((x-r.x)/r.rx,(z-r.z)/r.rz)
   if(t>1.45)continue
   const rad=min(r.rx,r.rz),scale=min(2.6,rad*.22)*r.rough
   const arch=r.shape==='stope'?1-.14*min(1,t)**2:r.shape==='vault'?1-.26*min(1,t)**2:1-.36*min(1,t)**2
   cut((1-t)*rad,r.y,r.h*arch,scale,r.shape==='stope'?'mine':r.shape)
  }
  for(const p of passages){
   if(x<p.bx0||x>p.bx1||z<p.bz0||z>p.bz1)continue
   let bestD=Infinity,bestY=0
   for(let si=0;si<p.segs.length;si++){
    const a=p.segs[si],raw=a.k?((x-a.x)*a.dx+(z-a.z)*a.dz)*a.k:0
    const t=min(1,max(0,raw)),dist=hypot(x-a.x-t*a.dx,z-a.z-t*a.dz)
    if(dist<bestD){
     bestD=dist
     // Follow uphill slope across open end-caps so a sloped passage meets a mouth ramp without a step.
     const endSlope=(si===0&&raw<0)||(si===p.segs.length-1&&raw>1)
     bestY=endSlope?max(a.y+a.dy*t,a.y+a.dy*raw):a.y+a.dy*t
    }
   }
   if(bestD<p.r+2.2)cut(p.r-bestD,bestY,p.h,.58*p.rough,p.shape)
  }
  for(const sh of shafts){
   const edge=sh.square?sh.r-max(abs(x-sh.x),abs(z-sh.z)):sh.r-hypot(x-sh.x,z-sh.z)
   if(edge< -2.2)continue
   out??=new Int16Array(H).fill(-2048)
   const capY=sh.y1??y1,nScale=sh.square?.12:.45
   const first=max(0,floor((sh.y0-y0-1)*2)),end=min(H,floor((capY-y0+1.5)*2)+1)
   for(let k=first;k<end;k++){
    const Y=y0+.5*k
    const side=edge+nScale*(strata+.24*sin(Y*.85+x*.5)+.14*cos(Y*2.2-z))
    // Cap sky shafts at sh.y1 (terrain rim) so they never poke above hillsides when bounds.y1 is higher.
    const f=min(side,Y-sh.y0,capY-Y)
    out[k]=max(out[k],pack(f))
   }
  }
  for(const m of mouths){
   if(m.kind==='sink'){
    const edge=m.w-hypot(x-m.x,z-m.z)
    if(edge< -1.5)continue
    out??=new Int16Array(H).fill(-2048)
    const fl=m.floor[0],top=m.top??y1
    const first=max(0,floor((fl-y0-1)*2)),end=min(H,floor((top-y0+1.5)*2)+1)
    for(let k=first;k<end;k++){
     const Y=y0+k*.5
     const side=edge+.35*(strata+.2*sin(Y*1.3+x*.7))
     out[k]=max(out[k],pack(min(side,Y-fl,top-Y)))
    }
    continue
   }
   const px=x-m.x,pz=z-m.z
   const s=px*m.dx+pz*m.dz,u=-px*m.dz+pz*m.dx
   if(abs(u)>m.w+2.2||s< -m.d-1||s>m.d+1.5)continue
   out??=new Int16Array(H).fill(-2048)
   const t=min(1,max(0,(s+m.d)/(2*m.d)))
   const fl=m.floor[0]+(m.floor[1]-m.floor[0])*t+.04*grit
   const browAt=-m.d+1.25
   const under=min(1,max(0,(s-browAt)/.75))
   const uNorm=min(1.1,abs(u)/(m.w+.15))
   const vault=fl+m.h*(1-.36*uNorm*uNorm)+.20*strata
   const first=max(0,floor((fl-y0-1.5)*2)),end=min(H,floor((vault-y0+1.5)*2)+1)
   for(let k=first;k<end;k++){
    const Y=y0+k*.5
    const wallNoise=.24*(strata+.22*sin(Y*1.5+s*.8))
    const side=m.w-abs(u)+wallNoise*(.35+.65*under)
    const back=m.d+.6-s,front=s+m.d+.25
    const ceil=vault-Y
    const archEdge=min(ceil,(ceil+side)*.707-m.h*.12)
    // Stay strictly under the sculpted granite arch everywhere (never shoot up to y1).
    const f=min(side,front,back,Y-fl,(Y-fl+side)*.707-.16,archEdge)
    out[k]=max(out[k],pack(f))
   }
  }
  if(out)for(const p of pillars){
   const gap=hypot(x-p.x,z-p.z)-p.r
   if(gap>3.5)continue
   const mid=(p.y+p.top)*.5,spanH=max(1,p.top-p.y)
   const first=max(0,floor((p.y-y0-1)*2)),end=min(H,floor((p.top-y0+1.5)*2)+1)
   for(let k=first;k<end;k++){
    const Y=y0+.5*k
    // Slight hourglass flare at floor and ceiling like a real cave column.
    const flare=.16*p.r*((Y-mid)/(spanH*.5))**2
    const joints=c.id==='tally'?.28*slab(x*.32+Y*.45,z*.52-Y*.15)+.13*slab(x*.62-Y*.76,z*.72+Y*.31):.22*sin(Y*.76+z*.9)+.14*cos(Y*1.9-x*.8)
    const side=gap-flare+.34*strata+joints
    out[k]=min(out[k],pack(max(side,p.y-Y,Y-p.top)))
   }
  }
  if(out)for(const l of ledges){
   const edge=l.r?hypot(x-l.x,z-l.z)-l.r:max(abs(x-l.x)-l.w*.5,abs(z-l.z)-l.d*.5)
   if(edge>2.2)continue
   const thick=l.thick||1.6,bot=l.y-thick
   const first=max(0,floor((bot-y0-1)*2)),end=min(H,floor((l.y-y0+1.5)*2)+1)
   for(let k=first;k<end;k++){
    const Y=y0+.5*k
    const top=l.y+.04*grit+.06*strata
    const under=bot-.22*strata-.14*sin(x*1.1+z*.9)
    // Negative inside the solid rock ledge or islet.
    const solidDist=max(edge+.22*strata,Y-top,under-Y)
    out[k]=min(out[k],pack(solidDist))
   }
  }
  return columns[n]=out||solid
 }
 // Split each cube along the rising body diagonal. At fixed X,Z a
 // vertical line changes tetrahedron only at Y fractions 0, lo, hi, 1.
 function line(x,z){
  const u=(x-x0)*2,v=(z-z0)*2,i=floor(u),j=floor(v),a=u-i,b=v-j
  const A=column(i,j),B=a>b?column(i+1,j):column(i,j+1),C=column(i+1,j+1)
  if(A===solid&&B===solid&&C===solid)return null
  const l=min(a,b),h=max(a,b)
  function value(k,t){
   return (1-h)*A[k]+(h-l)*B[k]+l*C[k]+min(t,l)*(C[k+1]-C[k])+
    max(0,min(t,h)-l)*(B[k+1]-B[k])+max(0,t-h)*(A[k+1]-A[k])
  }
  return {l,h,value}
 }
 function phi(x,y,z){
  const k=(y-y0)*2
  if(k<0||k>=H-1)return -2
  return (line(x,z)?.value(floor(k),k-floor(k))??-2048)/1024
 }
 function span(x,y,z,step=.65){
  const ray=line(x,z)
  if(!ray)return null
  const {l,h,value}=ray
  let prev=value(0,0),at=y0,lo=prev>0?y0:undefined
  for(let k=0;k<H-1;k++){
   const Y=y0+k*.5
   for(let n=0;n<3;n++){
    const t=n===0?l:n===1?h:1,f=value(k,t),b=Y+.5*t
    if((prev>0)!==(f>0)){
     const cross=at+(b-at)*prev/(prev-f)
     if(f>0)lo=cross
     else if(cross>y+.07)return lo!==undefined&&lo<=y+step?{lo,hi:cross}:null
    }
    prev=f;at=b
   }
  }
  if(prev>0&&lo!==undefined&&lo<=y+step)return {lo,hi:Infinity}
  return null
 }
 const s={W,H,D,column,solid,phi,span}
 cache.set(c,s)
 return s
}
