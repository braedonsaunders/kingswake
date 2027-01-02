import {cover} from './roofCells.js'
// The old work stands level. Everything lashed to it follows the pull
// of a stay, the bend of a rib or the weight of water in a net.
import {sides,iron,tau} from '../portsMason.js'

export const deep=0x394649,grey=0x737d7b,salt=0xa2a697
export const tar=0x382d29,drift=0x916748,rope=0xc1a377,verdigris=0x40877c
const {sin,cos,min,max,abs,round}=Math
export const run=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))

// A fracture through the face leaves one clipped corner and a slanting bed.
export function block(b,c,x,y,z,w,h,d,k){
 const l=x-w/2,r=x+w/2,f=z+d/2,a=z-d/2
 const t=min(w,h)*(.15+.21*abs(sin(k*7))),p=[[l,f-t],[l+t,f],[r,f],[r,a],[l,a]]
 const top=p.map(([u,v],i)=>[u+.05*h*sin(i+k),y+h*(.93+.09*cos(k+3*i)),v-.08*h*sin(i+k)])
 for(let i=0;i<5;i++){
  const j=(i+1)%5
  b.face('dressed',c,[p[i][0],y,p[i][1]],[p[j][0],y,p[j][1]],top[j],top[i],.57)
 }
 b.face('dressed',c,top[0],top[1],top[2])
 b.face('dressed',c,top[0],top[2],top[3],top[4])
}

// Two faces and the return of a breached wall. Alternate headers
// carry the bond through the break. The loose heart is smaller stone.
export function breach(b,w,h,d,seed,stage){
 const n=max(3,round(w/1.45)),dx=w/n,side=seed%2?1:-1
 for(let i=0;i<n;i++){
  const x=dx*(i+.5-n/2),k=i+seed%103,q=side*x/w+.5
  const y=.17+round(h*(.13+.92*q*q+.15*sin(k*7))/.46)*.46
  if(!stage)b.box('granite',grey,x,-.12,0,dx,y+.12,d,.58)
  if(stage===1)block(b,k%3?salt:grey,x,y-.02,0,dx+.052,.38,d+.11,k)
  if(stage!==2)continue
  if(k%3){
   for(let j=-1;j<2;j++)block(b,j?deep:grey,x+dx*j*.26,y+.29,.07*sin(k+j),dx*.32,.14+.24*abs(sin(k+j)),d*.49,k+j)
  }else block(b,grey,x-side*dx*.11,y+.31,0,dx*.72,.44,d*.91,k)
  if(i&&k%2)weed(b,x,y+.28,d/2+.06,dx*.67,min(1.92,y+1),k)
 }
}

export function weed(b,x,y,z,w,h,k){
 const n=round(4+w*3)
 for(let i=0;i<n;i++){
  const a=k+7.8*i,u=x+w*(i/n-.5),v=y+.015*sin(a)
  const r=(.022+.039*abs(cos(a)))*min(1.6,w+.45),d=h*(.11+.89*sin(a*3)**4)
  const t=u+.05*cos(i),f=z+.041+.039*sin(i*9),c=i%3?0x283627:0x485036
  const A=[t-r*.64,v-d*.37,f],B=[t+r*.64,v-d*.37,f]
  b.face('canvas',c,A,B,[u+r,v,z],[u-r,v,z],.72)
  const t2=t+.064*sin(i*4),Z=f+.043
  b.face('canvas',c,[t2-r*.36,v-d*.8,Z],[t2+r*.39,v-d*.8,Z],B,A,.47)
  b.face('canvas',c,[t2-r*.36,v-d*.8,Z],[u+.11*sin(a),v-d,f+.069],[t2+r*.39,v-d*.8,Z],null,.48)
 }
}

// Hang the four edges first. Warp and weft meet at the same points
// even where the belly of the net has pulled away from the wall.
export function net(b,w,h,dip){
 const at=(u,v)=>[(u-.5)*w,-v*h*(.48+.52*sin(u*3.14))-4*dip*u*(1-u),.26*sin(u*3.14)*sin(v*3.14)+.11*v]
 for(const f of [0,1])b.cord(run(10,t=>at(t,f)),.034,rope,4)
 const n=round(w/.38),m=round(h/.24)
 for(let j=0;j<m;j++)for(let i=0;i<=n;i++){
  const a=at((i+.5*(j%2))/(n+.5),j/m)
  for(const k of [i,i+(j%2?1:-1)]){
   if(k<0||k>n)continue
   const c=at((k+.5*(1-j%2))/(n+.5),(j+1)/m)
   b.face('oak',rope,a,c,[c[0]+.024,c[1],c[2]],[a[0]+.024,a[1],a[2]])
  }
 }
}

// The flood left a pale edge in the mortar. Below it the stone
// stays black and small mussels grow in the shelter of the joint.
export function stain(b,w,k){
 const n=max(3,round(w/.39))
 for(let i=0;i<n;i++){
  const left=w*(i/n-.5),right=left+w/n
  const v=.61+.04*sin(i*2+k),u=.61+.04*sin((i+1)*2+k)
  b.face('granite',0x44544b,[left,-.04,.13],[right,-.04,.13],[right,u,.076],[left,v,.076],.31)
  b.face('dressed',0xa3a58c,[left,v,.077],[right,u,.077],[right,u+.062,.04],[left,v+.062,.04],.61)
  b.face('granite',grey,[left,v+.062,.04],[right,u+.062,.04],[right,u+.11,0],[left,v+.11,0])
  if((i+k)%4)continue
  for(let j=0;j<6;j++){
   const x=left+.16+.14*sin(j*3.7),y=v-.08-.14*cos(j*6.8)**2
   const r=.023+.027*abs(sin(j*7.1+k)),p=[x,y+.085,.127],a=[x-r,y,.094],e=[x+r,y,.094],t=[x,y-.025,.106],c=[x,y,.172]
   b.face('brass',0x344445,a,c,p)
   b.face('dressed',j%4?deep:salt,c,e,p)
   b.face('plain',0x142029,a,t,e,c)
  }
 }
}

// The ridge of each scute is left proud of the two shoulders.
// Overlap the row below, right down to the lip of the shelter.
export function scutes(b,w,y){
 const n=round(w/.48),s=w/n
 for(let j=0;j<4;j++)for(let i=0;i<n;i++){
  const x=(i+.5-n/2)*s,z=.14+.32*j,Y=y-.09*j+.03*sin(i)
  const point=(a,v,h)=>[x+s*a,Y-.22*v+h,z+.52*v]
  const p=point(-.53,0,0),q=point(.53,0,0),l=point(-.44,.71,0),r=point(.44,.71,0),t=point(0,1,-.03),k=point(0,.31,.092)
  const c=[0x748580,0x506969,0x706856,0x455352][(i+j*3)%4]
  b.face('dressed',c,p,l,k)
  b.face('dressed',c,l,t,k)
  b.face('dressed',c,k,t,r)
  b.face('dressed',c,k,r,q)
  b.face('dressed',salt,q,p,k)
 }
}

export function float(b,x,y,z,r){
 const m=b.at(x,y,z)
 m.box('brass',iron,0,-r*.36,0,r*.41,r*.4,r*.42)
 for(const f of sides){
  const h=f<0?-1.91:-1.31
  m.facets('fire',f<0?0x427363:0x63a19a,0,h*r,0,(f<0?.39:.62)*r,.61*r,(f<0?.62:.39)*r,10,false)
 }
 for(const [y,a,c] of [[-2.29,.26,.84],[-1.8,.84,1],[-1.31,1,.84],[-.82,.84,.26]])
  m.facets('glass',0x179d81,0,y*r,0,a*r,r*.49,c*r,10,false)
 m.facets('brass',verdigris,0,-1.37*r,0,1.04*r,.13*r,1.04*r,10,false)
 for(let i=0;i<4;i++){
  const a=m.at(0,0,0,i*tau/4)
  a.tube('brass',iron,[[0,-.19*r,0],[0,-.88*r,.89*r],[0,-1.31*r,r],[0,-1.87*r,.83*r],[0,-2.32*r,0]],.051*r,4)
 }
 m.facets('brass',iron,0,-2.36*r,0,.31*r,.28*r,.58*r,9)
 m.facets('brass',verdigris,0,-.59*r,0,.67*r,.29*r,.26*r,9)
 m.effect('wick',0,-1.46*r,0,.14*r,.37*r)
 m.effect('halo',0,-1.29*r,0,6*r)
}

export function anchor(b,s){
 const pt=(x,y)=>[s*(x+.19*y),s*(y-.19*x+.12),s*(.29-.09*y)]
 b.tube('brass',iron,run(10,t=>pt(.13*cos(t*tau),1.69+.13*sin(t*tau))),s*.034,5)
 b.beam('brass',iron,pt(0,0),pt(0,1.59),s*.13)
 b.beam('oak',drift,pt(-.61,1.29),pt(.61,1.29),s*.16)
 for(const f of sides){
  b.tube('brass',iron,[pt(0,0),pt(f*.31,.06),pt(f*.49,.23),pt(f*.56,.41)],s*.082,6)
  b.face('brass',iron,pt(f*.39,.31),pt(f*.69,.33),pt(f*.61,.6))
  b.face('brass',iron,pt(f*.61,.6),pt(f*.69,.33),pt(f*.39,.31))
 }
}

// Inverted hull. Stations pinch at the stems, but the keel keeps
// going, rising clear of the planks at the bow. The missing strakes
// at the stern leave the last frames bare.
export function hullLines(w,d,h,cells=null){
 const half=w*.52,len=d*.53
 return (t,u,r=0)=>{
  const a=abs(u),beam=cells?1-.03*t**4:1-.06*t-.86*t**4
  return [(half*beam+r)*sin(u*1.57),h*((1-a**1.58)**.67*(1-.17*t*t)+.19*t**4+.07*t)+r*(1-a),len*t]
 }
}

export function hull(b,w,d,h,c,stage,broken=false,cells=null){
 const len=d*.53,at=hullLines(w,d,h,cells)
 if(cells){
  cover(b,{...cells,col:c,skin:'oak'},(f,u,v,y)=>{
   const q=at(u,f*(1-v))
   q[1]+=y
   return q
  })
  if(cells.ruin<.34)for(const f of sides){
   const m=b.at(0,0,f*len,f<0?Math.PI:0)
   for(let i=-4;i<4;i++){
    const p=at(f,i/4),q=at(f,(i+1)/4)
    m.face('oak',drift,[p[0],-.1,0],[q[0],-.1,0],[q[0],q[1],0],[p[0],p[1],0])
   }
   m.beam('oak',tar,[0,0,0],[0,h*1.2,.45],.23)
   if(!cells.far)net(m.at(0,h*.72,.14),w*.58,h*.48,.09)
  }
  return
 }
 const end=broken?.5:1
 if(!stage){
  for(let i=-4;i<4;i++)for(let j=-3;j<3;j++){
   const a=i/4,t=(i+1)/4,u=j/3,v=(j+1)/3
   if(a>=end)continue
   const face=[at(a,u),at(t,u),at(t,v),at(a,v)]
   b.face('oak',j===-3||j===2?tar:c,...face,.77)
   b.face('oak',tar,...face.reverse())
  }
  b.tube('oak',tar,run(8,t=>at(t*2-1,0,.08)),.18,6)
  for(const f of sides){
   const p=at(f,0)
   b.beam('oak',drift,[0,0,p[2]*.89],[0,p[1]+.69,p[2]+f*.43],.31,.28)
   for(const k of sides)b.beam('oak',tar,[k*w*.24,0,p[2]*.84],at(f,k*.45),.18)
  }
 }else if(stage===1){
  for(let i=-4;i<=4;i+=w<5?2:1){
   const t=i/4
   b.tube('oak',i%2?drift:tar,run(6,u=>at(t,2*u-1,.074)),i%2?.109:.146,4)
  }
  for(const f of sides)for(const u of [.67,.98]){
   b.tube('oak',u===.67?drift:tar,run(8,t=>at(2*t-1,f*u,.092)),.074,4)
  }
 }else{
  for(const f of sides)for(const j of [1,2,3,5]){
   const u=j/6
   b.tube('oak',tar,run(8,t=>at((end+1)*t-1,f*u,.018)),.027,3)
  }
 }
}
