// Five of the places out in the country: the dry outlet where the upper lakes
// once ran, the road that walks under the water, the carved catch boards of the
// west bay camps, the nurse's relay and the night the whole boat was lit.
// Coordinates are local metres from the quest's work piece, y is world height.
import {hash} from './timbers.js'
import {river,berth} from '../shared/shoreScenes.js'
import {log,boulder,campfire,bench,canoe,paddle,dock,cabin,shingles,lanternLine,pool,peeled,grey} from './backwoods.js'
import {tau,sides,iron,brass} from './portsMason.js'
import {lantern,carved,hand} from './shoreWork.js'
import {pick,along,tuft,foot,cloth,rocks,hawthorn,upward,bark} from './shoreScenes.js'

const {sin,cos,PI,min,max,floor,hypot,atan2,sqrt}=Math
const oak=0x845438,ashen=0x5e4233,red=0xa73820,flax=0xcfbb94,cream=0xf0e6cc,tar=0x332b25
const pale=[0xc9c2b4,0xb5ad9f,0xd8d1c2,0xa89f92,0xbdb09c,0x9c968c]
const balk=(b,a,c,w,col=oak,d=w)=>b.beam('oak',col,a,c,w,d)
// A point k of the way along a line on the ground, with its heading.
function walk(line,k){
 const len=line.slice(1).map((p,i)=>hypot(p[0]-line[i][0],p[1]-line[i][1])),all=len.reduce((a,c)=>a+c,0)
 let s=max(0,min(1,k))*all
 for(let i=0;i<len.length;i++){
  if(s<=len[i]||i===len.length-1){const t=s/len[i],a=line[i],c=line[i+1],d=[(c[0]-a[0])/len[i],(c[1]-a[1])/len[i]];return {x:a[0]+(c[0]-a[0])*t,z:a[1]+(c[1]-a[1])*t,d}}
  s-=len[i]
 }
}

// --- the old outlet
export function rise(b,ground,lights,kit){
 const at=(k,off)=>{const p=walk(river,k);return [p.x-p.d[1]*off,p.z+p.d[0]*off]}
 // The bed: cobbles rounded by a river that is not there any more.
 for(let i=0;i<4200;i++){
  const k=hash(i,1),off=(hash(i,2)-.5)*(8.4+2*sin(k*17)),[x,z]=at(k,off),r=.1+.34*hash(i,3)**2
  b.at(x,ground(x,z)-.1,z,tau*hash(i,4)).facets('rock',pick(pale,i),0,0,0,r*(1.1+.5*hash(i,5)),r*(.75+.5*hash(i,6)),r,5+i%4)
 }
 // Bigger stones rolled to the sides, and a few stranded in the middle.
 for(let i=0;i<240;i++){
  const k=hash(i,11),edge=i%3?1:.2,off=(i%2?1:-1)*(3.4+1.8*hash(i,12))*edge,[x,z]=at(k,off),w=.6+1.7*hash(i,13)**2
  boulder(b,x,ground(x,z)+w*.16,z,w,w*.62,w*.8,{seed:i+1,fine:1,planes:11,a:i,moss:i%5?.4:0,tint:pick(pale,i+2)})
 }
 // The lip: worn ledges across the whole bed where the water went over.
 const lip=.3,mid=walk(river,lip),across=atan2(-mid.d[1],mid.d[0])
 for(let tier=0;tier<3;tier++)for(let i=-4;i<=4;i++){
  const [x,z]=at(lip+.013*tier+.004*(hash(i,tier)-.5),i*1.2+.5*(tier%2)),h=(4.4-tier*1.35)*(1-.018*i*i)
  if(h<.4)continue
  boulder(b,x,ground(x,z)+h*.34,z,1.5+.5*hash(i,tier+3),h,1.5,{seed:i+tier*9+30,fine:2,planes:13,a:across+.25*(hash(i,tier+7)-.5),moss:tier?0:.3,tint:pick([0xb9a9a0,0xa89790,0xc6b5aa],i+tier+9)})
 }
 // Potholes drilled by stones turning for a thousand years.
 for(const [n,k,off,r] of [[0,.355,-1.7,.75],[1,.38,1.4,.55],[2,.41,-.4,.42]]){
  const [x,z]=at(k,off),y=ground(x,z)+.24
  for(let i=0;i<16;i++){const a=i*tau/16;boulder(b,x+r*sin(a),y-.06,z+r*cos(a),r*.6,.34,r*.44,{seed:i+n*20,fine:1,planes:9,a,moss:0,tint:pick(pale,i)})}
  b.facets('plain',0x2c2a28,x,y-.06,z,r*.82,.05,r*.82,14);b.facets('plain',0x4d646a,x,y-.02,z,r*.6,.02,r*.6,12)
  for(let i=0;i<3;i++)b.facets('rock',0xd8d1c2,x+.24*r*sin(i*2),y,z+.24*r*cos(i*2),r*.22,r*.18,r*.2,8)
 }
 // Driftwood from that time, lodged silver against the ledges.
 for(const [i,[k,off,len,a]] of [[.26,-2.2,6.5,.5],[.275,1.8,5,-.8],[.25,.4,4,1.4],[.6,3,5.4,.2],[.76,-2.6,3.6,-.4]].entries()){
  const [x,z]=at(k,off),p=walk(river,k),h=atan2(p.d[0],p.d[1])+PI/2+a,dx=sin(h)*len/2,dz=cos(h)*len/2
  const from=[x-dx,ground(x-dx,z-dz)+.25,z-dz],to=[x+dx,ground(x+dx,z+dz)+.55+.3*(i%2),z+dz]
  log(b,from,to,.2,{top:.1,m:'bark',tint:pick(grey,i),end:0xcfc3a4})
  for(let j=0;j<4;j++){const q=along(from,to,.2+.2*j);b.tube('bark',pick(grey,j),[q,[q[0]+(hash(i,j)-.5),q[1]+.4+.5*hash(j,i),q[2]+(hash(j,i+4)-.5)]],t=>.07*(1-t)+.01,5)}
 }
 // The marker on the high bank: a cairn a man can see from the road below,
 // its pole, and the cup hung where the first wind will ring it.
 const cx=-9,cz=1.5,cy=ground(cx,cz)
 let h=0
 for(let i=0;i<9;i++){const w=2.4-i*.22;boulder(b,cx+.08*(hash(i,21)-.5),cy+h+w*.17,cz+.08*(hash(i,22)-.5),w,w*.42,w*.86,{seed:i+50,fine:1,planes:11,a:i*1.7,moss:i<3?.45:.15,tint:pick(pale,i+1)});h+=w*.31}
 log(b,[cx,cy+h-.4,cz],[cx+.12,cy+h+5.4,cz],.11,{tint:pick(grey,1),top:.05})
 balk(b,[cx+.1,cy+h+3,cz],[cx+1.25,cy+h+3.05,cz],.07,ashen)
 b.cord([[cx+1.15,cy+h+3,cz],[cx+1.15,cy+h+2.55,cz]],.012,flax)
 b.round('brass',0xb9873f,cx+1.15,cy+h+2.27,cz,.19,.28,.19,14);b.round('brass',brass,cx+1.15,cy+h+2.25,cz,.22,.04,.22,14)
 cloth(b,[cx+.12,cy+h+5.42,cz],[cx-2.8,cy+h+4.9,cz+.5],1.4,0xa8402c,{belly:.2,rag:.35,seed:3,cols:10,rows:4})
 // A dry cup waits under the lip; a thread of water still gets through one side.
 const [px,pz]=at(.235,2.4),py=ground(px,pz)+.1
 pool(kit,px,py,pz,1.7,{edge:a=>1.5+.35*sin(a*3)+.2*sin(a*5),colour:0x2a4a4c,shallow:0x6f9b92})
 for(let i=0;i<22;i++){const a=i*tau/22;boulder(b,px+1.9*sin(a),ground(px+1.9*sin(a),pz+1.9*cos(a))+.06,pz+1.9*cos(a),.5,.26,.4,{seed:i+70,fine:1,a,moss:.6,tint:pick(pale,i)})}
 for(const [x,z] of [at(.21,2.6),at(.22,3.2),at(.25,3.4),at(.2,1.4)])foot(b,ground,x,z,.9,floor(x*3),12)
 for(let i=0;i<500;i++){const k=hash(i,31),[x,z]=at(k,(i%2?1:-1)*(4.6+1.6*hash(i,32)));tuft(b,x,ground(x,z)-.06,z,.3+.35*hash(i,33),i)}
}

// --- the drowned road
export function ford(b,ground){
 // Where the ground goes under, what stands on it still shows.
 const bed=(x,z)=>ground(x,z)
 // The logs the carters laid, running on down the shore and on under water.
 for(let z=13,i=0;z>-17;z-=.52,i++){
  if(hash(i,1)<.09)continue
  const x=.18*sin(i*.7),w=1.85+.25*hash(i,2),s=(hash(i,3)-.5)*.22
  log(b,[x-w,bed(x-w,z-s)+.05,z-s],[x+w,bed(x+w,z+s)+.05,z+s],.13+.05*hash(i,4),{m:'bark',tint:pick([0x8a7a66,0x6f6253,0x9a8a74,0x5b4c3e],i),end:0xb7a184,sides:8})
 }
 // The marker stakes, two by two, each pair deeper than the last.
 for(let i=0;i<16;i++){
  const z=7-i*2.6
  for(const f of sides){
   const x=f*(2.35+.08*sin(i*3+f)),g=bed(x,z),top=max(.28+.05*hash(i,f+5),z>-3?g+2.9-.05*i:2.55+.085*(z+3)),lean=(hash(i,f+7)-.5)*.16
   log(b,[x,g-.6,z],[x+lean,top,z+lean*.6],.15,{top:.11,m:'bark',tint:pick(grey,i+f+3),end:0xbcae92})
   if(top-max(g,0)>1.1){
    const y=top-.22;b.cord(Array.from({length:11},(_,k)=>{const a=k*tau/10;return [x+lean+.14*sin(a),y,z+lean*.6+.14*cos(a)]}),.03,f>0?0xb5543a:cream)
    cloth(b,[x+lean+f*.1,y,z+lean*.6],[x+lean+f*.62,y-.12,z+lean*.6+.1],.34,f>0?0xa8402c:0xd9c9a2,{belly:.07,rag:.5,seed:i*3+f+2,cols:4,rows:3})
   }
  }
  if(i%4===1&&bed(0,z)>-.3){const y=bed(0,z)+2.55;balk(b,[-2.45,y,z],[2.45,y+.04,z],.14,ashen)}
 }
 // A carter who did not turn back soon enough.
 const cz=-6.4,cx=.6,g=bed(cx,cz),c=b.at(cx,g,cz,.42)
 for(const f of sides){
  const lift=f>0?.34:0,wheel=Array.from({length:25},(_,i)=>[f*1.05+f*.18*lift,.86+lift+.82*sin(i*tau/24),.82*cos(i*tau/24)])
  c.tube('oak',ashen,wheel,.085,8);c.tube('plain',iron,wheel.map(p=>[p[0]+f*.05,p[1],p[2]]),.035,5)
  for(let i=0;i<10;i++)c.tube('oak',oak,[[f*1.05+f*.18*lift,.86+lift,0],wheel[floor(i*2.4)]],.042,6)
  c.round('oak',ashen,f*1.08,.86+lift-.14,0,.17,.28,.17,10)
 }
 balk(c,[-1.05,.86,0],[1.1,1.2,0],.13,tar)
 for(let i=0;i<5;i++)balk(c,[-.9,1+i*.065,-1+i*.04],[.9,1.28+i*.065,-1+i*.04],.06,pick(peeled,i),.22)
 for(let i=0;i<7;i++){const z=-1.05+i*.35;balk(c,[-.9,1.02,z],[.9,1.32,z],.06,pick(grey,i),.32)}
 for(const f of sides){balk(c,[f*.86,1.17+f*.15,-1.15],[f*.86,1.17+f*.15,1.15],.12,oak);balk(c,[f*.55,1.15+f*.1,1.1],[f*.4,2.25+f*.1,2.9],.09,pick(peeled,2))}
 for(const [x,y,z] of [[-.4,1.3,-.3],[.3,1.5,.2]]){c.box('canvas',0x8a6444,x,y,z,.62,.46,.5);c.box('plain',flax,x,y-.005,z,.06,.48,.52)}
 c.put('barrel',.45,1.35,-.65,0,1,null,.5)
 for(let i=0;i<3;i++)b.put(['keg','crate','keg'][i],[-3.4,3.2,-1.6][i],max(-.18,bed([-3.4,3.2,-1.6][i],[-8,-9,-11][i])),[-8,-9,-11][i],i,1.2,null,[1.2,.2,1.4][i])
 // The last milestone, and the signpost with its empty notch.
 const mx=3.4,mz=4.6,my=bed(mx,mz)
 boulder(b,mx,my+.35,mz,.62,1.25,.42,{seed:91,fine:2,planes:8,moss:.5,tint:0xaaa294})
 for(let i=0;i<3;i++)b.box('plain',0x3a342c,mx-.16+i*.16,my+.6,mz+.24,.05,.3,.02)
 const sx=-3.5,sz=3.2,sy=bed(sx,sz)
 log(b,[sx,sy-.4,sz],[sx-.1,sy+3.2,sz],.13,{m:'bark',tint:pick(grey,0),end:0xbcae92})
 balk(b,[sx-.1,sy+2.85,sz],[sx+.1,sy+2.95,sz-1.5],.06,pick(peeled,1),.34)
 b.box('plain',0x2a211a,sx-.09,sy+2.4,sz+.13,.07,.28,.03)
 foot(b,ground,sx,sz,.5,5,14);foot(b,ground,mx,mz,.6,6,14)
 // The white trees the paddlers sowed, at the head of the way.
 for(const [x,z,s,k] of [[-6.2,9.5,1.1,2],[5.8,11.5,.95,5],[-5,15,.85,8]]){hawthorn(b,x,bed(x,z),z,s,k);foot(b,ground,x,z,.65,k*5,11)}
 for(let i=0;i<420;i++){
  const x=(i%2?1:-1)*(2.8+7*hash(i,41)**1.5),z=-1.5+4.5*(hash(i,42)-.35),g=bed(x,z)
  if(g<-.4||g>.6||hypot(x,z+1)<3.6)continue
  tuft(b,x,max(g,-.05)-.08,z,.5+.55*hash(i,43),i)
 }
 rocks(b,ground,[[-7,2.2,1.4],[-9.5,3.5,.9],[7.4,.8,1.1],[10,2,.7]])
}

// --- the catch boards
function netted(b,a,c,drop,seed){
 const at=(u,v)=>[a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u-drop*v-.45*sin(PI*u)*(1-v*.5),a[2]+(c[2]-a[2])*u+.25*sin(PI*u)*v]
 const n=16,m=7
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){b.cord([at(i/n,j/m),at((i+1)/n,(j+1)/m)],.009,0x8c7c5c,3);b.cord([at((i+1)/n,j/m),at(i/n,(j+1)/m)],.009,0x8c7c5c,3)}
 b.cord(Array.from({length:n+1},(_,i)=>at(i/n,0)),.024,flax)
 for(let i=0;i<=n;i+=2){const p=at(i/n,0);b.facets('oak',(i+seed)%4?0xb98a56:0xa8402c,p[0],p[1]-.08,p[2],.12,.19,.12,9);b.box('plain',(i+seed)%4?tar:cream,p[0],p[1]-.02,p[2]+.11,.02,.09,.015)}
}
export function wall(b,ground,lights){
 const y=(x,z)=>ground(x,z),Z=-1.75
 // The long shed the boards hang in, open to whoever comes up from the water.
 for(let i=0;i<=5;i++){
  const x=-7+i*2.8
  log(b,[x,y(x,Z-.2)-.4,Z-.2],[x,y(0,0)+3.7,Z-.2],.15,{m:'bark',tint:pick(bark,i),sides:10})
  log(b,[x,y(x,-.35)-.4,-.35],[x,y(0,0)+3.05,-.35],.13,{m:'bark',tint:pick(bark,i+2),sides:10})
  balk(b,[x,y(0,0)+3.75,Z-.5],[x,y(0,0)+3.0,.25],.14,ashen)
 }
 const base=y(0,0)
 balk(b,[-7.3,base+3.06,-.35],[7.3,base+3.06,-.35],.16,oak);balk(b,[-7.3,base+3.72,Z-.2],[7.3,base+3.72,Z-.2],.16,oak)
 shingles(b,[-7.6,base+3.04,.3],[7.6,base+3.04,.3],[-7.6,base+4.15,Z-.75],[7.6,base+4.15,Z-.75],{seed:17,colours:[0x8a6b4e,0x75583f,0x9c7c5a,0x67503c]})
 // Rows of boards: every guest's best fish, two hands to show how they held it.
 for(let i=0;i<5;i++){
  const x=-5.6+i*2.8
  for(let j=0;j<3;j++){
   const seed=i*3+j,h=base+.72+j*.78,len=1+1.25*hash(seed,2),wide=2.5
   if(i===2&&j<2)continue
   b.box('oak',pick([0x6f5742,0x5c4636,0x7d644c],seed),x,h-.34,Z-.06,wide,.68,.07)
   carved(b,x,h+.04,Z,len,seed,seed%2?1:-1)
   for(const f of sides)if(len<1.9)hand(b,x+f*min(wide*.44,len*.64),h-.04,Z,.045,-f)
   for(let k=0;k<2+seed%4;k++)b.box('plain',flax,x-wide*.44+k*.06,h-.3,Z-.015,.018,.12,.012)
  }
 }
 b.box('oak',0x5c4636,0,base+2.15,Z-.06,2.5,.7,.07);carved(b,0,base+2.52,Z,2.3,4)
 // A net strung between two tall poles at either end, and one drying behind.
 const poles=[[-12.5,-2.5],[-9,-9],[9,-9],[12.5,-2.5],[-2,-10]]
 for(const [i,[x,z]] of poles.entries()){log(b,[x,y(x,z)-.6,z],[x+.15*(hash(i,3)-.5),y(x,z)+6.2,z],.14,{top:.08,m:'bark',tint:pick(grey,i),end:0xcfc3a4});foot(b,ground,x,z,.4,i+3,8)}
 const top=(i,d=5.9)=>{const [x,z]=poles[i];return [x,y(x,z)+d,z]}
 netted(b,top(0),top(1),3.4,1);netted(b,top(2),top(3),3.4,3);netted(b,top(1,5.4),top(4,5.6),3,2)
 // The day's catch split and hung over a slow fire.
 const rx=9.8,rz=1.4,ry=y(rx,rz)
 for(const z of [rz-1.6,rz+1.6])for(const f of sides){balk(b,[rx+f*.85,y(rx,z)-.2,z],[rx,ry+2.35,z],.1,pick(peeled,f+2))}
 for(const h of [1.6,2.25])log(b,[rx,ry+h,rz-1.9],[rx,ry+h,rz+1.9],.055,{tint:pick(peeled,3)})
 for(const h of [1.57,2.22])for(let i=0;i<9;i++){
  const z=rz-1.5+i*.37,s=.34+.14*hash(i,h*9)
  for(const f of sides){b.face('canvas',i%2?0xc4774a:0xb3623c,[rx+f*.03,ry+h,z-.02],[rx+f*.09,ry+h-s*1.5,z+s*.16],[rx+f*.05,ry+h-s*1.3,z-s*.2],null,.95);b.face('canvas',0x8a7a62,[rx+f*.03,ry+h,z-.02],[rx+f*.05,ry+h-s*1.3,z-s*.2],[rx+f*.09,ry+h-s*1.5,z+s*.16],null,.9)}
 }
 campfire(b,rx,ry,rz,.75,{smoke:.7});lights.push({x:rx,y:ry+.7,z:rz,colour:0xff9040,power:2})
 bench(b,6.9,y(6.9,2.6),2.6,.9);bench(b,-6.4,y(-6.4,2.2),2.2,-.5)
 // A canoe turned over on trestles, and the landing with its great pike.
 const kx=-10.4,kz=2.2,ky=y(kx,kz)
 for(const s of [-1.3,1.3])for(const f of sides)balk(b,[kx+s,y(kx+s,kz+f*.5)-.2,kz+f*.5],[kx+s,ky+.62,kz+f*.2],.09,ashen)
 canoe(b.at(kx,ky+.7,kz,PI/2),{L:4.6,B:1.05,D:.46,end:0x355a62})
 dock(b,[3.2,-17],[3.2,-30],2,.55,ground,{cribs:3.4,seed:9})
 const px=4.5,pz=-28.5,pg=ground(px,pz)
 log(b,[px,pg-.6,pz],[px,6.4,pz],.17,{top:.11,m:'bark',tint:pick(grey,2),end:0xcfc3a4})
 for(const f of sides)carved(b.at(px,6.75,pz,f>0?0:PI),0,0,.04,2.9,0,f)
 canoe(b.at(1,.02,-23,.08),{L:5.6,B:1.2,D:.52,end:0x8f3a2b})
 for(const [x,z] of [[5.6,-.6],[6.1,-.2]]){const p=b.at(x,y(x,z)+.9,z,.4);paddle(p)}
 for(const [name,x,z,a] of [['barrel',-7.8,-1,0],['barrel',-8.5,-.6,1],['bucket',7.8,.3,0],['coil',5.4,2.8,0],['keg',-8,.1,.4]])b.put(name,x,y(x,z),z,a,1.15)
}

// --- the winter relay
export function dogs(b,ground,lights){
 const y=(x,z)=>ground(x,z),base=y(0,0)
 // The red-roofed shelter over the sledge, its tack on the wall behind.
 for(const x of [-3.7,3.7])for(const z of [-2.8,.35])log(b,[x,y(x,z)-.4,z],[x,base+(z<0?3.9:3.15),z],.16,{m:'bark',tint:pick(bark,x+z+9),sides:10})
 balk(b,[-4,base+3.18,.35],[4,base+3.18,.35],.18,oak);balk(b,[-4,base+3.9,-2.8],[4,base+3.9,-2.8],.18,oak)
 shingles(b,[-4.4,base+3.16,1],[4.4,base+3.16,1],[-4.4,base+4.35,-3.25],[4.4,base+4.35,-3.25],{seed:29,colours:[0xa8402c,0x93372a,0xb64e34,0x82302a]})
 for(let i=0;i<13;i++){const h=.15+i*.24;log(b,[-3.7,base+h,-2.82],[3.7,base+h+.02,-2.82],.12,{m:'bark',tint:pick(bark,i),end:0xc9a779})}
 for(let i=0;i<6;i++){
  const x=-2.9+i*1.16,h=base+2.35,col=i%2?red:0x355a62
  balk(b,[x,h+.34,-2.72],[x,h+.34,-2.5],.05,ashen)
  b.tube('oak',0x7a4a2c,Array.from({length:17},(_,k)=>{const a=k*tau/16;return [x+.27*sin(a),h-.12+.4*cos(a),-2.6]}),.06,8)
  b.tube('plain',col,Array.from({length:17},(_,k)=>{const a=k*tau/16;return [x+.33*sin(a),h-.12+.47*cos(a),-2.6]}),.028,6)
  b.round('brass',brass,x,h-.72,-2.56,.07,.11,.07,10)
  b.cord([[x,h-.5,-2.6],[x+.2,h-1.25,-2.62],[x+.05,h-1.7,-2.66]],.022,0x5c3826)
 }
 // The kennels in their row, one to a dog, each with its chain and bowl.
 for(let i=0;i<6;i++){
  const x=6.2+i*1.95,z=-4.4-.35*i,m=b.at(x,y(x,z),z,-.16),col=pick([0x8a6a4a,0x74583e,0x9c7c58],i)
  m.box('oak',col,0,-.15,0,1.15,1.02,1.35)
  for(const f of sides){upward(m,'oak',pick([0x93372a,0x82302a,0xa8402c],i),[0,1.5,-.85],[0,1.5,.85],[f*.74,.8,.85],[f*.74,.8,-.85],1);m.face('oak',0x6a2a22,[0,1.5,-.85],[0,1.5,.85],[f*.74,.8,.85],[f*.74,.8,-.85],.7);m.face('oak',0x6a2a22,[f*.74,.8,-.85],[f*.74,.8,.85],[0,1.5,.85],[0,1.5,-.85],.7)}
  m.face('oak',col,[-.575,.87,.68],[.575,.87,.68],[0,1.45,.68],null,.95)
  for(let k=0;k<12;k++){const a=k*tau/12,c=(k+1)*tau/12;m.face('plain',0x14100d,[0,.34,.685],[.27*sin(c),.34+.33*cos(c),.685],[.27*sin(a),.34+.33*cos(a),.685],null,1);m.face('plain',0x14100d,[0,.34,.685],[.27*sin(a),.34+.33*cos(a),.685],[.27*sin(c),.34+.33*cos(c),.685],null,1)}
  m.box('oak',cream,0,.86,.7,.46,.13,.03)
  const wx=x+.6,wz=z+1.5+.3*hash(i,2)
  b.cord([[x+.3,y(x,z)+.4,z+.72],[x+.5,y(wx,z+1.1)+.03,z+1.1],[wx,y(wx,wz)+.03,wz]],.022,iron)
  b.round('brass',0x8a6a42,wx,y(wx,wz),wz,.18,.09,.18,12)
  for(let k=0;k<24;k++){const u=x+(hash(i,k)-.5)*1.1,v=z+.8+hash(k,i)*.8;b.beam('oak',0xcfae62,[u,y(u,v)+.02,v],[u+.2*(hash(i+k,3)-.5),y(u,v)+.03,v+.2*(hash(i+k,4)-.5)],.016,.008)}
 }
 // The warming hut with its stove going.
 const hx=-11,hz=-4.6,hy=y(hx,hz)
 cabin(b.at(hx,hy+.05,hz,.5),{w:5.4,d:4.4,h:2.6,seed:7,holes:[{side:'f',at:-.8,w:1.1,y0:0,y1:2.1},{side:'f',at:1.5,w:.8,y0:1,y1:1.8}],chimney:{x:1.6,z:-1.2}})
 for(let i=0;i<24;i++){const j=floor(i/8),x=-7.2+(i%8)*.27+j*.1,z=-5.9;log(b,[x,y(x,z)+.13+j*.23,z-.45],[x,y(x,z)+.13+j*.23,z+.45],.12,{m:'bark',tint:pick(bark,i),end:0xd8b98a})}
 // The marker poles going away over the hill, belled and flagged.
 const line=[[4.8,3.5],[10,6],[17,8],[25,10.5],[33,12],[41,15]]
 for(let i=0;i<8;i++){
  const p=walk(line,i/7),x=p.x,z=p.z,g=y(x,z),H=4.6
  log(b,[x,g-.5,z],[x+.14*(hash(i,5)-.5),g+H,z],.11,{top:.07,m:'bark',tint:pick(grey,i),end:0xcfc3a4})
  balk(b,[x,g+H-.25,z],[x-p.d[1]*.6,g+H-.22,z+p.d[0]*.6],.06,ashen)
  b.round('brass',brass,x-p.d[1]*.55,g+H-.62,z+p.d[0]*.55,.11,.19,.11,10)
  cloth(b,[x,g+H,z],[x+p.d[0]*1.1,g+H-.22,z+p.d[1]*1.1],.55,0xb0402c,{belly:.14,rag:.3,seed:i+2,cols:6,rows:3})
  foot(b,ground,x,z,.3,i+11,7)
 }
 // A mile stone where the round begins.
 boulder(b,5.4,y(5.4,2)+.42,2,.6,1.35,.45,{seed:44,fine:2,planes:8,moss:.5,tint:0xaaa294})
 for(let i=0;i<4;i++)b.box('plain',0x3a342c,5.22+i*.12,y(5.4,2)+.7,2.26,.035,.34,.02)
 // Hung lamps so she could find the door from out on the hill.
 for(const x of [-3.7,3.7]){b.cord([[x,base+3.05,.62],[x,base+2.72,.62]],.012,tar);balk(b,[x,base+3.08,.35],[x,base+3.08,.7],.05,ashen);lantern(b,x,base+2.2,.62);lights.push({x,y:base+2.5,z:.9,colour:0xffa74f,power:1.5})}
 for(const [name,x,z,a] of [['barrel',-4.5,-1.6,0],['crate',4.4,-1.8,.4],['sack',4.5,-.9,1],['sack',4.9,-1.4,.3],['bucket',-4.4,-.4,0]])b.put(name,x,y(x,z),z,a,1.1)
}

// --- the boat lit from end to end
// The line of the strand: where the posts of her lamps stand, stern to bow.
export function hatch(b,ground,lights){
 const H=4.3,tops=[]
 for(const [i,[x,z]] of berth.entries()){
  const g=max(-.05,ground(x,z)),lean=(hash(i,3)-.5)*.2,top=[x+lean,g+H+.25*sin(PI*i/6),z]
  tops.push(top)
  log(b,[x,ground(x,z)-.6,z],top,.17,{top:.11,m:'bark',tint:pick(grey,i),end:0xcfc3a4})
  balk(b,[top[0],top[1]-.15,z],[top[0],top[1]-.1,z+.85],.09,ashen);balk(b,[top[0],top[1]-.8,z],[top[0],top[1]-.18,z+.62],.07,ashen)
  b.cord([[top[0],top[1]-.12,z+.8],[top[0],top[1]-.42,z+.8]],.014,tar);lantern(b,top[0],top[1]-.95,z+.8)
  foot(b,ground,x,z,.35,i+20,8)
 }
 // Small lamps swagged from post to post, the whole length of her.
 for(let i=0;i+1<tops.length;i++)lanternLine(b,[tops[i][0],tops[i][1]-.2,tops[i][2]],[tops[i+1][0],tops[i+1][1]-.2,tops[i+1][2]],6,{sag:.85,size:.34,glow:.8})
 for(const i of [1,3,5])lights.push({x:tops[i][0],y:tops[i][1]-.8,z:tops[i][2]+.8,colour:0xffb759,power:2.4})
 // Her pennant at the stern post, and one hook a pace past the rest, out over
 // the water on a long sprit, for the bowsprit.
 const s=tops[0];log(b,s,[s[0],s[1]+2.4,s[2]],.07,{tint:pick(grey,0)})
 cloth(b,[s[0],s[1]+2.35,s[2]],[s[0]-2.1,s[1]+1.95,s[2]+.2],.8,0xa8402c,{belly:.22,rag:.35,seed:5,cols:10,rows:4})
 const e=tops.at(-1),tip=[e[0]+3.4,e[1]+.9,e[2]-1.4]
 log(b,[e[0],e[1]-1.1,e[2]],tip,.1,{top:.055,tint:pick(peeled,1),end:0xc9a779});b.cord([e,tip],.014,flax)
 b.cord([tip,[tip[0],tip[1]-.6,tip[2]]],.014,tar);b.tube('plain',iron,[[tip[0],tip[1]-.6,tip[2]],[tip[0]+.1,tip[1]-.72,tip[2]],[tip[0],tip[1]-.82,tip[2]],[tip[0]-.07,tip[1]-.74,tip[2]]],.018,5)
 // The morning after: wings in drifts under every post, the broom, the pans.
 for(let i=0;i<2400;i++){
  const p=walk(berth,hash(i,51)),x=p.x+(hash(i,52)-.5)*2.4,z=p.z+.8+(hash(i,53)-.5)*2.2,g=ground(x,z)
  b.facets('plain',i%3?0xe8e0c6:0xc9bc96,x,max(0,g)-.004,z,.035+.04*hash(i,54),.012,.02,5)
 }
 for(const [x,z,r,k] of [[11.5,.9,.75,1],[22,3.4,.95,2],[3.5,2.6,.6,3]]){
  const g=ground(x,z)
  for(let i=0;i<220;i++){const a=tau*hash(i,k),d=r*sqrt(hash(i,k+1));b.facets('plain',i%3?0xe8e0c6:0xb7a983,x+d*sin(a),g+(r-d)*.38*hash(i,k+2),z+d*cos(a),.05,.018,.028,5)}
 }
 const bx=13,bz=1.9,bg=ground(bx,bz)
 log(b,[bx,bg+.2,bz],[bx+1.5,ground(bx+1.5,bz+.6)+1.1,bz+.6],.035,{tint:pick(peeled,2)})
 for(let i=0;i<26;i++){const a=(hash(i,61)-.5)*.5;b.tube('bark',pick([0xa58a58,0x8d744a],i),[[bx,bg+.24,bz],[bx-.5*cos(a),bg+.02,bz-.2+sin(a)*.6]],t=>.016*(1-t)+.004,4)}
 bench(b,6.8,ground(6.8,2.4),2.4,.18)
 for(const [name,x,z,a] of [['barrel',7.6,-.3,0],['bucket',5.9,1.4,0],['crate',19.2,2.9,.5],['bucket',24.4,4.2,1],['coil',28,3.4,0]])b.put(name,x,max(0,ground(x,z)),z,a,1.1)
 dock(b,[17,-1.2],[17,-8],1.7,.5,ground,{cribs:3,seed:13})
 rocks(b,ground,[[-4,-3.4,1.2],[-6.5,-2.6,.8],[23,-1.4,.9],[38,3.6,1.3]])
 for(let i=0;i<360;i++){const x=-7+44*hash(i,71),p=max(-1,.13*(x-9))+1.6*(hash(i,72)-.75),g=ground(x,p);if(g<-.35||g>.45)continue;tuft(b,x,max(g,-.05)-.08,p,.4+.5*hash(i,73),i)}
}
