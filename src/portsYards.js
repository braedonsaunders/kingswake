// What people put round the houses that stand off the paving: steps up to the
// door, a hood over it, a lean-to, a fence as far as it will go, and behind
// the fence cabbages, washing and the wood for the winter.
import {streetRandom} from '../shared/streets.js'
import {sides,oak,honey,granite,soot} from './portsMason.js'
import {has} from './props.js'

const {sin,cos,min,max,abs,ceil,round,hypot,PI}=Math
const grey=[0x8f7f6d,0x9a8973,0x847463,0xa08c74],linen=[0xefe6d0,0xe4dcc8,0x7b2f25,0x2f5d6b,0x9a7b3f,0xd9d2c4],earth=0x4b3626
const pick=(l,r)=>l[r()*l.length|0]

export function yard(b,p,l,stage,d){
 const c=cos(p.a),s=sin(p.a),rng=streetRandom(p.seed^90913),{w}=p,D=p.d/2,W=w/2
 const at=(u,v)=>[p.x+c*u+s*v,p.z-s*u+c*v],g=(u,v)=>d.height(...at(u,v))-p.y
 const free=(u,v)=>{const q=at(u,v),o=d.world(...q);return !d.blocked(o.x,o.z)&&d.height(...q)>.3&&d.level(...q)===d.height(...q)}
 const hood=rng()<.55,shed=rng()<.5?(rng()<.5?-1:1):0,style=rng()<.55?'rail':'pale',tint=pick(grey,rng)
 const deep=4.5+rng()*4,left=1+rng()*3.2,right=1+rng()*3.2,z0=-D+1.2,z1=-D-deep
 const X0=-W-left,X1=W+right,wash=rng()<.55,crops=rng()<.7,wood=rng()<.6
 if(stage===1){
  // Up to the door, whatever the ground does.
  const drop=max(.12,-g(0,D+.9)),n=min(14,ceil(drop/.19))
  for(let i=0;i<n;i++){
   const z=D+.34+i*.3,low=min(g(-.8,z),g(.8,z))-.35,top=-.02-i*drop/n
   if(top<low)break
   b.box('stone',i%2?granite:l.rock,0,low,z,2.15,top-low,.34,.86)
  }
  if(n>4)for(const f of sides){const z=D+.3+n*.3;b.beam('oak',oak,[f*1.02,-.1,D+.25],[f*1.02,.95,D+.25],.1);b.beam('oak',oak,[f*1.02,-drop-.1,z],[f*1.02,-drop+.95,z],.1);b.beam('oak',honey,[f*1.02,.92,D+.25],[f*1.02,-drop+.92,z],.075)}
  if(hood){
   // Two slopes of slate on a light frame, tied back to the wall.
   const X=1.12,y0=2.62,y1=3.2,za=D+.02,zb=D+1.18,col=rng()<.5?l.roof:l.tile
   for(const f of sides){
    const up=[[f*X,y0,za],[f*X,y0,zb],[0,y1,zb],[0,y1,za]],under=up.map(([x,y,z])=>[x,y-.06,z]).reverse()
    b.face('slate',col,...(f>0?up.reverse():up),.9);b.face('oak',honey,...(f>0?under.reverse():under),.8)
    b.beam('oak',oak,[f*(X+.01),y0-.05,zb],[0,y1-.05,zb],.05,.12);b.beam('oak',oak,[f*X,y0-.05,za],[f*X,y0-.05,zb],.06,.08)
    b.beam('oak',oak,[f*.98,1.84,D+.08],[f*.98,2.56,D+1.06],.085);b.box('oak',oak,f*.98,2.5,D+.6,.08,.09,1.16)
   }
   b.beam('oak',oak,[-.98,2.56,D+1.08],[.98,2.56,D+1.08],.07,.09);b.beam('oak',oak,[0,2.56,D+1.08],[0,y1-.08,D+1.08],.07);b.beam('slate',col,[0,y1+.01,za],[0,y1+.01,zb+.03],.1,.06)
  }
  if(shed){
   // Boards on end, a slope of slate, and a door that does not quite shut.
   const k=1.9+rng()*.8,L=min(D*1.5,2.6+rng()*1.8),x=shed*(W+k/2),z=-D+L/2+.15,base=min(g(x-k/2,z-L/2),g(x+k/2,z-L/2),g(x-k/2,z+L/2),g(x+k/2,z+L/2))-.3,hi=2.75,lo=2.02
   b.box('stone',l.rock,x,base,z,k+.06,max(.1,.18-base),L+.06,.8)
   for(const e of [-1,1]){const boards=(w,h)=>[0,0,0,w/1.7,h/1.7,w/1.7,h/1.7,0],y=.18,zz=z+e*L/2,a=[x-shed*k/2,y,zz],q=[x+shed*k/2,y,zz],r=[x+shed*k/2,lo,zz],t=[x-shed*k/2,hi,zz];b.face('oak',tint,...(e*shed>0?[a,q,r,t]:[q,a,t,r]),.8,boards(k,2.2))}
   const xo=x+shed*k/2;b.face('oak',tint,...(shed>0?[[xo,.18,z+L/2],[xo,.18,z-L/2],[xo,lo,z-L/2],[xo,lo,z+L/2]]:[[xo,.18,z-L/2],[xo,.18,z+L/2],[xo,lo,z+L/2],[xo,lo,z-L/2]]),.8,[0,0,0,L/1.7,1.1,L/1.7,1.1,0])
   const e0=x-shed*(k/2),e1=x+shed*(k/2+.3),slab=y=>[[e0,hi+y+.1,z+L/2+.2],[e1,lo+y-.02,z+L/2+.2],[e1,lo+y-.02,z-L/2-.2],[e0,hi+y+.1,z-L/2-.2]],up=slab(0),under=slab(-.09)
   b.face('slate',l.roof,...(shed>0?up:up.reverse()),.9);b.face('oak',soot,...(shed>0?under.reverse():under))
   b.beam('oak',soot,[e1,lo-.06,z-L/2-.2],[e1,lo-.06,z+L/2+.2],.1);for(const e of [-1,1])b.beam('oak',soot,[e0,hi+.04,z+e*(L/2+.2)],[e1,lo-.07,z+e*(L/2+.2)],.1,.08)
   b.panel('oak',soot,x-shed*.1,.2,z+L/2+.02,.94,1.72);b.panel('oak',honey,x-shed*.1,.22,z+L/2+.035,.84,1.66,.75)
  }
  // The fence goes round, and stops where the neighbours or the lake begin.
  const run=[[-W-.05,z0],[X0,z0],[X0,z1],[X1,z1],[X1,z0],[W+.05,z0]]
  for(let k=0;k<5;k++){
   const [ax,az]=run[k],[bx,bz]=run[k+1],L=hypot(bx-ax,bz-az),m=max(1,round(L/1.85))
   if(k===(shed<0?0:shed>0?4:-1))continue
   let last=null
   for(let i=0;i<=m;i++){
    const u=ax+(bx-ax)*i/m,v=az+(bz-az)*i/m;if(!free(u,v)||(k===0||k===4)&&m>1&&i===1&&left+right>5.5){last=null;continue}
    const y=g(u,v);b.beam('oak',tint,[u,y-.4,v],[u,y+1.02,v],.1)
    if(last&&abs(last[1]-y)<.9){
     for(const h of style==='rail'?[.36,.68,.94]:[.3,.8])b.beam('oak',h>.9?honey:tint,[last[0],last[1]+h,last[2]],[u,y+h,v],.055,.09)
     if(style==='pale'){const q=hypot(u-last[0],v-last[2]),t=round(q/.2);for(let j=1;j<t;j++){const f=j/t,Y=last[1]+(y-last[1])*f;b.beam('oak',grey[(i+j)%4],[last[0]+(u-last[0])*f,Y+.06,last[2]+(v-last[2])*f],[last[0]+(u-last[0])*f,Y+1.0+.05*((i*7+j*3)%3),last[2]+(v-last[2])*f],.1,.022)}}
    }
    last=[u,y,v]
   }
  }
  if(crops)for(let r=0;r<3;r++){
   const v=-D-1.7-r*1.05,a=-W+.4,e=W-.6;if(v<z1+.5||!free(0,v))continue
   const m=round((e-a)/1.1);for(let i=0;i<m;i++){const u0=a+(e-a)*i/m,u1=a+(e-a)*(i+1)/m,y0=g(u0,v),y1=g(u1,v);if(!free((u0+u1)/2,v)||abs(y0-y1)>.5)continue
    b.face('rock',earth,[u0,y0-.04,v+.36],[u1,y1-.04,v+.36],[u1,y1+.17,v],[u0,y0+.17,v],.9);b.face('rock',earth,[u1,y1-.04,v-.36],[u0,y0-.04,v-.36],[u0,y0+.17,v],[u1,y1+.17,v],.8)}
  }
  if(wash){
   const u=X1-.6,a=[u,g(u,z0-.6),z0-.6],e=[u-.3,g(u-.3,z1+.6),z1+.6]
   if(free(a[0],a[2])&&free(e[0],e[2])){
    for(const q of [a,e])b.beam('oak',oak,[q[0],q[1]-.4,q[2]],[q[0],q[1]+2.05,q[2]],.09)
    const n=max(2,round(deep/1.15)-1),line=t=>[a[0]+(e[0]-a[0])*t,a[1]+(e[1]-a[1])*t+1.98-.5*t*(1-t),a[2]+(e[2]-a[2])*t]
    b.cord(Array.from({length:7},(_,i)=>line(i/6)),.012,0xc9b992,4)
    for(let i=0;i<n;i++){const t0=(i+.2)/n,t1=(i+.85)/n,q=line(t0),r=line(t1),h=.55+.6*rng(),o=.1*(rng()-.5),dye=pick(linen,rng),f=[[q[0]+o,q[1]-h,q[2]],[r[0]+o,r[1]-h*(.94+.1*rng()),r[2]],r,q];b.face('canvas',dye,...f,.88);b.face('canvas',dye,...f.slice().reverse(),.74)}
   }
  }
  return
 }
 const put=(n,u,v,a=rng()*6.28,k=1,y=0)=>{if(has(n)&&free(u,v))b.put(n,u,g(u,v)+y,v,a,k)}
 const f=rng()<.5?-1:1
 put('barrel',f*(W-.1),D+.62,0,.95);if(rng()<.5)put('bucket',f*(W-.75),D+.7);if(rng()<.55)put('bench',-f*(W*.62),D+.62,0,.95);if(rng()<.35)put('basket',-f*(W*.62)-.6,D+.75)
 if(wood){put('deadwood',-W-.75,-D+2.6,PI/2,1);put('stump',-W-1.9,-D+3.2);put('hatchet',-W-1.88,-D+3.2,0,1,.52)}
 if(rng()<.3)put('wheelbarrow',W+1.2,D-1.2);if(rng()<.25)put('trough',W+1.1,-.4,PI/2,.9);if(rng()<.3)put('hay',X0+1,z1+1.1)
 if(crops){const kinds=[pick(['cabbage','pumpkin'],rng),'cabbage',pick(['herbs','pumpkin','carrots'],rng)];for(let r=0;r<3;r++){const v=-D-1.7-r*1.05;if(v<z1+.5)continue;for(let u=-W+.8;u<W-.8;u+=.62+rng()*.2)if(rng()<.86)put(kinds[r],u,v,rng()*6,.8+.35*rng(),.12)}put('spade',W-.4,-D-1.4,.4,1,.02)}
 if(rng()<.35)for(let i=0;i<3;i++)put('hen',X0+.8+rng()*2,z1+1+rng()*2)
}
