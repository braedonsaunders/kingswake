// What people put round the houses that stand off the paving: steps up to the
// door, a hood over it, a lean-to, a fence as far as it will go, and behind
// the fence cabbages, washing and the wood for the winter.
import {boundary,fittings} from './peoples/fittings.js'
import {laidBy} from './portsPaving.js'
import {onHarbourPaving} from '../shared/courtWalks.js'
import {plant} from './portsGreens.js'
import {plot,streetRandom} from '../shared/streets.js'
import {sides,oak,honey,granite,soot} from './portsMason.js'
import {has} from './props.js'
import {log} from './backwoods.js'

const {sin,cos,min,max,abs,ceil,round,hypot,PI}=Math
const grey=[0x8f7f6d,0x9a8973,0x847463,0xa08c74],earth=0x5d4531
const pick=(l,r)=>l[r()*l.length|0]

// How far it is from here to the nearest path that people use.
import {offPath} from '../shared/streetYards.js'
// Washing: cut in strips, each from one width to another as it goes down, and
// hung in folds that open towards the hem. The wind has the same side of all of it.
const cut={
 sheet:w=>[[[0,-w,w],[.3,-w,w],[.75,-w,w],[1.12,-w,w]]],
 towel:()=>[[[0,-.24,.24],[.35,-.24,.24],[.78,-.24,.24]]],
 // A shirt hangs by its tail, arms down.
 shirt:()=>[[[0,-.3,.3],[.3,-.28,.28],[.6,-.27,.27],[.68,-.2,.2],[.74,-.09,.09]],[[.44,-.3,-.25],[.62,-.34,-.2],[.9,-.36,-.23],[1.12,-.36,-.25]],[[.44,.25,.3],[.62,.2,.34],[.9,.23,.36],[1.12,.25,.36]]],
 breeches:()=>[[[0,-.22,.22],[.14,-.23,.23],[.27,-.24,.24]],[[.27,-.24,.0],[.5,-.24,-.03],[.86,-.22,-.05]],[[.27,.0,.24],[.5,.03,.24],[.86,.05,.22]]],
 skirt:()=>[[[0,-.2,.2],[.25,-.29,.29],[.6,-.38,.38],[.92,-.44,.44]]]
},dyes={sheet:[0xf1e9d6,0xe9dfca,0xe2d8c6],towel:[0xefe6d0,0xb9a27c,0x9fb0ab],shirt:[0xefe6d3,0xe6dbc2,0x8ea3a8,0xb06a4c],breeches:[0x5a4a3a,0x44525c,0x7a6748],skirt:[0x8a3b2c,0x3c6070,0xa4823f,0x6d7a52]}
export function washing(b,line,L,rng){
 const blow=(rng()<.5?-1:1)*(.1+.16*rng())
 let s=.35+.2*rng()
 for(let n=0;n<9;n++){
  const kind=pick(['sheet','sheet','shirt','shirt','breeches','skirt','towel'],rng),half=kind==='sheet'?.5+.32*rng():kind==='towel'?.24:.31
  if(s+half*2>L-.3)break
  const m=s+half,at=line(m/L),to=line((m+.1)/L),dx=to[0]-at[0],dz=to[2]-at[2],q=hypot(dx,dz),tx=dx/q,tz=dz/q,dye=pick(dyes[kind],rng),phase=rng()*6.3,pleats=(kind==='sheet'?9:13)+4*rng(),deep=kind==='sheet'?.085:.05,long=.92+.16*rng()
  // Where a point of the cloth is: x along the line, y down from it.
  const point=(x,y)=>{
   const c=line((m+x)/L),k=min(1,y/.8),peg=half>.3?.035*(1-cos(PI*2*(x/half+1)))*max(0,1-y*1.6):0,o=blow*k*k*1.1+deep*(.25+.75*k)*sin(pleats*x+phase+y*.8)+deep*.4*k*sin(pleats*2.3*x-phase+y*2.1)
   return [c[0]-tz*o,c[1]-.012-y*long*(1-abs(blow)*.25*k)-peg*.6-.02*k*sin(pleats*x*.7+phase),c[2]+tx*o]
  }
  for(const strip of cut[kind](half)){
   const wide=max(...strip.map(r=>r[2]-r[1])),cols=wide>.9?20:wide>.4?10:4,rows=[]
   for(const side of [1,-1]){
    rows.length=0
    for(let r=0;r<strip.length*2-1;r++){
     const lo=strip[r>>1],hi=strip[(r+1)>>1],y=(lo[0]+hi[0])/2,x0=(lo[1]+hi[1])/2,x1=(lo[2]+hi[2])/2,row=[]
     for(let i=0;i<=cols;i++){
      const x=x0+(x1-x0)*i/cols,p=point(x,y),u=point(x+.02,y),v=point(x,y+.02),A=[u[0]-p[0],u[1]-p[1],u[2]-p[2]],B=[v[0]-p[0],v[1]-p[1],v[2]-p[2]]
      const N=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]],len=hypot(...N)*-side
      row.push(b.vertex('washing',dye,[p[0]+N[0]/len*.004,p[1],p[2]+N[2]/len*.004],N.map(q=>q/len),x*1.1+n,y*1.1,(side>0?.93:.86)-.13*side*sin(pleats*x+phase+y*.8)*min(1,.3+y)))
     }
     rows.push(row)
    }
    for(let r=1;r<rows.length;r++)for(let i=1;i<=cols;i++){const o=rows[r-1][i-1],p=rows[r-1][i],q=rows[r][i],t=rows[r][i-1];const k=side>0?[o,t,q,o,q,p]:[o,p,q,o,q,t];b.link('washing',k[0],k[1],k[2]);b.link('washing',k[3],k[4],k[5])}
   }
  }
  for(const x of half>.4?[-half+.04,0,half-.04]:[-.17,.17]){const c=point(x,0);b.box('oak',honey,c[0],c[1]-.035,c[2],.014,.07,.022)}
  s+=half*2+.08+.25*rng()
 }
}
// A bed of dug earth from u0 to u1: heaped up with a spade, not cut with a rule.
const heap=[[-.44,-.06],[-.33,.05],[-.15,.13],[.03,.155],[.2,.115],[.35,.04],[.45,-.06]]
export function bed(b,u0,y0,u1,y1,v,seed,first,last){
 let old
 const wob=(i,j)=>sin(i*2.3+j*1.7+seed%31*5.1)*.5+sin(i*5.9-j*3.1)*.5
 for(let i=0;i<=4;i++){
  const k=seed*4+i,u=u0+(u1-u0)*i/4,y=y0+(y1-y0)*i/4,end=first&&!i||last&&i===4,row=heap.map(([z,h],j)=>{
   const H=end?-.07:h+(h>0?.026*wob(k,j):0),Z=(end?.72:1)*z+.03*wob(k+3,j*.4),n=[end?(first&&!i?-.8:.8):.12*wob(k,j+2),.9,z*1.7],l=hypot(...n)
   return b.vertex('rock',earth,[u,y+H,v+Z],n.map(q=>q/l),u*.62,(z+h)*.62+v,.72+.28*max(0,h/.155))})
  if(old)for(let j=1;j<row.length;j++){const q=[old[j-1],old[j],row[j],row[j-1]];b.link('rock',q[0],q[1],q[2]);b.link('rock',q[0],q[2],q[3])}
  old=row
 }
}
// Split birch and maple, stacked between two stakes with the ends outward, and
// a block to split it on. Along z from z0 to z1, x at the wall side.
const heart=[0xd9b98c,0xcfa876,0xe2c79c,0xc39a68],rind=[0x8a7a68,0x6f5d4c,0xb7ada0,0x7c6854]
function billet(b,x,y,z,a,r,L,rng){
 // Quarters of a log, bark on the round side. a turns it about its length.
 const tint=pick(rind,rng),end=pick(heart,rng),n=rng()<.25?6:3,ring=n===6?Array.from({length:7},(_,i)=>[r*.72*cos(i*PI/3),r*.72*sin(i*PI/3)]):[[-.35*r,-.5*r],[.8*r,-.45*r],[.72*r,.32*r],[-.35*r,.8*r]]
 const c=cos(a),s=sin(a),q=ring.map(([v,h])=>[z+c*v-s*h,y+s*v+c*h]),m=q.length-(n===6?1:0),o=.04*(rng()-.5)
 for(let i=0;i<m;i++){const [z0,y0]=q[i],[z1,y1]=q[(i+1)%q.length],split=n===3&&(i===0||i===3);b.face('oak',split?end:tint,[x+o,y0,z0],[x+o,y1,z1],[x+o-L,y1,z1],[x+o-L,y0,z0],split?.8:.7)}
 for(const [X,f] of [[x+o,1],[x+o-L,-1]]){const at=q.slice(0,m).map(([Z,Y])=>b.vertex('plain',end,[X,Y,Z],[f,0,0],0,0,.8));for(let i=1;i<m-1;i++)f>0?b.link('plain',at[0],at[i+1],at[i]):b.link('plain',at[0],at[i],at[i+1])}
}
export function woodpile(b,x,z0,z1,g,rng){
 const L=.42,r=.085,n=ceil((z1-z0)/(r*1.95)),rows=5+(rng()*3|0)
 for(const z of [z0-.1,z1+.1])b.beam('oak',oak,[x-L*.6,g(x,z)-.35,z],[x-L*.6,g(x,z)+rows*r*1.62+.18,z],.07)
 for(let j=0;j<rows;j++)for(let i=0;i<n-(j===rows-1?2+(rng()*4|0):0);i++){const z=z0+r+(i+(j%2)*.4)*r*1.95;if(z>z1)continue;billet(b,x,g(x-L/2,z)+r*.7+j*r*1.62,z,rng()*6.3,r*(.92+.3*rng()),L*(.92+.14*rng()),rng)}
}
export function yard(b,p,l,stage,d){
 const {rng,D,W,hood,shed,tint:shade,deep,left,right,z0,z1,X0,X1,wash,crops,wood,f,bench,hens}=plot(p),c=cos(p.a),s=sin(p.a),{w}=p,tint=grey[shade*4|0]
 const at=(u,v)=>[p.x+c*u+s*v,p.z-s*u+c*v],g=(u,v)=>d.height(...at(u,v))-p.y
 const free=(u,v,way=0)=>{const q=at(u,v),o=d.world(...q);if(way&&offPath(d,...q)<way)return false;return !d.blocked(o.x,o.z)&&d.height(...q)>.3&&d.level(...q)===d.height(...q)}
 if(stage===1){
  // Up to the door, whatever the ground does.
  const drop=max(.12,-g(0,D+.9)),n=min(14,ceil(drop/.19))
  const tread=laidBy(l.style.id)
  for(let i=0;i<n;i++){
   const z=D+.34+i*.3,low=min(g(-.8,z),g(.8,z))-.35,top=-.02-i*drop/n
   if(top<low)break
   b.box('stone',i%2?granite:l.rock,0,low,z,2.15,top-low,.34,.86,tread,null,0,'street')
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
    const u=ax+(bx-ax)*i/m,v=az+(bz-az)*i/m;if(!free(u,v,.95)||(k===0||k===4)&&m>1&&i===1&&left+right>5.5){last=null;continue}
    const y=g(u,v);b.beam('oak',tint,[u,y-.4,v],[u,y+1.02,v],.1)
    if(last&&abs(last[1]-y)<.9){
     boundary(b,l.style||fittings(l.port.people?.[0]),last,[u,y,v])
    }
    last=[u,y,v]
   }
  }
  if(crops)for(let r=0;r<3;r++){
   const v=-D-1.7-r*1.05,a=-W+.4,e=W-.6;if(v<z1+.5||!free(0,v))continue
   const m=round((e-a)/1.1);for(let i=0;i<m;i++){const u0=a+(e-a)*i/m,u1=a+(e-a)*(i+1)/m,y0=g(u0,v),y1=g(u1,v);if(!free((u0+u1)/2,v,1)||abs(y0-y1)>.5)continue
    bed(b,u0,y0,u1,y1,v,r*31+i,!i,i===m-1)}
  }
  if(wash){
   const u=X1-.6,a=[u,g(u,z0-.6),z0-.6],e=[u-.3,g(u-.3,z1+.6),z1+.6]
   if(free(a[0],a[2])&&free(e[0],e[2])){
    for(const q of [a,e])b.beam('oak',oak,[q[0],q[1]-.4,q[2]],[q[0],q[1]+2.05,q[2]],.09)
    const line=t=>[a[0]+(e[0]-a[0])*t,a[1]+(e[1]-a[1])*t+1.98-.5*t*(1-t),a[2]+(e[2]-a[2])*t]
    b.cord(Array.from({length:9},(_,i)=>line(i/8)),.005,0xc9b992,4);washing(b,line,hypot(e[0]-a[0],e[2]-a[2]),rng)
   }
  }
  return
 }
 sideGarden(b,p,W,D,shed,free,g)
 const put=(n,u,v,a=rng()*6.28,k=1,y=0,way=n==='barrel'||n==='bucket'?0:.8)=>{if(has(n)&&free(u,v,way))b.put(n,u,g(u,v)+y,v,a,k)}
 put('barrel',f*(W-.1),D+.62,0,.95);if(rng()<.5)put('bucket',f*(W-.75),D+.7);if(bench)put('bench',-f*(W*.62),D+.62,0,.95);if(rng()<.35)put('basket',-f*(W*.62)-.6,D+.75)
 if(wood){
  const x=-W-.1,z0=-D+.7,z1=min(D-.9,-D+3.1);if(z1-z0>1&&!(shed<0)&&free(x-.3,z0,.8)&&free(x-.3,z1,.8))woodpile(b,x,z0,z1,g,rng)
  const u=-W-1.9,v=-D+3.2;if(free(u,v,.8)){
   const y=g(u,v);log(b,[u,y-.12,v],[u,y+.5,v],.27,{tint:0x7c6a58,end:0xc9a271,sides:14,top:.25});put('hatchet',u+.02,v,0,1,.49)
   for(let i=0;i<9;i++){const a=2.2+rng()*3.4,k=.5+rng()*.75,p=u-sin(a)*k*.9,q=v+cos(a)*k;if(free(p,q,.6)&&hypot(p+W+1.5,q+D-4.02)>.42)billet(b.at(p,g(p,q),q,rng()*6.3),.2,.055,0,rng()*6.3,.09,.42,rng)}
  }
 }
 if(rng()<.3)put('wheelbarrow',W+1.2,D-1.2);if(rng()<.25)put('trough',W+1.1,-.4,PI/2,.9);if(rng()<.3)put('hay',X0+1,z1+1.1)
 if(crops){const kinds=[pick(['cabbage','pumpkin'],rng),'cabbage',pick(['herbs','pumpkin','carrots'],rng)];for(let r=0;r<3;r++){const v=-D-1.7-r*1.05;if(v<z1+.5)continue;for(let u=-W+.8;u<W-.8;u+=.62+rng()*.2)if(rng()<.86)put(kinds[r],u,v,rng()*6,.8+.35*rng(),.12,1.6)}put('spade',W-.4,-D-1.4,.4,1,.02)}
 if(hens)for(let i=0;i<3;i++)put('hen',X0+.8+rng()*2,z1+1+rng()*2)
}

// Leave the two-person walk open, even at a fork. The low edge follows
// the wander of the walkers. Longer grasses grow in banks behind it.
export function* banks(b,d){
 for(const [x,z,u,v] of d.lanes){
  const L=hypot(u-x,v-z)
  if(L<1)continue
  const c=(u-x)/L,s=(v-z)/L,a=Math.atan2(-s,c)
  // Only streets that can reach this verge matter at a crossing.
  const near={lanes:d.lanes.filter(([a,b,h,k])=>
   max(a,h)>min(x,u)-5&&min(a,h)<max(x,u)+5&&max(b,k)>min(z,v)-5&&min(b,k)<max(z,v)+5)}
  let budget=0
  const rng=streetRandom(d.seed^round(97*x+331*z+91*u+213*v))
  for(const f of sides){
   const phase=rng()*6.28
   for(let i=.14;i<L-.18;i+=.28+rng()*.26){
    if(++budget===32){budget=0;yield}
    const t=i/L,w=.55*sin(i*.31+x)*min(1,t*4,4-t*4)
    const lush=.5+.26*sin(i*.67+phase)+.22*cos(i*1.42+phase)
    const offset=w+f*(1.27+.54*rng()+.15*sin(i*.79))
    const along=x+c*i,depth=z+s*i
    for(let k=0;k<3;k++){
     if(k===2&&lush<.36)continue
     const r=offset+f*k*(.51+rng()*.23)
     const X=along+s*r,Z=depth-c*r
     if(d.paved(X,Z)||offPath(near,X,Z)<1.12)continue
     const o=d.world(X,Z)
     if(d.blocked(o.x,o.z)||onHarbourPaving(d.port.id,o.x,o.z))continue
     const y=d.height(X,Z)
     if(y<.53)continue
     const h=.18+.12*k+.22*lush
     if(abs(d.height(X+c*.29,Z+s*.29)-y)>.18)continue
     // Turn each spray out of the bank at its own angle. Narrow
     // upright sprays keep the ground visible between the leaves.
     const kind=k===2&&lush>.61?14:rng()<.15?4:k===1&&rng()<.18?11:10
     const tint=k===2?0xb7be75:rng()<.4?0xc1c776:0xa0ac62
     const angle=a+1.67*(rng()-.5)
     if(k>0){
      const w=.43+.24*rng()
      b.spray(kind,[X,y-.068,Z],[X+s*.17*f,y+h,Z-c*.17*f],
       [cos(angle)*w,0,-sin(angle)*w],[s*f*.6,.8,-c*f*.6],{bow:.063,steps:2,color:tint})
     }
     if(k===2)continue
     for(let j=0;j<(k?3:6);j++){
      const r=rng()*.36,q=j*2.4+angle,l=cos(q),m=sin(q)
      const dx=X+l*r,dz=Z+m*r,len=h*(.41+.59*rng())
      const foot=[dx,y-.072,dz],edge=[dx+m*.031,y-.064,dz-l*.031]
      b.face('oak',j%3?tint:0xb4a55e,edge,foot,[dx+l*len*.34,y+len,dz+m*len*.34],null,.32)
     }
    }
   }
  }
  yield
 }
}

// The narrow plot beside a cottage can be seen from the road. Stack
// wood against the wall, then leave the way round to the back open.
// The bed runs parallel to it on the far side of that passage.
function sideGarden(b,p,W,D,shed,free,g){
 if(shed===1||D<2.43)return
 const rng=streetRandom(p.seed^0x3168)
 const end=D-1.82,start=-D+1.53
 const room=(x,z)=>free(x,z,1.76)&&free(x,z+.38,1.55)&&free(x,z-.38,1.55)
 if(end-start>1.24&&[start,(end+start)/2,end].every(z=>room(W+.46,z))){
  const near=-min(end,start+2.08)
  woodpile(b.at(0,0,0,PI),-W-.15,near,-start,(x,z)=>g(-x,-z),rng)
 }
 const a=W+2.51,m=b.at(a,0,0,PI/2)
 const count=Math.floor((end-start)/.76)
 for(let j=0;j<count;j++){
  const z=start+(j+.5)*.76
  if(![a-.38,a,a+.46].every(x=>room(x,z)))continue
  const lo=g(a,z-.38),hi=g(a,z+.38)
  if(abs(hi-lo)>.25||abs(g(a-.39,z)-g(a+.39,z))>.22)continue
  bed(m,-z-.38,hi,-z+.38,lo,0,p.seed%31+j,!j,j===count-1)
  const y=g(a,z)
  const crop=j%3?'cabbage':'herbs'
  if(has(crop))b.put(crop,a,y+.116,z,rng()*6.28,.83+.23*rng())
  for(let i=0;i<4;i++){
   const x=a+.51+.14*rng(),v=z-.3+i*.18
   if(!free(x,v,1.5))continue
   const h=.49+.19*rng()+.099*sin(z*2.27)
   plant(b,14,x,g(x,v)-.074,v,h,.78,PI/2+rng()*.86,{color:0xb0c38d})
  }
 }
}
