// Lays the race courses out in real water. Rough points go in; buoys that a
// ship can pass between come out.   node tools/races.mjs shared/raceCourses.js
import {writeFileSync} from 'node:fs'
import {loadAtlas} from '../server/atlas.js'
const A=loadAtlas(),{hypot,sin,cos,atan2,PI,max,min,round}=Math
const rough={
 // West Bay, in sight of West Reach: once round the big island off the town.
 town:{loop:true,every:235,p:[[-20.83,1.22],[-21.05,1.12],[-21.3,1.12],[-21.47,1.4],[-21.46,1.72],[-21.28,1.86],[-21.0,1.82],[-20.8,1.62]]},
 // The West Arm, all the way down the channel.
 arm:{every:260,p:[[-33.5,-1.72],[-33.47,-1.45],[-33.55,-1.05],[-33.85,-.5],[-34.15,-.15],[-34.25,.1],[-34.0,.5],[-33.62,.8]]},
 // Callander Bay, a figure of eight round the two islands in the old volcano.
 eight:{loop:true,every:262,p:[[39.36,3.24],[39.18,3.38],[38.98,3.44],[38.8,3.6],[38.86,3.83],[39.06,3.9],[39.24,3.72],[39.17,3.5],[38.97,3.42],[38.76,3.42],[38.63,3.2],[38.76,2.99],[39.0,2.93],[39.22,3.04]]},
 // Out in the middle: right round the northern Goose Islands.
 goose:{loop:true,every:380,p:[[13.75,-1.55],[13.3,-1.62],[12.92,-1.85],[12.9,-2.2],[13.15,-2.33],[13.5,-2.3],[13.9,-2.33],[14.4,-2.12],[14.62,-1.85],[14.35,-1.6]]}
}
const grad=(x,z)=>[(A.height(x+14,z)-A.height(x-14,z))/28,(A.height(x,z+14)-A.height(x,z-14))/28]
const out={}
for(const [id,c] of Object.entries(rough)){
 const P=c.p.map(p=>p.map(v=>v*1000)),n=P.length,at=i=>c.loop?P[(i+n)%n]:P[max(0,min(n-1,i))]
 let line=[]
 for(let i=0;i<(c.loop?n:n-1);i++)for(let k=0;k<16;k++){const t=k/16,[a,b,d,e]=[at(i-1),at(i),at(i+1),at(i+2)];line.push([0,1].map(j=>.5*(2*b[j]+(d[j]-a[j])*t+(2*a[j]-5*b[j]+4*d[j]-e[j])*t*t+(3*b[j]-a[j]-3*d[j]+e[j])*t*t*t)))}
 if(!c.loop)line.push(P.at(-1))
 // Keep off the shoals, and take the corners as a ship would.
 for(let k=0;k<400;k++){
  const was=line.map(p=>[...p])
  for(let i=0;i<line.length;i++){
   if(!c.loop&&(i===0||i===line.length-1))continue
   const a=was[(i-1+line.length)%line.length],b=was[(i+1)%line.length],p=line[i],h=max(...[0,1,2,3,4,5].map(q=>A.height(p[0]+34*sin(q),p[1]+34*cos(q))))
   for(const j of [0,1])p[j]+=.16*((a[j]+b[j])/2-was[i][j])
   if(h>-3.4){let gx=0,gz=0;for(let q=0;q<12;q++){const x=sin(q*PI/6),z=cos(q*PI/6),e=A.height(p[0]+45*x,p[1]+45*z);const w=max(0,e+4);gx-=x*w;gz-=z*w}const l=hypot(gx,gz)||1;p[0]+=3*gx/l;p[1]+=3*gz/l}
  }
 }
 const step=(a,b)=>hypot(b[0]-a[0],b[1]-a[1]),closed=c.loop?[...line,line[0]]:line
 let length=0;for(let i=1;i<closed.length;i++)length+=step(closed[i-1],closed[i])
 const count=round(length/c.every),gates=[]
 for(let g=0;g<(c.loop?count:count+1);g++){
  let want=length*g/count,i=1
  while(i<closed.length-1&&want>step(closed[i-1],closed[i])){want-=step(closed[i-1],closed[i]);i++}
  const a=closed[i-1],b=closed[i],t=min(1,want/step(a,b)),x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,p=closed[(i-3+closed.length)%closed.length],q=closed[(i+2)%closed.length]
  const near=c.loop||i>3&&i<closed.length-3,yaw=near?atan2(q[0]-p[0],p[1]-q[1]):atan2(b[0]-a[0],a[1]-b[1])
  let w=25;while(w>14&&max(A.height(x+w*cos(yaw),z+w*sin(yaw)),A.height(x-w*cos(yaw),z-w*sin(yaw)))>-1.6)w--
  gates.push([round(x),round(z),+yaw.toFixed(3),w])
 }
 const worst=max(...closed.map(p=>A.height(...p)))
 console.log(id,'length',round(length),'gates',gates.length,'shallowest',worst.toFixed(1),'widths',gates.map(g=>g[3]).join(' '))
 out[id]={loop:!!c.loop,length:round(length),gates,way:line.filter((_,i)=>i%4===0).map(p=>p.map(round))}
}
if(process.argv[2])writeFileSync(process.argv[2],'// Made by tools/races.mjs. Gates are [x, z, heading, half the width].\nexport const courses='+JSON.stringify(out).replaceAll('},"','},\n "')+'\n')
writeFileSync('/tmp/courses.json',JSON.stringify(Object.values(out)))
