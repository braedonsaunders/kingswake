import {vessel} from './portsCraft.js'
import {washing} from './portsYards.js'
// Quay work in the existing timber, stone and metal batches. The marks
// grow out of the inner pair of mooring posts above the coils of line.
import {moorings,streetRandom} from '../shared/streets.js'
import {quayLanes} from '../shared/quayLanes.js'
import {cartway} from './portsPaving.js'
import {sides,honey,soot,oak,brass,lime,iron,granite} from './portsMason.js'
import {plant} from './portsGreens.js'

const {PI,sin,cos,hypot}=Math
const coal=0x242328,ember=0xc44921

// Worn wheel beds. Follow both the pitch and the bends, with the old
// patches broken up where a paver has replaced individual broken stones.
function ruts(b,p,d,colour){
 const {axis,sections}=cartway(p,d),rng=streetRandom(d.seed+p.front)
 const at=(x,z,h)=>[axis(z)+x,h+(p.d/2-z)*(p.end-p.y)/p.d,z]
 const patch=(m,c,l,r,z,u,h)=>sections(z,u,(a,k)=>{
  b.face(m,c,at(l,a,h),at(r,a,h),at(r,k,h),at(l,k,h))
 })
 const planks=p.type==='boards'
 for(const f of sides){
  for(let z=p.d/2;z>-p.d/2+.05;){
   const x=f*.98+.074*sin(z*.62+p.z)+rng()*.047,w=.12+rng()*.13
   const v=Math.max(-p.d/2,z-.4-rng()*1.3)
   patch('shade',iron,x-w,x+w,z,v,.009)
   if(rng()>.42)patch('shade',iron,x-.081,x+.081,z,v,.012)
   z=v+rng()*-.17
  }
  for(let i=0;i<p.d/3;i++){
   const z=p.d/2-.14-rng()*(p.d-1.15),x=f*(1.21+rng()*.36)
   for(let j=0;j<3;j++){
    const u=x+f*rng()*.33,t=z-j*.28
    patch(planks?'boardwood':'dressed',j===0?colour:j===1?0x8a7761:0xb29e80,u-.25,u+.25,t,t-.26,.016)
   }
  }
 }
}

// A row of split flags bedded in the slope. Each carries the fall of
// its own short stretch of hill, with deep sides below the soil.
function path(b,d,points,c,width){
 const rng=streetRandom(d.seed)
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[u,v]=points[i],dx=u-x,dz=v-z,L=hypot(dx,dz)
  const n=Math.ceil(L/.78),a=Math.atan2(-dx,-dz),step=L/n
  for(let j=0;j<n;j++){
   const t=(j+.5)/n,X=x+dx*t,Z=z+dz*t
   const rise=d.level(X+dx/n/2,Z+dz/n/2)-d.level(X-dx/n/2,Z-dz/n/2)
   for(const f of sides){
    const w=width*(.79+rng()*.2),h=w*.5+.022
    const q=X+f*cos(a)*h,r=Z-f*sin(a)*h
    b.at(q,d.level(q,r),r,a).box('dressed',c[j%3],0,-.34,0,w,.39+rng()*.018,step-.044,.82,null,null,rise)
   }
  }
 }
}

function cap(m,h,c){
 m.round('oak',soot,0,-.1,0,.18,h+.1,.134,9)
 for(const y of [.12,h-.3,h-.11])m.round('brass',c,0,y,0,.19,.09,.19,9)
 m.box('oak',oak,0,h,0,.59,.15,.47)
}
function smith(m,f){
 cap(m,1.77,brass)
 m.box('plain',coal,0,1.91,0,1,.17,.52)
 m.round('plain',iron,0,2.08,0,.43,.48,.29,8)
 m.box('plain',iron,0,2.52,0,1.36,.42,.52)
 m.box('brass',brass,0,2.91,0,1.42,.084,.55)
 for(let i=0;i<6;i++)m.box('plain',iron,f*(.74+i*.12),2.56+i*.045,0,.15,.39-i*.055,.41-i*.06)
 m.beam('oak',honey,[-.64*f,2.98,0],[.5*f,4.39,0],.14)
 m.beam('plain',coal,[.06*f,4.45,0],[.78*f,3.85,0],.39)
 m.beam('brass',ember,[.08*f,4.44,0],[.23*f,4.32,0],.41)
 m.beam('plain',iron,[0,1.63,0],[0,1.63,.39],.07)
 m.lamp(0,1.63,.36,1.25)
}
function grind(b,d,[x,z]){
 const m=b.at(x,d.height(x,z)+.55,z,-.23)
 for(const f of sides){
  for(const g of sides)m.box('oak',soot,f*1.17,-1.34,g*.78,.16,3.64,.16)
  m.beam('oak',honey,[f*1.17,1.49,.78],[f*.51,2.14,.78],.12)
  m.box('oak',oak,0,2.05,f*.78,2.8,.29-f*.152,.18)
 }
 m.box('stone',coal,0,-1.36,0,2.63,1.36,1.88)
 for(let i=0;i<12;i++)m.box('oak',i%3?honey:oak,(i-5.5)*.264,2.28,0,.26,.115,2.08,.8,null,null,-.42)
 m.put('grindstone',0,0,0,.15)
 m.put('tub',-.92,0,.27,-.1,.88)
 m.put('bucket',.91,0,.35,.28,1.24)
 m.lamp(-.74,2.06,.79,1.24)
 path(b,d,[[25,-21],[24.7,-26],[25.4,-30],[27,-32],[31.36,-32.6]],[0x835846,0x8e8171,0x674937],.73)
 for(const f of sides)for(let i=0;i<14;i++){
  const u=25+f*(1.7+.32*sin(i)),v=-22-i*.56
  plant(b,i%2?2:10,u,d.height(u,v)-.085,v,.45,.62,i)
 }
}

function loft(m,f){
 cap(m,3.95,honey)
 m.beam('oak',oak,[-.4*f,1.74,0],[2.08*f,2.05,0],.115)
 m.beam('oak',oak,[-.22*f,3.45,0],[1.04*f,4.16,0],.086)
 const a=[.07*f,1.8,0],b=[1.96*f,2.08,0],c=[.92*f,4,0],e=[.07*f,3.48,0]
 const stripe=(s,t,col)=>{
  const at=(p,q,k)=>p.map((v,i)=>v+(q[i]-v)*k)
  const points=[at(a,e,s),at(b,c,s),at(b,c,t),at(a,e,t)]
  m.face('canvas',col,...points)
  m.face('canvas',col,...points.reverse())
 }
 stripe(0,.12,0x286e7c);stripe(.12,.74,lime);stripe(.74,.84,0xb74229);stripe(.84,1,lime)
 m.cord([[0,3.96,0],[1.4*f,2.86,0],[2*f,2.04,0]],.024)
 m.lamp(0,1.73,.068)
}
function washDay(b,d,[x,z]){
 const a=[-24.36,10.63,-32.92],e=[-16.67,10.59,-31.6]
 const line=t=>[a[0]+t*(e[0]-a[0]),a[1]+t*(e[1]-a[1])-2.08*t*(1-t),a[2]+t*(e[2]-a[2])]
 b.cord(Array.from({length:13},(_,i)=>line(i/12)),.024)
 washing(b,line,hypot(a[0]-e[0],a[2]-e[2]),streetRandom(d.seed))
 const m=b.at(x,d.height(x,z)+.32,z)
 m.box('stone',granite,0,-.84,0,2.25,.84,1.46)
 for(let i=0;i<8;i++)m.box('oak',oak,(i-3.5)*.28,0,0,.27,.09,1.46)
 m.put('tub',-.47,.09,0,0,1.6)
 m.put('bucket',.72,.09,-.32,.4,1.1)
 m.put('basket',.61,.09,.32,-.65,1.35)
 path(b,d,[[-20,-21],[-20.46,-26],[-20.2,-30],[-20.94,-34],[-23.66,-36.16]],[0xa69a87,0x787369,0xb6a58e],.68)
 for(let i=0;i<18;i++){
  const u=-18.74+.13*cos(i),v=-23-i*.58
  plant(b,i%3?10:4,u,d.height(u,v)-.08,v,.49,.66,i)
 }
}

function racePaddles(m,f){
 cap(m,1.67,brass)
 m.round('oak',honey,0,1.8,0,.11,.68,.071,8)
 for(const s of sides){
  const c=f*s>0?0xc53b1d:0x168375
  const at=y=>[s*(y-2.47)*.53,y,.1*s]
  m.beam('oak',honey,at(1.56),at(4.2),.112)
  m.beam('oak',c,at(3.04),at(4.12),.46,.12)
  m.beam('oak',lime,at(3.28),at(3.42),.47,.14)
  m.beam('oak',brass,at(4.1),at(4.24),.35,.13)
 }
 for(let i=0;i<4;i++)m.round('hemp',lime,0,2.32+i*.069,0,.24,.052,.24,9)
}
// Woven reed runners. The transverse sticks are bound in groups
// with double bindings, leaving a narrow strip of old planks visible.
function mats(b,x,z,n,colour,w=1.9){
 for(let i=0;i<n;i++){
  const m=b.at(x,0,z-i*3.14)
  for(let j=0;j<31;j++){
   const u=j*.09
   m.face('oak',j%24<3?colour:j%3?0xcc9756:0xe5be81,[-w/2,.022,-u],[w/2,.022,-u],[w/2,.022,-u-.086],[-w/2,.022,-u-.086])
  }
  for(const f of sides)m.box('hemp',soot,f*w*.39,.018,-1.38,.04,.012,2.82)
 }
}
function sunFish(b,d,[x,z]){
 const m=b.at(x,d.level(x,z),z,-PI/2)
 mats(b.at(0,d.court,0),18.64,-23.3,6,0x237c71,1.37)
 for(const f of sides){
  m.round('oak',oak,f*1.23,0,-.43,.084,2.82,.064)
  m.round('oak',oak,f*.88,0,.47,.074,.85)
  m.beam('oak',honey,[f*1.23,1.77,-.43],[f*.86,.84,.47],.083)
 }
 m.box('oak',honey,0,.8,0,2.63,.095,1.13)
 m.box('oak',oak,0,2.51,-.43,2.8,.11,.12)
 for(let i=0;i<8;i++){
  const u=(i-3.5)*.29
  const c=i%2?0x267973:0x9e4627
  m.beam('hemp',lime,[u,2.62,-.41],[u,2.19,-.34],.035)
  m.round('plain',c,u,2,-.34,.034,.32,.138,6)
  m.round('plain',i%2?0x83ab98:0xe39764,u,1.55,-.34,.093,.46,.034,6)
  m.round('plain',lime,u,1.45,-.34,.015,.1,.093,6)
 }
 m.put('fishbasket',-.7,.895,0,.42)
 m.put('trout',.39,.895,.15,.38)
 m.put('pike',.6,.895,-.11,.13)
 m.put('trap',.7,0,0,.4)
 m.put('netheap',-.43,0,0,-.2,.78)
}

function glaze(m,f){
 cap(m,1.68,iron)
 m.round('plain',iron,0,1.83,0,.24,.23,.66,9)
 vessel(m,0,2.06,0,f>0?0x16827e:0xd15924,1.93,false)
 for(const s of sides){
  const x=s*.69
  m.beam('brass',brass,[x*.83,3.78,0],[x*1.63,3.32,0],.13)
  m.beam('brass',brass,[x*1.63,3.32,0],[x*.99,2.63,0],.13)
 }
}
function drying(b,d,[x,z]){
 const m=b.at(x,d.height(x,z)+.42,z,.19)
 for(const f of sides)for(const g of sides)m.box('oak',soot,f*.96,-.95,g*.55,.13,2.84,.13)
 for(let j=0;j<3;j++){
  m.box('oak',oak,0,j*.85,0,2.4,.118,1.26)
  for(let k=0;k<4;k++)vessel(m,(k-1.5)*.51,j*.85+.118,.17,[0x227f80,0xe49d41,0xbb5124][(k+j)%3],.54+.14*((k+j)%2),true)
 }
 path(b,d,[[-22.74,-23],[-22.84,-27],[-23.44,-31],[-25.36,-33.77]],[0xad6b48,0xb28769,0x6c543e],.45)
}

function castle(m,f){
 cap(m,1.63,brass)
 const c=f>0?lime:coal
 m.facets('dressed',c,0,1.78,0,.42,.34,.57,8)
 m.facets('dressed',c,0,2.12,0,.57,.95,.37,8)
 m.facets('brass',brass,0,3.07,0,.42,.17,.69,8)
 m.facets('dressed',c,0,3.24,0,.69,.28,.69,8)
 for(let i=0;i<8;i++)m.at(0,0,0,i*PI/4).box('dressed',c,0,3.5,.52,.31,.42,.25)
 m.box('plain',f>0?coal:lime,0,2.4,0,.15,.45,1.03)
}
// Regimental linen hung between the barracks and the back of the shops.
function colours(b,d){
 const m=b.at(0,d.court,0)
 for(const z of [-29.4,-38.18]){
  const line=t=>[-25.48+t*5.8,4.74-2.44*t*(1-t),z+.37*t]
  m.cord(Array.from({length:11},(_,i)=>line(i/10)),.024)
  washing(m,line,5.8,streetRandom(d.seed+Math.floor(z)))
 }
 for(let i=0;i<14;i++)for(const f of sides){
  const x=-23+f*.38,z=-24-i*1.94
  m.box('dressed',i%2?0x75432e:0x595351,x,.003,z,.28,.013,.51)
  m.box('dressed',0xd4ba89,x,.003,z+.36,.28,.013,.13)
 }
}

// Stretched red hide and beaten copper around the bases of the horns.
function tusk(m,f){
 cap(m,1.49,brass)
 const horn=(i,j)=>{
  const t=i/13,a=j*PI*2/9,r=.41*(1-t)+.004
  return [f*(1.32*t*t-.71*t)+r*sin(a),1.6+3.08*t,r*cos(a)]
 }
 for(let i=0;i<13;i++)for(let j=0;j<9;j++){
  m.face('dressed',i<3?brass:lime,horn(i,j),horn(i,j+1),horn(i+1,j+1),horn(i+1,j))
 }
 for(const s of sides)m.beam('oak',soot,[s*.41,1.59,.1],[-s*.82,3.44,.41],.12)
 m.box('plain',iron,0,2.44,.35,.24,.3,.68)
 hide(m.at(0,2.59,.52),.81)
}
function hide(m,r){
 for(let i=0;i<12;i++){
  const a=i*PI/6,p=t=>[r*sin(t),r*cos(t),0]
  m.face('canvas',i%3?0x932c1d:0x61332a,p(a),[0,0,.19],p(a+PI/6))
  m.beam('brass',brass,p(a),p(a+PI/6),.083)
 }
 m.box('plain',iron,0,-.18,.16,.34,.36,.14)
}
function hideLane(b,d){
 const m=b.at(0,d.court,0)
 for(const z of [-27.66,-37.61]){
  // Tension rail from the blind wall to the barracks eaves.
  m.box('oak',soot,17.51,4.12,z,6.9,.26,.27)
  for(const f of sides){
   const x=17.45+f*1.09
   m.beam('hemp',honey,[x,4.21,z],[x,3.31,z+.28],.053)
   hide(m.at(x,3.35,z+.24),.72)
  }
 }
 for(let i=0;i<12;i++){
  const z=-23.42-i*1.48
  m.box('oak',i%3?0x8c6447:0x68432a,17.47,.002,z,2.32,.023,.35)
  for(const f of sides)m.box('plain',iron,17.47+f*.91,.023,z,.1,.01,.1)
 }
}

// A ship's black iron keel in its slings. Gold bands are the calibration
// marks from the stone weigh-house up the lane.
function weight(m,f){
 cap(m,3.95,brass)
 m.box('plain',iron,-f*.96,3.64,0,2.86,.21,.28)
 m.beam('brass',brass,[0,2.67,0],[-f*.76,3.72,0],.134)
 m.lamp(f*.34,3.64,0,1.6)
 const n=m.at(-f*1.49,2.04,0)
 for(const s of sides){
  n.cord([[s*.54,1.8,0],[s*.54,.19,.33],[s*.54,-.03,0],[s*.54,.19,-.33],[s*.54,1.8,0]],.045,brass)
  n.beam('plain',iron,[s*.42,.2,0],[s*.99,.75,0],.3,.42)
 }
 n.box('dressed',0x48464a,0,0,0,1.24,.49,.57)
 n.box('brass',brass,0,.21,0,.17,.33,.61)
}
function grilles(m,x,z,n){
 for(let j=0;j<n;j++){
  const p=m.at(x,0,z-j*3.41)
  p.box('plain',coal,0,0,0,.87,.012,1.82)
  for(let i=0;i<10;i++)p.box('plain',iron,0,.011,(i-4.5)*.18,.94,.025,.097)
  for(const f of sides)p.box('brass',brass,f*.38,.033,0,.055,.012,1.87)
 }
}
function scales(b,d,[x,z]){
 const m=b.at(x,d.court,z,-.54)
 grilles(b.at(0,d.court,0),26.09,-24.6,6)
 m.box('stone',granite,0,0,0,1.81,.76,1.31)
 m.box('plain',iron,0,.76,0,2,.12,1.4)
 m.box('brass',brass,0,.88,0,.17,1.94,.17)
 m.box('plain',iron,0,2.43,0,2.04,.12,.12)
 for(const s of sides){
  const u=.63*s
  for(let i=0;i<3;i++){
   const a=i*PI*2/3
   m.beam('hemp',brass,[u,2.44,0],[u+.42*sin(a),1.33,.42*cos(a)],.039)
  }
  m.round('brass',brass,u,1.2,0,.24,.14,.45)
  for(let i=0;i<(s>0?3:1);i++)m.round('plain',iron,u,1.34+i*.13,0,s>0?.14:.28,.13,.11,8)
 }
}

// Reeds left in the round, bent outwards above each lashing.
function reeds(m,f){
 cap(m,1.57,0xaa782e)
 for(let i=-3;i<=3;i++){
  const a=i*.43,h=4.12-.1*i*i+.18*cos(i*5),z=sin(i*4)*.18
  const tip=[a*f,h,z]
  m.beam('oak',0x7d892d,[i*.034,.89,0],tip,.091)
  m.beam('oak',i%2?0xa34c23:0xd89b41,[a*f*.88,h-.55,z],tip,.21)
  const t=i>0?1:-1
  m.beam('oak',i%2?0x497341:0x799449,[0,1.63,0],[f*(a+t*.36),h-.81,.08],.13,.075)
 }
 for(let i=0;i<4;i++)m.round('hemp',lime,0,1.26+i*.088,0,.38,.062,.38,12)
}
function nursery(b,d,[x,z]){
 const m=b.at(x,d.court,z)
 mats(b.at(0,d.court,0),-18.72,-23.67,6,0x5f8549,1.21)
 for(const f of sides){
  for(const g of sides)m.round('oak',oak,f*.76,-1.64,g,.071,2.73)
  for(let i=0;i<7;i++){
   m.box('oak',i%2?honey:oak,.79*f,.07+i*.083,0,.071,.078,2.04)
   m.box('oak',i%2?honey:oak,0,.07+i*.083,f,1.61,.078,.071)
  }
 }
 m.box('oak',soot,0,-.04,0,1.61,.25,2.04)
 m.box('dressed',soot,0,.2,0,1.51,.39,1.94)
 for(let j=0;j<6;j++)for(let i=0;i<4;i++)plant(m,[2,4,9,3][i],i*.37-.56,.56,j*.33-.81,.64+.35*cos(i+j),.74,i+j)
}

// Mother-of-pearl ribs and diver's knots.
function shell(m,r){
 for(let i=-5;i<=5;i++){
  const t=i*.236,h=1.32*r
  const tip=a=>[h*sin(a),h*cos(a)+.21*r,.14*cos(a)]
  const a=tip(t-.12),c=tip(t+.12),p=[0,0,0]
  const colour=i%2?0xbdccc5:0x7fbfb2
  m.face('brass',colour,p,c,a)
  m.face('brass',colour,a,c,p)
  m.beam('dressed',lime,p,tip(t),.104*r)
  m.beam('brass',brass,a,c,.062*r)
 }
 m.round('brass',brass,0,-.05,0,.17*r,.24*r,.31*r)
}
function fan(m,f){
 cap(m,2.14,0x268878)
 shell(m.at(0,2.29,0,.27*f),1.35)
 for(let i=0;i<3;i++)m.round('hemp',lime,0,1.6+i*.09,0,.2,.061,.2)
}
function diver(b,d,[x,z]){
 const m=b.at(x,d.court,z,.41)
 for(const f of sides){
  m.round('oak',soot,f*1.18,0,-.35,.112,2.93)
  m.round('dressed',lime,f*1.18,2.91,-.35,.145,.42,.011)
  m.round('oak',honey,f*.52,0,.34,.085,.81)
 }
 m.box('oak',oak,0,.78,0,2.58,.111,1.05)
 m.box('oak',soot,0,2.57,-.35,2.84,.14,.15)
 for(let i=0;i<4;i++){
  const u=(i-1.5)*.57
  m.cord([[u,2.71,-.29],[u-.21,2.13,-.08],[u,1.38,-.15],[u+.21,1.44,-.15],[u+.12,2.71,-.32]],.034)
  shell(m.at(u,1.38,-.14),.225)
 }
 m.put('netheap',0,0,0,0,.86)
 m.put('bucket',.92,.891,.11)
 m.put('basket',-.94,.891,.12,0,1.31)
 for(let i=0;i<7;i++)for(const f of sides){
  const u=-29+.34*f
  b.beam('dressed',0x406a6a,[u,d.court+.013,-25-i*3],[-29+1.16*f,d.court+.013,-25.54-i*3],.096,.023)
 }
}

function mallet(m,f){
 cap(m,1.62,brass)
 const at=h=>[-.28*f*(h-1.58),h,0]
 m.beam('oak',oak,at(1.66),at(3.91),.32)
 for(let j=0;j<4;j++)m.beam('brass',brass,at(1.76+j*.18),at(1.85+j*.18),.38)
 const point=u=>[-.54*f+u,3.47+.28*f*u,0]
 m.beam('dressed',0x3a536e,point(-1.18),point(1.18),.82,.71)
 for(const s of sides)m.beam('brass',brass,point(s*.8),point(s*1.04),.93,.8)
 m.beam('brass',brass,point(-.1),point(.1),.87,.78)
}
function dressing(b,d,[x,z]){
 const m=b.at(x,d.court,z,.18)
 grilles(b.at(0,d.court,0),-24.39,-28.7,6)
 m.box('stone',granite,0,0,0,2.11,.62,1.14)
 m.box('dressed',0x63554b,0,.62,0,2.33,.17,1.24)
 m.put('grindstone',-.46,.79,0,1.4,.89)
 m.put('hatchet',.68,.79,.29,.45)
 for(let i=0;i<3;i++){
  m.box('dressed',0xa49889,.7,.79+i*.11,-.24,.62,.11,.36)
  m.box('brass',brass,.7,.84+i*.11,-.056,.18,.033,.018)
 }
 m.beam('oak',soot,[.82,.79,-.45],[.82,2.59,-.45],.13)
 m.box('oak',oak,.24,2.43,-.45,1.4,.14,.17)
 m.lamp(-.29,2.43,-.45,1.46)
}

const yards={
 ash:{colour:0x64402d,mark:smith,work:grind},
 west:{colour:0x6b7b72,mark:loft,work:washDay},
 tarn:{colour:0x975433,mark:racePaddles,work:sunFish},
 kiln:{colour:0x16847a,mark:glaze,work:drying},
 rook:{colour:0x484644,mark:castle,work:colours},
 thorn:{colour:0x743f21,mark:tusk,work:hideLane},
 lamp:{colour:0x547877,mark:weight,work:scales},
 veil:{colour:0x87792e,mark:reeds,work:nursery},
 white:{colour:0x7cafa2,mark:fan,work:diver},
 cairn:{colour:0x505166,mark:mallet,work:dressing},
}

export function quayside(b,p,d){
 const id=d.port.id,plan=yards[id]
 if(!plan)return
 if(p.type==='pier'&&p.back===8){
  const t=moorings(p).at(-1)
  for(const f of sides)plan.mark(b.at(f*(p.w/2-.23),.79+(p.end-p.y)*t/p.d,p.d/2-t),f)
 }
 if(p.front===-5&&p.road||p.front===8&&(p.type==='boards'||p.type==='quay'))ruts(b,p,d,plan.colour)
 if(p.front===-23&&(p.type==='boards'||p.type==='court'))plan.work(b.at(0,-p.y,-p.z),d,quayLanes[id].yard)
}
