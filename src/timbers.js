import {tau} from './portsMason.js'
import {clamp} from '../shared/navy.js'

// The joiner's and turner's shapes that ships, boats and towns are built from.
// Each is laid into a Mason, m being the material it is cut out of.
const {sin,cos,abs,min,max,hypot,floor}=Math
const X=[1,0,0],Y1=[0,1,0]
export const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k)
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const norm=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)}
export const hash=(a,b=0)=>{const v=sin(a*127.1+b*311.7)*43758.5453;return v-floor(v)}

// A band of quads between two rows of points. at(i,e) gives the lower (e=0)
// and upper (e=1) corner as [point, normal, u, v, colour, shade].
export function band(b,m,n,at){
 let last,flip
 for(let i=0;i<=n;i++){
  const q=[at(i,0),at(i,1)]
  const here=q.map(([p,N,u,v,c,s=1])=>b.vertex(m,c,p,N,u,v,s))
  if(last){
   if(flip==null){
    // Where the band runs in to a point, one of the two triangles has no size.
    const [a,d]=last.q.map(v=>v[0]),e=q[0][0],c=q[1][0],one=dot(cross(add(d,a,-1),add(c,a,-1)),q[0][1])
    const way=abs(one)>1e-9?one:dot(cross(add(c,a,-1),add(e,a,-1)),q[0][1])
    if(abs(way)>1e-9)flip=way<0
   }
   const [a,d]=last.here,[e,c]=here
   if(flip)b.link(m,a,c,d,a,e,c)
   else b.link(m,a,d,c,a,c,e)
  }
  last={here,q}
 }
}
// A length of moulded timber: a profile of [out, up] pairs, counter-clockwise,
// drawn along a path. side(i) is which way is out.
export function moulding(b,m,colour,path,side,profile,{up=[0,1,0],shut=true,size=1.5,ends=true,shade=1}={}){
 const n=path.length,frames=[],along=[0]
 for(let i=0;i<n;i++){
  const t=norm(add(path[min(n-1,i+1)],path[max(0,i-1)],-1)),s=typeof side==='function'?side(i):side
  const out=norm(add(s,t,-dot(s,t)))
  let v=cross(t,out)
  if(dot(v,up)<0)v=v.map(k=>-k)
  frames.push([out,v,t])
  if(i)along.push(along[i-1]+hypot(...add(path[i],path[i-1],-1)))
 }
 const place=(i,[o,h])=>add(add(path[i],frames[i][0],o),frames[i][1],h)
 let round=0
 for(let k=0;k<(shut?profile.length:profile.length-1);k++){
  const a=profile[k],c=profile[(k+1)%profile.length],dx=c[0]-a[0],dy=c[1]-a[1],l=hypot(dx,dy)
  band(b,m,n-1,(i,e)=>{
   const [out,v]=frames[i]
   return [place(i,e?c:a),add(out.map(k=>k*dy/l),v,-dx/l),along[i]/size,(round+e*l)/1.3,colour,shade*(e?1:.93)]
  })
  round+=l
 }
 if(shut&&ends)for(const [i,f] of [[0,-1],[n-1,1]]){
  const N=frames[i][2].map(v=>v*f),ids=profile.map(q=>b.vertex(m,colour,place(i,q),N,q[0]/size,q[1]/1.3,.8))
  const way=dot(cross(add(place(i,profile[1]),place(i,profile[0]),-1),add(place(i,profile[2]),place(i,profile[0]),-1)),N)>0
  for(let k=1;k<ids.length-1;k++)way?b.link(m,ids[0],ids[k],ids[k+1]):b.link(m,ids[0],ids[k+1],ids[k])
 }
}
// Turned work, foot to top, as [radius, height].
export function lathe(b,m,colour,x,y,z,profile,n=12,shade=1){
 const [w,h]={oak:[1.5,1.3],stone:[4.7,4.7],lime:[4,4],canvas:[2.5,2.5]}[m]||[1,1]
 let d=0
 for(let k=1;k<profile.length;k++){
  const [r,a]=profile[k-1],[R,A]=profile[k],l=hypot(R-r,A-a)
  if(l<1e-6)continue
  const q=j=>{
   // Shared normals over gentle curves, crisp ones at a step.
   const i=clamp(j,1,profile.length-1),[s,c]=[profile[i][0]-profile[i-1][0],profile[i][1]-profile[i-1][1]],m=hypot(s,c)||1
   return [c/m,-s/m]
  }
  const me=q(k),from=k>1&&dot([...q(k-1),0],[...me,0])>.6?norm([...add(q(k-1),me),0]):me,to=k<profile.length-1&&dot([...q(k+1),0],[...me,0])>.6?norm([...add(q(k+1),me),0]):me
  band(b,m,n,(i,e)=>{
   const t=i/n*tau,s=sin(t),c=cos(t),[out,up]=e?to:from,Q=e?R:r
   return [[x+s*Q,y+(e?A:a),z+c*Q],[s*out,up,c*out],(d+e*l)/w,i/n*tau*max(r,R)/h,colour,shade]
  })
  d+=l
 }
}
// A board of any four corners, seen counter-clockwise from its face.
export function slab(b,m,colour,q,thick,back=colour){
 const n=norm(cross(add(q[1],q[0],-1),add(q[2],q[0],-1))),r=q.map(p=>add(p,n,-thick))
 b.face(m,colour,...q)
 b.face(m,back,r[1],r[0],r[3],r[2])
 for(let i=0;i<4;i++){const j=(i+1)%4;b.face(m,colour,r[i],r[j],q[j],q[i],.8)}
}
// Leaded glass, its diamonds a hand across.
export const glaze=(b,x,y,z,w,h)=>{const u=w*1.7,v=h*1.25;b.face('cabin',0xffffff,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],1,[0,0,u,0,u,v,0,v])}
export const rail=[[-.1,-.03],[.1,-.03],[.125,-.01],[.125,.02],[.1,.045],[-.1,.045],[-.125,.02],[-.125,-.01]]
export const wale=[[-.02,-.09],[.05,-.07],[.075,-.03],[.075,.03],[.05,.07],[-.02,.09]]
export const bead=[[-.02,-.035],[.03,-.03],[.045,0],[.03,.03],[-.02,.035]]
export const scale=(p,k,h=k)=>p.map(([a,b])=>[a*k,b*h])
export function ringed(p,axis,r,rope,count){
 const u=norm(cross(axis,abs(axis[1])<.9?Y1:X)),v=cross(axis,u)
 return Array.from({length:count*10+1},(_,i)=>{
  const a=i/10*tau,d=(i/10-count/2)*rope*2.05
  return [0,1,2].map(j=>p[j]+axis[j]*d+(u[j]*cos(a)+v[j]*sin(a))*(r+rope*.7))
 })
}
