import {finish,hide,welt,soot} from './armourSmith.js'
import {arc,tau,sides,leather,black,bone,bronze,silver,iron,metal,both,hand,trunk,strap,cape,scales,crosslace,toe,sleeve} from './armourCuts.js'
const {sin,cos,PI,abs}=Math
const snow=finish(0xd3cabe,0,.94),ash=finish(0x8c8983,0,.93),shadow=finish(0x524c48,0,.91)
const indigo=finish(0x203a56,0,.86),ice=finish(0x7fd5e2,.34,.18)
const frost=g=>metal(g,[0x585f6a,0x718597,0x9eafbf])
// Fur follows the seam in overlapping locks. Separate shaded roots and
// tips break the outline without alpha sorting or a second render pass.
function ruff(b,y,x,z,d,h,lo=-PI,hi=PI,drop=()=>0){
 const warp=a=>[drop(a),.48*sin(13*a)]
 b.shell(ash,[[y-h*.55,x-.83,z-.83,d],[y,x,z,d],[y+h*.5,x-1,z-1,d]],{lo,hi,warp,n:b.far?8:44})
 if(b.far)return
 const count=Math.ceil((hi-lo)*x*1.64)
 for(let i=0;i<count;i++){
  const a=lo+(hi-lo)*(i+.42)/count,r=sin(i*31.58),s=cos(47.72*i)
  const length=h*(.53+.23*s),top=y+drop(a)+h*(.41+.18*r),w=1.57+.56*s
  b.grid(i%7===1?shadow:i%4===2?ash:snow,3,4,(u,j)=>{
   const t=j/3,q=(u-.5)*2,angle=a+(q*w*(1-t**3)+t*r*2.4)/x
   const l=sin(t*2.22)*(2.2+.76*r)+.85*(1-q*q)-.29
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
function mitt(b,g){
 b.shell(frost(g),[[0,5.1],[7,6.45],[16,8.4]])
 if(b.far)return
 b.band(leather,4,6.1,6.15,0,2.95)
 b.studs(silver,4,6.25,6.25,0,.4,12)
 for(let j=0;j<10;j++){
  const a=j*tau/10
  b.wire(iron,[[sin(a)*6.2,5.6,-cos(a)*6.2,.12],[sin(a)*7.4,11,-cos(a)*7.4,.51],[sin(a)*8.14,14,-cos(a)*8.14,.19]])
 }
 ruff(b,16.5,9,9,0,7)
}
const warden={
 head(b,g){
  // The rear half of the hood closes above a deep, forward overhang.
  b.shell(indigo,[[-18,16,16,3],[-6,13,14,2],[5,13,15],[13,11,13],[17,6,9],[18,.1,.1]],{lo:.76,hi:tau-.76,warp:(a,y)=>[0,.64*cos(a*7+y*.15)]})
  b.shell(indigo,[[4,13.5,16,-1],[10,13,16],[16,8,11,1],[18,.1]])
  const n=b.far?14:46
  const rim=t=>[sin(t*4.3-2.15)*12.63,cos(t*4.3-2.15)*13.95-.45,-11-4.9*sin(t*PI)]
  b.wire(ash,arc(n,rim),3.56)
  b.shell(black,[[-14,11,13],[-6,10.8,14.5],[-4.9,9,14.6]],{warp:a=>[1.28*cos(a*3),.48*cos(a*5)]})
  if(b.far)return
  for(let i=0;i<155;i++){
   const [x,y,z]=rim(i/154),a=i*4.3/154-2.15,h=sin(i*43.7)
   const m=i%5?i%4?snow:ash:shadow
   b.wire(m,[[x,y,z,1.7],[x+2.55*sin(a),y+2.52*cos(a),z-2.2,1.08],[x+(4+h)*sin(a)+h*1.2,y+(5+2*h)*cos(a)-2,z-3.18+h,.05]],1,4)
  }
  for(const s of sides){
   b.wire(leather,[[s*11,-5,-13],[s*12,-11,-16],[s*9,-17,-17]],.65)
   b.ball(frost(g),s*9,-16.4,-17,1.15,2,1.25)
  }
 },
 body(b,g,f){
  const steel=frost(g),trim=g===3?silver:iron
  trunk(b,f)
  b.shell(steel,[[99,19.8,17,-2],[112,19,16,-3],[128,22,19,-3],[141,23,18,-3],[151,15,13,-2]],{warp:a=>[0,.45*cos(12*a)]})
  if(!b.far)for(let i=0;i<4;i++){
   const y=109+i*6
   b.shell(i%2?iron:steel,[[y,20+i,17+i,-3],[y+8,20.5+i,17.4+i,-3]],{warp:a=>[-4.6*cos(a)**6,0]})
   b.oval(trim,y,20+i,17+i,-3,.25,-PI,PI,a=>-4.6*cos(a)**6)
  }
  cape(b,f,indigo,ash,80,31)
  trunk(b,f)
  ruff(b,146,26,22,-2,19,-PI,PI,a=>-7*cos(a)**4)
  ruff(b,152,22,18,-2,12)
  crystal(b,0,136,-26,6.9,trim)
  if(!b.far)for(const s of sides){
   b.wire(leather,[[s*5,138,-26],[s*11,142,-24],[s*18,148,-18]],1.05)
   b.disc(trim,s*12,143,-23,1.66,.69)
  }
  trunk(b,f,'hips')
  b.shell(indigo,[[89,22.5,17,-2],[105,20,16,-2]])
  strap(b,101,22.8,19.3,-2,6.8,trim)
  both(b,f,'arm',()=>{
   if(!b.far)sleeve(b,indigo,leather)
   b.shell(steel,[[128,11,12],[143,14,14],[151,9],[153,.12]])
   ruff(b,145,14.1,15,0,17)
   if(!b.far)b.studs(iron,130,11.75,12.65,0,.61,14)
  })
 },
 cuff:mitt,hands:(b,g,f)=>hand(b,g,f,mitt,leather,frost(g)),
 legs(b,g,f){
  both(b,f,'leg',s=>{
   b.shell(indigo,[[59,12,14],[84,11.5,14],[97,11,13]],{warp:a=>[1.5*sin(a*3),.45*sin(a*8)]})
   ruff(b,63,12.32,14.6,0,8)
   if(!b.far){
    strap(b,81,12.3,14.7,0,4,iron)
    for(let j=0;j<3;j++)b.wire(frost(g),[[s*(j*3-3),93,-13.65],[s*(j*3-3),79,-14.1],[s*(j*3-3),67,-14.66]],.45)
   }
   b.bind('calf'+s,s*10,0)
   b.ball(frost(g),0,51,-9,8.2,9,4.9)
   if(!b.far)crystal(b,0,52,-13.9,4.4,silver)
  })
 },
 feet(b,g,f){
  both(b,f,'boot',s=>{
   b.shell(leather,[[9,6.8,7.6],[24,9,9.5],[43,10,11]])
   ruff(b,38,10.9,11.6,0,11)
   if(!b.far){
    crosslace(b,16,-9.9,6,2.5,3,bone)
    for(const y of [13,31])b.band(hide,y,7.25+(y-13)*.14,9.1+(y-13)*.1,0,3)
   }
   toe(b,s,leather,frost(g))
  })
 }
}

const green=g=>metal(g,[0x435047,0x1d5950,0x146458]),gold=g=>metal(g,[0x735339,0xbb8349,0xe6ad65])
const jade=finish(0x57dfa6,.31,.16),deep=finish(0x122e30,.51,.43)
// The standing fin has flexible membrane between cast bronze spines.
function fin(b,g,at,n){
 b.grid(green(g),n,3,(t,i)=>at(t,i/2),false)
 if(!b.far)for(let j=0;j<=n;j++)b.wire(gold(g),[at(j/n,0),at(j/n,.6),[...at(j/n,1),.09]],.4)
}
function riverCuff(b,g){
 b.shell(deep,[[0,5.13],[10,7],[18,8.56]])
 if(b.far)return
 for(let j=0;j<3;j++)scales(b,green(g),gold(g),4+j*5,5.55+j*.97,5.55+j*.97,0,5,10)
 for(const [y,w] of [[1,6.6],[18,9]])b.oval(gold(g),y,w,w,0,.54)
}
const sturgeon={
 head(b,g){
  const m=green(g),rim=gold(g)
  b.shell(m,[[0,11,14],[6,11,13],[11,7,10],[13,.2]],{warp:a=>[-1.8*cos(2*a),.5*cos(9*a)]})
  b.shell(rim,[[-1,12,17,-1],[1.8,11,14]],{warp:a=>[1.72*cos(a*3),0]})
  fin(b,g,(t,v)=>[0,4+8*sin(t*PI)+v*(6+7*sin(t*PI)),-13+26*t+v*(3+12*t)],b.far?5:14)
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
 body(b,g,f){
  const m=green(g),rim=gold(g)
  trunk(b,f)
  b.shell(deep,[[98,20,17,-2],[113,19,16,-3],[136,22,19,-3],[145,21,16,-3],[154,10,10,-2]])
  if(!b.far)for(let j=0;j<5;j++){
   const r=19.5+Math.min(j,3)*1.14
   scales(b,m,j===4?rim:deep,111+j*7.5,r,r-3,-3,8,16)
  }
  b.shell(m,[[139,23,20,-3],[146,22,18,-3],[153,14,13,-2],[157,10,10,-2]],{warp:a=>[-4*cos(a)**6,.37*cos(16*a)]})
  if(!b.far){
   b.oval(rim,139,23.2,20.42,-3,.58,-PI,PI,a=>-4*cos(a)**6)
   for(const s of sides)b.wire(rim,[[s*16,148,-14],[s*12,145,-18],[s*4,140,-23],[0,131,-25]],.74)
   for(let i=0;i<6;i++)b.wire(rim,[[0,114+i*5,15.4,3.2],[0,116+i*5,19.9,1.96],[0,112+i*5,22,.09]])
  }
  b.ball(rim,0,139,-24,3.44,5.3,1.82,8)
  if(!b.far)b.ball(jade,0,139,-25.4,2.26,3.72,1.4,8)
  trunk(b,f,'hips')
  b.band(deep,99,21,17,-2,12)
  strap(b,101,22,19,-2,6,rim)
  both(b,f,'arm',s=>{
   if(!b.far)sleeve(b,leather,bronze)
   b.shell(m,[[127,10.5,12],[141,14,13],[148,10],[152,.24]])
   fin(b,g,(t,v)=>[s*(7+6*sin(t*PI)+v*(13-4*t)),143-9*t+v*12*(1-t),-11+t*23+v*8*t],b.far?4:8)
   if(b.far)return
   for(let j=0;j<3;j++)scales(b,j===1?deep:m,rim,129+j*5.43,10.6+j*1.75,12.1+j,0,6.8,8,s*1.57-1.89,s*1.57+1.89)
  })
 },
 cuff:riverCuff,hands:(b,g,f)=>hand(b,g,f,riverCuff,deep,gold(g)),
 legs(b,g,f){
  both(b,f,'leg',s=>{
   b.shell(deep,[[60,10,12],[89,11.6,13.7]])
   if(!b.far)for(let j=0;j<4;j++)scales(b,green(g),j===0?gold(g):deep,65+8.1*j,10.35+.34*j,13.4,0,9,11)
   b.bind('calf'+s,10*s,52,-9)
   b.ball(gold(g),0,0,0,7.8,9,4.7)
   if(!b.far)b.ball(green(g),0,1,-3,5.7,7,2.7,8)
  })
 },
 feet(b,g,f){
  both(b,f,'boot',s=>{
   b.shell(green(g),[[10,8.5,9],[14,7,8],[32,9,10],[45,9.4,10.2]],{warp:a=>[2.6*cos(2*a),.58*cos(10*a)]})
   if(!b.far){
    for(let j=-2;j<=2;j++){
     const a=j*.46
     b.wire(gold(g),[[7.8*sin(a),13,-8.8*cos(a),.08],[9.4*sin(a),31,-10.56*cos(a),.51],[10*sin(a),44+2*cos(2*a),-10.9*cos(a),.85]])
    }
    b.oval(gold(g),45,9.56,10.4,0,.55,-PI,PI,a=>2.6*cos(2*a))
   }
   toe(b,s,deep,gold(g))
  })
 }
}

const pine=finish(0x17382e,.02,.8),scarlet=finish(0x782025,0,.88),wax=finish(0x352720,.12,.48)
const buckle=g=>[iron,bronze,silver][g-1]
function bowCuff(b,g){
 b.shell(wax,[[0,4.9],[5,5.65],[15,7.31],[20,7.9]],{warp:a=>[2.1*cos(a),.28*cos(a*6)]})
 if(b.far)return
 for(let j=0;j<3;j++){
  const y=4+j*5.4,x=6.1+j*.94
  b.band(black,y,x,x,0,2.46)
  b.studs(buckle(g),y,x+.14,x+.14,0,.42,9)
 }
 for(let i=0;i<6;i++){
  const a=i*PI/3
  for(const s of sides)b.line(welt,[5.5*sin(a),3,-5.5*cos(a)],[8*sin(a+s*.41),19,-8*cos(a+s*.41)],.23)
 }
}
const ranger={
 head(b,g){
  const edge=buckle(g)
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
 body(b,g,f){
  const rim=buckle(g)
  trunk(b,f)
  b.shell(wax,[[93,21,17,-2],[110,18.8,16,-3],[134,22,18,-3],[145,19,15,-3],[151,11,12,-3]],{warp:a=>[0,.33*sin(9*a)]})
  if(!b.far){
   for(let j=0;j<5;j++){
    const y=111+j*6.1,r=19.65+.76*j
    b.band(j%2?leather:wax,y,r,r-3,-3,6.4,{warp:a=>[-4.52*cos(a)**4,0]})
    b.oval(black,y-2.7,r+.23,r-2.8,-3,.46,-PI,PI,a=>-4.52*cos(a)**4)
   }
   const sling=[[14,148,-14],[9,138,-23],[0,127,-24.2],[-9,117,-20],[-18,107,-12]]
   b.wire(hide,sling,2.76,12)
   for(const s of sides)b.wire(welt,sling.map(([x,y,z])=>[x+1.6*s,y-1.2*s,z-1.87]),.19)
   for(let i=0;i<6;i++)b.ball(rim,8-2.55*i,137-i*3.03,-25.85+i*.053*(i-1),.53)
  }
  cape(b,f,pine,black,51,31,7,7)
  // The case clears the cloak. Only the shafts rise above the shoulder.
  b.wire(leather,[[-11,101,38,5.5],[15,148,31,7]])
  for(let i=0;i<(b.far?3:7);i++){
   const d=i*1.63,y=157+(i%3)*4,x=21+i*1.35
   b.line(welt,[11+i,144,31],[x,y,31+4*cos(d)],.38)
   b.wire(i%2?scarlet:bone,[[x-2,y-4,31+4*cos(d),.23],[x,y,31+4*cos(d),1],[x+2,y+3,31+4*cos(d),.45]],.6,4)
  }
  if(!b.far)for(const t of [.12,.81,.97]){
   const at=k=>[-11+26*k,101+47*k,38-7*k,6.2+k*1.3]
   b.wire(t===.97?rim:black,[at(t-.04),at(t)],1,16)
  }
  b.shell(pine,[[138,25,21,-2],[149,22,19,-2],[154,15,14,-3]],{warp:a=>[-5*cos(2*a),.74*sin(9*a)]})
  b.shell(scarlet,[[147,17,17,-3],[153,15,15,-3],[160,11,12,-4]],{warp:a=>[1.8*cos(3*a),.46*cos(7*a)]})
  if(!b.far){
   for(let i=0;i<3;i++)b.oval(i===1?soot:scarlet,150+i*2,16-i,16-i,-3,.96,-PI,PI,a=>2*cos(2*a+.61*i))
   b.disc(rim,-14,144,-19.5,3.14,.77)
   b.ball(pine,-14,144,-20.2,1.94,2.05,.88)
  }
  trunk(b,f,'hips')
  strap(b,101,22,19,-2,6.3,rim)
  both(b,f,'arm',s=>{
   if(!b.far)sleeve(b,wax,black)
   b.shell(pine,[[130,10,12],[145,12,13],[150,8],[153,.3]],{warp:a=>[-s*5*sin(a),.66*sin(a*5)]})
   if(!b.far)for(let j=0;j<3;j++){
    b.oval(j===0?welt:leather,130+j*3.6,10.46+j*.55,12.4+j*.25,0,.39,-PI,PI,a=>-s*5*sin(a))
   }
  })
 },
 cuff:bowCuff,hands:(b,g,f)=>hand(b,g,f,bowCuff,leather,black),
 legs(b,g,f){
  both(b,f,'leg',s=>{
   b.shell(black,[[59,9,10.6],[72,10.5,12.6],[90,11,13.5]])
   if(!b.far){
    for(const y of [67,81])b.band(hide,y,11.05,13.42,0,3.6,{warp:a=>[s*3*sin(a),0]})
    b.ball(wax,s*10.2,77,0,3.66,10,7.7)
    b.ball(buckle(g),s*13.8,78,0,.63,1,1)
   }
   b.bind('calf'+s,s*10,0)
   b.shell(leather,[[45,7.55,10.53],[53,8.5,12],[61,8.6,10.85]],{lo:-1.38,hi:1.38,n:b.far?5:18,warp:a=>[3*cos(2*a),.39*sin(5*a)]})
   if(!b.far)b.studs(buckle(g),54,8.87,12.2,0,.51,7,-1.24,1.24)
  })
 },
 feet(b,g,f){
  both(b,f,'boot',s=>{
   b.shell(wax,[[10,6.43,8],[23,7.4,8.7],[38,9.69,10.8],[44,9,10]])
   if(!b.far){
    for(let i=0;i<4;i++){
     const w=7.4+i*.85
     b.band(i%2?leather:hide,16+i*7,w,w+1.26,0,3.9,{warp:a=>[s*3.4*sin(a),0]})
     b.ball(buckle(g),s*w,19+i*7,-2,.49,1.15,1.28)
    }
    crosslace(b,20,-9.7,6,2.68,2.2,leather)
   }
   toe(b,s,leather,black)
  })
 }
}
export const northernArmour={warden,sturgeon,ranger}
