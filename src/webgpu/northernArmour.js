// Second three armour sets: Winter Warden, River Sovereign (sturgeon) and
// Night Ranger. Each inherits armourBase and supplies only its own overrides.
import {finish,hide,welt,soot} from './armourSmith.js'
import {armourSet,arc,tau,sides,leather,black,bone,bronze,silver,iron,metal,trunk,strap,cape,scales,crosslace,sleeve} from './armourCuts.js'
const {sin,cos,PI}=Math
const snow=finish(0xd3cabe,0,.94),ash=finish(0x8c8983,0,.93),shadow=finish(0x524c48,0,.91)
const indigo=finish(0x203a56,0,.86),ice=finish(0x7fd5e2,.34,.18)
const frost=g=>metal(g,[0x585f6a,0x718597,0x9eafbf])
// Fur follows the seam in overlapping locks. Separate shaded roots and
// tips break the outline without alpha sorting or a second render pass.
function ruff(b,y,x,z,d,h,lo=-PI,hi=PI,drop=()=>0){
 const warp=a=>[drop(a),.48*sin(13*a)]
 b.shell(ash,[[y-h*.55,x-.83,z-.83,d],[y,x,z,d],[y+h*.5,x-1,z-1,d]],{lo,hi,warp,n:b.far?8:40})
 if(b.far)return
 const count=Math.ceil((hi-lo)*x*1.5)
 for(let i=0;i<count;i++){
  const a=lo+(hi-lo)*(i+.42)/count,r=sin(i*31.58),s=cos(47.72*i)
  const length=h*(.5+.22*s),top=y+drop(a)+h*(.4+.16*r),w=1.45+.5*s
  b.grid(i%7===1?shadow:i%4===2?ash:snow,3,4,(u,j)=>{
   const t=j/3,q=(u-.5)*2,angle=a+(q*w*(1-t**3)+t*r*2.2)/x
   const l=sin(t*2.22)*(1.8+.65*r)+.72*(1-q*q)-.25
   return [sin(angle)*(x+l),top-length*t,d-cos(angle)*(z+l),.44+t*.49+cos(u*6)*.13+r*.1]
  },false,true)
 }
}
function crystal(b,x,y,z,r,m){
 b.disc(iron,x,y,z,r,.62)
 if(b.far)return
 for(let i=0;i<6;i++){
  const a=i*PI/3,pt=(t,v=0)=>[x+r*(t*sin(a)+v*cos(a)),y+r*(t*cos(a)-v*sin(a)),z-1.13]
  b.line(m,pt(.15),pt(.96),r*.063)
  for(const s of sides)b.line(m,pt(.46),pt(.69,.24*s),r*.039)
 }
 b.ball(ice,x,y,z-1.36,r*.21,r*.23,.91,8)
}
const warden=armourSet({
 drape:true,
 palette:g=>({g,steel:frost(g),trim:g===3?silver:iron}),
 palm:()=>leather,
 knuckle:p=>p.steel,
 boot:()=>leather,
 bootTrim:p=>p.steel,
 head(b,p){
  // The rear half of the hood closes above a deep, forward overhang.
  b.shell(indigo,[[-16,15,15,3],[-6,13,14,2],[5,13,15],[13,11,13],[17,6,9],[18,.1,.1]],{lo:.76,hi:tau-.76,warp:(a,y)=>[0,.64*cos(a*7+y*.15)]})
  b.shell(indigo,[[4,13.5,16,-1],[10,13,16],[16,8,11,1],[18,.1]])
  const n=b.far?14:46
  const rim=t=>[sin(t*4.3-2.15)*12.63,cos(t*4.3-2.15)*13.95-.45,-11-4.9*sin(t*PI)]
  b.wire(ash,arc(n,rim),3.4)
  b.shell(black,[[-14,11,13],[-6,10.8,14.5],[-4.9,9,14.6]],{warp:a=>[1.28*cos(a*3),.48*cos(a*5)]})
  if(b.far)return
  for(let i=0;i<155;i++){
   const [x,y,z]=rim(i/154),a=i*4.3/154-2.15,h=sin(i*43.7)
   const m=i%5?i%4?snow:ash:shadow
   b.wire(m,[[x,y,z,1.65],[x+2.4*sin(a),y+2.35*cos(a),z-2.1,1.02],[x+(3.7+h)*sin(a)+h*1.1,y+(4.6+1.8*h)*cos(a)-1.8,z-3+h,.05]],1,4)
  }
  for(const s of sides){
   b.wire(leather,[[s*11,-5,-13],[s*11.5,-11,-15.5],[s*9,-16,-16.5]],.62)
   b.ball(p.steel,s*9,-15.6,-16.5,1.1,1.9,1.2)
  }
 },
 chest(b,p,f){
  // Stop the cuirass at the chest joint (y=108) so bending never drives plate into the hips.
  b.shell(p.steel,[[108,19.4,16.5,-3],[118,20,17.2,-3],[129,22,19,-3],[141,22.2,18,-3],[151,14.5,13,-2]],{warp:a=>[0,.45*cos(12*a)]})
  if(!b.far)for(let i=0;i<4;i++){
   const y=111+i*5.5
   b.shell(i%2?iron:p.steel,[[y,20+i*.75,17+i*.75,-3],[y+7,20.4+i*.75,17.4+i*.75,-3]],{warp:a=>[-4.2*cos(a)**6,0]})
   b.oval(p.trim,y,20+i*.75,17+i*.75,-3,.24,-PI,PI,a=>-4.2*cos(a)**6)
  }
  cape(b,f,indigo,ash,74,30)
  trunk(b,f)
  // Keep the fur collar inside the shoulder pivots; the arm pauldrons carry the outer fur.
  ruff(b,147,20.5,18.5,-2,14,-PI,PI,a=>-5.5*cos(a)**4)
  ruff(b,152,17.5,16,-2,9.5)
  crystal(b,0,136,-24.2,6.4,p.trim)
  if(!b.far)for(const s of sides){
   b.wire(leather,[[s*5,138,-24],[s*10.5,142,-22],[s*16.5,148,-17]],1)
   b.disc(p.trim,s*11.5,143,-21.4,1.6,.66)
  }
 },
 hips(b,p){
  b.shell(indigo,[[94,21,17,-2],[107,19.8,16.5,-2]])
  strap(b,101,22,18.8,-2,6.2,p.trim)
 },
 arm(b,p){
  if(!b.far)sleeve(b,indigo,leather)
  b.shell(p.steel,[[129,10.5,11.5],[142,13.5,13.5],[150,9],[153,.12]])
  ruff(b,143,13.2,13.8,0,12.5)
  if(!b.far)b.studs(iron,130.5,11.2,12.1,0,.58,14)
 },
 cuff(b,p){
  b.shell(p.steel,[[0,5.1],[7,6.45],[16,8.4]])
  if(b.far)return
  b.band(leather,4,6.1,6.15,0,2.95)
  b.studs(silver,4,6.25,6.25,0,.4,12)
  for(let j=0;j<10;j++){
   const a=j*tau/10
   b.wire(iron,[[sin(a)*6.2,5.6,-cos(a)*6.2,.12],[sin(a)*7.4,11,-cos(a)*7.4,.51],[sin(a)*8.14,14,-cos(a)*8.14,.19]])
  }
  ruff(b,16.5,8.6,8.6,0,6.2)
 },
 thigh(b,p,s){
  b.shell(indigo,[[60,9.6,13.2],[78,10.1,13.6],[93,10.2,13.2]],{warp:a=>[1.4*sin(a*3),.35*sin(a*8)]})
  // Wrap fur round the front, side and back while keeping the inner seam clear.
  ruff(b,63,10.2,13.6,0,6.5,s*1.57-2.25,s*1.57+2.25)
  if(!b.far){
   strap(b,81,10.5,13.9,0,3.8,iron)
   for(let j=0;j<3;j++)b.wire(p.steel,[[s*(j*2.7-2.7),91,-13.4],[s*(j*2.7-2.7),79,-13.9],[s*(j*2.7-2.7),67,-14]],.44)
  }
 },
 knee(b,p){
  b.ball(p.steel,0,52,-7.8,7.6,8,4.1)
  if(!b.far)crystal(b,0,52,-11.9,3.9,silver)
 },
 greave(b,p,s){
  b.shell(leather,[[10,6.5,7.6],[24,8.4,9.2],[43,9.4,10.4]])
  ruff(b,38,9.5,10.5,0,8,s*1.57-2.35,s*1.57+2.35)
  if(!b.far){
   crosslace(b,16,-9.5,6,2.5,2.7,bone)
   for(const y of [13,30])b.band(hide,y,7+(y-13)*.13,8.6+(y-13)*.1,0,2.8)
  }
 }
})

const green=g=>metal(g,[0x435047,0x1d5950,0x146458]),gold=g=>metal(g,[0x735339,0xbb8349,0xe6ad65])
const jade=finish(0x57dfa6,.31,.16),deep=finish(0x122e30,.51,.43)
// The standing fin has flexible membrane between cast bronze spines.
function fin(b,p,at,n){
 b.grid(p.steel,n,3,(t,i)=>at(t,i/2),false)
 if(!b.far)for(let j=0;j<=n;j++)b.wire(p.trim,[at(j/n,0),at(j/n,.6),[...at(j/n,1),.09]],.4)
}
const sturgeon=armourSet({
 palette:g=>({g,steel:green(g),trim:gold(g)}),
 palm:()=>deep,
 knuckle:p=>p.trim,
 boot:()=>deep,
 bootTrim:p=>p.trim,
 head(b,p){
  const {steel:m,trim:rim}=p
  b.shell(m,[[0,11,14],[6,11,13],[11,7,10],[13,.2]],{warp:a=>[-1.8*cos(2*a),.5*cos(9*a)]})
  b.shell(rim,[[-1,12,17,-1],[1.8,11,14]],{warp:a=>[1.72*cos(a*3),0]})
  fin(b,p,(t,v)=>[0,4+8*sin(t*PI)+v*(6+7*sin(t*PI)),-13+26*t+v*(3+12*t)],b.far?5:14)
  for(const s of sides){
   b.shell(m,[[-13,10,13],[-3,12,14],[2,11,13]],{lo:s*1.88-1,hi:s*1.88+1,n:b.far?4:18,warp:a=>[-2*cos(a*3),0]})
   if(b.far)continue
   for(let j=0;j<3;j++){
    const h=4.3*j
    b.wire(rim,[[s*9,-10+h,-8,.35],[s*13,-5+h,0,.68],[s*12,-3+h,11,.41],[s*11,-2+h,16,.05]])
   }
  }
  if(!b.far){
   b.wire(rim,[[0,9,-11,.55],[0,2,-17,1.33],[0,-5,-16,.61]])
   b.ball(jade,0,4,-15.8,1.36,2.1,.96)
  }
 },
 chest(b,p){
  const {steel:m,trim:rim}=p
  b.shell(deep,[[108,19.2,16.2,-3],[118,19.8,16.8,-3],[136,22,19,-3],[145,21,16,-3],[154,10,10,-2]])
  if(!b.far)for(let j=0;j<5;j++){
   const r=19.4+Math.min(j,3)*1.12
   scales(b,m,j===4?rim:deep,112+j*7.1,r,r-3,-3,7.6,16)
  }
  b.shell(m,[[139,22.5,20,-3],[146,21.5,18,-3],[153,14,13,-2],[157,10,10,-2]],{warp:a=>[-4*cos(a)**6,.37*cos(16*a)]})
  if(!b.far){
   b.oval(rim,139,22.7,20.3,-3,.56,-PI,PI,a=>-4*cos(a)**6)
   for(const s of sides)b.wire(rim,[[s*15.5,148,-14],[s*11.5,145,-18],[s*4,140,-23],[0,131,-25]],.72)
   for(let i=0;i<6;i++)b.wire(rim,[[0,114+i*5,15.4,3.1],[0,116+i*5,19.6,1.9],[0,112+i*5,21.5,.09]])
  }
  b.ball(rim,0,139,-24,3.44,5.3,1.82,8)
  if(!b.far)b.ball(jade,0,139,-25.4,2.26,3.72,1.4,8)
 },
 hips(b,p){
  b.band(deep,100.5,21,17.5,-2,10.5)
  strap(b,101,22,19,-2,5.8,p.trim)
 },
 arm(b,p,s){
  const {steel:m,trim:rim}=p
  if(!b.far)sleeve(b,leather,bronze)
  b.shell(m,[[128,10.2,11.5],[141,13.5,12.8],[148,9.8],[152,.24]])
  fin(b,p,(t,v)=>[s*(7.5+5*sin(t*PI)+v*(9.5-3*t)),142-8*t+v*9*(1-t),-10+t*21+v*6*t],b.far?4:8)
  if(b.far)return
  for(let j=0;j<3;j++)scales(b,j===1?deep:m,rim,129+j*5.3,10.4+j*1.65,11.8+j,0,6.6,8,s*1.57-1.85,s*1.57+1.85)
 },
 cuff(b,p){
  b.shell(deep,[[0,5.13],[10,7],[18,8.56]])
  if(b.far)return
  for(let j=0;j<3;j++)scales(b,p.steel,p.trim,4+j*5,5.55+j*.97,5.55+j*.97,0,5,10)
  for(const [y,w] of [[1,6.6],[18,9]])b.oval(p.trim,y,w,w,0,.54)
 },
 thigh(b,p,s){
  b.shell(deep,[[60,9.4,11.8],[89,10.2,13.4]])
  // Wrap scales round the front, side and back while leaving the inner seam clear.
  const lo=s*1.57-2.52,hi=s*1.57+2.52
  if(!b.far)for(let j=0;j<4;j++)scales(b,p.steel,j===0?p.trim:deep,65+7.8*j,9.8+.28*j,13.2,0,8.5,10,lo,hi)
 },
 knee(b,p){
  b.ball(p.trim,0,52,-7.8,7.4,8.2,4.1)
  if(!b.far)b.ball(p.steel,0,52.8,-10.5,5.2,6.3,2.3,8)
 },
 greave(b,p){
  b.shell(p.steel,[[10,8.2,9],[14,6.9,8],[32,8.8,9.8],[45,9.2,10.2]],{warp:a=>[2.4*cos(2*a),.52*cos(10*a)]})
  if(!b.far){
   for(let j=-2;j<=2;j++){
    const a=j*.46
    b.wire(p.trim,[[7.6*sin(a),13,-8.8*cos(a),.08],[9.2*sin(a),31,-10.4*cos(a),.5],[9.8*sin(a),44+2*cos(2*a),-10.8*cos(a),.82]])
   }
   b.oval(p.trim,45,9.4,10.4,0,.54,-PI,PI,a=>2.4*cos(2*a))
  }
 }
})

const pine=finish(0x17382e,.02,.8),scarlet=finish(0x782025,0,.88),wax=finish(0x352720,.12,.48)
const buckle=g=>[iron,bronze,silver][g-1]
const ranger=armourSet({
 drape:true,
 palette:g=>({g,steel:wax,trim:buckle(g)}),
 palm:()=>leather,
 knuckle:()=>black,
 boot:()=>leather,
 bootTrim:()=>black,
 head(b,p){
  const edge=p.trim
  b.shell(black,[[0,11,14],[9.3,11,13],[13.5,8,10],[12,.1]])
  const brim=(a,t)=>[(11+14*t)*sin(a),1.6+t*(1.8*sin(a)-4*cos(a)+1.4*cos(a*2)),-(14+12*t)*cos(a)]
  b.grid(pine,b.far?14:58,3,(u,i)=>brim(tau*u,i/2))
  b.shell(black,[[-13,9,10,-2],[-7,11.3,14,-2],[-3,10.8,14.5,-2]],{warp:a=>[1.36*cos(2*a),.36*sin(5*a)]})
  b.wire(scarlet,[[10,5,0,1.6],[17,16,7,2.75],[23,20,15,.09]])
  if(b.far)return
  b.wire(leather,arc(58,u=>brim(tau*u,1)),.58)
  b.band(hide,4,11.5,14.16,0,4.2)
  b.studs(edge,4,11.6,14.33,0,.34,18)
  for(let i=-3;i<=3;i++){
   const a=i*.21
   b.wire(iron,[[10*sin(a),-11,-2-11*cos(a),.22],[11.42*sin(a),-6,-2-14.24*cos(a),.38],[11*sin(a),-3.23,-2-14.82*cos(a),.18]])
  }
  for(const s of sides)for(let i=0;i<21;i++){
   const t=i/22,x=10+13*t,y=5+15*t+2*sin(t*PI),z=15*t
   b.wire(i%5?scarlet:soot,[[x,y,z,.69],[x+s*3*(1-t),y+1.3,z+3,.04]],.2,4)
  }
  b.ball(edge,11,5,-5,1.48,2,1.78)
 },
 chest(b,p,f){
  const rim=p.trim
  b.shell(wax,[[107,19,16.4,-3],[118,19.4,16.8,-3],[134,21.6,18,-3],[145,19,15,-3],[151,11,12,-3]],{warp:a=>[0,.33*sin(9*a)]})
  if(!b.far){
   for(let j=0;j<5;j++){
    const y=111+j*6,r=19.5+.68*j
    b.band(j%2?leather:wax,y,r,r-2.9,-3,6.2,{warp:a=>[-4.2*cos(a)**4,0]})
    b.oval(black,y-2.6,r+.2,r-2.7,-3,.44,-PI,PI,a=>-4.2*cos(a)**4)
   }
   const sling=[[14,148,-14],[9,138,-22.5],[0,127,-23.8],[-9,117,-20],[-17,108,-13]]
   b.wire(hide,sling,2.6,12)
   for(const s of sides)b.wire(welt,sling.map(([x,y,z])=>[x+1.5*s,y-1.1*s,z-1.75]),.18)
   for(let i=0;i<6;i++)b.ball(rim,8-2.4*i,137-i*2.95,-25.4+i*.05*(i-1),.5)
  }
  cape(b,f,pine,black,52,29,7,6)
  // Seat the quiver cleanly outside the upper cloak so the hem never cuts across it.
  b.wire(leather,[[-9.5,114,29.5,4.6],[13,148,23.8,5.8]])
  for(let i=0;i<(b.far?3:7);i++){
   const d=i*1.63,y=156+(i%3)*3.8,x=18+i*1.25
   b.line(welt,[10+i*.9,144,23.8],[x,y,23.8+3.2*cos(d)],.36)
   b.wire(i%2?scarlet:bone,[[x-1.8,y-3.6,23.8+3.2*cos(d),.22],[x,y,23.8+3.2*cos(d),.95],[x+1.8,y+2.8,23.8+3.2*cos(d),.42]],.56,4)
  }
  if(!b.far)for(const t of [.14,.81,.97]){
   const at=k=>[-9.5+22.5*k,114+34*k,29.5-5.7*k,5.2+k*1.2]
   b.wire(t===.97?rim:black,[at(t-.04),at(t)],1,16)
  }
  // Keep the mantle inside the shoulder line so aiming a bow clears it cleanly.
  b.shell(pine,[[142,20.5,18.5,-2],[149,19.5,17.5,-2],[154,14.5,13.5,-3]],{warp:a=>[-4.2*cos(2*a),.62*sin(9*a)]})
  b.shell(scarlet,[[147,16.5,16.5,-3],[153,14.5,14.5,-3],[160,11,12,-4]],{warp:a=>[1.6*cos(3*a),.42*cos(7*a)]})
  if(!b.far){
   for(let i=0;i<3;i++)b.oval(i===1?soot:scarlet,150+i*2,15.5-i,15.5-i,-3,.92,-PI,PI,a=>1.8*cos(2*a+.61*i))
   b.disc(rim,-13,144,-18.8,3,.74)
   b.ball(pine,-13,144,-19.5,1.85,1.95,.84)
  }
 },
 hips(b,p){
  b.shell(wax,[[95,21,17,-2],[108,19.4,16.4,-2]])
  strap(b,101,22,18.8,-2,6,p.trim)
 },
 arm(b,p,s){
  if(!b.far)sleeve(b,wax,black)
  b.shell(pine,[[131,9.8,11.4],[144,11.8,12.6],[150,8],[153,.3]],{warp:a=>[-s*4.5*sin(a),.6*sin(a*5)]})
  if(!b.far)for(let j=0;j<3;j++){
   b.oval(j===0?welt:leather,131+j*3.5,10.2+j*.5,11.8+j*.25,0,.38,-PI,PI,a=>-s*4.5*sin(a))
  }
 },
 cuff(b,p){
  b.shell(wax,[[0,4.9],[5,5.65],[15,7.31],[20,7.9]],{warp:a=>[2.1*cos(a),.28*cos(a*6)]})
  if(b.far)return
  for(let j=0;j<3;j++){
   const y=4+j*5.4,x=6.1+j*.94
   b.band(black,y,x,x,0,2.46)
   b.studs(p.trim,y,x+.14,x+.14,0,.42,9)
  }
  for(let i=0;i<6;i++){
   const a=i*PI/3
   for(const s of sides)b.line(welt,[5.5*sin(a),3,-5.5*cos(a)],[8*sin(a+s*.41),19,-8*cos(a+s*.41)],.23)
  }
 },
 thigh(b,p,s){
  b.shell(black,[[59,8.8,10.6],[72,9.6,12.2],[90,10,13]])
  if(!b.far){
   for(const y of [67,81])b.band(hide,y,10.1,12.8,0,3.4,{warp:a=>[s*2.8*sin(a),0]})
   b.ball(wax,s*9.6,77,0,3.4,9.6,7.4)
   b.ball(p.trim,s*13,78,0,.6,1,1)
  }
 },
 knee(b,p){
  // Keep the knee guard centred on the calf pivot (y=51) so deep crouches stay clear.
  b.shell(leather,[[46,7.6,10.4],[52,8.4,11.8],[57,8.2,10.8]],{lo:-1.38,hi:1.38,n:b.far?5:18,warp:a=>[2.2*cos(2*a),.35*sin(5*a)]})
  if(!b.far)b.studs(p.trim,52.5,8.7,12,0,.48,7,-1.24,1.24)
 },
 greave(b,p,s){
  b.shell(wax,[[10,6.43,8],[23,7.4,8.7],[38,9.4,10.5],[44,8.9,9.8]])
  if(!b.far){
   for(let i=0;i<4;i++){
    const w=7.4+i*.8
    b.band(i%2?leather:hide,16+i*7,w,w+1.2,0,3.6,{warp:a=>[s*3.2*sin(a),0]})
    b.ball(p.trim,s*w,19+i*7,-2,.48,1.1,1.25)
   }
   crosslace(b,20,-9.5,6,2.68,2.2,leather)
  }
 }
})
export const northernArmour={warden,sturgeon,ranger}
