// The young ones. Nobody photographed any children, so each of them is one of
// the grown figures made again to a child's measure: a bigger head on the same
// neck, large eyes, a short soft nose and no jaw to speak of. The skeleton is
// left alone, so they know every movement the others know.
const {min,max,abs,hypot,sqrt}=Math
const smooth=(x,a,b)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
// cap: a hat, cut from the cloth of the breeches. peak: with a tail to it.
export const kin={lad:{of:'clerk',head:1.3,freckles:1,iris:'.05,.075,.03'},cub:{of:'clerk',head:1.32,cap:2,peak:1,freckles:.45,iris:'.05,.1,.15'},lass:{of:'clerk',head:1.3,dress:true,cap:2,iris:'.09,.042,.016'}}
const neck=1.565
// One point of the head, put where a child has it. w: how much it belongs to the head.
function point(f,k,x,y,z,w){
 const [a,b]=f.eyes,ey=(a.at[1]+b.at[1])/2,[mx,my,mz]=f.mouth,front=1-smooth(z,mz+.05,mz+.12)
 // Eyes first: everything round them opens.
 for(const e of [a,b]){const d=hypot(x-e.at[0],(y-e.at[1])*1.25),g=.26*(1-smooth(d,.012,.036))*front;x=e.at[0]+(x-e.at[0])*(1+g);y=e.at[1]+(y-e.at[1])*(1+g)}
 // Brows that go up in the middle, and a mouth that is about to laugh.
 const off=abs(x-mx),brow=smooth(y,ey+.012,ey+.026)*(1-smooth(y,ey+.05,ey+.085))*front
 y+=brow*.0022*(1-smooth(off,.008,.05))
 y+=.0095*smooth(off,.01,.024)*(1-smooth(off,.03,.046))*(1-smooth(abs(y-my),.007,.02))*front
 // A nose that has not made up its mind yet.
 const nose=(1-smooth(abs(x-mx),.012,.03))*smooth(y,my+.008,my+.024)*(1-smooth(y,ey-.012,ey+.012)),flat=mz+.002
 if(nose>0&&z<flat)z+=(flat-z)*.42*nose
 // Round cheeks over a small chin.
 const cheek=smooth(abs(x-mx),.022,.045)*(1-smooth(abs(x-mx),.062,.082))*smooth(y,my-.03,my)*(1-smooth(y,ey-.02,ey))*front
 z-=.0045*cheek;x+=(x-mx)*.05*cheek
 const low=max(0,ey-y),short=f.chin[1]-.02
 if(low>0){const u=min(low,ey-short);y+=u*.15;x-=(x-mx)*.1*smooth(low,.07,.14)*front;if(y<my)z+=.004*front}
 else y+=(y-ey)*.05
 const s=1+(k.head-1)*w
 return [x*s,neck+(y-neck)*s,-.02+(z+.02)*s]
}
export function youngFace(f,k){
 const at=p=>point(f,k,...p,1)
 const eye=e=>({...e,at:at(e.at),w:e.w*1.26*k.head,h:e.h*1.26*k.head})
 return {...f,eyes:f.eyes.map(eye),mouth:at(f.mouth),lips:f.lips*k.head*.94,chin:at(f.chin),jaw:at(f.jaw)}
}
// Goes over a whole figure before it is cut into its levels. garment(i) says
// what a point is wearing: 1 coat, 2 trousers, 4 hair, 5 skin.
export function reshape(k,f,head,position,joints,weights,garment,uv){
 const ey=f.eyes[0].at[1]
 if(k.cap)hat(k,f,position,garment,uv)
 for(let i=0;i<position.length/3;i++){
  let x=position[i*3],y=position[i*3+1],z=position[i*3+2],w=0
  for(let n=0;n<4;n++)if(joints[i*4+n]===head)w+=weights[i*4+n]/255
  const part=garment(i)
  if(k.dress){
   // The coat becomes a frock, down past the knee and wide enough to run in.
   if((part<2||y>.55&&hypot(abs(x)-.096,z)>(y<.7?.1:.125))&&y>.5&&y<.98&&w<.01&&abs(x)<.26&&part!==5){const t=(.98-y)/.42,o=1+.3*t*t;y=.98-(.98-y)*1.42;x*=o;z=z*o}
   // And the hair is let grow.
   if(part===4&&y<ey+.02&&z>-.13){const u=ey+.02-y;y-=u*.6;z+=.12*u;x*=1+.3*u}
  }
  if(w>.01){const q=point(f,k,x,y,z,w);x=x+(q[0]-x)*sqrt(w);y=y+(q[1]-y)*sqrt(w);z=z+(q[2]-z)*sqrt(w)}
  position[i*3]=x;position[i*3+1]=y;position[i*3+2]=z
 }
}
// The top of the hair becomes a cap, in cloth cut from what they have on.
function hat(k,f,position,garment,uv){
 const n=position.length/3,[mx]=f.mouth,ey=f.eyes[0].at[1],at=i=>[position[i*3],position[i*3+1],position[i*3+2]]
 // How the picture lies on the cloth: u and v as a plane over x and y.
 const sum=Array.from({length:3},()=>[0,0,0,0,0])
 for(let i=0;i<n;i++){const [x,y,z]=at(i);if(garment(i)!==k.cap||y<.55||y>.72||z<0||x<.05||x>.16)continue
  const row=[1,x,y];for(let a=0;a<3;a++){for(let b=0;b<3;b++)sum[a][b]+=row[a]*row[b];sum[a][3]+=row[a]*uv[i*2];sum[a][4]+=row[a]*uv[i*2+1]}}
 if(sum[0][0]<12)return
 const cx=sum[0][1]/sum[0][0],cy=sum[0][2]/sum[0][0]
 for(let c=0;c<3;c++){const p=sum[c][c]||1e-9;for(let q=c;q<5;q++)sum[c][q]/=p;for(let r=0;r<3;r++)if(r!==c){const m=sum[r][c];for(let q=c;q<5;q++)sum[r][q]-=m*sum[c][q]}}
 const U=(x,y)=>sum[0][3]+sum[1][3]*x+sum[2][3]*y,V=(x,y)=>sum[0][4]+sum[1][4]*x+sum[2][4]*y
 let lo=[9,9,9],hi=[-9,-9,-9]
 for(let i=0;i<n;i++){const p=at(i);if(garment(i)===4&&p[1]>ey-.02)for(let q=0;q<3;q++){lo[q]=min(lo[q],p[q]);hi[q]=max(hi[q],p[q])}}
 const X=(lo[0]+hi[0])/2,Z=(lo[2]+hi[2])/2,rx=(hi[0]-lo[0])/2*.93,rz=(hi[2]-lo[2])/2*.93,Y=ey+.02,ry=(hi[1]-Y)*.92
 for(let i=0;i<n;i++){
  const [x,y,z]=at(i);if(y<ey-.09||garment(i)===5||garment(i)===1||garment(i)===2)continue
  // From the hairline down to the nape.
  const rim=Y+.052-.3*(z-lo[2]),over=y-rim;if(over<0)continue
  let u=(x-X)/rx,v=(y-Y)/ry,w=(z-Z)/rz;const l=hypot(u,v,w)||1;u/=l;v/=l;w/=l
  const fold=1+.018*Math.sin(u*9+w*7)+.03*(1-smooth(over,0,.02))
  let px=X+u*rx*fold,py=Y+v*ry*fold,pz=Z+w*rz*fold
  if(k.peak){const t=smooth(v,.55,1);py+=.1*t;px+=.05*t*t;pz+=.05*t}
  position[i*3]=px;position[i*3+1]=py;position[i*3+2]=pz
  const s=.62,a=Math.atan2(u,-w)*.055,b=v*.075;uv[i*2]=max(0,min(65535,U(cx+a*s,cy+b*s)));uv[i*2+1]=max(0,min(65535,V(cx+a*s,cy+b*s)))
 }
}
