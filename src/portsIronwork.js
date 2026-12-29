import {sides,tau,soot,oak,honey,lime,gilt} from './portsMason.js'
import {band,moulding,lathe,slab,scale,norm} from './timbers.js'

// What the smith and the joiner put on a house: hinges, handles, brackets,
// shutters, pipes and awnings. Iron is cut from the brass batch, dark enough
// to read as blacked iron with a worn edge.
const {PI,sin,cos,max,min,round,hypot}=Math
export const wrought=0x38383b,worn=0x62656a,lead=0x7f8b94

// Studs face the street, so they are laid as small pyramids of six sides.
function stud(b,x,y,z,r=.017,c=worn){
 const m=b.vertex('brass',c,[x,y,z+r*.75],[0,0,1],.5,.5,1.1)
 let last
 for(let i=0;i<=6;i++){
  const a=i/6*tau,k=b.vertex('brass',c,[x+r*cos(a),y+r*sin(a),z],[cos(a)*.8,sin(a)*.8,.6],0,0,.8)
  if(i)b.link('brass',m,last,k)
  last=k
 }
}
// A plate cut to an outline, seen from the front with its edges bevelled.
function plate(b,color,x,y,z,outline,thick=.012,f=1){
 const pts=f>0?outline:outline.map(([u,v])=>[-u,v]).reverse(),n=pts.length
 const mid=[pts.reduce((s,p)=>s+p[0],0)/n,pts.reduce((s,p)=>s+p[1],0)/n]
 const c=b.vertex('brass',color,[x+mid[0],y+mid[1],z+thick],[0,0,1],.5,.5)
 const rim=pts.map(([u,v])=>b.vertex('brass',color,[x+u,y+v,z+thick],norm([(u-mid[0])*2,(v-mid[1])*2,1]),u*4,v*4))
 for(let i=0;i<n;i++){
  const j=(i+1)%n,[p,q]=[pts[i],pts[j]],N=norm([q[1]-p[1],p[0]-q[0],.3])
  b.link('brass',c,rim[i],rim[j])
  const at=[[p,0],[q,0],[q,thick],[p,thick]].map(([o,d])=>b.vertex('brass',color,[x+o[0],y+o[1],z+d],N,0,0,d?.9:.6))
  b.link('brass',...[0,1,2,0,2,3].map(k=>at[k]))
 }
}
// A strap hinge running f-wards from its pin, ending in a spear.
export function strap(b,x,y,z,l,f=1,h=.052){
 const w=h/2
 plate(b,wrought,x,y,z,[[0,-w],[l*.76,-w*.68],[l*.8,-w*1.45],[l*.88,-w*1.2],[l,0],[l*.88,w*1.2],[l*.8,w*1.45],[l*.76,w*.68],[0,w]],.011,f)
 lathe(b,'brass',wrought,x,y-h*.85,z+.012,[[.0001,0],[.017,.002],[.019,h*.5],[.019,h*1.2],[.017,h*1.68],[.0001,h*1.7]],7)
 for(const t of [.14,.45,.72,.87])stud(b,x+f*l*t,y,z+.011,.012)
}
// A ring on a rose, with the keyhole in its own plate below.
export function handle(b,x,y,z,r=.075){
 plate(b,wrought,x,y,z,Array.from({length:12},(_,i)=>{const a=i/12*tau,q=r*(i%2?.72:.92);return [q*cos(a),q*sin(a)]}),.012)
 stud(b,x,y,z+.012,.02)
 b.tube('brass',worn,Array.from({length:15},(_,i)=>{const a=i/14*tau;return [x+r*.82*sin(a),y-r*.82+r*.82*cos(a),z+.026+.014*(1-cos(a))]}),.0085,6)
 plate(b,wrought,x,y-r*2.9,z,[[-.026,-.05],[.026,-.05],[.038,0],[.026,.055],[0,.075],[-.026,.055],[-.038,0]],.009)
 b.face('plain',0x080605,[x-.006,y-r*2.9-.024,z+.0098],[x+.006,y-r*2.9-.024,z+.0098],[x+.006,y-r*2.9+.014,z+.0098],[x-.006,y-r*2.9+.014,z+.0098])
}
const curl=(cy,cz,r0,r1,from,turn,n=16)=>Array.from({length:n+1},(_,i)=>{
 const t=i/n,a=from+turn*t,r=r0+(r1-r0)*t
 return [0,cy+r*sin(a),cz+r*cos(a)]
})
// A scrolled wall bracket reaching out along z, with a hook at its end.
export function bracket(b,out,{drop=out*.72,r=.014,hook=.1}={}){
 plate(b,wrought,0,-drop*.5,0,[[-.035,-drop*.62],[0,-drop*.72],[.035,-drop*.62],[.035,drop*.62],[0,drop*.72],[-.035,drop*.62]],.014)
 for(const y of [-drop*1.03,.03])stud(b,0,y,.014,.015)
 b.tube('brass',wrought,[[0,0,0],[0,.006,out*.4],[0,.004,out*.8],[0,.02,out*1.02]],t=>r*(1.15-.3*t),7)
 b.tube('brass',wrought,curl(.052,out*1.02,.036,.008,-PI/2,PI*2.6,14),t=>r*(.85-.4*t),6)
 // The brace: one sweep from the foot of the plate, curling in at both ends.
 const s=Array.from({length:13},(_,i)=>{const t=i/12;return [0,-drop+drop*.93*(t**1.7),.015+out*.78*sin(t*PI/2)]})
 b.tube('brass',wrought,s,t=>r*(.7+.5*sin(t*PI)),6)
 b.tube('brass',wrought,curl(-drop*.36,out*.27,out*.17,out*.035,PI*.25,PI*2.8,22),t=>r*(.9-.45*t),6)
 if(hook)b.tube('brass',wrought,[[0,.005,out*.9],[0,-hook*.5,out*.9],[0,-hook*.8,out*.9+.018],[0,-hook,out*.9],[0,-hook*.84,out*.9-.018]],r*.5,5)
}
// Boards side by side, each a shade off its neighbour, with chamfered edges.
export function boards(b,x,y,z,w,h,d,colour,n,seed=0){
 const p=w/n
 for(let i=0;i<n;i++){
  const u=x+(i+.5-n/2)*p,k=.86+.14*(.5+.5*sin(seed*7+i*2.4)),e=p*.055
  const l=u-p/2+.0015,r=u+p/2-.0015,f=z+d/2,s=f-e*.8
  b.face('oak',colour,[l+e,y,f],[r-e,y,f],[r-e,y+h,f],[l+e,y+h,f],k)
  b.face('oak',colour,[l,y,s],[l+e,y,f],[l+e,y+h,f],[l,y+h,s],k*.72)
  b.face('oak',colour,[r-e,y,f],[r,y,s],[r,y+h,s],[r-e,y+h,f],k*.72)
 }
 b.face('oak',colour,[x-w/2,y+h,z+d/2],[x+w/2,y+h,z+d/2],[x+w/2,y+h,z-d/2],[x-w/2,y+h,z-d/2])
 for(const f of sides){
  const e=x+f*w/2,q=[[e,y,z+f*d/2],[e,y,z-f*d/2],[e,y+h,z-f*d/2],[e,y+h,z+f*d/2]]
  b.face('oak',colour,...q,.7)
 }
}
// A ledged shutter hung open against the wall. f is the side it hangs on.
export function shutter(b,x,y,z,w,h,colour,f){
 boards(b,x,y,z,w,h,.042,colour,3,x+y)
 for(const v of [.16,.8]){
  b.box('oak',colour,x,y+h*v-.045,z+.03,w*.94,.09,.024,.74)
  strap(b,x-f*w*.5,y+h*v,z+.042,w*.86,f,.036)
 }
 // A heart to let the morning in, and the catch that holds it back.
 const n=12,cut=Array.from({length:n},(_,i)=>{const a=i/n*tau;return [.045*sin(a)**3,.004+.04*cos(a)-.014*cos(2*a)-.006*cos(3*a)]}).reverse()
 for(let i=1;i<n-1;i++)b.face('plain',0x0b0807,[x+cut[0][0],y+h*.55+cut[0][1],z+.0225],[x+cut[i][0],y+h*.55+cut[i][1],z+.0225],[x+cut[i+1][0],y+h*.55+cut[i+1][1],z+.0225])
 b.tube('brass',wrought,[[x+f*w*.42,y-.03,z-.02],[x+f*w*.42,y-.035,z+.05],[x+f*w*.42,y+.03,z+.055],[x+f*w*.42+.02,y+.05,z+.05]],.007,5)
}
// The leaf or leaves of a street door inside a w × h opening whose boards
// already stand .065 proud of z. Wide openings get a pair.
export function doorstep(b,x,z,w){
 // A worn stone step and an iron boot scraper beside it.
 const s=.34,q=[]
 for(let i=0;i<=8;i++){const t=i/8-.5;q.push([x+t*(w+.5),-.02-.018*cos(t*PI),z+.36])}
 moulding(b,'stone',lime,q,[0,0,1],[[-s,-.1],[s*.92,-.1],[s,-.07],[s,.05],[s*.94,.085],[s*.8,.1],[-s,.1]],{size:4.7,shade:.86})
 const k=x+w/2+.33
 for(const f of sides)b.tube('brass',wrought,[[k+f*.12,-.02,z+.3],[k+f*.12,.12,z+.3],[k+f*.13,.19,z+.3],[k+f*.095,.215,z+.3],[k+f*.08,.18,z+.3]],.009,5)
 b.box('brass',wrought,k,.1,z+.3,.235,.034,.007)
}
export function leaves(b,x,z,w,h,colour,seed=0,step=true){
 const pair=w>2,n=pair?2:1,lw=w/n
 for(let i=0;i<n;i++){
  const f=pair?(i?-1:1):1,u=x+(i-(n-1)/2)*lw,hinge=u-f*lw/2
  boards(b,u,.03,z+.066,lw-.02,h-.04,.05,colour,round(lw/.2),seed+i)
  // Ledges across the boards, then the ironwork over them.
  for(const v of [.17,.8]){
   moulding(b,'oak',colour,[[u-lw*.46,h*v,z+.092],[u+lw*.46,h*v,z+.092]],[0,0,1],[[-.01,-.075],[.018,-.07],[.026,-.055],[.026,.055],[.018,.07],[-.01,.075]],{shade:.84})
   strap(b,hinge+f*.02,h*v,z+.118,lw*.82,f,.066)
  }
  for(let j=0;j<5;j++)for(const v of [.32,.66])stud(b,u+(j-2)*lw*.19,h*v,z+.092,.017)
  handle(b,hinge+f*lw*.86,1.12,z+.092,pair?.09:.072)
 }
 if(step)doorstep(b,x,z,w)
}
// Lead rainwater goods: a square head with a moulded lip, collars and a shoe.
export function downpipe(b,h,floors,step,to){
 b.tube('brass',lead,[[0,.2,0],[0,h*.5,0],[0,h-.62,0]],.047,8)
 b.tube('brass',lead,[[0,.24,0],[0,.13,.01],[0,.07,.07],[0,.05,.15]],.049,8)
 lathe(b,'brass',lead,0,h-.7,0,[[.05,0],[.056,.06],[.12,.24],[.12,.36],[.142,.375],[.142,.41],[.12,.41]],4)
 for(let i=0;i<floors;i++){
  const y=.62+i*step
  lathe(b,'brass',lead,0,y,0,[[.048,0],[.06,.008],[.06,.052],[.048,.06]],8)
  for(const f of sides)b.box('brass',wrought,f*.075,y+.012,-.035,.05,.036,.02)
 }
 b.tube('brass',lead,[[0,h-.4,0],[to*.4,h-.3,0],[to,h-.2,0]],.05,7)
}
// Striped canvas over a shop front, sagging on its bars, the edge cut in
// tongues. Seen from the street and from beneath.
export function awning(b,x,y,z,w,colour,out=1.12,fall=.5,foot=w*.485){
 w=max(w,foot*2+.15)
 const stripes=max(7,round(w/.46)),wide=w/stripes
 const at=(u,t)=>[x+u,y-fall*t-.075*sin(t*PI)*(1-.55*Math.abs(cos(u/w*PI*3))),z+out*t]
 const post=0x4a3426,bar=[[-.025,-.03],[.025,-.03],[.032,-.02],[.032,.02],[.025,.03],[-.025,.03],[-.032,.02],[-.032,-.02]]
 for(let j=0;j<stripes;j++){
  const u0=-w/2+wide*j,c=j%2?lime:colour
  for(const f of sides)for(const half of [0,.5])band(b,'canvas',6,(i,e)=>{
   const t=i/6,u=u0+wide*(half+e*.5)
   return [at(u,t),norm([0,f*(.92-.1*cos(t*PI)),f*.4]),u/2.2,t*.55,c,f>0?1-.08*t:.66]
  })
  const drop=.23+.012*sin(j*2.1)
  for(const f of sides)band(b,'canvas',6,(i,e)=>{
   const t=i/6,u=u0+wide*t,p=at(u,1)
   return [[p[0],p[1]-drop*(.62+.42*sin(t*PI))*e,p[2]+.018*e+.012*sin(u*5+1)*e],[0,.1,f],u/2.2,e*.1,c,(e?.88:1)*(f>0?1:.7)]
  })
 }
 moulding(b,'oak',post,[at(-w/2-.04,1),at(w/2+.04,1)].map(p=>[p[0],p[1]-.03,p[2]-.02]),[0,0,1],bar)
 moulding(b,'oak',post,[[x-w/2-.04,y+.02,z+.02],[x+w/2+.04,y+.02,z+.02]],[0,0,1],scale(bar,1.4))
 for(const f of sides){
  const u=x+f*foot
  b.tube('brass',wrought,[[u,y-fall-1.02,z],[u,y-fall-.7,z+.1],[u,y-fall-.3,z+out*.62],[u,y-fall-.03,z+out*.97]],.016,6)
  b.tube('brass',wrought,[[u,y-.02,z],[u,y-fall*.5-.09,z+out*.5],[u,y-fall-.03,z+out]],.013,6)
  plate(b,wrought,u,y-fall-1.02,z,[[-.035,-.08],[.035,-.08],[.035,.08],[-.035,.08]],.012)
 }
}
// A painted board on two chains under a scrolled arm, carved on both faces.
export function shopSign(b,x,y,z,dye,trade){
 const reach=1.28,w=1.02,h=.8,arm=b.at(x,y,z)
 bracket(arm,reach*1.08,{drop:.78,r:.021,hook:0})
 const m=b.at(x,y-1.05,z+reach*.62,PI/2)
 for(const f of sides){
  const c=[f*w*.36,h+.02,0]
  for(let i=0;i<5;i++){
   const t=c[1]+.02+i*.046,flat=i%2
   m.tube('brass',worn,Array.from({length:9},(_,k)=>{const a=k/8*tau;return [c[0]+(flat?0:.013*sin(a)),t+.026*cos(a),flat?.013*sin(a):0]}),.0045,4)
  }
 }
 // The board, cut with shoulders and a dropped foot, framed by a gilt bead.
 const half=[[.5,.12],[.5,.7],[.44,.74],[.42,.82],[.3,.83],[.2,.9],[0,.95]],foot=[[0,-.02],[.16,.02],[.26,.07],[.4,.07]]
 const right=[...foot,...half],rim=[...right,...right.slice(1,-1).reverse().map(([u,v])=>[-u,v])].map(([u,v])=>[u*w,v*h])
 const n=rim.length,mid=[0,h*.45]
 for(const f of sides){
  const c=m.vertex('oak',dye,[mid[0],mid[1],f*.03],[0,0,f],.5,.5)
  const ring=rim.map(([u,v])=>m.vertex('oak',dye,[u,v,f*.03],[0,0,f],v/1.5,u/1.3))
  for(let i=0;i<n;i++){const j=(i+1)%n;f>0?m.link('oak',c,ring[i],ring[j]):m.link('oak',c,ring[j],ring[i])}
  const inner=rim.map(([u,v])=>[u*.94,mid[1]+(v-mid[1])*.93,f*.033])
  m.tube('brass',gilt,[...inner,inner[0]],.0095,5)
 }
 band(m,'oak',n,(i,e)=>{const p=rim[i%n],q=rim[(i+1)%n],o=rim[(i+n-1)%n],N=norm([q[1]-o[1],o[0]-q[0],0]);return [[p[0],p[1],e?.03:-.03],N,i*.1,e*.06,soot]})
 for(const f of sides)emblem(m.at(0,mid[1],f*.034,f>0?0:PI),trade)
 return m
}
const poly=(b,m,c,pts,z=0,shade=1)=>{for(let i=1;i<pts.length-1;i++)b.face(m,c,[...pts[0],z],[...pts[i],z],[...pts[i+1],z],shade)}
const disc=(b,m,c,x,y,r,z=0,n=16,q=1)=>poly(b,m,c,Array.from({length:n},(_,i)=>[x+r*cos(i/n*tau),y+r*q*sin(i/n*tau)]),z)
// Trades are painted as things anyone can read.
function emblem(b,trade){
 if(trade==='gun'){
  for(const f of sides){
   b.beam('brass',gilt,[-f*.31,-.18,.007],[f*.34,.2,.007],.038)
   b.beam('brass',gilt,[-f*.31,-.22,.007],[-f*.12,-.08,.007],.087)
  }
 }else if(trade==='hardware'){
  b.beam('brass',gilt,[-.16,-.24,.01],[.12,.17,.01],.06)
  b.beam('brass',gilt,[-.08,.29,.01],[.29,.04,.01],.11)
 }else if(trade==='general'){
  for(const [w,h] of [[.13,.49],[.49,.13]])b.box('brass',gilt,0,-h/2,.008,w,h,.01)
 }else if(trade==='inn'){
  // A tankard with its froth.
  poly(b,'brass',gilt,[[-.17,-.24],[.13,-.24],[.115,.1],[-.155,.1]],.001)
  for(const y of [-.18,.03])b.box('brass',0xb77b2f,-.02,y,.006,.3,.026,.012)
  b.tube('brass',gilt,[[.12,.05,.008],[.23,.03,.008],[.25,-.07,.008],[.21,-.15,.008],[.12,-.17,.008]],.018,6)
  for(const [x,y,r]of[[-.13,.12,.06],[-.05,.15,.07],[.05,.14,.065],[.12,.1,.045],[.15,.03,.03]])disc(b,'plain',0xfffaf0,x,y,r,.004+r*.03)
 }else if(trade==='cloth'){
  // Shears over a bolt.
  for(const f of sides){
   b.tube('brass',0xdfe5ea,[[f*.03,-.28,.008],[-f*.02,0,.01],[-f*.09,.12,.01]],t=>.022-.012*(1-t),5)
   b.tube('brass',gilt,Array.from({length:13},(_,i)=>{const a=i/12*tau;return [-f*.12+.058*cos(a),.19+.075*sin(a),.01]}),.014,5)
  }
 }else if(trade==='lake'){
  // Three waves and a pin in the middle of them.
  for(let j=0;j<3;j++)b.tube('brass',j===1?gilt:0xdfe5ea,Array.from({length:17},(_,i)=>{const u=i/16*2-1;return [u*.27*(1-j*.13),-.05-j*.085+.026*sin(u*9+j*1.3),.008]}),.012,5)
  poly(b,'brass',gilt,[[0,-.02],[.055,.13],[-.055,.13]],.006);disc(b,'brass',gilt,0,.175,.075,.008);disc(b,'plain',0x2a1d13,0,.175,.028,.012)
 }else if(trade==='boats'){
  // A hull, on the stocks still.
  poly(b,'brass',gilt,[[-.17,-.17],[.14,-.17],[.28,.06],[.1,.0],[-.12,.0],[-.25,.04]],.004)
  for(const y of [-.115,-.06])b.beam('plain',0x4a3420,[-.2,y,.007],[.2,y,.007],.008,.002)
  b.tube('brass',gilt,[[0,.0,.008],[0,.27,.008]],.011,6);poly(b,'plain',0xfff4d8,[[.02,.03],[.2,.05],[.02,.26]],.006);for(const f of sides)b.beam('brass',0xb77b2f,[f*.12,-.17,.006],[f*.17,-.27,.006],.02,.01)
 }else if(trade==='glass'){
  // A float, in its net.
  disc(b,'brass',0x5fae96,0,-.03,.2,.005,24);disc(b,'plain',0xd9f2e6,-.075,.06,.035,.009)
  for(const f of sides)for(let i=0;i<3;i++)b.tube('oak',0xcaa877,Array.from({length:9},(_,k)=>{const t=k/8*2-1,x=(i-1)*.12+f*t*.1;return hypot(x,t*.2)>.2?null:[x,-.03+t*.2,.011]}).filter(Boolean),.006,4)
  b.tube('brass',gilt,Array.from({length:25},(_,i)=>[.205*cos(i/24*tau),-.03+.205*sin(i/24*tau),.008]),.012,5);b.tube('oak',0xcaa877,[[0,.17,.01],[.02,.24,.01],[-.01,.29,.01]],.012,5)
 }else if(trade==='finds'){
  // A glass, for looking closely at whatever it is.
  disc(b,'brass',0xcfe3e6,-.05,.05,.145,.004,24);b.tube('brass',gilt,Array.from({length:25},(_,i)=>[-.05+.155*cos(i/24*tau),.05+.155*sin(i/24*tau),.008]),.02,6)
  b.beam('brass',0xb77b2f,[.07,-.07,.008],[.22,-.24,.008],.045,.014);b.tube('plain',0x3a2a1c,[[-.09,.09,.01],[-.05,.12,.01],[-.01,.09,.01],[-.04,.045,.01],[-.045,.01,.01]],.013,5);disc(b,'plain',0x3a2a1c,-.045,-.025,.015,.01)
 }else if(trade==='book'){
  for(const f of sides)poly(b,'plain',0xfff4d8,f>0?[[.01,-.2],[.27,-.15],[.27,.17],[.01,.12]]:[[-.27,-.15],[-.01,-.2],[-.01,.12],[-.27,.17]],.003,f>0?1:.86)
  for(let i=0;i<5;i++)for(const f of sides)b.beam('plain',0x4e3b2a,[f*.05,.06-i*.047,.005],[f*.23,.093-i*.047,.005],.009,.002)
  b.beam('brass',gilt,[0,-.22,.006],[0,.13,.006],.018,.012)
 }else{
  // The general trader's scales.
  b.tube('brass',gilt,[[0,-.25,.008],[0,.2,.008]],.014,6)
  b.tube('brass',gilt,[[-.25,.11,.008],[-.12,.155,.008],[0,.165,.008],[.12,.155,.008],[.25,.11,.008]],.011,6)
  disc(b,'brass',gilt,0,.225,.032,.012)
  poly(b,'brass',gilt,[[-.13,-.27],[.13,-.27],[.09,-.23],[-.09,-.23]],.006)
  for(const f of sides){
   for(const k of sides)b.beam('brass',gilt,[f*.25,.11,.008],[f*.25+k*.09,-.09,.008],.007,.004)
   poly(b,'brass',gilt,Array.from({length:9},(_,i)=>{const a=PI+i/8*PI;return [f*.25+.11*cos(a),-.09+.075*sin(a)]}),.008)
  }
 }
}
export {stud,plate}
