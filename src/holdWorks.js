// What stands in a town of one's own. Every yard is made for the ground it is
// on, so posts go down to where the earth is and no two are quite alike. The
// cabin and the tavern, which have an inside, are in holdHomes.js.
import {Mason,pigments,sides,brass,iron,lime,tau} from './portsMason.js'
import {plant} from './portsGreens.js'
import {flag} from './portsStreet.js'
import {boundary,marketFrame,fittings,trestle} from './peoples/fittings.js'
import {treadwheel} from './treadwheel.js'
import {burning} from './flames.js'
import {has,high} from './props.js'
import {seeded} from '../shared/rules.js'
import {works,logs,logRing,jetty,pier,staging} from '../shared/works.js'
const {PI,sin,cos,min,max,hypot,floor,round}=Math
const bark=0xb49a80,ash=0xc7a67c,raw=0xe0b98a,old=0x8d7a66,dark=0x5b4536,clay=0xc79a72,sod=0x6f6a3c,rock=[0xa7a096,0x928b80,0xb6ab9b,0x857f78,0x9f988f]
const shake=[0x8f7f6d,0x9a8973,0x847463,0xa08c74,0x7b6d5f,0x957b61]
let kit
const palette=()=>(kit??=pigments()).palette
export const holdTime=t=>{if(kit)kit.clock.value=t%3600}
const pick=(l,r)=>l[floor(r()*l.length)%l.length]
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)

// ---- Timber ----------------------------------------------------------------
// A length of trunk with its bark on and its ends sawn.
export function trunk(m,a,b,r,rnd=()=>.5,{peeled=false,end=raw,sag=0}={}){
 const mid=lerp(a,b,.5);mid[1]-=sag
 const skinned=peeled?'oak':'bark',tint=peeled?ash:bark
 m.tube(skinned,tint,[a,lerp(lerp(a,b,.25),mid,sag?.5:0),mid,lerp(lerp(a,b,.75),mid,sag?.5:0),b],t=>r*(1.05-.12*t),9,()=>.86+.2*rnd())
 for(const [p,q,k] of [[a,b,1.05],[b,a,.93]]){
  let n=[p[0]-q[0],p[1]-q[1],p[2]-q[2]];const l=hypot(...n)||1;n=n.map(v=>v/l)
  const u=Math.abs(n[1])>.8?[1,0,0]:[n[2],0,-n[0]],lu=hypot(...u);for(let i=0;i<3;i++)u[i]/=lu
  const v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]],c=m.vertex('oak',end,p.map((w,i)=>w+n[i]*.004),n,.5,.5,.8),ring=[]
  for(let i=0;i<=10;i++){const t=i/10*tau,s=sin(t)*r*k,o=cos(t)*r*k;ring.push(m.vertex('oak',end,p.map((w,i)=>w+u[i]*s+v[i]*o),n,.5+s*.7,.5+o*.7,1.08))}
  for(let i=0;i<10;i++)m.link('oak',c,ring[i+1],ring[i])
 }
}
const pole=(m,a,b,r=.05,tint=ash)=>m.tube('oak',tint,[a,lerp(a,b,.5),b],t=>r*(1.08-.2*t),7,()=>.96)
// Out over the reeds: boards on pairs of poles, and what two people who fish all
// day like to have within reach. Drawn along its own line, wherever that points.
function boards(m,g,rnd,b){
 const [x,z,a,L,y]=b.stage,r=(b.r&3)*PI/2,dx=x-b.x,dz=z-b.z,X=dx*cos(r)-dz*sin(r),Z=dx*sin(r)+dz*cos(r),t=a-r,top=y-b.y,W=staging.w/2,at=(u,v)=>[X+v*sin(t)+u*cos(t),Z+v*cos(t)-u*sin(t)],water=-b.y
 const post=(u,v,high,rad=.062)=>{const [px,pz]=at(u,v),low=g(px,pz)-.5;trunk(m,[px+(rnd()-.5)*.05,low,pz],[px,top+high,pz],rad,rnd,{peeled:true,end:ash});if(low<water-.3)m.tube('oak',0x4a3c31,[[px,water-.7,pz],[px,water-.2,pz],[px,water+.12,pz]],rad*1.12,8,()=>.7)}
 const n=max(2,round(L/1.7));for(let i=0;i<=n;i++){const v=.12+i*(L-.3)/n,tall=i===n||i===n-2;for(const f of sides)post(f*(W-.05),v,f>0&&tall?.92:-.05);const p=at(-W-.1,v),q=at(W+.1,v);m.beam('oak',dark,[p[0],top-.13,p[1]],[q[0],top-.13,q[1]],.09,.1)}
 for(const f of sides){const p=at(f*(W-.16),-.3),q=at(f*(W-.16),L);m.beam('oak',dark,[p[0],top-.07,p[1]],[q[0],top-.07,q[1]],.08,.08)}
 for(let v=-.34;v<L-.02;){const w=.13+rnd()*.06,p=at((rnd()-.5)*.04,v+w/2);m.at(p[0],top-.045,p[1],t+(rnd()-.5)*.025).box('oak',pick([old,ash,shake[1],shake[3],old],rnd),0,0,0,staging.w+(rnd()-.5)*.1,.045,w-.012,.8+rnd()*.28);v+=w}
 // A rail to lean on between the two tall posts, a keg to sit on and the day's catch.
 const h0=at(W-.05,.12+(n-2)*(L-.3)/n),h1=at(W-.05,L-.18);pole(m,[h0[0],top+.86,h0[1]],[h1[0],top+.88,h1[1]],.03,old)
 const put=(k,u,v,turn,s)=>{const p=at(u,v);m.put(k,p[0],top,p[1],turn,s)};put('fishbasket',-.36,L-1.75,t+.3,.72);put('bucket',.4,L-1.5,1,.72);put('coil',-.38,L-2.4,2,.42)
 const p=at(-W-.02,L-1);m.cord([[p[0],top-.02,p[1]],[p[0]-.02,water+.05,p[1]],[p[0],water-.4,p[1]]],.01)
}
// Things hung by a cord from a pole that runs along x: over it, and down.
function strung(m,names,x,step,y,z,k=1){
 names.forEach((n,i)=>{
  // Onions are plaited, one above the other, round their own string.
  if(n==='onions'){const at=x+i*step,s=k*1.05,o=high('onion')*s;if(!has('onion'))return
   m.cord([[at-.006,y-.1,z-.012],[at-.008,y,z-.036],[at,y+.036,z],[at+.008,y,z+.036],[at,y-.1,z],[at,y-.52*k,z]],.007)
   for(let j=0;j<9;j++){const a=j*2.4,r=.034*k;m.put('onion',at+r*sin(a),y-.15-j*.042*k-o*.5,z+r*cos(a),a,s,null,.5*cos(a),.5*sin(a))}
   return
  }
  if(!has(n))return
  const s=k*(.9+.2*((i*7)%5)/4),at=x+i*step,drop=.07+.06*((i*3)%4)/3,top=y-drop,over=.036
  m.cord([[at-.006,top,z-.012],[at-.008,y,z-over],[at,y+over,z],[at+.008,y,z+over],[at+.004,top,z+.01],[at,top-.05,z]],.0055)
  m.put(n,at,top-high(n)*s,z,i*1.9,s)})
}
// A post set in the ground, wherever that is.
function post(m,g,x,z,top,r=.085,{square=false,lean=0}={}){
 const y=g(x,z)-.45
 if(square||m.style?.id==='dwarf')m.beam('oak',m.style?.wood||old,[x,y,z],[x+lean,top,z],r*2,r*2)
 else trunk(m,[x,y,z],[x+lean,top,z],r,()=>.5,{peeled:true,end:m.style?.rim||ash})
}
// A knee between a post and what it carries.
const brace=(m,a,b,w=.07)=>m.beam('oak',old,a,b,w,w)
// A slope of split shingles over boards. a and b are the ends of the eave, c
// and d of the ridge above them; every shingle has slipped its own way.
function shingles(m,a,b,c,d,rnd,{tints=shake,course=.27,over=.12}={}){
 const L=hypot(b[0]-a[0],b[2]-a[2],b[1]-a[1]),H=hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]),rows=max(2,round(H/course))
 const u=lerp([0,0,0],b.map((v,i)=>v-a[i]),1/L),up=d.map((v,i)=>(v-a[i])/H),n=[u[1]*up[2]-u[2]*up[1],u[2]*up[0]-u[0]*up[2],u[0]*up[1]-u[1]*up[0]]
 if(n[1]<0)for(let i=0;i<3;i++)n[i]*=-1
 const at=(s,t,o)=>a.map((v,i)=>v+u[i]*s+up[i]*t+n[i]*o)
 const flip=(u[2]*up[0]-u[0]*up[2])<0
 const quad=(tint,p,q,r,s,k)=>flip?m.face('oak',tint,q,p,s,r,k):m.face('oak',tint,p,q,r,s,k)
 // Boards underneath, seen from inside.
 m.face('oak',dark,...(flip?[at(0,0,-.02),at(L,0,-.02),at(L,H,-.02),at(0,H,-.02)]:[at(L,0,-.02),at(0,0,-.02),at(0,H,-.02),at(L,H,-.02)]))
 for(let j=0;j<rows;j++){
  const t0=j*H/rows-(j?0:over),t1=min(H+.03,(j+1)*H/rows+course*.62)
  for(let s=-over*.6;s<L+over*.6-.03;){
   const w=min(.13+rnd()*.15,L+over*.6-s),lift=.035+rnd()*.018,low=t0-rnd()*.05,skew=(rnd()-.5)*.018,tint=pick(tints,rnd),k=.82+rnd()*.34
   const p=at(s+.004,low,lift),q=at(s+w-.006,low+skew,lift),r=at(s+w-.006,t1,.012),o=at(s+.004,t1,.012)
   quad(m.style&&m.style.id!=='human'&&j%2?m.style.cloth:tint,p,q,r,o,k)
   // The thick end throws a line of shadow. That is what makes it a roof.
   quad(tint,at(s+.004,low,lift-.03),at(s+w-.006,low+skew,lift-.03),q,p,k*.62)
   s+=w
  }
 }
}
// Two slopes and what holds them. Ridge along x; eaves at +-d/2.
function gable(m,x,z,w,d,eave,rise,rnd,opt){
 for(const f of sides)shingles(m,[x-w/2,eave,z+f*d/2],[x+w/2,eave,z+f*d/2],[x+w/2,eave+rise,z],[x-w/2,eave+rise,z],rnd,opt)
 pole(m,[x-w/2-.16,eave+rise-.07,z],[x+w/2+.16,eave+rise-.07,z],.07,old)
 for(const s of sides){
  m.beam('oak',old,[x+s*(w/2-.12),eave-.06,z-d/2+.05],[x+s*(w/2-.12),eave+rise-.09,z],.09,.11);m.beam('oak',old,[x+s*(w/2-.12),eave-.06,z+d/2-.05],[x+s*(w/2-.12),eave+rise-.09,z],.09,.11)
  m.beam('oak',old,[x+s*(w/2-.12),eave-.04,z-d/2+.1],[x+s*(w/2-.12),eave-.04,z+d/2-.1],.1,.12)
 }
 for(let i=-1;i<2;i++)m.box('oak',m.style.rim,x,eave+rise+.005,z+i*.055,w+.24,.035,.12,.8)
}
// Rounded field stones, each turned its own way.
function stones(m,list,rnd){for(const [x,y,z,s] of list)m.put(pick(['stone2','boulder3','boulder1','stone2'],rnd),x,y,z,rnd()*tau,s*(.85+rnd()*.3),null,(rnd()-.5)*.5,(rnd()-.5)*.5)}
// Laid stone: a course at a time, round or straight.
function ring(m,x,y,z,r,h,thick,rnd,rows=round(h/.2)){
 for(let j=0;j<rows;j++){
  const n=round(tau*r/.36),shift=rnd()
  for(let i=0;i<n;i++){
   const a=(i+shift)*tau/n,k=r+(rnd()-.5)*.03
   m.at(x+k*sin(a),y+j*h/rows,z+k*cos(a),a).box('rock',pick(rock,rnd),0,0,0,tau*r/n-.012,h/rows-.01,thick+(rnd()-.5)*.03,.8)
  }
 }
}
function rubble(m,x,y,z,w,h,d,rnd,tint=rock){
 const rows=max(1,round(h/.24))
 for(let j=0;j<rows;j++)for(const [len,put] of [[w,(p,l)=>[p,d/2]],[w,(p,l)=>[p,-d/2]],[d,(p,l)=>[w/2,p]],[d,(p,l)=>[-w/2,p]]]){
  const flat=put(0,0)[0]===0
  for(let p=-len/2;p<len/2-.02;){const l=min(.26+rnd()*.32,len/2-p),[a,b]=put(p+l/2,l),t=.2+rnd()*.05;m.box('rock',pick(tint,rnd),x+(flat?a:a-Math.sign(a)*t/2),y+j*h/rows,z+(flat?b-Math.sign(b)*t/2:b),flat?l-.012:t,h/rows-.01,flat?t:l-.012,.8);p+=l}
 }
}
const chips=(m,g,x,z,r,n,rnd,tint=raw)=>{for(let i=0;i<n;i++){const a=rnd()*tau,q=r*Math.sqrt(rnd()),u=x+q*sin(a),v=z+q*cos(a);m.at(u,g(u,v)+.012,v,rnd()*tau).box('oak',tint,0,0,0,.03+rnd()*.06,.008,.02+rnd()*.03,.9)}}
// Cloth over a ridge, sagging a little between its pegs.
function tent(m,g,x,z,w,d,h,tint,rnd,turn=0){
 const t=m.at(x,0,z,turn),y=g(x,z)
 for(const s of sides){for(const f of sides)pole(t,[f*w*.56,y-.1,s*d/2],[-f*.09,y+h+.16,s*d/2],.035)}
 pole(t,[0,y+h,-d/2-.12],[0,y+h,d/2+.12],.035)
 for(const f of sides){
  const at=(u,v)=>[f*w*.5*v,y+h*(1-v)-.09*sin(v*PI)*(1+.35*cos(u*tau)),(u-.5)*d]
  for(const back of [1,-1])for(let j=0;j<4;j++){let last;for(let i=0;i<=8;i++){
   const u=i/8,p=at(u,j/4),q=at(u,(j+1)/4),n=[f*h*back,w*.5*back,0],l=hypot(...n),N=n.map(v=>v/l)
   const A=t.vertex('canvas',tint,p,N,u*d,j/4*h,back>0?1:.6),B=t.vertex('canvas',tint,q,N,u*d,(j+1)/4*h,back>0?.94:.52)
   if(last)(f*back>0)?t.link('canvas',last[0],last[1],B,last[0],B,A):t.link('canvas',last[0],B,last[1],last[0],A,B)
   last=[A,B]
  }}
 }
}

// Piles and planks, for anything that stands in the water.
function carpentry(m,g,rnd,b){
 const tar=0x4a3c31,bed=(x,z)=>g(x,z)-.6
 // Piles in pairs, each a trunk with its bark off, darker where the water has been.
 const pile=(x,z,top=-.16,r=.125)=>{const y=bed(x,z),line=-b.y+.28;trunk(m,[x+(rnd()-.5)*.05,y,z+(rnd()-.5)*.05],[x,top,z],r,rnd,{peeled:true,end:ash});if(y<line-.2)m.tube('oak',tar,[[x,max(y,line-1.6),z],[x,line-.7,z],[x,line,z]],r*1.09,9,()=>.7)}
 const planks=(x0,x1,z0,z1,across)=>{
  // Every board is its own width, a finger off its neighbour, and not quite straight.
  for(let p=across?z0:x0;p<(across?z1:x1)-.03;){const w=min(.16+rnd()*.07,(across?z1:x1)-p),tint=pick([old,ash,shake[1],shake[3],old],rnd),l=(across?x1-x0:z1-z0)+(rnd()-.5)*.09,k=.8+rnd()*.28;m.at(across?(x0+x1)/2+(rnd()-.5)*.03:p+w/2,-.055,across?p+w/2:(z0+z1)/2+(rnd()-.5)*.03,(rnd()-.5)*.006).box('oak',tint,0,0,0,across?l:w-.012,.055,across?w-.012:l,k);p+=w}
 }
 return {pile,planks,bed}
}

// ---- The yards -------------------------------------------------------------
const flags=[0x9e2b25,0x24527a,0x2f6b4f,0xc07a22,0x5c3568,0x1f6f78,0x7c3a22,0x3f4a5e]
// An open-fronted shed, rack, trough and hinged five-bar gate. Build all
// the rails and shingle courses into the same batches as the rest of the yard.
function rails(m,g,rnd,b){
 const {kind}=b,hen=kind==='henHouse',mud=kind==='pigsty',pond=kind==='goose'
 if(b.platform!==undefined){
  m.box('oak',dark,0,-.23,1.5,15,.3,15)
  for(let i=0;i<50;i++)m.box('oak',pick(shake,rnd),0,-.045,-5.85+i*.3,15,.09,.297)
  for(const x of [-7,0,7])for(const z of [-5,1,8])m.round('bark',old,x,-b.platform-2,z,.21,b.platform+1.9)
 }
 const tall=hen||mud||pond?.95:1.23
 function line(x,z,u,v,n){
  for(let i=0;i<n;i++){
   const a=x+(u-x)*i/n,c=z+(v-z)*i/n,X=a+(u-x)/n,Z=c+(v-z)/n,y=g(a,c),Y=g(X,Z)
   post(m,g,a,c,y+tall+.06,.082,{square:true})
   boundary(m,m.style,[a,y,c],[X,Y,Z])
   if(tall>1)m.beam('oak',m.style.rim,[a,y+1.14,c],[X,Y+1.14,Z],.095)
  }
 }
 line(-5.87,-4.8,5.87,-4.8,6)
 for(const s of sides){
  line(5.87*s,4.8,s*5.87,-4.8,5);line(s*1.18,4.8,s*5.87,4.8,2)
  post(m,g,5.87*s,-4.8,g(5.87*s,-4.8)+tall+.05,.09,{square:true})
  const y=g(s*1.18,4.8)
  post(m,g,s*1.18,4.8,y+1.36,.116,{square:true})
  for(const H of [.23,.91])m.box('plain',iron,1.095*s,y+H,4.89,.34,.076,.034)
 }
 const A=g(-1.06,4.8),B=g(1.06,4.8)
 for(let i=0;i<5;i++)brace(m,[-1.06,A+.17+.206*i,4.8],[1.06,B+.17+.206*i,4.8],.103)
 brace(m,[-1,A+.14,4.87],[1,B+1.02,4.87],.096)
 for(const s of sides)m.box('oak',old,1.01*s,(s<0?A:B)+.58,4.82,.11,1,.12)
 m.box('brass',brass,.92,B+.94,4.96,.09,.145,.055)
 const z=-3.37,x=-2.63,w=hen?2.7:4.8,eave=g(x,z)+(hen?1.64:kind==='horse'||kind==='byre'?2.68:2.1)
 for(const f of sides)for(const s of sides)post(m,g,x+s*w/2,z+f*1.12,eave,.107,{square:true})
 for(let i=0;i<13;i++){
  const u=x-w/2+w*(i+.5)/13,h=g(u,z-1.14)-.1
  m.box('oak',pick(shake,rnd),u,(eave+h)/2,z-1.14,w/13-.01,eave-h,.108)
 }
 gable(m,x,z,w+.65,2.92,eave,.66,rnd,{course:.36})
 if(hen){
  m.box('oak',old,x,eave-.88,z,w,.16,2.3)
  for(const side of sides)m.box('oak',ash,x+side*.91,eave-.48,z+1.08,.94,.89,.11)
  for(const s of sides)m.box('oak',ash,x+s*w/2,eave-.48,z,.085,.89,2.2)
  for(let i=0;i<5;i++)m.box('oak',ash,x,eave-.94-i*.14,z+1.34+.21*i,.74,.12,.24)
 }
 // Two oak troughs. The tall slatted end is the manger.
 for(const side of sides){
  const x=side*3.67,z=4.06,y=g(x,z)+.37
  m.box('oak',dark,x,y-.22,z,2.4,.15,.64)
  for(const s of sides){
   m.box('oak',ash,x+1.16*s,y-.1,z,.11,.42,.78)
   m.box('oak',ash,x,y-.1,z+s*.34,2.31,.42,.082)
   for(const f of sides)post(m,g,x+s*.96,z+f*.24,y-.23,.074,{square:true})
  }
  m.box('plain',side<0?0x447277:0xb48e46,x,y+.012,z,2.23,.03,.612)
  if(side>0){
   for(let i=0;i<9;i++)brace(m,[x-1.07+.264*i,y,z+.21],[x-1.07+.264*i,y+.67,z+.43],.048)
   m.box('oak',old,x,y+.69,z+.43,2.41,.07,.09)
   for(const u of [-.64,.03,.69])m.put('hay',x+u,y,z,.1+rnd()*.21,.72)
  }
 }
 // Irregular trampled ground follows the terrain. A shallow stone-lined
 // pool sits at the back of a goose run.
 const patch=(x,z,w,d,tone)=>{
  const tip=a=>{const u=x+w*sin(a),v=z+d*cos(a);return [u,g(u,v)+.024,v]}
  for(let i=0;i<20;i++)m.face('plain',tone,[x,g(x,z)+.024,z],tip(i*tau/20),tip((i+1)*tau/20))
 }
 if(mud){patch(1,.4,3.05,2.23,0x654232);patch(3,-.51,1.92,1.29,0x76503a)}
 if(pond){
  const h=g(3,-2.34)
  m.round('stone',0x908374,3,h-.38,-2.34,2,.57,2,26)
  m.round('spring',0x6a8c91,3,h+.19,-2.34,1.91,.015,1.91,26)
 }
 patch(x,z,1.56,1.24,0xbb904e)
 for(let i=0;i<133;i++){
  const u=x+(rnd()-.5)*3.7,v=z+(rnd()-.5)*2.44
  m.at(u,g(u,v)+.046,v,rnd()*PI).box('oak',pick([raw,0xe1b969,0xc0a04f],rnd),0,0,0,.27+rnd()*.26,.025,.039)
 }
 m.put('bucket',-1.64,g(-1.64,4.16),4.16,.58,.96)
}

// Both spans use the same flush deck and cross-braced pile frame.
function span(m,g,rnd,b){
 const bridge=b.kind==='coveredBridge',d=works[b.kind].d,n=bridge?4:1
 for(let i=0;i<d*4;i++)m.box('oak',pick([ash,old,ash],rnd),0,-.13,-d/2+.125+i*.25,4,.13,.244,.88+rnd()*.12)
 for(const s of sides){
  const x=s*1.86,len=d-.3
  m.box('oak',old,x,-.36,0,.22,.27,d)
  for(let j=0;j<=n;j++){
   const z=len*(j/n-.5)
   trunk(m,[x,g(x,z)-.2,z],[x,-.13,z],.15,rnd,{peeled:true})
   m.box('oak',bridge?0x973e2d:ash,x,0,z,.19,bridge?2.72:1.03,.19)
   if(bridge&&s>0){
    m.box('oak',ash,0,2.55,z,4,.18,.19)
    for(const t of sides)m.beam('oak',old,[t*1.85,1.94,z],[t*1.1,2.6,z],.14,.14)
   }
   if(!j)continue
   const a=z-len/n
   if(bridge){
    for(const t of sides)m.beam('oak',0x963425,[x,.34,t===1?a:z],[x,2.54,t===1?z:a],.105,.13)
   }else for(let i=1;i<9;i++)m.box('oak',old,x,0,a+i*len/9,.06,.9,.06)
   m.box('oak',ash,x,.9,(a+z)/2,.23,.11,len/n)
   m.box('oak',old,x,.16,(a+z)/2,.12,.11,len/n)
  }
  if(bridge)shingles(m,[s*2.16,2.66,-6.18],[s*2.16,2.66,6.18],[0,3.75,6.18],[0,3.75,-6.18],rnd)
 }
 if(bridge)m.box('oak',dark,0,3.73,0,.22,.11,12.39)
 else{
  for(let i=-6;i<=6;i++)m.box('oak',old,.263*i,0,1.36,.065,.9,.065)
  m.box('oak',ash,0,.9,1.36,3.72,.11,.22)
  m.put('fishbasket',1.4,0,.8,.2,.88)
 }
}
const make={
 gardenBench(m,g){
  const y=max(g(-.8,0),g(.8,0))
  for(const x of [-.77,.77]){
   for(const s of sides)m.beam('oak',dark,[x,g(x,s*.24)-.14,s*.24],[x,y+.44,s*.18],.095,.095)
   m.beam('oak',old,[x,y+.38,-.29],[x,y+.38,.3],.08,.09)
   m.beam('oak',old,[x,y+.39,-.21],[x,y+.97,-.33],.075,.08)
   m.box('oak',ash,x,y+.68,0,.105,.045,.61)
   m.box('oak',old,x,y+.54,.2,.065,.28,.07)
  }
  for(const z of [-.18,0,.18])m.box('oak',ash,0,y+.45,z,1.97,.055,.167)
  for(const h of [.68,.86])m.box('oak',0x537572,0,y+h,-.23-(h-.68)*.2,1.96,.15,.057)
  m.seat(0,y+.49,.05,0,1.55,'bench')
 },
 cordwood(m,g,rnd){
  const y=max(g(-1,0),g(1,0))
  for(const x of [-1,1])for(const z of [-.36,.36])trunk(m,[x,g(x,z)-.14,z],[x,y+1.17,z],.061,rnd,{peeled:true})
  for(const z of [-.31,.31])m.box('oak',dark,0,y+.05,z,2.15,.1,.1)
  for(let j=0;j<6;j++)for(let i=0;i<10-j%2;i++){
   const x=(i-4.5+j%2*.5)*.18,h=y+.19+j*.159,d=.42+rnd()*.065
   trunk(m,[x,h,-d],[x,h,d],.083+rnd()*.01,rnd,{end:pick([ash,raw,old],rnd)})
  }
 },
 flowerbed(m,g,rnd){
  const y=max(g(-1.2,0),g(1.2,0),g(0,0))+.24
  m.box('plain',0x3f3026,0,y-.23,0,2.78,.44,.81)
  for(const s of sides){
   for(let i=0;i<4;i++)m.box('oak',i===3?ash:old,0,y-.505+i*.15,s*.44,2.95,.146,.066)
   m.box('oak',old,s*1.42,y-.28,0,.072,.6,.82)
   for(const x of [-1.38,0,1.38])m.box('oak',dark,x,y-.26,s*.5,.082,.68,.09)
  }
  for(let i=0;i<42;i++){
   const x=i%14*.19-1.24+rnd()*.08,z=floor(i/14)*.25-.28+rnd()*.06
   plant(m,pick([9,3,4,0,2,5,10],rnd),x,y-.02,z,.36+rnd()*.27-z*.55,.33,rnd()*tau,{lean:.12,shade:.94,cross:true})
  }
 },
 footpath(m,g,rnd){
  // Low, broken stones along the margins. The earth shows through the middle.
  for(const s of sides)for(let i=0;i<7;i++){
   const x=s*(.68+rnd()*.17),z=-1.28+i*.42+rnd()*.07
   m.at(x,g(x,z)-.082,z,rnd()*.66-.33).box('rock',pick(rock,rnd),0,0,0,.12+rnd()*.08,.19+rnd()*.04,.18+rnd()*.15)
  }
 },
 balcony:span,coveredBridge:span,
 dockCrane(m,g,rnd){
  const y=g(0,0)+.3,tip=[0,y+4.3,1.92]
  for(let j=0;j<10;j++)m.box('oak',old,0,y-.2,j*.26-1.17,2.6,.2,.25)
  for(const x of sides)for(const z of sides){
   trunk(m,[x,g(x,z)-.4,z],[x,y,z],.21,rnd)
   m.beam('oak',ash,[x,y,z],[0,y+1.9,0],.14,.16)
  }
  trunk(m,[0,y,0],[0,y+4.78,0],.19,rnd,{peeled:true})
  m.beam('oak',old,[0,y+3.4,-1.45],tip,.23,.22)
  m.beam('oak',ash,[0,y+1.71,0],tip,.19,.21)
  m.cord([[0,y+1.15,0],[0,y+3.4,-1.45],[0,y+4.78,0],tip,[0,y+1.66,1.92]],.033)
  m.put('block',0,y+1.72,1.92,0,1.3)
  for(const x of sides){
   const u=.35*x
   m.cord([[0,y+1.64,1.92],[u,y+.64,1.63],[u,y+.61,2.21],[0,y+1.64,1.92]],.025)
   treadwheel(m,x*.74,y+1,0,.87,.54)
   m.tube('oak',dark,[[0,y+1,0],[x*.74,y+1,0]],.12,8)
  }
  m.put('crate',0,y+.67,1.91,0,.84)
  m.put('coil',-.68,y,.35,.2,.88)
 },
 slipway(m,g,rnd){
  const y=max(g(0,-2.5),g(0,0))+.24
  for(let i=0;i<15;i++){
   const z=-2.45+i*.4
   m.box('oak',old,0,y-.21-z*.096,z,3.92,.16,.22)
   if(i%3===0)for(const x of sides)trunk(m,[x*1.45,g(x*1.45,z)-.36,z],[x*1.45,y-.14-z*.096,z],.14,rnd)
  }
  for(const x of sides){
   m.beam('oak',ash,[x*1.69,y+.34,-2.55],[x*1.69,y-.23,3.22],.23,.24)
   m.box('oak',old,x*1.36,y,-2.29,.26,1.41,.28)
   m.beam('oak',ash,[x*1.36,y+1.26,-2.29],[x*1.36,y+.06,-1],.11,.11)
   m.put('barrel',x*1.99,g(x*1.99,-2.5),-2.5,0,.77)
  }
  m.tube('oak',dark,[[-1.7,y+.98,-2.29],[1.7,y+.98,-2.29]],.18,12)
  for(let j=-6;j<=6;j++)m.tube('oak',raw,[[.105*j,y+.98,-2.29],[.105*j+.094,y+.98,-2.29]],.26,12)
  m.cord([[0,y+1.22,-2.29],[0,y+.14,1.77],[.13,y-.04,2.1]],.046)
  m.put('coil',.12,y-.2,2.14,.23,1.33)
 },
 airSlip(m,g,rnd,b){
  const y=max(g(0,-3.5),g(0,0),g(-3,-3.5),g(3,-3.5))+.2,stage=max(0,min(4,b.planeStage||0))
  const wall=m.style.wood,trim=m.style.rim,cedar=0x8d5330,linen=0xe7d9b6,wingTrim=0x7b2d24
  // Sloping timber slipway sleepers and launch rails down toward +z (the water).
  for(let i=0;i<18;i++){
   const z=-3.3+i*.44,sy=y-.16-max(0,z+1)*.075
   m.box('oak',i%2?old:dark,0,sy,z,4.9,.14,.22)
   if(i%3===0)for(const s of sides)trunk(m,[s*2.15,g(s*2.15,z)-.42,z],[s*2.15,sy+.04,z],.13,rnd)
  }
  for(const s of sides)m.beam('oak',ash,[s*1.15,y+.08,-3.1],[s*1.15,y-.44,4.25],.22,.2)
  // Open-front boathouse framing, side walls, back wall and shingled gable roof.
  const wallH=3.3,ridge=4.95
  for(const s of sides){
   for(const z of [-3.75,-1.55,.65,2.85]){
    post(m,g,s*3.2,z,y+wallH,.11,{square:true})
    if(z<2.5)brace(m,[s*3.2,y+wallH-.7,z],[s*3.2,y+wallH,z+.65],.09)
   }
   m.beam('oak',dark,[s*3.2,y+wallH,-3.85],[s*3.2,y+wallH,2.95],.18,.18)
   for(let r=0;r<10;r++){
    const py=y+.12+r*.31
    if(r>=5&&r<=7){
     // Open side clerestory bay so light reaches the plane inside.
     m.box('oak',r%2?wall:old,s*3.24,py,-2.65,.1,.28,2.15)
     m.box('oak',r%2?wall:old,s*3.24,py,1.75,.1,.28,2.15)
    }else m.box('oak',r%2?wall:old,s*3.24,py,-.45,.1,.28,6.7)
   }
   m.box('oak',trim,s*3.27,y+wallH-.04,-.45,.08,.16,6.85)
   m.beam('oak',dark,[s*3.2,y+wallH,2.85],[s*2.45,y+wallH-.65,2.85],.1,.1)
  }
  // Back wall, rear bench, winch drum and workbench props.
  for(let r=0;r<10;r++)m.box('oak',r%2?wall:old,0,y+.12+r*.31,-3.78,6.5,.28,.1)
  for(let i=0;i<6;i++){const h=i*.27,w=max(.4,6.4*(1-h/(ridge-wallH)));m.box('oak',i%2?wall:old,0,y+wallH+h,-3.78,w,.27,.1)}
  for(const s of sides)m.beam('oak',dark,[s*3.45,y+wallH-.08,-3.78],[0,y+ridge,-3.78],.14,.14)
  for(const s of sides)m.beam('oak',dark,[s*3.45,y+wallH-.08,2.85],[0,y+ridge,2.85],.14,.14)
  for(const z of [-3.75,-1.55,.65,2.85]){
   m.beam('oak',old,[-3.2,y+wallH,z],[3.2,y+wallH,z],.12,.12)
   for(const s of sides)m.beam('oak',old,[s*3.35,y+wallH-.05,z],[0,y+ridge-.04,z],.12,.12)
  }
  m.beam('oak',dark,[0,y+ridge-.06,-4.05],[0,y+ridge-.06,3.15],.16,.16)
  shingles(m,[-3.65,y+wallH-.18,-4.1],[-3.65,y+wallH-.18,3.2],[0,y+ridge+.06,3.2],[0,y+ridge+.06,-4.1],rnd,{over:.02})
  shingles(m,[3.65,y+wallH-.18,3.2],[3.65,y+wallH-.18,-4.1],[0,y+ridge+.06,-4.1],[0,y+ridge+.06,3.2],rnd,{over:.02})
  // Rear winch, bench and props.
  for(const s of sides)m.box('oak',old,s*1.2,y+.5,-3.1,.22,1.15,.24)
  m.tube('oak',dark,[[-1.4,y+.92,-3.1],[1.4,y+.92,-3.1]],.16,12)
  m.cord([[0,y+1.08,-3.1],[0,y+.18,-1.8]],.038)
  m.box('oak',ash,-2.1,y+.82,-3.3,1.5,.08,.65)
  for(const x of [-2.75,-1.45])m.box('oak',old,x,y+.4,-3.3,.12,.82,.58)
  m.put('barrel',2.45,g(2.45,-3.2),-3.2,0,.85);m.put('crate',2.4,g(2.4,-2.2),-2.2,.2,.8)
  m.put('coil',-2.4,y,.8,.3,1.05);m.put('plank',-2.75,y+.08,-1.1,0,1.05)
  m.lamp(0,y+wallH-.1,2.65,1,{glow:5.5});m.lamp(0,y+wallH-.1,-2.35,.9,{glow:4.5})
  // Wooden assembly trestles (stages 0-1 support the fuselage; stages 2-4 switch to low float chocks).
  const py=y+1.25
  if(stage<=1)for(const [tz,th] of [[-1.15,1.02],[1.25,.88]]){
   m.box('oak',ash,0,y+th,tz,1.4,.12,.14)
   for(const s of sides)m.beam('oak',old,[s*.72,y-.04,tz],[s*.52,y+th+.04,tz],.1,.1)
   m.beam('oak',old,[-.56,y+th*.48,tz],[.56,y+th*.48,tz],.08,.08)
  }else for(const tz of [-.75,1.35])m.box('oak',ash,0,y-.02,tz,2.8,.12,.18)
  // ---- Stage 1: Airframe truss skeleton (nose pointing +z toward water) ----
  if(stage>=1){
   const nose=2.3,tail=-2.25
   const nw=.34,nh=.36,tw=.09,th=.12
   const pt=(z,sx,sy)=>{const t=(z-tail)/(nose-tail);return [sx*(tw+(nw-tw)*t),py+sy*(th+(nh-th)*t),z]}
   // Four main spruce/maple longerons.
   for(const sx of sides)for(const sy of sides)m.beam('oak',ash,pt(tail,sx,sy),pt(nose,sx,sy),.065,.065)
   // Cross-frames & truss bracing along the hull.
   for(let i=0;i<=6;i++){
    const z=tail+(nose-tail)*i/6
    for(const sy of sides)m.beam('oak',raw,pt(z,-1,sy),pt(z,1,sy),.045,.045)
    for(const sx of sides)m.beam('oak',raw,pt(z,sx,-1),pt(z,sx,1),.045,.045)
    if(i<6){
     const zn=tail+(nose-tail)*(i+1)/6
     for(const sx of sides)m.beam('oak',old,pt(z,sx,-1),pt(zn,sx,1),.032,.032)
    }
   }
   // Pilot seat, cockpit coaming and tail fin spars.
   m.box('oak',cedar,0,py-.22,-.15,.52,.08,.44)
   m.box('oak',cedar,0,py+.02,-.38,.52,.44,.07)
   m.beam('plain',iron,[0,py-.18,.15],[0,py+.24,.08],.03,.03)
   m.beam('oak',ash,[0,py+.12,tail],[0,py+.88,tail+.15],.055,.055)
   m.beam('oak',ash,[0,py+.88,tail+.15],[0,py+.2,tail+.9],.045,.045)
   m.beam('oak',ash,[-1.05,py+.14,tail+.28],[1.05,py+.14,tail+.28],.05,.05)
   if(stage>=3){
    // Covered fuselage decking & sides in warm doped linen once rigged.
    m.box('plain',linen,0,py-.02,.3,.64,.62,2.55)
    m.box('plain',linen,0,py-.02,-1.35,.38,.36,1.65)
    m.box('oak',cedar,0,py+.31,-.12,.68,.07,.86)
   }
  }
  // ---- Stage 2: Twin cedar floats & steel V-struts ----
  if(stage>=2){
   const fy=y+.22
   for(const s of sides){
    const fx=s*1.15
    m.box('oak',cedar,fx,fy,.35,.52,.42,3.45)
    m.box('oak',cedar,fx,fy+.03,2.35,.4,.34,.75)
    m.box('oak',dark,fx,fy+.06,2.85,.22,.22,.45)
    m.box('oak',ash,fx,fy+.22,.4,.46,.05,3.2)
    // Angled steel V-struts from pontoon up to fuselage longerons.
    m.beam('plain',iron,[fx,fy+.22,1.35],[s*.32,py-.26,1.45],.05,.05)
    m.beam('plain',iron,[fx,fy+.22,1.35],[s*.32,py-.26,.55],.045,.045)
    m.beam('plain',iron,[fx,fy+.22,-.65],[s*.32,py-.26,-.45],.05,.05)
    m.beam('plain',iron,[fx,fy+.22,-.65],[s*.32,py-.26,.35],.045,.045)
   }
   // Steel spreader bars between floats.
   for(const sz of [-.55,1.25])m.beam('plain',iron,[-1.15,fy+.22,sz],[1.15,fy+.22,sz],.05,.05)
  }
  // ---- Stage 3: Biplane linen wings, interplane struts & covered tail ----
  if(stage>=3){
   const wz=.72,loY=py-.18,hiY=py+1.16
   // Lower and upper wings with cedar/maroon wingtips and rib texture bars.
   m.box('plain',linen,0,loY,wz,5.35,.11,1.14)
   m.box('plain',linen,0,hiY,wz+.12,5.65,.11,1.18)
   for(const s of sides){
    m.box('plain',wingTrim,s*2.45,loY,wz,.48,.115,1.14)
    m.box('plain',wingTrim,s*2.6,hiY,wz+.12,.52,.115,1.18)
    for(const sx of [1.15,2.25]){
     for(const dz of [-.34,.34])m.beam('oak',cedar,[s*sx,loY+.04,wz+dz],[s*sx,hiY-.04,wz+.12+dz],.045,.055)
    }
    m.cord([[s*1.15,loY+.06,wz],[s*2.25,hiY-.06,wz+.12]],.016)
    m.cord([[s*2.25,loY+.06,wz],[s*1.15,hiY-.06,wz+.12]],.016)
    // Cabane struts above cockpit.
    m.beam('plain',iron,[s*.3,py+.24,wz-.22],[s*.42,hiY-.04,wz-.12],.04,.04)
    m.beam('plain',iron,[s*.3,py+.24,wz+.42],[s*.42,hiY-.04,wz+.48],.04,.04)
   }
   // Covered tailplane and rudder fin.
   m.box('plain',linen,0,py+.14,-1.96,2.15,.08,.76)
   m.box('plain',wingTrim,0,py+.54,-2.02,.08,.78,.86)
  }
  // The windlass winds a bundle of sinew behind the propeller.
  if(stage>=4){
   for(let i=0;i<6;i++){
    const turn=t=>[.17*cos(t+i*tau/6),py+.05+.17*sin(t+i*tau/6),1.44+.15*t]
    m.tube('oak',i%2?ash:dark,Array.from({length:7},(_,j)=>turn(j)),.074,6)
   }
   for(const z of [1.45,2.29])m.tube('oak',old,[[0,py+.05,z],[0,py+.05,z+.08]],.288,10)
   m.tube('brass',brass,[[0,py+.05,2.32],[0,py+.05,2.54]],.11,9)
   m.box('oak',cedar,0,py+.05,2.48,.16,1.56,.05)
   for(const f of sides)m.box('brass',brass,0,py+.05+f*.69,2.48,.17,.08,.068)
  }
 },
 sawpit(m,g,rnd){
  const y=g(0,0)+.11
  m.box('plain',0x241b16,0,y-.15,0,1.6,.18,3.89)
  for(const s of sides){
   m.box('oak',old,s*.76,y-.23,0,.24,.51,4)
   for(const x of sides)m.beam('oak',ash,[x*.81,y-.13,s*1.34],[x*.44,y+1.2,s*1.34],.18,.17)
   m.box('oak',old,0,y+.75,s*1.34,1.62,.18,.19)
  }
  trunk(m,[0,y+1.21,-2.1],[0,y+1.21,2.1],.296,rnd)
  m.beam('plain',iron,[-.1,y+.12,.3],[-.1,y+2.32,.58],.035,.23)
  pole(m,[-.45,y+.12,.3],[.27,y+.12,.3],.041,dark)
  for(let j=0;j<16;j++){
   const h=y+.16+j*.132,z=.42+j*.0168
   for(const f of sides)m.face('plain',iron,...(f>0?[[h,z-.014],[h+.11,z],[h+.024,z+.046]]:[[h,z-.014],[h+.024,z+.046],[h+.11,z]]).map(([a,b])=>[-.1+.016*f,a,b]))
  }
  pole(m,[-.53,y+2.3,.58],[.36,y+2.3,.58],.05,dark)
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)m.box('oak',i%2?ash:raw,1.38+j*.284,y+i*.103,0,.269,.092,3.25-rnd()*.23)
  m.put('sack',1.36,g(1.36,1.99),1.99,.4,.72)
 },
 smokeShed(m,g,rnd){
  const y=g(-.6,0),x=-.6
  rubble(m,x,y-.3,-.45,2.83,.86,2.35,rnd)
  for(const s of sides){
   for(let j=0;j<13;j++)m.box('oak',pick(shake,rnd),x+s*1.378,y+.5,j*.19-1.6,.12,1.88,.178)
   m.box('oak',old,x+s*.93,y+.54,.69,.98,1.86,.13)
  }
  m.box('oak',dark,x,y+.5,-1.59,2.8,1.88,.13)
  m.box('plain',0x30201a,x,y+.5,-.29,2.69,1.91,.24)
  for(let j=-1;j<=1;j++){
   m.cord([[x+j*.26,y+1.93,.52],[x+j*.26,y+1.56,.52]],.009)
   m.put(j?'trout':'pike',x+j*.26,y+1.41,.52,0,.8,null,0,PI/2)
  }
  for(const v of [.77,1.91])pole(m,[-1.2,y+v,.51],[0,y+v,.51])
  gable(m,x,-.45,3.22,2.95,y+2.34,.7,rnd)
  rubble(m,-1.31,y+2.36,-.48,.57,1.45,.59,rnd)
  m.put('fishbasket',1.58,g(1.58,.04),.04,.4,.97)
  m.put('woodpile',1.57,g(1.57,-.88),-.88,1.59,.8)
 },
 rootCellar(m,g,rnd){
  const y=g(0,1.3)
  m.round('rock',sod,0,y-.52,-.25,2.57,1.38,2.06,15)
  m.round('rock',sod,0,y+.86,-.25,2.06,.81,1.49,15)
  m.round('rock',sod,0,y+1.67,-.25,1.49,.54,.68,15)
  m.round('rock',sod,0,y+2.21,-.25,.68,.18,.01,15)
  m.round('rock',dark,.52,y+1.87,-.67,.133,.78,.13)
  m.round('plain',iron,.52,y+2.65,-.67,.23,.07,.24)
  rubble(m,0,y-.22,1.42,2.21,1.92,1.28,rnd)
  for(let j=-5;j<=5;j++)m.box('oak',pick(shake,rnd),j*.139,y-.09,2.14,.135,1.73,.095)
  for(const v of [.34,1.29])m.box('plain',iron,0,y+v,2.2,1.47,.073,.04)
  m.round('plain',brass,.53,y+.82,2.28,.08,.08,.08,9)
  gable(m,0,1.49,2.57,1.92,y+1.68,.57,rnd)
  m.put('sack',1.45,g(1.45,1.47),1.47,.2,.87)
  m.put('barrel',-1.38,g(-1.38,1.36),1.36,.78,.75)
 },
 shoreGun(m,g,rnd){
  const y=max(g(0,0),g(0,1))+.09
  for(let i=-6;i<=6;i++)m.at(0,y-.08,i*.31).box('oak',old,0,0,0,3.7,.15,.30,.8+rnd()*.2)
  for(const s of sides){
   for(let j=-2;j<3;j++)trunk(m,[s*1.95,g(s*1.95,j*.66)-.1,j*.66],[s*1.95,y+.32,j*.66],.31,rnd,{peeled:true})
   const x=s*.42
   m.beam('oak',0x923a27,[x,y+.46,-1.1],[x,y+.67,.65],.21,.56)
   for(const z of [-.68,.42]){
    const t=x*1.38
    m.tube('oak',dark,[[t-.105,y+.27,z],[t+.105,y+.27,z]],.255,14)
    m.tube('plain',iron,[[t-.125,y+.27,z],[t+.125,y+.27,z]],.093,10)
   }
  }
  const pt=z=>[0,y+1+.11*z,z]
  m.tube('plain',0x343436,[pt(-.92),pt(-.67),pt(.83),pt(1.78)],k=>.32-.112*k,20)
  for(const z of [-.84,-.58,.17,.34,1.66])m.tube('plain',brass,[pt(z),pt(z+.065)],.34-.047*(z+.84),20)
  m.tube('plain',0x090908,[pt(1.78),pt(1.79)],.145,18)
  m.put('barrel',-1.84,g(-1.84,-1.65),-1.65,.2,.87)
  for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)m.round('plain',iron,1.15+i*.26,y+.14,-1.58+j*.27,.13,.13,.13,10)
  m.put('coil',-1.36,y+.04,1.31,0,.74)
 },
 henHouse:rails,pigsty:rails,sheepfold:rails,byre:rails,goat:rails,horse:rails,goose:rails,
 camp(m,g,rnd,b){
  const y=g(0,0)
  for(let i=0;i<11;i++){const a=i/11*tau+rnd()*.2,x=.72*sin(a),z=.72*cos(a);m.put(pick(['boulder3','stone2','boulder1'],rnd),x,g(x,z)-.05,z,rnd()*tau,.2+rnd()*.06)}
  m.put('embers',0,y+.03,0,.4,[.8,1,1.6])
  for(let i=0;i<5;i++){const a=i/5*tau+.3;trunk(m,[.5*sin(a),y+.05,.5*cos(a)],[-.05*sin(a),y+.44,-.05*cos(a)],.06,rnd)}
  m.fire(0,y+.12,0,.86,1.15,{n:9});m.effect('smoke',0,y+1.5,0,.34,.35);m.effect('halo',0,y+.7,0,7)
  // Somewhere to sit, cut from the first trees that came down here.
  for(const a of logs){const x=logRing*sin(a),z=logRing*cos(a),c=cos(a)*.75,s=-sin(a)*.75;trunk(m,[x-c,g(x-c,z-s)+.17,z-s],[x+c,g(x+c,z+s)+.17,z+s],.19,rnd)}
  // The colours, on a peeled pole.
  const fx=-2.45,fz=-2.3,fy=g(fx,fz)
  trunk(m,[fx,fy-.4,fz],[fx,fy+4.1,fz],.07,rnd,{peeled:true});m.fx.flag=1
  flag(m,fx,fy+3.6,fz,1.05,1.25,flags[b.id%flags.length]);stones(m,[[fx+.2,fy-.04,fz+.12,.22],[fx-.2,fy-.05,fz+.08,.2],[fx,fy-.05,fz-.22,.22]],rnd)
  tent(m,g,1.9,-2.1,1.9,1.75,1.5,0xd8cbb0,rnd,-.5)
  m.put('bedroll',1.75,g(1.75,-2)+.02,-2,-.4,1);m.put('chest',.55,g(.55,-2.6),-2.6,.3,.72);m.put('backpack',2.9,g(2.9,-1.2),-1.2,1.1,1);m.put('axe',.5,g(.5,-2.1)+.02,-2.1,1.1,1,null,-1.3)
  m.put('cauldron',.95,g(.95,1)+.02,1.05,.4,1.1);m.put('bucket',-1.55,g(-1.55,-1.6),-1.6,.4,.9)
 },
 store(m,g,rnd){
  // The timber rack: three bays, open to the yard, roofed against the weather.
  const [x0,x1,z0,z1]=[-3.25,-.15,-2.2,-.42],low=2.05,high=2.6,base=max(g(x0,z0),g(x1,z0),g(x0,z1),g(x1,z1))
  for(const x of [x0,-1.7,x1]){post(m,g,x,z1,base+high,.095);post(m,g,x,z0,base+low,.095);brace(m,[x,base+high-.55,z1],[x,base+high-.08,z1-.5]);m.beam('oak',old,[x,base+low-.05,z0-.12],[x,base+high-.05,z1+.16],.1,.12)}
  for(const [z,h] of [[z1,high],[z0,low]])trunk(m,[x0-.25,base+h-.02,z],[x1+.25,base+h-.02,z],.08,rnd,{peeled:true,end:ash})
  shingles(m,[x0-.18,base+low+.0,z0-.24],[x1+.18,base+low+.0,z0-.24],[x1+.18,base+high+.2,z1+.3],[x0-.18,base+high+.2,z1+.3],rnd)
  for(const z of [-1.95,-.72])trunk(m,[x0+.05,base+.1,z],[x1-.05,base+.1,z],.09,rnd)
  // The stone bin, three sides of laid logs.
  const bx=1.9,bz=-1.3,by=g(bx,bz)
  for(let j=0;j<4;j++){trunk(m,[bx-1.34,by+.12+j*.23,bz-.86],[bx+1.34,by+.12+j*.23,bz-.86],.115,rnd);for(const f of sides)trunk(m,[bx+f*1.2,by+.0+j*.23,bz-1.05],[bx+f*1.2,by+.0+j*.23,bz+.72+(3-j)*.09],.11,rnd)}
  // The cellar: a turf roof over a stone cut, with its doors to the yard.
  const cx=2.5,cz=1.35,cy=g(cx,cz)
  rubble(m,cx,cy-.3,cz-.05,1.5,1.05,1.25,rnd);
  for(let i=0;i<4;i++)m.box('oak',pick([old,ash,dark],rnd),cx-.42+i*.28,cy-.05,cz+.61,.27,.8,.05,.8)
  m.box('oak',old,cx,cy+.72,cz+.6,1.4,.12,.16);m.box('brass',iron,cx,cy+.32,cz+.645,1.05,.05,.02)
  for(let i=0;i<9;i++){const a=i/9*tau;m.put('stone2',cx+.62*sin(a),cy+.7,cz+.5*cos(a),a,.34)}
  m.box('moss',0x8c9450,cx,cy+.74,cz,1.62,.16,1.36,.9);m.box('moss',0x8c9450,cx,cy+.88,cz,1.2,.14,.96,.9)
  for(let i=0;i<26;i++){const x=cx+(rnd()-.5)*1.4,z=cz+(rnd()-.5)*1.15,h=.16+rnd()*.2,a=rnd()*tau;m.spray(10,[x,cy+.84,z],[x+.04,cy+.9+h,z],[cos(a)*.3,0,sin(a)*.3],[0,1,0],{steps:1,color:0xb6bd74})}
  // The gate, the lamp and the tally board.
  const gy=max(g(-3.2,1.9),g(-.2,1.9))
  for(const x of [-3.2,-.2])post(m,g,x,1.9,gy+2.62,.12)
  trunk(m,[-3.75,gy+2.6,1.9],[.35,gy+2.6,1.9],.105,rnd,{peeled:true});for(const f of sides)brace(m,[-1.7+f*1.45,gy+2.0,1.9],[-1.7+f*.95,gy+2.52,1.9])
  m.lamp(-1.7,gy+2.46,1.9,1.05,{glow:5})
  m.at(-.2,gy+1.25,2.02).box('oak',ash,0,0,0,.62,.46,.04,.9);for(let i=0;i<14;i++)m.at(-.2,gy+1.33,2.043).box('plain',0x2b2119,-.24+(i%7)*.075,floor(i/7)*.19,0,.012,.13,.004,1)
  m.put('wheelbarrow',-2.88,g(-2.88,.73),.73,0,.9);m.put('coil',-.35,g(-.35,.6)+.02,1.0,.5,.7);m.put('scale',1.9,cy+.98,1.35,.4,.9)
 },
 woodyard(m,g,rnd){
  const [x0,x1,z0,z1]=[-2.4,-.4,-1.8,-.4],base=max(g(x0,z0),g(x1,z0),g(x0,z1),g(x1,z1)),low=1.85,high=2.3
  for(const x of [x0,x1]){post(m,g,x,z1,base+high,.09);post(m,g,x,z0,base+low,.09);m.beam('oak',old,[x,base+low-.05,z0-.1],[x,base+high-.05,z1+.14],.1,.11);brace(m,[x,base+high-.5,z1],[x,base+high-.06,z1-.42])}
  trunk(m,[x0-.2,base+high-.02,z1],[x1+.2,base+high-.02,z1],.075,rnd,{peeled:true});trunk(m,[x0-.2,base+low-.02,z0],[x1+.2,base+low-.02,z0],.075,rnd,{peeled:true})
  shingles(m,[x0-.16,base+low,z0-.22],[x1+.16,base+low,z0-.22],[x1+.16,base+high+.18,z1+.28],[x0-.16,base+high+.18,z1+.28],rnd)
  // Split billets, bark down, stacked with their faces out.
  for(let j=0;j<8;j++)for(let i=0;i<13;i++){if(j>6&&rnd()<.5)continue
   const x=x0+.16+i*.145+(j%2)*.05,y=base+.05+j*.138,a=rnd()*tau,n=m.at(x,y+.06,-1.12+(rnd()-.5)*.06),r=.068+rnd()*.014,z=.42
   const p=[0,1,2].map(k=>[r*sin(a+k*tau/3),r*cos(a+k*tau/3)])
   n.face('oak',pick([raw,ash,0xd3a577],rnd),[p[2][0],p[2][1],z],[p[1][0],p[1][1],z],[p[0][0],p[0][1],z],null,.8+rnd()*.16);n.face('oak',pick([raw,ash,0xc59a70],rnd),[p[0][0],p[0][1],-z],[p[1][0],p[1][1],-z],[p[2][0],p[2][1],-z],null,.74+rnd()*.16);for(let k=0;k<3;k++){const u=p[k],v=p[(k+1)%3];n.face(k?'oak':'bark',k?ash:bark,[u[0],u[1],z],[v[0],v[1],z],[v[0],v[1],-z],[u[0],u[1],-z],.82)}
  }
  // The block, the axe in it, and what flew off.
  const by=g(1.35,-.75);trunk(m,[1.35,by-.1,-.75],[1.35,by+.52,-.75],.31,rnd);m.put('axe',1.4,by+.98,-.72,.5,1.15,null,2.6);chips(m,g,1.3,-.3,1.05,70,rnd)
  // The horse, a trunk across it and the long saw halfway through.
  const hy=g(.6,1.05)
  for(const s of sides){for(const f of sides)m.beam('oak',old,[.6+s*.48,g(.6+s*.48,1.05+f*.36)-.08,1.05+f*.36],[.6+s*.48,hy+.92,1.05-f*.19],.075,.075);m.beam('oak',old,[.6+s*.48,hy+.4,.8],[.6+s*.48,hy+.4,1.3],.06,.06)}
  pole(m,[.12,hy+.4,1.05],[1.08,hy+.4,1.05],.035);trunk(m,[-.45,hy+.86,1.05],[1.7,hy+.84,1.05],.145,rnd)
  m.put('saw',.32,hy+.99,1.0,PI/2,1.5,null,0,.12)
  chips(m,g,.4,1.0,.5,46,rnd,0xf0d2a4)
  for(let i=0;i<4;i++){const z=1.45+i*.24;trunk(m,[-2.25,g(-1.4,z)+.13+(i===3?.2:0),i===3?1.7:z],[-.35,g(-1.4,z)+.13+(i===3?.2:0),i===3?1.72:z],.125,rnd)}
  m.put('hatchet',x1,base+1.35,z1+.1,0,1.2,null,.1);m.put('bucket',1.95,g(1.95,.1),.1,.3,.9);m.put('grindstone',2.0,g(2,1.2),1.35,PI/2,.72)
 },
 mine(m,g,rnd){
  // Twin trestles, a sheave, hoisting cable and a sloped sorting screen.
  const x=-1.25,z=-.65,y=g(x,z)
  rubble(m,x,y-.33,z,2.4,.53,2.57,rnd)
  m.box('plain',0x1c1612,x,y+.2,z,1.42,.06,1.75)
  for(const s of sides){
   const X=x+s*.94
   for(const f of sides){
    const Z=z+f*1.17
    m.beam('oak',ash,[X,g(X,Z)-.3,Z],[X,y+4.1,z+f*.31],.21,.23)
    m.beam('oak',dark,[X,y+2.8,z+f*.56],[X,y+.34,z-f*1.04],.1,.14)
    m.beam('oak',old,[X,y+.28,Z],[X,y+.28,z],.24,.24)
   }
   for(const j of [1,2,3])m.box('oak',old,X,y+j,z,.26,.17,2.62-j*.41)
   m.box('oak',old,x,y+3.94,z+s*.42,2.58,.19,.18)
   m.box('oak',raw,x,y+.26,z+s*1.06,2.12,.2,.22)
  }
  gable(m,x,z,2.7,1.62,y+4.09,.62,rnd)
  m.beam('plain',iron,[x-1.24,y+3.3,z],[x+1.23,y+3.3,z],.09)
  for(const d of [-.11,.11]){
   const circle=Array.from({length:25},(_,i)=>[x+d,y+3.3+cos(i*tau/24)*.51,z+sin(i*tau/24)*.51])
   m.tube('plain',iron,circle,.046,7)
   for(let i=0;i<12;i++)m.beam('oak',ash,[x+d,y+3.3,z],circle[2*i],.04)
  }
  m.cord([[x,y+1.65,z+.51],[x,y+3.33,z+.51],[x,y+3.8,z],[x,y+3.3,z-.5],[x,g(x,z)+.4,z-1]],.026)
  m.put('block',x,y+1.6,z+.51,0,1)
  for(const s of sides)m.cord([[x,y+1.64,z+.51],[x+s*.4,y+1.07,z+.51]],.02)
  m.round('oak',old,x,y+.58,z+.51,.32,.53,.43,12)
  for(const h of [.63,1.02])m.round('plain',iron,x,y+h,z+.51,.33+.21*(h-.58),.052)
  m.lamp(x+1.08,y+2.78,z+.67,1.12,{glow:6})
  const H=g(1.56,-1)
  for(let i=0;i<11;i++)m.beam('oak',ash,[.75+i*.15,H+1.34,-1.75],[.75+i*.15,H+.64,-.24],.105)
  for(const s of sides){
   const u=1.5+s*.87
   m.beam('oak',old,[u,H+1.38,-1.8],[u,H+.7,-.2],.15,.31)
   for(const f of sides)m.box('oak',dark,u,H+.32+f*.14,-1-f*.7,.14,1.4+f*.55,.18)
  }
  for(let i=0;i<22;i++){
   const t=rnd(),r=.06+rnd()*.095
   m.facets('rock',pick([0xbb7a45,0x693729,0x85725b,0x514641],rnd),.86+rnd()*1.3,H+1.4-t*.65,-1.7+t*1.39,r,r,r*.63,6)
  }
  m.put('wheelbarrow',1.48,g(1.5,1.1),1.08,PI/2,.9)
 },
 smelter(m,g,rnd){
  const x=-1.4,z=-.68,y=g(x,z)
  rubble(m,x,y-.28,z,2.05,1.61,2,rnd)
  for(let i=0;i<16;i++){
   const r=.9-Math.min(i,12)*.045
   m.round('rock',i%2?0x954d35:0x874531,x,y+1.3+i*.18,z,r,.179,r-.04,12)
   if(i%4===0)m.round('plain',iron,x,y+1.3+i*.18,z,r+.019,.065,r+.02,12)
  }
  m.round('rock',old,x,y+4.15,z,.49,.2,.48,12)
  m.round('plain',0x251914,x,y+4.34,z,.31,.02)
  m.box('plain',0x150f0b,x,y+.41,z+1.015,1.05,.78,.1)
  m.box('plain',iron,x,y+1.23,z+1.06,1.56,.14,.22)
  for(const f of sides)m.box('rock',clay,x+.63*f,y+.35,z+1.06,.23,.86,.26)
  m.put('embers',x,y+.43,z+1.13,0,[.9,.65,.72]);m.fire(x,y+.47,z+1.12,.8,.55,{n:7})
  m.effect('halo',x,y+.74,z+1.17,1.35,.86)
  const H=g(1.37,-1)
  for(const f of sides)for(const s of sides)m.box('oak',old,1.37+s*1.06,H+.25,-1+.55*f,.16,1.22,.16)
  m.box('oak',ash,1.37,H+.85,-1,2.48,.18,1.46)
  for(let i=0;i<3;i++)for(let j=0;j<5-i;j++)m.box('plain',i===1?0x93877a:0x6a6160,.62+j*.22+i*.11,H+.94+i*.13,-1,.218,.128,.75)
  m.put('hammer',2,H+.95,-.86,.37,1.2,null,-PI/2)
  m.put('woodpile',1.44,g(1.45,1.25),1.25,0,.68)
 },
 masonry(m,g,rnd){
  const y=g(-1.5,-1)
  // Squared blocks on skids, sorted by size.
  for(let j=0;j<4;j++)for(let i=0;i<4-(j>2?1:0);i++)for(let k=0;k<3;k++){if(j===3&&rnd()<.4)continue;m.at(-2.18+i*.44+(j%2)*.03,y+.1+j*.225,-1.55+k*.5,(rnd()-.5)*.04).box('rock',pick(rock,rnd),0,0,0,.42,.215,.47,.84)}
  for(const z of [-1.6,-.5])m.beam('oak',dark,[-2.4,y+.05,z],[-.6,y+.05,z],.1,.1)
  // Three legs, a block and a stone that is on its way up.
  const cx=1.2,cz=-1.1,top=[cx,g(cx,cz)+2.65,cz]
  for(const [a,b] of [[-.72,.55],[.72,.55],[0,-.72]])trunk(m,[cx+a,g(cx+a,cz+b)-.25,cz+b],[cx+a*-.05,top[1]+.12,cz+b*-.05],.06,rnd,{peeled:true})
  m.cord([[cx-.09,top[1]-.06,cz],[cx+.09,top[1]-.1,cz+.02],[cx,top[1]-.02,cz+.09],[cx-.09,top[1]-.12,cz-.03]],.022)
  m.put('block',cx,top[1]-.55,cz,.4,1);m.cord([[cx,top[1]-.5,cz],[cx+.01,top[1]-1.2,cz]],.014);m.cord([[cx+.06,top[1]-.4,cz],[cx+.3,top[1]-1.3,cz+.32],[cx+.62,g(cx+.6,cz+.5)+.35,cz+.52]],.012)
  const sy=top[1]-1.62;m.at(cx,sy,cz,.3).box('rock',rock[2],0,0,0,.6,.36,.42,.85);for(const f of sides)m.cord([[cx,sy+.45,cz],[cx+f*.25,sy+.37,cz+f*.08],[cx+f*.31,sy+.1,cz+f*.09]],.011)
  // The banker, and the piece in hand.
  const by=g(.9,.85);rubble(m,.9,by-.15,.85,.86,.62,.56,rnd);m.box('rock',rock[1],.9,by+.46,.85,.92,.1,.62,.86);m.at(.88,by+.56,.86,.12).box('rock',lime,0,0,0,.5,.24,.34,.86);m.at(1.05,by+.8,.84,.12).box('rock',lime,0,0,0,.18,.06,.32,.86)
  m.put('hammer',.58,by+.58,.68,.7,1.05,null,-PI/2);m.put('trowel',1.28,by+.57,1.02,.3,1)
  for(let i=0;i<40;i++){const a=rnd()*tau,q=.35+rnd()*.8,x=.9+q*sin(a),z=.7+q*cos(a);m.at(x,g(x,z)-.01,z,a).box('rock',pick(rock,rnd),0,0,0,.05+rnd()*.09,.035+rnd()*.03,.05+rnd()*.07,.8)}
  stones(m,[[-2.0,g(-2,.9)-.05,.95,.52],[-1.35,g(-1.35,1.2)-.04,1.3,.42],[-1.85,g(-1.9,1.5)-.05,1.62,.36],[-.75,g(-.75,.95)-.04,1.5,.3]],rnd)
  m.put('pick',-.5,g(-.5,.45)+.02,.35,.8,1,null,-1.45);m.put('wheelbarrow',2.0,g(2,1.2),1.35,-2.3,.95)
 },
 fishery(m,g,rnd,b){
  // A net loft on legs, boarded on three sides.
  const [x0,x1,z0,z1]=[-2.35,-.32,-1.78,-.22],base=max(g(x0,z0),g(x1,z0),g(x0,z1),g(x1,z1))
  for(const x of [x0,x1])for(const z of [z0,z1])post(m,g,x,z,base+1.95,.085)
  for(let i=0;i<13;i++){const x=x0+.07+i*.158;m.box('oak',pick(shake,rnd),x,base-.05,z0-.04,.15,1.9+rnd()*.05,.03,.8)}
  for(const [x,f] of [[x0,-1],[x1,1]])for(let i=0;i<9;i++)m.box('oak',pick(shake,rnd),x+f*.05,base-.05,z0+.1+i*.17,.03,1.9+rnd()*.05,.16,.8)
  gable(m,(x0+x1)/2,(z0+z1)/2,x1-x0+.34,z1-z0+.36,base+1.92,.62,rnd)
  // Spare line, hung along the front in slack loops.
  for(let i=0;i<4;i++){const a=x0+.12+i*.4,w=.4,drop=.34+.13*((i*7)%3);m.cord(Array.from({length:9},(_,k)=>{const u=k/8;return [a+w*u,base+1.82-drop*(1-(2*u-1)**2)**.8,z1+.05+.02*sin(u*PI)]}),.013,0xb79f76)}
  m.put('netheap',x0+.65,base+.02,-1.05,.5,.95);m.put('trap',x1-.4,base+.02,-1.2,.3,.9);m.put('trap',x1-.42,base+.6,-1.18,1.2,.82);m.put('buoy',x1+.12,base+.02,z1+.12,.2,.72);m.put('coil',x0+.4,base+.02,-.3,1,.55)
  // Split fish on the racks, tails up.
  for(const rz of [-.9,.6]){
   const y=max(g(.75,rz),g(2.35,rz))
   for(const x of [.75,2.35]){for(const f of sides)pole(m,[x,g(x,rz+f*.32)-.2,rz+f*.32],[x,y+1.86,rz-f*.05],.04,old)}
   for(const [h,o] of [[1.72,0],[1.12,.0]]){pole(m,[.6,y+h,rz+o],[2.5,y+h,rz+o],.026);for(let i=0;i<10;i++){if(rnd()<.12)continue;const big=rnd()<.25;m.put(big?'pike':pick(['trout','herring','trout','perch'],rnd),.76+i*.17,y+h-.05,rz+.02,PI/2+(rnd()-.5)*.6,big?.72:1.0,0xe9d3a6,0,-PI/2)}}
  }
  // The splitting table by the water, and what is on it.
  const ty=max(g(-1.8,1.05),g(-.8,1.05));for(const x of [-1.82,-.78])for(const f of sides)post(m,g,x,1.05+f*.22,ty+.8,.04,{square:true})
  for(let i=0;i<4;i++)m.box('oak',pick([old,ash,shake[1]],rnd),-1.3,ty+.8,.84+i*.145,1.3,.05,.14,.86)
  m.put('trout',-1.5,ty+.88,1.0,.3,1);m.put('perch',-1.15,ty+.88,1.14,2.6,1.1);m.put('trout',-1.0,ty+.88,.95,.1,.9);m.put('dagger',-1.72,ty+.86,1.15,.5,.8,null,-PI/2)
  m.put('fishbasket',-.35,g(-.35,1.4),1.45,.4,.9);m.put('barrel',-2.2,g(-2.2,.55),.45,.2,.9);m.put('bucket',-.35,g(-.35,.75),.7,1,.85)
  pole(m,[.35,g(.35,1.7)-.1,1.75],[.1,base+2.3,1.5],.028);pole(m,[.5,g(.5,1.75)-.1,1.8],[.3,base+2.2,1.55],.026)
  if(b.stage)boards(m,g,rnd,b)
 },
 garden(m,g,rnd){
  // A wattle edge, low enough to step over and high enough for a hen.
  const X=3.85,Z=2.85,edge=(a,b,gap)=>{
   const L=hypot(b[0]-a[0],b[1]-a[1]),n=round(L/.46),at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],skip=t=>gap&&Math.abs(t-.5)<.085
   for(let i=0;i<=n;i++){const [x,z]=at(i/n);if(skip(i/n))continue;pole(m,[x,g(x,z)-.2,z],[x+(rnd()-.5)*.04,g(x,z)+.5+rnd()*.08,z],.022,old)}
   for(let j=0;j<6;j++){for(const part of gap?[[0,.415],[.585,1]]:[[0,1]]){const pts=[];const k=round(n*(part[1]-part[0]));for(let i=0;i<=k;i++){const t=part[0]+(part[1]-part[0])*i/k,[x,z]=at(t),w=((i+j)%2?1:-1)*.026,nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;pts.push([x+nx*w,g(x,z)+.07+j*.07+(rnd()-.5)*.015,z+nz*w])}m.tube('oak',pick([old,shake[0],dark],rnd),pts,.017,4)}}
  }
  edge([-X,Z],[X,Z],true);edge([-X,-Z],[X,-Z]);edge([-X,-Z],[-X,Z]);edge([X,-Z],[X,Z])
  // Hang the lantern inside the gate, over the beds.
  const y=g(-.66,Z)+2.14
  post(m,g,.66,Z,g(.66,Z)+1.05,.055);post(m,g,-.66,Z,y,.065)
  m.beam('oak',old,[-.66,y-.08,Z+.1],[-.66,y-.08,Z-.94],.08,.08)
  m.beam('oak',old,[-.66,y-.52,Z],[-.66,y-.1,Z-.46],.05,.05)
  m.lamp(-.66,y-.12,Z-.79,.88,{glow:6})
  // Beds of turned earth, higher in the middle.
  for(let r=0;r<5;r++){const z=-2.2+r*1.1,n=22;let last;for(let i=0;i<=n;i++){const x=-3.35+i*6.7/n,row=[];for(const [o,h] of [[-.4,-.05],[-.26,.1],[0,.16],[.26,.1],[.4,-.05]]){const u=x+(rnd()-.5)*.05,v=z+o+(rnd()-.5)*.05;const e=min(1,min(i,n-i)*1.4);row.push(m.vertex('rock',0x5a4330,[u,g(u,v)+h*e+(rnd()-.5)*.035-.02,v],[0,.94,o],u*.8,v*.8,.62+rnd()*.3))}
   if(last)for(let k=0;k<4;k++)m.link('rock',last[k],last[k+1],row[k+1],last[k],row[k+1],row[k]);last=row}}
  // Somebody to talk to the crows.
  const sx=3.1,sz=-2.1,sy=g(sx,sz);trunk(m,[sx,sy-.3,sz],[sx,sy+1.75,sz],.035,rnd,{peeled:true});pole(m,[sx-.62,sy+1.32,sz],[sx+.62,sy+1.38,sz],.026)
  const coat=0x5f4a3b;for(const f of sides){m.face('canvas',coat,[sx-f*.5,sy+.72,sz+f*.09],[sx+f*.5,sy+.72,sz+f*.09],[sx+f*.2,sy+1.46,sz+f*.05],[sx-f*.2,sy+1.46,sz+f*.05],.8);m.at(sx+f*.36,sy+1.2,sz).box('canvas',coat,0,0,0,.44,.17,.09,.8)}
  m.round('canvas',0xcdb68c,sx,sy+1.5,sz,.09,.24,.11,9);m.round('canvas',0xb08d55,sx,sy+1.7,sz,.27,.025,.25,12);m.round('canvas',0xb08d55,sx,sy+1.71,sz,.13,.17,.1,10)
  m.put('crow',sx-.55,sy+1.36,sz,2.2,.8)
  m.put('bucket',-.95,g(-.95,2.3),2.35,.4,.9);m.put('spade',.98,g(.98,2.5)+.1,2.62,.3,1,null,-.14);m.put('basket',1.5,g(1.5,2.35),2.4,.3,1.4)
 },
 // Deep water. The head stands on cribs, the way every dock on this lake does
 // that has lived through a winter: logs laid crosswise like a hearth fire and
 // filled with stones, which the ice may lean on as long as it likes.
 harbour(m,g,rnd,b){
  const J=pier,L=b.jetty||9,e=J.back+L,E=e+J.deep,W=J.w/2,H=J.head/2,X=J.half,Z=J.back,tar=0x4a3c31,wet=0x5b4b3b,line=-b.y
  const {pile,planks}=carpentry(m,g,rnd,b)
  if(b.finger){
   planks(-13,13,0,3,false)
   for(const z of [.2,1.5,2.8])m.beam('oak',dark,[-13,-.17,z],[13,-.17,z],.17,.2)
   for(let i=-12;i<=12;i+=3){
    for(const z of [.2,2.8])pile(i,z,-.14,.15)
    m.beam('oak',dark,[i,-.3,.04],[i,-.3,2.96],.18,.2)
    if(i%6===0){
     m.round('oak',old,i,-.3,.18,.135,.75,.13,12)
     m.round('plain',iron,i,.404,.18,.143,.059,.143,12)
     m.round('oak',ash,i,-.27,2.82,.14,.49,.134,12)
    }
   }
   return
  }
  // The yard on the bank, and the steps down behind it.
  for(const x of [-X+.25,-1.3,1.3,X-.25])for(const z of [-Z+.3,0,Z-.3])pile(x,z,-.2,.12)
  for(const z of [-Z+.3,0,Z-.3])m.beam('oak',dark,[-X,-.18,z],[X,-.18,z],.18,.22);for(const x of [-X+.25,-1.3,1.3,X-.25])m.beam('oak',dark,[x,-.1,-Z],[x,-.1,Z],.11,.11)
  planks(-X,X,-Z,Z,true)
  const drop=-g(0,-Z-.25),n=max(1,Math.ceil(drop/.2));for(let i=1;i<n;i++)m.at(0,-i*drop/n,-Z-i*drop*1.4/n+.12).box('oak',i%2?ash:old,0,-.06,0,2.2,.07,.34,.86);if(n>1)for(const f of sides)m.beam('oak',dark,[f*1.06,-.1,-Z],[f*1.06,-drop-.05,-Z-drop*1.4],.09,.24)
  // The walk, on bents with a cross between their legs.
  const bays=max(2,round(L/3));for(let i=1;i<=bays;i++){const z=Z+i*L/bays;for(const f of sides){pile(f*(W-.14),z,-.18,.15);if(-g(f*W,z)-b.y>.7)m.beam('oak',tar,[f*(W-.14),-.42,z],[-f*(W-.14),max(line-1.1,g(-f*W,z)+.2),z],.08,.12)}m.beam('oak',dark,[-W-.2,-.2,z],[W+.2,-.2,z],.2,.22)}
  for(const x of [-W+.14,0,W-.14])m.beam('oak',dark,[x,-.1,Z-.1],[x,-.1,e+.1],.14,.14);planks(-W,W,Z,e,true)
  for(const f of sides)for(let z=Z+.2;z<e-.9;z+=3.2){const l=min(2.9,e-.5-z);m.at(f*(W-.09),0,z+l/2).box('oak',old,0,.07,0,.13,.11,l,.8);for(const q of [-l/2+.3,l/2-.3])m.at(f*(W-.09),0,z+l/2+q).box('oak',dark,0,0,0,.12,.07,.2)}
  // The cribs.
  for(const cx of [-10.4,-3.5,3.5,10.4]){
   const cz=(e+E)/2,w=2.9,d=J.deep-.7,low=min(g(cx-w/2,cz-d/2),g(cx+w/2,cz-d/2),g(cx-w/2,cz+d/2),g(cx+w/2,cz+d/2))-.3,from=max(low,line-2.6),r=.17,step=.31
   let i=0;for(let y=-.38;y>from;y-=step,i++){const c=y<line+.1?tar:y<line+.4?wet:ash,k=y<line?.62:.92,out=.24+rnd()*.16
    if(i%2)for(const f of sides)m.tube('oak',c,[[cx-w/2-out,y,cz+f*d/2],[cx,y+.01,cz+f*d/2],[cx+w/2+out,y,cz+f*d/2]],t=>r*(1.05-.12*t),8,()=>k)
    else for(const f of sides)m.tube('oak',c,[[cx+f*w/2,y,cz-d/2-out],[cx+f*w/2,y+.01,cz],[cx+f*w/2,y,cz+d/2+out]],t=>r*(1.05-.12*t),8,()=>k)
   }
   for(let q=0;q<13;q++){const u=cx+(rnd()-.5)*(w-.7),v=cz+(rnd()-.5)*(d-.7);m.put(pick(['boulder1','stone1','boulder3','stone2'],rnd),u,line-.05+rnd()*.3,v,rnd()*tau,.42+rnd()*.2)}
  }
  // The head: three long bearers, planks across them, and a rubbing strake.
  for(const z of [e+.3,(e+E)/2,E-.3])m.beam('oak',dark,[-H,-.19,z],[H,-.19,z],.22,.24);planks(-H,H,e,E,false)
  m.at(0,0,E-.09).box('oak',old,0,.0,0,H*2,.16,.18,.78);for(const y of [-.32,-.72])m.beam('oak',tar,[-H-.05,y,E+.08],[H+.05,y,E+.08],.14,.16)
  for(const f of sides){m.at(f*(H-.08),0,(e+E)/2).box('oak',old,0,0,0,.16,.14,J.deep-.4,.78);m.beam('oak',tar,[f*(H+.02),-.4,e+.1],[f*(H+.02),-.4,E],.14,.16)}
  // Posts as thick as a man, with iron round their heads and rope round their necks.
  for(const x of [-12,-7.2,-2.5,2.5,7.2,12]){const big=Math.abs(x)>7,top=big?1.05:.86;trunk(m,[x,max(g(x,E),line-1.6),E+.02],[x,top,E+.02],.2,rnd,{peeled:true});m.round('plain',iron,x,top-.13,E+.02,.215,.08,.215,14);m.round('plain',iron,x,top-.34,E+.02,.21,.03,.21,14)
   m.cord(Array.from({length:32},(_,i)=>{const a=i/31*tau*5;return [x+.235*sin(a),.24+i*.0085,E+.02+.235*cos(a)]}),.024,0xc2ab80)
   if(big)m.put('gull',x,top+.01,E+.02,1+x,.9)}
  for(let x=-10.8;x<11;x+=2.4)for(let j=0;j<4;j++)m.cord([[x-.17,-.08-j*.21,E+.12],[x-.06,-.25-j*.21,E+.26],[x+.06,-.25-j*.21,E+.26],[x+.17,-.08-j*.21,E+.12]],.045,0xa58d62)
  // A brow with cleats across it, for whoever comes down out of a ship.
  m.at(.3,.05,E-.25,0).box('oak',ash,0,0,0,.95,.06,1.9,.95);for(let i=0;i<5;i++)m.at(.3,.11,E-1+i*.36).box('oak',dark,0,0,0,.86,.035,.06)
  // The derrick: a mast stepped in a frame, a boom laid along the pier, a net of goods.
  const cx=-7.4,cz=e+1.15;m.at(cx,0,cz).box('oak',dark,0,0,0,1.5,.2,1.5,.8);trunk(m,[cx,-.1,cz],[cx,5.3,cz],.2,rnd,{peeled:true});m.round('plain',iron,cx,5.0,cz,.2,.1,.2,14)
  for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]])m.beam('oak',old,[cx+a*.66,.18,cz+c*.66],[cx+a*.14,1.5,cz+c*.14],.11,.11)
  const jx=cx-3.5,jz=cz+.7,jy=4.5;trunk(m,[cx-.2,1.15,cz+.04],[jx,jy,jz],.115,rnd,{peeled:true,end:ash});m.tube('plain',iron,[[cx,5.1,cz],[(cx+jx)/2,5.0,(cz+jz)/2],[jx,jy+.06,jz]],.016,5)
  m.put('block',jx+.02,jy-.62,jz,.4,1.15);m.cord([[jx,jy,jz],[jx,jy-.5,jz]],.016);m.cord([[jx,jy-.6,jz],[jx,jy-1.5,jz]],.016);m.cord([[jx+.03,jy-.45,jz],[cx-.1,2.6,cz+.1],[cx+.1,1.0,cz+.52]],.015)
  const ny=jy-2.55;for(let a=0;a<6;a++)m.cord([[jx,jy-1.5,jz],[jx+.44*sin(a*tau/6),ny+.62,jz+.44*cos(a*tau/6)],[jx+.5*sin(a*tau/6),ny+.24,jz+.5*cos(a*tau/6)],[jx+.16*sin(a*tau/6),ny-.05,jz+.16*cos(a*tau/6)]],.012,0xa58d62);for(const [r,h] of [[.45,.6],[.52,.3],[.3,.02]])m.cord(Array.from({length:17},(_,i)=>[jx+r*sin(i/16*tau),ny+h,jz+r*cos(i/16*tau)]),.01,0xa58d62)
  m.put('sack',jx-.12,ny,jz,.2,.75);m.put('crate',jx+.14,ny+.02,jz+.1,.5,.55);m.put('sack',jx+.05,ny+.36,jz-.08,1.7,.7)
  m.at(cx+.1,1.0,cz+.52).tube('oak',old,[[-.42,0,0],[0,0,0],[.42,0,0]],.11,12);for(const f of sides){m.beam('oak',dark,[cx+.1+f*.44,.18,cz+.52],[cx+.1+f*.44,1.1,cz+.52],.09,.13);m.tube('plain',iron,[[cx+.1+f*.5,1.0,cz+.52],[cx+.1+f*.62,1.0,cz+.52],[cx+.1+f*.62,1.25,cz+.62],[cx+.1+f*.8,1.25,cz+.62]],.02,6)}
  // What is waiting to go, and what nobody has come for.
  const cargo=[['crate',7.8,.7,.1,1.05],['crate',8.8,.72,-.14,1.05],['case',9.7,.7,.3,1],['barrel',7.7,1.5,.3,1],['barrel',8.4,1.55,1.4,1],['barrel',9.15,1.5,2.1,1],['coil',10.9,1.0,.3,1.15],['coil',-11.9,.75,.9,1.2],['barrel',-11.4,1.5,.4,.95],['basket',-10.7,.6,.4,1],['anchor',12.0,2.1,.5,1],['netheap',5.3,.9,.7,1.1],['trap',-3.9,.75,.3,1],['trap',-4.5,.8,1.2,1],['bucket',2.6,.5,1,.9],['wheelbarrow',4.0,2.2,2.2,1]]
  for(const [k,x,z,a,s] of cargo)m.put(k,x,.005,e+z,a,s);m.put('crate',8.3,.8,e+.72,.42,.9);m.put('sack',9.6,.72,e+.72,.8,.8);m.put('trap',-4.15,.42,e+.78,.8,1);m.put('buoy',-12.4,.01,E-.8,.4,.9);m.put('buoy',-12.05,.01,E-1.3,1.4,.8)
  // A ladder at each end, for people who came in by the other way.
  for(const x of [-5.4,5.4]){for(const f of sides)m.beam('oak',tar,[x+f*.26,line-1.1,E+.2],[x+f*.26,.28,E+.2],.07,.07);for(let y=.05;y>line-1;y-=.29)m.at(x,y,E+.2).box('oak',old,0,0,0,.5,.045,.06)}
  // Lights at the corners, and one where the walk begins.
  for(const f of sides){const x=f*(H-.45),z=e+.35;trunk(m,[x,-.1,z],[x,3.3,z],.08,rnd,{peeled:true});m.tube('plain',iron,[[x,3.05,z],[x-f*.08,3.3,z],[x-f*.34,3.36,z],[x-f*.44,3.24,z]],.018,6);m.lamp(x-f*.44,3.16,z,1.15,{glow:7})}
  trunk(m,[-W-.02,-.1,e-.3],[-W-.02,2.9,e-.3],.08,rnd,{peeled:true});m.tube('plain',iron,[[-W,2.62,e-.3],[-W,2.88,e-.2],[-W,2.94,e+.02],[-W,2.84,e+.12]],.018,6);m.lamp(-W,2.74,e+.12,1.05,{glow:5.5})
  // The way in, with a loon over it.
  for(const f of sides){trunk(m,[f*1.95,-.1,Z-.25],[f*1.95,3.35,Z-.25],.13,rnd,{peeled:true});brace(m,[f*1.95,2.62,Z-.25],[f*1.32,3.2,Z-.25],.09)}
  trunk(m,[-2.5,3.35,Z-.25],[2.5,3.42,Z-.25],.13,rnd,{peeled:true});for(const f of sides)m.cord([[f*.34,3.3,Z-.25],[f*.34,2.96,Z-.25]],.012);for(const f of [0,1])m.put('loonsign',0,2.98-high('loonsign')*.6,Z-.25+(f?-.14:.14),-PI/4+f*PI,.6)
  // The harbourmaster's hut: a hatch, a lamp, a slate and somewhere dry for the book.
  const hx=-2.6,hz=-1.35,hw=2.1,hd=1.75,y0=0,y1=2.05,red=0x7d3b2c
  for(const sx of sides)for(const sz of sides)m.beam('oak',dark,[hx+sx*hw/2,y0,hz+sz*hd/2],[hx+sx*hw/2,y1+(sz<0?.0:.0),hz+sz*hd/2],.12,.12)
  const clad=(x0,x1,z0,z1,lo,hi)=>{const along=x1-x0>z1-z0,l=along?x1-x0:z1-z0,k=round(l/.17);for(let i=0;i<k;i++){const u=(i+.5)*l/k,t=pick([red,0x86422f,0x74372a,0x8a4a37],rnd);m.at(along?x0+u:x0,lo,along?z0:z0+u).box('oak',t,0,0,0,along?l/k-.012:.035,hi-lo+(rnd()-.5)*.02,along?.035:l/k-.012,.78+rnd()*.22)}}
  clad(hx-hw/2,hx+hw/2,hz-hd/2,hz-hd/2,y0,y1);for(const f of sides)clad(hx+f*hw/2,hx+f*hw/2,hz-hd/2,hz+hd/2,y0,y1)
  clad(hx-hw/2,hx-.68,hz+hd/2,hz+hd/2,y0,y1);clad(hx+.68,hx+hw/2,hz+hd/2,hz+hd/2,y0,y1);clad(hx-.68,hx+.68,hz+hd/2,hz+hd/2,y0,.98);clad(hx-.68,hx+.68,hz+hd/2,hz+hd/2,1.86,y1)
  m.at(hx,1.0,hz+hd/2+.12).box('oak',ash,0,0,0,1.6,.055,.46,.95);for(const f of sides){m.box('oak',old,hx+f*.72,.98,hz+hd/2+.02,.09,.9,.1);brace(m,[hx+f*.6,.62,hz+hd/2+.02],[hx+f*.6,.97,hz+hd/2+.3],.05)}m.box('oak',old,hx,1.84,hz+hd/2+.02,1.54,.1,.1)
  // The hatch is propped up with a stick, and it is dark inside but for one lamp.
  m.face('oak',red,[hx-.68,1.86,hz+hd/2+.05],[hx+.68,1.86,hz+hd/2+.05],[hx+.68,2.16,hz+hd/2+.76],[hx-.68,2.16,hz+hd/2+.76],.8);m.face('oak',red,[hx-.68,2.155,hz+hd/2+.76],[hx+.68,2.155,hz+hd/2+.76],[hx+.68,1.855,hz+hd/2+.05],[hx-.68,1.855,hz+hd/2+.05],.5);pole(m,[hx+.55,1.03,hz+hd/2+.28],[hx+.55,2.1,hz+hd/2+.66],.016,old)
  m.box('plain',0x14100d,hx,y0+.02,hz-.1,hw-.1,.02,hd-.3);m.box('oak',old,hx,1.42,hz-hd/2+.16,1.7,.04,.22,.8);m.put('books',hx-.4,1.46,hz-hd/2+.16,0,1);m.put('scrolls',hx+.3,1.46,hz-hd/2+.16,.4,.9);m.put('tomes',hx+.68,1.46,hz-hd/2+.16,1,.8);m.put('ledger',hx,1.03,hz+hd/2+.1,0,1);m.put('books',hx-.42,1.03,hz+hd/2+.08,.3,.8);m.put('pewter',hx+.36,1.03,hz+hd/2+.14,.3,1);m.put('bell',hx-.62,1.03,hz+hd/2+.16,.2,.32);m.lamp(hx+.1,1.95,hz+.1,.8,{glow:3})
  gable(m,hx,hz,hw+.5,hd+.75,y1+.05,.72,rnd);m.put('gull',hx+.5,y1+.82,hz,2,.9)
  // The slate: who is in, and what they owe.
  m.beam('oak',old,[-1.05,0,-.15],[-1.05,1.75,-.15],.08,.08);m.at(-1.05,1.0,-.09,0).box('plain',0x23282b,0,0,0,.62,.72,.04);m.at(-1.05,1.0,-.09).box('oak',old,0,-.05,0,.7,.06,.07);m.at(-1.05,1.0,-.09).box('oak',old,0,.71,0,.7,.06,.07);for(let i=0;i<8;i++)m.at(-1.05,1.13,-.066).box('plain',0xc9ccc4,-.17+(i%2)*.3,floor(i/2)*.135,0,(i%2?.09:.24)-.03*(i%3),.011,.004,.8)
  // The colours.
  m.fx.flag=1;trunk(m,[3.45,-.1,-2.55],[3.45,6.4,-2.55],.085,rnd,{peeled:true});flag(m,3.45,5.6,-2.55,1.35,1.7,flags[(b.id*3+1)%flags.length])
  m.put('crate',3.1,.005,-2.1,.1,1);m.put('barrel',2.5,.005,-2.25,.4,.95);m.put('bench',2.4,.005,1.75,0,.95);m.put('coil',3.4,.005,.6,.4,1)
  if(has('anchor'))m.put('anchor',-3.45,.02,1.9,.5,1)
 },
 // Planks on piles, out to where a barge floats. y=0 is the deck.
 wharf(m,g,rnd,b){
  const L=b.jetty||6,e=2.5+L,E=e+jetty.deep,W=jetty.w/2,H=jetty.head/2,tar=0x4a3c31,wet=0x5b4b3b,bed=(x,z)=>g(x,z)-.6
  const {pile,planks}=carpentry(m,g,rnd,b)
  // The yard on the bank.
  for(const x of [-2.75,-.9,.9,2.75])for(const z of [-2.2,0,2.2])pile(x,z,-.2,.11)
  for(const z of [-2.2,0,2.2])m.beam('oak',dark,[-3,-.17,z],[3,-.17,z],.16,.2);for(const x of [-2.75,-.9,.9,2.75])m.beam('oak',dark,[x,-.1,-2.5],[x,-.1,2.5],.1,.1)
  planks(-3,3,-2.5,2.5,true)
  // Down to the ground behind.
  const drop=-g(0,-2.75),n=max(1,Math.ceil(drop/.22));for(let i=1;i<n;i++)m.at(0,-i*drop/n,-2.5-i*.3).box('oak',ash,0,-.05,0,1.7,.06,.32,.86);if(n>1)for(const f of sides)m.beam('oak',dark,[f*.8,-.08,-2.48],[f*.8,-drop,-2.5-n*.3],.08,.2)
  // The walk.
  const bays=max(1,round(L/2.6));for(let i=1;i<=bays;i++){const z=2.5+i*L/bays;for(const f of sides){pile(f*(W-.1),z);if(-g(f*W,z)>1.4)m.beam('oak',tar,[f*(W-.1),-.35,z],[-f*(W-.1),max(-1.5,g(-f*W,z)+.15),z],.07,.1)}m.beam('oak',dark,[-W-.12,-.17,z],[W+.12,-.17,z],.16,.18)}
  for(const f of sides)m.beam('oak',dark,[f*(W-.1),-.1,2.4],[f*(W-.1),-.1,e+.1],.12,.12);planks(-W,W,2.5,e,true)
  for(const f of sides)for(let z=2.6;z<e-.6;z+=3.1)m.at(f*(W-.06),0,min(z+1.4,e-1.4)).box('oak',old,0,.0,0,.1,.09,2.7,.8)
  // The head, square across the end, with fenders of old rope and tall posts to tie up to.
  for(const x of [-H+.25,-H/2,-.0,H/2,H-.25])for(const z of [e+.3,E-.28]){pile(x,z,-.2,.14)}
  for(const z of [e+.3,(e+E)/2,E-.28])m.beam('oak',dark,[-H,-.17,z],[H,-.17,z],.17,.2);planks(-H,H,e,E,false)
  m.at(0,0,E-.07).box('oak',old,0,0,0,H*2,.12,.14,.78)
  for(const x of [-H+.55,-1.9,1.9,H-.55]){const top=x<-5||x>5?1.15:.72;trunk(m,[x,bed(x,E+.12),E+.13],[x,top,E+.13],.15,rnd,{peeled:true});m.round('plain',iron,x,top-.1,E+.13,.165,.06,.165,12)
   m.cord(Array.from({length:26},(_,i)=>{const a=i/25*tau*4;return [x+.175*sin(a),.3+i*.009,E+.13+.175*cos(a)]}),.022,0xc2ab80)}
  for(const x of [-3.6,0,3.6])for(let j=0;j<3;j++)m.cord([[x-.13,-.06-j*.2,E+.03],[x-.05,-.2-j*.2,E+.13],[x+.05,-.2-j*.2,E+.13],[x+.13,-.06-j*.2,E+.03]],.035,0xa58d62)
  // The plank and its steps belong to the ship alongside.
  // A crane that turns: a post, a jib, a wheel to walk up, and a load on the hook.
  const cx=-4.6,cz=e+.75;m.at(cx,0,cz).box('oak',dark,0,0,0,1.1,.16,1.1,.8);trunk(m,[cx,-.1,cz],[cx,3.35,cz],.16,rnd,{peeled:true});for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]])m.beam('oak',old,[cx+a*.52,.14,cz+c*.52],[cx+a*.1,1.05,cz+c*.1],.09,.09)
  const jx=cx+1.35,jz=E+1.35;m.beam('oak',old,[cx,1.45,cz],[jx,3.62,jz],.13,.16);m.beam('oak',old,[cx,3.18,cz],[jx,3.6,jz],.09,.1);m.tube('plain',iron,[[cx,3.25,cz],[(cx+jx)/2,3.5,(cz+jz)/2],[jx,3.68,jz]],.014,5)
  m.put('block',jx,3.18,jz,.4,.9);m.cord([[jx,3.2,jz],[jx,2.35,jz]],.014);m.cord([[jx,3.5,jz],[cx+.1,2.0,cz+.1],[cx+.32,1.02,cz]],.013)
  for(const a of [0,1,2,3])m.cord([[jx,2.36,jz],[jx+.3*sin(a*PI/2+.78),1.99,jz+.3*cos(a*PI/2+.78)]],.01);m.put('crate',jx,1.42,jz,.2,.85)
  m.at(cx+.32,1.0,cz).tube('plain',iron,[[-.02,0,-.3],[-.02,0,.3]],.03,6);for(const f of sides)m.tube('plain',iron,[[cx+.3,1.0,cz+f*.3],[cx+.52,1.16,cz+f*.3],[cx+.52,1.16,cz+f*.46]],.018,6)
  // What always lies about on a landing.
  for(const [n_,x,z,a,s] of [['crate',4.5,e+.55,.1,.95],['crate',5.15,e+.5,-.2,.8],['barrel',3.95,e+.5,.4,.9],['coil',2.6,e+.5,.2,.9],['coil',-2.7,E-.6,1,.8],['sack',4.6,e+.55,.6,.0]])if(s)m.put(n_,x,.005,z,a,s)
  m.put('crate',4.52,.68,e+.55,.35,.7);m.put('buoy',5.5,.01,E-.7,.4,.75);m.put('bucket',1.35,.01,e+.4,1,.8)
  // The clerk's corner on the bank: a slate, a barrow and a tarred shelter for the ropes.
  for(const x of [-2.9,-2.1])for(const z of [-2.3,-1.15])m.beam('oak',old,[x,0,z],[x,z<-2?1.7:2.0,z],.08,.08);shingles(m,[-3.1,1.68,-2.5],[-1.9,1.68,-2.5],[-1.9,2.08,-.95],[-3.1,2.08,-.95],rnd);for(let i=0;i<8;i++)m.box('oak',pick(shake,rnd),-2.86+i*.105,0,-2.34,.1,1.66,.025,.8)
  m.put('coil',-2.5,.02,-1.95,.3,.7);m.put('coil',-2.5,.2,-1.92,1.3,.6);m.put('netheap',-2.5,.02,-1.4,.6,.6);m.put('barrel',2.5,.01,-2.0,.4,.92);m.put('barrel',1.85,.01,-2.05,1.4,.86);m.put('wheelbarrow',2.2,.01,1.2,2.6,.95)
  m.beam('oak',old,[2.75,0,2.3],[2.75,2.35,2.3],.09,.09);m.at(2.75,1.2,2.24,0).box('plain',0x23282b,0,0,0,.6,.75,.04);m.at(2.75,1.2,2.24,0).box('oak',old,0,-.04,0,.68,.05,.06);for(let i=0;i<9;i++)m.at(2.75,1.32,2.215).box('plain',0xd9dcd6,-.2+(i%3)*.14,floor(i/3)*.18,0,.09-.02*(i%2),.016,.004)
  // A light at the shore and one at the very end, so that she finds her way home.
  m.lamp(2.75,2.2,2.12,.9,{glow:4.5})
  trunk(m,[-W-.0,-.1,e-.3],[-W-.0,2.75,e-.3],.075,rnd,{peeled:true});m.tube('plain',iron,[[-W,2.5,e-.3],[-W,2.76,e-.2],[-W,2.82,e+.02],[-W,2.74,e+.12]],.017,6);m.lamp(-W,2.62,e+.12,1.05,{glow:7})
 },
 kitchen(m,g,rnd){
  const base=max(g(-2.2,-1.8),g(2.2,-1.8),g(-2.2,.9),g(2.2,.9)),X=2.3,z0=-1.78,z1=.72
  for(const x of [-X,0,X])for(const z of [z0,z1]){if(x===0&&z===z1)continue;post(m,g,x,z,base+2.3,.1);if(x){brace(m,[x,base+1.75,z],[x-Math.sign(x)*.52,base+2.24,z]);brace(m,[x,base+1.75,z],[x,base+2.24,z-Math.sign(z+.5)*.5])}}
  for(const z of [z0,z1])trunk(m,[-X-.22,base+2.3,z],[X+.22,base+2.3,z],.095,rnd,{peeled:true})
  gable(m,0,(z0+z1)/2,X*2+.5,z1-z0+.7,base+2.36,.98,rnd)
  // The oven: a stone hearth, a clay dome and a mouth full of coals.
  const ox=-1.45,oz=-.95,oy=g(ox,oz);rubble(m,ox,oy-.2,oz,1.62,.98,1.5,rnd);m.box('rock',rock[2],ox,oy+.74,oz,1.7,.08,1.56,.85)
  const n=18,k=7,R=.74;for(let j=0;j<k;j++){let last;for(let i=0;i<=n;i++){const a=i/n*tau,c=[j,j+1].map(q=>{const t=q/k*PI/2,r=R*cos(t)*(1+.02*sin(a*5+q)),mouth=Math.abs(Math.atan2(sin(a),cos(a)))<.42&&q<4;return m.vertex('lime',clay,[ox+r*sin(a),oy+.82+R*.92*sin(t),oz+(mouth?min(r*cos(a),.54):r*cos(a))],[sin(a)*cos(t),sin(t),cos(a)*cos(t)],a*.5,t,(.72+.28*sin(t))*(mouth?.8:1))});if(last)m.link('lime',last[0],c[0],c[1],last[0],c[1],last[1]);last=c}}
  m.box('plain',0x120b08,ox,oy+.83,oz+.5,.5,.36,.09);m.box('rock',rock[0],ox,oy+1.18,oz+.55,.74,.13,.2,.85);for(const f of sides)m.box('rock',rock[3],ox+f*.31,oy+.82,oz+.56,.13,.38,.18,.85)
  m.put('embers',ox,oy+.83,oz+.42,0,[.4,.6,.6]);m.fire(ox,oy+.84,oz+.47,.34,.24,{n:4});m.effect('halo',ox,oy+1,oz+.75,3.4)
  rubble(m,ox,oy+1.45,oz-.35,.44,2.35-(oy-base),.44,rnd);m.effect('smoke',ox,oy+1.45+2.45-(oy-base),oz-.35,.3,.12)
  // The table and what the day has brought.
  const tx=1.05,tz=-.2,ty=g(tx,tz);for(const x of [-.95,.95])for(const f of sides)post(m,g,tx+x,tz+f*.3,ty+.8,.05,{square:true})
  for(let i=0;i<5;i++)m.box('oak',pick([ash,raw,old],rnd),tx,ty+.79,tz-.34+i*.17,2.2,.055,.165,.88)
  for(let i=0;i<5;i++)m.put('loaf',tx-.8+i*.27,ty+.845,tz-.16+(i%2)*.1,i,1);m.put('board',tx+.62,ty+.845,tz+.05,.3,1.1);m.put('cheese',tx+.58,ty+.88,tz+.02,1,.6);m.put('bowl',tx+.95,ty+.845,tz-.2,0,1);m.put('pitcher',tx+.32,ty+.845,tz-.26,2,1.1);m.put('cabbage',tx-.1,ty+.845,tz+.24,1,1);m.put('carrots',tx+.2,ty+.845,tz+.2,1.4,.8)
  const wy=g(tx,-1.55);for(const x of [-1.05,1.05])m.beam('oak',old,[tx+x,wy-.2,-1.55],[tx+x,wy+1.62,-1.55],.07,.34);for(const h of [.42,.95,1.5])m.box('oak',old,tx,wy+h,-1.55,2.16,.045,.36,.85)
  for(let i=0;i<8;i++)m.put(pick(['jar','jug','pot','bottle','vase','pitcher'],rnd),tx-.88+i*.25,wy+(i%2?.995:.465),-1.52,rnd()*tau,pick([.8,.9],rnd));for(let i=0;i<5;i++)m.put(pick(['plates','bowl','plates'],rnd),tx-.8+i*.4,wy+1.545,-1.52,0,1)
  m.put('sack',2.0,g(2,.45),.55,.5,.8);m.put('barrel',-.35,g(-.35,-1.4),-1.45,.2,.85);m.put('woodpile',-2.0,g(-2,.3),.35,0,.72)
  // A pole under the rafters with the week's hams, onions and herbs on it.
  pole(m,[-.45,base+2.2,.34],[2.42,base+2.2,.34],.032,old);strung(m,['ham','garlic','herbs','onions','herbs','ham'],-.18,.5,base+2.2,.34,.85)
  m.lamp(.2,base+2.28,-.5,.9,{glow:4.5})
 },
 well(m,g,rnd){
  const y=g(0,0);ring(m,0,y-.35,0,.6,1.2,.24,rnd,6);for(let i=0;i<11;i++){const a=i/11*tau;m.at(.6*sin(a),y+.85,.6*cos(a),a).box('rock',pick(rock,rnd),0,0,0,.36,.09,.34,.86)}
  m.round('plain',0x0c0f10,0,y+.2,0,.5,.02,.5,16)
  for(const f of sides){post(m,g,f*.78,0,y+2.05,.075,{square:true});brace(m,[f*.78,y+1.55,0],[f*.4,y+2.02,0],.06)}
  gable(m,0,0,2.1,1.3,y+2.02,.56,rnd)
  trunk(m,[-.74,y+1.45,0],[.74,y+1.45,0],.085,rnd,{peeled:true});m.cord(Array.from({length:40},(_,i)=>{const a=i/39*tau*7;return [-.2+i*.0095,y+1.45+.098*cos(a),.098*sin(a)]}),.013)
  m.tube('plain',iron,[[.8,y+1.45,0],[.95,y+1.45,0],[.97,y+1.24,0],[1.13,y+1.22,0]],.016,6)
  m.cord([[.02,y+1.45,.098],[.02,y+1.1,.1]],.012);m.put('bucket',.02,y+.66,.1,.4,.85);m.put('bucket',.62,g(.62,.92),.98,1.2,.85);m.put('trough',-1.0,g(-1,.75),.85,.25,.8)
  for(let i=0;i<9;i++){const a=i/9*tau+.2,x=1.05*sin(a),z=1.05*cos(a);m.at(x,g(x,z)-.06,z,a+rnd()*.3).box('rock',pick(rock,rnd),0,0,0,.5+rnd()*.12,.08,.38+rnd()*.1,.85)}
 },
 torch(m,g,rnd,b){
  const flame=(y,z)=>{
   for(let j=0;j<5;j++){
    const a=j*tau/5,x=cos(a),v=sin(a)
    m.beam('oak',m.style.rim,[x*.046,y-.15,z+v*.046],[x*.077,y+.064,z+v*.077],.044)
   }
   m.round('oak',m.style.wood,0,y-.1,z,.05,.055,.15,8);m.put('embers',0,y+.02,z,0,[.12,.16,.12]);m.fire(0,y+.02,z,.17,.34,{n:4,smoke:false,sparks:false});m.effect('halo',0,y+.16,z,4.2)}
  if(Number.isFinite(b.hook)){
   m.box('plain',iron,0,.05,.015,.1,.34,.03);m.tube('plain',iron,[[0,.12,.02],[0,.1,.12],[0,.17,.2]],.013,6);m.tube('plain',iron,[[0,.32,.02],[0,.33,.13],[0,.38,.235]],.013,6)
   trunk(m,[0,-.02,.13],[0,.46,.25],.026,rnd,{peeled:true});flame(.56,.27);return
  }
  const y=g(0,0);trunk(m,[0,y-.4,0],[0,y+1.36,0],.034,rnd,{peeled:true});stones(m,[[.1,y-.03,.03,.11],[-.08,y-.03,.08,.1],[0,y-.03,-.11,.11]],rnd);flame(y+1.44,0)
 },
 lamp(m,g,rnd){
  const y=g(0,0)
  post(m,g,0,0,y+2.97,.123,{square:true})
  m.beam('oak',m.style.wood,[0,y+2.18,0],[0,y+2.84,.41],.1)
  m.box('oak',m.style.rim,0,y+2.78,.21,.16,.13,.77)
  for(const h of [.22,2.67])m.box('oak',dark,0,y+h,0,.284,.1,.284)
  stones(m,[[.17,y-.05,.05,.17],[-.12,y-.05,.13,.16],[-.02,y-.05,-.17,.18]],rnd)
  m.lamp(0,y+2.78,.47,1.05,{glow:6.5})
 },
 table(m,g,rnd){
  const y=max(g(-1.2,0),g(1.2,0),g(0,0))
  for(const x of [-.95,.95])trestle(m.at(0,y,0),x,.79,.74,m.style)
  pole(m,[-.95,y+.36,0],[.95,y+.36,0],.045,m.style.wood)
  for(let i=0;i<4;i++)m.at(0,0,-.3+i*.2).box('oak',pick([ash,raw,old],rnd),(rnd()-.5)*.05,y+.74,0,2.6+(rnd()-.5)*.06,.055,.195,.88)
  for(const f of sides){const z=f*.85;for(const x of [-.85,.85])for(const s of sides)m.beam('oak',old,[x,g(x,z+s*.12)-.08,z+s*.13],[x,y+.42,z+s*.05],.06,.06);m.box('oak',ash,0,y+.42,z,2.4,.05,.34,.86);m.seat(0,y+.48,z,f>0?PI:0,2.4,'table')}
  for(let i=0;i<6;i++)m.put(pick(['mug','tankard','mug'],rnd),-.95+i*.38,y+.795,(i%2?1:-1)*.22,rnd()*tau,1);for(const [x,z] of [[-.75,.2],[0,-.18],[.7,.2]]){m.put('plates',x,y+.795,z,0,.85)};m.put('loaf',-.3,y+.795,.05,1,1);m.put('pitcher',.36,y+.795,0,2,1.1);m.put('candle',0,y+.795,.08,0,1.3);m.effect('wick',0,y+.97,.08,.035,.08);m.effect('halo',0,y+1.05,.08,2.6)
 },
 market(m,g,rnd,b){
  const y=max(g(-1.6,-.9),g(1.6,-.9),g(-1.6,.8),g(1.6,.8)),dye=flags[(b.id*3)%flags.length]
  for(const x of [-1.62,1.62]){post(m,g,x,-1,y+2.62,.075);post(m,g,x,.78,y+2.3,.065);m.beam('oak',old,[x,y+2.58,-1.05],[x,y+2.26,.86],.08,.08)}
  pole(m,[-1.8,y+2.6,-1],[1.8,y+2.6,-1],.05,old);pole(m,[-1.8,y+2.28,.8],[1.8,y+2.28,.8],.045,old)
  marketFrame(m.at(0,y,-.32),m.style)
  for(let j=0;j<8;j++){
   const x=(j-4)*.45,fall=y+2.26+.022*cos(j*3)
   m.face('canvas',m.style.cloth,[x,fall,1.1],[x+.45,fall,1.1],[x+.45,y+2.68,-1.05],[x,y+2.68,-1.05],.74)
   m.face('canvas',dye,[x,fall,1.1],[x+.225,fall-.21,1.12],[x+.45,fall,1.1])
  }
  // The counter, boarded in front, and shelves of what there is.
  for(let i=0;i<20;i++)m.box('oak',pick([ash,old,shake[1]],rnd),-1.52+i*.16,y-.05,.72,.152,.86,.03,.8);for(let i=0;i<4;i++)m.box('oak',pick([raw,ash],rnd),0,y+.82,.03+i*.2,3.24,.05,.195,.9);for(const x of [-1.5,0,1.5])post(m,g,x,.1,y+.82,.045,{square:true})
  const goods=[['apples',-1.3,.4,.9],['basket',-.88,.38,1.35],['potato',-.86,.36,1],['potato',-.93,.42,1],['loaf',-.42,.5,1],['loaf',-.18,.35,1],['cheese',.1,.48,.9],['fishbasket',.6,.4,.85],['trout',.55,.42,1],['trout',.68,.38,1],['jar',1.05,.5,1],['jug',1.25,.32,1],['scale',1.42,.5,.8]]
  for(const [n,x,z,s] of goods)m.put(n,x,y+.87+(/trout|potato/.test(n)?.09:0),z,rnd()*tau,s)
  m.put('barrel',-1.2,g(-1.2,-.75),-.75,.1,.85);m.put('sack',1.15,g(1.15,-.75),-.75,.4,.85);m.put('sack',.75,g(.75,-.8),-.85,1.2,.75);m.put('crate',-.5,g(-.5,-.85),-.9,PI/2,.8);m.put('pumpkin',1.75,g(1.75,1.15),1.1,.4,1);m.put('cabbage',-1.7,g(-1.7,1.1),1.1,.4,1.2)
  strung(m,['garlic','herbs'],-1.3,.6,y+2.28,.8,.78);strung(m,['ham','onions'],.68,.62,y+2.28,.8,.78)
  m.lamp(0,y+2.3,.7,.9,{glow:4.5})
 }
}
// A hollow coffer. The boards of the lid, hasp and bands share a pivot
// on the rear rail so the front edge lifts clear of the lock.
function coffer(m,b,rnd){
 const {w,d}=works[b.kind],bound=b.kind==='largeChest',h=bound?.83:.69
 const colors=bound?[0x985932,0x995f43,0xa66a4b]:[0xd69557,0xe0a668,0xd99e61]
 const centered=part=>(mat,color,x,y,z,w,h,d)=>part.box(mat,color,x,y-h/2,z,w,h,d)
 const plank=()=>pick(colors,rnd),rim=bound?0x774528:0xad673a,strap=bound?iron:0x65402b
 const lid=new Mason(),t=bound?.154:.122
 const body=centered(m),cover=centered(lid)
 body('oak',dark,0,.086,0,w-.04,.115,d-.04)
 for(let j=0;j<4;j++){
  const rise=(h-.21)/4,y=.135+(j+.5)*rise
  for(const s of sides){
   body('oak',plank(),0,y,s*(d/2-.05),w-.052,rise-.006,.066)
   body('oak',plank(),s*(w/2-.052),y,0,.064,rise-.006,d-.14)
  }
 }
 for(const s of sides){
  for(const y of [.108,h-.045]){
   body('oak',rim,0,y,s*(d/2-.045),w,.085,.09)
   body('oak',rim,s*(w/2-.045),y,0,.09,.085,d-.18)
  }
  const x=s*(w/2-(bound?.29:.074)),side=s*(w/2+.021)
  for(const j of sides){
   body('oak',rim,s*(w/2-.06),.04,j*(d/2-.058),.123,.18,.119)
   body('plain',strap,x,h/2+.035,j*(d/2-.002),.098,h-.063,.05)
   cover('plain',strap,x,t/2,d/2+j*(d/2+.012),.098,t+.012,.032)
   for(const y of [.133,h-.109])body('brass',brass,x,y,j*(d/2+.026),.029,.029,.014)
   if(bound){
    body('plain',iron,s*(w/2-.046),h/2+.037,j*(d/2-.046),.115,h-.058,.115)
    cover('plain',iron,s*(w/2-.046),t/2,d/2+j*(d/2-.046),.127,t+.012,.127)
    for(const y of [.122,h-.107])body('brass',brass,s*(w/2-.046),y,j*(d/2+.016),.026,.026,.014)
   }
   body('plain',iron,side-.024*s,h*.56,.115*j,.081,.115,.06)
   body('brass',brass,side+.017*s,h*.56,.115*j,.017,.033,.033)
  }
  m.tube('plain',iron,[[side,h*.56,-.115],[side+.043*s,h*.44,-.105],[side+.043*s,h*.44,.105],[side,h*.56,.115]],.019)
  for(const j of sides)cover('brass',brass,x,t*.5,d/2+j*(d/2+.032),.023,.023,.014)
  cover('plain',strap,x,t+.01,d/2,.098,.032,d+.046)
  for(const j of sides)lid.round('brass',brass,x,t+.03,d/2+j*d*.37,.017,.01)
 }
 for(let i=0;i<5;i++)cover('oak',plank(),0,t/2+.004,d*(i+.5)/5,w+.018,t,d/5-.004)
 body('plain',iron,0,h-.13,d/2+.025,.185,.197,.052)
 body('brass',brass,0,h-.14,d/2+.055,.13,.139,.022)
 body('plain',iron,0,h-.153,d/2+.068,.019,.046,.009)
 body('plain',iron,0,h-.13,d/2+.068,.034,.029,.009)
 cover('brass',brass,0,t*.19,d+.037,.087,t+.072,.037)
 cover('plain',iron,0,t*.46,d+.058,.135,.036,.03)
 const top=lid.finish(palette())
 top.name='Chest lid';top.position.set(0,h,-d/2)
 return top
}

// The parts that go up plank by plank, the goods that arrive when it is
// finished, and its lights.
export function workModel(b,ground=()=>0){
 const fx={},goods=[],m=new Mason({},fx,0,0,0,0,goods,fittings(b.builders)),rnd=seeded((b.id||1)*7919+b.kind.length*131);for(let i=0;i<4;i++)rnd()
 make[b.kind]?.(m,ground,rnd,b)
 const lid=works[b.kind]?.capacity&&coffer(m,b,rnd)
 const list=m.goods.splice(0),root=m.finish(palette())
 if(lid)root.add(lid)
 root.name='Works · '+b.kind;root.traverse(o=>{if(o.isMesh)o.userData.localGeometry=true})
 delete fx.flag
 const lights=Object.entries(fx).flatMap(([k,l])=>l.map(a=>[k,...a]))
 return {root,goods:list,lights}
}
export const glow=list=>list.length?burning(list):null
export const isYard=kind=>!!works[kind]&&!works[kind].floor
export {palette as holdPalette,Mason}
