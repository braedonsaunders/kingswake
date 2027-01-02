// Four of the places that belong in a town: the flour loft behind a shop, the
// black sill let into a house wall, the great keg over an inn door and the
// gable chimney built again from its own bricks. Each is set against a house
// that already stands. Coordinates are local metres from the quest's work
// piece; the wall of the house runs along -z of it, and y is world height.
import {hash} from './timbers.js'
import {log,shingles,peeled,grey} from './backwoods.js'
import {tau,sides,iron,brass} from './portsMason.js'
import {sack} from './shoreWork.js'
import {pick,cinders,upward,bark} from './shoreScenes.js'

const {sin,cos,PI,abs,min,max,floor}=Math
const char=[0x332c28,0x453b34,0x262220,0x5a5048]
const oak=0x845438,pine=0xc59359,ashen=0x5e4233,tar=0x332b25,flax=0xcfbb94,lime=0xe4dccb,flour=0xe9e2d0
const balk=(b,a,c,w,col=oak,d=w)=>b.beam('oak',col,a,c,w,d)
const loose=(b,y,list)=>{for(const [name,x,z,a=0,s=1,up=0] of list)b.put(name,x,y(x,z)+up,z,a,s)}
// Dressed stone laid as a footing along a wall.
function footing(b,ground,x0,x1,z,h,seed){
 for(let x=x0,i=0;x<x1-.05;i++){
  const w=min(x1-x,.34+.4*hash(i,seed)),y=ground(x,z)
  b.box('rock',pick([0x8f8474,0x9d9382,0x7f7668],i+seed),x+w/2,y-.3,z,w-.025,.3+h*(.9+.2*hash(i,seed+2)),.3)
  x+=w
 }
}
// A small heap of anything pale spilled on the ground.
function spill(b,ground,x,z,r,seed,colour,n=70){
 for(let i=0;i<n;i++){
  const a=tau*hash(i,seed),d=r*hash(i,seed+1)**.8,px=x+d*sin(a),pz=z+d*cos(a)*.7
  b.facets('plain',colour,px,ground(px,pz)-.012,pz,.04+.1*hash(i,seed+2)*(1-d/r*.6),.018+.05*(1-d/r)*hash(i,seed+3),.05,6)
 }
}
// A hung cask lying along x: staves, hoops and both heads.
function lyingCask(b,x,y,z,r,len,seed){
 const at=t=>[x+(t-.5)*len,y,z],fat=t=>r*(.82+.18*sin(PI*t))
 b.tube('oak',0x8a5a36,[0,1/6,2/6,3/6,4/6,5/6,1].map(at),fat,22)
 for(let i=0;i<22;i++){
  const a=tau*i/22+.14
  b.tube('oak',i%2?0x6f452a:0x9c6a42,[0,.25,.5,.75,1].map(t=>{const p=at(t),R=fat(t)*1.006;return [p[0],y+R*sin(a),z+R*cos(a)]}),.008,4)
 }
 for(const t of [.04,.15,.31,.69,.85,.96])b.tube('plain',t>.2&&t<.8?0x3c3733:iron,Array.from({length:25},(_,i)=>{const a=i*tau/24,R=fat(t)*1.025,p=at(t);return [p[0],y+R*sin(a),z+R*cos(a)]}),.03,5)
 for(const f of sides){
  const t=f<0?0:1,p=at(t),R=fat(t)*.96
  for(let i=0;i<20;i++){
   const a=i*tau/20,c=(i+1)*tau/20,mid=[p[0]-f*.03,y,z],u=[p[0]-f*.03,y+R*sin(a),z+R*cos(a)],v=[p[0]-f*.03,y+R*sin(c),z+R*cos(c)]
   b.face('oak',i%3?0xb98a56:0xa5774a,mid,u,v,null,.95);b.face('oak',i%3?0xb98a56:0xa5774a,mid,v,u,null,.95)
  }
  // A white star burnt on the head, the mark that says where it is bound.
  for(let i=0;i<5;i++){const a=i*tau/5,o=p[0]+f*.004-f*.03;b.tube('plain',lime,[[o,y,z],[o,y+R*.6*cos(a),z+R*.6*sin(a)]],t=>.07*(1-t)+.004,4)}
 }
}
// A ladder between two points.
function ladder(b,a,c,wide=.44){
 for(const f of sides)balk(b,[a[0]+f*wide/2,a[1],a[2]],[c[0]+f*wide/2,c[1],c[2]],.07,pick(grey,f+2))
 const n=floor(Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2])/.34)
 for(let i=1;i<n;i++){const t=i/n,p=[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t,a[2]+(c[2]-a[2])*t];balk(b,[p[0]-wide/2,p[1],p[2]],[p[0]+wide/2,p[1],p[2]],.045,oak)}
}

// --- the flour loft
export function cache(b,ground){
 const W=-1.94,y=ground(0,0),head=y+3.85,lip=y+2.8
 // A lean-to roof off the back of the shop, wide enough to stock a winter.
 for(const x of [-3.15,0,3.15]){
  if(x)log(b,[x,ground(x,.42)-.4,.42],[x,lip,.42],.12,{m:'bark',tint:pick(peeled,x+4),sides:11})
  balk(b,[x,head-.08,W],[x,lip-.06,.72],.12,ashen)
  balk(b,[x,head-1.25,W],[x,head-.55,-1.05],.1,ashen)
 }
 balk(b,[-3.4,lip-.04,.42],[3.4,lip-.04,.42],.17,oak);balk(b,[-3.4,head-.05,W],[3.4,head-.05,W],.16,oak)
 shingles(b,[-3.5,lip+.02,.78],[3.5,lip+.02,.78],[-3.5,head+.1,W],[3.5,head+.1,W],{seed:11})
 // The loft door above, and the hoist that feeds it: a bale of sacks halted
 // half way up, which is what tells the store from the street.
 const top=y+8.25,face=W+.47,sill=y+5.5
 b.box('plain',0x17130f,0,sill,face,1.3,1.75,.05)
 for(const f of sides){balk(b,[f*.72,sill-.1,face+.06],[f*.72,sill+1.9,face+.06],.14,oak);for(let i=0;i<4;i++)b.box('oak',i%2?ashen:oak,f*(.85+.16*i),sill+.05,face+.09,.15,1.65,.05)}
 balk(b,[-.8,sill+1.85,face+.06],[.8,sill+1.85,face+.06],.17,oak);balk(b,[-.85,sill-.05,face+.14],[.85,sill-.05,face+.14],.16,oak)
 balk(b,[0,top,W],[0,top,1.75],.26,ashen);balk(b,[0,top-1.5,face],[0,top-.16,.3],.15,ashen)
 b.round('oak',tar,0,top-.44,1.55,.22,.13,.22,14)
 const load=y+4.5
 b.cord([[0,top-.38,1.72],[.02,load+1,1.62]],.028,flax);b.cord([[0,top-.34,1.4],[-.1,sill+1,face]],.028,flax)
 for(const [dx,dz] of [[-.42,0],[.42,0],[0,.04]])sack(b,dx,load+(dx?0:.42),1.62+dz,.42,.85)
 for(const f of sides){b.cord([[f*.8,load+.04,1.62],[0,load+1.2,1.62]],.022,flax);b.cord([[f*.8,load+.04,1.62],[0,load-.05,1.62]],.022,flax)}
 // Sacks stacked to the rafters at both ends, on skids out of the damp.
 for(const [side,n] of [[-1,4],[1,3]]){
  for(const z of [-1.55,-.75])log(b,[side*1.75,ground(side*2.3,z)+.09,z],[side*2.95,ground(side*2.3,z)+.09,z],.09,{m:'bark',tint:pick(bark,side+2)})
  for(let j=0;j<n;j++)for(let i=0;i<(j>1?2:3);i++)for(const z of [-1.45,-.85]){
   const x=side*(1.88+i*.42+(j>1?.2:0)+.05*(hash(i,j+z)-.5))
   sack(b,x,ground(x,z)+.17+j*.44,z+.06*(hash(j,i)-.5),.25,.5)
  }
 }
 loose(b,ground,[['barrel',-3.75,-1.35,.3,1.1],['barrel',-3.8,-.55,1.4,1.1],['barrel',3.7,-1.4,.9,1.15],['crate',3.7,-.5,.4,1],['bucket',1.55,-1.5,0,1],['chest',-2.5,.1,.2,.9]])
 // A hand sledge loaded for the next street, and what has burst on the way.
 const s=b.at(4.55,ground(4.55,1.3),1.3,-.5)
 for(const f of sides){log(s,[f*.42,.12,-1],[f*.42,.12,.9],.06,{tint:pick(peeled,2)});s.tube('oak',pine,[[f*.42,.12,.9],[f*.42,.2,1.12],[f*.42,.42,1.18]],.055,7);for(const z of [-.7,.5])balk(s,[f*.42,.15,z],[f*.42,.42,z],.07)}
 for(const z of [-.7,-.1,.5])balk(s,[-.5,.44,z],[.5,.44,z],.08)
 for(const [x,z,h] of [[-.2,-.55,.48],[.2,-.5,.48],[0,.1,.48],[0,-.25,.86]])sack(s,x,h,z,.27,.52)
 b.cord([[4.55,ground(4.5,1.3)+.42,1.9],[5.1,ground(5,2.6)+.05,2.5],[5,ground(5,3.2)+.03,3.1]],.022,flax)
 spill(b,ground,-2.55,.25,.95,5,flour,90);spill(b,ground,3.9,.3,.55,9,flour,40)
 // The tally board by the corner: a sack drawn on it, and strokes in pairs.
 const bx=-4.3,bz=1.1,by=ground(bx,bz)
 log(b,[bx,by-.4,bz],[bx,by+1.9,bz],.08,{tint:pick(grey,0)})
 b.box('oak',0x4b3a2c,bx,by+1.25,bz+.08,.86,.74,.06)
 upward(b,'canvas',flax,[bx-.22,by+1.5,bz+.115],[bx+.1,by+1.5,bz+.115],[bx+.04,by+1.86,bz+.115],[bx-.16,by+1.86,bz+.115],.95);b.face('canvas',flax,[bx-.22,by+1.5,bz+.116],[bx+.1,by+1.5,bz+.116],[bx+.04,by+1.86,bz+.116],[bx-.16,by+1.86,bz+.116],.95)
 for(let i=0;i<12;i++){const x=bx-.34+i*.06+floor(i/2)*.012;b.box('plain',lime,x,by+1.3,bz+.118,.018,.13,.004)}
}

// --- the black sill
export function sill(b,ground){
 const W=-1.42,base=ground(0,W)+.22
 footing(b,ground,-3.9,3.9,W-.02,.22,31)
 // The sill itself, saved from the fire: black, checked and cut all along.
 // The middle length lies on the trestles until it is let in.
 for(const [x0,x1] of [[-3.8,-.9],[.9,3.8]]){
  balk(b,[x0,base+.18,W],[x1,base+.18,W],.3,char[0],.3)
  for(let i=0;i<46;i++){const x=x0+.1+(x1-x0-.2)*hash(i,x0+9);b.box('plain',pick(char,i),x,base+.08+.2*hash(i,3),W+.15,.04+.1*hash(i,4),.012,.012)}
  for(let i=0,x=x0+.14;x<x1-.14;i++,x+=.115)for(const u of [0,.032])b.box('plain',0xd9c49a,x+u,base+.15+.02*(hash(i,7)-.5),W+.153,.011,.12,.006)
 }
 // New work above it: pale studs and braces, lime on some bays, wattle bare in the rest.
 const posts=[-3.65,-2.6,-1.45,-.55,.55,1.45,2.6,3.65],top=base+2.85
 for(const x of posts)balk(b,[x,base+.33,W],[x,top,W],.17,pick(peeled,floor(x*3)),.18)
 balk(b,[-3.85,top+.08,W],[3.85,top+.08,W],.24,pick(peeled,1),.24)
 balk(b,[-3.65,base+1.75,W+.01],[3.65,base+1.75,W+.01],.13,pick(peeled,2))
 for(const [x0,x1,f] of [[-3.65,-2.6,1],[2.6,3.65,-1]])balk(b,[f>0?x0:x1,base+.4,W+.05],[f>0?x1:x0,base+1.7,W+.05],.12,pick(peeled,3))
 for(let i=0;i+1<posts.length;i++)for(const [lo,hi,row] of [[.34,1.69,0],[1.82,2.86,1]]){
  const x=(posts[i]+posts[i+1])/2,wide=posts[i+1]-posts[i]-.17
  if([1,2,3,5,9,12].includes(i*2+row)){
   // Still open: the woven hazel shows.
   for(let h=lo+.07;h<hi;h+=.115)b.tube('bark',pick(bark,floor(h*31+i)),Array.from({length:6},(_,k)=>[x-wide/2+wide*k/5,base+h+.012*sin(k*7),W-.04+.035*(k%2?1:-1)]),.022,5)
   for(const u of [-.25,0,.25])balk(b,[x+u*wide,base+lo,W-.04],[x+u*wide,base+hi,W-.04],.045,ashen)
  }else b.box('lime',i%3?lime:0xd8cfba,x,base+lo,W-.06,wide,hi-lo,.07)
 }
 // The old burnt timbers that could not be used, and the new ones waiting.
 for(let i=0;i<6;i++){const z=-.55-.24*(i%3),y=ground(-5,z)+.13+.22*floor(i/3);log(b,[-6.4+.3*hash(i,1),y,z],[-4.4-.3*hash(i,2),y+.05*(hash(i,3)-.5),z],.11+.02*hash(i,4),{m:'bark',tint:pick(char,i),end:0x171312})}
 for(let i=0;i<9;i++){const z=.5+.26*(i%3),y=ground(5.4,z)+.1+.19*floor(i/3);balk(b,[4.4+.2*hash(i,5),y,z],[6.6-.2*hash(i,6),y,z],.18,pick(peeled,i),.17)}
 // A scaffold at the end of the new work, with lime and water.
 for(const x of [3.15,4.75])for(const f of sides){const z=W+.55+f*.36;balk(b,[x,ground(x,z)-.2,z+f*.22],[x,base+1.72,z-f*.06],.1,ashen)}
 for(let i=0;i<3;i++)balk(b,[2.85,base+1.74,W+.3+i*.24],[5.05,base+1.74,W+.3+i*.24],.07,pick(peeled,i),.23)
 ladder(b,[2.5,ground(2.5,.2),.15],[2.5,base+2.5,W+.3])
 loose(b,ground,[['bucket',3.6,-.55,0,1.1],['barrel',5.1,-.85,.5,1],['sack',-3.4,-.75,.4,1],['sack',-3.9,-.55,1.1,1],['crate',-2.7,-.7,.2,.8]])
 b.box('oak',ashen,-2,ground(-2,-.4),-.4,.9,.26,.6);b.box('lime',lime,-2,ground(-2,-.4)+.25,-.4,.78,.04,.48)
 spill(b,ground,-2.2,-.15,.6,21,lime,40)
 for(let i=0;i<60;i++){const x=-3+7*hash(i,41),z=W+.3+1.5*hash(i,42);if(abs(x)<1.2&&z>-.9)continue;b.beam('oak',pick(peeled,i),[x,ground(x,z)+.015,z],[x+.14*(hash(i,43)-.5),ground(x,z)+.02,z+.14*(hash(i,44)-.5)],.04,.012)}
}

// --- the keg over the inn door
export function keg(b,ground,lights){
 const W=-1,door=2.3,y=ground(door,W)+.4,arm=y+4.75,out=W+1.05
 // A great beam out of the wall over the door, strutted and ironed, and the
 // cask slung under it where the whole street reads it.
 for(const f of sides){
  balk(b,[door+f*.72,arm,W-.2],[door+f*.72,arm,out+.62],.2,ashen,.22)
  balk(b,[door+f*.72,arm-1.15,W+.02],[door+f*.72,arm-.1,out+.35],.13,oak)
  for(const z of [out-.34,out+.34])b.cord([[door+f*.72,arm-.08,z],[door+f*.56,y+3.62+.5,z]],.025,iron)
  b.tube('plain',iron,[[door+f*.72,arm+.12,out+.62],[door+f*.72,arm+.34,out+.7],[door+f*.72,arm+.2,out+.82],[door+f*.72,arm+.08,out+.74]],.025,6)
 }
 balk(b,[door-1,arm+.16,W+.05],[door+1,arm+.16,W+.05],.18,oak)
 shingles(b,[door-1.15,arm+.24,out+.75],[door+1.15,arm+.24,out+.75],[door-1.15,arm+.85,W],[door+1.15,arm+.85,W],{seed:23})
 lyingCask(b,door,y+3.5,out,.68,1.75,3)
 // Lamps either side of the door.
 for(const f of sides){
  const x=door+f*1.38,h=y+2.35
  b.tube('plain',iron,[[x,h+.42,W],[x,h+.5,W+.28],[x,h+.34,W+.34]],.022,5)
  b.round('plain',0xffc96b,x,h,W+.34,.1,.24,.1,8);b.round('brass',brass,x,h+.23,W+.34,.14,.08,.14,8)
  lights.push({x,y:h+.1,z:W+.5,colour:0xffa74f,power:1.6})
 }
 // Kegs in from the carts, some marked and some waiting.
 const small=(x,h,z,s,a)=>b.put('keg',x,ground(x,z)+h,z,a,s)
 for(let j=0;j<3;j++)for(let i=0;i<4-j;i++)small(-2.25-i*.62-j*.31,j*.5,W+.42,1.25,.05*i+j)
 loose(b,ground,[['barrel',-1.75,W+.45,.2,1.1],['barrel',4.35,W+.5,1,1.1],['barrel',5.05,W+.5,.3,1.1],['crate',4.7,W+1.25,.6,.9],['sack',-4.9,W+.6,1.3,1],['bench',6.4,W+.5,0,1]])
 // A carter's handcart standing with one keg still aboard.
 const cx=-5.3,cz=1.35,c=b.at(cx,ground(cx,cz),cz,.35)
 for(const f of sides){
  const wheel=Array.from({length:21},(_,i)=>[f*.66,.5+.48*sin(i*tau/20),.48*cos(i*tau/20)])
  c.tube('oak',ashen,wheel,.05,7);for(let i=0;i<8;i++)c.tube('oak',oak,[[f*.66,.5,0],wheel[floor(i*2.5)]],.026,5)
  c.beam('oak',pine,[f*.5,.62,-.9],[f*.5,.62,.9],.09,.12);c.beam('oak',pine,[f*.5,.62,.9],[f*.38,.06,2],.08,.08)
 }
 for(let i=-3;i<=3;i++)c.beam('oak',pick(peeled,i+4),[-.6,.7,i*.27],[.6,.7,i*.27],.25,.05)
 c.put('keg',.1,.74,-.3,.4,1.35)
}

// --- the chimney built again
// Bricks in courses, no two the same age: the old dull ones saved from the
// fall and the new mortar pale between them.
const old=[0x9a5a42,0x8a4c38,0xa86a4c,0x7c4232,0xb07a5a,0x93604e,0x6e3a2c]
function courses(b,x0,x1,z,h0,h1,y,seed,mouth){
 for(let h=h0,j=floor(h0/.105);h<h1-.01;h+=.105,j++){
  for(let x=x0-(j%2?.13:0),i=0;x<x1-.02;x+=.27,i++){
   const a=max(x0,x),c=min(x1,x+.255)
   if(c-a<.05||mouth&&abs((a+c)/2)<.6&&h<1.08)continue
   const scorched=h>1.15&&h<2.1&&abs(a)<.55&&hash(i,j+seed)<.5
   b.box('brick',scorched?0x4a342c:old[floor(hash(i*7+seed,j*3)*old.length)],(a+c)/2,y+h,z,c-a,.094,.07+.02*hash(i,j))
  }
 }
}
export function plate(b,ground,lights){
 const W=-1.1,y=ground(0,W)-.02,front=-.36,flue=W+.74
 const mortar=(x,h,z,w,H,d)=>b.box('lime',0xc6bba4,x,y+h,z,w,H,d)
 // Breast, shoulders and flue, running up past the eaves.
 for(const f of sides)mortar(f*.93,0,(W+front)/2,.62,1.9,front-W)
 mortar(0,1.12,(W+front)/2,1.3,.78,front-W);mortar(0,1.9,(W+front)/2,1.7,1,front-W-.04);mortar(0,2.9,flue,1.04,9,.34)
 courses(b,-1.28,1.28,front+.02,0,1.92,y,3,true)
 for(let h=1.9,w=2.5;h<2.9;h+=.21,w-=.29)courses(b,-w/2,w/2,front-.01,h,h+.21,y,floor(h*10),false)
 courses(b,-.54,.54,flue+.2,2.9,11.9,y,11,false)
 for(const f of sides)for(let h=0,j=0;h<11.8;h+=.105,j++){
  const x=h<1.9?1.25:h<2.9?1.25-(h-1.9)*.72:.53,z=h<2.9?(W+front)/2:flue
  b.box('brick',old[floor(hash(j,f+5)*old.length)],f*x,y+h,z,.07,.094,(h<2.9?front-W:.37)-(j%2?.02:.06))
 }
 // The dark of the fireplace, its iron back and the oak beam over it.
 b.box('plain',0x14100e,0,y,W+.04,1.22,1.1,.04);b.box('plain',0x2d2a28,0,y+.06,W+.08,.8,.7,.03)
 balk(b,[-.82,y+1.17,front+.04],[.82,y+1.17,front+.04],.19,0x3f2c20,.17)
 // The shelf where the blue plate stood, and the two that came through.
 balk(b,[-.95,y+1.56,front+.09],[.95,y+1.56,front+.09],.05,oak,.2)
 for(const [x,r] of [[-.6,.17],[.55,.14]]){
  const disc=(c,R,z)=>{for(let i=0;i<18;i++){const a=i*tau/18,d=(i+1)*tau/18;b.face('plain',c,[x,y+1.6+r,z],[x+R*sin(a),y+1.6+r+R*cos(a),z],[x+R*sin(d),y+1.6+r+R*cos(d),z],null,.95);b.face('plain',c,[x,y+1.6+r,z],[x+R*sin(d),y+1.6+r+R*cos(d),z],[x+R*sin(a),y+1.6+r+R*cos(a),z],null,.95)}}
  disc(0x2f567c,r,front+.04);disc(0xe8e2d2,r*.76,front+.046);disc(0x3f6a92,r*.34,front+.052)
 }
 // Crown and pots.
 mortar(0,11.9,flue,1.34,.18,.6);for(const x of [-.3,.3]){b.round('brick',0x9a5a42,x,y+12.08,flue,.17,.55,.17,12);b.round('brick',0x6e3a2c,x,y+12.58,flue,.2,.08,.2,12)}
 // Still being worked: a staging, a ladder, salvaged bricks stacked square.
 for(const x of [1.6,2.7])for(const z of [W+.15,W+.75])balk(b,[x,ground(x,z)-.2,z],[x,y+3.15,z],.09,ashen)
 for(let i=0;i<3;i++)balk(b,[.75,y+2.72,W+.18+i*.25],[2.95,y+2.72,W+.18+i*.25],.06,pick(peeled,i),.23)
 for(const x of [1.6,2.7])balk(b,[x,y+2.64,W+.05],[x,y+2.64,W+.85],.09,ashen)
 ladder(b,[2.35,ground(2.35,1.05),1.05],[2.35,y+3.35,W+.9])
 for(let j=0;j<6;j++)for(let i=0;i<5-floor(j/2);i++)for(let k=0;k<2;k++){
  const x=-3.35+i*.27+floor(j/2)*.13,z=W+.28+k*.14
  b.box('brick',old[floor(hash(i*5+k,j+19)*old.length)],x,ground(x,z)+j*.1,z,.255,.094,.13)
 }
 for(let i=0;i<46;i++){
  const t=hash(i,51),x=-1.5-1.9*t,z=-.1+1.2*hash(i,52)*(1-t*.5),a=tau*hash(i,53)
  b.beam('brick',old[i%old.length],[x,ground(x,z)+.04,z],[x+.2*sin(a),ground(x,z)+.04+.07*hash(i,54),z+.2*cos(a)],.12,.09)
 }
 b.box('oak',ashen,1.75,ground(1.75,.1),.1,.85,.24,.55);b.box('lime',0xbdb29c,1.75,ground(1.75,.1)+.23,.1,.72,.04,.42)
 loose(b,ground,[['bucket',1.15,-.15,0,1],['sack',3.35,W+.5,.4,1],['sack',3.75,W+.75,1.2,1],['barrel',-4,W+.45,.4,1]])
 spill(b,ground,1.6,.55,.7,61,0xbdb29c,36);cinders(b,ground,-1.9,.5,.8,63,24)
 lights.push({x:0,y:y+.45,z:front-.25,colour:0xff8a3c,power:1.4})
 for(let i=0;i<5;i++){const a=-.3+.15*i;log(b,[a-.14,y+.07+.04*(i%2),W+.22],[a+.14,y+.1,W+.38],.045,{m:'bark',tint:pick(char,i),end:0xd0752e,sides:7})}
}
