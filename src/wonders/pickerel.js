import {sides,tau,brass,iron} from '../portsMason.js'
import {windAt} from '../../shared/navy.js'
const {sin,cos}=Math
const back=0x305b59,silver=0xb4cdc1,fin=0xb85425

// Folded copper, joined in strips down the length of the fish. A real opening
// through each cheek, with the edge rolled over a brass hoop.
export function pickerel(m,far,kit){
 const ribs=[[-4.75,.25,.47],[-3.5,.7,1],[-2,1.25,1.57],[.3,1.58,1.85],[2.2,1.4,1.62]]
 const pt=([z,w,h],i)=>[w*sin(tau*i/16),3.24+h*cos(tau*i/16),z]
 for(let j=1;j<ribs.length;j++)for(let i=0;i<16;i++){
  const a=ribs[j-1],b=ribs[j],v=cos(tau*(i+.5)/16)
  m.face('plain',v>.72?back:v>.3?0x588582:v>-.35?silver:0xf2e4c4,pt(a,i),pt(b,i),pt(b,i+1),pt(a,i+1),.85+(j%2)*.12)
  if(!far)m.beam('plain',0x85998a,pt(b,i),pt(b,i+1),.038)
 }
 const sheet=(a,b,c,d)=>{
  m.face('plain',fin,a,b,c,d)
  m.face('plain',fin,d,c,b,a)
  if(!far)for(let i=0;i<7;i++){
   const u=i/6,between=(p,q)=>p.map((v,k)=>v+(q[k]-v)*u)
   m.beam('plain',0xe69344,between(a,d),between(b,c),.052)
  }
 }
 sheet([0,4.2,-3.5],[0,6.18,-3.4],[0,6.38,-1.9],[0,4.87,-.35])
 const tail=b=>{
  for(const f of sides){
   const panel=[[0,0,.16],[0,0,-.96],[0,2.27*f,-2.18],[0,.34*f,-.06]]
   b.face('plain',fin,...panel)
   b.face('plain',fin,...panel.reverse())
   if(!far)for(let j=0;j<10;j++){
    const u=j/9
    b.beam('plain',0xeeaa54,[0,.32*f*u,.12-.18*u],[0,2.27*f*u,-.96-1.22*u],.05)
   }
  }
 }
 if(far)tail(m.at(0,3.24,-4.61))
 else{
  const vane=kit.moving(tail,...m.point(0,3.24,-4.61),m.a)
  kit.turn=({g})=>{
   const t=g.w.time,wind=windAt(t)
   vane.rotation.y=m.a+.56*sin(wind.yaw-m.a)+.097*sin(t*1.4)
  }
 }
 for(const f of sides){
  sheet([f*1.3,2.85,1.4],[f*2.15,1.88,.3],[f*2.42,2.12,-.82],[f*1.44,3,.72])
  // A ring of copper runs from the rolled eye to the lip, folds under
  // the chin and comes back along the seam with the last body rib.
  const outline=[
   [0,4.86,2.2],[0,4.88,3.26],[0,4.76,4.15],[0,4.51,5.03],
   [0,4.16,5.77],[.56,4.12,5.69],[.96,4.01,5.52],[1.13,3.85,4.93],
   [1.24,3.27,4.16],[1.18,2.75,4.39],[1.06,2.27,5.19],[.98,2.03,5.78],
   [.76,1.83,5.94],[0,1.74,6.06],[0,1.55,5.29],[0,1.48,4.25],
   [0,1.53,3.18],...Array.from({length:7},(_,i)=>pt(ribs.at(-1),8-i))
  ].map(([x,y,z])=>[f*x,y,z])
  outline.push(pt(ribs.at(-1),f))
  const n=outline.length,eye=(i,r,w=1.392)=>{
   const a=(i-2)*tau/n
   return [w*f,3.39+cos(a)*r,3.29+sin(a)*r]
  }
  const plate=(c,...p)=>{
   if(f>0)p.reverse()
   m.face('plain',c,...p)
   m.face('plain',0x9a4230,p[0],p[3],p[2],p[1])
  }
  const hoop=(r,w)=>Array.from({length:n+1},(_,i)=>eye(i,r,w))
  m.tube('plain',iron,hoop(.64,1.392),.097,8)
  if(!far){
   m.tube('brass',brass,hoop(.703,1.482),.05,8)
   m.tube('brass',brass,hoop(.56,1.392),.061,8)
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n,a=outline[i],b=outline[j],c=a[1]>4.3?back:a[1]>3.86?0x588582:a[1]>2.22?silver:0xeedbb2
   plate(c,eye(i,.58),eye(j,.58),eye(j,.84,1.34),eye(i,.84,1.34))
   plate(c,eye(i,.84,1.34),eye(j,.84,1.34),b,a)
   if(!far&&i%3===0)m.beam('plain',0xf6d595,eye(i,.78,1.35),eye(i,.78,1.47),.057)
   if(i>=4&&i<13)m.beam('plain',i<8?back:fin,a,b,.15)
  }
  for(let i=4;i<8;i++){
   const a=outline[i],b=outline[i+1]
   const inside=p=>[0,Math.max(3.94,p[1]-.12),p[2]-.1]
   plate(0xa04e37,a,b,inside(b),inside(a))
  }
  for(let i=8;i<13;i++){
   const inside=p=>[0,1.74,p[2]]
   plate(0x983921,outline[i],inside(outline[i]),inside(outline[i+1]),outline[i+1])
  }
  for(const z of [-2.1,1.6])m.box('oak',0x67462e,f*.67,-.8,z,.26,3.05,.31)
  if(!far)for(let j=0;j<22;j++){
   const z=2-j*.245,k=ribs.findIndex(r=>r[0]>z),a=ribs[k-1],b=ribs[k],u=(z-a[0])/(b[0]-a[0])
   for(let i=0;i<3;i++){
    const t=(i*1.48+2.1+.2*(j%2))*f,p=pt([z,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u],t)
    m.beam('plain',i===0?0xdfcf82:back,p,[p[0]+f*.032,p[1]+.095,p[2]-.09],.077)
   }
  }
 }
 for(let i=0;i<16;i++){
  const a=pt(ribs.at(-1),i),b=pt(ribs.at(-1),i+1)
  m.face('plain',0x9f4031,b,a,[0,3.24,2.2])
 }
 for(let i=0;i<17;i++)m.box('plain',0x9f6541,0,1.69,2.37+.214*i,1.67,.11,.213)
 for(let j=0;j<10;j++){
  const y=1.72-.18*j,z=6.08+j*.29
  m.box('plain',0xa27148,0,y-.17,z,1.58,.17,.296)
 }
 for(const f of sides){
  m.beam('plain',0x634125,[f*.73,1.65,5.74],[f*.73,-.21,8.85],.14)
  m.box('plain',0x6c4230,f*.72,-.6,5.58,.13,2.43,.16)
 }
 if(far)return
 for(let i=-6;i<=6;i++){
  const h=.15+.09*(i%2===0),x=i*.15
  m.round('plain',0xffedc9,x,4.09-h-x*x*.12,5.59-.21*x*x,.007,h,.066,6)
 }
 m.box('oak',0x5b402a,2,-.35,5,.11,1.8,.11)
 m.box('oak',0x854630,2,1.12,5,1.1,.46,.12)
 for(let i=0;i<19;i++)m.box('plain',0xffe397,1.55+i*.05,1.27,5.067,.014,i%3?.09:.21,.02)
}
