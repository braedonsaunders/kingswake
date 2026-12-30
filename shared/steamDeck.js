// The plan of a Thripp steamer. Her own frame: bow towards -z, starboard towards
// +x, the water at 0. The joiners build from it, the server walks people by it,
// and nobody can stand where there is no floor.
const {sin,cos,min,max,abs,pow,hypot,ceil}=Math
export const L=46,Y0=1.9,Y1=4.72,Y2=7.5,beam=4.9
const T=z=>(z+L/2)/L
export const half=z=>{const t=max(0,min(1,T(z)));return beam*min(1,pow(t/.3,.62))*(1-.3*pow(max(0,(t-.8)/.2),2))}
export const sheer=z=>{const t=max(0,min(1,T(z)));return Y0+pow(max(0,1-t/.36),2)+.55*pow(max(0,(t-.72)/.28),2)}
export const wheel={y:1.72,z:0,r:3.95,x0:5.02,x1:7.3,box:4.32}
// Where the plank goes out, either side of her.
export const plank={x:6.85,z:-7.2,w:1.7}
export const guards=[[-10.6,-4.5],[4.5,9.6]],guardX=6.95
export const main={x:3.2,z0:-10.2,z1:16},office={z0:-10.05,z1:-5.3,door:[-9.0,-7.7]}
export const prom={x:4.75,z0:-12.2,z1:17},saloon={x:3.1,z0:-8.7,z1:11.5,door:.72}
export const roof={x:4.6,z0:-10.4,z1:12.7},house={x:1.55,z0:-9.7,z1:-6.9,door:.5}
export const stacks=[[-1.35,-5.55],[1.35,-5.55]],stackR=.66
// foot, head: [z, y]; x0, x1 how wide.
export const stairs=[
 {x0:-.62,x1:.62,foot:-15.9,head:-12.2,y0:sheer(-15.9),y1:Y1},
 {x0:-.62,x1:.62,foot:19.5,head:17,y0:sheer(19.5),y1:Y1},
 {x0:-4.07,x1:-2.83,foot:prom.z1-1.65,head:roof.z1,y0:Y1,y1:Y2}
]
export const tables=[[1.85,3.1,9.5],[-1.85,3.1,9.5]] // x, from z, to z
// Under a stair there is a stair. The first few treads are left out of it: those
// are stepped on, from the front or from either side.
const under=({x0,x1,foot,head},l=0)=>{const a=foot+(head-foot)*.22;return [x0+l,x1,min(a,head),max(a,head)]}
// x0, x1, z0, z1: what stands on each deck.
const wall=(x,z0,z1,t=.14)=>[x-t/2,x+t/2,z0,z1],across=(z,x0,x1,t=.14)=>[x0,x1,z-t/2,z+t/2]
export const solid=[
 [ // Main deck: the office with its door, and everything abaft of it shut.
  across(main.z0,-main.x,main.x),wall(-main.x,main.z0,main.z1),wall(main.x,main.z0,office.door[0]),wall(main.x,office.door[1],main.z1),
  [-main.x,main.x,office.z1,main.z1],[-1.9,-.5,-8.2,-7.1],[-3.1,-1.9,-6.3,-5.3],
  [-1.25,1.25,-19.7,-17.6],[-2.5,-1.3,-14.6,-12.2],[1.3,2.6,-14.3,-12.6],[1.6,3.3,17.3,18.9],[-3.3,-1.7,17.6,19.2],
  ...[-1,1].map(f=>[f<0?-6.95:5.0,f<0?-5.0:6.95,6.6,9.4]),under(stairs[0]),under(stairs[1])
 ],
 [ // Promenade: the saloon, and the posts of the beam engine going up through it.
  wall(-saloon.x,saloon.z0,saloon.z1),wall(saloon.x,saloon.z0,saloon.z1),
  ...[saloon.z0,saloon.z1].flatMap(z=>[across(z,-saloon.x,-saloon.door),across(z,saloon.door,saloon.x)]),
  [-.85,.85,-1.35,1.35],...stacks.map(([x,z])=>[x-stackR,x+stackR,z-stackR,z+stackR]),
  ...tables.map(([x,a,b])=>[x-.42,x+.42,a,b]),[-3.05,-2.0,-3.9,-1.0],[-2.35,-1.05,-8.0,-6.9],[2.2,3.05,-8.3,-6.9],[2.2,3.05,-3.6,-2.6],
  [1.2,3.6,14.9,16.6],under(stairs[2]),...[-1,1].flatMap(f=>[[f<0?-4.75:2.4,f<0?-2.4:4.75,-12.2,-11.7]])
 ],
 [ // The roof: wheelhouse, funnels, the beam, boats and the skylight.
  wall(-house.x,house.z0,house.z1),wall(house.x,house.z0,house.z1),across(house.z0,-house.x,house.x),across(house.z1,-house.x,-house.door),across(house.z1,house.door,house.x),[-.6,.6,-9.6,-8.75],
  ...stacks.map(([x,z])=>[x-.75,x+.75,z-.75,z+.75]),[-1.15,1.15,-.5,5.4],[-.95,.95,6.4,10.8],...[-1,1].map(f=>[f<0?-4.4:2.7,f<0?-2.7:4.4,3.4,8.6])
 ]
]
const R=.27
// Every floor over a place: [height, level]. pad: how far from the edge to stay.
function floors(x,z,pad){
 const out=[],w=half(z)-.32-pad
 if(z>-21.9&&z<22.1-pad&&abs(x)<w||abs(x)<guardX-pad-.05&&abs(x)>3&&guards.some(([a,b])=>z>a+pad&&z<b-pad))out.push([abs(x)<4.4?sheer(z):Y0,0])
 if(abs(x)<prom.x-pad-.1&&z>prom.z0+pad&&z<prom.z1-pad)out.push([Y1,1])
 if(abs(x)<roof.x-pad-.1&&z>roof.z0+pad&&z<roof.z1-pad)out.push([Y2,2])
 stairs.forEach((s,i)=>{const k=(z-s.foot)/(s.head-s.foot);if(x>s.x0+pad*.6&&x<s.x1-pad*.6&&k>-.02&&k<1+(pad+.15)/abs(s.head-s.foot))out.push([s.y0+(s.y1-s.y0)*max(0,min(1,k)),i<2?.5:1.5])})
 return out
}
// What somebody at height y would be standing on, or null.
export function standing(x,z,y,pad=R){
 let best=null
 for(const f of floors(x,z,pad))if(f[0]<=y+.62&&f[0]>=y-.7&&(!best||f[0]>best[0]))best=f
 return best
}
const blocked=(x,z,level)=>{
 if(level%1)return false
 for(const [a,b,c,d] of solid[level])if(x>a-R&&x<b+R&&z>c-R&&z<d+R)return true
 return false
}
// Walls stop a blade. A table does not.
const walls=solid.map(l=>l.filter(([a,b,c,d])=>min(b-a,d-c)<.2))
export function unwalled(a,b){
 if(abs(a.y-b.y)>1.5)return false
 const f=standing(a.x,a.z,a.y+.1,0),l=f&&f[1]%1===0?walls[f[1]]:null,n=ceil(hypot(b.x-a.x,b.z-a.z)/.1)
 if(l)for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;for(const [p,q,r,s] of l)if(x>p&&x<q&&z>r&&z<s)return false}
 return true
}
export const free=(x,z,y)=>{const f=standing(x,z,y);return f&&!blocked(x,z,f[1])?f:null}
// One step of a walk about the ship. q: {x,z,y} in her frame. False: not a foot moved.
export function pacing(q,dx,dz){
 const n=max(1,ceil(hypot(dx,dz)/.16));let moved=false
 for(let i=0;i<n;i++)for(const [a,b] of [[dx/n,dz/n],[dx/n,0],[0,dz/n]]){
  if(!a&&!b)continue
  const f=free(q.x+a,q.z+b,q.y);if(!f)continue
  q.x+=a;q.z+=b;q.y=f[0];q.level=f[1];moved=true;break
 }
 return moved
}
// Whoever is walking at the foot of a stair, or at a door, and is half a pace to
// one side of it, meant the stair. Returns the step they meant.
const doors=[[main.x,(office.door[0]+office.door[1])/2,'x',Y0],...[saloon.z0,saloon.z1].map(z=>[0,z,'z',Y1]),[0,house.z1,'z',Y2]]
export function meant(q,dx,dz){
 const l=hypot(dx,dz);if(l<1e-5)return [dx,dz]
 const pull=off=>abs(off)<.03||abs(off)>1.05?0:max(-.6*l,min(.6*l,off))
 for(const s of stairs){
  const up=s.head>s.foot?1:-1,c=(s.x0+s.x1)/2
  const along=(q.z-s.foot)*up,run=abs(s.head-s.foot),off=c-q.x
  if(abs(off)>1.06||abs(dz)<.45*l)continue
  const entering=dz*up>0?along>=-1.45&&along<=.4&&abs(q.y-s.y0)<.55:
   along<=run+1.45&&along>=run-.4&&abs(q.y-s.y1)<.55
  const on=along>=0&&along<=run&&abs(off)<(s.x1-s.x0)/2&&abs(q.y-s.y0-(s.y1-s.y0)*along/run)<.18
  if(!entering&&!on)continue
  // Guide a diagonal stride into the opening, then along the flight. Preserve stick speed.
  const side=max(-.8*l,min(.8*l,off))
  return [side,Math.sign(dz)*Math.sqrt(l*l-side*side)]
 }
 for(const [x,z,way,y] of doors){
  if(abs(q.y-y)>.5)continue
  const f=way==='x'?dx:dz,d=way==='x'?x-q.x:z-q.z;if(abs(f)<.6*l||d*f<0&&abs(d)>.3||abs(d)>1.2)continue
  const e=pull(way==='x'?z-q.z:x-q.x);if(e)return way==='x'?[dx,dz+e]:[dx+e,dz]
 }
 return [dx,dz]
}
// Whether there is nothing but water past the rail in this direction. Beside
// the paddle box there is a paddle box.
export function overside(q,dx,dz,reach){
 const l=hypot(dx,dz)||1;if(abs(q.z-wheel.z)<4.9&&abs(dx/l)>.35)return false
 const f=standing(q.x,q.z,q.y+.1,0),level=f&&f[1]%1===0?walls[f[1]]:[]
 for(let d=.08;d<=reach+.001;d+=.04){const x=q.x+dx/l*d,z=q.z+dz/l*d;if(level.some(([a,b,c,e])=>x>a&&x<b&&z>c&&z<e))return false;if(!floors(x,z,0).length&&(abs(x)>half(z)||abs(z)>21.5))return true}
 return false
}
export const toWorld=(s,x,z)=>({x:s.x+x*cos(s.yaw)-z*sin(s.yaw),z:s.z+x*sin(s.yaw)+z*cos(s.yaw)})
export const toShip=(s,x,z)=>{const u=x-s.x,v=z-s.z;return {x:u*cos(s.yaw)+v*sin(s.yaw),z:v*cos(s.yaw)-u*sin(s.yaw)}}
// Where people come aboard, and where the engine-room bell, the captain and the box are.
export const aboard={plank:{x:5.9,z:-7.2},captain:{x:0,z:-8.35},box:{x:-2.5,z:-5.8}}

// How much water there is between her side and something, and how far off her
// port side another ship of beam B is kept on a line.
export const alongside=(s,o)=>{const l=toShip(s,o.x,o.z);return hypot(max(0,abs(l.x)-7.5),max(0,abs(l.z)-23))}
export const lay=B=>-(8.1+B/2)

// Drawn solid geometry of a Thripp steamer in her local frame (bow -z, starboard +x, water 0).
// Open rails, doorways and open windows stay clear so shots stop only on drawn hull, decks, walls and houses.
const openWin=(v,mid,hw,y,sill,head)=>abs(v-mid)<hw&&y>sill&&y<head
export function steamSolid(x,y,z,pad=0){
 const ax=abs(x)
 // Below-deck hull and solid main-deck bulwark ring (open inside the deck).
 if(z>=-23.4-pad&&z<=23+pad&&y>=-1.35-pad){
  const hz=half(z),sz=sheer(z)
  if(ax<=hz+pad){
   if(y<=sz+pad)return true
   if(y<=sz+.65+pad&&(ax>=hz-.14-pad||z>=22.84-pad||z<=-22.5+pad))return true
  }
 }
 // Main deck guard overhang floor slabs (open rails above).
 if(y>=Y0-.3-pad&&y<=Y0+.04+pad&&ax<=guardX+pad&&guards.some(([a,b])=>z>=a-pad&&z<=b+pad))return true
 // Paddle wheel boxes.
 if(ax>=wheel.x0-.12-pad&&ax<=wheel.x1+.12+pad&&y>=Y0-.5-pad&&hypot(y-wheel.y,z-wheel.z)<=wheel.box+.06+pad)return true
 // Promenade and roof deck slabs.
 if(y>=Y1-.26-pad&&y<=Y1+.04+pad&&ax<=prom.x+pad&&z>=prom.z0-pad&&z<=prom.z1+pad)return true
 if(y>=Y2-.26-pad&&y<=Y2+.04+pad&&ax<=roof.x+pad&&z>=roof.z0-pad&&z<=roof.z1+pad)return true
 // Main deck house: solid freight/engine aft of office; walled office forward with starboard door and open windows.
 if(y>=Y0&&y<=Y1-.16+pad){
  if(ax<=main.x+pad&&z>=office.z1-pad&&z<=main.z1+pad)return true
  if(z>=main.z0-.08-pad&&z<=office.z1+pad&&ax<=main.x+.08+pad){
   if(abs(z-main.z0)<=.08+pad&&ax<=main.x+pad){
    const open=openWin(x,0,.4,y,Y0+.85,Y0+2.2)||openWin(x,1.93,.4,y,Y0+.85,Y0+2.2)
    if(!open)return true
   }
   if(abs(x+main.x)<=.08+pad&&z>=main.z0&&z<=office.z1){
    if(!openWin(z,-9,.4,y,Y0+.85,Y0+2.2))return true
   }
   if(abs(x-main.x)<=.08+pad&&z>=main.z0&&z<=office.z1){
    const inDoor=z>office.door[0]&&z<office.door[1]&&y<Y0+2.12
    if(!inDoor)return true
   }
  }
 }
 // Promenade saloon: side walls with 11 open windows, end walls with centre doorway and 2 flank windows, engine trunk and stacks.
 if(y>=Y1&&y<=Y2-.16+pad){
  if(ax<=.85+pad&&abs(z)<=1.35+pad)return true
  if(stacks.some(([sx,sz])=>hypot(x-sx,z-sz)<=stackR+pad))return true
  const E=saloon.z1-saloon.z0
  if(abs(ax-saloon.x)<=.08+pad&&z>=saloon.z0-pad&&z<=saloon.z1+pad){
   let open=false
   if(y>Y1+.72&&y<Y1+2.2){
    const i=Math.floor((z-saloon.z0)/E*11)
    if(i>=0&&i<11&&abs(z-(saloon.z0+E*(i+.5)/11))<.56)open=true
   }
   if(!open)return true
  }
  if((abs(z-saloon.z0)<=.08+pad||abs(z-saloon.z1)<=.08+pad)&&ax<=saloon.x+pad){
   const open=ax<saloon.door&&y<Y1+2.2||openWin(ax,1.9,.475,y,Y1+.72,Y1+2.2)
   if(!open)return true
  }
 }
 // Roof deck: wheelhouse (open windows and aft doorway), wheelhouse cap, funnels, skylight, lifeboats.
 if(y>=Y2){
  const mid=(house.z0+house.z1)/2
  if(y<=Y2+2.5+pad&&z>=house.z0-.08-pad&&z<=house.z1+.08+pad&&ax<=house.x+.08+pad){
   if(abs(z-house.z0)<=.08+pad&&ax<=house.x+pad){
    const open=y>Y2+.95&&y<Y2+2.15&&(abs(x)<.44||abs(ax-1)<.44)
    if(!open)return true
   }
   if(abs(z-house.z1)<=.08+pad&&ax<=house.x+pad){
    const open=ax<house.door&&y<Y2+2.1||openWin(ax,1.02,.31,y,Y2+.95,Y2+2.15)
    if(!open)return true
   }
   if(abs(ax-house.x)<=.08+pad&&z>=house.z0&&z<=house.z1){
    const open=openWin(abs(z-mid),.66,.525,y,Y2+.95,Y2+2.15)
    if(!open)return true
   }
  }
  if(y>Y2+2.5&&y<=Y2+3.45+pad&&ax<=house.x+.35+pad&&z>=house.z0-.35-pad&&z<=house.z1+.35+pad)return true
  if(y<=Y2+7.6+pad&&stacks.some(([sx,sz])=>hypot(x-sx,z-sz)<=.68+pad))return true
  if(y<=Y2+.86+pad&&ax<=.85+pad&&z>=6.5-pad&&z<=10.7+pad)return true
  if(y>=Y2+.4-pad&&y<=Y2+1.25+pad&&ax>=2.73-pad&&ax<=4.37+pad&&z>=3.55-pad&&z<=8.45+pad)return true
 }
 return false
}
export function steamHit(a,b,s,pad=0){
 const la=toShip(s,a.x,a.z),lb=toShip(s,b.x,b.z)
 const ay=(a.y||0)-(s.y||0),by=(b.y||0)-(s.y||0)
 const dx=lb.x-la.x,dy=by-ay,dz=lb.z-la.z
 let near=0,far=1
 for(const [v,step,lo,hi] of [[la.x,dx,-7.45-pad,7.45+pad],[la.z,dz,-23.9-pad,23.1+pad],[ay,dy,-1.35-pad,Y2+8.15+pad]]){
  if(abs(step)<1e-6){if(v<lo||v>hi)return null;continue}
  const u=(lo-v)/step,w=(hi-v)/step
  near=max(near,min(u,w));far=min(far,max(u,w))
  if(near>far)return null
 }
 const len=hypot(dx,dy,dz)
 if(len<1e-4)return steamSolid(la.x,ay,la.z,pad)?0:null
 const step=.08/len,start=max(near,.05/len)
 let prev=start
 for(let t=start;t<=far+1e-7;t=min(far,t+step)){
  if(steamSolid(la.x+dx*t,ay+dy*t,la.z+dz*t,pad)){
   let lo=prev,hi=t
   for(let i=0;i<5;i++){const m=(lo+hi)*.5;if(steamSolid(la.x+dx*m,ay+dy*m,la.z+dz*m,pad))hi=m;else lo=m}
   return hi
  }
  prev=t
  if(t>=far)break
 }
 return null
}
