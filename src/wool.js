import {sweep} from './cordage.js'

const {sin,cos,PI}=Math
// Three soft lengths of dyed wool pulled tight over the old binding.
// Carry the twist along the loop so the light catches each separate ply.
export function bow(b,x,y,z){
 const m=b.at(x,y,z)
 const steps=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
 const arc=(a,b,c,d,n)=>steps(n,t=>a.map((v,k)=>v*(1-t)**3+3*b[k]*t*(1-t)**2+3*c[k]*t*t*(1-t)+d[k]*t**3))
 const colors=[0xc32d27,0x992025,0xe04435]
 function ply(path,loose){
  const strands=[[],[],[]]
  sweep(path,.012,4,(p,N,u,d)=>{
   if(u===0)strands.forEach((s,i)=>{
    const t=33*d+i*2*PI/3
    s.push(p.map((v,k)=>v+N[k]*.012*(cos(t)-1)))
   })
   if(u===.25)strands.forEach((s,i)=>{
    const t=33*d+i*2*PI/3
    for(let k=0;k<3;k++)s.at(-1)[k]+=N[k]*.012*sin(t)
   })
  })
  strands.forEach((s,i)=>{
   m.cord(s,loose?.016:.014,colors[i],6)
   // Short unspun fibres break the hard edge where the wool turns.
   for(let j=1;j<s.length-2;j+=2){
    const p=s[j],q=s[j+1],a=11*j+2*i
    const tip=t=>p.map((v,k)=>v+(q[k]-v)*t+(.012+.009*sin(t*PI))*[sin(a+t),cos(a+t),sin(a*2+t)][k])
    m.tube('plain',colors[(i+1)%3],[tip(0),tip(.62),tip(1)],t=>.0017-.0014*t,3)
   }
   if(loose){
    const p=s.at(-1)
    for(let j=0;j<5;j++){
     const w=i*2.3+j*1.81,r=.019+.015*cos(w*3)
     m.tube('plain',colors[(i+j)%3],steps(5,t=>[p[0]+r*t*sin(w+t*2),p[1]-(.059+.021*sin(2*w))*t,p[2]+r*t*cos(w+2*t)]),t=>.006*(1-t*.92),4)
    }
   }
  })
 }
 for(const f of [-1,1]){
  const tip=[.306*f,.11+.047*f,.072],p=[0,0,.03]
  ply([...arc(p,[.16*f,.26,.12],[.34*f,.262+.077*f,.044],tip,16),
   ...arc(tip,[.287*f,-.02+.018*f,.12],[.16*f,.012,-.036],p,13).slice(1)])
  ply(arc(p,[.2*f,-.15,.034],[.054*f,-.47,.112],[.137*f,-.52+f*.056,.105],29),true)
  m.cord(steps(23,t=>[.108*sin(2*PI*t),f*.019+.012*sin(4*PI*t),.11*cos(2*PI*t)-.082]),.017,0xb13228,6)
 }
 for(let i=-1;i<=1;i++)
  m.cord(steps(20,t=>[.028*i+.017*cos(t*PI*2),.057*sin(t*2*PI),.033+.059*cos(t*2*PI)]),.021,colors[i+1],7)
}
