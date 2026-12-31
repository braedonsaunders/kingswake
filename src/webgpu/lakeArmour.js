// Blued, fluted plate for the lake watch and a cast-iron parlour stove.
// All measurements here and in armourSmith are in centimetres.
import {finish,hide,welt,soot,ember,thread} from './armourSmith.js'
const {sin,cos,PI,abs,max}=Math,tau=PI*2
// Unplated edges take the polish first. Only badges, buckles, the crest
// and a few rolled lips get the more costly bright brass.
const scuff=finish(0x7b8586,.79,.38),iron=finish(0x453e39,.58,.62),oxide=finish(0x74432d,.34,.69)
const hot=finish(0xffdc5c,.01,.56,3.2),garnet=finish(0xbd2531,.37,.17),bone=finish(0xffe3af,.16,.47)
const sides=[-1,1]
const arc=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))

function compass(b,p,x,y,z,r){
 const {disc,wire,ball,line,far}=b,{edge,gleam,dark,g}=p
 disc(edge,x,y,z,r,.48)
 disc(dark,x,y,z-.45,r*.92,.25)
 if(!far){
  for(const f of [.79,.53])wire(edge,arc(40,u=>[x+sin(u*tau)*r*f,y+cos(u*tau)*r*f,z-.72]),.13)
  for(let j=0;j<32;j++){
   const a=j*PI/16,at=f=>[x+r*sin(a)*f,y+r*cos(a)*f,z-.75]
   line(edge,at(.82),at(j%2?.86:.9),.09,4)
  }
 }
 for(let i=0;i<8;i++){
  const a=i*PI/4,d=r*(i%2?.61:.96)
  const at=(t,h,w)=>[x+sin(t)*h,y+cos(t)*h,z-w]
  for(const s of sides)b.grid(s>0?edge:gleam,1,2,(u,j)=>j?at(a,d,1):u?at(a+s*.395,r*.24,.8):at(a,0,1.75),false,s<0)
 }
 ball(g===3?garnet:edge,x,y,z-1.72,.16*r,.16*r,.54)
}

// A high comb with a recurved point and a fall of dyed horsehair.
export function helmet(b,p){
 const {far,shell,wire,oval,band,studs,ball,line}=b,{steel,dark,edge,gleam,pot,cloth,g}=p
 if(pot){
  shell(steel,[[-2,11,13],[0,11,13],[1,16,17],[1.6,16,17],[2.1,11.2,13],[11,10,12],[13,7,7],[27,7,7],[27,6,6],[18,6,6]])
  band(hide,4,11.3,13.2,0,3)
  for(const [y,x,z] of [[1.25,16,17],[6,11,13],[12,9,10],[15,7.2,7.2],[26,7.4,7.4]])oval(y===1.25||y===26?edge:iron,y,x,z,0,.49)
  for(const s of sides)line(dark,[s*5,26,0],[s*5,32,0],.7)
  shell(edge,[[31,10],[32,10],[35,.1]])
  studs(edge,4,11.6,13.4,0,.52)
  if(!far){
   for(let i=0;i<12;i++){
    const a=i*tau/12
    line(dark,[sin(a)*7,17,-cos(a)*7],[sin(a)*7,24,-cos(a)*7],.22)
   }
   for(const s of sides){
    ball(dark,s*11,-1,0,1.5,5.5,5)
    ball(oxide,s*12.2,-1,0,.7,4.6,4.4)
    for(let i=-1;i<=1;i++)line(soot,[s*12.95,i*1.65-1,-2.7],[s*12.95,i*1.65-1,2.7],.42)
   }
  }
  b.hinge(0,33,0)
  dial(b,p,0,7,-13.2,3.55)
  return
 }
 const sweep=a=>1.55*cos(2*a)+1.4*cos(a)-2.55
 shell(steel,[[0,11,13],[2,11.3,13],[6,10,12],[9,8,10],[11,5,8],[12,.15,.3]],{warp:(a,y)=>[0,.28*sin(a*12)*Math.min(1,y/8)]})
 shell(dark,[[-10,10.4,13],[-7,11,14],[2,10.8,12.8]],{lo:1.09,hi:tau-1.09,warp:a=>[2*cos(a),0]})
 shell(steel,[[-.45,14.4,18],[0,14.6,18],[1,11.1,13]],{warp:(a,y)=>[y===1?0:sweep(a),0]})
 oval(edge,0,14.55,18,0,.49,-PI,PI,sweep)
 band(edge,2.2,11.36,13.22,0,1.15)
 studs(gleam,1.42,11.5,13.25,0,.35,20)
 const crest=u=>[0,3+sin(u*PI)*12,-13+u*26]
 for(const s of sides)b.grid(steel,far?8:24,2,(u,j)=>{
  const [,y,z]=crest(u)
  return [s*(j?1.05:2.25),j?y:1,z]
 },false,s<0)
 wire(edge,arc(24,u=>[...crest(u),.32+sin(u*PI)*1.67]))
 for(const s of sides){
  const a=s*1.27
  shell(steel,[[-13,10.8,12],[-9,11.6,13],[0,11.2,13.3]],{lo:a-.39,hi:a+.39,n:far?3:10,warp:t=>[2.3*cos(t)*s*s,0]})
  ball(edge,s*11.2,-1,-2.2,1.2,2.35,2.35)
  if(!far){
   ball(gleam,s*12.3,-1,-2.2,.52,1.1,1.1)
   wire(scuff,[[s*9,0,-8.5],[s*9.1,-8,-8],[s*10.1,-12,-5.2],[s*10.6,-13,1]],.4)
   for(let j=0;j<4;j++){
    const a=s*(.35+j*.7)
    wire(g===3&&j===0?edge:scuff,[[sin(a)*11.2,2.9,-cos(a)*13],[sin(a)*10.25,6,-cos(a)*12.3],[sin(a)*8.1,9,-cos(a)*10],[0,12.3,0]],.21)
   }
  }
 }
 for(let j=0;j<(far?3:17);j++){
  const f=j/(far?2:16),h=sin(j*8.3)
  wire(j%3?cloth:garnet,arc(far?7:16,u=>[(f-.5)*(3+u*5)+h*u,10+sin(PI*u)*(9+2*h)-u*u*(6+5*f),-8+u*(28+2*h),(.18+sin(u*PI)**.46)*(far?1.4:.85)]),1,far?4:6)
 }
 compass(b,p,0,3.8,-12.9,g===3?3.25:2.68)
}

function dial(b,p,x,y,z,r){
 const {disc,line,ball,far}=b
 disc(p.edge,x,y,z,r,.95);disc(soot,x,y,z-1,r*.86,.35);disc(bone,x,y,z-1.36,r*.79,.17)
 if(far)return
 for(let i=0;i<=14;i++){
  const a=(i/14-.5)*4.35,at=t=>[x+r*t*sin(a),y+r*t*cos(a),z-1.56]
  line(i>10?garnet:soot,at(.72),at(i%2?.59:.49),.085,4)
 }
 b.hinge(x,y,z-1.72,r)
 ball(soot,x,y,z-1.8,.4)
}

function furnace(b,p,fit){
 const {shell,band,oval,studs,wire,line,far,ball,disc}=b,{edge,steel,dark,gleam,g}=p
 shell(steel,[[107,19,17,-3],[110,20,18,-3],[114,19.6,17.5,-3],[137,20,18,-3],[140,21,18.5,-3],[142,20,17,-3],[150,10,10,-3]])
 for(const y of [110,140]){
  band(dark,y,21.4,19,-3,2.7)
  oval(scuff,y+.96,21.55,19.1,-3,.58)
  studs(iron,y-.65,21.55,19.25,-3,.48,24)
 }
 // The grate is recessed inside a beaded, arched cast door.
 const arch=(w,h,z)=>[[-w,115,z],...arc(far?6:22,u=>[-cos(u*PI)*w,128+h*sin(u*PI),z]),[w,115,z],[-w,115,z]]
 const corner=arch(11.4,8,-23)
 b.grid(dark,corner.length-1,3,(u,j,i)=>j===2?[0,125,-23]:[corner[i][0],corner[i][1],j?-23:-16],false)
 wire(iron,corner,.74);wire(steel,arch(10,6.8,-23.4),.55)
 // The soot works out from the hinge and up over the door.
 for(let i=-7;i<=7;i++){
  const x=i*1.15,y=134-3*(x/8)**2
  wire(soot,[[x,y,-23.16,.56],[x+.18,y+1.9,-23.25,.3],[x-.18,y+2.3+1.28*sin(i*3.5),-23.25,.02]])
 }
 disc(soot,0,125,-23.3,8.45,.46);disc(garnet,0,125,-23.8,7.43,.21)
 for(let i=-3;i<=3;i++){
  const y=124+sin(i*3.7)*1.4
  const h=7.5-abs(i)*1.38+1.9*sin(i*5)
  wire(ember,[[i*1.8,120+abs(i),-24.2,.77],[i*1.62,123,-24.3,1.38],[i*1.7+.56,y+.48*h,-24.3,.8],[i*1.7-.28,123+h,-24.3,.02]])
  if(!far)ball(hot,i*1.65,122+cos(i),-24.53,.72,1.46,.28)
  line(dark,[i*2.3,118+abs(i),-24.9],[i*2.3,132-abs(i),-24.9],.54)
 }
 wire(edge,arc(36,u=>[sin(tau*u)*8,125+cos(tau*u)*8,-24.9]),.56)
 if(!far){
  for(const y of [118,130]){
   line(edge,[-14,y,-21],[-8.5,y,-24.4],.83)
   line(steel,[-12.4,y-2,-23.6],[-12.4,y+2,-23.6],1.1)
   for(const t of sides)ball(gleam,-12.4,y+t*2,-23.6,1.05,.48,1.05)
  }
  wire(edge,[[9,124,-23.8],[11.8,124,-26.2],[16,124,-25]],.75)
  ball(hide,16,124,-25,1.4)
  disc(edge,0,114,-23.4,2.9,.5)
  for(let j=0;j<5;j++){const a=j*tau/5;ball(soot,1.68*sin(a),114+1.68*cos(a),-24,.63)}
 }
 for(const s of sides){
  wire(g===3?edge:oxide,[[s*16,135,9],[s*17,138,16],[s*15,141,19],[s*9,141,19],[s*7,137,18],[s*7,116,18],[s*11,113,14]],1.22)
  for(const y of [122,133])ball(dark,s*7,y,18,1.65,1.44,1.65)
 }
 b.bind('chest',0,0,0,-fit.wide,1,-fit.deep)
 dial(b,p,0,128,-15.6,6.25)
 if(g===3&&!far)for(let j=0;j<3;j++)line(edge,[-4,116+2*j,-16],[4,116+2*j,-16],.39)
}

function cuirass(b,p){
 const {shell,wire,oval,line,studs,ball,far}=b,{edge,steel,gleam,cloth,dark,g}=p
 const dent=(a,y)=>.15*sin(13*a+y)*sin(y*1.7+4*a)-.55*Math.exp(-((a-.52)**2*80+(y-129)**2*.22))
 const rows=[[112,18,16,-3],[118,19,17,-3],[125,21,19,-3],[133,22,19,-3],[139,21,17.5,-3],[144,19.5,15,-3],[149,14,12,-3],[151,9.8,10,-3]]
 const flutes=(a,y)=>[0,cos(a*16)*.29+dent(a,y),.91+cos(a*16)*.09]
 shell(steel,rows,{warp:flutes,n:far?12:80})
 // Overlapping faulds descending to the belt, each with its own returned lip.
 for(let i=0;i<3;i++){
  const y=106+i*4.8,x=19.9-i*.18,z=x-2.25,drop=a=>-1.86*cos(a*2)
  shell(i===2?dark:steel,[[y,x,z,-3],[y+1,x,z,-3],[y+7,x-1.4,z-.8,-3]],{warp:a=>[drop(a),0]})
  oval(i===0?scuff:dark,y+.48,x,z,-3,.37,-PI,PI,drop)
 }
 for(const s of sides){
  const harness=rows.slice(1,-1).map(([y,x,d,z],i)=>[s*(8+i*.75),y,z+d*Math.sqrt(1-((8+i*.75)/x)**2)+.78])
  harness.unshift([s*3,110,15]);harness.push([s*12,151,-2],[s*12,149,-9],[s*12,145,-15],[s*12,141,-18])
  wire(hide,harness,2.48)
  if(!far){
   for(const j of sides)wire(welt,harness.map(([x,y,z])=>[x+j*1.38,y,z+(z>0?2:-2)]),.21)
   for(const [x,y,z] of harness.slice(0,-3))ball(edge,x,y,z+2.4,.47)
   ball(edge,s*12,141,-20.4,2,2,.6)
   const flare=rows.slice(1,6)
   for(let j=0;j<(g===3?4:2);j++){
    const rib=flare.map(([y,x,d,z],i)=>{
     const a=.25+j*.172+.14*i
     return [s*sin(a)*(x+.47),y,z-cos(a)*(d+.47)]
    })
    wire(j%2?dark:scuff,rib,.23)
   }
   wire(scuff,[[s*3,139,-21],[s*8,142,-19.4],[s*13,143,-16.2],[s*16,142,-13.7]],.5)
  }
 }
 compass(b,p,0,131,-22.6,g===3?9.8:8.55)
}
// The waist is attached to the pelvis, so the bottom of the breastplate
// can slide behind it on a climb. The two ends of the sash hang on the thigh.
export function coat(b,p,fit){
 const {bind,band,oval,studs,shell,wire,ball,line,far}=b,{steel,dark,edge,cloth,pot,g}=p
 const {wide,deep,shoulder}=fit
 bind('chest',0,0,0,wide,1,deep)
 if(pot){furnace(b,p,fit);bind('chest',0,0,0,wide,1,deep)}else cuirass(b,p)
 // A rolled gorget closes the neckline above the stays.
 const dip=a=>-4.4*cos(a)**4
 shell(dark,[[146,21,18,-3],[149,19,16,-3],[153,16,14,-3],[157,11,11,-3]],{warp:(a,y)=>[dip(a)*(157-y)/11,0]})
 oval(edge,146,21,18,-3,.52,-PI,PI,dip)
 if(!far){
  oval(pot?iron:scuff,147.35,20.3,17.25,-3,.17,-PI,PI,a=>dip(a)*.88)
  for(let i=0;i<26;i++){
   const a=i*tau/26
   ball(edge,18.75*sin(a),150+dip(a)*.6,-3-15.64*cos(a),.38)
  }
 }
 shell(cloth,[[154,12.5,12,-3],[157,11,11,-3],[158,9,9,-3],[156,7.9,8,-3]],{warp:a=>[.68*sin(3*a),.21*cos(7*a)]})
 oval(pot?oxide:scuff,154,14.95,13.25,-3,.48,-PI,PI,a=>dip(a)*.32)
 bind('hips',0,0,0,wide,1,deep)
 shell(cloth,[[94,21,16,-2],[98,20,16,-2],[106,19.1,16,-3],[110,18,15,-3]],{warp:(a,y)=>[2*sin(a+.21*y),.54*cos(7*a+y)]})
 band(hide,101.5,21,17.9,-2,5)
 for(const y of [99.4,103.6])oval(welt,y,21.1,18,-2,.26)
 studs(edge,101.5,21.2,18.2,-2,.54,14)
 wire(edge,[[-4,99,-20.3],[-4,104,-20.3],[4,104,-20.3],[4,99,-20.3],[-4,99,-20.3]],.67)
 line(edge,[0,101.5,-20.3],[4.5,101.5,-20.3],.43)
 if(!far)for(let j=0;j<46;j++){
  const a=tau*j/46
  line(thread,[21.2*sin(a),103,-2-18.1*cos(a)],[21.2*sin(a+.07),103,-2-18.1*cos(a+.07)],.11,4)
 }
 for(const s of sides){
  bind('arm'+s,s*shoulder,0,0,fit.arm,1,fit.arm)
  if(pot){
   // Two upturned kettle lids with a bail for lifting them off the fire.
   shell(steel,[[131,9,10],[132,10,11],[140,10,11],[142,14,14],[143,14,14],[145,11,11],[148,10,10],[150,6],[150,.1]])
   band(hide,134,10.4,11.4,0,3.8)
   studs(edge,134,10.6,11.6,0,.5,12)
   for(const [y,x,z] of [[132,10,11],[142.6,14,14],[145,11,11],[149.5,7,7]])oval(y===142.6?edge:iron,y,x,z,0,.51)
   for(const a of sides)ball(edge,s*3,150,a*4,1.73,.7,1.72)
   wire(edge,arc(16,u=>[s*3,150+3.2*sin(PI*u),4*cos(PI*u)]),.69)
   for(let i=-2;i<=2;i++){
    const a=i*.35
    line(dark,[s*10.28*sin(a),136,-11.4*cos(a)],[s*10.28*sin(a),139,-11.4*cos(a)],.54)
   }
  }else for(let j=0;j<3;j++){
   const y=130+j*5,x=10+j*.99,fall=a=>s*sin(a)*-1.63
   shell(j%2?dark:steel,[[y,x,x+1],[y+1,x+.18,x+1.15],[y+7,x-.8,x],[y+11,x*.81,x*.89],[y+14,x*.47,x*.54],[y+15.5,.1,.1]],{warp:(a,h)=>[fall(a)*(1-(h-y)/15.5),.18*cos(8*a)]})
   oval(j===2?edge:scuff,y+.5,x+.18,x+1,0,.46,-PI,PI,fall)
   studs(edge,y+2,x+.08,x+1,0,.5,10)
   if(!far&&j===2){
    for(const a of [0,PI/2,PI,PI*1.5]){
     const around=(w,h)=>[sin(a)*w,y+h+fall(a)*(1-h/15.5),-cos(a)*(w+1)]
     wire(scuff,[around(x+.5,1),around(x-.5,7),around(x*.84,11),around(x*.48,14),[0,y+15.52,0]],.24)
    }
    ball(scuff,0,y+15.3,0,2.7,1,2.7)
   }
  }
  if(!pot){
   bind('thigh'+s,10*s,0,-3,fit.leg,1,fit.leg)
   for(let j=0;j<2;j++){
    const tail=(u,i)=>[s*(1+u*6+j*2-2*cos(i*.47)),98-i*(j?2.7:4.6)+2*u,-14.7-.64*cos(u*4+i*.4)-j+2.7*u]
    b.grid(cloth,far?3:10,8,tail,false,s<0)
    if(!far)wire(thread,arc(10,t=>tail(t,6.6)),.24)
   }
  }
 }
}

export function gauntlet(b,p){
 const {far,band,oval,shell,studs,line,ball}=b,{pot,g,steel,dark,edge,gleam}=p
 const r=y=>5.05+.145*y
 shell(hide,[[0,4.6],[1,5.1],[7,5.9],[16,7.2],[18,7.4]])
 for(let j=0;j<(pot?3:4);j++){
  const y=j*(pot?5.3:4.1)+1,h=pot?4.85:3.95
  shell(pot?steel:j%2?dark:steel,[[y,r(y)],[y+h*.8,r(y+h)+.56],[y+h,r(y+h)+.58]])
  oval(j===0?edge:pot?iron:scuff,y+h,r(y+h)+.58,r(y+h)+.58,0,pot?.41:.25)
  if(g===3&&!far)oval(dark,y+h-.73,r(y+h)+.55,r(y+h)+.55,0,.105)
 }
 band(hide,3,6.1,6.1,0,2)
 studs(edge,3,6.2,6.2,0,.39,11)
 if(far)return
 for(let i=0;i<8;i++){
  const a=i*tau/8,pt=(y,x)=>[x*sin(a),y,-x*cos(a)]
  if(pot){
   line(oxide,pt(5,6.7),pt(16.9,8.25),.32)
   ball(gleam,...pt(15,8.15),.48)
  }else{
   for(let j=0;j<3;j++){
    const y=6+j*4
    ball(edge,...pt(y,r(y)+.34),.34)
    if(g>1)for(const s of sides)line(s===1?scuff:dark,pt(y+.4,r(y)+.43),pt(y+1.4,r(y)+.49).map((x,k)=>x+s*[cos(a)*.85,0,sin(a)*.85][k]),.12,4)
   }
  }
 }
}
export function gloves(b,p,fit){
 for(const s of sides){
  b.bind('elbow'+s,s*fit.wrist,88,0,fit.arm,1,fit.arm)
  gauntlet(b,p)
  if(b.far)continue
  b.bind('hand'+s,s*fit.wrist,88)
  for(let i=0;i<3;i++){
   b.ball(p.steel,s*.5,-2.2-i*2.5,-.6,2.1,2,4.5)
   b.line(scuff,[s*2.46,-2.6-i*2.5,-3.7],[s*2.46,-2.6-i*2.5,2.6],.19)
  }
 }
}

export function trousers(b,p,fit){
 const {bind,oval,shell,band,studs,wire,far}=b,{steel,dark,edge,pot,cloth,g}=p
 for(const s of sides){
  bind('thigh'+s,s*10.5,0,-1,fit.leg,1,fit.leg)
  const lo=-1.66+s*.53,hi=1.66+s*.53
  // Reverse side of the loose tassets. A padded seat with a centre
  // seam, turned facings and a row of lacing under the two leather stays.
  const seam=PI+s*.24
  const seat=pot?hide:dark
  shell(seat,[[60,9.9,11.65,-1],[67,10.2,12.44,-1],[78,10.35,12.57,-1],[87,10.1,12.5,-1]],{lo:hi-.21,hi:tau+lo+.21,n:21,warp:(a,y)=>[.68*cos(5*a+y*.2),.2*sin(6*a+y*.41)]})
  for(const sign of sides){
   const a=seam+.11*sign
   wire(welt,[[9.9*sin(a),60,-1-11.72*cos(a)],[10.4*sin(a),67,-1-12.75*cos(a)],[10.4*sin(a),87,-1-12.77*cos(a)]],.28)
  }
  for(let j=0;j<6;j++){
   const y=67.6+j*1.77,sign=j%2?1:-1
   const stitch=(s,h)=>[10.52*sin(seam+s*.1),h,-1-12.94*cos(seam+s*.1)]
   b.line(pot?welt:thread,stitch(sign,y),stitch(-sign,y+1.55),.17,5)
  }
  for(const y of [65,81]){
   band(hide,y,10.38,12.75,-1,3.7,{lo:hi-.13,hi:tau+lo+.13})
   studs(edge,y,10.43,12.85,-1,.41,6,hi,tau+lo)
  }
  // Turn each strap under the cuisse so there is no exposed end.
  for(const a of [lo,hi])for(const y of [65,81]){
   b.ball(edge,10.8*sin(a),y,-1-14.1*cos(a),.69)
  }
  for(let j=0;j<(pot?4:3);j++){
   const y=61+j*(pot?5.5:8.6),x=10+j*.26,h=pot?5.8:9
   const drop=a=>(pot?1.35:-2.15)*cos(a*2)
   shell(pot?j%2?hide:welt:steel,[[y,x+1,14.4,-1],[y+1,x+1,14.4,-1],[y+h,x,13.4,-1]],{lo,hi,n:far?6:22,warp:a=>[drop(a),0]})
   oval(pot?oxide:scuff,y+.5,x+1.1,14.48,-1,.38,lo,hi,drop)
   if(!far)studs(edge,y+2.5,x+.88,14.2,-1,.49,5,lo,hi)
  }
  bind('calf'+s,s*10,0,0,fit.leg,1,fit.leg)
  band(hide,51,9.25,10.7,0,4.6)
  b.ball(dark,0,52,-8,8.2,8.9,4.3)
  b.ball(steel,0,52,-9.5,7.6,8,4.1)
  if(pot){
   b.disc(oxide,0,52,-13,5.8,.87)
   if(!far)for(let j=0;j<5;j++)b.ball(soot,3.52*sin(j*tau/5),52+3.52*cos(j*tau/5),-14,.98,.98,.35)
  }else if(!far){
   wire(scuff,[[0,45,-11],[0,52,-13.9],[0,59,-11]],.51)
   for(const a of sides)b.ball(edge,a*6.2,52,-12,.65)
  }
 }
}
export function boots(b,p,fit){
 const {shell,oval,band,studs,ball,far,wire}=b,{steel,dark,edge,pot,g}=p
 for(const s of sides){
  b.bind('calf'+s,s*10,0,1.7,1,1,1)
  const lo=-1.98+s*.18,hi=1.98+s*.18
  shell(steel,[[11,6.2,8],[16,6.7,8],[30,8.5,9.5],[41,9.8,10.6],[44,10,11]],{lo,hi,n:far?6:30,warp:a=>[0,pot?.24*sin(a*14):1.1*max(0,1-abs(a)*4)]})
  shell(hide,[[12,5.8,7],[23,7.2,8],[42,9.3,10.6]],{lo:1.52,hi:tau-1.52,n:far?5:14})
  for(const s of sides){
   const at=PI+s*.41
   wire(welt,[[5.8*sin(at),12,-7*cos(at)],[7.32*sin(at),23,-8.22*cos(at)],[9.5*sin(at),42,-10.76*cos(at)]],.32)
   for(let j=0;j<9;j++){
    const y=18+j*1.9,z=7.56+j*.239
    b.line(thread,[(5.91+j*.25)*sin(at),y,-z*cos(at)],[(6.03+j*.25)*sin(at),y+1.05,-(z+.15)*cos(at)],.12,4)
   }
  }
  for(const y of [16,36,43]){
   const x=5+y*.126
   band(y===43?pot?iron:scuff:hide,y,x,x+1.5,0,y===43?1.4:3)
   studs(edge,y,x+.1,x+1.6,0,.48,9)
  }
  if(pot){
   // Draught shutters with a bowed, folded lip.
   for(let j=0;j<5;j++){
    const y=20+3*j,x=7.4+.25*j
    shell(dark,[[y,x+1,10.6],[y+1,x+1,10.6],[y+3,x,9.5]],{lo:-.73,hi:.73,n:12})
    oval(iron,y,x+1,10.6,0,.34,-.73,.73)
   }
  }else if(!far)for(const side of sides)b.line(scuff,[side*4,18,-6.3],[side*6,42,-8.8],.31)
  b.bind('foot'+s,s*11,0,0)
  for(let j=0;j<3;j++){
   const z=-16+j*4.3
   ball(j===0&&pot?edge:steel,0,3.7+j*1.5,z,6.65,3.25+j*.53,6.9,far?6:16)
  }
  oval(dark,2,6.84,11,-11,.76)
  if(!far)for(let j=0;j<3;j++)wire(pot?iron:scuff,arc(14,u=>[-cos(u*PI)*6.65,3.65+j*1.55+sin(u*PI)*(3.28+j*.52),-16+j*4.32]),.24)
 }
}

// A few solid steps in place of the chased mouldings. Keep the outline,
// including the trailing comb and cowl, even after the face has simplified.
export function distant(b,p,fit,at){
 const {steel,dark,edge,cloth,pot}=p,{shell,band,wire,bind,disc}=b
 if(at==='head'){
  if(pot){
   shell(steel,[[0,16,17],[2,11,13],[12,10,12],[14,7],[31,7]])
   shell(edge,[[31,10],[35,.1]])
   band(edge,5,11.4,13.3,0,2)
  }else{
   shell(steel,[[-3,14.5,18],[0,11,13],[8,9,11],[12,.1,.1]])
   band(edge,-2.8,14.65,18.15,0,1.45)
   wire(cloth,[[0,9,-9,1.8],[0,17,-1,3.8],[0,19,8,3.8],[0,15,15,3.6],[0,6,20,.3]])
   shell(dark,[[-11,10,12],[1,11,13]],{lo:1,hi:tau-1,n:7})
  }
  return
 }
 if(at==='body'){
  bind('chest',0,0,0,fit.wide,1,fit.deep)
  shell(steel,[[104,20,18,-3],[116,19,18,-3],[137,22,19,-3],[143,21,17,-3],[155,11,11,-3]])
  band(edge,110,20.6,18.7,-3,2)
  disc(edge,0,129,-22,9,.65)
  disc(pot?ember:dark,0,129,-22.8,7.2,.5)
  if(!pot)for(let j=0;j<4;j++)b.line(edge,[-sin(j*PI/4)*8,129-cos(j*PI/4)*8,-23.6],[sin(j*PI/4)*8,129+cos(j*PI/4)*8,-23.6],.86)
  else for(let i=-1;i<2;i++)b.line(dark,[i*3.2,123,-23.8],[i*3.2,135,-23.8],.83)
  bind('hips',0,0,0,fit.wide,1,fit.deep)
  band(cloth,101,21,18,-2,13);band(hide,101,21.6,18.6,-2,5)
 }
 for(const s of sides){
  if(at==='body'){
   bind('arm'+s,s*fit.shoulder,0,0,fit.arm,1,fit.arm)
   shell(steel,pot?[[131,10],[142,14],[145,12],[151,.15]]:[[129,10],[140,12,13],[150,10],[155,.15]])
   band(edge,pot?142:140,pot?14.1:12.4,pot?14.1:13.4,0,1.5)
  }else if(at==='hands'){
   bind('elbow'+s,s*fit.wrist,88,0,fit.arm,1,fit.arm)
   shell(dark,[[0,5],[17,8]]);band(edge,16,8.2,8.2,0,1.55)
  }else if(at==='legs'){
   bind('thigh'+s,s*10,0,-1,fit.leg,1,fit.leg)
   shell(pot?welt:steel,[[60,11,15,-1],[87,11.5,14,-1]],{lo:-1.8,hi:1.8,n:6})
   band(edge,61,11.1,15.2,-1,1.25,{lo:-1.8,hi:1.8,n:6})
   bind('calf'+s,s*10,52,-8)
   b.ball(steel,0,0,0,8,8,5)
  }else{
   bind('calf'+s,s*10,0,1.7)
   shell(steel,[[11,6,8],[44,10,11]]);band(edge,43,10.4,11.2,0,1.7)
   bind('foot'+s,s*11,0,0)
   b.ball(pot?edge:steel,0,5,-13,7,5,10)
  }
 }
}
