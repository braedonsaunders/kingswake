// A blackwater captain. The high ends of the hat are athwartships. A
// separate waterproof cape hangs from the left shoulder over the sword belt.
import {finish} from './armourSmith.js'
const {sin,cos,PI,abs}=Math,tau=PI*2
const sides=[-1,1],arc=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
const black=finish(0x12171b,.12,.68),leather=finish(0x42281d,.02,.63),cut=finish(0x775036,.06,.61)
const brass=finish(0x99643a,.73,.4),wool=finish(0x5c1420,.01,.81),wine=finish(0x841e27,.08,.6),gull=finish(0xb0b4aa,.64,.29)
const ash=finish(0x394046,.61,.49),lining=finish(0x431921,.03,.67)
function bird(b,p,x,y,z,r){
 // The wings turn back along the silver gorget. Individually cut pinions
 // overlap from the last flight feather to the ridge along the leading edge.
 for(const s of sides){
  for(let j=0;j<(b.far?1:5);j++){
   const a=j*.12
   b.grid(j%2?gull:p.silver,b.far?2:8,3,(t,i)=>{
    const w=(.08+.18*sin(t*PI))*(i-1)*(1-t)
    return [x+s*r*(.05+t*(1-a*1.2)),y+r*(.11-a+sin(t*PI*.61)*(.49-.43*a)+w),z+r*(.16*t*t-.05*j-(i===1?.08:0))]
   },false,s<0)
  }
 }
 b.wire(p.silver,[[x,y-r*.63,z-r*.12,.08],[x,y,z-r*.29,r*.135],[x,y+r*.19,z-r*.23,.07]])
 if(!b.far)b.ball(wine,x,y,z-r*.41,r*.09,r*.12,r*.06)
}

export function bicorne(b,p){
 const {shell,grid,wire,far,line,ball}=b
 shell(black,[[-1,11.5,13.8],[7,11,12.5],[10,9,11],[11,.2,.2]])
 // A curved brim, pinned front and back. Shape the whole felt blank,
 // with a bound edge on top of the lining.
 const hat=(a,t)=>{
  const side=sin(a),front=cos(a),peak=abs(side)**4
  return [side*(11.5+17.5*t),-.6+t*(10+4*peak+3*cos(4*a))+sin(t*PI)*-4.5,-front*(13.5+5*sin(t*PI)+1.5*t)]
 }
 grid(black,far?18:72,far?3:9,(u,j)=>hat(u*tau,j/(far?2:8)))
 const edge=t=>arc(far?18:72,u=>hat(u*tau,t))
 if(!far)wire(p.silver,edge(1),.58)
 if(far)return
 wire(black,edge(.934),.61)
 wire(p.g===3?brass:ash,edge(.91),.22)
 for(const s of sides){
  wire(leather,[[s*6,1,-16.9],[s*8,4,-18],[s*10,9,-14.5]],.85)
  ball(p.silver,s*8,5.6,-17.6,.63)
 }
 b.disc(ash,0,6.75,-18.6,3.12,.4)
 bird(b,p,0,6.4,-19.1,4.3)
 // A cockade and a swept osprey plume, barred at the ends.
 for(let j=0;j<14;j++){
  const a=j*tau/14
  line(j%2?wool:wine,[-14,6,-14.7],[-14+4*sin(a),6+4*cos(a),-14.8],1.07)
 }
 b.disc(brass,-14,6,-16,1.83,.75)
 for(let j=0;j<(p.g===3?3:1);j++){
  const stem=t=>[-14-(14-j*4)*t,7+(11-j*1.3)*sin(t*2.24)+6*t,-14+28*t]
  wire(gull,arc(20,stem),.14)
  for(const s of sides)for(let i=0;i<29;i++){
   const t=i/31,[x,y,z]=stem(t),d=sin(t*PI)**.74
   wire(i%9<3?ash:j===1?black:gull,[[x,y,z,.37],[x+s*d,y+s*1.65*d,z+1,.49],[x+s*2.7*d,y+s*2.83*d,z+3,.04]],.3,4)
  }
 }
}

// Three tiers of oiled cloth. The longer fall on one shoulder leaves
// the sword arm clear. The lower edges flutter independently of the collar.
function mantle(b,p,fit){
 const {far,wire,grid}=b
 b.bind('chest',0,0,0,fit.wide,1,fit.deep)
 for(let j=0;j<(far?1:3);j++){
  const n=far?9:36,m=far?3:9
  const at=(u,t)=>{
   const a=1.11+u*3.33,fan=.5+.5*sin(PI*u),wave=sin(12*a+2*t+j)*sin(u*PI)
   const h=j===0?(29+47*(1-u)+15*sin(PI*u)):j===1?24:18
   const flared=Math.min(1,4*t)
   return [sin(a)*(14+17*flared+3*t+2*wave*t+j)-5*t,153-h*t+2*wave*t+j*1.3,
    -2-cos(a)*(14+6*flared+8*t+j*1.5)+t*(j?4+4*fan:9+6*fan)+wave*1.44*flared,.8+.16*wave]
  }
  grid(j===1?black:p.oil,n,m+1,(u,i)=>[...at(u,i/m),i/m],false)
  if(!far){
   const hem=t=>arc(n,u=>[...at(u,t).slice(0,3),.42,t])
   wire(j===0?wool:ash,hem(1))
   if(j===0)wire(cut,hem(.977))
  }
 }
}
function tails(b,p,fit){
 // Each side of the divided coat follows the thigh. The two overlapping
 // back vents part on a stride and open round the cantle in the saddle.
 for(const s of sides){
  b.bind('thigh'+s,9.6*s,0,0,fit.leg,1,fit.leg)
  const at=(u,t)=>{
   const a=.54+u*3.06,wind=sin(u*24+2*t)
   return [s*(-2.3+sin(a)*(15+7*t+wind*t)),101-(29+u*32)*t+1.33*wind*t,
    -2-cos(a)*(17+2*t)+t*(2+12*u)+t*wind*1.65,.88+.1*wind,t]
  }
  const n=b.far?9:32,m=b.far?3:11
  b.grid(p.oil,n,m+1,(u,i)=>at(u,i/m),false,s<0)
  if(!b.far){
   b.grid(lining,n,m+1,(u,i)=>{
    const [x,y,z,v,t]=at(u,i/m)
    return [x-s*.54*sin(.54+u*3.06),y-.5,z+.54*cos(.54+u*3.06),v,t]
   },false,s>0)
   for(const t of [1,.96]){
    b.wire(t===1?black:ash,arc(n,u=>[...at(u,t).slice(0,3),t===1?.63:.16,t]))
   }
   for(const u of [0,1])b.wire(black,arc(m,t=>[...at(u,t).slice(0,3),.61,t]))
  }
 }
}
export function greatcoat(b,p,fit){
 const {shell,band,wire,ball,line,far}=b
 b.bind('chest',0,0,0,fit.wide,1,fit.deep)
 const rows=[[103,18,16,-2],[112,18.7,16,-3],[129,22,18.7,-3],[140,21,18,-3],[147,18,14,-3],[151,10,11,-3]]
 shell(p.steel,rows,{warp:(a,y)=>[0,.32*cos(a*12)+1.2*Math.max(0,1-abs(a)*3)]})
 // High standing collar and a lined throat.
 shell(p.oil,[[145,18,15,-2],[153,16,14,-2],[164,18,15,-1]],{lo:.62,hi:tau-.62,warp:a=>[3*sin(a*2),0]})
 const scarf=(a,y)=>[-2.2*cos(a)+.68*sin(a*4+y*.25),.46*cos(a*7+y*.32)]
 shell(wool,[[148,14,14,-3],[153,13,13,-3],[158,11,11,-4],[161,8,8,-4]],{warp:scarf})
 if(!far)for(let j=0;j<3;j++){
  const y=151+j*2.14,w=14.2-j*.66
  shell(j===2?wool:wine,[[y,w,w,-3,.47],[y+.78,w+.63,w+.65,-3],[y+2.5,w-.92,w-.91,-3]],{
   warp:a=>[-1.68*cos(a)+2*sin(a+j*.79),.29*sin(a*7+j)]})
 }
 // Convex silver crescent with a scalloped lower edge.
 const fall=a=>-8*cos(a)**2
 shell(p.silver,[[143,22,20,-3],[145,21.7,19.8,-3],[151,17,16,-3]],{lo:-1.13,hi:1.13,warp:(a,y)=>[fall(a)*(151-y)/8,.33*sin(14*a)]})
 if(!far)b.oval(ash,143.3,22,20.4,-3,.46,-1.13,1.13,fall)
 bird(b,p,0,142,-23,8.5)
 for(const s of sides){
  if(far)continue
  const fold=[[s*13,161,-12],[s*18,150,-14],[s*16,140,-18],[s*11,130,-21],[s*8,112,-19],[s*7,106,-17]]
  wire(black,fold,2.45)
  if(!far){
   wire(ash,fold.map(([x,y,z])=>[x+s*1.22,y,z-2.04]),.29)
   for(let j=0;j<4;j++)ball(brass,s*(8+j*1.04),114+j*5,-21.65-j*.61,.8,.8,.56)
   for(let j=0;j<3;j++)wire(ash,[[s*2,115+j*5,-20.4-j*.7],[s*9,119+j*5,-21.3],[s*17,124+j*5,-16]],.32)
  }
 }
 const baldric=[[-15,149,-13],[-12,140,-22.8],[-6,131,-25],[3,121,-23],[11,111,-18],[17,102,-15],[21,98,-10]]
 if(!far)wire(leather,baldric,2.54,14)
 if(!far){
  for(const s of sides)wire(cut,baldric.map(([x,y,z])=>[x+s*1.62,y+s*.88,z-1.67]),.27)
  wire(p.silver,[[-9,131,-27],[-3,126,-27],[2,132,-27],[-4,137,-27],[-9,131,-27]],.62)
  line(brass,[-6,134,-27],[-3,130,-27],.37)
  for(let j=0;j<4;j++)ball(black,1.65+j*2,122.5-j*2.43,-25.9+j*.95,.45)
 }
 mantle(b,p,fit)
 tails(b,p,fit)
 b.bind('hips',0,0,0,fit.wide,1,fit.deep)
 shell(wool,[[94,21,17,-2],[99,21,18,-2],[108,20,17,-2]],{warp:(a,y)=>[1.6*cos(a*3+y),.58*sin(y*3+a)]})
 band(leather,100,22,19,-2,6.3)
 b.disc(brass,0,100,-21.3,4,.92)
 if(!far){
  b.disc(black,0,100,-22.3,3.45,.4)
  bird(b,p,0,100,-23,3.35)
  b.studs(brass,100,22.4,19.3,-2,.64,14)
 }
 for(const s of sides){
  b.bind('arm'+s,s*fit.shoulder,0,0,fit.arm,1,fit.arm)
  const h=s>0?16:11
  if(!far)shell(p.oil,[[119,7],[128,8.2],[144,9],[150,7],[152,.1]])
  shell(p.steel,[[132,h,h],[143,h+.6,h],[150,h*.86,h*.88],[155,h*.4],[156,.2]],{warp:a=>[-s*3*sin(a),0]})
  if(far)continue
  for(let j=0;j<(s>0?3:2);j++){
   const y=127+j*6,x=h-2+j*1.3
   shell(p.steel,[[y,x,x+1],[y+5,x+.3,x+.6],[y+11,x-1.5,x-1]],{lo:s*1.55-1.72,hi:s*1.55+1.72,warp:a=>[-s*4*sin(a),.22*cos(a*8)]})
   b.oval(j===2?p.silver:ash,y,x,x+1,0,.42,s*1.55-1.72,s*1.55+1.72,a=>-s*4*sin(a))
  }
  for(const y of [121,125])band(leather,y,8.4,8.6,0,2)
  // Chase five pinions directly down the dome of the larger pauldron.
  // Use the templates and the tilt of the dome so no tip floats above it.
  if(s>0)for(let j=-2;j<=2;j++){
   const rows=[[155,6.4],[152.5,10.3],[150,13.9],[146,15.6],[142,16.75],[138,16.65]]
   b.grid(j%2?ash:p.silver,4,rows.length,(t,i)=>{
    const [y,r]=rows[i],a=PI/2+j*(.16+i*.044)+(t-.5)*[.1,.17,.23,.26,.19,.01][i]
    const w=r-.25+sin(t*PI)*.92
    return [w*sin(a),y-3*sin(a)+abs(j)*i*.33,-w*cos(a),.65+.35*sin(t*PI)]
   },false,true)
  }
 }
}

export function stormCuff(b,p){
 if(b.far){b.shell(p.steel,[[0,5],[20,8.5]]);return}
 b.shell(leather,[[0,4.7],[4,5.4],[11,6.3],[18,8.2],[20,8.5],[20,6.1],[18,5.95]])
 b.band(black,4,5.8,5.8,0,2.4)
 b.shell(p.steel,[[13.7,7.42],[14.5,7.71],[18.5,8.6],[19.1,8.5]])
 for(const y of [14,19])b.oval(y===19?p.silver:ash,y,y===19?8.6:7.65,y===19?8.6:7.65,0,.33)
 b.studs(brass,4,5.85,5.85,0,.43,12)
 for(let i=0;i<8;i++){
  const a=i*PI/4
  const at=(y,h)=>[sin(a+h)*(6.48+(y-11)*(y<11?.13:.27)),y,-cos(a+h)*(6.48+(y-11)*(y<11?.13:.27))]
  for(const s of sides)b.wire(gull,[at(8,0),at(11,s*.155),at(13.93,s*.32)],.16)
  b.ball(brass,...at(8,0),.51)
  b.ball(ash,sin(a)*8.11,16.2,-cos(a)*8.11,.43)
 }
}
export function stormGloves(b,p,fit){
 for(const s of sides){
  b.bind('elbow'+s,s*fit.wrist,88,0,fit.arm,1,fit.arm)
  stormCuff(b,p)
  if(b.far)continue
  b.bind('hand'+s,s*fit.wrist,88)
  b.ball(leather,s*.45,-5,0,2,5,4.5)
  for(let i=0;i<4;i++)b.ball(p.steel,s*2.36,-6,2.8-i*1.95,.63,2.1,.97)
 }
}
export function stormLegs(b,p,fit){
 for(const s of sides){
  b.bind('thigh'+s,s*10,0,-1,fit.leg,1,fit.leg)
  b.shell(black,[[56,8,10],[67,9.8,12],[82,10.4,13],[90,10.8,12]])
  if(!b.far){
   for(let i=0;i<6;i++)b.wire(ash,[[s*.6,61+i*3,-11.4],[s*6,64+i*3,-10.6],[s*9.78,67+i*3,-5]],.17)
   for(const y of [65,79])b.band(leather,y,10.8,13.5,0,2.74)
  }
  b.bind('calf'+s,s*10,0)
  b.ball(p.steel,0,52,-9,8.3,9.4,4.8)
  if(!b.far)bird(b,p,0,53,-13.6,4.6)
 }
}
export function stormBoots(b,p){
 for(const s of sides){
  b.bind('calf'+s,10*s,0,1.2)
  b.shell(leather,[[10,6,8],[23,7.7,8.6],[37,9,10],[44,10.3,11.3]],{warp:(a,y)=>[sin(3*a+y),.35*sin(y+a*3)]})
  b.shell(black,[[34,11.6,12.5],[43,10.7,11.7],[46,9,10]],{warp:a=>[-2*cos(a*2),0]})
  if(!b.far){
   b.oval(cut,34,11.8,12.6,0,.4,-PI,PI,a=>-2*cos(a*2))
   for(const y of [14,29]){
    const w=5.8+y*.118
    b.band(black,y,w,w+1.1,0,3)
    b.ball(brass,s*w,y,-2,.7,1.74,1.53)
   }
   for(let j=0;j<6;j++){
    const e=j%2?-1:1
    b.line(cut,[2*e,16+j*1.8,-8.8],[-2*e,18+j*1.8,-8.9],.29)
   }
  }
  b.bind('foot'+s,11*s,0)
  b.shell(black,[[2,6.55,15,-7.5],[5,6.81,15.7,-7.5],[7,6.58,14,-6.3],[11,5.98,9,-1],[14,5.5,7]])
  if(!b.far){
   b.oval(cut,3.9,6.85,15.6,-7.5,.38)
   b.band(leather,10,6.4,10.9,-2,2.55)
   b.ball(brass,s*6.4,10,-3,.65,1,1.5)
  }
 }
}
