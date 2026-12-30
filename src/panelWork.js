import {lift,line,tread,roofRise,isLong,isPorch,levelOf,edgeSlot,floorSlot,postSpot} from '../shared/joinery.js'
import {Kit,dice,coats} from './panelKit.js'

// The joiner's pattern book: every piece one can fit to a 3 m bay. Walls stand on
// the line between two bays, x along it and z out into the weather.
const {PI,sin,cos,atan2,hypot,abs,min,max,round,ceil,floor,sqrt}=Math
const sides=[-1,1]
// What each trim paints: boards, joinery, shutters and doors, cushions.
const paints={
 sound:[0xaebcb4,0xece3cf,0x2a6466,0x8c3d31],ember:[0x8f3b2b,0xeee3cb,0x2c3b33,0xb9a06a],moss:[0x6f7d5b,0xefe6d0,0x2f4a37,0x96402f],
 ink:[0x566676,0xebe5d8,0x22344b,0xb58a45],chalk:[0xe7ddc7,0xf2ebdb,0x30503f,0x8c3d31]
}
for(const list of Object.values(paints))for(const c of list)coats.add(c)
coats.add(0xb9d0cf).add(0xb3cbca)
const oak=0x7d5536,dark=0x4f3523,honey=0xb5824e,iron=0x2c2a28,brass=0xb98a3c,ash=0x3a3632,mortar=0xcfc3ab
const pine=[0xc08f5a,0xb98753,0xc79763,0xb17f4d,0xc3925e]
const logs=[0xa06d3f,0x96653a,0xa87546,0x9c6a3e,0x8f6037,0xa47142]
const stones=[0xb9ab95,0xa79a86,0xc4b7a1,0x9c9284,0xb0a28c]
const quoins=[0xfff6e4,0xe6dac6,0xf6ead4,0xd9ccb6]
const tiles={shake:[0x86593d,0x936547,0x7b5039,0x9c6f4d,0x73492f,0x8b6046],silver:[0x8f887a,0x9d9687,0x817a6d,0xa59d8c,0x8a7f6d,0x958d7f],
 slate:[0x5d6872,0x535e69,0x67727b,0x4b5661,0x606a70],copper:[0x5b9484,0x548b7c,0x64a08f,0x4e8375]}
export const depth={stone:.19,brick:.17,log:.13,batten:.08,timber:.08,lime:.1}
const thick=mat=>depth[mat]||.08,laid=mat=>mat==='stone'||mat==='brick'

// ---- Walls -----------------------------------------------------------------
// How high a wall may go at x: up to the next floor, or to the slope of a roof.
const topOf=cut=>!cut?()=>lift:x=>max(0,lift*(1.5+x*cut)/3-.13)
// The wall cut into upright strips, clear of its openings.
function strips(cut,holes,y0=0){
 const top=topOf(cut),xs=new Set([-1.5,1.5]),out=[]
 if(cut)xs.add(cut*(-1.5+3*.13/lift))
 for(const h of holes)for(const x of h.xs)xs.add(x)
 const list=[...xs].sort((a,b)=>a-b)
 for(let i=1;i<list.length;i++){
  const a=list[i-1],b=list[i],m=(a+b)/2,A=max(y0,top(a)),B=max(y0,top(b))
  if(b-a<1e-4||top(m)<=y0+.01)continue
  const h=holes.find(h=>m>h.xs[0]&&m<h.xs.at(-1))
  if(!h){out.push([a,b,y0,y0,A,B]);continue}
  if(max(h.lo(a),h.lo(b))>y0+.01)out.push([a,b,y0,y0,h.lo(a),h.lo(b)])
  if(max(A-h.hi(a),B-h.hi(b))>.01)out.push([a,b,h.hi(a),h.hi(b),A,B])
 }
 return out
}
const rect=(x0,x1,y0,y1)=>({xs:[x0,x1],lo:()=>y0,hi:()=>y1})
// A quarter of a round window, its square corner towards the ridge.
const quarter=(cut,r=.98,x=1.26,y=.5,n=6)=>({xs:Array.from({length:n+1},(_,i)=>cut*(x-r*cos(i/n*PI/2))).sort((a,b)=>a-b),lo:()=>y,hi:q=>y+sqrt(max(0,r*r-(x-q*cut)**2)),r,x:x*cut,y})
const split=([a,b,c,d,e,f],n)=>Array.from({length:n},(_,i)=>{const p=i/n,q=(i+1)/n,m=(u,v,t)=>u+(v-u)*t;return [m(a,b,p),m(a,b,q),m(c,d,p),m(c,d,q),m(e,f,p),m(e,f,q)]})

function lining(k,list,z){
 // Pine boards up the inside of a room.
 for(const s of list)for(const q of split(s,max(1,round((s[1]-s[0])/.2)))){const i=round((q[0]+1.5)*5);k.slice('wood',pine[(i*7+2)%5],q,z,true,{grain:true,u:dice(i)*5,v:i*.31})}
}
function field(k,mat,cut,holes,{level=0,paint,inside=true,lap=0}){
 const [body,trim]=paint,list=strips(cut,holes),t=thick(mat),top=topOf(cut)
 if(mat==='log'){
  // Courses of round logs, the same all along a wall, with lime between them.
  for(const s of list){k.slice('plaster',mortar,s,.075,false);k.slice('plaster',mortar,s,-.075,true)}
  for(let j=0;j<11;j++){
   const y=.125+j*.25,runs=[]
   for(const [a,b,c,d,e,f] of list){
    let p=a,q=b
    // Where the log would come through a slope or into a round opening it stops.
    const bite=(u,v,sign,by)=>{const U=sign*(u-y)+by,V=sign*(v-y)+by;if(U<=0&&V<=0){q=p;return}if(U<0)p=max(p,a+(b-a)*U/(U-V));else if(V<0)q=min(q,a+(b-a)*U/(U-V))}
    bite(c,d,-1,c>.01||d>.01?-.04:.2);bite(e,f,1,cut?-.1:-.04)
    if(q-p<.04)continue
    const last=runs.at(-1);if(last&&p-last[1]<.002)last[1]=q;else runs.push([p,q])
   }
   for(const [a,b] of runs)k.log(logs[j%logs.length],a,b,y,0,.133-.004*(j%3),{v:j*.37,u:j*.23})
  }
  return
 }
 if(laid(mat)){for(const s of list){k.slice(mat,0xffffff,s,t,false);k.slice(mat,0xffffff,s,-t,true,{u:.7,v:.4})}return}
 if(mat==='batten'){
  for(const s of list)k.slice('wood',body,s,t,false,{grain:true,k:.97})
  if(inside)lining(k,list,-t)
  for(let i=0;i<10;i++){
   const x=-1.35+i*.3
   for(const [a,b,c,d,e,f] of list)if(x>a&&x<b){const p=(x-a)/(b-a),l=c+(d-c)*p,u=e+(f-e)*p;if(u-l>.05)k.box('wood',body,x,(l+u)/2,t+.011,.052,u-l,.022,'bud')}
  }
  if(!cut&&level)k.box('wood',trim,0,.07,t+.018,3,.15+lap,.036,'blr')
  return
 }
 // Half-timbering: boards or limewash between a dark frame.
 for(const side of sides){
  if(mat==='lime')for(const s of list)k.slice('plaster',0xffffff,s,side*t*.7,side<0)
  else if(side<0)lining(k,list,-t*.8)
  else for(const s of list)for(const q of split(s,max(1,round((s[1]-s[0])/.2)))){const i=round((q[0]+1.5)*5);k.slice('wood',pine[(i*7+2)%5],q,t*.8,false,{grain:true,u:dice(i)*5,v:i*.31,k:.82})}
 }
 if(cut)return
 const d=2*t+.05
 if(holes.some(o=>o.lo(0)===0)){for(const s of sides)k.box('wood',dark,s*1.125,.09+lap/2,0,.75,.18+lap,d,'lrd')}else k.box('wood',dark,0,.09+lap/2,0,3,.18+lap,d,'lrd');k.box('wood',dark,0,lift-.12,0,3,.16+lap,d,'lru')
 if(!holes.length)for(const side of sides)for(const s of sides)k.beam('wood',oak,[s*1.36,.2,side*(t+.004)],[s*.28,lift-.22,side*(t+.004)],.035,.13,1,false)
}
// The frame that covers the raw edges of an opening.
function casing(k,t,[x0,x1,y0,y1],color,{sill=true,w=.1,lintel=false}={}){
 const d=2*t+.06,h=y1-y0,m=(x0+x1)/2
 for(const [x,s] of [[x0,-1],[x1,1]])k.box('wood',color,x+s*(w/2-.012),(y0+y1)/2,0,w,h,d,'ud')
 if(lintel)k.box('stone',0xf2e6d0,m,y1+.12,0,x1-x0+2*w+.16,.26,d+.02)
 else{k.box('wood',color,m,y1+.06,0,x1-x0+2*w+.03,.13,d+.012);k.box('wood',color,m,y1+.142,0,x1-x0+2*w+.1,.035,d+.09)}
 if(sill){k.box(lintel?'stone':'wood',lintel?0xf2e6d0:color,m,y0-.035,.045,x1-x0+2*w+.08,.075,d+.13)}
 else if(!y0)k.box('wood',oak,m,.012,0,x1-x0-.024,.024,d+.012,'d')
}
// One sheet of glass. Lit from behind at night, and clear to whoever stands inside.
function pane(k,a,b,c,d,seed=0){
 // Each sheet lies inside a single quarry of the leaded glass, so that it sits
 // a little out of true without any lead across it. Lower panes glow the more.
 const h=a[1]%lift,m=floor(dice(seed,a[0],h)*40),n=m+round(12*max(.1,h-.5)),at=(p,q)=>{const x=n+.25+.5*p,y=m+.25+.5*q;return [(x+y)/18,(x-y)/12]}
 k.face('glass',0xffffff,[a,b,c,d],[at(0,0),at(1,0),at(1,1),at(0,1)])
}
// Two sashes, one above the other, each with its own bars.
function sashes(k,x0,x1,y0,y1,z,color,seed=0,bars=1){
 const w=x1-x0,h=y1-y0,x=(x0+x1)/2,y=(y0+y1)/2,s=.045
 for(const e of sides)k.box('wood',color,x+e*(w-s)/2,y,z,s,h,.05,'ud')
 for(const e of sides)k.box('wood',color,x,y+e*(h-s)/2,z,w-2*s,s+.015,.05,'lr')
 k.box('wood',color,x,y,z,w,.05,.062,'lr')
 for(let i=1;i<=bars;i++)k.box('wood',color,x0+w*i/(bars+1),y,z,.022,h,.034,'ud')
 for(let i=0;i<=bars;i++)for(const [a,b] of [[y0,y],[y,y1]])pane(k,[x0+w*i/(bars+1),a,z],[x0+w*(i+1)/(bars+1),a,z],[x0+w*(i+1)/(bars+1),b,z],[x0+w*i/(bars+1),b,z],seed+i*3+a)
}
function shutter(k,x,y0,y1,z,w,color){
 const h=y1-y0,y=(y0+y1)/2
 for(const e of sides)k.box('wood',color,x+e*(w/2-.035),y,z,.07,h,.04,'b')
 for(const v of [y0+.05,y,y1-.05])k.box('wood',color,x,v,z,w-.14,.1,.04,'blr')
 k.box('wood',color,x,y,z-.012,w-.14,h-.1,.012,'blrud',.8)
 const s=k.detail
 for(const [a,b] of [[y0+.1,y-.05],[y+.05,y1-.1]])for(let v=a+.035;v<b-.01;v+=.07)s.face('wood',color,[[x-w/2+.07,v-.028,z+.012],[x+w/2-.07,v-.028,z+.012],[x+w/2-.07,v+.028,z-.006],[x-w/2+.07,v+.028,z-.006]],null,1.05)
 for(const v of [y0+.22,y1-.22])s.box('metal',iron,x,v,z+.024,w,.03,.008,'b')
}
function leaf(k,x,color,trim,seed){
 // One leaf of a double door, .74 m wide, hung from its outer edge.
 const w=.729,h=2.17
 for(const e of sides)k.box('wood',color,x+e*(w/2-.055),h/2+.02,0,.11,h,.056,'ud')
 for(const [y,q] of [[.13,.22],[1.02,.16],[h-.045,.13]])k.box('wood',color,x,y,0,w-.22,q,.056,'lr')
 k.box('wood',color,x,.58,0,w-.22,.74,.024,'lrud',.88);k.box('wood',color,x,.58,0,.05,.74,.05,'ud')
 for(const y of [1.36,1.62,1.88])k.box('wood',color,x,y,0,w-.22,.026,.036,'lr')
 k.box('wood',color,x,1.6,0,.026,1,.041,'ud')
 for(const [i,a] of [x-w/2+.11,x].entries())for(const [j,y] of [1.1,1.36,1.62,1.88].entries())pane(k,[a,y,0],[a+w/2-.11,y,0],[a+w/2-.11,y+.26,0],[a,y+.26,0],seed+i+j*2)
}
const latch=(k,x,z)=>{const s=k.detail;for(const e of sides){s.box('metal',brass,x,1.03,z+e*.034,.05,.2,.008);s.lathe('metal',brass,x,1.05,z+e*.05,[[.012,-.012],[.028,0],[.026,.016],[0,.026]],7)}}
function fieldstone(k,x,y,z,w,h,d,leave=''){k.box('stone',0xffffff,x,y,z,w,h,d,leave)}

// The breast of a fireplace in the room, and its stack up the outside.
function hearth(k,{t,stack,breast,drop}){
 const z=-t
 // Two cheeks, an arch of cut stone and the wall above it, up to the top.
 for(const s of sides)fieldstone(k,s*.8,.52,z-.29,.66,1.04,.58,'fd')
 const h=max(1.7,breast),narrow=breast>2.9?.84:1.02
 fieldstone(k,0,1.36,z-.27,2.25,.66,.54,'fd')
 for(let i=0;i<7;i++){const a=(i-3)*.21,x=sin(a)*.62,y=.44+cos(a)*.6;k.at(0,0,0).box('stone',i===3?0xf2e3c8:stones[i%5],x,y+.05,z-.59-.004*(i%2),.17,.26-.02*abs(i-3),.06,'f')}
 fieldstone(k,0,(h+1.69)/2,z-.23,2*narrow,h-1.69,.46,'fd')
 // Firebox, lined with soot.
 k.box('stone',ash,0,.5,z-.06,.98,1.02,.02,'',.45)
 for(const s of sides)k.face('stone',ash,s>0?[[.466,0,z-.58],[.466,0,z],[.466,1.04,z],[.466,1.04,z-.58]]:[[-.466,0,z],[-.466,0,z-.58],[-.466,1.04,z-.58],[-.466,1.04,z]],null,.6)
 k.face('stone',ash,[[-.5,1.02,z],[-.5,1.02,z-.58],[.5,1.02,z-.58],[.5,1.02,z]].reverse(),null,.4)
 k.box('stone',0xc9bba3,0,.035,z-.55,2.3,.09,1.1,'d')
 // The mantel is one squared log on two corbels.
 for(const s of sides)k.box('stone',0xd8cab0,s*.86,1.36,z-.62,.2,.26,.2,'f')
 k.beam('wood',oak,[-1.28,1.56,z-.62],[1.28,1.56,z-.62],.34,.19)
 // Logs on a pair of dogs.
 for(const s of sides){k.box('metal',iron,s*.3,.2,z-.3,.03,.05,.42);k.box('metal',iron,s*.3,.27,z-.5,.035,.36,.035)}
 k.log(0x5a3f2a,-.4,.4,.29,z-.33,.075,{sides:7,caps:'-+',end:0x3a2a1e});k.log(0x4a3323,-.36,.38,.28,z-.18,.07,{sides:7,caps:'-+',end:0x3a2a1e});k.log(0x64462e,-.34,.33,.41,z-.25,.065,{sides:7,caps:'-+',end:0x3a2a1e})
 k.box('stone',ash,0,.09,z-.28,.7,.05,.36,'d',.5)
 if(!stack)return
 // Outside: broad at the foot, drawn in at the shoulders, and capped.
 const o=t-.02,w0=.92,w1=.46,d0=.9,d1=.74,y0=1.45,y1=2.35,top=stack-.42
 const ring=(a,b,A,B,c,d)=>{
  const uv=p=>[p[0]+p[2],p[1]*12/11]
  k.face('stone',0xffffff,[[-a,c,o+b],[a,c,o+b],[A,d,o+B],[-A,d,o+B]],uv)
  k.face('stone',0xffffff,[[a,c,o+b],[a,c,o],[A,d,o],[A,d,o+B]],uv);k.face('stone',0xffffff,[[-a,c,o],[-a,c,o+b],[-A,d,o+B],[-A,d,o]],uv)
 }
 ring(w0,d0,w0,d0,-drop,y0);ring(w0,d0,w1,d1,y0,y1)
 for(const s of sides)k.beam('stone',0xe4d7bf,[s*(w0+.01),y0,o+d0/2],[s*(w1+.01),y1,o+d1/2],d0+.06,.06)
 if(top>y1)ring(w1,d1,w1,d1,y1,top)
 // Where it stands clear of the roof it has a back as well.
 k.face('stone',0xffffff,[[w1,y1,o],[-w1,y1,o],[-w1,top,o],[w1,top,o]],p=>[p[0],p[1]*12/11])
 k.box('stone',0xd9ccb4,0,top+.06,o+d1/2,2*w1+.12,.12,d1+.12);k.box('stone',0xc7b9a0,0,top+.19,o+d1/2,2*w1+.24,.14,d1+.24)
 for(const s of sides)k.lathe('plaster',0xb5654a,s*.21,top+.26,o+d1/2,[[.15,0],[.13,.05],[.11,.24],[.135,.27],[.135,.31],[.09,.31],[.08,.1]],10)
}
// A window that steps out over the garden, with a seat in it.
function oriel(k,t,paint,mat){
 const [body,trim,shut,cloth]=paint,W=1.22,w=.72,D=.86,o=t-.02
 const plan=[[-W,o],[-w,o+D],[w,o+D],[W,o]]
 for(let i=0;i<3;i++){
  const [a,b]=[plan[i],plan[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],n=hypot(dx,dz),q=k.at(a[0],0,a[1],-atan2(dz,dx))
  // Facing out: x runs along this side, z away from the room.
  const skinOf=laid(mat)?[mat,0xffffff]:mat==='lime'?['plaster',0xffffff]:['wood',mat==='log'?0x8f6037:body]
  q.box(skinOf[0],skinOf[1],n/2,.17,-.03,n,1.02,.06,'lrdu')
  if(mat==='batten')for(let x=.12;x<n-.05;x+=.24)q.box('wood',body,x,.17,.01,.045,1.02,.022,'bd')
  for(const x of [0,n])q.box('wood',trim,x,1.36,-.03,.11,1.5,.11,'ud')
  q.box('wood',trim,n/2,.7,-.01,n+.06,.07+.008*(i%2),.16);q.box('wood',trim,n/2,2.18,-.02,n+.06,.16+.008*(i%2),.12);q.box('wood',trim,n/2,2.28,.01,n+.14,.05+.008*(i%2),.2)
  if(i===1)for(const e of [0,1])sashes(q,.06+e*(n/2-.02),n/2-.02+e*(n/2-.04),.735,2.1,-.03,trim,i*7+e)
  else sashes(q,.06,n-.06,.735,2.1,-.03,trim,i*7)
  if(i===1)q.box('wood',trim,n/2,1.42,-.02,.07,1.36,.08,'ud')
 }
 // Under it a moulded skirt, above it a hood of shakes.
 const under=plan.map(([x,z])=>[x*.72,-.62,o+(z-o)*.55]),foot=plan.map(([x,z])=>[x,-.34,z])
 for(let i=0;i<3;i++)k.face('wood',trim,[under[i],under[i+1],foot[i+1],foot[i]])
 k.face('wood',trim,[...under].reverse())
 k.face('wood',trim,[...foot].reverse(),null,.8)
 const eave=[[-W-.14,o],[-w-.08,o+D+.16],[w+.08,o+D+.16],[W+.14,o]],crown=[[-.95,o],[-.42,o+.2],[.42,o+.2],[.95,o]]
 for(let j=0;j<4;j++){
  const lerp=(p,q,f)=>p+(q-p)*f,ringAt=f=>eave.map((p,i)=>[lerp(p[0],crown[i][0],f),2.3+.42*f,lerp(p[1],crown[i][1],f)])
  const a=ringAt(j/4),b=ringAt((j+1)/4)
  for(let i=0;i<3;i++){
   const n=i===1?6:4
   for(let s=0;s<n;s++){
    const at=(ring,f,y)=>{const p=ring[i],q=ring[i+1];return [lerp(p[0],q[0],f),p[1]+y,lerp(p[2],q[2],f)]}
    k.face('roof',tiles.shake[(j*7+s*3+i)%6],[at(a,s/n,.03),at(a,(s+1)/n,.03),at(b,(s+1)/n,.012),at(b,s/n,.012)])
   }
   k.face('roof',tiles.shake[(j+i)%6],[a[i],a[i+1],[a[i+1][0],a[i+1][1]+.03,a[i+1][2]],[a[i][0],a[i][1]+.03,a[i][2]]],null,.7)
  }
 }
 // The seat, with a cushion and a pair of pillows.
 const seat=[[-W,-t-.1],[W,-t-.1],[W,o],[w,o+D-.05],[-w,o+D-.05],[-W,o]]
 k.face('wood',honey,seat.map(([x,z])=>[x,.47,z]).reverse(),p=>[p[0],p[2]])
 k.box('wood',trim,0,.235,-t-.08,2*W,.47,.03,'fdu')
 for(const x of [-.8,0,.8])k.box('wood',trim,x,.23,-t-.1,.6,.3,.02,'fd',.93)
 k.box('plaster',cloth,0,.51,o+.297,1.5,.09,.86,'d')
 for(const s of sides)k.at(s*.62,.66,o+.5,s*.5).box('plaster',s>0?0xe8dcc2:cloth,0,0,0,.4,.3,.13)
 // The ceiling of the window and the wall on either side of the way in.
 k.face('wood',trim,seat.map(([x,z])=>[x,2.17,z]),p=>[p[0],p[2]],.95)
}
export function wall(k,part,{level=0,cut=0,paint,stack=0,breast=0,drop=.6,lap=0}){
 const {kind,mat}=part,t=thick(mat),[body,trim,shut]=paint,o={level,paint,lap}
 const lintel=laid(mat)
 if(kind==='wall'||kind==='hearth'){
  field(k,mat,cut,[],o)
  if(kind==='hearth')hearth(k,{t,stack,breast,drop})
  else if(mat!=='log'&&!laid(mat)&&!cut&&!level)k.box('wood',mat==='batten'?trim:dark,0,.07+lap/2,-t-.012,3,.14+lap,.024,'flrd')
  return
 }
 if(cut&&(kind==='window'||kind==='glazed'||kind==='bay')){
  // Under a slope there is room for a quarter light only.
  const q=quarter(cut);field(k,mat,cut,[q],o)
  const d=2*t+.06,n=8,at=(a,r)=>[q.x-cut*cos(a)*r,q.y+sin(a)*r]
  for(let i=0;i<n;i++){
   const a=i/n*PI/2,b=(i+1)/n*PI/2,[x0,y0]=at(a,q.r-.02),[x1,y1]=at(b,q.r-.02),[u0,v0]=at(a,q.r+.09),[u1,v1]=at(b,q.r+.09)
   for(const s of sides){const f=[[x0,y0,s*d/2],[x1,y1,s*d/2],[u1,v1,s*d/2],[u0,v0,s*d/2]];k.face('wood',trim,(s>0)===(cut>0)?f.reverse():f)}
   const f=[[x0,y0,d/2],[x1,y1,d/2],[x1,y1,-d/2],[x0,y0,-d/2]];k.face('wood',trim,cut>0?f:f.reverse(),null,.85)
   const g=[[u0,v0,d/2],[u1,v1,d/2],[u1,v1,-d/2],[u0,v0,-d/2]];k.face('wood',trim,cut>0?g.reverse():g)
  }
  k.box('wood',trim,q.x+cut*.03,q.y+q.r/2,0,.1,q.r+.14,d,'d');k.box('wood',trim,q.x-cut*q.r/2,q.y-.03,.03,q.r+.2,.08,d+.074)
  for(const a of [PI/6,PI/3])k.beam('wood',trim,[q.x,q.y,0],[...at(a,q.r),0],a<1?.03:.038,.026,1,false)
  for(let i=0;i<3;i++){const A=i*PI/6,B=(i+1)*PI/6,p=[[q.x,q.y,0]];for(let j=0;j<=3;j++)p.push([...at(A+(B-A)*j/3,q.r),0]);k.face('glass',0xffffff,cut>0?p.reverse():p,v=>[(9.5+(v[0]-q.x)*.5+i*2)/9,(4+(v[1]-q.y)*.4)/6])}
  return
 }
 if(kind==='lights'){
  // Nothing but glass from the sill to the plate, or to the slope of the roof.
  const top=topOf(cut),sill=.34,on=cut&&cut*(3*(sill+.13)/lift-1.5),hole={xs:cut?[on,cut*1.5].sort((a,b)=>a-b):[-1.5,1.5],lo:()=>sill,hi:()=>lift}
  field(k,mat,cut,[hole],o)
  const w=.72,d=2*t+.04,at=[-1.44,-.72,0,.72,1.44],head=x=>max(0,top(x)-(cut?.1:.12)),rows=[sill,2.02,lift]
  k.box(lintel?'stone':'wood',lintel?0xf2e6d0:trim,cut?(on+cut*1.5)/2:0,sill-.03,.03,cut?abs(cut*1.5-on)+.014:3,.08+lap,d+.114,cut?'':'lr')
  for(const [i,x] of at.entries()){const h=head(x*(cut?.985:1));if(h>sill+.04){const m=i===2?.11:i%4?.075:.12;k.box('wood',trim,x,(sill+h)/2,0,m,h-sill+(cut?.05:0),i%4?.13:.17,'ud')}}
  if(cut){const a=on,b=cut*1.5;k.beam('wood',trim,[a,top(a)-.05,0],[b,top(b)-.05,0],.18,.13,1,false)}
  else k.box('wood',trim,0,lift-.07,0,3,.14+lap,.19,'lr')
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
   // Every light is cut off where the rafters are.
   const a=at[i]+.03,b=at[i+1]-.03,y0=rows[j],y1=rows[j+1],box=[[a,y0],[b,y0],[b,y1],[a,y1]],pts=[]
   for(let n=0;n<4;n++){const p=box[n],q=box[(n+1)%4],u=head(p[0])-p[1],v=head(q[0])-q[1];if(u>=0)pts.push(p);if(u*v<0){const f=u/(u-v);pts.push([p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f])}}
   if(pts.length<3||max(...pts.map(p=>p[1]))-y0<.05)continue
   const n=floor(dice(i,j,level+3)*40);k.face('glass',0xffffff,pts.map(p=>[...p,0]),p=>{const x=n+.25+.5*(p[0]-a)/w,y=n+round(12*max(.1,(y0+.4)%lift-.5))+.25+.5*(p[1]-y0)/1.7;return [(x+y)/18,(x-y)/12]})
   // Bars across the lower lights, and a rail between them and the fanlights.
   if(!j)for(const y of [.9,1.46])if(min(head(a),head(b))>y)k.box('wood',trim,(a+b)/2,y,0,b-a,.026,.045,'lr')
   if(j&&min(head(a),head(b))>rows[1])k.box('wood',trim,(a+b)/2,rows[1],0,b-a,.09,.12,'lr')
   if(j&&!cut)k.box('wood',trim,(a+b)/2,(rows[1]+lift)/2,0,.026,lift-rows[1],.045,'ud')
  }
  return
 }
 if(kind==='window'){
  // Open to the air, with a pair of shutters folded back.
  field(k,mat,0,[rect(-.72,.72,.9,2.12)],o);casing(k,t,[-.72,.72,.9,2.12],mat==='timber'||mat==='lime'?dark:trim,{lintel})
  for(const x of [-.24,.24])k.box('wood',dark,x,1.51,0,.045,1.22,.06,'ud');k.box('wood',dark,0,1.62,0,1.44,.045,.068,'lr')
  for(const s of sides)shutter(k,s*1.11,.88,2.14,t+.032,.52,shut)
  return
 }
 if(kind==='glazed'){
  const y0=.8,y1=2.24
  field(k,mat,0,[rect(-.67,.67,y0,y1)],o);casing(k,t,[-.67,.67,y0,y1],trim,{lintel})
  k.box('wood',trim,0,(y0+y1)/2,0,.09,y1-y0,.12,'ud')
  for(const s of [0,1])sashes(k,s?.045:-.66,s?.66:-.045,y0+.005,y1,.02,trim,s*5+level)
  if(mat==='batten'||mat==='lime')for(const s of sides)shutter(k,s*1.06,y0-.02,y1+.02,t+.032,.46,shut)
  return
 }
 if(kind==='bay'){
  field(k,mat,0,[rect(-1.2,1.2,.47,2.17)],o);casing(k.at(0,lap,0),t-.02,[-1.2,1.2,.47,2.17],trim,{sill:false,w:.09})
  oriel(k.at(0,lap,0),t,paint,mat);return
 }
 // Doors, and doorways without one.
 const w=.75,h=2.2
 field(k,mat,0,[rect(-w,w,0,h)],o);casing(k,t,[-w,w,0,h],trim,{sill:false,lintel,w:.12})
 if(kind==='arch'){
  for(const s of sides)for(let i=0;i<5;i++){
   // A flat curve from the jambs to the head.
   const f=i/5,g=(i+1)/5,q=u=>[s*(w-.42*u),h-.34*(1-u)**2]
   const [a,b]=[q(f),q(g)];for(const z of sides){const p=[[a[0],a[1],z*(t+.02)],[b[0],b[1],z*(t+.02)],[b[0],h,z*(t+.02)],[a[0],h,z*(t+.02)]];k.face('wood',trim,(s>0)===(z>0)?p.reverse():p)}
   const p=[[a[0],a[1],t+.02],[b[0],b[1],t+.02],[b[0],b[1],-t-.02],[a[0],a[1],-t-.02]];k.face('wood',trim,s>0?p:p.reverse(),null,.8)
  }
  return
 }
}
function doorLeaves(p,tone,paint,flip){
 return sides.map(side=>({side,flip,part:p,key:'leaf,'+tone+','+side,draw(k){
  leaf(k,-side*.3645,paint[2],paint[1],side+3)
  latch(k,-side*.665,0)
 }}))
}
export function railing(k,part,[a,b]=[2,2],paint){
 // Its line lies just inside the edge. Each end has a newel unless next door has.
 const {mat}=part,[body,trim]=paint,z=-.13,x0=a===2?-1.37:-1.5,x1=b===2?1.37:1.5,w=x1-x0,m=(x0+x1)/2
 if(laid(mat)||mat==='lime'){
  const [s,c]=laid(mat)?[mat,0xffffff]:['plaster',0xffffff]
  k.box(s,c,m,.44,z,w,.88,.26,'d');k.box('stone',0xe4d8c2,m,.945,z,w+.04,.13,.36)
  for(const [x,n] of [[x0,a],[x1,b]])if(n)k.box('stone',0xe4d8c2,x,.54,z,.38,1.1,.38,'d')
  return
 }
 if(mat==='log'){
  for(const [x,n] of [[x0,a],[x1,b]])if(n)k.at(x,0,z).log(logs[2],-.02,1.12,0,0,.085,{along:'y'})
  k.log(logs[1],x0,x1,.93,z,.06,{sides:7});k.log(logs[3],x0,x1,.16,z,.05,{sides:7})
  for(let i=0;i<9;i++)k.beam('wood',logs[i%6],[x0+w*(i+.5)/9,.16,z],[x0+w*(i+.5)/9+.05*sin(i*2.4),.93,z],.055,.055,1,false)
  return
 }
 const fancy=mat==='batten',c=fancy?trim:oak
 for(const [x,n] of [[x0,a],[x1,b]])if(n){
  k.box('wood',c,x,.52,z,.14,1.04,.14,'d');k.box('wood',c,x,1.06,z,.2,.05,.2);k.box('wood',c,x,.1,z,.18,.2,.18,'d')
  if(fancy)k.lathe('wood',c,x,1.08,z,[[.05,0],[.035,.03],[.075,.09],[.055,.15],[0,.17]],8)
 }
 k.box('wood',c,m,.965,z,w,.06,.13,'lr');k.box('wood',c,m,.905,z,w,.07,.06,'lru');k.box('wood',c,m,.13,z,w,.09,.07,'lr')
 if(fancy){const n=13;for(let i=0;i<n;i++){const x=x0+w*(i+.5)/n;k.box('wood',c,x,.52,z,.042,.74,.042,'ud');k.detail.box('wood',c,x,.52,z,.062,.16,.062)}}
 else{
  for(const s of sides)k.beam('wood',c,[x0+.08,s>0?.18:.87,z+s*.018],[x1-.08,s>0?.87:.18,z+s*.018],.035,.07,1,false)
  k.box('wood',c,m,.52,z,.07,.74,.09,'ud')
 }
}
export function ladder(k,part){
 for(const s of sides){k.beam('wood',dark,[s*.659,-part.drop,-.08],[s*.659,1.06,-.08],.1,.1);k.detail.box('metal',iron,s*.659,.1,-.08,.12,.06,.12)}
 for(let y=-.24;y>-part.drop;y-=.28)k.box('wood',honey,0,y,-.08,1.345,.07,.086,'lr')
}
// Down to the ground, one tread at a time, with a rail for the hand.
export function steps(k,part,paint,[p,q]=[2,2]){
 const n=part.n||1,[,trim]=paint,{rise,run,half}=tread,x0=p?-half-.03:-1.5,x1=q?half+.03:1.5,m=(x0+x1)/2,w=x1-x0
 for(let i=0;i<n;i++){
  const y=-(i+1)*rise,z=run*(i+.5)
  k.box('wood',pine[(i*3)%5],m,y-.03,z+.015,w,.06,run+.05,'');k.box('wood',dark,m,y-.15,z+run*.4,w,.18,.03,'')
 }
 k.beam('wood',oak,[0,-rise-.17,.02],[0,-(n+1)*rise-.1,n*run],.09,.24)
 for(const s of sides){
  if(!(s<0?p:q))continue
  const x=s*(half-.02)
  k.beam('wood',oak,[x,-rise-.17,.02],[x,-(n+1)*rise-.1,n*run],.09,.3)
  if(n<2)continue
  const a=[s*(half+.04),0,.1],b=[s*(half+.04),-(n-.4)*rise,n*run-.1]
  for(const p of [a,b]){k.box('wood',trim,p[0],p[1]+.34,p[2],.13,1.34,.13,'d');k.box('wood',trim,p[0],p[1]+1.03,p[2],.19,.05,.19);k.lathe('wood',trim,p[0],p[1]+1.05,p[2],[[.045,0],[.03,.03],[.075,.095],[.055,.155],[0,.175]],8)}
  const rail=(h,w,d)=>k.beam('wood',trim,[a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],w,d,1,false)
  rail(.92,.1,.07);rail(.12,.06,.07)
  const m=max(1,round((b[2]-a[2])/.2))
  for(let i=1;i<m;i++){const f=i/m,y=a[1]+(b[1]-a[1])*f;k.box('wood',trim,a[0],y+.52,a[2]+(b[2]-a[2])*f,.038,.78,.038,'ud')}
 }
}
export function post(k,[level,,style,h,sa,sc],paint,corner){
 const [,trim]=paint,top=lift*h
 if(top<.12)return
 if(style==='log'){
  // The ends of the logs run past each other at a corner.
  for(let j=0;j<11&&.25*j+.25<=top+.01;j++){
   const y=.125+j*.25,o={v:j*.37,u:j*.23,caps:'-+',sides:8}
   k.log(logs[j%6],-.34,.34,y,0,.128-.004*(j%3),o);k.log(logs[j%6],-.34,.34,y+.004,0,.128-.004*(j%3),{...o,along:'z'})
  }
  return
 }
 if(style==='jamb'){k.box('wood',dark,0,top/2,0,.41,top,.41,'ud');return}
 if(style==='brick'){k.box('brick',0xf6ded2,0,top/2,0,.42,top,.42,'ud');return}
 if(style==='stone'){
  const n=max(1,round(top/.305)),d=top/n
  for(let i=0;i<n;i++){const w=i%2?.47:.41;k.box('stone',quoins[i%4],0,d*(i+.5),0,w,d-.012,w)}
  k.box('stone',mortar,0,top/2,0,.4,top,.4,'ud');return
 }
 if(style==='batten'){k.box('wood',trim,0,top/2,0,.215,top,.215,'ud');return}
 if(style==='timber'||style==='lime'){k.box('wood',dark,0,top/2,0,.274,top,.274,'ud');return}
 // On its own under a floor, or along a verandah.
 const along=[[0,1],[1,0],[0,-1],[-1,0]],a=along[corner],c=along[(corner+1)&3]
 if(style==='porch'){
  const H=top-.33
  k.box('wood',trim,0,.45,0,.21,.9,.21,'d');k.box('wood',trim,0,.93,0,.26,.05,.26);k.box('wood',trim,0,.06,0,.27,.12,.27,'d')
  k.box('wood',trim,0,(H+.95)/2,0,.135,H-.95,.135,'ud');k.box('wood',trim,0,H-.27,0,.2,.06,.2);k.box('wood',trim,0,H-.03,0,.22,.1,.22)
  // Brackets sawn from a plank, to either side along the beam.
  const arm=(dx,dz)=>{
   for(let i=0;i<4;i++){
    const f=i/4,g=(i+1)/4,q=u=>[.07+.5*u,H-.5*(1-u)**2.1],A=q(f),B=q(g),w=.035
    const pt=(p,y,s)=>[p[0]*dx+s*w*dz/2,y,p[0]*dz-s*w*dx/2]
    k.face('wood',trim,[pt(A,A[1],-1),pt(B,B[1],-1),pt(B,H,-1),pt(A,H,-1)]);k.face('wood',trim,[pt(B,B[1],1),pt(A,A[1],1),pt(A,H,1),pt(B,H,1)])
    k.face('wood',trim,[pt(A,A[1],1),pt(B,B[1],1),pt(B,B[1],-1),pt(A,A[1],-1)],null,.85)
   }
  }
  if(sa)for(const s of sc?[-sc]:sides)arm(c[0]*s,c[1]*s)
  if(sc)for(const s of sa?[-sa]:sides)arm(a[0]*s,a[1]*s)
  return
 }
 if(style==='shaft'){k.box('wood',oak,0,top/2,0,.21,top,.21,'ud');if(!level)k.box('stone',0xcabda6,0,.05,0,.34,.1,.34,'d');return}
 const H=top-.3
 k.box('wood',oak,0,H/2,0,.21,H,.21,'ud');if(!level)k.box('stone',0xcabda6,0,.05,0,.34,.1,.34,'d')
 const arm=(dx,dz)=>k.beam('wood',oak,[dx*.06,H-.62,dz*.06],[dx*.66,H+.02,dz*.66],.12,.13,1,false)
 for(const s of sc?[-sc]:sides)arm(c[0]*s,c[1]*s)
 for(const s of sa?[-sa]:sides)arm(a[0]*s,a[1]*s)
}

// ---- Floors ----------------------------------------------------------------
export function surface(k,kind){
 const y=.021
 k.box('wood',dark,0,-.006,0,2.998,.02,2.998,'d',.55)
 const board=(m,c,x0,x1,z0,z1,along,j)=>k.face(m,c,[[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]],p=>m==='stone'?[p[0]+j,p[2]+j*.7]:along?[p[0]+j,p[2]+j*3]:[p[2]+j,p[0]+j*3])
 if(kind==='flag')for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  const o=(i%2)*.375,x=-1.5+j*.75,w=.75,big=dice(i,j)>.45
  for(const [a,b] of big?[[0,1]]:[[0,.46],[.46,1]]){const x0=x+a*w+.008,x1=x+b*w-.008;board('stone',stones[(i*3+j+(b>.5?2:0))%5],x0,x1,-1.5+i*.75+.008,-1.5+(i+1)*.75-.008,true,i*1.7+j*.9)}
 }
 else if(kind==='pine')for(let i=0;i<14;i++)board('wood',pine[(i*2+3)%5],-1.5,1.5,-1.5+i*3/14+.003,-1.5+(i+1)*3/14-.003,true,i*.61)
 else for(let i=0;i<5;i++)for(let j=0;j<5;j++)for(let q=0;q<4;q++){
  // Squares of four strips, turned about.
  const x=-1.5+i*.6,z=-1.5+j*.6,a=q*.15+.002,b=(q+1)*.15-.002,c=[0x846f5a,0x745d47,0x907b64,0x695340,0x806750][(i*3+j*5+q*2)%5]
  if((i+j)%2)board('wood',c,x,x+.6,z+a,z+b,true,i+j*2+q);else board('wood',c,x+a,x+b,z,z+.6,false,i*2+j+q)
 }
}
export function storey(k,part,paint){
 const flight=part.kind==='stairs',[,trim]=paint,y=lift
 // Beams on the lines between bays, joists across, boards over them.
 for(const s of sides){k.box('wood',oak,0,y-.2,s*1.5,3,.2,.22,'lru');k.box('wood',oak,s*1.5,y-.2,0,.22,.2,2.78,'fbu')}
 for(let i=0;i<5;i++){const x=-1.2+i*.6;if(flight&&x<0)k.box('wood',oak,x,y-.15,1.12,.08,.12,.62,'fbu');else k.box('wood',oak,x,y-.15,0,.08,.12,2.86,'fbu')}
 for(let i=0;i<15;i++){
  const z=-1.4+i*.2,x0=flight&&i<11?-.08:-1.5,m=(x0+1.5)/2
  k.box('wood',pine[(i*3)%5],m,y-.05,z,1.5-x0,.1,.196,'lrd'+(i>0&&i<14&&!(flight&&i===11)?'fb':''))
  k.face('wood',pine[(i*3+1)%5],[[x0,y-.095,z-.1],[1.5,y-.095,z-.1],[1.5,y-.095,z+.1],[x0,y-.095,z+.1]],null,.85)
 }
 if(!flight)return
 for(let i=0;i<10;i++){
  const h=.25*(i+1),z=-1.14+.2*i
  k.box('wood',pine[(i+2)%5],-.76,h-.03,z,1.3,.06,.24,'');k.box('wood',trim,-.76,h-.155,z-.085,1.24,.19,.024,'ud')
 }
 for(const x of [-1.38,-.14])k.beam('wood',oak,[x,.04,-1.2],[x,2.5,.82],.068,.26)
 for(let i=0;i<10;i++)k.box('wood',trim,-.1,.25*i+.7,-1.14+.2*i,.036,.92,.036,'ud')
 k.beam('wood',honey,[-.1,1.1,-1.2],[-.1,3.5,.78],.075,.075)
 k.box('wood',honey,-.08,y+.88,-.35,.08,.07,2.3,'');for(let i=0;i<11;i++)k.box('wood',trim,-.08,y+.42,-1.4+i*.2,.034,.86,.034,'ud')
 for(const [z,a,b] of [[-1.22,0,1.2],[.8,y-.35,y+1]]){k.box('wood',oak,-.1,(a+b)/2,z,.13,b-a,.13,'d');k.lathe('wood',oak,-.1,b,z,[[.05,0],[.035,.025],[.07,.08],[.05,.135],[0,.15]],8)}
}
export function trimming(k,paint){
 // A fascia right round the edge of the deck.
 for(let r=0;r<4;r++){const q=k.at(0,0,0,r*PI/2);q.box('wood',paint[1],0,-.13,1.47,r%2?2.89:2.99,.2,.05,'lru');q.box('wood',paint[2],0,-.24,1.465,r%2?2.856:3.004,.03,.074,'lr')}
}

// ---- Roofs -----------------------------------------------------------------
const course=14,over=.428,verge=.38
// One course of shakes between two lines, cut off where the roof ends. Its joints
// carry on over the edge of the bay, so that the courses run right along a roof.
function shakes(k,mat,row,[v0,y0,l0,r0],[v1,y1,l1,r1],seed=0){
 const list=tiles[mat],m=mat==='slate'?'slate':'roof',even=mat==='slate'||mat==='copper',step=mat==='copper'?.5:.25
 let x=-3+(even?(row%2)*(mat==='copper'?0:.125):dice(row,1)*.2),i=0
 const f=(a,l,r)=>min(r,max(l,a))
 while(x<3){
  // The same joints in every bay: count from the bay's own edge, round and round.
  const key=((round((x+1.5)*1000)%3000)+3000)%3000/1000,w=even?step:.13+.15*dice(row*3.1,round(key*100)*.37)
  let e=x+w;if(!even){if(x<-1.5&&e>-1.5-.07)e=-1.5+dice(row,1)*.2;else if(x<1.5&&e>1.5-.07)e=1.5+dice(row,1)*.2}
  const A=f(x,l0,r0),B=f(e,l0,r0),C=f(x,l1,r1),D=f(e,l1,r1)
  if(B-A>.004||D-C>.004){
   const id=round(key*100),c=list[floor(dice(row,id*.13,seed)*list.length)],j=even?0:(dice(id,row)-.5)*.012,s=even?1:.9+.2*dice(id*.7,row,seed)
   const uv=p=>[(v0-p[2])*1.35+row*.37+id*.19,p[0]*.8+row*.23]
   k.face(m,c,[[A,y0+.034+j,v0],[B,y0+.034+j,v0],[D,y1+.012,v1],[C,y1+.012,v1]],uv,s)
   if(B-A>.004)k.face(m,c,[[A,y0-.006,v0],[B,y0-.006,v0],[B,y0+.034+j,v0],[A,y0+.034+j,v0]],uv,s*.6)
   if(mat==='copper'&&C>-1.49)k.box(m,c,(A+C)/2,(y0+y1)/2+.05,(v0+v1)/2,.03,.05,.03,'d')
  }
  x=e;i++
 }
}
const Y=v=>lift*(1.5-v)/3
// The boards one sees from below, and what is left of them round a dormer.
const soffit=(k,l0,r0,v0,l1,r1,v1,y,c,s=1)=>k.face('wood',c,[[l1,y(v1),v1],[r1,y(v1),v1],[r0,y(v0),v0],[l0,y(v0),v0]],p=>[p[0]+v0,p[2]*1.4],s)
// Which sides are open, counted from the way this roof falls.
const own=(bits,r)=>bits?((bits>>r|bits<<4-r)&15):0
function verges(k,o,trim,v0,v1,y,u=1.5+verge){
 // Barge boards with a row of drops under them, sawn like lace.
 for(const s of [1,-1])if(o&(s>0?2:8)){
  const x=s*(u-.02),A=[x,y(v0)-.07,v0],B=[x,y(v1)-.07,v1]
  k.beam('wood',trim,A,B,.045,.24);k.beam('wood',trim,[x+s*.02,A[1]+.1,A[2]],[x+s*.02,B[1]+.1,B[2]],.07,.05)
  const n=round(hypot(v1-v0,y(v1)-y(v0))/.27),d=k.detail
  for(let i=0;i<n;i++){
   const f=(i+.5)/n,z=v0+(v1-v0)*f,h=y(z)-.24
   for(const e of sides){const p=[[x+e*.012,h-.17,z],[x+e*.012,h-.07,z-.075],[x+e*.012,h+.05,z-.1],[x+e*.012,h+.05,z+.1],[x+e*.012,h-.07,z+.075]];d.face('wood',trim,e<0?p:p.reverse(),q=>[q[2],q[1]])}
  }
 }
}
function finial(k,x,y,z,c){k.lathe('wood',c,x,y-.62,z,[[0,0],[.05,.05],[.025,.1],[.055,.16],[.05,.5],[.075,.56],[.045,.64],[.04,.8],[.085,.88],[.03,.96],[.022,1.2],[.05,1.27],[0,1.4]],8)}
function rafters(k,list){for(const [a,b] of list)k.beam('wood',oak,a,b,.08,.15,1,false)}
export function slope(k,part,{o=0,ridge=0,ends=0,seed=0,truss=0,paint}){
 const {kind,mat}=part,[,trim,shut]=paint,dorm=kind==='dormer'
 const eave=o&1,left=o&8?-1.5-verge:-1.5,right=o&2?1.5+verge:1.5,first=eave?-2:0,step=3/course
 // The dormer stands between v=.74 and where its own roof runs into this one.
 const F=.74,peak=2.66,low=2.02,half=.74
 const gap=v=>{if(!dorm||v>F-.001)return 0;const y=Y(v);return y<low-.05?half:max(0,half*(peak-.12-y)/(peak-low))}
 const runs=[];for(let i=first;i<course;i++)runs.push([1.5-i*step,1.5-(i+1)*step,i])
 for(const [v0,v1,i] of runs){
  const g0=gap(v0+1e-3>F&&v1<F?F-.01:v0),g1=gap(v1),A=[v0,Y(v0)],B=[v1,Y(v1)]
  if(g0>.02||g1>.02){for(const s of sides){const p=s<0?[left,-g0]:[g0,right],q=s<0?[left,-g1]:[g1,right];shakes(k,mat,i,[...A,...p],[...B,...q],seed)}}
  else shakes(k,mat,i,[...A,left,right],[...B,left,right],seed)
 }
 // Boards on rafters below.
 const under=v=>Y(v)-.085,start=eave?1.5+over:1.5
 const boards=[];for(let i=0;i<14;i++)boards.push([1.5-i*step,1.5-(i+1)*step])
 if(eave)soffit(k,left,right,start,left,right,1.5,under,0xd9c7a4)
 for(const [i,[v0,v1]] of boards.entries()){
  const g0=gap(v0-.001),g1=gap(v1),c=pine[(i*3+1)%5]
  if(g0>.02||g1>.02){soffit(k,left,-g0,v0,left,-g1,v1,under,c,.9);soffit(k,g0,right,v0,g1,right,v1,under,c,.9)}else soffit(k,left,right,v0,left,right,v1,under,c,.9)
 }
 const ry=v=>Y(v)-.17,tail=eave?1.5+over-.04:1.5
 rafters(k,(dorm?[-1.12,-.8,.8,1.12]:[-1.125,-.375,.375,1.125]).map(u=>[[u,ry(tail),tail],[u,ry(-1.5),-1.5]]))
 if(eave)k.box('wood',trim,(left+right)/2,Y(1.5+over)-.06,1.5+over+.01,right-left,.17,.035,o&2||o&8?'':'lr')
 verges(k,o,trim,start,-1.5,Y)
 if(o&4)k.box('wood',trim,(left+right)/2,Y(-1.5)-.03,-1.5,right-left,.22,.08)
 if(truss){
  // Over an open hall: a tie from the wall, a post under the ridge, an arched brace.
  const beam=(a,b,w=.17,d=.22)=>k.beam('wood',oak,[0,...a],[0,...b],w,d,1,false)
  beam([ry(1.42)-.12,1.42],[ry(-1.5)-.12,-1.5],.16,.18)
  if(truss===1){beam([.02,1.5],[.02,-1.5],.18,.26);k.box('wood',oak,0,1.25,-1.5,.18,2.3,.18,'ud');beam([.28,-1.42],[1.32,-.36],.14,.15);k.lathe('wood',oak,0,-.36,-1.5,[[0,0],[.07,.05],[.04,.12],[.09,.2],[.09,.26]],8)}
  else for(let i=0;i<5;i++){const q=f=>[-.4+1.8*(1-(1-f)**2),1.42-1.6*f*f],a=q(i/5),b=q((i+1)/5);beam(a,b,.14,.16)}
 }
 if(dorm)gablet(k,mat,seed,paint,{F,peak,low,half})
 if(ridge&4)capping(k,mat,left,right,Y(-1.5),-1.5,ends)
}
function capping(k,mat,left,right,y,v,ends,trim){
 const c=mat==='slate'||mat==='copper'?[mat==='slate'?'slate':'roof',tiles[mat][1]]:['roof',tiles[mat][2]]
 for(const s of sides){const p=[[left,y+.075,v],[right,y+.075,v],[right,y-.045,v+s*.15],[left,y-.045,v+s*.15]];k.face(c[0],c[1],s>0?p.reverse():p,q=>[q[0],q[2]+q[1]],1.05);const e=[[left,y-.045,v+s*.15],[right,y-.045,v+s*.15],[right,y-.075,v+s*.14],[left,y-.075,v+s*.14]];k.face(c[0],c[1],s>0?e.reverse():e,null,.7)}
 for(const [bit,x] of [[2,right-.03],[8,left+.03]])if(ends&bit)finial(k,x,y,v,0xece3cf)
}
// A little gabled house on the slope, with a window in it.
function gablet(k,mat,seed,paint,{F,peak,low,half}){
 const [body,trim]=paint,y0=Y(F),sill=y0+.16,w=half,wide=w+.17,top=x=>peak-(peak-low)*abs(x)/w
 // Its front, a sash between two posts, and the cheeks back to the roof.
 const f=k.at(0,0,F)
 const put=(a,b,c,d)=>{f.slice('wood',body,[a,b,c,c,d(a),d(b)],0,false,{grain:true});f.slice('wood',pine[1],[a,b,c,c,d(a),d(b)],-.06,true,{grain:true})}
 put(-w,-.42,y0-.1,top);put(.42,w,y0-.1,top);put(-.42,.42,y0-.1,()=>sill)
 f.face('wood',body,[[-.42,1.88,0],[.42,1.88,0],[.42,top(.42),0],[0,peak,0],[-.42,top(.42),0]],p=>[p[1],p[0]]);f.face('wood',pine[1],[[.42,1.88,-.06],[-.42,1.88,-.06],[-.42,top(.42),-.06],[0,peak,-.06],[.42,top(.42),-.06]],p=>[p[1],p[0]])
 f.box('wood',trim,0,sill-.02,.03,1,.06,.174);f.box('wood',trim,0,1.92,0,1,.1,.114);for(const s of sides){f.box('wood',trim,s*.45,(sill+1.9)/2,0,.09,1.9-sill,.1,'ud');f.box('wood',trim,s*(w-.03),(y0+low)/2-.02,-.02,.1,low-y0+.1,.1,'ud')}
 sashes(f,-.41,.41,sill,1.88,-.01,trim,seed+3)
 for(const s of sides){
  // Cheek: from the front back to where the eaves run into the slope.
  const back=1.5-3*low/lift-.1,p=[[s*w,y0-.24,F],[s*w,low,F],[s*w,low,back],[s*w,low-.2,back]],i=p.map(([x,y,z])=>[x-s*.05,y,z])
  k.face('wood',body,s>0?[...p].reverse():p,q=>[q[1],q[2]]);k.face('wood',pine[3],s>0?i:i.reverse(),q=>[q[1],q[2]],.9)
 }
 // Two small slopes of shakes running back into the big one.
 const n=5,m=mat==='slate'?'slate':'roof',list=tiles[mat],fr=F+.2
 for(const s of sides)for(let j=0;j<n;j++){
  const a=j/n,b=(j+1)/n,X=f=>s*wide*(1-f),H=f=>peak+.08-(peak-low)*wide/w*(1-f)
  const z=f=>1.5-3*(H(f)-.02)/lift,cells=6
  for(let c=0;c<cells;c++){
   const at=(f,q,up)=>{const e=min(z(f),F-.05);return [X(f),H(f)+up,fr+(e-fr)*q]}
   const p=[at(a,c/cells,.03),at(a,(c+1)/cells,.03),at(b,(c+1)/cells,.01),at(b,c/cells,.01)]
   k.face(m,list[floor(dice(j,c,seed+s)*list.length)],s>0?p:p.reverse(),q=>[q[0]*1.3+j*.3,q[2]*.8+c*.2],.92+.16*dice(c,j))
  }
 }
 for(const s of sides){
  const e=low-(peak-low)*.17/w,p=[[s*wide,e,fr],[0,peak,fr],[0,peak,1.5-3*peak/lift-.14],[s*wide,e,1.5-3*e/lift-.14]];k.face('wood',0xd9c7a4,s>0?p:p.reverse(),q=>[q[2],q[0]],.9)
  k.beam('wood',trim,[s*(wide+.02),low-.06,fr+.01],[0,peak+.02,fr+.01],s>0?.043:.035,.15,1)
 }
 k.lathe('wood',trim,0,peak-.12,fr+.01,[[0,0],[.045,.04],[.03,.12],[.03,.3],[.05,.34],[.02,.4],[.035,.5],[0,.6]],7)
}
// Outer corner: two slopes that meet over it. Inner corner: two that run together.
export function corner(k,part,{o=0,ridge=0,peak=0,ends=0,seed=0,paint}){
 const {kind,mat}=part,[,trim]=paint,hip=kind==='corner',step=3/course
 for(const turn of [0,1]){
  // The second slope is the first one seen from the other side of the diagonal.
  const q=turn?k.at(0,0,0,PI/2):k,s=turn?-1:1,side=turn?2:1,cross=turn?1:2,eave=hip&&o&side,first=eave?-2:0
  const far=hip?(turn?o&4:o&8):0
  const ext=v=>v>1.5?(o&cross?v:1.5):v
  for(let i=first;i<course;i++){
   const v0=1.5-i*step,v1=1.5-(i+1)*step
   // Along this slope u runs towards the diagonal on one side.
   const lim=v=>hip?(s>0?[-1.5-(far?verge:0),ext(v)]:[-ext(v),1.5+(far?verge:0)]):(s>0?[v,1.5]:[-1.5,-v])
   shakes(q,mat,i,[v0,Y(v0),...lim(v0)],[v1,Y(v1),...lim(v1)],seed+turn)
   if(i>=0){const [a,b]=lim(v0),[c,d]=lim(v1);soffit(q,a,b,v0,c,d,v1,v=>Y(v)-.085,pine[(i*3+1)%5],.9)}
  }
  if(eave){const [a,b]=s>0?[-1.5-(far?verge:0),ext(1.5+over)]:[-ext(1.5+over),1.5+(far?verge:0)],[c,d]=s>0?[a,1.5]:[-1.5,b];soffit(q,a,b,1.5+over,c,d,1.5,v=>Y(v)-.085,0xd9c7a4);q.box('wood',trim,(a+b)/2,Y(1.5+over)-.06,1.5+over+.01,b-a,.17,.035)}
  const ry=v=>Y(v)-.17
  rafters(q,[-1.125,-.375,.375,1.125].map(u=>{const w=s*u;return hip?[[u,ry(1.5+(eave?over-.04:0)),1.5+(eave?over-.04:0)],[u,ry(w),w]]:[[u,ry(w),w],[u,ry(-1.5),-1.5]]}))
  if(far)verges(q,s>0?8:2,trim,1.5+(eave?over:0),-1.5,Y)
 }
 const e=hip&&o&1&&o&2?1.5+over:1.5,c=tiles[mat]
 if(hip){
  k.beam('wood',oak,[e-.05,Y(e)-.17,e-.05],[-1.5,Y(-1.5)-.17,-1.5],.1,.2,1,false)
  for(const s of sides){const d=.11*s,p=[[e,Y(e)+.09,e],[-1.5,Y(-1.5)+.09,-1.5],[-1.5+d,Y(-1.5)+.012,-1.5-d],[e+d,Y(e)+.012,e-d]];k.face(mat==='slate'?'slate':'roof',c[2],s>0?p:p.reverse(),q=>[q[0]*1.4,q[1]])}
 }else{
  k.beam('wood',oak,[1.5,Y(1.5)-.17,1.5],[-1.5,Y(-1.5)-.17,-1.5],.1,.2,1,false)
  for(const s of sides){const d=.13*s,p=[[1.5,Y(1.5)+.03,1.5],[-1.5,Y(-1.5)+.03,-1.5],[-1.5+d,Y(-1.5)+.075,-1.5-d],[1.5+d,Y(1.5)+.075,1.5-d]];k.face('metal',0x6e6a62,s>0?p.reverse():p,q=>[q[0],q[1]])}
 }
 if(peak){k.lathe('metal',brass,-1.5,Y(-1.5)-.05,-1.5,[[.16,0],[.12,.08],[.05,.16],[.05,.4],[.1,.5],[.1,.58],[.03,.68],[.02,1.1],[0,1.25]],10)}
}
// The roof of a verandah: low, open at the eaves, with a boarded ceiling.
export function porch(k,part,{o=0,seed=0,paint,lamp}){
 const {kind,mat}=part,[,trim]=paint,end=kind==='porchend',n=10,step=3/n,y=v=>-.33+1.03*(1.5-v)/3,ov=.3,ceil=-.3
 for(const turn of end?[0,1]:[0]){
  const q=turn?k.at(0,0,0,PI/2):k,s=turn?-1:1,side=turn?2:1,cross=turn?1:2,eave=o&side,left=!end&&o&8?-1.5-.16:-1.5,right=!end&&o&2?1.5+.16:1.5
  const ext=v=>v>1.5?(o&cross?v:1.5):v,lim=v=>end?(s>0?[-1.5,ext(v)]:[-ext(v),1.5]):[left,right]
  for(let i=eave?-1:0;i<n;i++){const v0=1.5-i*step,v1=1.5-(i+1)*step;shakes(q,mat,i+20,[v0,y(v0)+.06,...lim(v0)],[v1,y(v1)+.06,...lim(v1)],seed+turn)}
  if(!eave)continue
  const [a,b]=lim(1.5+ov),[c,d]=lim(1.37)
  soffit(q,a,b,1.5+ov,c,d,1.3,()=>ceil-.02,0xd9c7a4)
  q.box('wood',trim,(a+b)/2,y(1.5+ov)+.005,1.5+ov-.005,b-a,.13,.03)
  // The beam the posts carry, with a row of spindles under it.
  q.box('wood',trim,(c+d)/2,ceil-.13,1.37,d-c,.2,.15,'lr')
 }
 if(!end)for(const s of sides)if(o&(s>0?2:8)){
  const x=s*1.5,p=[[x,ceil,1.5],[x,ceil,-1.5],[x,y(-1.5),-1.5],[x,y(1.5),1.5]];k.face('wood',trim,s>0?p:p.reverse(),q=>[q[2],q[1]]);const g=p.map(([a,b,c])=>[a-s*.04,b,c]);k.face('wood',trim,s>0?g.reverse():g,q=>[q[2],q[1]])
  k.beam('wood',trim,[s*1.64,y(1.5+ov)+.02,1.5+ov],[s*1.64,y(-1.5)+.02,-1.5],.03,.13);k.box('wood',trim,s*1.37,ceil-.13,0,.15,.2,2.9,'fb')
 }
 if(o&4)k.box('wood',trim,0,y(-1.5),-1.49,3,.2,.05)
 // Beaded boards, painted the blue that wasps take for the sky.
 for(let i=0;i<15;i++)k.face('wood',i%2?0xb9d0cf:0xb3cbca,[[-1.5,ceil,-1.5+i*.2],[1.5,ceil,-1.5+i*.2],[1.5,ceil,-1.3+i*.2],[-1.5,ceil,-1.3+i*.2]],p=>[p[0],p[2]+i*.3])
 if(end)k.beam('roof',tiles[mat][2],[1.5+(o&1&&o&2?ov:0),y(1.5+(o&1&&o&2?ov:0))+.12,1.5+(o&1&&o&2?ov:0)],[-1.5,y(-1.5)+.12,-1.5],.2,.04)
 if(lamp)lantern(k,0,ceil,0)
}
export function lantern(k,x,y,z){
 k.box('metal',iron,x,y-.09,z,.012,.18,.012);k.lathe('metal',iron,x,y-.26,z,[[.1,0],[.085,.03],[.03,.08],[.012,.09]],8);k.box('metal',iron,x,y-.52,z,.17,.025,.17)
 for(const a of sides)for(const b of sides)k.box('metal',iron,x+a*.07,y-.385,z+b*.07,.012,.25,.012,'ud')
}
// Roofs of one bay: a small gable, a pyramid, a lean-to and the spire of a tower.
export function cap(k,part,{o=0,seed=0,paint}){
 const {kind,mat}=part,[body,trim]=paint,base=.12
 k.box('wood',trim,0,.03,1.44,2.988,.17,.094);k.box('wood',trim,0,.03,-1.44,2.988,.17,.094);k.box('wood',trim,1.44,.03,0,.094,.17,2.786);k.box('wood',trim,-1.44,.03,0,.094,.17,2.786)
 if(kind==='hip'||kind==='spire'){
  // A bell-cast foot, and then up.
  const tall=kind==='spire'?4.6:1.64,rows=kind==='spire'?18:9,out=o===15?.22:0
  const R=f=>kind==='spire'?1.49*(1-f)+(f<.16?.36*(1-f/.16)**2:0)*(out?1:0):(1.49+out*(1-f))*(1-f),H=f=>base+tall*f-(out&&kind==='hip'?.12*(1-f):0)
  for(let r=0;r<4;r++){
   const q=k.at(0,0,0,r*PI/2)
   for(let i=0;i<rows;i++){const a=i/rows,b=(i+1)/rows;shakes(q,mat,i,[R(a),H(a),-R(a),R(a)],[R(b),H(b),-R(b),R(b)],seed+r)
    soffit(q,-R(a),R(a),R(a),-R(b),R(b),R(b),v=>v===R(a)?H(a)-.05:H(b)-.05,pine[i%5],.8)}
   q.box('wood',trim,0,H(0)-.03,R(0)-.01,2*R(0)-.052,.09,.026)
   for(let i=0;i<4;i++){const a=i/4,b=(i+1)/4;q.beam(mat==='slate'?'slate':'roof',tiles[mat][2],[R(a),H(a)+.035,R(a)],[R(b),H(b)+.035,R(b)], .13+.008*(i%2)+.004*(r>>1),.03,1,false)}
  }
  const top=H(1)
  k.lathe('metal',brass,0,top-.12,0,[[.14,0],[.1,.1],[.04,.18],[.04,.34],[.1,.44],[.1,.52],[.035,.62],[.022,1.5],[0,1.62]],10)
  if(kind==='spire'){
   // A loon over four iron points.
   for(let i=0;i<4;i++)k.at(0,top+.82,0,i*PI/2).beam('metal',iron,[0,0,0],[0,0,.36],.02,i%2?.026:.02)
   const p=[[-.34,0],[-.1,-.07],[.18,-.05],[.3,.08],[.36,.2],[.5,.2],[.37,.27],[.28,.24],[.2,.1],[-.05,.09],[-.3,.08]].map(([a,b])=>[a,top+1.28+b])
   for(const s of sides){const tri=(...i)=>k.face('metal',brass,(s>0?i:i.reverse()).map(j=>[...p[j],s*.01]));tri(0,1,9,10);tri(1,2,8,9);tri(2,3,7,8);tri(3,4,6,7);tri(4,5,6)}
  }
  return
 }
 const shed=kind==='shed',rise=shed?1.14:1.32,run=shed?3:1.5,rows=shed?12:7
 for(const r of shed?[0]:[1,3]){
  const q=k.at(0,0,0,r*PI/2)
  for(let i=0;i<rows;i++){const a=1.5-i*run/rows,b=1.5-(i+1)*run/rows,h=v=>base+rise*(1.5-v)/run;shakes(q,mat,i,[a,h(a),-1.5,1.5],[b,h(b),-1.5,1.5],seed+r);soffit(q,-1.5,1.5,a,-1.5,1.5,b,v=>h(v)-.05,pine[i%5],.8)}
 }
 const h=x=>shed?base+rise*(1.5+x)/3-.06:base+rise*(1-abs(x)/1.5)-.06
 for(const s of sides){
  // The ends, boarded up to the slope. A lean-to has them on its flanks.
  const q=shed?k.at(0,0,0,PI/2):k
  for(const [a,b] of shed?[[-1.5,1.5]]:[[-1.5,0],[0,1.5]]){const f=x=>shed?h(-x*-1):h(x);for(const p of split([a,b,.05,.05,f(a),f(b)],shed?15:8)){const i=round((p[0]+1.5)*5);q.slice('wood',body,p,s*1.44,s<0,{grain:true,v:i*.3,k:.92+.1*dice(i)});q.slice('wood',pine[i%5],p,s*1.4,s>0,{grain:true,v:i*.3})}}
  for(const [a,b] of shed?[[-1.5,1.5]]:[[-1.5,0],[1.5,0]])q.beam('wood',trim,[a,h(a)+.02,s*1.47],[b,h(b)+.02,s*1.47],a<0?.05:.06,.16,1,false)
 }
 if(shed){k.box('wood',body,0,base+rise/2-.03,-1.44,2.986,rise,.064,'');k.box('wood',trim,0,base+rise+.02,-1.44,3,.08,.17)}
 else k.at(0,0,0,PI/2).box('roof',tiles[mat][2],0,base+rise+.03,0,3.014,.06,.16,'d')
}

// ---- The book itself -------------------------------------------------------
const NONE=[]
// Everything that is fitted to a bay, as drawings to be made: what each is called,
// where it stands, which storey hides it and how it is cut.
export function sheets(b,fit=b.fit){
 const j=b.joinery;if(!j)return NONE
 const list=[],tone=j.trim?.paint||'sound',paint=paints[tone]||paints.sound,seed=((round(b.x/3)*5+round(b.z/3)*3)%3+3)%3
 const add=(slot,key,y,turn,band,draw,extra)=>list.push({slot,key:key.join(),y,turn,band,draw,...extra})
 for(const slot in j){
  const p=j[slot]
  if(edgeSlot(slot)){
   const l=levelOf(slot),r=+slot[2],y=l*lift
   if(p.kind==='rail'){const n=fit?.n?.[slot]??8,ends=[n%3,floor(n/3)];add(slot,['rail',p.mat,tone,n],y,r,l*2,k=>railing(k.at(0,0,line),p,ends,paint));continue}
   if(p.kind==='ladder'){add(slot,['ladder',p.drop],0,r,0,k=>ladder(k.at(0,0,line-.06),{drop:1,...p}));continue}
   if(p.kind==='steps'){const n=fit?.n?.[slot]??8;add(slot,['steps',p.n,tone,n],0,r,0,k=>steps(k.at(0,0,line),p,paint,[n%3,floor(n/3)]));continue}
   const cut=fit?.c?.[slot]||0,flip=fit?.g?.[slot]?1:0,stack=fit?.s?.[slot],breast=fit?.b?.[slot]||lift-.1,drop=p.kind==='hearth'?ceil((b.baseDepth||max(.6,...(b.posts||[.6])))*2)/2:0
   // A slightly heavier horizontal member on the cross walls. Plates
   // and sills lap at the corners without their faces sharing a plane.
   const lap=(((b.r||0)+r)&1)?.008:0
   const o={lap,level:l?1:0,cut:flip?-cut:cut,paint,stack:stack?stack-y:0,breast:p.kind==='hearth'?breast-y:0,drop:l?0:drop}
   add(slot,[p.kind,p.mat,tone,o.level,o.cut,o.stack,o.breast,o.drop,flip,lap],y,r,l*2,k=>wall(k.at(0,0,line,flip*PI),p,o),p.kind==='door'?{leaves:doorLeaves(p,tone,paint,flip)}:p.kind==='hearth'&&{fire:{flip,t:thick(p.mat),stack:o.stack}})
  }else if(floorSlot(slot)){
   const i=levelOf(slot);add(slot,[p.kind,tone],i*lift,p.r||0,i*2+1.9,k=>storey(k,p,paint))
  }else if(slot==='floor')add(slot,['floor',p.kind],0,p.r||0,0,k=>surface(k,p.kind))
  else if(slot==='trim')add(slot,['trim',tone],0,0,0,k=>trimming(k,paint))
  else if(slot==='roof'){
   const n=p.at??(j.loft?2:1),r=p.r||0,lamp=isPorch(p.kind)&&(round(b.x/3)+round(b.z/3))%2===0,o={o:own(fit?.o,r),ridge:own(fit?.k,r),ends:own(fit?.f,r),peak:fit?.t,truss:fit?.w||0,seed,paint,lamp}
   const draw=p.kind==='slope'||p.kind==='dormer'?slope:p.kind==='corner'||p.kind==='valley'?corner:isPorch(p.kind)?porch:cap
   add(slot,[p.kind,p.mat,tone,o.o,o.ridge,o.ends,o.peak,o.truss,seed,lamp],n*lift,r,n*2-(isLong(p.kind)?0:.05),k=>draw(k,p,o),lamp&&{lamp:true})
  }
 }
 for(const q of fit?.p||NONE){
  const [l,c,style,h,sa,sc]=q,free=style==='post'||style==='porch'||style==='shaft',[u,v]=free?postSpot(c,sa,sc):[1.5*[1,1,-1,-1][c],1.5*[1,-1,-1,1][c]]
  add('post',['post',style,h,sa,sc,c,tone,free,free&&!l],l*lift,0,l*2,k=>post(k.at(u,0,v),q,paint,c))
 }
 return list
}
export const paletteOf=tone=>paints[tone]||paints.sound
