import {display} from './portsMarket.js'
// What stands in the water beside each harbour's quay: boathouses, a pond of
// logs, houses on legs, a gun platform, a market of boats. Where one may walk
// among them comes from shared/fronts.js; everything here is drawn to that.
import {sides,soot,oak,honey,iron,brass,lime,granite,gilt,tau} from './portsMason.js'
import {flag,banner,roof,light} from './portsStreet.js'
import {builders} from './peoples/index.js'
import {founders} from '../shared/peoples.js'
import {strap} from './portsIronwork.js'
import {bell,clockFace} from './portsTrades.js'
import {plant} from './portsGreens.js'
import {prop,deck,scour,wetPile} from './portsQuay.js'
import {lathe,band} from './timbers.js'
import {hang,turns} from './cordage.js'
import {openBoat,oar} from './boatwright.js'
import {streetRandom} from '../shared/streets.js'
import {lights,mole,low} from '../shared/fronts.js'
const {PI,sin,cos,min,max,hypot,ceil,floor,round,abs,atan2,sqrt}=Math
const dark=0x5b4536,weed=0x3a3a2c,marble=0xd6cdbf,shake=0x8a7560
const board=[0x9d7e5b,0x8e7155,0x977758,0xaa8d6b,0x9e8266]
const pick=(l,r)=>l[floor(r()*l.length)%l.length]

// ---- Under foot -------------------------------------------------------------
// lake is where the water stands in the frame it is drawn in.
function pile(b,x,z,top,bottom,r=.15,lake=0){
 wetPile(b,x,z,bottom,top,r*1.06,r,oak,lake)
}
// Boards across x, one after another from the front to the back, rising by h.
function planks(b,w,d,h,rng,stock=board,wide=.3){
 const n=max(1,ceil(d/wide)),v=d/n
 for(let i=0;i<n;i++){
  const u=d/2-(i+.5)*v,a=rng()*2,t=rng()*2,j=w/(2.7+rng()*.8),k=.16+rng()*.09
  b.box('oak',pick(stock,rng),(rng()-.5)*.06,h*(i+.5)/n-.115,u,w+.05*cos(i*23),.115,v-.016,.8,[a,t,a+j,t,a+j,t+k,a,t+k])
 }
}
// The masons laid the brick over the sound tops of the old foundation.
// Keep its stepped outline on the same slope as the wall, returning to
// the height of the corner stone at either end. Carry the brick courses
// straight through each change of footing.
function brickFoot(b,W,D,bottom,o,colour,seed){
 const rand=streetRandom(seed),height=(h)=>max(bottom,min(-.36,h-b.y))
 const point=(u,y)=>{
  const t=o*y/bottom
  return [u*(1+t/W),y,D+t]
 }
 for(let u=-W;u<W;){
  const v=W-u<3.4?W:u+1.12+rand()*1.91
  const foot=height(u===-W||v===W?.81:.56+floor(rand()*4)*.19)
  const l=point(u,foot),r=point(v,foot)
  const tone=rand()<.48?0x96887b:0xaca092
  b.face('granite',tone,point(u,bottom),point(v,bottom),r,l,.61)
  const a=(u+W)/2.6,t=(v+W)/2.6,h=-foot/2.6
  b.face('brick',colour,l,r,[v,0,D],[u,0,D],.48,[a,-h,t,-h,t,0,a,0])
  u=v
 }
}

// Masonry standing in the lake, its foot spread and its face wet to the knee.
function wall(b,w,d,bottom,stone,colour,stage,{trim=lime,top=['pave',0xd2c1a9]}={}){
 const o=.42
 if(!stage){
  for(let k=0;k<4;k++){
   const m=b.at(0,0,0,k*PI/2),W=(k%2?d:w)/2,D=(k%2?w:d)/2
   if(stone==='brick'&&bottom<-.36)brickFoot(m,W,D,bottom,o,colour,floor(b.x*317+b.z*23)+k*941)
   else m.face(stone,colour,[-W-o,bottom,D+o],[W+o,bottom,D+o],[W,0,D],[-W,0,D],.58)
  }
  b.face(top[0],top[1],[-w/2,0,d/2],[w/2,0,d/2],[w/2,0,-d/2],[-w/2,0,-d/2])
 }else if(stage===1)for(let k=0;k<4;k++){
  const m=b.at(0,0,0,k*PI/2),W=k%2?d:w,D=(k%2?w:d)/2
  m.box(stone,trim,0,-.3,D-.06,W+.12,.3+(k%2?.012:.022),.4)
 }
}
function drum(b,r,bottom,stone,colour,stage,{trim=lime,top=['pave',0xd2c1a9],n=28}={}){
 if(!stage){b.round(stone,colour,0,bottom,0,r+.5,-bottom-.02,r,n,false,.5);b.round(top[0],top[1],0,-.03,0,r-.05,.03,r-.05,n)}
 else if(stage===1)lathe(stone==='marble'?large(b):b,stone,trim,0,0,0,[[r+.1,-.34],[r+.12,-.02],[r+.08,.02],[r-.36,.022],[r-.38,-.02]],n)
}
// One of the walks a harbour's own survey has laid over the water.
export function walkway(b,p,stage,d,l){
 const {w,d:len,y,end,kind}=p,base=p.bottom-y
 if(kind==='none')return
 if(p.cross)return walkway(b.at(0,0,0,-p.cross*PI/2),{...p,w:len,d:w,cross:0},stage,d,l)
 const rise=end-y,rng=streetRandom(floor(abs(p.x)*97+p.z*13)+77)
 const stock=l.port.id==='veil'||l.port.id==='tarn'?[0x836b54,0x7b6e5d,0x8f7862,0x96856e,0x9d8466]:board
 if(kind==='marble'&&rise){
  // Broad steps going down into the lake, and on for a while underneath it.
  const n=ceil(rise/.17),run=len/n
  if(!stage){b.face('marble',marble,[-w/2,-.12,len/2],[w/2,-.12,len/2],[w/2,rise-.12,-len/2],[-w/2,rise-.12,-len/2]);b.panel('marble',0xcfc6b4,0,base,len/2,w,-base,.4)}
  else if(stage===1)for(let i=0;i<n;i++){
   const h=rise*(i+.5)/n,a=rng(),t=rng(),z=len/2-i*run
   const tint=pick([0xbcb2a3,0xc8bfaf,0xcfc3b1,0xc0b8ab],rng)
   b.box('marble',tint,0,h-.3,z-run/2,w,.3,run-.004,.7,[a,t,a+w/4.7,t,a+w/4.7,t+run/4.7,a,t+run/4.7])
   if(y+h>.1)b.box('marble',0xd1c8b5,0,h-.05,z,w,.056,.06)
  }
  return
 }
 if(kind==='wall'||kind==='steps'&&d.port.id==='ash'){
  if(rise)return kind==='steps'?stair(b,p,stage,rng):deck(b,{...p,type:'stairs',breakwater:null},stage,d)
 }
 if(p.round){
  const r=w/2
  if(kind==='plank'){
   if(!stage){
    b.round('oak',soot,0,-.34,0,r-.12,.22,r-.12,30);const n=ceil(tau*r/2.3)
    for(let i=0;i<n;i++){const a=(i+.5)*tau/n;pile(b,(r-.3)*sin(a),(r-.3)*cos(a),-.1,base,.15,-y)}
   }else if(stage===1){
    const n=ceil(w/.3),v=w/n
    for(let i=0;i<n;i++){const z=r-(i+.5)*v,h=sqrt(max(.02,r*r-(abs(z)+v*.25)**2)),a=rng()*2,t=rng()*2,j=h/1.5,k=.18;b.box('oak',pick(stock,rng),0,-.115,z,h*2,.115,v-.016,.8,[a,t,a+j,t,a+j,t+k,a,t+k])}
   }
  }else if(kind==='marble')drum(b,r,base,'marble',marble,stage,{top:['marble',0xcac2b3]})
  else{
   drum(b,r,base,'granite',0xb9aca1,stage)
   if(stage===1&&p.bottom<0&&y>.5){
    const n=ceil(tau*r/2.2),toe=r+.5*y/-base
    for(let i=0;i<n;i+=2){
     const a=tau*i/n
     scour(b.at(toe*sin(a),-y,toe*cos(a),a),tau*r/n,d.seed+i*97)
    }
   }
  }
  return
 }
 if(kind==='raft'){
  // Trunks for floats, lashed under the boards.
  if(w>len)return walkway(b.at(0,0,0,PI/2),{...p,w:len,d:w},stage,d,l)
  if(!stage){
   const n=max(2,round(w/.85));for(let i=0;i<n;i++){const x=(i-(n-1)/2)*(w-.6)/(n-1);b.tube('bark',0x8d7a66,[[x,.02-y,len/2-.1],[x,.02-y,-len/2+.1]],.3,9)}
   b.box('oak',dark,0,-.3,0,w-.24,.18,len-.2,.6)
  }else if(stage===1){planks(b,w,len,0,rng,stock,.27);for(const f of sides)b.box('oak',dark,f*(w/2-.05),-.02,0,.1,.09,len)}
  return
 }
 if(kind==='boom'){
  // Two logs chained side by side. The town's children can run along it.
  if(w>len)return walkway(b.at(0,0,0,PI/2),{...p,w:len,d:w},stage,d,l)
  if(!stage)for(const f of sides)b.tube('bark',f>0?0xa08a70:0x8f7a62,[[f*.27,-.27,len/2+.3],[f*.27,-.27,0],[f*.27,-.27,-len/2-.3]],.27,10)
  else if(stage===1)for(let z=-len/2+.9;z<len/2;z+=2.4)b.box('oak',honey,0,-.03,z,1.06,.045,.2),b.tube('plain',iron,turns(0,-.27,z+.9,.01,.01,1).map((_,i,a)=>{const t=i/(a.length-1)*tau;return [.58*sin(t)*1.02,-.27+.3*cos(t),z+.9]}),.017,5)
  return
 }
 if(kind==='trestle'){
  if(!stage){
   b.box('oak',soot,0,-.42,0,w,.3,len);const W=w>len,n=ceil((W?w:len)/3.9)
   for(let i=0;i<=n;i++){
    const t=(i/n-.5)*((W?w:len)-.5),m=W?b.at(t,0,0,PI/2):b.at(0,0,t),h=(W?len:w)/2
    for(const f of sides){m.beam('oak',oak,[f*(h-.3),-.4,0],[f*(h+.75),.2-y,0],.3,.3);m.beam('oak',weed,[f*(h+.7),.35-y,0],[f*(h+1.2),base,0],.31,.31);m.beam('oak',soot,[f*(h-.2),-.6,.1],[-f*(h+.55),.7-y,.1],.14,.2)}
    m.beam('oak',soot,[-h-.4,-(y*.5),0],[h+.4,-(y*.5),0],.2,.24)
   }
  }else if(stage===1){const W=w>len;planks(W?b.at(0,0,0,PI/2):b,W?len:w,W?w:len,0,rng,stock,.28)}
  return
 }
 if(kind==='slip'){
  if(!stage){
   b.face('oak',soot,[-w/2,-.08,len/2],[w/2,-.08,len/2],[w/2,rise-.08,-len/2],[-w/2,rise-.08,-len/2])
   for(const f of [-1,0,1]){b.beam('oak',dark,[f*(w/2-.3),-.4,len/2],[f*(w/2-.3),rise-.4,-len/2],.34,.4);for(let i=0;i<6;i++){const t=i/5.2,z=len/2-t*len;pile(b,f*(w/2-.3),z,rise*t-.4,base+min(0,rise*t),.17,-y)}}
  }else if(stage===1){planks(b,w,len,rise,rng,[0x7d6a55,0x86735c,0x73614f,0x8f7a61],.42);for(const f of sides)b.beam('oak',0x6b4a2f,[f*1.1,.1,len/2-.4],[f*1.1,rise+.1,-len/2+.6],.34,.2)}
  return
 }
 if(kind==='mole'||kind==='wall'||kind==='brick'||kind==='marble'){
  const [m,c,o]=kind==='brick'?['brick',0xb06a4c,{trim:0xc58a62,top:['brick',0x9c5f46]}]:kind==='marble'?['marble',marble,{top:['marble',0xcac2b3]}]:['granite',0xb9aca1,{}]
  // The wall flares towards its foot. Seat the stones at the wash
  // rather than projecting them from the dry coping above it.
  if(stage===1&&p.bottom<0&&y>.5&&kind!=='marble'){
   const toe=.42*y/-base
   scour(b.at(0,-y,len/2+toe),w,d.seed+floor(p.x*17))
   if(kind==='brick')for(const f of sides)scour(b.at(f*(w/2+toe),-y,0,f*PI/2),len,d.seed+f)
  }
  return wall(b,w,len,base,m,c,stage,o)
 }
 if(kind==='causeway'||kind==='isle')return
 // Everything else is boards on piles.
 if(!rise&&w>len*1.15)return walkway(b.at(0,0,0,PI/2),{...p,w:len,d:w},stage,d,l)
 const z=len/2
 if(!stage){
  b.face('oak',soot,[-w/2,-.12,z],[w/2,-.12,z],[w/2,rise-.12,-z],[-w/2,rise-.12,-z])
  for(const f of sides)b.beam('oak',dark,[f*(w/2-.14),-.3,z],[f*(w/2-.14),rise-.3,-z],.2,.32)
  for(const e of sides)b.beam('oak',dark,[-w/2+.05,(e>0?0:rise)-.3,e*(z-.1)],[w/2-.05,(e>0?0:rise)-.3,e*(z-.1)],.18,.3)
  const n=max(1,round(len/2.9)),m=max(1,round(w/3.6))
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   if(i&&i<n&&j&&j<m)continue
   const u=z-.25-i*(len-.5)/n,h=rise*(z-u)/len;pile(b,(j/m-.5)*(w-.44),u,h-.16,base,.15,-y)
   if(!j&&len>3)b.beam('oak',soot,[-w/2+.2,h-.32,u],[w/2-.2,h-1.05,u],.1,.16)
  }
 }else if(stage===1){planks(b,w,len,rise,rng,stock);if(rise)for(const f of sides)b.beam('oak',honey,[f*(w/2-.06),.05,z],[f*(w/2-.06),rise+.05,-z],.1,.1)}
}
// Open wooden stairs with a rail to hold.
function stair(b,p,stage,rng){
 const {w,d:len,y,end}=p,rise=end-y,z=len/2,n=ceil(rise/.17),slope=rise/len
 if(!stage){
  for(const f of sides)b.beam('oak',dark,[f*(w/2-.08),-.3,z],[f*(w/2-.08),rise-.3,-z],.16,.42)
  for(let i=1;i<4;i++){const u=z-i*len/4,h=rise*i/4;for(const f of sides)pile(b,f*(w/2-.1),u,h-.3,p.bottom-y,.15,-y)}
 }else if(stage===1){
  for(let i=0;i<n;i++)b.box('oak',pick(board,rng),0,rise*(i+.5)/n-.03,z-(i+.5)*len/n,w-.12,.06,len/n+.05)
  for(const f of sides){for(let i=0;i<=5;i++){const u=z-.1-i*(len-.2)/5;b.box('oak',oak,f*(w/2+.02),rise*(z-u)/len-.2,u,.11,1.2,.11)}for(const h of [.55,1])b.beam('oak',honey,[f*(w/2+.02),h,z],[f*(w/2+.02),rise+h,-z],.09,.1)}
 }
 void slope
}

const tint=(c,k)=>{const f=s=>min(255,round((c>>s&255)*k/4)*4)<<s;return f(16)|f(8)|f(0)}
// Dressed stone at its own size, for turned work.
const large=b=>{const q=Object.create(b);q.vertex=(m,c,p,n,u,v,s)=>b.vertex(m,c,p,n,u/4.7,v/4.7,s);return q}
// ---- Carpentry and masonry --------------------------------------------------
// A log crib: courses laid crosswise, filled with stone, for a house to sit on.
function crib(b,w,d,top,bottom,stage){
 if(stage)return
 b.box('granite',0x958e84,0,bottom,0,w-.5,top-bottom-.06,d-.5,.5)
 for(let j=0,y=top-.17;y>-1.1;j++,y-=.31)for(const f of sides)
  j%2?b.tube(y<.25?'oak':'bark',y<.25?weed:0x9a8468,[[-w/2-.18,y,f*(d/2-.15)],[w/2+.18,y,f*(d/2-.15)]],.17,8):b.tube(y<.25?'oak':'bark',y<.25?weed:0x8c775d,[[f*(w/2-.15),y,-d/2-.18],[f*(w/2-.15),y,d/2+.18]],.17,8)
}
// Four walls and two gables, painted, with the ridge running away from the lake.
function shed(b,stage,{w,d,h,rise,wall=0xe6dcc2,trim=0xf2ead6,tile=0x5b4a40,mat='lime',step=.4,edge=true}){
 if(!stage){
  for(let k=0;k<4;k++)b.at(0,0,0,k*PI/2).panel(mat,wall,0,0,(k%2?w:d)/2,k%2?d:w,h,.72)
  for(const f of sides)b.at(0,0,0,f>0?0:PI).face(mat,wall,[-w/2,h,d/2],[w/2,h,d/2],[0,h+rise,d/2],null)
  roof(b,h,w,d,rise,tile)
 }else if(stage===1){
  // Upright boards with a batten over every joint, no two painted on the same day.
  const rng=streetRandom(floor(w*731+d*97+h*53)+wall%997),wood=mat==='oak'
  for(let k=0;k<4;k++){
   const m=b.at(0,0,0,k*PI/2),W=k%2?d:w,D=(k%2?w:d)/2,n=round(W/step),top=x=>k%2?h:h+rise*max(0,1-abs(x)*2/W)-.05
   for(let i=0;i<n;i++){
    const x0=(i/n-.5)*W,x1=((i+1)/n-.5)*W,z=D+.014,a=rng()*3,t=rng()*3,len=wood?1.5:9,wide=wood?.23:.09,c=tint(wall,.86+.24*rng()),peak=!(k%2)&&x0<-.01&&x1>.01
    m.face(mat,c,[x0,0,z],[x1,0,z],[x1,top(x1),z],[x0,top(x0),z],.86,[a,t,a,t+wide,a+top(x1)/len,t+wide,a+top(x0)/len,t]);if(peak)m.face(mat,c,[x0,top(x0),z],[x1,top(x1),z],[0,top(0),z],null)
    if(i)m.box(mat,tint(wall,.94),x0,.12,D+.012,.055,top(x0)-.12,.034)
   }
   m.box(mat,trim,0,0,D+.02,W+.1,.16,.07)
   if(edge)for(const f of sides)m.box(mat,trim,f*(W/2-.06),.1,D+.02,.15,h-.1,.06)
  }
  for(const f of sides)for(const s of sides)b.beam(mat,trim,[s*(w/2+.46),h-.06,f*(d/2+.62)],[0,h+rise-.02,f*(d/2+.62)],.06,.24)
 }
}
// Two leaves in a painted frame, braced on the outside.
function doors(b,x,z,w,h,colour,trim,stage){
 if(stage!==1)return
 b.box('lime',trim,x,0,z+.02,w+.34,h+.17,.05)
 for(const f of sides){
  const c=x+f*w/4,W=w/2-.03;b.box('lime',colour,c,.04,z+.06,W,h-.06,.06)
  for(let i=1;i<4;i++)b.box('plain',0x2a211c,c+(i/4-.5)*W,.06,z+.092,.014,h-.1,.004)
  for(const y of [.2,h*.5,h-.28])b.box('lime',trim,c,y,z+.1,W-.06,.15,.03)
  for(const y of [.22,h-.26])strap(b,x+f*(w/2-.04),y+.05,z+.125,W*.7,-f)
  b.beam('lime',trim,[c-f*(W/2-.1),.36,z+.1],[c+f*(W/2-.1),h*.5,z+.1],.03,.13);b.beam('lime',trim,[c-f*(W/2-.1),h*.5+.15,z+.1],[c+f*(W/2-.1),h-.28,z+.1],.03,.13)
 }
}
// A boat from the one set of lines, in the town's own timber; over turns it on
// its face, as they lie on a dock when nobody wants them.
function hull(b,x,y,z,a,o,over=false){
 const m=b.at(x,y,z,a),q=Object.create(m),as=n=>n==='hull'||n==='deck'?'oak':n,t=p=>over?[-p[0],-p[1],p[2]]:p
 q.vertex=(k,c,p,n,u,v,s)=>m.vertex(as(k),c,t(p),t(n),u,v,s)
 q.link=(k,...i)=>m.link(as(k),...i)
 q.face=(k,c,A,B,C,D,s,uv)=>m.face(as(k),c,t(A),t(B),t(C),D&&t(D),s,uv)
 return openBoat(q,o)
}
const skiff=(paint,trim=0)=>({L:4.5,B:1.4,D:.22,F:.42,rise:.26,stern:.62,strakes:5,paint,trim,bench:[[-.35,.3],[.1,.3],[.62,.32]]})
function smoke(b,x,y,z,r=.4){b.effect('smoke',x,y,z,r,.3)}
const barrel=(b,x,y,z,k=1)=>b.put('barrel',x,y,z,x*7+z*3,k)
// Sawn boards in stick, so that the air gets through.
function lumber(b,x,y,z,w,d,h,rng,stage){
 const n=round(h/.16),m=b.at(x,y,z)
 if(!stage)m.box('oak',dark,0,0,0,w-.3,h-.06,d-.2)
 else if(stage===1)for(let i=0;i<n;i++){
  const c=round(d/.34),v=d/c;for(let j=0;j<c;j++)m.box('oak',pick([0xe0c08f,0xd6b27e,0xc9a878,0xe6cda0,0xbf9c6c],rng),(rng()-.5)*.24,i*.16+.05,(j+.5)*v-d/2,w,.075,v-.02,.85)
  for(const f of [-1,0,1])m.box('oak',oak,f*(w/2-.35),i*.16,0,.09,.05,d)
 }
}
const post=(b,x,z,h,r=.09,y=0,c=oak)=>lathe(b,'oak',c,x,y,z,[[r*1.2,0],[r,.12],[r*.92,h-.06],[0,h]],10)
// A lamp on the end of a bent iron, on a post.
const lantern=(b,x,y,z,dir=1,stage=1)=>prop(b.at(x,y,z),{type:'lamp',x:-dir,z:0,seed:1},null,stage)

// ---- The harbours -----------------------------------------------------------
const make={
 boathouses(b,p,l,s,d,U,bed){
  const paint=[0xa5402c,0xe0b04c,0x3f7290,0xe9e0c8,0x5d8257],doorway=[0xf0e4c8,0x7b3226,0xf0e4c8,0x2f5f74,0xf0e4c8],tile=[0x4a4442,0x59463c,0x4a4442,0x6d3527,0x59463c]
  for(const [i,u] of p.at.entries()){
   const x=U(u),m=b.at(x,low,-.75),trim=i===3?0x3c6478:0xf4ecd8,rng=streetRandom(i*77+5),tall=i%2?.35:0
   crib(b.at(x,0,-.75),5,7.4,low,bed(u,-.75)-1.4,s)
   shed(m,s,{w:5,d:7.4,h:2.95+tall,rise:1.95,wall:paint[i],trim,tile:tile[i]})
   if(i===2){
    // One of them is open, with somebody's boat half out of it.
    if(s===0)m.box('plain',0x17110d,0,.02,3.62,3.1,2.6,.2)
    if(s===1){m.box('lime',trim,0,2.6,3.74,3.5,.2,.1);for(const f of sides){m.box('lime',trim,f*1.65,0,3.74,.2,2.7,.1);const g=m.at(f*1.62,0,3.76,-f*1.95);g.box('lime',0x8fb0bd,f*-.76,.03,.02,1.5,2.5,.07);for(const y of [.2,2.2])g.box('lime',trim,f*-.76,y,.07,1.44,.14,.03)}
     for(const f of sides)m.box('oak',dark,f*.42,.01,4.9,.12,.16,3.4);hull(m,0,.4,4.2,PI,skiff(0xa5402c,0xf0e4c8))}
   }else doors(m,0,3.7,3.1,2.55,doorway[i],trim,s)
   if(s===1){
    // The gable: a round light, crossed oars or a loft door.
    if(i%2){m.box('lime',trim,0,3.3+tall,3.73,1.05,1.15,.05);light(m,0,3.42+tall,3.76,.74,.88,i===1,1);light(m,0,3.42+tall,3.76,.74,.88,i===1,2)}
    else{const q=m.at(0,3.72,3.78);oar(q,[-1.05,-.62,0],[1.05,.72,.02],{flat:[0,0,1],r:.03,wide:.1});oar(q,[1.05,-.62,.05],[-1.05,.72,.07],{flat:[0,0,1],r:.03,wide:.1});b.put('buoy',x,low+3.62,-.75+3.9,0,.62)}
    for(const f of sides){light(m.at(f*2.5,0,0,f*PI/2),-.9,1.1,.02,.8,.95,f>0&&i%2===0,1);light(m.at(f*2.5,0,0,f*PI/2),-.9,1.1,.02,.8,.95,f>0&&i%2===0,2)}
    b.lamp(x+1.95,low+2.72,3.12,1.05,{glow:3.6})
   }
   if(s===2){
    const k=i%3;if(k===0){m.put('netheap',-1.95,0,4.25,i,.72);m.put('trap',2,0,4.25,1+i,.85)}else if(k===1){m.put('barrel',2.05,0,4.2,i,.95);m.put('coil',-2,0,4.3,2,.8)}else{m.put('fishbasket',2.1,0,4.35,1,1.1);m.put('bucket',-2.15,0,4.2,0,.9)}
    plant(m,[0,2,5,8,4][i],-2.35,.0,4.05,.55,.7,rng()*3)
   }
  }
  const y=low
  if(s===1){
   hull(b,U(p.at[0]),y+.62,5.75,PI/2+.05,skiff(0x3f7290),true);hull(b,U(p.at[3]+.4),y+.62,5.7,PI/2-.06,skiff(0xe0b04c),true)
   for(const u of [p.at[0]-1.1,p.at[0]+1.1,p.at[3]-.8,p.at[3]+1.6])b.box('oak',dark,U(u),y,5.7,.12,.14,1.3)
   for(const u of [p.at[1]+3,p.at[3]+3]){lantern(b,U(u+.85),y,16.9,1);b.put('buoy',U(u-.86),y+.6,16.8,1,.8)}
   for(let i=0;i<4;i++)post(b,U(p.at[i]+3),6.42,.62,.11,y)
  }
  // The end of the boards: somewhere to sit, and a flag to say whose they are.
  const e=p.end
  if(!s)flag(b,U(e+2.6),y,4.9,6.4,2.5,l.dye)
  if(s===1){b.put('bench',U(e),y,7.9,PI,1.25);b.seat(U(e),y+.5,7.75,0,1.3,'bench');b.put('gull',U(e+2.6),y+6.6,4.9,1,1)}
  if(s===2){b.put('fishbasket',U(e-1.4),y,7.4,.6,1);b.put('coil',U(e+1.9),y,2.6,0,.8);b.put('stool',U(e+1.5),y,7,0,1)}
 },
 boom(b,p,l,s){
  const rng=streetRandom(p.seed),{L,from:a,to:B,c}=p,y=low
  lumber(b,U0(p,L+3),y,-1,4.2,2.3,1.9,rng,s);lumber(b,U0(p,L+8.6),y,-1,4.2,2.3,1.35,rng,s);lumber(b,U0(p,L+8.9),y+1.42,-1.1,3.6,1.6,.6,rng,s)
  if(!s){
   // The pond. The logs lie as the wind has pushed them.
   for(let z=12.6;z<c-.5;z+=.68)for(let u=a+1.6+rng()*2;u<B-3;){
    const n=3.6+rng()*3.4;if(u+n>B-1.5)break
    const open=hypot(u+n/2-(a+7),(z-15.5)*1.3)<3.4&&rng()<.8,t=(rng()-.5)*.07,r=.19+rng()*.1
    if(!open&&rng()<.86)b.tube('bark',pick([0x9b856c,0x8d775f,0xa8927a,0x7f6b56],rng),[[U0(p,u),.02+r*.2,z+t*n/2],[U0(p,u+n/2),.03+r*.2,z],[U0(p,u+n),.02+r*.2,z-t*n/2]],r,8)
    u+=n+.35+rng()*1.4
   }
   // The slide that takes them up to the saw.
   const x=U0(p,L+5.8);for(const f of sides){b.beam('oak',dark,[x+f*.55,-.5,16.6],[x+f*.55,y+1,7.6],.2,.26);for(const [z,h] of [[14.4,.1],[11.6,.85],[9,1.55]])pile(b,x+f*.55,z,h,-4,.12)}
   b.tube('bark',0xa8927a,[[x,.42,14.9],[x,1.55,10.2]],.25,9)
   const m=b.at(U0(p,B-1.1),.34,5.9);shed(m,0,{w:2.9,d:2.7,h:2.1,rise:1.05,wall:0x8f7a5e,mat:'oak',tile:shake});m.round('plain',iron,.8,2.4,-.5,.09,1.5,.09,8)
  }
  if(s===1){
   const x=U0(p,L+5.8);for(let i=0;i<15;i++){const t=i/14;b.box('oak',honey,x,-.42+t*(y+1.36),16.2-t*8.4,1,.07,.16)}
   const m=b.at(U0(p,B-1.1),.34,5.9);shed(m,1,{w:2.9,d:2.7,h:2.1,rise:1.05,wall:0x8f7a5e,trim:0xb7472f,mat:'oak'});m.box('oak',0xb7472f,0,0,1.36,.92,1.86,.06);light(m.at(p.f*-1.45,0,0,-p.f*PI/2),0,1,.02,.6,.6,true,1);smoke(m,.8,4,-.5,.22);b.lamp(U0(p,B-1.1),2.42,7.55,.95,{glow:3.4})
   for(let i=0;i<4;i++)b.tube('oak',0xc7a67c,[[U0(p,L+1.1+i*.16),y,.7+i*.05],[U0(p,L+1.6+i*.13),y+2.5,.24]],.022,6)
   for(const [u,z] of [[L+3.2,6],[L+4,6.9]])b.put('stump',U0(p,u),y,z,u,.7);b.put('axe',U0(p,L+3.2),y+.45,6,1,1.1,null,.5);b.put('woodpile',U0(p,L+3.6),y,5.6,.5,1.1)
   lantern(b,U0(p,L+11.9),y,7.7,-1);lantern(b,U0(p,L+.5),y,6,1)
  }
  if(s===2){b.put('saw',U0(p,L+3.9),y+.45,6.8,1,1.4);b.put('coil',U0(p,L+10.6),y,1.2,0,.9);b.put('bucket',U0(p,B-2.6),.36,7.9,0,.9);b.put('gull',U0(p,a+.5),.18,c-4,2,.95);b.put('gull',U0(p,B-8),.18,c+.5,4,.95);b.put('sack',U0(p,L+6.1),y,6.6,.4,.8)}
 },
 stilts(b,p,l,s){
  const y=low,cloth=[0x4a9a88,0xc98a3a,0x8a4a6e,0x3f6f96]
  for(const [i,[u,z]] of p.huts.entries()){
   const x=U0(p,u+.5),Z=z-.7,m=b.at(x,y,Z),rng=streetRandom(i*31+9),h=2.05,front=.5*(i%2?-1:1)
   if(!s){
    m.round('lime',[0xd8bf8b,0xcdb07a,0xdcc796,0xc7ab7a][i],0,0,0,1.86,h,1.82,14,false,.6)
    // Reed, a skirt at a time, each thicker than the one it hangs from.
    for(const [r,t,a,q] of [[2.72,1.9,1.55,1.15],[2.1,1.35,2.45,1.0],[1.45,.62,3.3,.95],[.72,.02,4.1,.75]])lathe(m,'oak',[0xb98f52,0xad8449,0xc39a5e,0xa57c43][(i+floor(a))%4],0,0,0,[[t+.1,a+.1],[r,a-.12],[r+.05,a],[t,a+q]],16)
    m.round('oak',oak,0,4.5,0,.05,1.05,.03,7)
    if(i%2)m.round('oak',0x8f6a3a,0,4.75,0,.02,.4,.16,8);else flag(m,0,4.4,0,1.3,1,cloth[i])
   }
   if(s===1){
    const g=m.at(0,0,0,front);g.box('oak',dark,0,0,1.8,1.12,1.86,.12);g.box('plain',0x1b130e,0,.02,1.83,.86,1.7,.12)
    for(const f of sides){const c=[];for(let k=0;k<=5;k++)c.push(k/5);band(g,'canvas',5,(j,e)=>{const t=c[j],k=f*(.44-.26*sin(t*PI*.5)*(e?1:.35));return [[e?f*.44:k,1.66-1.5*t,1.92+.03*sin(j*2+f)],[0,.1,1],e*.4,t*1.4,cloth[(i+1)%4],1]})}
    for(const e of [.5,1.35])for(let k=0;k<18;k++){const a=(k+.5)*tau/18,q=1.88;if(abs(atan2(sin(a-front),cos(a-front)))<.36)continue;m.at(q*sin(a),e,q*cos(a),a).box('oak',0x9a7a4a,0,0,0,.66,.05,.03)}
    for(let k=0;k<8;k++){const a=front+.55+k*(tau-1.1)/7;m.box('oak',oak,1.9*sin(a),0,1.9*cos(a),.09,h,.09)}
    light(m.at(1.86*sin(front+1.35),0,1.86*cos(front+1.35),front+1.35),0,.95,.01,.5,.55,true,1)
    g.lamp(.85,1.95,2.12,.9,{glow:3.2})
    // Eel pots and drying herbs along the eave.
    for(let k=0;k<5;k++){const a=front-.7-k*.42;m.cord([[2.4*sin(a),1.62,2.4*cos(a)],[2.4*sin(a),1.3,2.4*cos(a)]],.007);if(k%2)m.put('herbs',2.4*sin(a),1.3,2.4*cos(a),a,1);else m.put('trap',2.4*sin(a),.86,2.4*cos(a),a,.6)}
   }
   if(s===2){m.put('basket',-1.6,0,2.55,1,1.4);m.put(i%2?'netheap':'jar',1.2,0,2.7,i,i%2?.7:1.5);m.put('stool',-2.4,0,1.1,0,1);if(i===0)m.put('cat',-1.1,0,2.6,2,1);if(i===3)m.put('hen',.4,0,2.9,1,1)}
  }
  const {L}=p,string=(A,B,n)=>{for(const q of [A,B])if(s===1)post(b,q[0],q[2],2.9,.06,y);if(s===1){const c=hang([A[0],y+2.8,A[2]],[B[0],y+2.8,B[2]],.4,n*2);b.cord(c,.012);for(let k=1;k<n;k++){const q=c[k*2];b.lamp(q[0],q[1]-.02,q[2],.62,{glow:2.3})}}}
  string([U0(p,L+8.8),0,5],[U0(p,L+8.8),0,12.4],4);string([U0(p,L+9.6),0,12.8],[U0(p,L+18.4),0,12.8],5);string([U0(p,L+20.8),0,12.8],[U0(p,L+28.4),0,12.8],4)
  // Reeds have got in under it, and are left to.
  if(s===1){const rng=streetRandom(p.seed);for(let i=0;i<130;i++){const u=L+2+rng()*30,z=rng()*24-2,q=z<2||u>L+30||rng()<.25;if(!q||z>2.2&&z<5.2&&u<L+10)continue;const h=1.2+rng()*.9;for(let k=0;k<3;k++){const a=rng()*tau,x=U0(p,u)+(rng()-.5)*.5,Z=z+(rng()-.5)*.5;b.tube('plain',pick([0x6f7d3c,0x7f8a45,0x5f7038,0x9a8f4e],rng),[[x,-.8,Z],[x+.05*sin(a),h*.5,Z],[x+.26*sin(a),h,Z+.26*cos(a)]],t=>.017*(1-.85*t),4)}}}
 },
 bastion(b,p,l,s,d,U,bed){
  const {Y,u,uz,R,guns,n}=p,x=U(u),m=b.at(x,Y,uz)
  const gap=a=>sin(a)<-.72&&cos(a)<.3&&cos(a)>-.75
  if(!s){
   for(let i=0;i<n;i++){const a=(i+.5)/n*tau;if(gap(a))continue;const g=m.at(0,0,0,p.f*a);g.box('stone',l.rock,0,-.02,R-.42,tau*R/n+.02,.58,.84);if(i%2)g.box('stone',l.rock,0,.56,R-.42,tau*R/n*.74,.72,.84)}
   for(const z of [2.05,5.75])b.box('stone',l.rock,U((u-R+.6)/2),Y-.02+(0),z,u-R+.6,.95,.5)
   flag(m,p.f*-.4,0,-1.6,9.5,4.2,l.dye)
   // A powder house with a lead roof.
   const q=m.at(p.f*3.6,0,-4.3);q.box('stone',l.rock,0,0,0,1.6,1.7,1.6);q.round('slate',l.roof,0,1.7,0,1.3,.9,.05,4)
  }
  if(s===1){
   lathe(m,'stone',lime,0,0,0,[[R+.12,-1.1],[R+.22,-.95],[R+.12,-.8]],30)
   for(let i=0;i<n;i++){const a=(i+.5)/n*tau;if(gap(a))continue;const g=m.at(0,0,0,p.f*a);g.box('stone',lime,0,i%2?1.27:.55,R-.42,tau*R/n*(i%2?.78:1),.1,.94)}
   for(let i=0;i<7;i++){const a=-1.3+i*.43,g=m.at(0,0,0,p.f*a);g.box('stone',lime,0,-2.45,R+.1,.7,1,.3);g.panel('lit',0xffa84a,0,-2.3,R+.27,.3,.7)}
   for(const [gu,gz,a] of guns){
    const g=b.at(U(gu),Y,gz,p.f*a);g.put('navalgun',0,0,.1,PI,1.15)
    for(let r=0;r<3;r++)for(let c=0;c<3-r;c++)for(let e=0;e<(r?1:2);e++)lathe(g,'plain',0x2b2a2b,p.f*.98+(c-(2-r)/2)*.2,.02+r*.15,-.8-e*.18,[[.0001,0],[.07,.03],[.092,.09],[.07,.155],[.0001,.18]],9)
    g.box('oak',dark,p.f*.98,0,-.89,.66,.03,.42)
   }
   const q=m.at(p.f*3.6,0,-4.3);q.box('oak',soot,0,0,.8,.8,1.3,.08);strap(q,-.36,.35,.85,.6,1);strap(q,-.36,.95,.85,.6,1)
   m.put('brazier',p.f*2.2,0,2.2,0,1.05);m.fire(p.f*2.2,1.02,2.2,.42,.75,{n:5,smoke:.2,halo:5})
   for(const uu of [3.4,9.6])lantern(b,U(uu),Y-(uu<5?.55:0),2.42,p.f)
   banner(b.at(U(u),Y-1.25,uz+R+.33),0,0,0,2,1.7,l.dye,'thorn')
  }
  if(s===2){m.put('barrel',p.f*1.9,0,-4.6,1,1);m.put('barrel',p.f*1.4,0,-5.3,2,1);m.put('bucket',p.f*-2.8,0,3.6,0,1);m.put('stool',p.f*1.3,0,3,0,1);m.put('coil',p.f*-3.6,0,-3.4,0,.9)}
  void bed
 },
 floating(b,p,l,s){
  const {L,y,arms,stalls}=p,dye=[0xc3512f,0x2f7f86,0xd9a035,0x7b3f6b,0x4d7f45,0xb23a48,0x3d5f97,0xcf7d2e]
  for(const [i,[u,z,side]] of stalls.entries()){
   const x=U0(p,u),m=b.at(x,.02,z,0),c=dye[i%8],f=side*p.f,rng=streetRandom(i*131+17)
   if(s===1){
    hull(b,x,.02,z,i%2?PI:0,{L:6.2,B:2.05,D:.3,F:.6,rise:.42,stern:i%3?.55:0,strakes:6,paint:c,trim:0xf0e4c8,floor:.14,bench:[]})
    // A striped cloth over a pole, tied down to four corners.
    for(const e of sides)for(const q of sides)m.box('oak',honey,q*.86,.35,e*1.55,.06,1.75,.06)
    for(const e of sides)m.box('oak',honey,0,.3,e*1.55,.07,2.5,.07)
    b.put('coil',U0(p,u-side*1.72),y,z+1.6,0,.55);b.cord(hang([x-f*.95,.55,z+2.2],[x-f*1.7,y+.05,z+2.3],.08,5),.016)
    // The counter, at the height of somebody standing on the float.
    m.box('oak',0xb8926a,0,.72,0,1.5,.06,3);for(const e of sides)m.box('oak',dark,0,.2,e*1.2,1.3,.52,.07)
    for(const e of sides)display(m.at(0,0,0,e*PI/2),3.17,.88,2.15,.72)
    const trays=m.fx.wares.at(m.x,m.y,m.z,m.a)
    const goods=[['apples','cabbage','carrots','pumpkin'],['trout','perch','fishbasket','pike'],['loaf','cheese','ham','pie'],['jar','pitcher','vase','bowl'],['handbasket','flowers','herbs','basket'],['grain','onion','potato','apples'],['books','frame','lantern','jug'],['pewter','goblet','plates','can']][i%8]
    for(let k=0;k<11;k++){const g=goods[k%4],q=k%2?.34:-.34;trays.put(g,q+(rng()-.5)*.14,.785+(g==='trout'||g==='perch'||g==='pike'?.07:0),(k-5)*.27,rng()*6,g==='trout'||g==='pike'?1.1:1.35)}
    m.put('basket',0,.22,2.25,1,1.6);m.put('sack',f*.2,.18,-2.2,1,.8)
   }
   if(!s||s===1){
    const w=2.15,len=3.7,n=8
    for(const q of sides)for(let k=0;k<n;k++)if(!s)band(m,'canvas',4,(j,e)=>{const t=j/4,zz=(k+e)/n*len-len/2;return [[q*w/2*t,2.82-.66*t-.09*sin(t*PI),zz],[q*.5,.86,0],zz/2.2,t*.6,k%2?lime:c,1]})
    if(s)for(const q of sides)for(let k=0;k<n;k++){const zz=(k+.5)/n*len-len/2;m.face('canvas',k%2?lime:c,[q*w/2,1.95,zz+q*len/n/2],[q*w/2,1.95,zz-q*len/n/2],[q*w/2,2.17,zz-q*len/n/2],[q*w/2,2.17,zz+q*len/n/2])}
   }
  }
  for(const [k,u] of arms.entries()){
   const x=U0(p,u)
   if(!s){flag(b,x-1,y,21,6.2,1.9,dye[k*3]);flag(b,x+1,y,21,5.4,1.7,dye[k*3+1])}
   if(s===1){
    // Lamps on a line from the gangway out to the masts.
    const A=[x-1.12,y+3,6.2],B=[x-1.02,y+3.4,20.9];post(b,A[0],A[2],3.05,.06,y);const c=hang(A,B,.5,16);b.cord(c,.012);for(let j=1;j<6;j++){const q=c[j*3-1];b.lamp(q[0],q[1]-.02,q[2],.7,{glow:2.7})}
    for(let j=0;j<9;j++){const q=c[j*2],a=c[min(16,j*2+1)];b.face('canvas',dye[(j+k)%8],[q[0],q[1]-.02,q[2]],[q[0],q[1]-.42,(q[2]+a[2])/2],[a[0],a[1]-.02,a[2]]);b.face('canvas',dye[(j+k)%8],[a[0],a[1]-.02,a[2]],[q[0],q[1]-.42,(q[2]+a[2])/2],[q[0],q[1]-.02,q[2]])}
   }
  }
  if(s===1){b.put('case',U0(p,L+26.6),y,3.2,.2,1.3);b.put('case',U0(p,L+26.5),y+.41,3.2,.6,1.1);lantern(b,U0(p,L+27.2),y,5.4,-1);lantern(b,U0(p,L+.5),y+.2,5.5,1);barrel(b,U0(p,L+15.8),y,3.1,.8)}
  if(s===2){b.put('hen',U0(p,L+15.2),y,3.4,1,1);b.put('cat',U0(p,arms[0]+.8),y,13.4,1,1);b.put('goose',U0(p,arms[1]-.7),y,13.2,3,1);b.put('gull',U0(p,L+27.3),y,3,2,1);b.put('handbasket',U0(p,arms[0]+1),y,8,0,1.2)}
 },
 customs(b,p,l,s){
  const y=low,x=U0(p,p.L+18.4),m=b.at(x,y,11.4),w=10,D=8.2,h=6.2,wash=0xeae0c4,t=0x3c5a50
  if(!s){
   for(let k=0;k<4;k++)m.at(0,0,0,k*PI/2).panel('lime',wash,0,0,(k%2?w:D)/2,k%2?D:w,h,.75)
   roof(m,h,w,D,3,l.roof,2.6)
   const c=m.at(0,h+2.2,0);c.box('lime',wash,0,0,0,2,2.2,2);c.box('oak',t,0,2.2,0,2.3,.16,2.3);c.round('slate',0x4b8478,0,2.36,0,1.62,1.5,.05,4)
   c.round('brass',gilt,0,3.8,0,.03,1.2,.02,6)
   // The signal mast, with whatever is expected today run up on it.
   const q=b.at(U0(p,p.L+12.2),y,18.6);q.round('oak',honey,0,0,0,.15,10.5,.08,10);q.beam('oak',honey,[-1.9,7.6,0],[1.9,7.6,0],.09)
   for(const [j,c1,c2] of [[0,0xc8402c,0xf0e4c8],[1,0x2f5f97,0xe0b04c],[2,0xe0b04c,0x2a2a2a],[3,0xf0e4c8,0xc8402c]]){const X=j%2?1.6:-1.6,Y=6.9-floor(j/2)*1.05;for(const [e,c] of [[0,c1],[1,c2]])q.face('flag',c,[X+e*.45,Y-.72,0],[X+e*.45+.45,Y-.72,0],[X+e*.45+.45,Y,0],[X+e*.45,Y,0],1,[e*.4,0,e*.4+.4,0,e*.4+.4,.6,e*.4,.6])}
   flag(q,0,8.6,0,2.4,2.2,l.dye)
  }
  if(s===1){
   // The frame of the house, pegged and painted.
   for(let k=0;k<4;k++){
    const g=m.at(0,0,0,k*PI/2),W=k%2?D:w,Z=(k%2?w:D)/2
    for(const v of [0,3,h-.24])g.box('oak',t,0,v,Z+.03,W+.12,.24,.12)
    const n=k%2?4:5;for(let i=0;i<=n;i++)g.box('oak',t,(i/n-.5)*(W-.2),0,Z+.03,.2,h,.1)
    for(const v of [0,3])for(const f of sides)g.beam('oak',t,[f*(W/2-.2),v+.24,Z+.03],[f*(W/2-W/n+.05),v+2.9,Z+.03],.08,.16)
    for(let i=0;i<n;i++){const c=((i+.5)/n-.5)*(W-.2);if(i&&i<n-1||k%2)light(g,c,4.05,Z+.02,.86,1.2,(i+k)%3===0,1);if(k!==0&&i&&i<n-1)light(g,c,1.05,Z+.02,.86,1.2,i%2===0,1)}
   }
   const f=m.at(0,0,D/2);doors(f,0,.02,1.9,2.4,0x7b2f26,0xf0e4c8,1);for(const e of sides){light(f,e*3,1,.02,1.1,1.25,true,1);f.lamp(e*1.45,2.75,.42,1.15,{glow:4})}
   f.box('oak',t,0,2.85,.75,3.2,.12,1.5);for(const e of sides)f.beam('oak',t,[e*1.45,2.1,.05],[e*1.45,2.8,1.2],.1,.12)
   for(let k=0;k<4;k++)clockFace(m.at(0,h+3.35,0,k*PI/2).at(0,0,1.02),.72)
   // The King's beam: whatever hangs here is taxed.
   const q=b.at(U0(p,p.L+11.2),y,8.6,.12);q.box('oak',dark,0,0,0,1,.18,1.5);for(const e of sides)q.beam('oak',oak,[0,.1,e*.62],[0,3.1,0],.14);q.beam('oak',honey,[-1.7,3.02,0],[1.7,3.14,0],.12,.16);q.round('brass',brass,0,3.05,-.06,.13,.12,.13,12)
   for(const e of sides){const Y=.42+(e>0?.12:0);for(const [a,c] of [[-.4,-.4],[.4,-.4],[.4,.4],[-.4,.4]])q.cord([[e*1.66,3.08,0],[e*1.66+a,Y+.06,c]],.011);q.box('oak',honey,e*1.66,Y,0,.95,.07,.95)}
   q.put('sack',-1.66,.49,0,0,.95);for(const [a,c] of [[0,0],[.22,.1],[-.2,.12]])lathe(q,'plain',iron,1.66+a,.6,c,[[.12,0],[.13,.03],[.12,.22],[.05,.25],[.04,.31],[0,.33]],10)
   for(const [a,c,k] of [[-1,-.4,1],[-.15,-.45,1],[.7,-.35,1],[-.6,.42,1],[.35,.4,1]])barrel(b,U0(p,p.L+22.4)+a,y,18.4+c,k)
   for(const [a,c] of [[-.55,-.4],[.3,-.4]])barrel(b,U0(p,p.L+22.4)+a,y+.93,18.4+c,.96)
   lantern(b,U0(p,p.L+9.5),y,20.9,1);lantern(b,U0(p,p.L+24.5),y,20.9,-1);lantern(b,U0(p,p.L+.6),y+.1,5.6,1)
  }
  if(s===2){for(let k=0;k<4;k++){const g=m.at(0,0,0,k*PI/2),W=k%2?D:w,Z=(k%2?w:D)/2,n=k%2?4:5;for(let i=0;i<n;i++){const c=((i+.5)/n-.5)*(W-.2);if(i&&i<n-1||k%2)light(g,c,4.05,Z+.02,.86,1.2,(i+k)%3===0,2);if(k!==0&&i&&i<n-1)light(g,c,1.05,Z+.02,.86,1.2,i%2===0,2)}}
   b.put('chest',U0(p,p.L+15),y,16.2,.3,1);b.put('scale',U0(p,p.L+21.4),y,16.4,0,1);b.put('gull',U0(p,p.L+10.6),y,20.6,1,1);b.put('coil',U0(p,p.L+23.8),y,4,0,1)}
 },
 lanterns(b,p,l,s,d,U,bed){
  const y=low,m=b.at(U(20),y,12),r=4.5
  if(!s){
   const n=8;for(let i=0;i<n;i++){const a=(i+.5)/n*tau;m.round('oak',0x2e6a6c,r*sin(a),0,r*cos(a),.15,3.1,.12,10);const c=(i+1.5)/n*tau;m.beam('oak',0x2e6a6c,[r*sin(a),3,r*cos(a)],[r*sin(c),3,r*cos(c)],.2,.26)}
   // Eight sides of blue tile, turned up at the corners.
   for(let i=0;i<n;i++){
    const a=(i+.5)/n*tau,c=(i+1.5)/n*tau,P=(q,R,h)=>[R*sin(q),h,R*cos(q)],rows=[[5.9,3.02],[4.5,3.62],[2.9,4.5],[1.35,5.7]]
    for(let j=0;j<3;j++){const [R0,h0]=rows[j],[R1,h1]=rows[j+1];m.face('slate',j%2?0x2b7f88:0x256f7a,P(a,R0,h0),P(c,R0,h0),P(c,R1,h1),P(a,R1,h1),.85);m.face('oak',soot,P(a,R1,h1-.05),P(c,R1,h1-.05),P(c,R0,h0-.05),P(a,R0,h0-.05))}
    m.beam('brass',brass,P(a,6.2,3.18),P(a,5.9,3.02),.12);m.beam('brass',brass,P(a,5.9,3.04),P(a,1.35,5.72),.09)
   }
   m.round('lit',0xffc36a,0,5.55,0,1.2,1.15,1.2,8,false);for(let i=0;i<8;i++){const a=(i+.5)/8*tau;m.box('brass',brass,1.22*sin(a),5.5,1.22*cos(a),.09,1.25,.09)}
   m.round('slate',0x256f7a,0,6.7,0,1.75,1.25,.04,8);m.round('brass',gilt,0,7.85,0,.08,.9,.02,8);m.effect('halo',0,6.1,0,7)
  }
  if(s===1){
   lathe(m,'stone',lime,0,0,0,[[.76,0],[.78,.06],[.62,.16],[.36,.3],[.3,.75],[.42,.92],[.74,1],[.76,1.08],[.6,1.1],[.5,1.02],[0,1]],20)
   m.put('sternlamp',0,1.03,0,0,1.7);m.effect('wick',0,1.6,0,.12,.3);m.effect('halo',0,1.8,0,6)
   for(let i=0;i<8;i++){const a=(i+.5)/8*tau,c=(i+1.5)/8*tau;b.lamp(U(20)+5.55*sin(a),y+2.95,12+5.55*cos(a),.72,{glow:2.4});if(i===3||i===7)continue;for(const h of [.42,.9])m.beam('oak',0x3a7c7d,[r*sin(a),h,r*cos(a)],[r*sin(c),h,r*cos(c)],.07,.09)}
   for(const i of [1,5]){const a=(i+1)/8*tau;m.put('bench',3.5*sin(a),0,3.5*cos(a),a+PI,1.15);m.seat(3.5*sin(a),.46,3.5*cos(a),a+PI,1.2,'bench')}
   // The garden: a pole for every boat that has come home by it.
   for(const [i,g] of lights.entries()){
    const x=U(g.u),h=g.h+.6,lean=g.lean*h,q=b.at(x,0,g.z,g.a);q.tube('oak',i%3?oak:0x6f5a45,[[-lean,bed(g.u,g.z)-.6,0],[0,.2,0],[lean,h,0]],.055,7);q.round('oak',weed,-.02,-.7,0,.066,1,.064,7,false)
    q.tube('plain',iron,[[lean*.9,h-.12,0],[lean+.12,h+.12,0],[lean+.3,h+.12,0],[lean+.36,h+.02,0]],.012,5);q.lamp(lean+.36,h+.02,0,.82+.2*(i%3)/2,{glow:2.9})
   }
   const q=b.at(U(20),y,24.4);lathe(q,'stone',granite,0,0,0,[[.45,0],[.46,.08],[.36,.2],[.3,.3],[.28,1.1],[.36,1.2],[.36,1.28],[0,1.3]],12);q.put('sternlamp',0,1.28,0,1,1.35);q.effect('wick',0,1.72,0,.1,.24);q.effect('halo',0,1.9,0,5)
   lantern(b,U(p.L+.5),y+.1,4.7,1)
  }
  if(s===2){for(let i=0;i<14;i++){const a=i*2.4,R=1.6+i*.42;const x=U(20)+(6+R)*sin(a),z=12+(6+R)*cos(a);if(bed(p.f*x-p.q,z)>-.4||abs(p.f*x-p.q-20)<3.2)continue;b.round('canvas',pick([0xf0d8a0,0xe89a5a,0xf4e8c8],streetRandom(i)),x,.02,z,.16,.09,.2,8);b.effect('wick',x,.16,z,.035,.08);b.effect('halo',x,.2,z,1)}
   m.put('scrolls',3.3,.46,-1.4,0,1);b.put('coil',U(17),y,3.3,0,.7)}
 },
 chapel(b,p,l,s,d,U,bed){
  const {Y,u}=p,x=U(u),rng=streetRandom(p.seed),w=u-7.2
  if(!s){
   arcade(b.at(U(w/2),Y,3.9),w,2.8,min(bed(4,4),bed(12,4))-1.4-Y,3,l.rock)
   const m=b.at(x,Y,5);m.round('rock',0x9d968b,0,bed(u,5)-1.6-Y,0,10.4,Y*-1-bed(u,5)+1.6+1,8.3,17,false,.6);m.round('rock',0xa39c90,0,-.75,0,8.3,.7,8,17,false,.8);m.round('pave',0xd9cdb6,0,-.05,0,8,.05,7.95,17)
   for(let i=0;i<22;i++){const a=i*tau/22+rng()*.2;if(sin(a)*p.f<-.86&&abs(cos(a))<.42)continue;const R=8.5+rng()*1.7;m.put(pick(['boulder1','boulder2','boulder4','boulder3'],rng),R*sin(a),-Y-.75+rng()*.5,R*cos(a),rng()*6,.75+rng()*.5)}
   const c=b.at(x+p.f*.8,Y,3);c.round('lime',0xefe6d2,0,0,0,3.4,4.5,3.3,24,false,.7);c.round('stone',l.rock,0,0,0,3.52,.7,3.48,24,false);c.round('stone',lime,0,4.4,0,3.5,.3,3.62,24)
   c.round('slate',l.roof,0,4.68,0,3.95,3.7,1.02,24,false,.8);c.round('oak',soot,0,4.66,0,3.9,.04,3.9,24)
   for(let i=0;i<6;i++){const a=(i+.5)*tau/6;c.box('stone',lime,.78*sin(a),8.2,.78*cos(a),.22,1.35,.22)}c.round('slate',l.roof,0,9.55,0,1.3,2.5,.03,12);c.round('brass',gilt,0,11.9,0,.03,1.1,.02,6);c.round('brass',gilt,0,12.3,0,.11,.2,.11,10)
   for(let i=0;i<8;i++){const a=(i+.5)*tau/8;c.at(0,0,0,a).box('stone',l.rock,0,0,3.5,.55,3.2,.6);c.at(0,0,0,a).face('stone',lime,[-.3,3.2,3.82],[.3,3.2,3.82],[.3,3.75,3.36],[-.3,3.75,3.36])}
  }
  if(s===1){
   lathe(b.at(x,Y,5),'stone',lime,0,0,0,[[8.02,-.2],[8.05,.03],[7.6,.04],[7.58,-.02]],34)
   const c=b.at(x+p.f*.8,Y,3);bell(c,0,8.38,0,.42);
   for(let i=0;i<8;i++){const g=c.at(0,0,0,i*tau/8);if(!i){
     // A small round-headed door with the light always on behind it.
     g.box('stone',lime,0,0,3.42,1.7,2.5,.3);g.arch(0,2.06,3.5,.6,.24,.3,lime,0,12);g.box('oak',0x365a86,0,.05,3.6,1.16,2.06,.06);for(const y of [.5,1.6])strap(g,-.52,y,3.65,.86,1);g.lamp(1.25,2.5,3.95,1,{glow:3.8});g.tube('plain',iron,[[1.25,2.56,3.4],[1.25,2.7,3.7],[1.25,2.52,3.95]],.014,5);g.box('stone',granite,0,-.02,3.95,2,.14,.9)
    }else{g.box('stone',lime,0,1.5,3.3,.8,2.15,.2);g.panel('lit',i%2?0xffc56e:0xff9a5a,0,1.62,3.42,.5,1.9);g.box('plain',iron,0,1.62,3.43,.03,1.9,.02);for(const y of [2.1,2.7,3.2])g.box('plain',iron,0,y,3.43,.5,.025,.02)}}
   // Candles, one for each boat that is out, and always a few over.
   for(let i=0;i<13;i++){const X=x-p.f*(1.2+.24*(i%7))+(i>6?.1:0),Z=6.55+.24*floor(i/7);b.put('candle',X,Y+.36,Z,i,1.2+.5*(i%3));b.effect('wick',X,Y+.52+.05*(i%3),Z,.028,.06)}
   b.box('stone',lime,x-p.f*1.95,Y,6.68,2,.36,.7);b.effect('halo',x-p.f*1.9,Y+.6,6.7,3.4)
   b.put('bench',U(u+3.6),Y,9.4,p.f*.5+PI,1.35);b.seat(U(u+3.6)-.05,Y+.5,9.3,p.f*.5,1.4,'bench')
   b.put('urnflowers',U(u-4.8),Y,9.2,0,1.45);for(let i=0;i<9;i++){const a=2.1+i*.32,R=6.6;plant(b,[8,4,9,1][i%4],x+R*sin(a)*p.f,Y,5+R*cos(a),.7+.3*rng(),.8,rng()*3)}
   for(const uu of [1,w-1.2])for(const z of [2.8,5])lantern(b,U(uu),Y,z,uu<4?1:-1)
   for(const z of [2.62,5.18])b.box('stone',lime,U(w/2),Y,z,w,.32,.26)
  }
  if(s===2){b.put('gull',U(u-6.4),Y+.05,8.4,2,1);b.put('broom',x+p.f*2.3,Y,6.25,0,1);b.put('candelabra',U(u+1.4),Y,7.2,0,1.6)}
 },
 baths(b,p,l,s){
  const Y=p.Y,F=p.f,cloth=[0xc34a36,0x2f6f96,0xe0a43a,0x3f8f7a]
  if(!s){
   const m=b.at(U0(p,12),Y,-2.75);m.box('marble',marble,0,0,0,23,3.5,1.1,.8);m.box('marble',marble,0,3.5,.1,23.6,.42,1.5);m.face('marble',0xe8dfcf,[-4.2,3.92,.7],[4.2,3.92,.7],[0,5.7,.7],null);m.face('marble',0xe8dfcf,[4.2,3.92,-.5],[-4.2,3.92,-.5],[0,5.7,-.5],null)
   for(const f of sides)m.beam('marble',marble,[f*4.4,3.86,.1],[0,5.72,.1],.3,1.6)
   for(const u of [4.2,9.4,14.6,19.8]){
    // Striped canvas, so that nobody need see what the healing is applied to.
    const i=round((u-4.2)/5.2),q=b.at(U0(p,u),Y,.3),w=1.2,h=2.15
    for(let k=0;k<4;k++){const g=q.at(0,0,0,k*PI/2);for(let j=0;j<6;j++){const a=-w+j*w/3,c=a+w/3,col=j%2?lime:cloth[i];g.face('canvas',col,[a,0,w],[c,0,w],[c,h,w],[a,h,w],.8);g.face('canvas',col,[a*1.12,h,w*1.12],[c*1.12,h,w*1.12],[0,h+1.35,0],null);g.face('canvas',col,[a*1.12,h-.24,w*1.13],[c*1.12,h-.24,w*1.13],[c*1.12,h+.01,w*1.12],[a*1.12,h+.01,w*1.12])}}
    flag(q,0,h+1.2,0,1.05,.85,cloth[(i+1)%4])
   }
   for(const u of [2.1,21.9]){const x=U0(p,u);for(const f of sides){const X=x+f*.4;b.face('marble',marble,...(f>0?[[X,-6,16.6],[X,-6,7.4],[X,Y+.95,7.4],[X,-.55,16.6]]:[[X,-6,7.4],[X,-6,16.6],[X,-.55,16.6],[X,Y+.95,7.4]]),.7)}b.face('marble',marble,[x-.5,-.5,16.7],[x+.5,-.5,16.7],[x+.5,Y+1,7.4],[x-.5,Y+1,7.4]);b.face('marble',marble,[x-.4,-6,16.6],[x+.4,-6,16.6],[x+.4,-.55,16.6],[x-.4,-.55,16.6])}
  }
  if(s===1){
   const m=b.at(U0(p,12),Y,-2.2)
   for(let i=0;i<8;i++){const x=(i-3.5)*2.95;m.at(x,0,0).box('marble',marble,0,0,.06,.6,3.3,.24);m.box('marble',marble,x,3.2,.1,.82,.3,.42);m.box('marble',marble,x,0,.1,.82,.24,.42)}
   for(let i=0;i<7;i++){const x=(i-3)*2.95;m.arch(x,1.9,.06,.72,.16,.2,0xe2d6c0,0,12);m.box('marble',0xcabda6,x,.5,.02,1.4,1.4,.06)
    if(i%2===0)m.box('marble',marble,x,.5,.3,1.2,.42,.62),m.box('spring',0x8fb8b4,x,.9,.3,1,.02,.44),m.put('lion',x,1.5,.1,0,1.7),m.round('spring',0xffffff,x,.92,.34,.03,.62,.022,8,false);else m.put(i===3?'statue':'urnflowers',x,.5,.1,0,i===3?.8:.9)}
   m.at(0,4.35,.66).round('brass',gilt,0,0,0,.42,.05,.42,20)
   for(const u of [1.2,22.8]){const x=U0(p,u);b.box('marble',marble,x,Y,6.2,1.6,.9,2);b.box('marble',lime,x,Y+.9,6.2,1.76,.14,2.16);lathe(large(b),'marble',marble,x,Y+1.04,6.2,[[.36,0],[.38,.08],[.2,.16],[.15,.3],[.26,.4],[.55,.62],[.66,.86],[.62,1.02],[.72,1.12],[.72,1.18],[.56,1.18],[.5,1.06],[0,1.04]],22);for(let k=0;k<9;k++){const a=k*2.4,R=k?.34:0;plant(b,[8,4,1][k%3],x+R*sin(a),Y+2.02,6.2+R*cos(a),.6,.66,a,{lean:k?.2:0})}for(let k=0;k<8;k++){const a=k*tau/8;b.spray(k%2?7:6,[x+.6*sin(a),Y+2.16,6.2+.6*cos(a)],[x+.84*sin(a),Y+1.6,6.2+.84*cos(a)],[.4*cos(a),0,-.4*sin(a)],[sin(a),.4,cos(a)],{steps:1,bow:.12})}}
   for(const [i,u] of [4.2,9.4,14.6,19.8].entries()){const q=b.at(U0(p,u),Y,1.52);q.box('plain',0x1c1512,0,0,.01,.7,1.8,.02);for(const f of sides)q.box('canvas',f>0?cloth[i]:lime,f*.4,0,.04,.24,1.86,.06)}
   for(const u of [6.8,17.2])lantern(b,U0(p,u),Y,6.9,1)
   b.cord(hang([U0(p,11.2),Y+2,1.2],[U0(p,12.9),Y+2,1.2],.06,6),.01);for(const [k,c] of [0xf4ecd8,0xd98a6a,0x8fb4c4].entries()){const X=U0(p,11.5+k*.5);b.box('canvas',c,X,Y+1.05,1.2,.4,.93,.02)}for(const u of [11.2,12.9])post(b,U0(p,u),1.2,2.1,.04,Y)
  }
  if(s===2){b.put('bucket',U0(p,6.4),Y,1.4,0,1);b.put('stool',U0(p,11.9),Y,1.8,0,1);b.put('tub',U0(p,17.2),Y,1.2,0,1.4);b.put('jug',U0(p,11.9),Y+.42,1.8,0,1.2);b.put('gull',U0(p,2.1),Y+.6,9.6,2,1)}
  void F
 },
 kilns(b,p,l,s,d,U,bed){
  const Y=p.Y,rng=streetRandom(p.seed)
  for(const [u,z,r,h] of [[7,-1.6,3.05,10.6],[16.8,-1.4,3.35,12.4]]){
   const m=b.at(U(u),Y,z),prof=[[1,0],[1.03,.05],[1.02,.24],[.95,.36],[.78,.5],[.55,.66],[.4,.8],[.34,.93],[.4,.965],[.38,1]]
   if(!s)for(let i=1;i<prof.length;i++)m.round('brick',[0xb5684a,0xa85f44,0xb96f50,0x9d5840,0x8d5040][i%5],0,prof[i-1][1]*h,0,prof[i-1][0]*r,(prof[i][1]-prof[i-1][1])*h,prof[i][0]*r,24,i===prof.length-1,1)
   if(s===1){
    for(const t of [.14,.24])lathe(m,'plain',iron,0,t*h,0,[[r*1.035,0],[r*1.06,.01],[r*1.06,.13],[r*1.035,.14]],26)
    for(let i=0;i<7;i++){
     // Fire holes round the foot, and the glare from them.
     const g=m.at(0,0,0,i*tau/7),q=r*1.0;g.box('brick',0x7f4634,0,0,q-.1,1.25,1.3,.42);g.arch(0,.62,q+.1,.36,.2,.24,0xd19a74,0,9);g.panel('fire',i?0xc84a14:0xffa030,0,.12,q+.13,.6,.62);g.effect('halo',0,.5,q+.5,i%2?0:3.4)
    }
    const g=m.at(0,0,0,.45);g.box('oak',soot,0,.1,r+.02,1.2,2.1,.24)
    smoke(m,0,h+.3,0,.85);smoke(m,.2,h+.9,.1,.6);m.effect('halo',0,h+.2,0,3)
   }
  }
  const stack=(u,z,w,D,h,c)=>{const m=b.at(U(u),Y,z);if(!s)m.box('brick',c,0,0,0,w,h-.1,D);if(s===1)for(let i=0;i<w/.27;i++)for(let j=0;j<D/.14;j++)if(rng()<.62)m.box('brick',pick([0xc27a58,0xb86b4b,0xcd8a66,0xa95f45],rng),(i+.5)*.27-w/2,h-.1,(j+.5)*.14-D/2,.25,.075,.12)}
  stack(3,5.6,2.6,1.3,1.35,0xbb7050);stack(21.8,5.4,2.4,1.4,1.75,0xb0654a);stack(22,-4.6,2.6,1.8,1.5,0xc27a58);stack(12,-5,2.4,1.5,1.1,0xa95f45)
  if(s===1){
   // The barge that takes it all to Corvenne, very low in the water.
   hull(b,U(12),.12,10.3,PI/2,{L:11,B:3.3,D:.7,F:.62,rise:.4,stern:.7,strakes:6,paint:0x3c3a38,trim:0xb5684a,floor:.1,bench:[]})
   for(let i=0;i<8;i++)for(let j=0;j<3;j++)b.box('brick',pick([0xc27a58,0xb86b4b,0xcd8a66],rng),U(8.6+i*.86),.2,10.3+(j-1)*.62,.8,.66+.22*floor(rng()*3),.56)
   for(const u of [8,16])b.cord(hang([U(u),Y+.2,7.3],[U(u),.75,8.9],.12,6),.03);for(const u of [8,16])b.round('plain',iron,U(u),Y,7.1,.14,.42,.2,10)
   for(const u of [.9,11.8,23.2])lantern(b,U(u),Y,6.8,1)
   b.put('wheelbarrow',U(10.8),Y,3.4,2,1);for(let i=0;i<5;i++)b.box('brick',0xc27a58,U(10.8)+(i-2)*.12,Y+.62,3.3+.1*(i%2),.1,.08,.24)
   for(let i=0;i<9;i++){const u=19.2+(i%3)*.42;b.put(i%2?'vase':'jar',U(u),Y,-5+floor(i/3)*.4,i,1.6)}
  }
  if(s===2){b.put('spade',U(5.1),Y,1.9,1,1.1,null,.2);b.put('bucket',U(12),Y,3,0,1);b.put('stool',U(12.6),Y,2.3,0,1);b.put('deadwood',U(12),Y,-2.6,1,.6);b.put('cat',U(9.4),Y,2.2,1,1)}
  void bed
 },
 watergate(b,p,l,s,d,U,bed){
  const {Y,L,u,n}=p,m=b.at(U(u),Y,3.9),W=u-6.4
  const foot=min(bed(4,4),bed(12,4),bed(20,4))-1.4-Y
  if(!s){
   // The stair up from the quay is solid; what follows stands on two arches.
   deck(b.at(U(L/2),d.quay,3.9),{type:'stairs',x:U(L/2),z:3.9,w:L,d:3.4,y:d.quay,end:Y,cross:p.f,bottom:foot+Y,front:0,back:0},0,d)
   arcade(b.at(U((L+W)/2),Y,3.9),W-L,3.4,foot,2,l.rock)
   for(const z of [1.95,5.85]){const c=ceil((W-L)/1.5);b.box('stone',l.rock,U((L+W)/2),Y-.02,z,W-L,.62,.5);for(let i=0;i<c;i++)b.box('stone',l.rock,U(L+(i+.5)*(W-L)/c),Y+.58,z,(W-L)/c*.58,.66,.5);b.beam('stone',l.rock,[U(0),d.quay+.45,z],[U(L),Y+.45,z],.95,.5)}
   builders(founders(l.port)).tower(m,5,18.5,'teeth',l,0)
   for(let i=0;i<n;i++){const a=(i+.5)/n*tau;if(sin(a)<-.8)continue;const g=m.at(0,0,0,p.f*a);g.box('stone',l.rock,0,-.02,7.05,2.3,.6,.6);if(i%2)g.box('stone',l.rock,0,.56,7.05,1.5,.66,.6)}
   const t=m.at(p.f*3.2,18.3,-2.6);t.round('stone',l.rock,0,0,0,1.5,5,1.5,10);t.round('slate',l.roof,0,5,0,1.95,3.4,.03,10);flag(t,0,8.1,0,1.9,1.9,l.dye)
  }
  if(s===1){
   deck(b.at(U(L/2),d.quay,3.9),{type:'stairs',x:U(L/2),z:3.9,w:L,d:3.4,y:d.quay,end:Y,cross:p.f,bottom:foot+Y,front:0,back:0},1,d);builders(founders(l.port)).tower(m,5,18.5,'teeth',l,1)
   // The gates, wound halfway up and rusted there.
   for(let k=0;k<2;k++){
    const x=U(L+(k+.5)*(W-L)/2),w=2.15,g=b.at(x,0,5.4);for(let i=0;i<=8;i++){const X=(i/8-.5)*w*2;g.box('plain',0x4a3a32,X,1.25,0,.09,2.3-.55*(X/w)**2*2,.09);g.round('plain',0x4a3a32,X,.98,0,.0,.28,.06,5)}for(let j=0;j<4;j++)g.box('plain',0x54423a,0,1.5+j*.5,.02,w*2-(j>2?1.3:0),.08,.08)
    b.box('stone',lime,x,Y-.9,5.68,1,.7,.12);g.effect('halo',0,2.9,.6,3.2);g.lamp(w+.45,2.9,.5,1,{glow:0})
   }
   const g=m.at(0,0,0,-p.f*PI/2);g.box('stone',lime,0,0,5.15,2.1,2.8,.5);g.box('oak',soot,0,.02,5.38,1.5,2.35,.1);for(const y of [.5,1.7])strap(g,-.68,y,5.45,1.2,1);for(const e of sides)g.lamp(e*1.5,2.6,5.65,1.1,{glow:4.2})
   lathe(m,'stone',lime,0,0,0,[[7.5,-1.2],[7.62,-1],[7.5,-.8]],32)
   for(const uu of [9.6,15.4])lantern(b,U(uu),Y,2.4,p.f)
   banner(b.at(U(L+(W-L)/2),Y-.2,5.63),0,0,0,1.5,2.3,l.dye,'rook')
  }
  if(s===2){b.put('barrel',U(u-1),Y,9.9,1,1);b.put('crow',U(12),Y+1.24,5.85,1,1.1);b.put('crow',U(13.4),Y+.6,5.85,2,1.1);b.put('coil',U(u+4),Y,8.6,0,.9)}
 },
 colonnade(b,p,l,s){
  const {Y,u,at}=p,h=3.4,m=b.at(U0(p,u),Y,3.9),rng=streetRandom(p.seed),end=at.at(-1)+.7
  const column=(q,x,z,H,r,n)=>lathe(large(q),'marble',marble,x,0,z,[[r*1.5,0],[r*1.5,.14],[r*1.3,.2],[r*1.34,.28],[r*1.02,.36],[r,.6],[r*.86,H-.42],[r*1.02,H-.36],[r*1.3,H-.2],[r*1.46,H-.17],[r*1.46,H]],n)
  if(!s){
   for(const x of at)for(const z of [2.1,5.7])column(b.at(U0(p,x),Y,z),0,0,h,.25,14)
   for(const z of [2.1,5.7])b.box('marble',marble,U0(p,end/2+.4),Y+h,z,end+1.2,.34,.52)
   for(let i=0;i<8;i++){const a=(i+.5)/8*tau;column(m,4.1*sin(a),4.1*cos(a),4.1,.3,14)}
   for(const [r,y,k] of [[4.55,4.1,.55],[4.7,4.62,.18]])m.round('marble',marble,0,y,0,r,k,r+.02,28,true,.9)
   for(let i=0;i<6;i++){const a=PI*i/12,v=PI*(i+1)/12;m.round('slate',i%2?0x5d9ab0:0x528fa6,0,4.8+3.1*sin(a),0,4.35*cos(a),3.1*(sin(v)-sin(a)),4.35*cos(v),26,false,.94)}
   m.round('marble',marble,0,7.75,0,.62,.55,.5,14);m.round('brass',gilt,0,8.3,0,.06,1.3,.02,8);m.round('brass',gilt,0,8.75,0,.17,.3,.17,12)
  }
  if(s===1){
   for(let x=.7;x<end+.8;x+=1.02)b.box('oak',0xe6dcc6,U0(p,x),Y+h+.34,3.9,.13,.18,5)
   // Roses and ivy over the top, and hanging down where nobody has tied them.
   for(let i=0;i<150;i++){const x=rng()*end+.5,z=1.6+rng()*4.6,e=abs(z-3.9)>1.5,k=.7+rng()*.6,o=e?Math.sign(z-3.9):0,Yt=Y+h+.55
    b.spray(rng()<.3?8:rng()<.5?7:6,[U0(p,x),Yt,z],[U0(p,x)+(rng()-.5)*.5,Yt-(e?.8+rng()*.9:-.22),z+o*.5+(rng()-.5)*.4],[k,0,(rng()-.5)*.6],[0,.8,o*.6],{steps:1,shade:.75+.35*rng(),bow:.08})}
   for(let i=0;i<8;i++){const a=(i+.5)/8*tau,c=(i+1.5)/8*tau;if(i===5&&p.f>0||i===1&&p.f<0)continue;if(i%2)continue;m.beam('marble',marble,[4.1*sin(a),.85,4.1*cos(a)],[4.1*sin(c),.85,4.1*cos(c)],.18,.2)}
   m.box('marble',lime,0,0,0,1.5,.32,1.5);m.box('marble',marble,0,.32,0,1.1,.75,1.1);m.put('statue',0,1.07,0,p.f*PI/2,1.05);m.effect('halo',0,3.6,0,5.4);m.cord([[0,4.1,0],[0,3.6,0]],.014);m.lamp(0,3.6,0,1.3,{glow:0})
   for(const x of [12.4,20.6]){b.box('marble',marble,U0(p,x),Y+.4,2.02,2.2,.12,.6);for(const f of sides)b.box('marble',lime,U0(p,x)+f*.8,Y,2.02,.24,.4,.5);b.seat(U0(p,x),Y+.52,2.1,0,2,'bench')}
   for(const x of at)if(x>3)b.lamp(U0(p,x-2.05),Y+h+.3,3.9,.8,{glow:3})
  }
  if(s===2){for(const x of [4.2,16.6,25]){b.put('urnflowers',U0(p,x),Y,2.05,0,.8)}b.put('scrolls',U0(p,20.2),Y+.52,2,0,1);b.put('cat',U0(p,12.8),Y+.52,2,.6,1)}
 },
 towers(b,p,l,s,d,U){
  const {Y,u,uz}=p,m=b.at(U(u),Y,uz)
  builders(founders(l.port)).tower(m,4.15,20,p.f>0?'spire':'spire',l,s)
  if(!s){for(let z=9;z<34;z+=1.7)b.box('stone',l.rock,U(u+2.45),Y-.02,z,.5,z%3.4<1.7?1.15:.6,1.15)}
  if(s===1){
   const g=m.at(0,0,0,PI);g.box('stone',lime,0,0,4.25,2,2.8,.5);g.box('oak',soot,0,.02,4.48,1.4,2.3,.1);for(const e of sides)g.lamp(e*1.5,2.5,4.75,1.1,{glow:4.4})
   // The great chain. One end is made fast here, the rest lies on the bottom.
   const A=[U(u-4.4),Y+2.2,uz],B=[U(u-15),-.9,uz+1.5],c=hang(A,B,1.5,30)
   for(let i=0;i<c.length-1;i++){const [a,e]=[c[i],c[i+1]],mid=a.map((v,k)=>(v+e[k])/2),dx=e[0]-a[0],dy=e[1]-a[1],q=hypot(dx,dy)||1;b.tube('plain',0x4b4643,Array.from({length:11},(_,k)=>{const t=k/10*tau,x=.31*cos(t),v=.13*sin(t);return i%2?[mid[0]+dx/q*x,mid[1]+dy/q*x,mid[2]+v]:[mid[0]+dx/q*x-dy/q*v,mid[1]+dy/q*x+dx/q*v,mid[2]]}),.05,6)}
   b.box('stone',lime,U(u-4.2),Y+1.7,uz,.7,1.1,1.3);b.put('windlass',U(u-1.2),Y,uz-6.2,0,1.25)
   for(const z of [9,18,27])prop(b.at(U(u+2.1)-p.f*.1,Y,z),{type:'lamp',standard:true,x:p.f,shade:z%2,seed:3},l,1)
  }
  if(s===2){m.put('barrel',-p.f*5.1,0,-2.4,1,1);m.put('coil',-p.f*4.8,0,2.6,1,1);b.put('gull',U(u+2.45),Y+1.2,14,1,1)}
 },
 carillon(b,p,l,s,d,U,bed){
  const y=low,{L,u,uz}=p,line=[[L-.05,3.98],...mole.slice(1),[u-3.4,uz-3.2]],half=1.68,rng=streetRandom(p.seed),n=line.length
  const off=line.map((q,i)=>{const a=line[max(0,i-1)],c=line[min(n-1,i+1)],dx=c[0]-a[0],dz=c[1]-a[1],k=hypot(dx,dz);return [-dz/k,dx/k]})
  const at=(i,e,h)=>[U(line[i][0]+off[i][0]*half*e),h,line[i][1]+off[i][1]*half*e],m=b.at(U(u),y,uz)
  if(!s){
   for(let i=0;i<n-1;i++){
    const up=(q,a,c,e,f)=>p.f>0?b.face(...q,a,c,e,f):b.face(...q,c,a,f,e),low1=min(bed(...line[i]),bed(...line[i+1]))-1.2
    up(['pave',0xcabda6],at(i,1,y),at(i+1,1,y),at(i+1,-1,y),at(i,-1,y))
    for(const e of sides){const A=at(i,e,y),B=at(i+1,e,y),C=at(i+1,e*1.45,low1),D=at(i,e*1.45,low1);(e>0)===(p.f>0)?b.face('stone',l.rock,D,C,B,A,.55):b.face('stone',l.rock,C,D,A,B,.55)}
   }
   m.round('stone',l.rock,0,bed(u,uz)-1.5-y,0,6.2,-bed(u,uz)+1.5+y-.02,5.6,26,false,.5);m.round('pave',0xcabda6,0,-.03,0,5.56,.032,5.56,26)
   // Stone tipped along the weather side.
   for(let i=0;i<30;i++){const k=min(n-2,floor(i/30*(n-1)+.3)),t=(i/30*(n-1))%1,A=at(k,-1,0),B=at(k+1,-1,0),o=.7+rng()*1.1;b.put(pick(['boulder1','boulder2','boulder4'],rng),A[0]+(B[0]-A[0])*t-p.f*off[k][0]*o*1,-.75+rng()*.45,A[2]+(B[2]-A[2])*t-off[k][1]*o,rng()*6,.6+rng()*.4)}
   for(let i=0;i<14;i++){const a=i/14*tau+.3;if(sin(a)*p.f<-.3&&cos(a)<-.2)continue;m.put(pick(['boulder1','boulder2','boulder4'],rng),6.4*sin(a),-y-.75+rng()*.5,6.4*cos(a),rng()*6,.65+rng()*.4)}
   for(const e of sides){for(const f of sides)m.beam('oak',0x6e4f36,[e*3.7,-.05,f*1.25],[e*3.25,7.05,f*.1],.3,.34);m.beam('oak',0x6e4f36,[e*3.6,1.7,-.95],[e*3.6,1.7,.95],.2,.2)}
   for(const h of [4.55,6.75])m.beam('oak',0x7a583c,[-4.1,h,0],[4.1,h,0],.32,.36)
   for(const f of sides){const g=m.at(0,0,0,f>0?0:PI);g.face('slate',l.roof,[-4.6,6.9,1.35],[4.6,6.9,1.35],[4.6,8,0],[-4.6,8,0],.85);g.face('oak',soot,[4.6,6.87,1.35],[-4.6,6.87,1.35],[-4.6,7.96,0],[4.6,7.96,0])}
   flag(m,0,7.9,0,2.2,1.9,l.dye)
  }
  if(s===1){
   for(let i=0;i<n-1;i++)for(const e of sides)b.beam('stone',lime,at(i,e*.93,y+.02),at(i+1,e*.93,y+.02),.3,.24)
   lathe(m,'stone',lime,0,0,0,[[5.62,-.2],[5.65,.03],[5.25,.04],[5.23,-.02]],30)
   const bells=[[-2.3,4.4,.62],[0,4.4,.52],[2.1,4.4,.44],[-2.55,6.6,.36],[-1.05,6.6,.32],[.45,6.6,.28],[1.85,6.6,.24]],sally=[0xb8322a,0x2f6c96,0xe0a83a,0x4d8a57,0x8a4a7a,0xd9793a,0x3f8f8a]
   for(const [i,[x,h,r]] of bells.entries()){const Y0=h-1.86*r;bell(m,x,Y0,0,r);const z=i<3?-.62:.62,X=x+(i<3?0:.18);m.cord([[x,Y0+.02,0],[X,Y0-.5,z*.7],[X,1.9,z],[X,.75,z]],.014);m.round('canvas',sally[i],X,1.15,z,.04,.62,.045,8)}
   m.box('oak',dark,0,.0,-2.6,3.2,.1,1);m.put('bench',p.f*3.4,0,-3.2,PI*.75*p.f,1.1)
   for(const i of [1,2,3])lantern(b,at(i,-.72,0)[0],y,at(i,-.72,0)[2],p.f);for(const e of sides)m.lamp(e*3.55,3.5,.72,1.15,{glow:4.6})
   m.put('sternlamp',0,8.05-.1,0,0,.01)
  }
  if(s===2){m.put('coil',-2.6,0,2.2,0,.8);m.put('gull',3.9,4.75,0,1,1);m.put('stool',1.2,0,-2.7,0,1);m.put('jug',1.2,.42,-2.7,0,1)}
 },
 cabins(b,p,l,s,d,U,bed){
  const y=low,w=6.4,D=5.8,h=2.6,course=.245,rng=streetRandom(p.seed)
  for(const [i,u] of p.at.entries()){
   const x=U(u),m=b.at(x,y,-1),F=D/2;crib(b.at(x,0,-1),w+.3,D+.2,low,bed(u,-1)-1.4,s)
   if(!s){
    m.box('oak',0x3f3026,0,0,0,w-.26,h,D-.26,.7);for(const f of sides)m.at(0,0,0,f>0?0:PI).face('bark',0x8d765c,[-w/2,h-.1,F-.1],[w/2,h-.1,F-.1],[0,h+2.05,F-.1],null)
    for(let j=0;j<11;j++){const Y=.13+j*course,c=[0xb3997a,0xa88d6e,0xbca384,0x9f8566][(i+j)%4];for(const f of sides){m.tube('bark',c,[[-w/2-.24,Y,f*(F-.13)],[w/2+.24,Y,f*(F-.13)]],.132,8);m.tube('bark',c,[[f*(w/2-.13),Y+course/2,-F-.24],[f*(w/2-.13),Y+course/2,F+.24]],.132,8)}}
    roof(m,h,w+.2,D+1.9,2.15,[0x5c4b3f,0x4d5a48,0x6b4a3a][i])
    m.box('rock',0x9b9388,-p.f*(w/2+.42),-1.1,-.6,.95,6.6,1.15,.7);m.box('rock',0x7f786f,-p.f*(w/2+.42),5.5,-.6,1.1,.2,1.3)
   }
   if(s===1){
    smoke(m,-p.f*(w/2+.42),6,-.6,.3)
    const g=m.at(0,0,F-.02);g.box('oak',dark,0,0,.02,1.24,2.2,.22);g.box('oak',[0xa33f2c,0x2f6f5c,0x35608a][i],0,.05,.1,1,2.06,.12);for(const Y of [.45,1.55])strap(g,-.44,Y,.17,.8,1)
    for(const e of sides){light(g,e*2.05,.95,.09,1,.95,true,1);light(g,e*2.05,.95,.09,1,.95,true,2);g.lamp(e*.95,2.25,.35,.95,{glow:e>0?3.6:0})
     // A step out of the rain: the roof comes forward on two peeled posts.
     m.tube('oak',0xc7a67c,[[e*(w/2-.1),0,F+.86],[e*(w/2-.1),h+.02,F+.86]],.11,9)}
    m.tube('oak',0xc7a67c,[[-w/2-.2,h+.08,F+.86],[w/2+.2,h+.08,F+.86]],.12,9)
    if(i===1){b.put('loonsign',x,y+h+.42,-1+F+.98,-PI/4,.72)}else if(i===0)for(const e of sides)oar(m,[-e*.9,h+.35,F+.98],[e*.9,h+1.2,F+1],{flat:[0,0,1],r:.028,wide:.1});else m.put('trout',0,h+.75,F+1,0,2.2)
    m.put('bench',p.f*1.95,0,F+.28,0,1.05);m.seat(p.f*1.95,.44,F+.36,0,1.1,'bench')
    for(const f of sides)for(let k=0;k<2;k++){const X=f*(w/2-.13),Y=.13+k*1.2;void X;void Y}
   }
   if(s===2){m.put('fishbasket',-p.f*2.1,0,F+.5,i,1);m.put('bucket',-p.f*1.5,0,F+.4,0,.9);m.put('woodpile',-p.f*2.7,0,F+.25,.3,1);if(i===1)m.put('dog',p.f*.95,0,F+.7,.4,1);plant(m,[0,4,2][i],p.f*2.9,0,F+.6,.6,.8,rng()*3)}
  }
  if(s===1){
   // Two canoes on a rack, and a third on the boards for whoever is quickest.
   const canoe=c=>({L:4.9,B:.98,D:.16,F:.34,rise:.32,stern:0,strakes:5,paint:c,bench:[[-.5,.24,.18],[.5,.24,.18]],inside:0xd2a56d}),x=U(p.L+28.4)
   for(const e of sides){post(b,x+e*.9,3.6,1.7,.08,y);for(const h of [.55,1.35])b.beam('oak',dark,[x+e*.9,y+h,3.3],[x+e*.9,y+h,4.15],.08,.1)}
   hull(b,x-p.f*.9,y+1.02,3.7,PI/2,canoe(0x2f6f5c),true);hull(b,x-p.f*.9,y+1.82,3.7,PI/2,canoe(0xa33f2c),true);hull(b,U(p.at[1]-2.1),y+.36,5.7,PI/2+.1,canoe(0xb77f3c),true)
   for(const u of [p.at[0]+5.1,p.at[1]+5.1]){lantern(b,U(u+.8),y,15.9,1);b.put('capstan',U(u-.6),y,15.8,0,.18);post(b,U(u-.82),10.4,.6,.1,y);post(b,U(u+.82),8.4,.6,.1,y)}
   lantern(b,U(p.L+.5),y+.1,6,1)
   for(let k=0;k<3;k++){const X=U(p.at[2]+1+k*.5);b.cord([[X,y+2.2,3.05],[X,y+1.95,3.05]],.006);b.put('pike',X,y+1.6,3.05,0,.9,null,0,PI/2)}b.beam('oak',dark,[U(p.at[2]+.6),y+2.24,3.05],[U(p.at[2]+2.5),y+2.24,3.05],.07)
  }
 },
 weir(b,p,l,s,d,U,bed){
  const y=low,{L}=p,rng=streetRandom(p.seed)
  for(const [i,u] of [L+11.4,L+16.8].entries()){
   const m=b.at(U(u),y,8.4)
   shed(m,s,{w:3.4,d:3.4,h:3.9,rise:2,wall:i?0x5e4a3b:0x6b5342,trim:i?0x3f7f74:0xb56c3a,tile:shake,mat:'oak',step:.3})
   if(!s){m.box('oak',0x4a3a2f,0,5.35,0,1,.75,1.7);roof(m.at(0,6.1,0),0,.7,1.3,.5,shake);m.box('plain',0x1d1410,0,.02,1.68,1.1,1.9,.06)}
   if(s===1){
    for(let j=0;j<5;j++)for(const f of sides)m.box('oak',dark,f*.5,5.4+j*.14,0,.05,.05,1.6)
    smoke(m,0,6.2,0,.55);smoke(m,.3,5.9,.8,.35);m.effect('halo',0,.9,1.9,3.2);m.panel('fire',0xc84a14,0,.08,1.72,.5,.2)
    const g=m.at(-.55,0,1.72,-1.9);g.box('oak',i?0x3f7f74:0xb56c3a,.52,.03,0,1.04,1.86,.06)
    for(let k=0;k<4;k++){m.put(['trout','pike','trout','perch'][k],(k-1.5)*.24,1.55,1.66,0,.75,null,0,PI/2)}
    m.lamp(1.2,2.3,2.05,.9,{glow:3})
   }
   if(s===2)m.put('woodpile',1.15,0,2.1,0,1),m.put('fishbasket',-1.2,0,2.4,1,1)
  }
  // Racks of them, split and hung in pairs.
  for(const z of [15.4,20]){
   const x0=L+10.2,x1=L+18.6
   if(!s)for(const u of [x0,(x0+x1)/2,x1])for(const f of sides)b.beam('oak',oak,[U(u),y,z+f*.5],[U(u),y+2.3,z],.09)
   if(s===1){for(const h of [1.45,2.2])b.tube('oak',0xc7a67c,[[U(x0-.3),y+h,z],[U(x1+.3),y+h,z]],.035,7)
    for(const h of [1.45,2.2])for(let u=x0+.25;u<x1;u+=.3+rng()*.14)b.put(rng()<.6?'trout':'pike',U(u),y+h-.32,z+(rng()-.5)*.08,rng()*.6-.3,1+rng()*.3,null,0,PI/2)}
  }
  // The fence itself: two arms and a round room at the end, with a way in.
  const run=(a,c,open)=>{const n=ceil(hypot(c[0]-a[0],c[1]-a[1])/.95);for(let i=0;i<=n;i++){const t=i/n,u=a[0]+(c[0]-a[0])*t,z=a[1]+(c[1]-a[1])*t;b.tube('oak',i%2?0x7a6650:0x8a7359,[[U(u),bed(u,z)-.5,z],[U(u),.7+.25*rng(),z]],.05,6)}
   for(let j=0;j<5;j++)b.tube('oak',[0x9b8059,0x8a7050][j%2],Array.from({length:n*2+1},(_,i)=>{const t=i/n/2;return [U(a[0]+(c[0]-a[0])*t),-.42+j*.24,a[1]+(c[1]-a[1])*t+(i%2?0:.07*((floor(i/2)+j)%2?1:-1))]}),.035,5);void open}
  if(!s){run([L+21,8],[L+31.6,16]);run([L+21,27.4],[L+31.6,19.6]);const c=[L+34.4,17.8],r=3.2,k=14;for(let i=0;i<k-2;i++){const a=(i+1)/k*tau-PI/2,e=(i+2)/k*tau-PI/2;run([c[0]+r*sin(a),c[1]+r*cos(a)],[c[0]+r*sin(e),c[1]+r*cos(e)])}}
  if(s===1){lantern(b,U(L+7.7),y,19.9,1);lantern(b,U(L+19.6),y,12.2,-1);lantern(b,U(L+.5),y+.1,4.8,1);lantern(b,U(L+19.6),y,19.4,-1);b.put('netheap',U(L+9.2),y,17.6,1,.9)}
  if(s===2){b.put('gull',U(L+31.6),1,16,1,1);b.put('gull',U(L+36.6),.95,19.9,3,1);b.put('stool',U(L+12.6),y,17.4,0,1);b.put('bucket',U(L+11.4),y,17.3,0,1);b.put('cat',U(L+18.9),y,10.9,1,1)}
 },
 slipway(b,p,l,s,d,U){
  const {Y,u}=p,slope=(Y+2.2)/23.2,rng=streetRandom(p.seed),x=U(u)
  // The keel lies along the ways, a man's waist above them; t runs aft.
  const len=16.4,z0=2.6,top=t=>Y-slope*(z0-1.8+t*len)+.95,zt=t=>z0+t*len
  const beam=t=>2.35*(t<.42?sin(min(1,t/.42)*PI/2)**.62:1-.34*((t-.42)/.58)**2),deep=t=>2.5+1.1*(1-t)**3+.5*t*t
  const rib=(t,q)=>{const a=q*1.42;return [beam(t)*sin(a)**.55*(1-.06*q*q),top(t)+deep(t)*(1-cos(a*1.0)**.9)*1.02,zt(t)]}
  if(!s){
   const at=(t,q,f)=>{const [w,h,z]=rib(t,q);return [x+f*w,h,z]}
   b.tube('oak',0x9a7448,[0,.25,.5,.75,1].map(t=>[x,top(t)-.12,zt(t)]),.19,8)
   b.tube('oak',0xa87f50,[[x,top(0)-.12,zt(0)],[x,top(0)+.8,zt(0)-.85],[x,top(0)+2.3,zt(0)-1.5],[x,top(0)+4.3,zt(0)-1.8]],.17,8);b.tube('oak',0xa87f50,[[x,top(1)-.1,zt(1)],[x,top(1)+3.4,zt(1)+.7]],.17,8)
   for(let i=0;i<17;i++){const t=.045+i*.0575;for(const f of sides){const q=Array.from({length:8},(_,k)=>at(t,k/7,f));for(let k=0;k<7;k++)b.beam('oak',i%2?0xd3a468:0xc4955b,q[k],q[k+1],.15,.19)}
    if(i%3===1)b.beam('oak',0xb98a52,at(t,.93,-1),at(t,.93,1),.13,.17)}
   // A level stage against the curve for the caulker's feet.
   const stage=x-p.f*2.37,foot=p.foot
   for(let i=-2;i<=2;i++)b.box('oak',i%2?0xaa804e:0x926539,stage,foot-.105,7+i*.25,1.27,.105,.24)
   for(const e of sides)b.box('oak',dark,stage+.49*e,foot-.64,7,.135,.535,1.25)
   // Planked to the turn of the bilge, and then the money ran out.
   for(let k=0;k<9;k++){const last=[1,1,1,.94,.86,.86,.6,.46,.3][k];for(const f of sides){const n=ceil(12*last);for(let i=0;i<n;i++){const a=.02+i/n*last*.96,c=.02+(i+1)/n*last*.96,q0=.05+k*.075,q1=q0+.073,o=.12,P=(t,q)=>{const v=at(t,q,f);v[0]+=f*o*sin(q*1.5);v[1]-=o*cos(q*1.5);return v},A=P(a,q0),B=P(c,q0),C=P(c,q1),D=P(a,q1),col=[0xb9844f,0xc8935b,0xad7a48][(k+i%2)%3];f>0?b.face('oak',col,B,A,D,C,.85):b.face('oak',col,A,B,C,D,.85);f>0?b.face('oak',0x8d6540,A,B,C,D,.7):b.face('oak',0x8d6540,B,A,D,C,.7)}}}
   for(const f of sides)for(const q of [.98]){const r=Array.from({length:12},(_,i)=>at(.04+i*.0855,q,f));b.tube('oak',0x9c7142,r,.1,7)}
   // Shores, and the poles the staging hangs on.
   for(const t of [.16,.38,.6,.8])for(const f of sides){const v=at(t,.72,f);b.beam('oak',0x7f6547,[v[0],v[1],v[2]],[v[0]+f*2.1,Y-slope*(v[2]-1.8)-.1,v[2]+.3],.13)}
   for(const f of sides)for(const z of [3,8,13,17]){const X=x+f*4.7;b.tube('oak',0xb39468,[[X,Y-.1,z],[X,Y+5.2,z]],.075,7);if(z<17)b.box('oak',0x8f7352,X-f*.4,Y+2.4,z+2.4,.9,.07,5.4)}
   // Sheerlegs: two spars and a tackle, for anything nobody can lift.
   for(const f of sides)b.tube('oak',0xa07c50,[[x+f*3.4,Y,-3.4],[x+f*.12,Y+10.4,.6]],t=>.2-.07*t,9)
   b.beam('oak',0x8f6b44,[x-2.5,Y+2.9,-2.3],[x+2.5,Y+2.9,-2.3],.14)
   b.box('oak',0x7f6547,U(3),Y,-3.6,4,.95,1);lumber(b,U(22.6),Y,-3.8,4,1.9,1.5,rng,0)
  }
  if(s===1){
   const Q=[x,Y+10.1,.62];b.cord([[x-.05,Y+10.2,.6],[x-2.5,Y+3.4,-6]],.03);for(const e of [-.05,.05])b.cord([[Q[0]+e,Q[1],Q[2]],[Q[0]+e,Y+5.9,.9]],.016);b.put('block',x,Y+5.5,.9,0,1.3);b.put('block',x,Y+9.7,.62,0,1.3);b.beam('oak',0xd3a468,[x-1.7,Y+4.7,.9],[x+1.7,Y+4.95,.9],.3);b.cord([[x-.8,Y+4.95,.9],[x,Y+5.5,.9],[x+.8,Y+5.05,.9]],.022)
   lumber(b,U(22.6),Y,-3.8,4,1.9,1.5,rng,1)
   b.box('oak',0x6a5138,U(3),Y+.95,-3.6,4.1,.07,1.1);for(const e of [-1.5,0,1.5])b.box('plain',iron,U(3)+e,Y-.0,-3.6,.07,1.03,1.05);b.effect('smoke',U(3)-2,Y+.8,-3.6,.4,.1);b.effect('smoke',U(3)+2,Y+.8,-3.6,.4,.1);b.put('cauldron',U(3)+2.5,Y,-3.6,0,1.6)
   for(const f of sides)for(const h of [1])b.tube('oak',0xb39468,[[x+f*4.7,Y+3.4,3],[x+f*4.7,Y+3.4,17]],.04,6)
   for(const [uu,z] of [[u-7,17],[u+7,17],[u-7,2.4],[25.4,1.2],[.7,4.7]])lantern(b,U(uu),Y,z,uu<u?1:-1)
   b.put('ladder',U(u+5.2),Y,6.4,PI/2,1.5);b.put('grindstone',U(u+6.9),Y,9,0,1);b.put('anvil',U(u+6.9),Y,10.4,1,.8)
   for(let i=0;i<34;i++){const X=U(8+rng()*10),z=-3+rng()*4;b.at(X,Y+.012,z,rng()*6).box('oak',0xe0b98a,0,0,0,.05+rng()*.1,.012,.03+rng()*.04)}
  }
  if(s===2){b.put('hammer',U(u-6),Y,6.6,1,1.4);b.put('saw',U(u-6.4),Y,7.4,2,1.4);b.put('case',U(u-6.7),Y,10,0,1.1);b.put('bucket',U(u-6.6),Y,4.3,0,1);b.put('axe',U(9),Y+.4,.4,1,1.1,null,1.2);b.put('coil',U(17),Y,-.6,0,1);b.put('cat',U(22.4),Y+1.55,-3.8,1,1)}
 },
 staithe(b,p,l,s,d,U,bed){
  const {Y,L}=p,rng=streetRandom(p.seed),coal=[0x2b2a2c,0x353336,0x232224]
  const heap=(m,w,D,h,n)=>{for(let i=0;i<n;i++){const a=rng()*tau,q=sqrt(rng()),r=.1+rng()*.2;m.facets('rock',pick(coal,rng),q*w/2*sin(a),h*(1-q*q)-r*.5,q*D/2*cos(a),r,r*1.2,r*.4,5)}}
  if(!s){
   // The furnace, which goes out when the hill does.
   const m=b.at(U(6),d.quay,-2.6);m.box('stone',granite,0,-6,0,5.8,6.1,5,.5);m.box('brick',0x8f5442,0,0,0,5.4,4.4,4.6,.8);roof(m.at(0,0,0,PI/2),4.4,4.6,5.4,1.7,l.roof,.6)
   m.round('brick',0x9a5b46,p.f*1.6,0,-1.1,1.05,14.2,.62,14,false);m.round('brick',0xb87a5a,p.f*1.6,14.2,-1.1,.8,.5,.8,14)
   for(const u of [24.4,30]){for(const f of sides)b.beam('oak',oak,[U(u)+f*.62,Y+.7,6.9],[U(u)+f*.42,1.75,11.6],.08,.5);b.face('plain',0x4b4746,[U(u)-.42,1.55,11.6],[U(u)+.42,1.55,11.6],[U(u)+.62,Y+.45,6.9],[U(u)-.62,Y+.45,6.9]);b.face('plain',0x3b3736,[U(u)+.42,1.52,11.6],[U(u)-.42,1.52,11.6],[U(u)-.62,Y+.42,6.9],[U(u)+.62,Y+.42,6.9]);for(const f of sides)b.beam('oak',dark,[U(u)+f*.5,Y-2.3,7.4],[U(u)+f*.46,Y-1.05,9],.12)}
   for(const u of [24.4,30])for(const f of sides)pile(b,U(u)+f*.6,10.2,2.35,bed(u,10)-1.2,.14)
  }
  if(s===1){
   const m=b.at(U(6),d.quay,-2.6),g=m.at(0,0,2.32);g.arch(0,1.1,0,.85,.3,.36,0xc58a62,0,12);g.panel('fire',0xff8a2a,0,.05,.05,1.5,1.35);g.effect('halo',0,1.1,1,6.5);smoke(m,p.f*1.6,15,-1.1,.9);smoke(m,p.f*1.6+.2,15.7,-1,.7)
   for(const y of [3.4,8,12])lathe(m,'plain',iron,p.f*1.6,y,-1.1,[[1.05-y*.03,0],[1.09-y*.03,.02],[1.09-y*.03,.13],[1.05-y*.03,.15]],16)
   for(const e of sides)light(g,e*1.9,1.5,.02,.7,1,true,1)
   // Rails the whole length, and tubs that tip.
   for(const z of [2.72,3.68])b.beam('plain',0x55504c,[U(L-1),Y+.07,z],[U(33.4),Y+.07,z],.07,.09);for(let u=L;u<33.6;u+=.8)b.box('oak',soot,U(u),Y,3.2,.2,.035,1.5)
   for(const [k,u] of [17,20.4].entries()){const q=b.at(U(u),Y+.1,3.2);for(const e of sides)for(const f of sides)q.at(e*.62,.24,f*.5,0).tube('plain',iron,[[0,0,-.04],[0,0,.04]],.24,14)
    q.box('oak',soot,0,.36,0,1.9,.14,.9);for(const f of sides){q.face('oak',0x6d5642,...(f>0?[[-.8,.5,.42],[.8,.5,.42],[1.05,1.35,.66],[-1.05,1.35,.66]]:[[.8,.5,-.42],[-.8,.5,-.42],[-1.05,1.35,-.66],[1.05,1.35,-.66]]));q.face('oak',0x604b3a,...(f>0?[[.8,.5,.42],[.8,.5,-.42],[1.05,1.35,-.66],[1.05,1.35,.66]]:[[-.8,.5,-.42],[-.8,.5,.42],[-1.05,1.35,.66],[-1.05,1.35,-.66]]));for(const e of [-.95,0,.95])q.beam('plain',iron,[e*.84,.5,f*.44],[e*1.04,1.38,f*.68],.06,.03)}
    q.box('rock',0x1d1c1e,0,.9,0,1.8,.3,1.05);heap(q.at(0,1.15,0),1.9,1.2,.32,k?26:20)}
   for(const [z,a,c] of [[1.95,0,34],[6.85,L,34]])for(const h of [.55,1.02])b.beam('oak',honey,[U(a+(a?0:L)),Y+h,z],[U(c),Y+h,z],.09,.1);for(let u=L;u<=34.2;u+=2.04)for(const z of [1.95,6.85])b.box('oak',oak,U(u),Y-.1,z,.12,1.16,.12);for(const h of [.55,1.02])b.beam('oak',honey,[U(34.1),Y+h,1.95],[U(34.1),Y+h,6.85],.09,.1)
   hull(b,U(27.2),.1,12.6,PI/2,{L:12,B:3.6,D:.8,F:.75,rise:.45,stern:.7,strakes:6,paint:0x2f3a40,trim:0xaa3822,floor:.1,bench:[]});for(const u of [24.4,30]){b.at(U(u),.1,12.4).box('rock',0x1d1c1e,0,.1,0,3,.4,2);heap(b.at(U(u),.45,12.4),3.4,2.6,.95,60)}
   for(const u of [12,23,33.4])lantern(b,U(u),Y,6.4,u<20?1:-1);lantern(b,U(.6),d.quay,5.2,1)
  }
  if(s===2){b.put('spade',U(14.6),Y,2.4,1,1.1,null,.25);b.put('bucket',U(15.2),Y,2.6,0,1);b.put('stool',U(32.6),Y,3,0,1);b.put('lantern',U(32.6),Y+.42,3,0,1);b.put('gull',U(28),Y+1.08,6.85,1,1)}
 }
}
// A road over the water on round arches. The frame is at its crown.
function arcade(b,w,d,bottom,n,colour){
 const len=w/n,r=len/2-1.05,rise=-.55
 b.face('pave',0xd2c1a9,[-w/2,0,d/2],[w/2,0,d/2],[w/2,0,-d/2],[-w/2,0,-d/2])
 for(let i=0;i<=n;i++){const x=(i-n/2)*len;b.box('stone',colour,x,bottom,0,i&&i<n?1.96:1.2,-bottom-.1,d+.3,.5);if(i&&i<n)for(const f of sides)b.at(x,0,f*(d/2+.1),f>0?0:PI).round('stone',colour,0,bottom,0,.98,-bottom-1.1,.98,3)}
 for(let i=0;i<n;i++)b.arch((i+.5-n/2)*len,rise-r,0,r,.62,d,0xc5af93,-.02,14)
 for(const f of sides)b.box('stone',lime,0,-.12,f*(d/2+.04),w,.16,.2)
}
const U0=(p,u)=>p.f*(p.q+u)

// One of the fronts, a stage at a time. The frame is the town's own.
export function front(b,p,l,stage,d){
 const U=u=>U0(p,u)
 make[p.kind]?.(b.at(-p.x,-p.y,-p.z),p,l,stage,d,U,(u,z)=>d.height(U(u),z))
}
