// An old side-wheel boat that was not seen again after one November. She still
// keeps her time. If the lamp on the point is dark she burns. If someone has
// lit it she goes by.
const {hypot,atan2,max,min,PI}=Math
const ramp=(v,a,b)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
const marks=[[15900,-2420],[15200,-2220],[14760,-1900],[14380,-1580],[13980,-1520],[13700,-1610],[13200,-1470],[12500,-1060],[11700,-760]]
export const pace=6.4
function smooth(p,n=14){
 const out=[],at=i=>p[max(0,min(p.length-1,i))]
 for(let i=0;i<p.length-1;i++){const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)];for(let j=0;j<n;j++){const t=j/n,u=t*t,v=u*t;out.push(b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*u+(3*b[k]-a[k]-3*c[k]+d[k])*v)))}}
 out.push(p.at(-1));return out
}
export const track=smooth(marks)
const run=[0];for(let i=1;i<track.length;i++)run.push(run[i-1]+hypot(track[i][0]-track[i-1][0],track[i][1]-track[i-1][1]))
export const length=run.at(-1)
export const stop=run[5*14]
function along(s){
 let i=1;while(i<run.length-1&&run[i]<s)i++
 const f=max(0,min(1,(s-run[i-1])/(run[i]-run[i-1]))),[a,b]=[track[i-1],track[i]],c=track[min(track.length-1,i+1)]
 const y0=atan2(b[0]-a[0],a[1]-b[1]),y1=atan2(c[0]-b[0],b[1]-c[1]);let d=y1-y0;d-=Math.round(d/(2*PI))*2*PI
 return {x:a[0]+(b[0]-a[0])*f,z:a[1]+(b[1]-a[1])*f,yaw:y0+d*f}
}
const first=1440,gap=432,rest=40
// k is how much of her there is, and fire how much of that is burning.
export function steamerAt(time,lit){
 const s=((time%2400)+2400)%2400
 if(s<first)return null
 if(lit){
  const u=s-first,d=u*pace
  if(d>length)return null
  return {...along(d),k:ramp(u,0,24)*(1-ramp(d,length-190,length)),fire:0,speed:pace,pass:Math.floor(time/2400)*2,lit:true}
 }
 const n=Math.floor((s-first)/gap),u=s-first-n*gap,d=u*pace,last=stop/pace
 if(n>1||u>last+rest)return null
 const slow=d>stop?0:1
 return {...along(min(d,stop)),k:ramp(u,0,24)*(1-ramp(u,last+rest-16,last+rest)),fire:ramp(u,10,90),speed:pace*slow,pass:Math.floor(time/2400)*2+n,lit:false}
}
// Where she crosses, for somebody lost in the fog.
export const crossing=(o,time)=>{const u=time-o.at,d=(u-46)*o.pace;return u<0||u>92?null:{x:o.x+Math.sin(o.yaw)*d,z:o.z-Math.cos(o.yaw)*d,yaw:o.yaw,k:ramp(u,0,14)*(1-ramp(u,76,92)),fire:0,speed:o.pace,lit:true,fog:true}}
