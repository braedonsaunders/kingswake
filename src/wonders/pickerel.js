import {sides,tau,brass,iron} from '../portsMason.js'
const {sin,cos,max,abs}=Math
const back=0x305b59,silver=0xb4cdc1,fin=0xb85425

// Folded tin, joined in strips down the length of the fish. A real opening
// through each cheek, with the edge rolled over a brass hoop.
export function pickerel(m,far){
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
 for(const f of sides){
  sheet([0,3.22,-4.2],[0,3.22,-5.68],[0,3.22+f*1.92,-6.44],[0,3.22+f*.42,-4.13])
  sheet([f*1.3,2.85,1.4],[f*2.15,1.88,.3],[f*2.42,2.12,-.82],[f*1.44,3,.72])
  // Make the transition to a square jaw behind the gill covers.
  const b=m.at(f*1.38,3.38,3.47,f*Math.PI/2)
  const xy=(i,r,w)=>{const a=tau*i/24,u=sin(a),v=cos(a),k=r||1.27/max(abs(u),abs(v));return [u*k,v*k,w]}
  for(let i=0;i<24;i++){
   for(const side of sides){
    const p=[xy(i,.58,side*.04),xy(i+1,.58,side*.04),xy(i+1,0,side*.04),xy(i,0,side*.04)]
    b.face('plain',side>0?cos((i+.5)*tau/24)>.55?back:silver:0x963d2e,...(side>0?p:p.reverse()))
   }
   b.beam('plain',iron,xy(i,.62,.057),xy(i+1,.62,.057),.18)
   if(!far){
    b.beam('brass',brass,xy(i,.68,.15),xy(i+1,.68,.15),.1)
    b.beam('brass',brass,xy(i,.56,0),xy(i+1,.56,0),.07,.18)
    if(i%3===0)b.beam('plain',0xe4cd86,xy(i,.79,.03),xy(i,.79,.095),.05)
   }
  }
  m.box('plain',silver,f*1.38,1.77,3.47,.11,.35,2.55)
  m.beam('plain',back,[f*1.38,4.52,4.73],[f*1.06,4.02,5.54],.25)
  m.beam('plain',fin,[f*1.37,2.12,4.63],[f*1.15,1.9,5.66],.2)
  for(const z of [-2.1,1.6])m.box('oak',0x67462e,f*.67,-.8,z,.26,3.05,.31)
  if(!far)for(let j=0;j<22;j++){
   const z=2-j*.245,k=ribs.findIndex(r=>r[0]>z),a=ribs[k-1],b=ribs[k],u=(z-a[0])/(b[0]-a[0])
   for(let i=0;i<3;i++){
    const t=(i*1.48+2.1+.2*(j%2))*f,p=pt([z,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u],t)
    m.beam('plain',i===0?0xdfcf82:back,p,[p[0]+f*.032,p[1]+.095,p[2]-.09],.077)
   }
  }
 }
 m.box('plain',back,0,4.59,3.4,2.84,.13,2.65)
 m.box('plain',0x87372c,0,1.62,3.82,2.78,.18,3.65)
 m.box('plain',0xa04936,0,1.7,2.24,2.75,2.9,.1)
 m.beam('plain',back,[0,4.63,4.7],[0,4.06,5.55],2.55,.16)
 m.box('plain',fin,0,1.62,5.59,2.62,.22,.21)
 if(far)return
 for(let i=0;i<15;i++){
  m.box('oak',0x9f6541,0,1.706,2.35+.22*i,2.63,.094,.214)
  const h=.16+.098*(i%2)
  m.round('plain',0xffedc9,(i-7)*.15,4.03-h,5.49,.006,h,.072,6)
 }
 for(const f of sides)m.box('oak',0x6c4230,f*.72,-.6,5.58,.13,2.43,.16)
 for(let j=0;j<6;j++)m.box('oak',0xa27148,0,.23+j*.27,5.72,1.56,.085,.15)
 m.box('oak',0x5b402a,2,-.35,5,.11,1.8,.11)
 m.box('oak',0x854630,2,1.12,5,1.1,.46,.12)
 for(let i=0;i<19;i++)m.box('plain',0xffe397,1.55+i*.05,1.27,5.067,.014,i%3?.09:.21,.02)
}
