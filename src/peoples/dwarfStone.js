// A course can draw in on all four faces. The last few inches of a lintel
// slope away from the eye so even a low sun catches the arris.
import {brass,gilt,iron,oak,sides,soot} from '../portsMason.js'

export const pink=0xc3a697,grey=0x999798,light=0xc7bfb1,basalt=0x595863,copper=0x55877e
const {min,round}=Math

export function course(b,m,c,y,w,d,h,W,D,shade=.68){
 const ring=(x,y,z)=>[[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]]
 const a=ring(w/2,y,d/2),t=ring(W/2,y+h,D/2)
 for(let i=0;i<4;i++){
  const j=(i+1)%4
  b.face(m,c,a[i],a[j],t[j],t[i],shade)
 }
 b.face(m,c,...t)
 b.face(m,c,...a.reverse())
}

// The mark of the masons is two links passing through one another.
// Put the dark cut down first and leave one lip of the stone in the light.
export function knot(b,x,y,z,r,c=brass){
 for(const f of sides){
  const p=(i,j,d)=>[x+r*(i+f*.44),y+r*j,z+d]
  for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const d=f*u>0||f*v<0?.008:.003
   for(const [w,k,col] of [[1,d,soot],[.88,d+.002,c]]){
    const t=k===d?.52:.65
    b.face('brass',col,p(u*w,v*w,k),p(-v*w,u*w,k),p(-v*t,u*t,k),p(u*t,v*t,k))
   }
  }
 }
}

export function frieze(b,x,y,z,w,h,c){
 const n=Math.max(1,round(w/h/2.5)),step=w/n
 b.panel('dressed',basalt,x,y-h/2,z,w,h)
 for(let i=0;i<n;i++){
  const u=x+(i+.5-n*.5)*step
  knot(b,u,y,z+.006,h*.43,c)
  for(const f of sides){
   b.panel('brass',c,u+f*step*.37,y-.055*h,z+.01,step*.24,h*.11)
   b.panel('brass',c,u+f*step*.48,y-.22*h,z+.011,step*.04,h*.44)
  }
 }
}

// The opening has clipped shoulders. Sides return to the inset grille,
// with the sill pitching down to carry water clear.
export function grille(b,x,y,z,w,h,hot,depth=.18){
 bars(b,x,y,z,w,h,hot)
 surround(b,x,y,z,w,h,depth)
}
export function bars(b,x,y,z,w,h,hot){
 b.panel('plain',0x221b19,x,y-.048,z,w+.19,h+.17)
 b.panel(hot?'lit':'pane',hot?0xff9b41:0x3d464a,x,y,z+.014,w,h,hot?1.3:.42)
 const n=round(w/.33)
 for(let i=1;i<n;i++)b.panel('brass',iron,x+w*(i/n-.5),y,z+.056,.069,h)
}
export function surround(b,x,y,z,w,h,depth=.18){
 const X=w*.5,k=min(X*.45,h*.24)
 const edge=(r,t)=>[[-X-r,-r],[X+r,-r],[X+r,h-k+t],[X-k+t,h+r],[-X+k-t,h+r],[-X-r,h-k+t]]
 const cut=edge(0,0),lip=edge(.082,.034),rim=edge(.22,.1)
 for(let i=0;i<6;i++){
  const j=(i+1)%6
  const P=(q,k,d)=>[x+q[k][0],y+q[k][1],z+d]
  b.face('dressed',i?basalt:grey,P(lip,i,depth),P(lip,j,depth),P(cut,j,.022),P(cut,i,.022),.8)
  b.face('dressed',i===3?light:grey,P(rim,i,depth),P(rim,j,depth),P(lip,j,depth),P(lip,i,depth))
  b.face('dressed',grey,P(rim,i,-.08),P(rim,j,-.08),P(rim,j,depth),P(rim,i,depth),.55)
 }
}
export function sill(b,x,y,z,w,h){
 const X=w*.5,depth=.18
 b.box('dressed',light,x,y-.235,z+depth*.6,w+.63,.155,depth*1.6)
 b.box('brass',iron,x,y+h*.2,z+.063,w,.054,.042)
 for(const f of sides)b.box('brass',iron,x+f*(X-.076),y,z+.047,.052,h,.059)
}

export function stack(b,y,h,w,hot,stage){
 const t=y+h
 if(!stage){
  course(b,'granite',grey,y,w*1.67,w*1.52,h,w,w)
  b.box('dressed',basalt,0,t-.3,0,w+.3,.33,w+.3)
  b.box(hot?'fire':'plain',hot?0x782409:soot,0,t,0,w*.79,.26,w*.79,2.3)
  course(b,'dressed',grey,t+.25,w+.22,w+.22,.23,w,w)
  if(hot)b.effect('smoke',0,t+.51,0,w*.72)
 }else if(stage===1){
  for(const f of sides)for(const k of sides)b.box('brass',iron,f*w*.4,t-.04,k*w*.4,.14,.34,.14)
  for(let i=0;i<4;i++)b.at(0,0,0,i*Math.PI/2).box('brass',iron,0,t,w*.41,.085,.3,.067)
  b.box('brass',iron,0,t-.56,0,w+.19,.14,w+.19)
  b.box('plain',soot,0,t+.48,0,w*.64,.02,w*.64)
 }
}

// The jib is stayed to the foot of the kingpost. A pair of cheeks
// straddle the sheave, with a chain down to the empty stone grab.
export function crane(b,stage){
 if(!stage){
  b.box('oak',soot,0,0,0,3.23,.21,.65)
  b.box('oak',oak,0,0,-.75,.58,.26,2.62)
  b.box('oak',soot,0,0,0,.43,4.67,.48)
  b.beam('oak',oak,[0,.09,-1.78],[0,3.55,0],.29)
  for(const f of sides){
   b.beam('oak',oak,[f*1.41,0,0],[0,2.6,0],.28)
   b.beam('oak',oak,[f*.19,1.76,-.33],[f*.19,5.42,4.24],.23,.28)
   b.beam('oak',soot,[f*.19,4.5,-.27],[f*.19,5.42,4.24],.19)
  }
  b.beam('plain',iron,[0,.5,-1.72],[0,4.81,.05],.07)
  b.beam('plain',iron,[0,4.81,.05],[0,5.68,4.21],.07)
  b.box('plain',iron,0,1.72,4.37,.057,3.8,.061)
 }else if(stage===1){
  for(const y of [.21,1.58,2.84,4.34])b.box('brass',iron,0,y,0,.52,.17,.55)
  for(const [y,z] of [[4.55,0],[5.39,4.2],[.78,-1.46]]){
   b.beam('brass',iron,[-.46,y,z],[.46,y,z],.245)
   for(const f of sides)b.box('brass',brass,f*.47,y-.064,z,.042,.13,.13)
   b.facets('brass',iron,0,y-.21,z,.25,.42,.25,8)
  }
  for(let j=0;j<23;j++)b.box('brass',iron,0,1.8+j*.157,4.37,j%2?.1:.037,.115,j%2?.037:.11)
  for(const f of sides){
   b.beam('brass',iron,[0,1.76,4.37],[f*.52,.99,4.37],.092)
   b.beam('brass',iron,[f*.52,.99,4.37],[f*.33,.76,4.37],.1)
  }
 }
}

export function standard(b,w,h,c){
 for(const f of sides)b.box('brass',iron,f*w*.46,-.042,-.28,.078,.087,.67)
 b.box('brass',brass,0,0,0,w*1.32,.075,.084)
 const point=(u,v)=>[u*w,-v*h+(v>.95&&Math.abs(u)>.33?w*.16:0),.05+.07*Math.sin(13*u+.72*v)]
 const cols=[-.5,-.451,-.29,-.1,.1,.29,.451,.5]
 for(let i=1;i<cols.length;i++){
  const x=cols[i-1],y=cols[i]
  for(const [a,d] of [[0,.42],[.42,.96],[.96,1]]){
   const colour=i===1||i===7||a===.96?brass:c
   const strip=[point(x,d),point(y,d),point(y,a),point(x,a)]
   b.face('canvas',colour,...strip,.76)
   b.face('canvas',colour,...strip.reverse())
  }
 }
 knot(b,0,-h*.37,.13,w*.295,gilt)
 for(const f of sides)b.panel('brass',brass,f*.08*w,-h*.81,.13,.045*w,h*.29)
}

export function lantern(b,s){
 b.box('brass',iron,0,0,.31,.096,.1,.82)
 b.beam('brass',iron,[0,-.34,0],[0,.016,.49],.065)
 b.lamp(0,-.09,.63,s,{glow:1.82,tint:0xff9a35})
 b.box('brass',brass,0,-.13,.63,.044,.19,.044)
}
