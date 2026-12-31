// Sets 7–12 on the shared armour base: Copper Bell (diver), Lighthouse Keeper
// (beacon), Crown Parade (parade), Antlered Guard (moose), Pond Keeper
// (crease) and Milk-Can Knight (dairy). Each inherits armourBase and supplies
// only its own silhouette and craft overrides.
import {finish,hide,welt,soot} from './armourSmith.js'
import {armourSet,arc,tau,sides,leather,black,bone,bronze,silver,iron,metal,trunk,strap,cape,crosslace,sleeve,toe} from './armourCuts.js'
const {sin,cos,PI}=Math
// Front-facing vertical ring in the XY plane (for lamp bezels, cages and knee rims).
const ring=(b,m,x,y,z,rx,ry=rx,r=.42,n=b.far?8:20)=>b.wire(m,arc(n,u=>[x+rx*sin(u*tau),y+ry*cos(u*tau),z]),r)

// --- Copper Bell (diver) -----------------------------------------------------
const copper=g=>metal(g,[0x874c31,0xb6693d,0xde874e])
const brass=g=>metal(g,[0x997942,0xc89e4e,0xf2c868])
const canvas=finish(0x41463b,.03,.86),lead=finish(0x3a4047,.62,.54),glass=finish(0x1a363c,.28,.16)
const diver=armourSet({
 room:.04,
 palette:g=>({g,steel:copper(g),trim:brass(g)}),
 palm:()=>canvas,
 knuckle:p=>p.trim,
 head(b,p){
  const {steel:cu,trim:br}=p
  // Bolted spun-copper diving globe over a flared corselet neck ring.
  b.shell(cu,[[-14,17.5,16.5,-1],[-10,13.5,14,-1],[-4,15.5,15.5,-1],[4,16.2,16.2,-1],[12,14.5,14.5,-1],[18,9.5,9.5,-1],[21,.2,.2,-1]])
  b.oval(br,-12.5,17.2,16.2,-1,.85)
  b.studs(br,-12.5,17.6,16.6,-1,.72,12)
  // Front barred porthole visor.
  b.disc(br,0,2.5,-15.8,7.3,1.5)
  b.disc(glass,0,2.5,-16.8,5.8,.6)
  if(!b.far){
   for(const a of [0,PI/2,PI/4,-PI/4]){
    const c=cos(a)*6.1,s=sin(a)*6.1
    b.line(br,[-c,2.5-s,-17.5],[c,2.5+s,-17.5],.46,5)
   }
   // Side viewports + rear air-hose coupling + crown vent knob.
   for(const s of sides){
    b.ball(br,s*15.3,3,-1,2.2,4.4,4.4,8)
    b.ball(glass,s*16.2,3,-1,1.3,3.2,3.2,8)
    b.line(br,[s*16.7,3,-4.2],[s*16.7,3,2.2],.42,5)
    b.line(br,[s*16.7,-.2,-1],[s*16.7,6.2,-1],.42,5)
   }
   b.ball(br,0,21.8,-1,2.4,1.3,2.4,8)
   b.wire(br,[[0,5,14.5,1.6],[0,2,18,1.5],[4,-5,17.5,1.3],[7,-12,15,1.2]])
  }
 },
 chest(b,p){
  const {steel:cu,trim:br}=p
  b.shell(canvas,[[108,19.4,16.5,-3],[124,20.8,17.6,-3],[138,22.2,18.8,-3],[151,15.5,13.5,-2]])
  // Flared copper breast-corselet studded with wing-bolts.
  b.shell(cu,[[134,23.2,20.2,-3],[144,23,19.6,-3],[152,16.5,14.8,-2],[155,14.2,13.2,-2]],{warp:a=>[-4.5*cos(a)**4,0]})
  b.oval(br,134.5,23.4,20.4,-3,.55,-PI,PI,a=>-4.5*cos(a)**4)
  b.studs(br,136,23.6,20.6,-3,.65,12)
  // Front & back lead ballast slabs hung on harness straps.
  for(const z of [-21.5,16.2])b.ball(lead,0,122,z,7.2,6.4,2.4,8)
  if(!b.far){
   for(const s of sides){
    b.wire(leather,[[s*6.5,148,-15],[s*5.5,128,-22.2],[s*5.5,112,-19.8]],1.1)
    b.wire(leather,[[s*6.5,148,11],[s*5.5,128,17],[s*5.5,112,15]],1.1)
    b.disc(br,s*5.5,122,-23.4,1.2,.4)
   }
   b.wire(black,[[7,151,13,1.2],[12,136,18,1.1],[9,120,19.5,1.1],[-4,116,18.5,1.1]])
  }
 },
 hips(b,p){
  b.band(canvas,100.5,20.8,17.4,-2,10.5)
  strap(b,101,22,18.8,-2,6,p.trim)
  if(!b.far)for(let i=-2;i<=2;i++)if(i)b.ball(lead,sin(i*.58)*22.6,101,-2-cos(i*.58)*19.4,2.4,3.1,1.6,6)
 },
 arm(b,p){
  if(!b.far)sleeve(b,canvas,p.trim)
  b.shell(p.steel,[[130,10.6,11.6],[142,13.4,13.4],[150,9.2],[153,.15]])
  b.oval(p.trim,131,11,12,0,.55)
  if(!b.far)b.studs(p.trim,133,11.4,12.3,0,.48,10)
 },
 cuff(b,p){
  b.shell(p.steel,[[0,5.2],[8,6.6],[16.5,8.5]])
  b.oval(p.trim,1.2,5.6,5.6,0,.62)
  b.oval(p.trim,16,8.8,8.8,0,.52)
  if(!b.far)b.studs(p.trim,9,7.1,7.1,0,.42,8)
 },
 thigh(b,p,s){
  b.shell(canvas,[[60,9.6,13.1],[80,10.1,13.6],[93,10.2,13.2]])
  b.shell(p.steel,[[66,10.3,13.8],[84,10.6,14.1]],{lo:s*1.57-1.9,hi:s*1.57+1.9})
  if(!b.far)strap(b,76,10.6,14.1,0,3.4,p.trim)
 },
 knee(b,p){
  b.ball(p.steel,0,52,-7.9,7.4,8,4.1)
  if(!b.far)b.disc(p.trim,0,52,-11.7,3.1,.7)
 },
 greave(b,p){
  b.shell(canvas,[[10,6.6,7.8],[26,8.4,9.4],[44,9.3,10.3]])
  b.shell(p.steel,[[12,7.1,8.3],[38,9.1,10.2]],{lo:-1.5,hi:1.5})
  if(!b.far)for(const y of [16,32])b.band(p.trim,y,7.5+(y-16)*.12,8.9+(y-16)*.09,0,2.1)
 },
 shoe(b,p,s){
  toe(b,s,p.steel,p.trim,11)
  if(!b.far){
   b.band(lead,1.8,7.3,16.4,-7.5,3.2)
   b.studs(p.trim,5.2,7.1,16.2,-7.5,.48,8,-1.8,1.8)
  }
 }
})

// --- Lighthouse Keeper (beacon) ----------------------------------------------
const ochre=g=>finish([0x7c5c22,0x9e7527,0xbd8d2e][g-1],.05,.6-.04*g)
const navy=g=>metal(g,[0x2e3b46,0x274257,0x1d4b68])
const lamp=finish(0xffd77a,.1,.2,.95)
const beacon=armourSet({
 drape:true,
 palette:g=>({g,oil:ochre(g),steel:navy(g),trim:brass(g)}),
 palm:()=>leather,
 knuckle:p=>p.trim,
 boot:()=>black,
 bootTrim:p=>p.trim,
 head(b,p){
  const {oil,trim:br}=p
  // Wide ribbed sou'wester hat with a long storm-fan tail down the neck.
  b.shell(oil,[[0,11.4,14.2],[8,11.2,13.6],[13.5,8.2,10.2],[15,.15]])
  const brim=(a,t)=>{
   const back=Math.max(0,cos(a-PI))
   const w=11.4+(11+11*back)*t,d=14.2+(11+14*back)*t
   const y=1.5-t*(4.2+7.5*back*back)+t*2.4*Math.max(0,cos(a))
   return [w*sin(a),y,-d*cos(a)]
  }
  b.grid(oil,b.far?14:48,4,(u,i)=>brim(tau*u,i/3))
  b.wire(black,arc(b.far?14:48,u=>brim(tau*u,1)),.55)
  // Riveted brass Fresnel brow headlamp with glowing warm lens & vertical brass bezel.
  b.ball(br,0,6.8,-14.6,4.2,4.4,3.4,10)
  b.disc(lamp,0,6.8,-17.8,3.2,.5)
  if(!b.far){
   ring(b,br,0,6.8,-18,3.5,3.5,.52)
   b.ball(br,0,12,-14.5,1.8,1.4,1.8,8)
   b.band(black,3.2,11.7,14.5,0,2.6)
   for(const s of sides)b.wire(leather,[[s*10.5,-1,-3],[s*10.5,-9,-5],[s*4.5,-13,-10],[0,-13.8,-11]],.45)
  }
 },
 chest(b,p,f){
  const {oil,steel,trim:br}=p
  b.shell(oil,[[108,19.6,16.8,-3],[124,20.8,17.8,-3],[139,22.4,19,-3],[151,14.8,13.4,-2]])
  // Storm-steel bib plates + tall ochre collar + flowing rain cape.
  b.shell(steel,[[124,21.4,18.6,-3],[144,22.8,19.6,-3],[152,15.4,14,-2]],{lo:-1.35,hi:1.35})
  b.oval(br,124.5,21.6,18.8,-3,.48,-1.35,1.35)
  b.shell(oil,[[148,14.2,13.4,-2],[156,15.6,14.8,-2]],{lo:.6,hi:tau-.6})
  cape(b,f,oil,br,76,30)
  trunk(b,f)
  if(!b.far){
   for(let j=0;j<4;j++)for(const s of sides){
    b.line(br,[s*2.2,116+j*7.5,-19.8],[s*6.8,116+j*7.5,-19.4],.55,5)
    b.ball(br,s*6.8,116+j*7.5,-19.8,.85,.85,.85,6)
   }
   // Slung brass foghorn at the back.
   b.wire(br,[[-8,143,16,1.1],[0,132,19.5,1.9],[9,120,20,3.8]])
  }
 },
 hips(b,p){
  b.band(p.oil,100.5,21,17.6,-2,10.5)
  strap(b,101,22.2,19,-2,6,p.trim)
  if(!b.far)b.ball(p.trim,17.5,98,-12,2.8,4.2,2.8,8)
 },
 arm(b,p){
  if(!b.far)sleeve(b,p.oil,black)
  b.shell(p.oil,[[131,10.8,11.8],[143,13.2,13.4],[150,9.2],[153,.15]])
  b.oval(p.trim,131.5,11,12,0,.52)
 },
 cuff(b,p){
  b.shell(p.oil,[[0,5.2],[9,6.9],[17,8.8]])
  b.shell(p.steel,[[3,5.8],[13,7.9]],{lo:-1.4,hi:1.4})
  if(!b.far){
   b.oval(p.trim,1.5,5.7,5.7,0,.48)
   b.oval(p.trim,16.5,9,9,0,.5)
  }
 },
 thigh(b,p){
  b.shell(p.steel,[[60,9.6,13],[80,10.1,13.6],[93,10.2,13.2]])
  if(!b.far)strap(b,79,10.5,14,0,3.4,p.trim)
 },
 knee(b,p){
  b.ball(p.oil,0,52,-7.8,7.4,8,4.1)
  if(!b.far)b.disc(p.trim,0,52,-11.7,3.1,.65)
 },
 greave(b,p){
  b.shell(black,[[10,6.6,7.8],[28,8.5,9.5],[44,9.5,10.4]])
  b.band(p.oil,41,9.8,10.8,0,6.5)
  if(!b.far)for(const y of [17,31])strap(b,y,7.8+(y-17)*.11,9.1+(y-17)*.09,0,2.5,p.trim)
 }
})

// --- Crown Parade (parade) ---------------------------------------------------
const mirror=g=>metal(g,[0x767f8c,0x9ca8b8,0xcbd6e4],.08)
const gilt=g=>metal(g,[0xb08b40,0xdcae4e,0xffd76e],.04)
const crimson=finish(0x871b2b,.02,.84),plume=finish(0xf2eee2,0,.92)
const parade=armourSet({
 drape:true,
 room:.045,
 palette:g=>({g,steel:mirror(g),trim:gilt(g)}),
 palm:()=>crimson,
 knuckle:p=>p.trim,
 boot:p=>p.steel,
 bootTrim:p=>p.trim,
 head(b,p){
  const {steel:m,trim:au}=p
  // Sleek closed tournament armet with deep chin-bevor, pointed fluted visor & royal crest plume.
  b.shell(m,[[-14,11.6,13.6,-1],[-4,11.8,14.2,-1],[5,11.8,14.4,-1],[13,9.5,11.6,-1],[17.5,3.5,5,-1],[18.5,.15,.15,-1]],{warp:a=>[0,.4*cos(14*a)]})
  // Pointed bellows visor projecting forward.
  b.shell(m,[[-10.5,11.2,15.6,-1.5],[-2,11.6,17.4,-2],[3.5,11.2,16.6,-1.5]],{lo:-1.45,hi:1.45,warp:(a,y)=>[0,1.2*cos(a)**3]})
  b.band(black,1.8,11.4,16.8,-1.8,1.8,{lo:-1.1,hi:1.1})
  b.oval(au,5.2,12,14.8,-1,.52)
  // Tall arched royal white-and-crimson crest plume.
  b.wire(au,[[0,15,-4,1.2],[0,21,-1,1.6],[0,23,6,1.1]])
  b.wire(plume,[[0,19,-3,2.5],[0,28,2,4.4],[0,31,11,4.8],[0,24,19,3.8],[0,13,22,2.1],[0,4,22,.4]])
  b.wire(crimson,[[0,21,0,1.8],[0,29,7,3.2],[0,21,17,2.4],[0,11,20,.6]])
  if(!b.far){
   for(const y of [-6,-3.2,-.4])b.oval(au,y,11.5,17.2,-1.9,.22,-1.25,1.25)
   b.oval(au,-13.5,11.8,13.8,-1,.48)
   b.studs(au,5.2,12.4,15.2,-1,.48,14)
  }
 },
 chest(b,p,f){
  const {steel:m,trim:au}=p
  // Fluted Maximilian breastplate with gilded ribs and royal sunburst.
  b.shell(m,[[108,19.4,16.6,-3],[119,20.2,17.6,-3],[133,22.4,19.6,-3],[144,21.8,18.2,-3],[152,14,13,-2]],{warp:a=>[0,.55*cos(18*a)]})
  b.shell(au,[[149,14.4,13.6,-2],[155,12.2,11.8,-2]])
  cape(b,f,crimson,au,80,32)
  trunk(b,f)
  b.disc(au,0,136,-22.8,4.6,.9)
  if(!b.far){
   b.oval(au,110,19.8,17,-3,.48)
   for(const s of sides){
    b.wire(au,[[0,114,-20.5],[s*9,128,-22.4],[s*16,144,-18.5]],.55)
    b.wire(au,[[0,122,-21.6],[s*11,136,-21.4],[s*17,147,-16]],.45)
   }
   for(let i=0;i<8;i++){
    const a=i*PI/4
    b.line(au,[sin(a)*2.2,136+cos(a)*2.2,-23.8],[sin(a)*7.2,136+cos(a)*7.2,-23.1],.32,5)
   }
  }
 },
 hips(b,p){
  const {steel:m,trim:au}=p
  for(let i=0;i<3;i++){
   b.band(m,96+i*4.2,21.6-i*.5,18.4-i*.4,-2,4.4)
   if(!b.far)b.oval(au,94.2+i*4.2,21.8-i*.5,18.6-i*.4,-2,.32)
  }
  strap(b,101.5,22.4,19.2,-2,5.6,au,crimson)
 },
 arm(b,p,s){
  const {steel:m,trim:au}=p
  if(!b.far)sleeve(b,crimson,au)
  // Oversized gilded fluted tournament pauldrons.
  b.shell(m,[[126,11.6,12.8],[139,14.8,14.8],[149,10.5,11],[153,.2]],{warp:a=>[0,.5*cos(12*a)]})
  b.oval(au,127,12,13.2,0,.58)
  if(!b.far){
   for(let i=-2;i<=2;i++)b.wire(au,[[s*4,150,i*2.6],[s*13.8,140,i*4.2],[s*11.8,127,i*4]],.42)
   b.oval(au,140,15.1,15.1,0,.44)
  }
 },
 cuff(b,p){
  const {steel:m,trim:au}=p
  b.shell(m,[[0,5.2],[8,6.8],[18,9.2]],{warp:a=>[0,.32*cos(10*a)]})
  b.oval(au,1,5.6,5.6,0,.52)
  b.oval(au,17.5,9.5,9.5,0,.55)
  if(!b.far)b.line(au,[0,2,-5.8],[0,17,-9.4],.48,5)
 },
 thigh(b,p,s){
  const {steel:m,trim:au}=p
  b.shell(crimson,[[60,9.5,12.8],[92,10.2,13.2]])
  b.shell(m,[[62,10.2,13.6],[86,10.7,14.1]],{lo:s*1.57-2.2,hi:s*1.57+2.2,warp:a=>[0,.4*cos(12*a)]})
  if(!b.far)b.oval(au,62.5,10.4,13.8,0,.44,s*1.57-2.2,s*1.57+2.2)
 },
 knee(b,p,s){
  b.ball(p.steel,0,52,-8,7.6,8.2,4.3)
  b.ball(p.trim,s*7.4,52,-5,2.4,5.4,4.2,8)
  if(!b.far)b.disc(p.trim,0,52,-12.2,2.8,.6)
 },
 greave(b,p){
  const {steel:m,trim:au}=p
  b.shell(m,[[10,7,8.2],[28,8.8,9.8],[45,9.4,10.4]],{warp:a=>[2.2*cos(2*a),.45*cos(14*a)]})
  if(!b.far){
   b.wire(au,[[0,12,-8.6],[0,29,-10.4],[0,45,-10.9]],.52)
   b.oval(au,45,9.6,10.6,0,.48,-PI,PI,a=>2.2*cos(2*a))
  }
 }
})

// --- Antlered Guard (moose) --------------------------------------------------
const bog=g=>metal(g,[0x484540,0x5a5853,0x70706c])
const antler=finish(0xe2d4b7,.06,.56),shag=finish(0x4a3322,0,.94),spruce=finish(0x263f2c,.02,.86)
const moose=armourSet({
 room:.03,
 palette:g=>({g,steel:bog(g),trim:brass(g)}),
 palm:()=>shag,
 knuckle:()=>antler,
 boot:()=>shag,
 bootTrim:p=>p.trim,
 head(b,p){
  const {steel:m,trim:br}=p
  // Riveted iron-and-hide northern helm topped with wide palmate bull-moose antlers.
  b.shell(m,[[-2,11.6,14.2],[6,11.6,13.6],[12.5,8.4,10.2],[14.8,.15]])
  b.band(shag,-5,11.4,13.8,1,8,{lo:1.05,hi:tau-1.05})
  b.oval(br,-1.5,12,14.6,0,.6)
  b.line(m,[0,3,-14.6],[0,-4.5,-15.4],.95,6)
  for(const s of sides){
   // Heavy brow beam curving out into a broad sculpted palm with five curved tines.
   b.wire(antler,[[s*6.5,9.5,-2,2.1],[s*13,13.5,-1,2.4],[s*20.5,17.5,1,2.9],[s*25.5,21,3,2.2]])
   b.ball(antler,s*21.5,19.5,1.5,7.2,3.4,5.4,8)
   if(!b.far){
    b.ball(br,s*7.2,9.8,-2,2.5,2.5,2.5,8)
    const tines=[[14.5,14,-5,15.5,22,-9],[19,17,-3.5,21.5,28,-6.5],[23.5,19.5,0,28,31,-1.5],[26.5,20.5,4,32.5,29.5,5.5],[23,19,6.5,27,26,11]]
    for(const [x0,y0,z0,x1,y1,z1] of tines)b.wire(antler,[[s*x0,y0,z0,1.25],[s*(x0+x1)*.52,(y0+y1)*.52+1.2,(z0+z1)*.52,.78],[s*x1,y1,z1,.18]],1,5)
   }
  }
  if(!b.far)b.studs(br,-.5,12.2,14.8,0,.46,12)
 },
 chest(b,p){
  const {steel:m,trim:br}=p
  b.shell(shag,[[108,19.6,16.8,-3],[124,21.2,18,-3],[140,22.8,19.4,-3],[151,15.2,13.6,-2]])
  // Riveted bog-iron chest plates over shaggy moose hide.
  b.shell(m,[[114,20.4,17.6,-3],[138,22.6,19.4,-3]],{lo:-1.45,hi:1.45})
  // Thick shaggy moose-fur mantle around the shoulders.
  b.shell(shag,[[140,22.6,20,-2],[147,21.4,18.8,-2],[153,16,14.5,-2]],{warp:a=>[-3*cos(a)**2,.85*sin(16*a)]})
  // Brass moose-bell clasp at the throat.
  b.ball(br,0,141,-22.2,2.7,3.4,2.4,8)
  if(!b.far){
   for(const s of sides)b.wire(hide,[[s*14,148,-15],[s*4,132,-22.2],[-s*9,112,-19.8]],1.25)
   b.studs(br,137,23,19.8,-3,.5,10,-1.4,1.4)
  }
 },
 hips(b,p){
  b.band(shag,100.5,21.2,17.8,-2,10.5)
  strap(b,101,22.4,19.2,-2,6.2,p.trim,hide)
 },
 arm(b,p){
  if(!b.far)sleeve(b,spruce,shag)
  b.shell(p.steel,[[130,10.8,11.8],[142,13.4,13.6],[150,9.4],[153,.15]])
  b.band(shag,144,13.6,14,0,7,{warp:a=>[0,.65*sin(12*a)]})
 },
 cuff(b,p){
  b.shell(hide,[[0,5.2],[9,6.9],[17,8.7]])
  if(!b.far){
   for(let j=0;j<6;j++){
    const a=j*tau/6
    b.line(p.steel,[sin(a)*5.5,2,-cos(a)*5.5],[sin(a)*8.7,16,-cos(a)*8.7],.52,5)
   }
   b.studs(p.trim,4,6.4,6.4,0,.42,10)
  }
 },
 thigh(b,p,s){
  b.shell(spruce,[[60,9.6,13.1],[80,10.1,13.6],[93,10.2,13.2]])
  b.shell(hide,[[66,10.3,13.8],[86,10.6,14]],{lo:s*1.57-1.9,hi:s*1.57+1.9})
  if(!b.far)strap(b,78,10.7,14.2,0,3.4,p.trim)
 },
 knee(b,p){
  b.ball(p.steel,0,52,-7.9,7.4,8,4.1)
  if(!b.far)b.studs(p.trim,52,5.6,5.6,-10.2,.44,6)
 },
 greave(b,p){
  b.shell(shag,[[10,6.6,7.8],[26,8.5,9.4],[43,9.5,10.5]])
  if(!b.far)crosslace(b,16,-9.6,6,2.5,2.7,antler)
 },
 shoe(b,p,s){
  toe(b,s,shag,p.trim,10)
  if(!b.far)for(const k of sides)b.ball(black,k*2.6,3.2,-15.5,2.5,3.1,2.6,6)
 }
})

// --- Pond Keeper (crease) ----------------------------------------------------
const padLeather=g=>finish([0x8f5b2d,0xae6f35,0xcc8742][g-1],.04,.64-.04*g)
const cageSteel=g=>metal(g,[0x4d535a,0x707985,0xa0aab6])
const maroon=finish(0x7c1f29,0,.9),cream=finish(0xe6dcc4,0,.92)
const crease=armourSet({
 room:.03,
 palette:g=>({g,pad:padLeather(g),steel:cageSteel(g),trim:brass(g)}),
 boot:()=>black,
 bootTrim:p=>p.steel,
 head(b,p){
  // Vintage striped wool tuque + pom-pom + strapped iron-wire catcher's cage mask.
  b.shell(maroon,[[2,11.4,14],[10,11,13.2],[15.5,6.8,8.5],[17,.15]])
  b.band(cream,6.5,11.6,13.9,0,3.2)
  b.band(maroon,2.5,11.8,14.3,0,3.4)
  b.ball(cream,0,18.2,1,3.2,3.2,3.2,8)
  // Moulded pale-leather goalie face mask rim + front vertical wire cage frame.
  b.shell(cream,[[-10.5,10.4,14.4,-1.2],[-2,11.4,15.6,-1.2],[3.5,11,14.8,-1]],{lo:-1.28,hi:1.28})
  ring(b,p.steel,0,-3.2,-16.2,7.6,6.4,.44)
  if(!b.far){
   for(const y of [-7.5,-4.5,-1.5,1.2])b.wire(p.steel,[[-7.8,y,-13.8],[0,y,-16.8],[7.8,y,-13.8]],.34,5)
   for(const x of [-5.2,-2.6,0,2.6,5.2])b.wire(p.steel,[[x,-9,-14.6],[x,-3,-16.8],[x,2.6,-15]],.32,5)
   for(const s of sides)b.wire(leather,[[s*10,-4,-9],[s*11.6,-4,2],[s*9,-4,11]],.62)
  }
 },
 chest(b,p){
  // Striped vintage wool sweater over thick quilted leather goalie chest protector.
  b.shell(maroon,[[108,20,17.2,-3],[124,21.2,18.4,-3],[140,22.8,19.6,-3],[151,14.8,13.2,-2]])
  b.band(cream,120,21.2,18.4,-3,5.2)
  b.band(cream,134,22.6,19.6,-3,5.2)
  // Bulky stitched-leather front chest protector pad with horizontal belly ribs.
  b.shell(p.pad,[[109,18.5,19.8,-4],[126,20.5,21.2,-4],[144,21.6,20.4,-4]],{lo:-1.18,hi:1.18,warp:(a,y)=>[0,.55*sin(y*.65)]})
  if(!b.far){
   for(let j=0;j<5;j++)b.oval(welt,113+j*6.6,19.8+j*.4,21.4,-4,.36,-1.12,1.12)
   for(const s of sides)b.wire(leather,[[s*11,146,-17],[s*12,132,14],[s*9,112,14.5]],.95)
   b.disc(p.trim,0,137,-24.6,2.2,.45)
  }
 },
 hips(b,p){
  // Padded goalie breezers with belt.
  b.shell(maroon,[[93,22,18.6,-2],[107,20.8,17.8,-2]])
  b.band(p.pad,98,22.5,19.2,-2,7.2,{lo:-1.35,hi:1.35})
  strap(b,102,22.4,19.4,-2,5.6,p.trim)
 },
 arm(b,p){
  if(!b.far){
   sleeve(b,maroon,cream)
   b.band(cream,132,9.2,9.2,0,4.2)
  }
  // Quilted leather shoulder floaters.
  b.shell(p.pad,[[130,11.6,12.6],[143,14.2,14.2],[150,10],[153,.15]],{warp:a=>[0,.55*cos(8*a)]})
  if(!b.far)b.oval(welt,131.5,12,13,0,.44)
 },
 cuff(b,p){
  b.shell(p.pad,[[0,5.6],[9,7.4],[17.5,9.4]],{warp:a=>[0,.45*cos(6*a)]})
  if(!b.far)for(const y of [3.5,12.5])strap(b,y,6.4+(y-3.5)*.28,6.4+(y-3.5)*.28,0,2.2,p.trim)
 },
 glove(b,p,s){
  // Left hand: flat stitched leather blocker; right hand: wide curved trapper mitt.
  if(s<0){
   b.ball(p.pad,s*2.6,-3.5,0,2.1,9.5,5.6,8)
   b.oval(welt,-3.5,2.4,5.9,0,.36)
  }else{
   b.ball(p.pad,s*1.2,-5.5,-1,3.8,8.5,7.2,8)
   b.ball(cream,s*3.2,-6.5,-2.5,1.8,5.8,5.2,8)
   if(!b.far)crosslace(b,-9.5,-7.6,4,1.9,1.8,welt)
  }
 },
 thigh(b,p,s){
  b.shell(maroon,[[60,9.8,13.2],[93,10.4,13.6]])
  // Upper section of the iconic squared goalie leg pads on the front/outside.
  b.shell(p.pad,[[58,10.8,15.8,-1.5],[78,10.6,15.2,-1]],{lo:s*1.57-2.1,hi:s*1.57+2.1,warp:a=>[0,.55*cos(6*a)]})
  if(!b.far)b.oval(welt,77,10.8,15.4,-1,.42,s*1.57-2.1,s*1.57+2.1)
 },
 knee(b,p){
  // Thick horizontal knee rolls on the goalie pad.
  for(const dy of [-3.2,0,3.2])b.ball(p.pad,0,52+dy,-11.5,8.4,2.3,4.2,8)
 },
 greave(b,p,s){
  // Bulky vintage stitched leather goalie shin pads (slim inside, thick forward).
  b.shell(p.pad,[[9,8.4,12.8,-2.8],[27,9.8,14.2,-2.6],[46,10.4,14.6,-2.4]],{lo:s*1.57-2.25,hi:s*1.57+2.25,warp:a=>[0,.65*cos(8*a)]})
  b.shell(leather,[[10,6.8,8],[44,9.2,10.2]])
  if(!b.far)for(const y of [15,25,35])strap(b,y,8.6+(y-15)*.08,10.2+(y-15)*.08,0,2.2,p.trim)
 },
 shoe(b,p,s){
  toe(b,s,black,p.steel,10)
  if(!b.far)b.band(p.steel,1.1,6.4,15.2,-7.5,1.4)
 }
})

// --- Milk-Can Knight (dairy) -------------------------------------------------
const tin=g=>metal(g,[0x8d969d,0xadb7bf,0xd1dbe2],.06)
const barn=finish(0x962724,.06,.68),apron=finish(0xe4dcc8,0,.9)
const dairy=armourSet({
 room:.045,
 palette:g=>({g,steel:tin(g),trim:brass(g)}),
 palm:()=>leather,
 knuckle:p=>p.steel,
 boot:()=>leather,
 bootTrim:p=>p.trim,
 head(b,p){
  const {steel:t,trim:br}=p
  // Upturned stout galvanized cream-pail helm with eye-slit, pouring spout & tilted bail handle.
  b.shell(t,[[-11.5,13.4,14.4],[-9,12.9,13.9],[15.5,12.3,13.3],[17.5,11.1,12.1],[18,.15,.15]])
  if(!b.far){
   b.oval(br,-11,13.7,14.7,0,.72)
   b.oval(t,15.9,12.7,13.7,0,.55)
   b.band(barn,11,12.8,13.8,0,2.8)
  }
  // Neat cut eye-slit on the front of the pail.
  b.band(black,1.2,13.1,14.2,0,2.2,{lo:-1.05,hi:1.05})
  // Protruding pouring spout near the upper-right rim.
  b.wire(t,[[12.2,6,-2,2.8],[16.4,3.5,-4.5,2.2],[19.2,1.6,-6.2,1.6]])
  // Arched galvanized iron bail handle angled slightly back over the bucket top.
  b.wire(iron,arc(b.far?8:22,u=>{
   const a=u*PI
   return [cos(a)*14,11.5+sin(a)*13.2,sin(a)*5.5]
  }),.64)
  if(!b.far){
   b.ball(br,0,18.4,0,2.2,1.2,2.2,8)
   b.studs(br,-9,13.3,14.3,0,.44,12)
  }
 },
 chest(b,p){
  const {steel:t,trim:br}=p
  // Tapered galvanized 10-gallon milk-can breastplate with rolled hoops & twin carrying handles.
  b.shell(t,[[108,21.2,18.2,-3],[124,21.8,18.8,-3],[138,22.2,19,-3],[146,18.2,15.8,-2.5],[152,14.8,13.4,-2]])
  b.band(barn,148,16.8,14.8,-2.3,3.8)
  if(!b.far)for(const [y,rx,rz] of [[109.5,21.6,18.6],[125,22.2,19.2],[139,22.6,19.4]])b.oval(br,y,rx,rz,-3,.55)
  // Embossed brass creamery medallion on the chest.
  b.disc(br,0,132,-22.2,4.4,.85)
  if(!b.far)b.disc(barn,0,132,-23.1,2.8,.4)
  // Twin curved milk-can side handles jutting from the upper flanks.
  for(const s of sides)b.wire(t,[[s*20.5,141,-2],[s*26,138,-2],[s*26,130,-2],[s*21.8,127,-2]],1.1)
  if(!b.far)b.studs(br,137.5,22.8,19.6,-3,.48,14)
 },
 hips(b,p){
  b.shell(apron,[[93,21.4,18,-2],[107,20.8,17.6,-2]])
  strap(b,101,22.4,19.2,-2,6,p.trim)
  if(!b.far)b.disc(p.steel,-17,96,-12.5,3.2,.6)
 },
 arm(b,p){
  if(!b.far)sleeve(b,apron,barn)
  // Upturned tin cream-can lids as pauldrons!
  b.shell(p.steel,[[131,11.2,12.2],[143,13.8,13.8],[150,9.8],[153,.15]])
  if(!b.far){
   b.oval(p.trim,132,11.6,12.6,0,.58)
   b.studs(p.trim,134.5,12,13,0,.46,10)
  }
 },
 cuff(b,p){
  b.shell(p.steel,[[0,5.2],[9,6.8],[17,8.7]])
  if(!b.far)for(const [y,r] of [[1.5,5.7],[9,7.1],[16.5,9]])b.oval(p.trim,y,r,r,0,.48)
 },
 thigh(b,p,s){
  b.shell(apron,[[60,9.6,13.1],[80,10.1,13.6],[93,10.2,13.2]])
  b.band(p.steel,74,10.5,14,0,10,{lo:s*1.57-2.1,hi:s*1.57+2.1})
  if(!b.far)b.oval(p.trim,79,10.7,14.2,0,.42,s*1.57-2.1,s*1.57+2.1)
 },
 knee(b,p){
  // Upturned tin measuring-cup knee guards with front brass rim.
  b.ball(p.steel,0,52,-8.2,7.4,8,4.3)
  if(!b.far)b.disc(p.trim,0,52,-12.2,3,.65)
 },
 greave(b,p){
  b.shell(p.steel,[[10,7,8.2],[27,8.8,9.8],[44,9.4,10.4]])
  if(!b.far){
   for(const [y,rx,rz] of [[13,7.5,8.7],[28,9.1,10.1],[42,9.7,10.7]])b.oval(p.trim,y,rx,rz,0,.48)
   b.band(barn,35,9.5,10.5,0,2.8)
  }
 },
 shoe(b,p,s){
  toe(b,s,p.steel,p.trim,10.5)
  if(!b.far)b.band(barn,5,7.2,16,-7.5,1.8)
 }
})

export const lakeDozenArmour={diver,beacon,parade,moose,crease,dairy}
