import {seeded} from '../shared/rules.js'

// What the ice left behind. A rock that broke along its joints, lost a corner or
// two, was rolled under a glacier and has stood in the weather ever since: flat
// sides, stepped corners, and not one sharp edge. Every direction from the heart
// has one surface, so the same stone can be had fine or coarse.
const shapes=new Map()
export function shape(seed,large){
 const key=seed+(large?'L':'');if(shapes.has(key))return shapes.get(key)
 const rand=seeded(seed*31+7),span=(a,b)=>a+(b-a)*rand(),parts=[]
 const unit=(x,y,z)=>{const l=Math.hypot(x,y,z);return [x/l,y/l,z/l]}
 function crystal(cx,cy,cz,w,h,d,count){
  const planes=[],cut=(x,y,z,r)=>{const n=unit(x,y,z);planes.push(n[0]/w,n[1]/h,n[2]/d,r+n[0]*cx/w+n[1]*cy/h+n[2]*cz/d)}
  for(const f of [-1,1]){cut(f,span(-.16,.16),span(-.16,.16),span(.84,.97));cut(span(-.2,.2),f,span(-.2,.2),span(.86,.97));cut(span(-.16,.16),span(-.16,.16),f,span(.84,.97))}
  for(let k=0;k<count;k++){const a=k*2.399+rand()*.8;cut(Math.cos(a),span(-.7,1.15),Math.sin(a),span(.9,1.16))}
  parts.push(planes)
 }
 if(large){crystal(-.11,.2,.04,.72,.8,.76,9);crystal(.44,.06,-.1,.5,.6,.64,8);crystal(-.24,-.02,-.48,.56,.54,.42,7);crystal(-.5,0,.31,.42,.48,.46,7)}
 else crystal(0,0,0,1,1,1,9)
 // Joints run in sets, square to each other, and a corner comes away between two.
 const turn=rand()*3.14,c=Math.cos(turn),q=Math.sin(turn),tip=span(-.16,.16),A=unit(c,tip,q),B=unit(-q,span(-.1,.1),c),U=unit(-tip*c,1,-tip*q),corners=[]
 const by=(n,f)=>n.map(v=>v*f),sets=[[A,U],[B,U],[A,B]]
 for(let k=0,n=large?4:3;k<n;k++){const [a,b]=sets[(k+(seed%3))%3],f=rand()<.5?-1:1,g=b===U?1:rand()<.5?-1:1;corners.push([...by(a,f),span(.42,.74),...by(b,g),b===U?span(.42,.7):span(.4,.72)])}
 const waves=Array.from({length:14},(_,i)=>{const k=i<5?span(2,3.6):i<10?span(5,8):span(11,16),n=unit(rand()-.5,rand()-.5,rand()-.5);return [n[0]*k,n[1]*k,n[2]*k,rand()*6.28,i<5?.021:i<10?.0085:.0038]})
 const cracks=[0,1].map(()=>{const n=rand()<.5?A:B;return [...n,span(-.35,.35),span(.05,.09)]})
 // How far the raw break lies from the heart.
 function raw(x,y,z){
  let far=0
  for(const p of parts){
   let lo=0,hi=9;for(let i=0;i<p.length;i+=4){const k=p[i]*x+p[i+1]*y+p[i+2]*z,r=p[i+3];if(k>1e-6)hi=Math.min(hi,r/k);else if(r<0){if(k>-1e-6){hi=-1;break}lo=Math.max(lo,r/k)}}
   if(hi>lo&&hi>far)far=hi
  }
  for(const o of corners){const a=o[0]*x+o[1]*y+o[2]*z,b=o[4]*x+o[5]*y+o[6]*z;if(a>.02&&b>.02)far=Math.min(far,Math.max(o[3]/a,o[7]/b))}
  return far
 }
 const ring=[[0,0,2]];for(let i=0;i<5;i++)ring.push([Math.cos(i*1.2566),Math.sin(i*1.2566),1]);for(let i=0;i<7;i++)ring.push([1.9*Math.cos(i*.8976+.4),1.9*Math.sin(i*.8976+.4),.42])
 // Weather takes the edges first.
 function R(x,y,z){
  const l=Math.hypot(x,z)||1,ax=l<1e-6?1:-z/l,az=l<1e-6?0:x/l,bx=y*az,by_=z*ax-x*az,bz=-y*ax,e=.056;let sum=0,all=0
  for(const [u,v,w] of ring){let X=x+e*(u*ax+v*bx),Y=y+e*v*by_,Z=z+e*(u*az+v*bz);const m=1/Math.hypot(X,Y,Z);sum+=w*raw(X*m,Y*m,Z*m);all+=w}
  let r=sum/all;const X=x*r,Y=y*r,Z=z*r;let n=0;for(const [i,j,k,o,a] of waves)n+=a*Math.sin(i*X+j*Y+k*Z+o)
  for(const [i,j,k,o,w] of cracks){const t=(i*X+j*Y+k*Z-o+n*1.6)/w;n-=.03*Math.exp(-t*t)}
  return r*(1+n)
 }
 shapes.set(key,R);return R
}

function shade(y){
 const t=Math.max(0,Math.min(1,(y+.21)/(.39+.21))),u=t*t*(3-2*t)
 return (1-u)*.32+u
}

export function wearRock(p,seed,large){
 const R=shape(seed,large),N=new Float32Array(p.length),C=new Float32Array(p.length),e=.034
 for(let i=0;i<p.length/3;i++){
  let x=p[3*i],y=p[3*i+1],z=p[3*i+2];const l=1/Math.hypot(x,y,z);x*=l;y*=l;z*=l
  const flat=Math.hypot(x,z),ax=flat<1e-6?1:-z/flat,az=flat<1e-6?0:x/flat,bx=y*az,by=z*ax-x*az,bz=-y*ax,r=R(x,y,z)
  const at=(u,v)=>{const X=x+u*ax+v*bx,Y=y+v*by,Z=z+u*az+v*bz,m=1/Math.hypot(X,Y,Z),k=R(X*m,Y*m,Z*m)*m;return [X*k,Y*k,Z*k,k/m]}
  const a=at(e,0),b=at(-e,0),c=at(0,e),d=at(0,-e),ux=a[0]-b[0],uy=a[1]-b[1],uz=a[2]-b[2],vx=c[0]-d[0],vy=c[1]-d[1],vz=c[2]-d[2]
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,m=1/(Math.hypot(nx,ny,nz)||1);if(nx*x+ny*y+nz*z<0)m=-m;N.set([nx*m,ny*m,nz*m],3*i)
  p[3*i]=x*r;p[3*i+1]=y*r;p[3*i+2]=z*r
  // Dirt lies in the hollows; the arrises are rubbed pale.
  const hollow=(a[3]+b[3]+c[3]+d[3])/4-r,light=Math.min(1.16,Math.max(.62,1-hollow*9))*shade(y*r);C.fill(light,3*i,3*i+3)
 }
 return [p,N,C]
}
