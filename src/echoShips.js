import {band,lathe,norm,tau,soul,canoe,paddlers,WOOD,DARK,PALE,SOOT,STEEL,RED,CREAM,GREEN,ROOF,GLASS,NAVY,SNOW} from './echoKit.js'
const {sin,cos,PI,abs,min,max,hypot,pow,sqrt,round,floor}=Math

// The boats that really worked this lake, to their real lengths. Bow at -Z.
const shape=(L,B,{free=1.1,rise=.9,full=.3,stern=.7,low=-.6}={})=>({
 half:t=>B/2*min(1,pow(t/full,.6))*(1-(1-stern)*pow(max(0,(t-.76)/.24),2)),
 sheer:t=>free+rise*pow(max(0,1-t/.4),2)+rise*.4*pow(max(0,(t-.7)/.3),2),low,Z:t=>(t-.5)*L})
export function hull(b,s,{colour=CREAM,below=RED,trim=GREEN,deck=WOOD,wall=.55,n=30}={}){
 const {half,sheer,low,Z}=s,rows=[[low,.5,below],[0,.93,below],[.02,.93,colour],['m',.98,colour],['s',1,colour],['w',1,trim]]
 const at=(t,[y,w],f)=>[half(t)*w*f,y==='s'?sheer(t):y==='w'?sheer(t)+wall:y==='m'?sheer(t)*.5:y,Z(t)]
 for(const f of [-1,1])for(let j=0;j<rows.length-1;j++)band(b,'g',n,(i,e)=>{const t=max(.0015,i/n),r=rows[j+e],p=at(t,r,f),q=at(min(1,t+.02),r,f),o=at(max(.001,t-.02),r,f),dz=q[2]-o[2],dx=q[0]-o[0];return [p,norm([f*dz,-.2,-dx*f*f]),0,0,rows[j+1][2],.8+.2*e]})
 const w=half(1);b.face('g',colour,[-w*.93,low*.4,Z(1)],[w*.93,low*.4,Z(1)],[w,sheer(1)+wall,Z(1)],[-w,sheer(1)+wall,Z(1)])
 b.beam('g',trim,[0,low,Z(0)+.2],[0,sheer(0)+wall+.1,Z(0)-.1],.16,.22)
 band(b,'g',n,(i,e)=>{const t=max(.0015,i/n);return [[(e?1:-1)*half(t),sheer(t),Z(t)],[0,1,0],0,0,deck]})
 for(const f of [-1,1])b.tube('g',trim,Array.from({length:n+1},(_,i)=>{const t=max(.0015,i/n);return [f*half(t)*1.02,sheer(t)+wall,Z(t)]}),.06,5)
}
export function deckhouse(b,x,y,z,w,d,h,{colour=CREAM,every=1.6,tall=1,sill=.8,roof=ROOF,lit=true,over=.25}={}){
 b.box('g',colour,x,y,z,w,h,d);b.box('g',roof,x,y+h,z,w+over*2,.12,d+over*2)
 const pane=(v)=>{v.panel(lit?'lit':'g',lit?GLASS:SOOT,0,sill,.03,min(.75,every*.5),tall);v.box('g',DARK,0,sill-.07,.03,min(.75,every*.5)+.14,.06,.05);v.box('g',DARK,0,sill+tall,.03,min(.75,every*.5)+.14,.06,.05)}
 for(const f of [-1,1]){const n=max(1,floor(d/every));for(let i=0;i<n;i++)pane(b.at(x+f*w/2,y,z-d/2+(i+.5)*d/n,f*PI/2));const m=max(1,floor(w/every));for(let i=0;i<m;i++)pane(b.at(x-w/2+(i+.5)*w/m,y,z+f*d/2,f>0?0:PI))}
}
export function rail(b,p,h=.95,colour=CREAM){
 for(let i=0;i<p.length-1;i++){const [a,c]=[p[i],p[i+1]],n=max(1,round(hypot(c[0]-a[0],c[2]-a[2])/1.6)),at=(t,y)=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t+y,a[2]+(c[2]-a[2])*t];b.beam('g',colour,at(0,h),at(1,h),.07);b.beam('g',colour,at(0,h*.5),at(1,h*.5),.04);for(let k=0;k<=n;k++)b.beam('g',colour,at(k/n,0),at(k/n,h),.05)}
}
export function funnel(b,x,y,z,h,r,{colour=SOOT,band:stripe=RED}={}){lathe(b,'g',colour,x,y,z,[[r*1.25,0],[r*1.25,.2],[r,.4],[r,h-.4],[r*1.2,h-.2],[r*1.2,h],[r*.8,h]],16);lathe(b,'g',stripe,x,y+h*.6,z,[[r*1.04,0],[r*1.04,h*.13]],16)}
export function wheels(kit,to,x,y,z,R,w,{speed=1.4,n=11}={}){
 const o=kit.part(b=>{for(const f of [-1,1]){for(const s of [-w/2,w/2])for(let i=0;i<n;i++){const a=i*tau/n,c=(i+1)*tau/n;b.beam('g',DARK,[f*x+s,0,0],[f*x+s,R*sin(a),R*cos(a)],.09);b.beam('g',DARK,[f*x+s,R*.9*sin(a),R*.9*cos(a)],[f*x+s,R*.9*sin(c),R*.9*cos(c)],.08)}
  for(let i=0;i<n;i++){const a=i*tau/n;b.beam('g',WOOD,[f*x,R*.74*sin(a),R*.74*cos(a)],[f*x,R*sin(a),R*cos(a)],w,.07)}}b.beam('g',SOOT,[-x,0,0],[x,0,0],.2)},{to,x:0,y,z,motes:.5})
 kit.every(({dt,k})=>{o.rotation.x-=dt*speed*(o.go??1)*k});return o
}
export const smoke=(kit,to,x,y,z,w=1,heat=.1)=>kit.fire([['smoke',x,y,z,w,heat]],{to,kind:'smoke'})
export function flag(b,x,y,z,h=3,c=RED){b.tube('g',CREAM,[[x,y,z],[x,y+h,z]],.045,6);b.face('g',c,[x,y+h-.1,z],[x,y+h-.95,z],[x+.05,y+h-1.05,z+1.5],[x+.05,y+h-.2,z+1.5])}
// Rows of people along a rail, looking out.
export function crowd(b,x,y,z0,z1,n,a,{seed=1}={}){for(let i=0;i<n;i++){const r=v=>{const q=sin(i*12.9+v*78.2+seed*3.1)*437.5;return q-floor(q)};soul(b,x+(r(1)-.5)*.3,y,z0+(z1-z0)*(i+.5)/n+(r(2)-.5)*.5,a+(r(3)-.5)*.7,{tone:[0x8f3f38,0x48627a,0xb7a98a,0x5d7250,0xd6cdb8][floor(r(4)*5)],hat:r(5)>.5?1:0,skirt:r(6)>.5,h:1.6+.2*r(7),pose:r(8)>.85?'wave':'stand'})}}

// The Northern Belle, 104 feet: a lounge, a hurricane deck, and the wheelhouse
// on top of that.
export function belle(kit,to){
 const L=31.7,B=6.6,s=shape(L,B,{free:1.3,rise:1.1,stern:.82})
 kit.part(b=>{
  hull(b,s,{colour:0xf2ecda,trim:NAVY,below:0x7a3328})
  deckhouse(b,0,1.35,1.5,B-1.5,22,2.35,{every:1.5})
  b.box('g',ROOF,0,3.82,1.6,B+.3,.14,25)
  for(const f of [-1,1])for(let z=-10;z<14;z+=2.4)b.beam('g',CREAM,[f*(B/2-.1),1.3,z],[f*(B/2-.1),3.85,z],.1)
  rail(b,[[-B/2,3.96,-10.6],[-B/2,3.96,13.8],[B/2,3.96,13.8],[B/2,3.96,-10.6],[-B/2,3.96,-10.6]])
  deckhouse(b,0,3.96,-.5,B-2.6,13,2.15,{every:1.45});b.box('g',ROOF,0,6.2,-.3,B-1,.12,16)
  rail(b,[[-B/2+.7,6.3,-8],[-B/2+.7,6.3,7.4],[B/2-.7,6.3,7.4],[B/2-.7,6.3,-8]])
  deckhouse(b,0,6.3,-5.6,2.7,2.8,2.1,{every:.85,tall:1.05,sill:.85})
  lathe(b,'g',0xd9a441,0,8.5,-5.6,[[.3,0],[.12,.25],[.16,.45],[0,.7]],10);funnel(b,0,6.2,2.2,4.6,.62)
  flag(b,0,1.9,15.2,4.2);b.tube('g',WOOD,[[0,2.3,-12.6],[0,9.6,-12.9]],.09,7)
  for(const f of [-1,1])b.at(f*2.4,6.35,5,0).tube('g',CREAM,[[0,.25,-1.9],[0,.12,0],[0,.25,1.9]],t=>.5*sin(PI*(t*.86+.07)),8)
  crowd(b,-B/2+.55,3.96,-9,12,9,-PI/2,{seed:2});crowd(b,B/2-.55,3.96,-9,12,9,PI/2,{seed:5});crowd(b,B/2-.5,1.32,-9,12,6,PI/2,{seed:9})
 },{to})
 for(const [i,z] of [-9,-4,1,6,11].entries())for(const f of [-1,1])kit.lamp(f*(B/2-.2),3.5,z,{to,size:1.5})
 kit.lamp(0,8.2,-12.8,{to,size:2});kit.letters('NORTHERN BELLE',5.6,.5,{to,x:B/2+.03,y:1.05,z:-8,a:PI/2,ink:'#20405c'});kit.letters('NORTHERN BELLE',5.6,.5,{to,x:-B/2-.03,y:1.05,z:-8,a:-PI/2,ink:'#20405c'})
 to.reek=smoke(kit,to,0,11,2.2,1.1)
}
// The second Booth, 140 feet, and nothing on her that did not earn its keep.
export function booth(kit,to){
 const L=42.7,B=7.6,s=shape(L,B,{free:1.35,rise:1.3,stern:.86})
 kit.part(b=>{
  hull(b,s,{colour:0xd8ccb0,trim:0x5c3a2a,below:0x6d2f26})
  deckhouse(b,0,1.4,3.5,B-1.6,25,2.5,{every:1.9});b.box('g',ROOF,0,3.95,3,B+.2,.14,30)
  rail(b,[[-B/2,4.1,-11.6],[-B/2,4.1,17.6],[B/2,4.1,17.6],[B/2,4.1,-11.6],[-B/2,4.1,-11.6]])
  deckhouse(b,0,4.1,9.5,B-3.4,9,2,{every:1.6});deckhouse(b,0,4.1,-7.8,3,3,2.4,{every:.9,tall:1.1});funnel(b,0,4.1,-1.2,6.6,.85)
  for(const f of [-1,1])b.beam('g',CREAM,[f*.9,4.1,3.2],[f*.3,8,3.2],.24)
  b.tube('g',WOOD,[[0,2.4,-16],[0,12,-16.4]],.13,8);b.tube('g',WOOD,[[0,4.1,14.4],[0,10,14.8]],.1,8)
  // The towing post, and the line that a week's work hung on.
  for(const f of [-1,1])b.beam('g',DARK,[f*.4,1.4,18.4],[f*.4,2.7,18.4],.3);b.beam('g',DARK,[-.7,2.4,18.4],[.7,2.4,18.4],.26)
  crowd(b,B/2-.6,4.1,-10,16,14,PI/2,{seed:4});crowd(b,-B/2+.6,4.1,-10,16,14,-PI/2,{seed:7});flag(b,0,2,20.6,3.4)
 },{to})
 const beam=kit.part(b=>{const p=[[0,0,-2.7],[0,.7,0],[0,0,2.7],[0,-.7,0]];for(let i=0;i<4;i++)b.beam('g',SOOT,p[i],p[(i+1)%4],.22,.26);b.beam('g',SOOT,p[1],p[3],.18)},{to,y:8,z:3.2});kit.every(({t})=>{beam.rotation.x=.24*sin(t*2.1)})
 for(const f of [-1,1])kit.part(b=>{const R=3.4;for(let i=0;i<16;i++){const a=i*PI/16,c=(i+1)*PI/16,p=(q,r)=>[f*(B/2+1.6),1.1+r*sin(q),r*cos(q)];b.face('g',i%2?0xd9a441:0x8c2f22,...(f>0?[p(a,.7),p(c,.7),p(c,R),p(a,R)]:[p(c,.7),p(a,.7),p(a,R),p(c,R)]));b.face('g',CREAM,[f*B/2*.9,1.1+R*sin(a),R*cos(a)],[f*(B/2+1.65),1.1+R*sin(a),R*cos(a)],[f*(B/2+1.65),1.1+R*sin(c),R*cos(c)],[f*B/2*.9,1.1+R*sin(c),R*cos(c)])}b.box('g',WOOD,f*(B/2+.8),1,0,1.8,.16,13)},{to})
 wheels(kit,to,B/2+.75,1.1,0,3.1,1.2);kit.letters('BOOTH',3,.8,{to,x:B/2+1.66,y:2.6,z:0,a:PI/2,ink:'#3a1c12'});kit.letters('BOOTH',3,.8,{to,x:-B/2-1.66,y:2.6,z:0,a:-PI/2,ink:'#3a1c12'})
 for(const z of [-10,-3,4,11,17])for(const f of [-1,1])kit.lamp(f*(B/2-.3),3.6,z,{to});to.reek=smoke(kit,to,0,10.8,-1.2,1.5)
}
// Steel, welded at Callander in 1946, and white all over.
export function chief(kit,to){
 const L=27.5,B=6.1,s=shape(L,B,{free:1.5,rise:1.2,stern:.78,full:.34})
 kit.part(b=>{
  hull(b,s,{colour:0xf4f3ea,trim:0x2f6b4a,below:0x8a2f28})
  deckhouse(b,0,1.55,1.6,B-1.3,16,2.2,{every:1.35,tall:1.05,sill:.75});rail(b,[[-B/2+.2,3.85,-6],[-B/2+.2,3.85,9.8],[B/2-.2,3.85,9.8],[B/2-.2,3.85,-6]],.95,0xf4f3ea)
  deckhouse(b,0,3.87,-3.6,3.2,3.4,2.15,{every:.8,tall:1,sill:.95});funnel(b,0,3.87,2.6,2.6,.7,{colour:0xf4f3ea,band:0x2f6b4a})
  b.face('g',0x3a7a58,[-B/2+.4,6,4.4],[B/2-.4,6,4.4],[B/2-.4,6,9.6],[-B/2+.4,6,9.6]);b.face('g',0x3a7a58,[B/2-.4,5.98,4.4],[-B/2+.4,5.98,4.4],[-B/2+.4,5.98,9.6],[B/2-.4,5.98,9.6]);for(const f of [-1,1])for(const z of [4.5,7,9.5])b.beam('g',CREAM,[f*(B/2-.45),3.9,z],[f*(B/2-.45),6,z],.06)
  b.tube('g',CREAM,[[0,6.1,-3.6],[0,10.2,-3.4]],.07,6);b.beam('g',CREAM,[-1,8.9,-3.5],[1,8.9,-3.5],.05);flag(b,0,2.6,12.9,2.6)
  crowd(b,B/2-.7,3.87,-1.5,9.4,9,PI/2,{seed:3});crowd(b,-B/2+.7,3.87,-1.5,9.4,8,-PI/2,{seed:6})
 },{to})
 kit.letters('CHIEF COMMANDA',4.8,.5,{to,x:B/2-.1,y:1.3,z:-6.6,a:PI/2-.13,ink:'#1c4a34'});kit.letters('CHIEF COMMANDA',4.8,.5,{to,x:-B/2+.1,y:1.3,z:-6.6,a:-PI/2+.13,ink:'#1c4a34'})
 for(const z of [-4,1,6])for(const f of [-1,1])kit.lamp(f*(B/2-.4),3.7,z,{to,size:1.3});to.reek=smoke(kit,to,0,6.6,2.6,.6)
}
// The first steamer on the lake: everything in her came up a bush road.
export function interOcean(kit,to){
 const L=24,B=5,s=shape(L,B,{free:1.2,rise:.9})
 kit.part(b=>{hull(b,s,{colour:0xcfae7c,trim:0x5c4530,below:0xb08c5c});deckhouse(b,0,1.25,2.6,B-1.5,11,2.1,{lit:false,every:1.7,colour:0xd8bd8c});b.box('g',0xc9aa76,0,3.4,2,B,.12,14)
  // Still wearing her scaffold.
  for(const f of [-1,1])for(let z=-9;z<=9;z+=3.6){b.beam('g',WOOD,[f*(B/2+1.1),-1.9,z],[f*(B/2+1.1),2.7,z],.12);b.beam('g',WOOD,[f*(B/2+.2),1.1,z],[f*(B/2+1.3),1.1,z],.1)}
  for(const f of [-1,1])b.box('g',WOOD,f*(B/2+.8),1.16,0,.8,.07,19)
  for(let z=-9;z<=9;z+=2.3){b.box('g',DARK,0,-1.9,z,3.4,.9,.45);for(const f of [-1,1])b.beam('g',WOOD,[f*2.8,-1.9,z],[f*1.6,.0,z],.18)}
  for(const [z,f,p] of [[-6,1,'push'],[-1,1,'bend'],[4,1,'push'],[2,-1,'bend'],[-4,-1,'push']])soul(b,f*(B/2+.95),1.23,z,-f*PI/2,{pose:p,hat:1})
 },{to})
}
// Alligators. They could haul themselves up out of the water and over a hill.
export function gator(kit,to,{L=11.5,B=3.4,name='',colour=0x9c8a64,steel=false,wheel=true}={}){
 kit.part(b=>{
  const X=B/2,Z=L/2;b.face('g',colour,[-X,-.4,Z],[X,-.4,Z],[X,1.1,Z],[-X,1.1,Z]);for(const f of [-1,1])b.face('g',colour,...(f>0?[[X,-.4,Z],[X,-.4,-Z+1.8],[X,1.1,-Z],[X,1.1,Z]]:[[-X,-.4,-Z+1.8],[-X,-.4,Z],[-X,1.1,Z],[-X,1.1,-Z]]))
  b.face('g',colour,[X,-.4,-Z+1.8],[-X,-.4,-Z+1.8],[-X,1.1,-Z],[X,1.1,-Z]);b.face('g',WOOD,[-X,1.1,Z],[X,1.1,Z],[X,1.1,-Z],[-X,1.1,-Z]);b.box('g',DARK,0,1.05,0,B+.12,.12,L+.1)
  for(const f of [-1,1])b.tube('g',steel?STEEL:DARK,[[f*(X-.35),-.62,Z],[f*(X-.35),-.62,-Z+1.6],[f*(X-.35),.35,-Z-.1]],.13,6)
  deckhouse(b,0,1.1,1.2,B-1.1,L*.46,2,{every:1.2,tall:.7,lit:true,colour:steel?0xb9bfa9:0xcdb27e});deckhouse(b,0,3.2,.4,1.7,1.7,1.7,{every:.8,tall:.75,sill:.7,colour:steel?0xb9bfa9:0xcdb27e});funnel(b,0,3.1,2.6,2.7,.3)
  // The winch in the bow, and a mile of cable.
  b.beam('g',DARK,[-.9,1.1,-Z+2.3],[-.9,2.1,-Z+2.3],.2);b.beam('g',DARK,[.9,1.1,-Z+2.3],[.9,2.1,-Z+2.3],.2);for(let i=0;i<9;i++)lathe(b.at(-.7+i*.17,1.75,-Z+2.3),'g',STEEL,0,-.45,0,[[.45,0],[.45,.02]],10)
  b.tube('g',STEEL,[[-.72,1.75,-Z+2.3],[.72,1.75,-Z+2.3]],.42,12)
  if(wheel)for(const f of [-1,1]){b.box('g',colour,f*(X+.5),1.5,1.6,.9,.12,3);b.box('g',colour,f*(X+.95),.2,1.6,.07,1.4,3)}
 },{to})
 if(wheel)to.wheel=wheels(kit,to,B/2+.45,.7,1.6,1.15,.7,{n:8,speed:2.6})
 if(name)for(const f of [-1,1])kit.letters(name,min(3.4,name.length*.36),.5,{to,x:f*(B/2+.03),y:.62,z:-1.4,a:f*PI/2,ink:'#2a1c10'})
 kit.lamp(0,5.1,-.6,{to,size:1.2});to.reek=smoke(kit,to,0,5.9,2.6,.45)
}
export function tug(kit,to,{L=15,B=4.2,name='',colour=0x7f2f26,house=CREAM,lit=true}={}){
 const s=shape(L,B,{free:1.05,rise:1.1,stern:.72})
 kit.part(b=>{hull(b,s,{colour,trim:DARK,below:SOOT});deckhouse(b,0,1.1,1.4,B-1.7,L*.42,1.9,{colour:house,every:1.3,tall:.7,lit});deckhouse(b,0,3.05,-.6,2,2.1,1.9,{colour:house,every:.75,tall:.85,sill:.75,lit});funnel(b,0,3.05,2.4,2.9,.42);b.tube('g',WOOD,[[0,1.6,-L*.34],[0,6.4,-L*.35]],.07,6);for(const f of [-1,1])b.beam('g',DARK,[f*.35,1,L*.36],[f*.35,1.9,L*.36],.2)},{to})
 if(name)for(const f of [-1,1])kit.letters(name,min(3.2,name.length*.34),.45,{to,x:f*(B/2*.93),y:.95,z:-L*.2,a:f*(PI/2-.12),ink:'#f0dfb8'})
 kit.lamp(0,6.2,-L*.35,{to});if(lit)to.reek=smoke(kit,to,0,6.1,2.4,.6)
}
export function rowing(kit,to,{L=4.6,B=1.5,colour=0x55705f,crew=1}={}){
 kit.part(b=>{canoe(b,{L,B,colour,rise:.18,D:.5});for(const z of [-.9,.4,1.4])b.box('g',WOOD,0,.32,z,B*.8,.05,.25);for(let i=0;i<crew;i++)soul(b,0,.0,i?1.3:.35,i?PI:0,{pose:'sit',hat:1})},{to})
}
export function sailboat(kit,to,{L=6.4,B=2,crew=2}={}){
 kit.part(b=>{const s=shape(L,B,{free:.62,rise:.5,stern:.6,low:-.35});hull(b,s,{colour:CREAM,trim:DARK,below:0x5f6f63,wall:.16});b.tube('g',WOOD,[[0,.4,-.9],[0,6.2,-.8]],.06,7);b.tube('g',WOOD,[[0,1.15,-.85],[.7,1.25,2.6]],.045,6)
  for(let i=0;i<6;i++){const u=i/6,v=(i+1)/6,w=(q,h)=>[(.7+.35*sin(h*PI))*(q)*(1-h*.92)*.95,1.2+4.8*h,-.85+3.4*q*(1-h)];for(let j=0;j<4;j++){const p=j/4,q=(j+1)/4;b.face('g',0xe9e0c8,w(p,u),w(q,u),w(q,v),w(p,v));b.face('g',0xe9e0c8,w(q,u),w(p,u),w(p,v),w(q,v))}}
  for(let i=0;i<crew;i++)soul(b,i?.35:-.3,.1,i?1.9:.2,i?PI:PI*.8,{pose:i?'sit':'kneel',hat:1})},{to})
 kit.lamp(0,1.3,-2.7,{to,size:1.6});kit.lamp(.2,1.1,2.6,{to,size:1.2})
}
// A 600-foot freighter of 1909, the sort that never came.
export function freighter(kit,to){
 const L=183,B=17,s=shape(L,B,{free:5.2,rise:2.4,full:.1,stern:.7,low:-4})
 kit.part(b=>{
  hull(b,s,{colour:0x5a3a34,trim:0x2a2a2c,below:0x7a2c22,n:44,wall:.9,deck:0x6b5a50})
  deckhouse(b,0,5.8,-80,12,11,3,{every:2.2,tall:1.1});deckhouse(b,0,9,-80,10,8,2.8,{every:2,tall:1.1});deckhouse(b,0,11.9,-81,8,4.6,2.6,{every:1.1,tall:1.2})
  deckhouse(b,0,5.6,74,13,20,3.2,{every:2.3,tall:1.1});funnel(b,0,8.9,72,9,1.9)
  for(let i=0;i<21;i++)b.box('g',0x4a4644,0,5.35,-64+i*6.2,11,.7,3.4)
  b.tube('g',WOOD,[[0,9,-72],[0,26,-73]],.28,8);b.tube('g',WOOD,[[0,9,60],[0,24,59]],.26,8)
  crowd(b,B/2-1,5.4,-40,30,18,PI/2,{seed:8})
 },{to,motes:.5})
 for(const z of [-84,-76,66,74,82])for(const f of [-1,1])kit.lamp(f*6.3,8,z,{to,size:2.4})
 kit.lamp(0,25,-73,{to,size:4});kit.lamp(0,23,59,{to,size:4});to.reek=smoke(kit,to,0,18.4,72,3)
}
export function cruiser(kit,to){
 const L=20,B=4.4,s=shape(L,B,{free:1.2,rise:.8,stern:.8})
 kit.part(b=>{hull(b,s,{colour:0xf1efe4,trim:NAVY,below:0x7b3a2c});deckhouse(b,0,1.25,1,B-1.1,13,1.9,{colour:0xf1efe4,every:1.25,tall:.75});deckhouse(b,0,3.2,-3,2.6,2.6,1.9,{colour:0xf1efe4,every:.8,tall:.85});funnel(b,0,3.2,1.6,1.6,.4,{colour:0xf1efe4,band:NAVY});flag(b,0,2,9.4,2.2)},{to})
 kit.letters('ALETIS',2.2,.45,{to,x:B/2*.95,y:.85,z:-5,a:PI/2-.12,ink:'#20405c'});for(const z of [-3,1,5])kit.lamp(1.7,2.7,z,{to,size:1.2})
}
export {shape,canoe,paddlers}
