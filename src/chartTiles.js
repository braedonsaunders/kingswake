import {clamp} from '../shared/navy.js'
import {lotAt} from '../shared/farmland.js'

// The ground and the depths of the chart, painted once in squares and kept. A
// square belongs to a place and not to a view of it, so the paper lies still
// while it is moved about and looked at more closely.
const N=256,E=N+2
export const bands=[0,2,4,6,10,16]
const deeps=[0,2,4,6,10,16,34]
export const ink=[[104,168,154],[72,143,138],[49,119,125],[34,97,112],[22,73,96],[14,52,80],[8,35,60]]
// Pigments for the kinds of country, and for the crops of the clay plain.
const ground=[null,[92,104,66],[52,66,46],[112,106,62],[104,82,56],[150,126,70],[104,104,60],[84,84,52],[128,117,106],[178,158,116],[124,110,82]]
const furrow=[[150,126,74],[166,132,62],[126,120,78],[96,106,58],[96,74,54]]
// One square of soft noise, joined at its edges. It is the forest on the chart.
let felt
function woods(){
 if(felt)return felt
 const n=256,out=new Float32Array(n*n),hash=(x,y,s)=>{const v=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return v-Math.floor(v)}
 for(const [cell,k]of [[64,.42],[32,.27],[16,.19],[8,.12]]){
  const m=n/cell,ease=t=>t*t*(3-2*t)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=x/cell|0,j=y/cell|0,u=ease(x/cell-i),v=ease(y/cell-j),h=(a,b)=>hash((i+a)%m,(j+b)%m,cell)
   out[y*n+x]+=k*((h(0,0)*(1-u)+h(1,0)*u)*(1-v)+(h(0,1)*(1-u)+h(1,1)*u)*v)
  }
 }
 return felt=out
}
const stores=new WeakMap()
export function chartTiles(chart){
 if(!stores.has(chart))stores.set(chart,make(chart))
 return stores.get(chart)
}
function make(chart){
 const land_=(chart.source||chart).country,{minX,maxX,minZ,maxZ}=chart.bounds
 // The survey stops a little way inland. Past its edge the hills are folded back
 // on themselves, which looks like more hills.
 const [edgeX,edgeZ]=chart.extent||[51000,22900],fold=(v,e)=>v>e?2*e-v:v<-e?-2*e-v:v
 const sample=chart.fast||chart.height,tiles=new Map(),top=6,most=180
 let job=null,want=[],round=0,moving=false
 const key=(L,i,j)=>L+'/'+i+'/'+j,side=L=>N*2**L
 const worker=typeof document==='undefined'
 const sheet=()=>{if(worker)return new OffscreenCanvas(E,E);const c=document.createElement('canvas');c.width=c.height=E;return c}
 function* paint(t){
  const k=2**t.L,x0=t.i*side(t.L)-k,z0=t.j*side(t.L)-k,noise=woods()
  const dry=new ImageData(E,E),wet=chart.sounding?new ImageData(E,E):null,D=dry.data,W=wet?.data
  const row=new Float32Array(E),line=new Uint8Array(E),rise=1.5/Math.pow(k,.72),near=k<9,grove=Math.max(26,k*.9)
  const at=(x,z,s,o)=>noise[((x/s+o+4096)&255)+((z/s+o*3+4096)&255)*256]
  const at2=(x,z,s,o)=>noise[((x*.79+z*.61)/s+o+4096&255)+((z*.79-x*.61)/s+o*3+4096&255)*256]
  let some=false,sea=false
  for(let j=-1;j<E;j++){
   const z=z0+j*k,zz=fold(z,edgeZ);let last=0,was=0
   for(let i=-1;i<E;i++){
    const x=x0+i*k,xx=fold(x,edgeX),y=sample(xx,zz),h=Math.max(0,y),p=(j*E+i)*4
    if(i>=0&&j>=0){
     if(y>-3){
      // Hills lit from the north-west with the forest laid over them.
      some=true
      // The heights are known on a grid. Close to, the slope is taken across a whole
      // square of it, or every square of it would have a light of its own.
      const lean=near?(Math.max(0,sample(fold(x+13,edgeX),fold(z+13,edgeZ)))-Math.max(0,sample(fold(x-13,edgeX),fold(z-13,edgeZ))))*k/26:(h-last)+(h-row[i])
      const light=clamp(lean*rise,-.52,.62),a=at(x,z,grove*4,0),q=at(x,z,grove,37),wide=at2(x,z,grove*6.7,11)*.55+at2(x,z,grove*1.9,57)*.45,fall=clamp((wide-.55)*6,0,1)*(.12+q*.5)
      const high=Math.min(1,h/170),lum=(1+light)*(.82+q*.34)
      let r=58+26*a+44*fall+18*high,g=68+17*a+4*fall+10*high,b=48+5*a-7*fall+12*high
      // The survey is in squares. Nothing that grows is.
      const kind=land_?k>24?land_.survey(x,z):land_.survey(x+(at(x,z,6,3)-.5)*62+(at(x,z,1.3,91)-.5)*22,z+(at(x,z,6,129)-.5)*62+(at(x,z,1.3,37)-.5)*22):0
      if(kind){
       const [R,G,B]=kind===5?furrow[lotAt(x,z).crop]:ground[kind],w=kind===7||kind===10?.45:kind===2?.6:.82
       r+=(R-r)*w;g+=(G-g)*w;b+=(B-b)*w
      }
      D[p]=r*lum;D[p+1]=g*lum;D[p+2]=b*lum
     }else{D[p]=66;D[p+1]=74;D[p+2]=50}
     D[p+3]=255
     if(W){
      // Deeper is darker, without a step, and a fine line at every sounding.
      let band=0
      if(y<4){
       sea=true
       const d=chart.sounding(xx,zz)
       while(d>=deeps[band+1]&&band<5)band++
       const f=clamp((d-deeps[band])/(deeps[band+1]-deeps[band]),0,1)||0,a=ink[band],b=ink[band+1]
       const lum=(i&&j&&(was!==band||line[i]!==band)?9:0)+(noise[((x/70+4096)&255)+((z/26+4096)&255)*256]-.5)*12
       for(let q=0;q<3;q++)W[p+q]=a[q]+(b[q]-a[q])*f+lum
      }else for(let q=0;q<3;q++)W[p+q]=ink[0][q]
      W[p+3]=255;line[i]=was=band
     }
    }
    last=h;if(i>=0)row[i]=h
   }
   if(j%6===5)yield
  }
  if(some||!wet){t.dry=sheet();t.dry.getContext('2d').putImageData(dry,0,0)}
  if(sea){t.wet=sheet();t.wet.getContext('2d').putImageData(wet,0,0)}
  t.ready=true;t.born=performance.now()
 }
 // A few milliseconds of painting. The nearest square to the middle goes first.
 function work(ms){
  const start=performance.now()
  while(performance.now()-start<ms){
   if(!job){
    const n=want.shift();if(!n)return
    if(tiles.has(key(n.L,n.i,n.j)))continue
    const t={L:n.L,i:n.i,j:n.j,used:round,ready:false};tiles.set(key(n.L,n.i,n.j),t);job=paint(t)
   }
   if(job.next().done)job=null
  }
 }
 const span=(L,a,b)=>{const s=side(L);return [Math.floor(a.x/s),Math.floor(b.x/s),Math.floor(a.z/s),Math.floor(b.z/s)]}
 function base(){
  const out=[],[i0,i1,j0,j1]=span(top,{x:minX*1.09,z:minZ*1.6},{x:maxX*1.09,z:maxZ*1.6})
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)if(!tiles.has(key(top,i,j)))out.push({L:top,i,j,d:0})
  return out
 }
 // What to lay down for this view, coarse first. The first square that is ready
 // above a missing one stands in for it, and so do the four it was made of.
 function plan(a,b,scale){
  round++
  const L=clamp(Math.floor(Math.log2(1.75/scale)),-2,top),now=performance.now(),[i0,i1,j0,j1]=span(L,a,b),s=side(L),mx=(a.x+b.x)/2,mz=(a.z+b.z)/2
  const under=new Set(),over=[];want=base();moving=false
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
   const t=tiles.get(key(L,i,j)),k=t?.ready?worker?1:clamp((now-t.born)/220,0,1):0
   if(t)t.used=round
   if(!t)want.push({L,i,j,d:Math.hypot((i+.5)*s-mx,(j+.5)*s-mz)})
   if(k<1){
    moving=true
    for(let up=1;L+up<=top;up++){const q=tiles.get(key(L+up,i>>up,j>>up));if(q?.ready){q.used=round;under.add(q);break}}
    for(const [u,v]of [[0,0],[1,0],[0,1],[1,1]]){const q=tiles.get(key(L-1,i*2+u,j*2+v));if(q?.ready){q.used=round;under.add(q)}}
   }
   if(k)over.push([t,k])
  }
  want.sort((p,q)=>p.d-q.d)
  if(tiles.size>most)for(const [n,t]of [...tiles].sort((p,q)=>p[1].used-q[1].used)){
   if(tiles.size<=most)break
   if(t.ready&&t.L<top&&t.used<round)tiles.delete(n)
  }
  const list=[...[...under].sort((p,q)=>q.L-p.L).map(t=>[t,1]),...over]
  return (c,layer,sx,sz)=>{
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
   for(const [t,k]of list){
    const m=t[layer];if(!m)continue
    const w=side(t.L)*scale,e=w/N
    c.globalAlpha=k;c.drawImage(m,sx(t.i*side(t.L))-e*1.5,sz(t.j*side(t.L))-e*1.5,w+2*e,w+2*e)
   }
   c.globalAlpha=1
  }
 }
 return {plan,work,side,get busy(){return moving||!!job||want.length>0},
  // The whole lake, ready before anybody asks to see it.
  warm(ms=5){if(!want.length&&!job)want=base();work(ms);return !want.length&&!job},tiles}
}
