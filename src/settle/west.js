// One-off landmark building and prop renderers for Region B (west bay) villages.
// Drawn into the shared site Mason so there are no extra draw calls or leaks.
import {registerBuilding,registerProp} from './registry.js'
import {sides,oak,iron,brass,tau} from '../portsMason.js'
import {log,peeled,grey} from '../backwoods.js'

const {sin,cos,PI}=Math

// Helper: rotate local (lx,lz) by yaw a and push a warm night light at world-site coords.
const pushLight=(lights,ox,oy,oz,a,lx,ly,lz,power=13,colour=0xffb15a)=>{
 const c=cos(a),s=sin(a)
 lights.push({x:ox+c*lx+s*lz,y:oy+ly,z:oz-s*lx+c*lz,power,colour})
}

// 1. Riviere-aux-Joncs: octagonal cedar bandstand built around a towering live white pine.
function drawPineBandstand(kit,bldg,y){
 const {b,lights}=kit,x=bldg.x,z=bldg.z,a=bldg.a||0
 const m=b.at(x,y,z,a)
 const R=2.85,deckY=.45,eaveY=3.35,topY=5.15,N=8
 const pt=(r,i)=>[cos(i*tau/N+PI/N)*r,sin(i*tau/N+PI/N)*r]

 // Stone foundation piers grounded below terrain + octagonal timber skirt & plank deck
 for(let i=0;i<N;i++){
  const [px,pz]=pt(R-.25,i)
  m.box('stone',0x8d8578,px,-.6,pz,.52,deckY+.62,.52,.84)
 }
 m.round('oak',0x6c543e,0,-.35,0,R-.08,deckY+.38,R-.04,N)
 m.round('oak',0xa5845d,0,deckY-.08,0,R+.06,.11,R+.06,N)

 // Front wooden steps facing +Z (matching kit.js pavilion step ramp at z=2.7..3.8)
 for(let s=0;s<3;s++){
  const sy=deckY*(1-(s+1)/3),sz=R-.12+s*.36
  m.box('oak',0x9b7c57,0,sy-.08,sz,2.2,.14,.38,.86)
 }
 for(const f of sides)m.box('oak',0x70563f,f*1.12,-.15,R+.24,.14,deckY+.2,1.15,.82)

 // 8 cream-painted corner posts, scalloped fascia, and turned balustrades (open front stair)
 const cream=0xebe1cc,trim=0x355846
 for(let i=0;i<N;i++){
  const [px,pz]=pt(R-.18,i)
  const [nx,nz]=pt(R-.18,(i+1)%N)
  m.box('lime',cream,px,deckY,pz,.17,eaveY-deckY,.17,.92)
  m.box('lime',trim,px,deckY,pz,.24,.14,.24,.85)
  m.box('lime',trim,px,eaveY-.2,pz,.24,.16,.24,.85)
  log(m,[px,eaveY-.08,pz],[nx,eaveY-.08,nz],.095,{tint:cream,sides:6})
  if(!(pz>1.9&&nz>1.9)){
   log(m,[px,deckY+.92,pz],[nx,deckY+.92,nz],.065,{tint:cream,sides:6})
   log(m,[px,deckY+.16,pz],[nx,deckY+.16,nz],.055,{tint:trim,sides:6})
   for(let k=1;k<=4;k++){
    const t=k/5,bx=px+(nx-px)*t,bz=pz+(nz-pz)*t
    m.box('lime',cream,bx,deckY+.16,bz,.06,.76,.06,.9)
   }
  }
  if(i%2===0){
   const lx=px*.92,lz=pz*.92
   m.lamp(lx,eaveY-.35,lz,.82,{glow:.85})
   pushLight(lights,x,y,z,a,lx,eaveY-.55,lz,14,0xffb357)
  }
 }

 // Octagonal cedar-shingle roof with a framed flashing collar around the live pine
 const roofR=R+.68,collarR=.86
 for(let i=0;i<N;i++){
  const [ax,az]=pt(roofR,i),[bx,bz]=pt(roofR,(i+1)%N)
  const [cx,cz]=pt(collarR,(i+1)%N),[dx,dz]=pt(collarR,i)
  const col=i%2?0x6e5d4c:0x635445
  m.face('oak',col,[ax,eaveY-.06,az],[bx,eaveY-.06,bz],[cx,topY,cz],[dx,topY,dz],.88)
  m.face('oak',0x4c3f33,[dx,topY-.1,dz],[cx,topY-.1,cz],[bx,eaveY-.14,bz],[ax,eaveY-.14,az],.62)
 }
 m.round('plain',0x586063,0,topY-.12,0,collarR+.08,.34,collarR-.06,8)

 // Small bronze parish bell hung in a crossbeam yoke under the front eave
 log(m,[-.55,eaveY-.18,1.55],[.55,eaveY-.18,1.55],.065,{tint:oak,sides:6})
 m.round('brass',brass,0,eaveY-.78,1.55,.26,.44,.11,10)
 m.cord([[0,eaveY-.78,1.55],[0,deckY+1.1,1.55]],.016,0x9e8c6d)

 // Fiddler bench on the west side (east side holds the upright piano clear of the trunk)
 m.box('oak',0x8a6a4a,-1.55,deckY+.42,-.55,.45,.07,1.45,.86)
 m.box('oak',0x6c5138,-1.55,deckY,-.05,.38,.42,.1,.82)
 m.box('oak',0x6c5138,-1.55,deckY,-1.05,.38,.42,.1,.82)

 // Massive living white pine rising through the deck and straight through the roof collar
 m.round('bark',0x4d3d30,0,-.45,0,.56,4.4,.42,12)
 m.round('bark',0x48392d,0,3.8,0,.42,5.8,.25,10)
 m.round('bark',0x433529,0,9.4,0,.25,4.8,.07,8)
 for(let i=0;i<5;i++){
  const ang=i*tau/5+.3
  log(m,[cos(ang)*.32,deckY+.65,sin(ang)*.32],[cos(ang)*.84,deckY+.02,sin(ang)*.84],.13,{tint:0x4b3b2e,sides:6})
 }
 // Airy layered northern white-pine horizontal boughs with sky gaps between tiers
 const tiers=[
  {y:6.5,span:3.6,n:5,off:.15,pad:1.35,h:.62},
  {y:8.1,span:3.25,n:5,off:.78,pad:1.25,h:.58},
  {y:9.6,span:2.7,n:5,off:.35,pad:1.1,h:.55},
  {y:11.0,span:2.1,n:4,off:1.05,pad:.95,h:.52},
  {y:12.3,span:1.45,n:4,off:.5,pad:.78,h:.48}
 ]
 const greens=[0x2c5231,0x244629,0x345e39,0x1f3d23,0x39663d]
 for(let ti=0;ti<tiers.length;ti++){
  const t=tiers[ti]
  for(let k=0;k<t.n;k++){
   const ang=k*tau/t.n+t.off+(k%2?.14:-.11)
   const len=t.span*(.86+((k*7+ti*3)%5)*.06)
   const lift=(k%2?.22:-.14)+ti*.05
   const bx=cos(ang)*len,bz=sin(ang)*len,by=t.y+lift
   log(m,[0,t.y+.1,0],[bx,by,bz],.095-.012*ti,{tint:0x49392c,sides:6})
   // Outer feathery needle pad + mid-limb cluster so the crown reads like a real Pinus strobus
   m.round('moss',greens[(k+ti)%5],bx*.88,by-.12,bz*.88,t.pad,t.h,t.pad*.35,8)
   m.round('moss',greens[(k+ti+2)%5],bx*.48,by+.08,bz*.48,t.pad*.78,t.h*.85,t.pad*.3,7)
  }
 }
 // Wind-swept white-pine crown tuft at the very top
 m.round('moss',0x2c5231,0,13.1,0,1.25,.85,.25,8)
 m.round('moss',0x37633c,.18,13.75,-.12,.75,.72,.14,7)
}

// 2. Boompoint: drydocked warping tug "Mudhen" propped on heavy timber ways and keel blocks.
function drawMudhenDrydock(kit,pr){
 const {b,ground,lights}=kit,x=pr.x,z=pr.z,a=pr.a||0
 const y=pr._y??ground(x,z),m=b.at(x,y,z,a)

 // Grounded ways timbers, 5 oak keel blocks, and 8 angled shoring props
 for(const f of sides)m.box('oak',0x66513b,f*1.45,-.45,0,.32,.62,9.2,.82)
 for(let kz=-3.6;kz<=3.6;kz+=1.8){
  m.box('oak',0x775e44,0,-.25,kz,1.35,.82,.42,.84)
 }
 for(const f of sides){
  for(const sz of [-2.8,-.9,1.0,2.7]){
   log(m,[f*2.35,-.15,sz],[f*1.48,1.55,sz],.095,{tint:peeled[1],sides:6})
  }
 }

 // Layered timber hull (tarred dark bottom, red-oxide boot-top, weathered cream topsides)
 m.box('oak',0x2b2723,0,.55,-.9,2.85,.72,6.4,.78)
 m.box('oak',0x7c3228,0,1.25,-.9,3.35,.55,6.8,.84)
 m.box('oak',0xd0c6b2,0,1.78,-.9,3.55,.52,7.0,.9)
 // Tapered bow sections (+Z = bow)
 m.box('oak',0x2b2723,0,.58,2.95,2.05,.7,1.65,.78)
 m.box('oak',0x7c3228,0,1.28,3.1,2.45,.55,1.85,.84)
 m.box('oak',0xd0c6b2,0,1.8,3.15,2.55,.54,1.95,.9)
 m.box('oak',0x2b2723,0,.65,4.1,1.15,.68,1.15,.78)
 m.box('oak',0x7c3228,0,1.32,4.25,1.35,.56,1.25,.84)
 m.box('oak',0xd0c6b2,0,1.84,4.35,1.4,.56,1.25,.9)
 log(m,[0,.55,4.55],[0,2.62,5.15],.14,{tint:0x3f3227,sides:6})
 for(const f of sides){
  m.box('oak',0x4b3b2c,f*1.8,2.02,-.9,.12,.14,7.2,.82)
  m.box('oak',0x4b3b2c,f*1.74,2.28,-.9,.16,.38,7.0,.86)
 }
 m.box('oak',0x4b3b2c,0,2.28,-4.35,3.55,.42,.18,.84)
 m.box('oak',0x3d3228,0,.15,-4.45,.14,1.1,.85,.78)

 // Planked main deck
 m.box('oak',0x9a7d5a,0,2.22,-.4,3.35,.12,8.1,.88)

 // Cream-and-green wooden wheelhouse forward of midships
 m.box('lime',0xe4dac5,0,2.34,1.35,2.15,1.95,1.95,.92)
 m.box('oak',0x2e4c3c,0,4.28,1.35,2.45,.18,2.28,.86)
 m.box('lit',0xffe09a,0,3.25,2.34,1.35,.58,.08,1)
 for(const f of sides)m.box('lit',0xffe09a,f*1.09,3.25,1.35,.08,.58,1.1,1)
 // A warping drum rides athwartships behind the steering shelter.
 for(const f of sides){
  m.box('oak',0x603821,f*.91,2.34,-1.35,.17,1.55,1.92)
  for(const y of [2.53,3.63])m.box('plain',iron,f*.91,y,-1.35,.19,.11,1.96)
  m.tube('brass',brass,[[f*.81,3.17,-1.35],[f*1.23,3.17,-1.35]],.23,10)
  m.beam('oak',0x956739,[f*1.18,3.17,-1.35],[f*1.18,3.74,-1.05],.087)
  m.beam('oak',0x644021,[f*1.18,3.74,-1.05],[f*1.53,3.74,-1.05],.07)
  m.beam('oak',0x6b4728,[f*1.36,2.34,-2.64],[0,6.6,-2.64],.14)
  m.cord([[0,6.5,-2.64],[f*1.65,2.45,-.38]],.026)
 }
 for(let i=0;i<12;i++)m.tube('hemp',0xaf8c54,[[i*.13-.78,3.17,-1.35],[i*.13-.66,3.17,-1.35]],.68,14)
 m.beam('oak',0x882b21,[-.83,5.77,-2.64],[.83,5.77,-2.64],.18)
 m.cord([[0,3.73,-1.72],[0,6.26,-2.64],[0,4.55,-3.65]],.049)
 m.tube('brass',brass,[[0,4.55,-3.65],[0,4.14,-3.65],[.24,4.16,-3.65],[.26,4.31,-3.65]],.058,8)

 // Foredeck capstan
 m.round('plain',iron,0,2.34,3.35,.46,.14,.42,10)
 m.round('hemp',0xb59b6d,0,2.48,3.35,.36,.78,.36,10)
 m.round('plain',iron,0,3.26,3.35,.45,.16,.4,10)

 // Wooden repair ladder leaning against the starboard hull + warm work lanterns
 const lx=2.15,lz=-.5
 log(m,[lx+.45,-.05,lz-.28],[lx-.35,2.55,lz-.28],.045,{tint:peeled[0],sides:5})
 log(m,[lx+.45,-.05,lz+.28],[lx-.35,2.55,lz+.28],.045,{tint:peeled[0],sides:5})
 for(let r=1;r<=6;r++){
  const t=r/7,rx=lx+.45-.8*t,ry=-.05+2.6*t
  log(m,[rx,ry,lz-.28],[rx,ry,lz+.28],.028,{tint:peeled[2],sides:5})
 }
 m.lamp(1.85,3.25,2.45,.88,{glow:.85})
 pushLight(lights,x,y,z,a,1.85,3.0,2.45,15,0xffad52)
 m.lamp(-1.65,3.25,-2.35,.82,{glow:.85})
 pushLight(lights,x,y,z,a,-1.65,3.0,-2.35,12,0xffad52)
}

// 3. Boompoint: sprawling golden-yellow sawdust mountain & elevated timber mill conveyor chute.
function drawSawdustMountain(kit,pr){
 const {b,ground,lights}=kit,x=pr.x,z=pr.z,a=pr.a||0
 const y=pr._y??ground(x,z),m=b.at(x,y,z,a)

 // Primary 5.2 m layered golden white-pine sawdust mountain grounded below grade
 m.round('plain',0xd8b25d,0,-.5,0,5.3,2.9,3.05,14)
 m.round('plain',0xe4c16f,0,2.25,0,3.1,2.0,1.05,12)
 m.round('plain',0xeccf82,0,4.15,0,1.15,.9,.22,10)
 // Four slumped golden satellite drifts sprawling around the base
 m.round('plain',0xcfa751,-3.2,-.4,2.0,3.1,1.75,.7,11)
 m.round('plain',0xddb762,2.9,-.4,1.9,2.8,1.65,.6,11)
 m.round('plain',0xcba24b,-2.4,-.4,-2.6,2.8,1.55,.55,10)
 m.round('plain',0xd6ae58,2.6,-.4,-2.2,2.4,1.4,.5,10)
 // Stacked slab-wood edgings & timber cribbing along the front apron
 for(let i=0;i<5;i++)log(m,[-1.8,.12+i*.15,4.1],[1.6,.12+i*.15,4.2],.1,{tint:peeled[i%4],sides:6})

 // Elevated X-braced timber conveyor trough climbing from the mill side (+X) to the summit
 for(let i=0;i<=2;i++){
  const t=i/2,px=5.8-t*5.4,top=1.6+t*3.9
  for(const f of sides)log(m,[px,-.4,f*.65],[px,top,f*.48],.09,{tint:peeled[i%4],sides:6})
  log(m,[px,top,-.55],[px,top,.55],.085,{tint:grey[i%4],sides:6})
  if(top>2.2){
   log(m,[px,.3,-.58],[px,top-.25,.48],.05,{tint:peeled[2],sides:5})
   log(m,[px,.3,.58],[px,top-.25,-.48],.05,{tint:peeled[1],sides:5})
  }
 }
 m.face('oak',0x856a4b,[5.8,1.65,-.42],[.3,5.55,-.42],[.3,5.55,.42],[5.8,1.65,.42],.86)
 for(const f of sides){
  m.face('oak',0x6c543c,[5.8,1.65,f*.42],[.3,5.55,f*.42],[.3,5.92,f*.42],[5.8,2.02,f*.42],.8)
 }
 m.face('plain',0xf0d58c,[5.6,1.82,-.34],[.45,5.68,-.34],[.45,5.68,.34],[5.6,1.82,.34],.95)

 m.lamp(.45,5.05,.65,.85,{glow:.85})
 pushLight(lights,x,y,z,a,.45,4.8,.65,14,0xffb454)
}

// 4. Pike's Narrows: giant 4.8 m octagonal cedar net-drying wheel on A-frame trestles.
function drawNetWheel(kit,pr){
 const {b,ground}=kit,x=pr.x,z=pr.z,a=pr.a||0
 const y=pr._y??ground(x,z),m=b.at(x,y,z,a)
 const W=2.9,axleY=2.85,R=2.35,S=10

 // Heavy timber A-frame trestles at both ends of the reel
 for(const f of sides){
  const px=f*(W/2+.22)
  log(m,[px,-.45,-1.55],[px,axleY+.18,0],.11,{tint:grey[0],sides:7})
  log(m,[px,-.45,1.55],[px,axleY+.18,0],.11,{tint:grey[1],sides:7})
  log(m,[px,1.05,-1.05],[px,1.05,1.05],.085,{tint:peeled[2],sides:6})
  m.box('oak',0x65503b,px,-.45,0,.32,.26,3.4,.82)
 }
 log(m,[-W/2-.38,axleY,0],[W/2+.55,axleY,0],.11,{tint:oak,sides:8})
 log(m,[W/2+.52,axleY,0],[W/2+.52,axleY-.68,.38],.055,{tint:peeled[0],sides:6})
 log(m,[W/2+.52,axleY-.68,.38],[W/2+.88,axleY-.68,.38],.045,{tint:oak,sides:6})

 // 10-spoked cedar net wheels at both ends + horizontal slats + draped gill-nets
 for(let i=0;i<S;i++){
  const a0=i*tau/S,a1=(i+1)*tau/S
  const y0=axleY+cos(a0)*R,z0=sin(a0)*R
  const y1=axleY+cos(a1)*R,z1=sin(a1)*R
  for(const f of sides){
   const ex=f*(W/2-.06)
   log(m,[ex,axleY,0],[ex,y0,z0],.055,{tint:peeled[i%4],sides:6})
   log(m,[ex,y0,z0],[ex,y1,z1],.065,{tint:grey[i%4],sides:6})
  }
  log(m,[-W/2-.04,y0,z0],[W/2+.04,y0,z0],.042,{tint:peeled[(i+1)%4],sides:5})
  if(i%10<7){
   const col=i%2?0x8e8877:0x7e7969
   m.face('canvas',col,[-W/2+.16,y0,z0],[W/2-.16,y0,z0],[W/2-.16,y1,z1],[-W/2+.16,y1,z1],.84)
   m.face('canvas',col,[W/2-.16,y1,z1],[W/2-.16,y0,z0],[-W/2+.16,y0,z0],[-W/2+.16,y1,z1],.7)
   for(let k=-2;k<=2;k++){
    m.round('plain',0xc9a977,k*.52,y0-.05,z0,.05,.09,.05,6)
   }
  }
 }
}

// 5. Pike's Narrows: carved 200 lb wooden lake sturgeon hung from a timber gallows steelyard scale.
function drawSturgeonGallows(kit,pr){
 const {b,ground,lights}=kit,x=pr.x,z=pr.z,a=pr.a||0
 const y=pr._y??ground(x,z),m=b.at(x,y,z,a)

 // Heavy cedar gallows post, footing stones, diagonal knee-brace, and overhanging beam
 m.box('stone',0x8a8275,-.95,-.5,0,.78,.85,.78,.84)
 log(m,[-.95,-.3,0],[-.95,3.75,0],.14,{tint:grey[0],sides:8})
 log(m,[-1.15,3.62,0],[1.45,3.62,0],.125,{tint:grey[1],sides:8})
 log(m,[-.95,2.55,0],[.15,3.62,0],.095,{tint:peeled[0],sides:6})

 // Iron suspension chain + brass steelyard balance beam + hanging counterweight
 m.cord([[.45,3.6,0],[.45,2.92,0]],.022,iron)
 m.box('brass',brass,.45,2.85,0,1.65,.1,.08,.94)
 m.cord([[1.15,2.85,0],[1.15,2.35,0]],.016,iron)
 m.round('brass',brass,1.15,2.08,0,.17,.3,.13,8)
 m.cord([[.05,2.85,0],[.05,2.18,0]],.018,iron)
 m.cord([[.72,2.85,0],[.72,2.18,0]],.018,iron)

 // Carved 2.5 m tapered olive-bronze wooden lake sturgeon (pointed snout at +X, forked tail at -X)
 const sy=1.94
 log(m,[-.88,sy,0],[.95,sy,0],.23,{tint:0x55644f,sides:8})
 m.box('oak',0xc9c0a6,.18,sy-.24,0,1.25,.12,.3,.9)
 // Pointed tapered sturgeon head & shovel snout (+X)
 log(m,[.88,sy+.02,0],[1.56,sy-.03,0],.13,{tint:0x4b5946,sides:7})
 m.box('oak',0x465341,1.66,sy-.07,0,.32,.11,.15,.86)
 // Tapered tail peduncle (-X) + dramatic upturned asymmetric forked sturgeon tail fin
 log(m,[-.75,sy,0],[-1.12,sy+.02,0],.11,{tint:0x4c5b47,sides:7})
 m.face('oak',0x3f4c3b,[-1.04,sy+.04,0],[-1.58,sy+.62,0],[-1.32,sy-.02,0],[-1.04,sy-.08,0],.88)
 m.face('oak',0x3f4c3b,[-1.04,sy-.08,0],[-1.32,sy-.02,0],[-1.58,sy+.62,0],[-1.04,sy+.04,0],.74)
 m.face('oak',0x3f4c3b,[-1.04,sy-.04,0],[-1.38,sy-.38,0],[-1.2,sy-.04,0],null,.84)
 // Dorsal fin + five carved pale dorsal armor scutes along the back
 m.face('oak',0x445240,[-.45,sy+.18,0],[-.82,sy+.46,0],[-.78,sy+.14,0],null,.86)
 for(let i=0;i<5;i++){
  m.box('oak',0xb3ac92,-.25+i*.28,sy+.21,0,.13,.09,.08,.94)
 }
 // Pectoral fins angled below the belly
 for(const f of sides){
  m.face('oak',0x475542,[.66,sy-.12,f*.17],[.24,sy-.44,f*.46],[.18,sy-.14,f*.17],null,.84)
 }

 // Weathered wooden plaque board mounted on the main post + warm landing lantern
 m.box('oak',0x7a6248,-.38,1.15,.08,1.08,.56,.09,.88)
 m.box('lime',0xe4dac4,-.38,1.21,.13,.94,.42,.03,.92)
 m.lamp(1.38,3.45,0,.88,{glow:.85})
 pushLight(lights,x,y,z,a,1.38,3.2,0,15,0xffb357)
}

registerBuilding('pine-bandstand',drawPineBandstand)
registerProp('mudhen-drydock',drawMudhenDrydock)
registerProp('sawdust-mountain',drawSawdustMountain)
registerProp('net-wheel',drawNetWheel)
registerProp('sturgeon-gallows',drawSturgeonGallows)
