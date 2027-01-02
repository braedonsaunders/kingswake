// Three more of the places: the log ladder at the falls, the great beaver dam
// and the burnt river post. Measured, like the others, from the quest's own
// work piece; y is height above the lake.
import {hash} from './timbers.js'
import {log,boulder,campfire,bench,canoe,paddle,dock,cabin,peeled,grey} from './backwoods.js'
import {tau,sides,iron,brass} from './portsMason.js'
import {sack} from './shoreWork.js'
import {pick,along,tuft,foot,leaves,cloth,cinders,rocks,upward,bark} from './shoreScenes.js'

const {sin,cos,PI,abs,min,max,hypot,floor,atan2,sqrt}=Math
const char=[0x554b44,0x766c63,0x3f3732,0x90867b]
const oak=0x845438,pine=0xc59359,ashen=0x5e4233,red=0xa73820,flax=0xcfbb94
// A squared timber with its grain along it.
const balk=(b,a,c,w,col=oak,d=w)=>b.beam('oak',col,a,c,w,d)
const stake=(b,x,y0,z,y1,r,col=ashen)=>log(b,[x,y0,z],[x,y1,z],r,{m:'bark',tint:col,end:0xc9a779,sides:9})
const loop=(b,x,y,z,rx,ry,w,col,m='plain',n=20)=>b.tube(m,col,Array.from({length:n+1},(_,i)=>[x+rx*cos(i*tau/n),y+ry*sin(i*tau/n),z]),w,5)

// --- the ladder at the falls
const ladder={foot:[-15.6,-.25,-5.4],top:[.6,8.75,-5.4]}
export function lift(b,ground,lights,kit){
 const {foot:A,top:B}=ladder,L=hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/L,(B[1]-A[1])/L],z=A[2]
 const on=(s,up=0,side=0)=>[A[0]+u[0]*s-u[1]*up,A[1]+u[1]*s+u[0]*up,z+side]
 // Two stringers, the rails that keep a log on them, and the rungs.
 for(const f of sides){
  balk(b,on(-1,0,f*.62),on(L,0,f*.62),.34,ashen,.28)
  balk(b,on(-1,.52,f*.86),on(L,.52,f*.86),.16,oak)
  for(let s=0;s<L;s+=1.5)balk(b,on(s,0,f*.74),on(s,.54,f*.88),.13,ashen)
 }
 for(let s=0;s<L;s+=.52)log(b,on(s,.2,-.66),on(s,.2,.66),.085,{tint:pick(grey,s*3),sides:8})
 // The endless chain and its hooks.
 for(const up of [.34,-.34])b.tube('plain',iron,[on(-.6,up),on(L+.4,up)],.035,5)
 for(let s=.4;s<L;s+=.62)b.tube('plain',0x4a4440,[on(s,.3,-.07),on(s+.24,.38,0),on(s,.3,.07)],.022,5)
 // Trestles under it, each on its own footing.
 for(let s=2.2;s<L-.5;s+=2.6){
  const [x,y]=on(s,-.3)
  const feet=sides.map(f=>{const bx=x+.1,bz=z+f*1.35;return [bx,min(ground(bx,bz),y-.4),bz]})
  for(const [i,f] of sides.entries()){
   const [fx,fy,fz]=feet[i]
   log(b,[fx,fy-.5,fz],[x,y,z+f*.72],.17,{top:.13,m:'bark',tint:pick(bark,s+f),end:null})
   if(fy<.3)for(let n=0;n<5;n++)boulder(b,fx+.6*sin(n*1.3+s),fy+.25,fz+.6*cos(n*1.3),.8,.55,.75,{seed:n+floor(s),fine:1,moss:.3})
   else boulder(b,fx,fy+.08,fz,.7,.4,.65,{seed:floor(s)+f+3,fine:1,moss:.35})
  }
  balk(b,[x,y+.05,z-.95],[x,y+.05,z+.95],.26,ashen)
  const drop=y-max(feet[0][1],feet[1][1])
  if(drop>1.6){balk(b,along(feet[0],[x,y,z-.72],.2),along(feet[1],[x,y,z+.72],.8),.1);balk(b,along(feet[1],[x,y,z+.72],.2),along(feet[0],[x,y,z-.72],.8),.1)}
 }
 // The wheel in the stream that turns it all, and the frames that carry it.
 const W=[-13.6,2.15,.9],R=3.25
 const wheel=kit.moving(m=>{
  for(const f of sides){
   const x=f*.62
   for(let i=0;i<24;i++){
    const a=i*tau/24,c=(i+1)*tau/24
    m.beam('oak',ashen,[x,R*.82*sin(a),R*.82*cos(a)],[x,R*.82*sin(c),R*.82*cos(c)],.16,.2)
    m.beam('oak',oak,[x,R*sin(a),R*cos(a)],[x,R*sin(c),R*cos(c)],.1,.14)
   }
   for(let i=0;i<8;i++){const a=i*tau/8;m.beam('oak',oak,[x,0,0],[x,R*sin(a),R*cos(a)],.17,.17)}
  }
  // Paddles.
  for(let i=0;i<20;i++){const a=i*tau/20;m.beam('oak',i%3?pine:oak,[-.74,R*.93*sin(a),R*.93*cos(a)],[.74,R*.93*sin(a),R*.93*cos(a)],.07,.62)}
  m.tube('oak',ashen,[[-1.5,0,0],[1.9,0,0]],.24,12)
  m.tube('plain',iron,Array.from({length:17},(_,i)=>[.95,.3*sin(i*tau/16),.3*cos(i*tau/16)]),.06,5)
 },...W)
 for(const x of [W[0]-1.15,W[0]+1.15]){
  for(const f of sides){const bz=W[2]+f*2.1,bed=ground(x,bz);log(b,[x,bed-.5,bz],[x,W[1]+.12,W[2]+f*.18],.2,{top:.16,m:'bark',tint:pick(bark,x+f),end:null})
   for(let n=0;n<6;n++)boulder(b,x+.7*sin(n*1.1+f),max(bed,-.6)+.2,bz+.7*cos(n*1.1),.9,.6,.85,{seed:n+f+9,fine:1,moss:.25})}
  balk(b,[x,W[1]-.28,W[2]-.5],[x,W[1]-.28,W[2]+.5],.3,ashen)
 }
 // White water where the paddles come up.
 for(let i=0;i<70;i++){const x=W[0]+2*(hash(i,3)-.5),wz=W[2]-2.7+1.8*hash(i,4)**2;b.facets('plain',i%3?0xe4ecec:0xc7d8da,x,-.05+.12*hash(i,5),wz,.05+.12*hash(i,6),.05,.03,6)}
 // The drum on the shaft's end, and the ropes up to the head of the ladder.
 const drum=[W[0]+2.15,W[1],W[2]],head=[2.4,11.1,z]
 for(let i=0;i<14;i++){const a=i*tau/14;balk(b,[drum[0]-.28,drum[1]+.6*sin(a),drum[2]+.6*cos(a)],[drum[0]+.28,drum[1]+.6*sin(a),drum[2]+.6*cos(a)],.13,pine)}
 for(const off of [-.6,.6])b.cord([[drum[0],drum[1]+off*.4,drum[2]+off*.9],along(drum,head,.5).map((v,i)=>i===1?v-.5+off*.3:v),[head[0],head[1]+off*1.1,head[2]+off*.9]],.045,flax)
 // The head frame and the great pulley.
 for(const f of sides){
  const fz=z+f*1.5
  for(const x of [1.1,3.7])log(b,[x,ground(x,fz+f*.2)-.5,fz+f*.2],[2.4,11.5,z+f*.95],.2,{top:.13,m:'bark',tint:pick(bark,x+f+7),end:null})
  balk(b,[1.7,9.9,fz-f*.3],[3.1,9.9,fz-f*.3],.14)
 }
 balk(b,[2.4,11.45,z-1.25],[2.4,11.45,z+1.25],.3,ashen)
 const pulley=kit.moving(m=>{
  for(let i=0;i<18;i++){const a=i*tau/18,c=(i+1)*tau/18;m.beam('oak',oak,[1.15*cos(a),1.15*sin(a),0],[1.15*cos(c),1.15*sin(c),0],.16,.26)}
  for(let i=0;i<6;i++){const a=i*tau/6;m.beam('oak',pine,[0,0,0],[1.1*cos(a),1.1*sin(a),0],.13,.13)}
  m.tube('plain',iron,[[0,0,-1.15],[0,0,1.15]],.09,8)
 },head[0],head[1],head[2])
 // A level deck at the top where the hooks let go.
 for(let x=.6;x<6.2;x+=.34)b.box('oak',pick(grey,x*7),x,8.66,z,.32,.09,2.6)
 for(const f of sides){
  balk(b,[.5,8.55,z+f*1.15],[6.3,8.55,z+f*1.15],.22,ashen)
  for(const x of [1.2,3.6,6])stake(b,x,ground(x,z+f*1.15)-.4,z+f*1.15,8.55,.13)
 }
 // The bell on its post and the brake rope: the quest's two ropes, full size.
 stake(b,4.9,ground(4.9,z+1.7)-.4,z+1.7,11.3,.14)
 balk(b,[4.9,11.15,z+1.7],[4.9,11.15,z+.75],.14)
 b.tube('brass',brass,[[4.9,11,z+.9],[4.9,10.72,z+.9],[4.9,10.5,z+.9]],t=>.07+.22*t*t,12)
 b.cord([[4.9,10.55,z+.9],[3.4,9.4,z+1.5],[1.2,8.4,z+1.9],[1.4,ground(1.4,-2.6)+1,-2.6]],.02,flax)
 balk(b,[3.1,8.7,z+1.35],[3.9,10.2,z+1.5],.11,red)
 // The pile: logs rolled off the deck and stacked to season.
 const pile=(x,z0,rows,yaw,seed)=>{
  const y=ground(x,z0),m=b.at(x,y,z0,yaw)
  for(let r=0;r<rows.length;r++)for(let i=0;i<rows[r];i++){
   const ox=(i-(rows[r]-1)/2)*.62+.06*(hash(i,r+seed)-.5),h=.3+r*.52
   log(m,[ox,h,-2.3-.3*hash(i,r)],[ox,h,2.3+.3*hash(r,i+seed)],.3,{m:'bark',tint:pick(bark,i+r*3+seed),end:0xd6b488,sides:12})
  }
  for(const f of sides)stake(m,f*(rows[0]*.31+.15),-.3,0,1.2,.09)
 }
 pile(12.6,.6,[5,4,3,2],.15,1);pile(11.6,9.4,[4,3],1.45,6)
 // Logs on their way up.
 const riding=[0,1,2,3].map(i=>kit.moving(m=>{
  log(m,[-1.55,0,0],[1.55,0,0],.3,{m:'bark',tint:pick(bark,i+2),end:0xd6b488,sides:12})
  m.tube('plain',0x4a4440,[[1.6,-.38,0],[1.75,-.1,0],[1.6,.06,0]],.035,5)
 }))
 const tilt=atan2(u[1],u[0])
 const ride=t=>{
  for(const [i,o] of riding.entries()){
   const s=((t*.55+i*(L+1.4)/4)%(L+1.4))-.4,p=on(s,.56)
   // Over the crest it tips level onto the deck.
   const over=max(0,min(1,(s-(L-1.5))/2))
   o.position.set(p[0]+over*.4,p[1]-over*.15,p[2]);o.rotation.z=tilt*(1-over)
  }
  wheel.rotation.x=t*.42;pulley.rotation.z=-t*.9
 }
 ride(0)
 // The boom in the water round the foot, holding what waits to go up.
 const boom=[[-8.6,5.4],[-12.4,8.2],[-16.4,7.6],[-19.6,4],[-20.4,-1],[-19,-6.4]]
 for(let i=1;i<boom.length;i++){
  const a=boom[i-1],c=boom[i]
  log(b,[a[0],.07,a[1]],along([a[0],.07,a[1]],[c[0],.07,c[1]],.92),.24,{m:'bark',tint:pick(bark,i),end:0xc9a779,sides:10})
  b.tube('plain',iron,[[c[0]-(c[0]-a[0])*.08,.17,c[1]-(c[1]-a[1])*.08],[c[0],.07,c[1]]],.04,5)
 }
 for(const [x,wz,a,len,k] of [[-16.6,3.6,.4,3.6,1],[-17.8,.2,1.3,3,2],[-16,-2.6,2,3.4,3],[-15.4,5.4,2.8,2.8,4],[-18,-3.8,.2,3.1,5],[-11.2,5.6,.9,3.3,6],[-16.2,-7.6,1.1,2.9,7]])if(ground(x,wz)<-.1)
  log(b,[x-sin(a)*len/2,.04,wz-cos(a)*len/2],[x+sin(a)*len/2,.06,wz+cos(a)*len/2],.27,{m:'bark',tint:pick(bark,k),end:0xd6b488,sides:11})
 // The driver's shanty, with its fire going.
 const hx=7.6,hz=6.8,hy=ground(hx,hz)
 cabin(b.at(hx,hy,hz,PI+.5),{w:3.6,d:3,h:2.2,r:.13,holes:[{side:'f',at:-.5,w:.9,y0:0,y1:1.8},{side:'f',at:.95,w:.6,y0:.9,y1:1.5}],seed:3,chimney:{x:1.2,z:-1.5}})
 campfire(b,4.4,ground(4.4,5.6),5.6,.75,{lit:true,smoke:.6})
 lights.push({x:4.4,y:ground(4.4,5.6)+.6,z:5.6,colour:0xff9a4a,power:8})
 bench(b,4.9,ground(4.9,7),7,.2,1.6)
 // Pike poles, peavies and what else a river driver leaves about.
 for(const [x,wz,a] of [[5.6,-3.4,.5],[5.9,-3.5,-.2],[6.2,-3.4,.1]]){
  const y=ground(x,wz),tip=[x+.5*sin(a),y+2.9,wz-.75]
  b.tube('oak',pine,[[x,y,wz],tip],.035,6);b.tube('plain',iron,[tip,[tip[0]+.05,tip[1]+.28,tip[2]-.07]],t=>.045*(1-t)+.004,6)
 }
 for(const [name,x,wz,a,s] of [['barrel',5.6,3.6,0,1],['crate',6.4,3.2,.4,.9],['saw',3.2,-2.4,.6,1.4],['coil',2.4,-3,0,1.6],['bucket',3.4,5,0,1]])b.put(name,x,ground(x,wz),wz,a,s)
 // Bark and chips where the logs have come down, all strewn toward the falls.
 for(let i=0;i<110;i++){const x=2+8*hash(i,61),wz=-10+9*hash(i,62);b.box('bark',pick(bark,i),x,ground(x,wz)-.01,wz,.08+.18*hash(i,3),.03,.05+.08*hash(i,4))}
 for(const [x,wz,r,k,n] of [[8.6,-6.2,2.2,1,16],[8.9,-.6,1.8,2,12],[hx,hz,2.6,3,16],[1,-2.4,1.2,4,8],[5,-8,1.5,5,10]])foot(b,ground,x,wz,r,k,n)
 rocks(b,ground,[[-7.5,6.4,1.4],[-6.2,2.2,1],[-5,-9.6,1.5],[-9.4,-9.2,1.8],[-7,-1.6,.9]])
 return {update:({t})=>ride(t)}
}

// A drowned tree: the bark gone, the top broken off, a few arms left.
function snag(b,x,y,z,top,seed){
 const lx=(hash(seed,64)-.5)*.7,lz=(hash(seed,65)-.5)*.7,H=top-y,at=t=>[x+lx*t,y+H*t-(t?0:.4),z+lz*t],r=.17+.1*hash(seed,66)
 b.tube('bark',seed%2?0xd8d2c4:0xb9b1a2,[at(0),at(.4),at(.75),at(1)],t=>r*(1-.68*t),9)
 for(let i=0;i<6;i++){
  const t=.42+.5*hash(seed,i+70),a=tau*hash(seed,i+80),p=at(t),len=(1.9-1.3*t)*(.6+hash(seed,i+90))
  b.tube('bark',0xbdb5a6,[p,[p[0]+sin(a)*len*.6,p[1]+len*.25,p[2]+cos(a)*len*.6],[p[0]+sin(a)*len,p[1]+len*.75,p[2]+cos(a)*len]],u=>r*.4*(1-t*.5)*(1-u)+.008,5)
 }
 for(let i=0;i<4;i++){const a=tau*i/4+seed,p=at(1);b.tube('bark',0xe2d6bc,[p,[p[0]+.07*sin(a),p[1]+.12+.3*hash(seed,i),p[2]+.07*cos(a)]],u=>.035*(1-u)+.004,4)}
}

// --- the beaver dam
// The lake stands here of itself, at its own level. The dam sweeps out across
// the shallows in a long bow and shuts a pond in against the shore.
const dam={a:[11,-26],b:[38,7],bow:5.5,crest:7.95,level:6.7,gap:[.45,.56]}
export function sluice(b,ground,lights,kit){
 const {a:P,b:Q,crest,level,gap}=dam,L=hypot(Q[0]-P[0],Q[1]-P[1]),d=[(Q[0]-P[0])/L,(Q[1]-P[1])/L]
 // Out into the lake, square to it.
 const n=[d[1],-d[0]]
 // A point t along it (0..1), off metres outward.
 const at=(t,off=0)=>{const bow=dam.bow*(1-4*(t-.5)**2);return [P[0]+d[0]*L*t+n[0]*(off+bow),P[1]+d[1]*L*t+n[1]*(off+bow)]}
 const top=t=>crest-.35*(2*t-1)**4+.13*sin(t*31)+.07*sin(t*83)
 const open=t=>t>gap[0]&&t<gap[1]
 // Where something lies or stands: on the bed, or on the water.
 const afloat=(x,z)=>max(level-.05,ground(x,z))
 // The core: mud and turf packed between the sticks.
 const N=60
 for(let i=0;i<N;i++){
  const t0=i/N,t1=(i+1)/N,low=open(t0)||open(t1)
  if(low)continue
  const sect=t=>[[-1.25,null],[-.4,top(t)-.16],[.3,top(t)-.06],[1.7,null]].map(([off,h])=>{const p=at(t,off);return [p[0],h??min(ground(...p),level)-.2,p[1]]})
  const u=sect(t0),v=sect(t1)
  for(let k=0;k<3;k++)upward(b,'rock',[0x4a3a2b,0x5a4531,0x3f3226][(i+k)%3],u[k],u[k+1],v[k+1],v[k],.8+.2*hash(i,k))
  if(i%2===0){const p=at(t0,-.1);tuft(b,p[0],top(t0)-.18,p[1],.35+.3*hash(i,3),i)}
 }
// Sticks laid every which way, and the butts of them poking out.
 for(let i=0;i<2800;i++){
  const t=hash(i,1);if(open(t))continue
  const face=hash(i,2),off=-1.15+2.7*face,p=at(t,off),bed=afloat(...p),H=max(.1,top(t)-bed)
  const y=bed+H*max(0,face<.5?min(1,.2+face*1.8):1-(face-.5)*1.9)+.02+.12*hash(i,3)
  const a=atan2(d[0],d[1])+(hash(i,4)-.5)*(i%4?1.1:2.9),len=.6+1.7*hash(i,5)**1.5,tilt=(hash(i,6)-.5)*.5
  const end=[p[0]+sin(a)*len/2,y+tilt*len/2,p[1]+cos(a)*len/2],from=[p[0]-sin(a)*len/2,y-tilt*len/2,p[1]-cos(a)*len/2]
  const r=.04+.07*hash(i,7)
  log(b,from,end,r,{top:r*.75,m:'bark',tint:[0xb3a690,0x8f8069,0xcfc4ae,0x75634f,0xe0d7c2][floor(hash(i,8)*5)],end:i%3?null:0xcaa676,sides:6})
 }
 // Where the man cut it: stakes standing at both lips and fresh white ends.
 for(const [t,f] of [[gap[0],-1],[gap[1],1]])for(let i=0;i<22;i++){
  const p=at(t+f*.006*hash(i,9),-.9+2.2*hash(i,f+4)),y=afloat(...p)+(top(t)-afloat(...p))*(.15+.75*hash(i,f+5))
  log(b,[p[0]+d[0]*f*.6,y,p[1]+d[1]*f*.6],[p[0]-d[0]*f*.22,y-.03,p[1]-d[1]*f*.22],.065,{m:'bark',tint:0x6f6253,end:0xf0d2a2,sides:7})
 }
 for(const t of [gap[0]-.012,gap[1]+.012]){const p=at(t,.1);log(b,[p[0],min(ground(...p),level)-.4,p[1]],[p[0],crest+.75,p[1]],.14,{m:'bark',tint:0x6f6253,end:0xf0d2a2,sides:8})}
 // The water stirred where it was let out.
 for(let i=0;i<60;i++){const p=at(gap[0]+(gap[1]-gap[0])*(.2+.6*hash(i,51)),-1+4.6*hash(i,52)**1.5);if(ground(...p)<level-.1)b.facets('plain',i%3?0xdfe9ea:0xb9ced0,p[0],level-.03,p[1],.05+.09*hash(i,53),.035,.03,6)}
 // The canoe he rode out on it, half through the cut, and his paddle.
 const c=at((gap[0]+gap[1])/2,.9),heading=atan2(n[0],n[1])+.14
 const boat=kit.part(m=>canoe(m,{L:5.6,B:1.2,D:.52,end:0x8f3a2b}),c[0],level-.1,c[1],heading)
 boat.rotation.order='YXZ';boat.rotation.z=.07
 const pd=at(gap[1]+.03,.9),py=top(gap[1])
 b.tube('oak',0xb98a52,[[pd[0],py-.6,pd[1]],[pd[0]+.3,py+.95,pd[1]+.1]],.03,6)
 b.tube('oak',0x8f3a2b,[[pd[0]+.3,py+.95,pd[1]+.1],[pd[0]+.43,py+1.6,pd[1]+.14]],t=>.035+.08*sin(PI*min(1,t*1.1)),5)
 // The lodge: a dome of sticks standing out of the pond.
 const l=at(.4,-6.2),base=ground(...l)-.2,H=max(3.6,level+2.8-base),R=3.9
 for(let i=0;i<5;i++)boulder(b,l[0]+(i?1.3*sin(i*1.6):0),base+(i?.4:1),l[1]+(i?1.3*cos(i*1.6):0),i?2.5:3.6,i?1.3:2.3,i?2.4:3.4,{seed:i+2,fine:2,moss:0,tint:0x5a4633,m:'rock'})
 for(let i=0;i<1150;i++){
  const a=i*2.39996,v=hash(i,11)**.8,r=R*sqrt(max(.04,1-v*v))*(.9+.18*hash(i,12)),y=base+H*v+.1
  const p=[l[0]+r*sin(a),y,l[1]+r*cos(a)],len=.5+1*hash(i,13),sw=(hash(i,14)-.5)*1.6
  const q=[l[0]+r*.72*sin(a+sw*.6),y+len*(.25+.7*hash(i,15)),l[1]+r*.72*cos(a+sw*.6)]
  const o=[p[0]+sin(a)*.25*len,p[1]-len*.25,p[2]+cos(a)*.25*len]
  log(b,o,q,.03+.045*hash(i,16),{top:.024,m:'bark',tint:[0xb3a690,0x8f8069,0xcfc4ae,0x75634f][i%4],end:i%4?null:0xcaa676,sides:5})
 }
 // Gnawed stumps, each whittled to a point, and the aspens that stood on them
 // lying with their heads toward the water.
 const gnawed=(x,z,r,k)=>{
  const y=ground(x,z)
  b.round('bark',0xb9b3a2,x,y-.3,z,r*1.12,.62,r,11)
  b.round('oak',0xe2bd84,x,y+.32,z,r*.98,.2,r*.45,11)
  b.round('oak',0xcfa56c,x,y+.52,z,r*.45,.17,r*.08,9)
  for(let i=0;i<26;i++){const a=tau*hash(k,i),q=r*(1.2+1.6*hash(i,k));b.box('oak',0xe2bd84,x+q*sin(a),ground(x+q*sin(a),z+q*cos(a))-.005,z+q*cos(a),.09,.015,.045)}
 }
 const pond=at(.4,-4)
 for(const [i,[x,z,r]] of [[9,-4.6,.22],[10.4,-11,.19],[8.2,-16,.24],[15.6,-2.2,.18],[27,8,.21],[22,3.4,.17],[8,-22,.2]].entries()){
  gnawed(x,z,r,i+3)
  if(i>4)continue
  const a=atan2(pond[0]-x,pond[1]-z)+(hash(i,21)-.5)*.6,len=3.6+1.8*hash(i,22),from=[x+sin(a)*.7,ground(x,z)+.28,z+cos(a)*.7]
  const ex=x+sin(a)*(len+.7),ez=z+cos(a)*(len+.7),to=[ex,afloat(ex,ez)+.16,ez]
  log(b,from,to,r*.92,{top:r*.45,m:'bark',tint:0xcfcab8,end:0xe2bd84,sides:9})
  for(let j=0;j<22;j++){
   const p=along(from,to,.62+.38*hash(i,j+31)),out=[p[0]+(hash(j,i)-.5)*2.2,p[1]+.15+.9*hash(i,j),p[2]+(hash(j,i+3)-.5)*2.2]
   b.tube('bark',0x9a9484,[p,out],t=>.028-.018*t,5)
   leaves(b,p,out,.75,[to[0],to[1]-.5,to[2]],.85+.3*hash(j,i+5),j%5?9:1,0xe4f2c8)
  }
 }
 // The wood the pond drowned: grey trunks standing bare in the water.
 for(let i=0,k=0;i<40&&k<13;i++){
  const p=at(.06+.9*hash(i,61),-2.6-9*hash(i,62));if(ground(...p)>level-.15||hypot(p[0]-l[0],p[1]-l[1])<R+1.4)continue
  k++;snag(b,p[0],ground(...p),p[1],level+4.5+6*hash(i,63),i)
 }
 // The children's corner by the trough: a bench and the spare little boats.
 bench(b,-2.2,ground(-2.2,-.8),-.8,1.2,1.5,{r:.14})
 const sy=ground(1.9,-1.2)
 b.round('bark',0x8a7258,1.9,sy-.3,-1.2,.42,.85,.38,12);b.round('oak',0xd9b98b,1.9,sy+.54,-1.2,.37,.02,.37,12)
 for(let i=0;i<3;i++){const x=1.72+.18*i,z=-1.2+.05*(i%2);b.tube('oak',i%2?red:pine,[[x,sy+.62,z-.16],[x,sy+.59,z],[x,sy+.62,z+.16]],t=>.008+.028*sin(PI*t),6)}
 // Sedge round the pond's edge.
 for(let i=0;i<900;i++){
  const x=8+32*hash(i,41),z=-26+34*hash(i,42),g=ground(x,z)
  if(g<level-.3||g>level+.45)continue
  tuft(b,x,max(g,level)-.08,z,.45+.5*hash(i,43),i)
 }
 for(const [t,off,k] of [[.01,-.4,1],[.99,-.4,2]]){const p=at(t,off);foot(b,ground,p[0],p[1],1.2,k*7,14)}
 rocks(b,ground,[at(.01,1.8),at(.99,2.2),[14,-1],[24,7],[7,-26]].map((p,i)=>[p[0],p[1],.8+.6*hash(i,5)]))
}

// --- the burnt post
// A fieldstone chimney with its hearth, sooted, standing after the house.
function chimney(b,ground,x,z,H,yaw){
 const y=ground(x,z),m=b.at(x,y,z,yaw)
 // Mortar inside, stones laid in courses on every face.
 const course=(h,w,d,face)=>{
  for(const [nx,nz,len,off] of [[0,1,w,d/2],[0,-1,w,d/2],[1,0,d,w/2],[-1,0,d,w/2]]){
   let s=-len/2+.05*hash(h*9,off)
   while(s<len/2-.05){
    const wide=min(len/2-s,.26+.3*hash(s*13,h*7+nx)),c=s+wide/2,px=nz?c:nx*off,pz=nz?nz*off:c
    // The mouth of the fire is left open on the side that faced the room.
    const mouth=face&&nz===1&&Math.abs(c)<.62&&h<1.32
    if(!mouth){
     const soot=nz===1&&Math.abs(c)<.8&&h>1.4&&h<3.4&&hash(c*5,h)<.85-(h-1.4)*.3
     boulder(m,px,h+.11,pz,nz?wide*1.08:.24,.25+.04*hash(c,h),nz?.24:wide*1.08,{seed:floor(h*11+c*7+off),fine:1,moss:h<.8?.5:0,planes:9,tint:soot?0x3a3430:pick([0xa89c8a,0x8f8474,0xbcae98,0x7f7668],h*5+c*3)})
    }
    s+=wide
   }
  }
 }
 m.box('lime',0x9a9082,0,0,-.28,1.66,1.35,.46);for(const f of sides)m.box('lime',0x9a9082,f*.72,0,.16,.22,1.35,.42)
 m.box('lime',0x9a9082,0,1.35,0,1.66,1.1,.94);m.box('lime',0x9a9082,0,2.45,0,1.02,H-2.45,.74)
 for(let h=0;h<2.4;h+=.23)course(h,1.86,1.1,true)
 for(let h=2.4;h<H;h+=.23)course(h,h<2.9?1.5-(h-2.4)*.5:1.14-.03*(h-2.4),.86,false)
 // Blackened back of the hearth, cold ash, and the lintel come down across it.
 m.box('plain',0x17120f,0,.02,-.02,1.18,1.28,.06);m.box('plain',0x3f3a35,0,.01,.3,1.1,.07,.55)
 for(let i=0;i<24;i++)m.facets('plain',i%3?0x8d877d:0x2b2724,(hash(i,1)-.5),.06,.15+.35*hash(i,2),.04+.08*hash(i,3),.05,.02,6)
 m.beam('rock',0xa89c8a,[-.66,.16,.74],[.74,.72,.6],.3,.34)
 boulder(m,.1,H+.12,0,1.3,.3,1,{seed:5,fine:1,moss:.2})
 for(let i=0;i<14;i++){const px=(hash(i,7)-.5)*3,pz=1+1.5*hash(i,8);boulder(b,x+cos(yaw)*px+sin(yaw)*pz,ground(x+cos(yaw)*px+sin(yaw)*pz,z-sin(yaw)*px+cos(yaw)*pz)+.08,z-sin(yaw)*px+cos(yaw)*pz,.28+.3*hash(i,9),.22,.3,{seed:i+20,fine:1,moss:.2,planes:9})}
}
// A beaver pelt laced into a willow hoop to dry.
function pelt(b,x,y,z,r,yaw,seed){
 const m=b.at(x,y,z,yaw)
 loop(m,0,0,0,r,r*.92,.035,0x8a6a48,'plain',24)
 const rim=i=>{const a=i*tau/16,k=.76+.06*hash(seed,i%16);return [r*k*cos(a),r*.92*k*sin(a),0]}
 for(let i=0;i<16;i++){
  const p=rim(i),q=rim(i+1)
  m.face('canvas',0x5a3622,[0,0,.035],p,q,null,.95);m.face('canvas',0x9a7248,[0,0,-.02],q,p,null,.9)
  const a=i*tau/16;m.tube('plain',flax,[p,[r*cos(a),r*.92*sin(a),0]],.007,3)
 }
}
export function bale(b,ground,lights){
 const burnt=(a,c,r,k)=>log(b,a,c,r,{m:'bark',tint:pick(char,k),end:0x171312,sides:9})
 // The store: what is left of its log walls, highest by the chimney.
 const X0=-14,X1=-5.4,Z0=-9.4,Z1=-3,y=(x,z)=>ground(x,z)
 const wall=(a,c,heights,seed)=>{
  for(let j=0;j<heights.length;j++){
   const [s0,s1]=heights[j]
   const p=along([a[0],0,a[1]],[c[0],0,c[1]],s0),q=along([a[0],0,a[1]],[c[0],0,c[1]],s1)
   const h=.16+j*.29
   if(s1-s0>.04)burnt([p[0],y(p[0],p[2])+h,p[2]],[q[0],y(q[0],q[2])+h+.04*(hash(j,seed)-.5),q[2]],.16,j+seed)
  }
 }
 wall([X0,Z0],[X1,Z0],[[-.03,1.03],[-.03,1.03],[-.03,.86],[-.03,.7],[-.03,.58],[-.03,.5],[-.03,.34],[-.03,.2]],1)
 wall([X0,Z1],[X1,Z1],[[-.03,.3],[-.03,.3],[-.03,.24],[-.03,.2],[-.03,.1]],5);wall([X0,Z1],[X1,Z1],[[.5,1.03],[.52,1.03],[.6,.9],[.74,.82]],6)
 wall([X0,Z0],[X0,Z1],[[-.03,.24],[-.03,.24],[-.03,.2],[-.03,.16],[-.03,.16],[-.03,.12],[-.03,.1],[-.03,.08]],9);wall([X0,Z0],[X0,Z1],[[.76,1.03],[.76,1.03],[.8,1.03],[.8,1.03],[.84,1.03]],10)
 wall([X1,Z0],[X1,Z1],[[-.03,.34],[-.03,.3],[-.03,.2]],13);wall([X1,Z0],[X1,Z1],[[.72,1.03],[.76,1.03],[.8,1.03]],14)
 for(const [x,z,h] of [[X0,Z0,2.9],[X1,Z0,1.4],[X0,Z1,2.6],[X1,Z1,.9]]){
  burnt([x,y(x,z)-.3,z],[x,y(x,z)+h,z],.2,floor(x+z))
  for(let i=0;i<5;i++){const a=tau*i/5;b.tube('bark',i%2?char[2]:0x5b534b,[[x+.09*sin(a),y(x,z)+h-.06,z+.09*cos(a)],[x+.12*sin(a),y(x,z)+h+.1+.24*hash(i,x),z+.12*cos(a)]],t=>.07*(1-t)+.005,5)}
 }
 chimney(b,ground,X0-.5,(Z0+Z1)/2,7.8,PI/2)
 // The black frame of the roof: gable rafters still standing against the sky,
 // one pair whole, one broken short, and the tie beams that hold them.
 for(const [x,rise,left,right,k] of [[X1+.15,6.3,1,1,1],[-8.3,6,1,.55,2],[-11.2,5.6,.42,1,3]]){
  const eave=2.5,zm=(Z0+Z1)/2,gy=y(x,zm)
  for(const [z,much] of [[Z0,left],[Z1,right]]){
   burnt([x,y(x,z)-.3,z],[x,gy+eave+.1,z],.17,k)
   const foot=[x,gy+eave,z],apex=[x,gy+rise,zm]
   burnt(foot,along(foot,apex,much),.14,k+1)
   if(much<1){const e=along(foot,apex,much);b.tube('bark',char[2],[e,along(foot,apex,much+.1)],t=>.1*(1-t)+.006,5)}
  }
  burnt([x,gy+eave,Z0-.2],[x,gy+eave+.05,Z1+.2],.13,k+2)
 }
 burnt([X1+.15,y(X1,-6)+6.28,-6.2],[-8.3,y(-8.3,-6)+5.98,-6.2],.13,4)
 // The gable boards that did not burn through, jagged along the top.
 for(let i=0;i<17;i++){
  const z=Z0+.25+i*.345,full=2.5+3.6*(1-abs(z-(Z0+Z1)/2)/3.2),h=full*(hash(i,95)<.3?.45:.82+.18*hash(i,96)),gy=y(X1,z)
  balk(b,[X1+.28,gy,z],[X1+.28,gy+h,z],.3,pick(char,i),.08)
  b.tube('bark',char[2],[[X1+.28,gy+h,z],[X1+.28,gy+h+.18+.2*hash(i,97),z+.1*(hash(i,98)-.5)]],t=>.12*(1-t)+.004,4)
 }
 // Rafters and the ridge, all fallen the same way, out toward the landing.
 for(const [x,z,ax,h,k] of [[-12.6,-4.2,2.4,2.3,1],[-11,-4.4,2.9,1.7,2],[-9.4,-4,3.4,1.2,3],[-8,-4.6,2.6,.7,4],[-10.2,-8.6,1.4,.5,5]]){
  burnt([x,y(x,z)+h,z],[x+ax*.5,y(x+ax*.5,z-5)+.18,z-5.2],.13,k)
 }
 burnt([-12.8,y(-12.8,-6)+1.9,-6],[-3.6,y(-3.6,-8.8)+.22,-8.8],.18,2)
 for(let i=0;i<60;i++){const x=X0+.5+7.6*hash(i,71),z=Z0+.4+5.4*hash(i,72),a=1.9+.7*(hash(i,73)-.5),len=.3+1.4*hash(i,74);b.beam('oak',pick(char,i),[x,y(x,z)+.06+.1*hash(i,75),z],[x+len*sin(a),y(x+len*sin(a),z+len*cos(a))+.08,z+len*cos(a)],.09+.08*hash(i,76),.07)}
 cinders(b,ground,-9.6,-6.2,3.6,31,170);cinders(b,ground,-4.2,-9,2.4,33,60)
 // The iron stove lid, a pot and a bed frame that came through it.
 for(const [name,x,z,a,s] of [['cauldron',-12,-4.6,0,1.2],['anvil',-6.8,-8,.6,1],['bucket',-7.4,-3.8,1,1]])b.put(name,x,y(x,z),z,a,s,0x4b4038)
 // The fur press: two posts, a head, and a pine for a lever.
 const px=5.4,pz=-5.2,py=ground(px,pz),m=b.at(px,py,pz,-.18)
 for(const f of sides){
  log(m,[f*.92,-.5,0],[f*.92,3.5,0],.22,{m:'bark',tint:pick(bark,f+3),end:0xc9a779,sides:11})
  balk(m,[f*.92,.04,-.9],[f*.92,.04,.9],.26,ashen);balk(m,[f*.92,.1,-.8],[f*.92,1.1,0],.14);balk(m,[f*.92,.1,.8],[f*.92,1.1,0],.14)
 }
 for(const h of [.34,3.2])balk(m,[-1.3,h,0],[1.3,h,0],.34,ashen)
 for(let i=-2;i<=2;i++)balk(m,[i*.36,.56,-.6],[i*.36,.56,.6],.3,pick(grey,i+3),.1)
 for(let i=0;i<4;i++){const h=.62+i*.27;m.box('canvas',i%2?0x6b4a32:0x8a6444,.03*(i%2),h,0,1.2-.04*i,.26,.86);for(const f of sides)m.box('canvas',0xbfa77f,f*.3,h-.005,0,.09,.275,.89)}
 balk(m,[0,1.7,0],[0,2.9,0],.22,oak);m.box('oak',oak,0,1.68,0,1.3,.16,.94)
 log(m,[-1.25,3.02,0],[4.5,2.05,.25],.17,{top:.09,m:'bark',tint:pick(bark,2),end:0xd6b488,sides:11})
 m.cord([[3.9,2.15,.22],[3.85,1.2,.24],[3.8,.62,.22]],.035,flax);boulder(m,3.8,.34,.22,.85,.6,.7,{seed:8,fine:2,moss:.2})
 // The flagstaff, still up, its colours in rags.
 const fx=1.6,fz=-14.6,fy=ground(fx,fz)
 log(b,[fx,fy-.5,fz],[fx+.08,fy+12.6,fz],.19,{top:.07,tint:pick(peeled,1),end:0xc9a779,sides:12})
 b.round('brass',brass,fx+.08,fy+12.55,fz,.09,.18,.03,8)
 for(const a of [.6,2.7,4.8])b.cord([[fx+.06,fy+8.4,fz],[fx+2.6*sin(a),ground(fx+2.6*sin(a),fz+2.6*cos(a))+.1,fz+2.6*cos(a)]],.016,flax)
 const flag=cloth(b,[fx+.1,fy+12.35,fz],[fx+4.6,fy+11.7,fz+1.4],2.9,0xa8402c,{belly:.45,rag:.4,seed:6,cols:12,rows:8})
 for(const off of [.03,-.03])for(let i=0;i<7;i++){
  const q=[flag(i/12,.38),flag((i+1)/12,.38),flag((i+1)/12,.6),flag(i/12,.6)].map(p=>[p[0],p[1],p[2]+off])
  upward(b,'canvas',0xd9c9a2,...q,.95);b.face('canvas',0xd9c9a2,q[0],q[1],q[2],q[3],.85)
 }
 // Pelts drying on hoops along a pole.
 const rz=-10.8
 for(const x of [4,9.6]){stake(b,x,ground(x,rz)-.4,rz,ground(x,rz)+2,.11);foot(b,ground,x,rz,.3,floor(x),6)}
 log(b,[3.7,ground(4,rz)+1.92,rz],[9.9,ground(9.6,rz)+1.92,rz],.07,{tint:pick(grey,1)})
 for(const [i,x] of [4.9,6.2,7.5,8.8].entries()){
  const r=.52+.08*hash(i,5),gy=ground(x,rz)
  pelt(b,x,gy+1.22+.04*(i%2),rz+.04,r,.1*(hash(i,6)-.5),i)
  b.cord([[x,gy+1.22+r,rz],[x,gy+1.92,rz]],.012,flax)
 }
 pelt(b,X1+.5,ground(X1+.5,-2.6)+.55,-2.6,.56,.35,9)
 // Bales made up and never shipped, and the kegs.
 const furs=(x,z,h,a)=>{
  const m=b.at(x,ground(x,z)+h,z,a)
  m.box('canvas',0x6b4a32,0,0,0,.86,.34,.6);m.box('canvas',0x8a6444,0,.34,0,.8,.1,.56)
  for(const f of sides){m.box('canvas',0xbfa77f,f*.24,-.005,0,.08,.46,.63);for(let i=0;i<9;i++)m.tube('plain',i%2?0x4a2f1e:0x6b4a32,[[f*.43,.1+.03*(i%3),-.26+.065*i],[f*.53,.04+.05*hash(i,f),-.26+.065*i]],t=>.045*(1-t)+.006,4)}
 }
 for(const [x,z,h,a] of [[3,-3.4,0,.2],[3.95,-3.2,0,-.15],[3.45,-3.3,.44,.05],[-3.6,-15.2,0,1.3],[-3.2,-16.2,0,1],[-3.4,-15.7,.44,1.15],[7.6,-3.4,0,1.6]])furs(x,z,h,a)
 for(const [name,x,z,a,s] of [['barrel',-1.6,-12.4,0,1.15],['barrel',-.7,-12.8,.5,1.15],['barrel',-1.2,-11.6,1,1],['crate',.4,-12,.3,1.1],['crate',.5,-11.9,-.2,.75],['keg',2.4,-2.4,0,1.2],['chest',-2.6,-13.6,2.2,1.1],['coil',-3,-18,0,1.6],['sack',2.6,-11.2,0,1.2]])b.put(name,x,ground(x,z)+(name==='crate'&&s<.8?.56:0),z,a,s)
 sack(b,3.4,ground(3.4,-11.4),-11.4,.34,.72)
 // One keg stove in, its load spilled down toward the water.
 b.put('barrel',.2,ground(.2,-13.8)+.3,-13.8,.4,1,null,1.5)
 for(let i=0;i<80;i++){const t=hash(i,81)**1.4,x=.2+1.2*(hash(i,82)-.5)*(1+2*t),z=-14.3-2.8*t;b.facets('plain',i%5?0xb08a4a:0x7d5a2e,x,ground(x,z)-.01,z,.03+.05*hash(i,83),.025,.015,6)}
 // The landing on the river, the great canoe alongside and one run up.
 dock(b,[-4.2,-17.4],[-4.2,-28.6],2.2,.62,ground,{cribs:3.6,seed:4,skip:38})
 canoe(b.at(-6.7,0,-23.6,.06),{L:9.2,B:1.6,D:.66,end:0x8f3a2b})
 b.cord([[-6.3,.62,-19.4],[-5.3,.66,-20.4]],.025,flax);b.cord([[-6.4,.62,-27.6],[-5.3,.66,-26.8]],.025,flax)
 const cy=max(0,ground(2.4,-19.4))
 canoe(b.at(2.4,cy+.04,-19.4,.9),{L:6.4,B:1.25,D:.52,end:0x355a62})
 for(const [x,z,a] of [[1.2,-18.6,.2],[1,-18.4,-.15]]){const p=b.at(x,ground(x,z)+.95,z,a);paddle(p)}
 // What is left of the stockade behind: stakes burnt to points, a gate gap.
 for(let i=0;i<58;i++){
  const x=-19+i*.34,z=7.4+.5*sin(i*.21)
  if(x>-7.4&&x<-4.4)continue
  const h=hash(i,91)<.18?.3:.9+1.5*hash(i,92)**2,lean=(hash(i,93)-.5)*.2,gy=ground(x,z)
  log(b,[x,gy-.4,z],[x+lean,gy+h,z+lean*.5],.14,{top:.08,m:'bark',tint:pick(char,i),end:null,sides:7})
  b.tube('bark',i%2?char[2]:0x57504a,[[x+lean,gy+h-.04,z+lean*.5],[x+lean*1.1,gy+h+.2,z+lean*.5]],t=>.08*(1-t)+.005,5)
 }
 for(const x of [-7.6,-4.2]){const gy=ground(x,7.4);burnt([x,gy-.4,7.4],[x,gy+3.1,7.4],.22,floor(x))}
 burnt([-7.6,ground(-7.6,7.4)+2.9,7.4],[-5.1,ground(-5,8.6)+.25,8.9],.15,3)
 for(const [x,z,r,k,n] of [[X0,Z0,1,1,9],[X1,Z0,1.2,2,9],[X0-1,-6,1.6,3,12],[px,pz,1.8,4,12],[-1.2,-12.2,1.5,5,9],[3.4,-3.3,1.2,6,7],[-14,7.5,1.8,7,10],[-2,8,1.5,8,9],[-4.2,-16.6,1.6,9,9]])foot(b,ground,x,z,r,k,n)
 rocks(b,ground,[[-9,-17.4,1.3],[-11.6,-16,1],[5.6,-19.6,1.1],[8.4,-17.8,.8]])
}
