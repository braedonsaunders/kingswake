// Bespoke roadside, shore, island and bush centerpieces for the 40 upgraded south & lake stops.
// All static geometry merges into the site's shared Mason (b) for zero extra draw calls.
import {tau,brass,iron,sides} from '../portsMason.js'
import {boulder,log,peeled,grey,shingles,canoe as barkCanoe,paddle,campfire,bench as logBench} from '../backwoods.js'
import {wheel} from '../farmYard.js'
import {registerProp} from './registry.js'

const {sin,cos,exp,max,min,PI}=Math
const at=(kit,pr)=>kit.b.at(pr.x,pr._y??kit.ground(pr.x,pr.z),pr.z,pr.a||0)

// Layered rounded tree crown (avoids flat saucer silhouettes while keeping low vertex cost)
function crown(m,cx,cy,cz,r,h,greens,n=6){
 m.round('moss',greens[0],cx,cy,cz,r*.88,h*.55,r*.62,8)
 m.round('moss',greens[1%greens.length],cx,cy+h*.38,cz,r*.72,h*.52,r*.28,8)
 for(let i=0;i<n;i++){
  const ang=i*tau/n+.35,off=r*(.42+(i%2)*.18)
  m.round('moss',greens[i%greens.length],cx+sin(ang)*off,cy+(i%3)*.22,cz+cos(ang)*off,r*.55,h*.48,r*.26,7)
 }
}

// 1. Driftwood Buoy: 3.8 m red iron-banded spar buoy tilted in beach cobbles with anchor chain.
registerProp('south-buoy',(kit,pr)=>{
 const m=at(kit,pr),red=0x9c2f24,band=0x2e2a28,cob=0x8b8478
 for(let i=0;i<5;i++){
  const ang=i*1.25+.3
  boulder(m,sin(ang)*1.3,-.06,cos(ang)*1.1,.85,.42,.75,{seed:i+11,fine:1,moss:.02,tint:cob})
 }
 m.tube('plain',red,[[-1.4,.52,.1],[1.95,1.42,-.1]],t=>.62*(1-.38*t),14)
 for(const u of [-.9,-.15,.65,1.35]){
  const f=(u+1.4)/3.35,cy=.52+f*.9
  m.tube('plain',band,[[u-.06,cy,.02],[u+.06,cy+.03,0]],.65*(1-.36*f),14)
 }
 m.round('brass',brass,1.98,1.38,-.1,.26,.22,.16,10)
 for(let i=0;i<11;i++){
  const cx=-1.4-i*.28,cz=.25+sin(i*.65)*.38
  m.box('plain',0x46342a,cx,.04,cz,.24,.09,.15,.8)
 }
})

// 2. Compass Boulder: 3.8 m dark rust-streaked ironstone monolith crowned with an iron compass vane.
registerProp('south-ironstone',(kit,pr)=>{
 const m=at(kit,pr)
 boulder(m,0,.88,0,2.9,2.55,2.4,{seed:31,fine:2,moss:.04,tint:0x3c3432})
 boulder(m,-1.55,.32,.65,1.55,1.15,1.35,{seed:37,fine:2,moss:.08,tint:0x4b423d})
 boulder(m,1.45,.28,-.55,1.45,1.1,1.25,{seed:41,fine:2,moss:.05,tint:0x473a34})
 // Rust-orange iron ore vein hugging the east flank, bristling with clinging hobnails
 m.beam('plain',0x863f24,[1.02,.15,.65],[.82,1.72,.25],.22,.16)
 for(let i=0;i<7;i++){
  const hy=.35+i*.19,hz=.62-i*.05
  m.beam('plain',iron,[.98,hy,hz],[1.28,hy+.03,hz+.08],.045,.045)
 }
 // Tall rusted iron compass-vane driven deep into the monolith crown
 m.tube('plain',0x5c3626,[[0,.9,0],[0,3.35,0]],.075,8)
 m.beam('plain',iron,[-.85,2.95,0],[.85,2.95,0],.055,.055)
 m.beam('plain',iron,[0,2.95,-.85],[0,2.95,.85],.055,.055)
 m.beam('brass',brass,[0,3.12,-.98],[0,3.12,.98],.075,.045)
})

// 3. Sand-Bar Bell: 4.3 m weathered cedar gallows post in cobbles with green bronze ship's bell.
registerProp('south-sandbell',(kit,pr)=>{
 const m=at(kit,pr),verdigris=0x4f7f6b
 for(let i=0;i<6;i++){
  const ang=i*tau/6+.2
  boulder(m,sin(ang)*1.05,.04,cos(ang)*1.05,.72,.44,.68,{seed:i+51,fine:1,moss:.03,tint:0x958e82})
 }
 log(m,[0,-.15,0],[0,4.25,0],.16,{tint:grey[0],top:.12,sides:8})
 for(const ang of [0,2.1,4.2])log(m,[sin(ang)*1.15,0,cos(ang)*1.15],[0,1.45,0],.09,{tint:grey[2],sides:6})
 log(m,[-.1,3.95,0],[1.65,4.05,0],.11,{tint:grey[1],sides:7})
 log(m,[0,3.15,0],[1.05,3.98,0],.08,{tint:grey[2],sides:6})
 m.box('plain',iron,1.3,3.82,0,.22,.28,.16,.8)
 m.round('plain',verdigris,1.3,3.05,0,.48,.76,.22,12)
 m.round('brass',brass,1.3,2.92,0,.09,.18,.09,8)
 m.cord([[1.3,3.0,0],[1.32,1.55,.08]],.022,0x857458,5)
})

// 4. Channel Cairn Box: 3.0 m whitewashed granite pyramid seated solidly beneath an oversized storm lantern.
registerProp('south-cairn',(kit,pr)=>{
 const m=at(kit,pr),white=0xdcd8ce
 for(let tier=0;tier<4;tier++){
  const r=1.45-tier*.34,ty=.22+tier*.54,n=6-tier
  for(let i=0;i<n;i++){
   const ang=i*tau/n+tier*.45
   boulder(m,sin(ang)*r*.52,ty,cos(ang)*r*.52,.78-tier*.1,.46-tier*.04,.72-tier*.1,{seed:tier*13+i+71,fine:1,moss:.01,tint:white})
  }
 }
 // Solid tapered whitewashed masonry core binding all tiers seamlessly up to the cap stone
 m.round('stone',white,0,.02,0,1.08,2.0,.46,8)
 m.box('stone',white,0,1.92,0,.88,.28,.88,.9)
 m.box('plain',iron,0,2.18,0,.68,.1,.68,.8)
 for(const fx of [-.27,.27])for(const fz of [-.27,.27])m.box('plain',iron,fx,2.28,fz,.05,.7,.05,.8)
 m.round('plain',0x2c2b29,0,2.98,0,.44,.24,.08,8)
 m.lamp(0,2.7,0,1.05,{glow:4.5})
 kit.lights.push({x:pr.x,y:(pr._y??kit.ground(pr.x,pr.z))+2.7,z:pr.z,colour:0xffb866,power:14,on:g=>(g.day??1)<.75})
})

// 5. Plough in a Birch: 6.4 m living white birch with an iron breaking plough gripped in its fork.
registerProp('south-birch-plough',(kit,pr)=>{
 const m=at(kit,pr),birch=0xeee8dc,dark=0x342c27
 m.tube('bark',birch,[[0,-.2,0],[0,1.55,0]],t=>.38-.05*t,10)
 for(const [bx,bz,r] of [[-.88,.15,.22],[.94,-.12,.2]]){
  m.tube('bark',birch,[[0,1.35,0],[bx*.5,3.2,bz*.5],[bx,5.6,bz]],t=>r*(1-.55*t),8)
 }
 for(let i=0;i<7;i++){
  const ang=i*1.1-.4
  m.box('plain',dark,sin(ang)*.32,.35+i*.2,cos(ang)*.32,.26,.045,.04,.7)
 }
 const greens=[0x466e33,0x58823e,0x3a5d29]
 crown(m,-.8,4.6,.1,1.6,1.6,greens,5)
 crown(m,.85,4.9,-.1,1.55,1.55,greens,5)
 crown(m,0,5.4,0,1.35,1.4,greens,4)
 // Iron breaking plough wedged horizontally 1.45 m up right through the birch fork
 m.beam('oak',0x5c422c,[-2.2,1.45,.08],[1.8,1.62,-.05],.15,.15)
 m.beam('oak',0x5c422c,[1.05,1.58,-.04],[2.3,2.28,-.42],.095,.095)
 m.beam('oak',0x5c422c,[1.05,1.58,-.04],[2.3,2.24,.38],.095,.095)
 m.box('plain',0x4b382f,-.35,.72,-.04,.98,.74,.14,.8)
 m.beam('plain',iron,[-.85,.78,.04],[-1.6,.95,.22],.18,.08)
 m.box('plain',iron,-1.9,1.28,.08,.12,.38,.12,.8)
})

// 6. Stump-Puller Tripod: 5.5 m towering pine tripod with iron chain & giant uprooted pine stump.
registerProp('south-tripod',(kit,pr)=>{
 const m=at(kit,pr)
 for(let i=0;i<3;i++){
  const ang=i*tau/3+.35
  log(m,[sin(ang)*2.35,-.2,cos(ang)*2.35],[0,5.35,0],.16,{tint:peeled[i%3],top:.11,sides:7})
 }
 log(m,[-1.4,4.9,0],[2.4,5.45,0],.12,{tint:grey[0],sides:6})
 m.cord([[0,5.3,0],[0,1.75,0]],.045,iron,6)
 m.round('bark',0x5c4635,0,.75,0,.68,1.05,.52,10)
 for(let i=0;i<6;i++){
  const ang=i*tau/6+.2
  log(m,[sin(ang)*.45,.88,cos(ang)*.45],[sin(ang)*1.35,.22,cos(ang)*1.35],.13,{tint:0x4f3b2c,sides:6})
 }
})

// 7. Ox-Yoke Fence: 4.2 m wide timber gate frame built from six curved hardwood ox-yokes.
registerProp('south-yoke-gate',(kit,pr)=>{
 const m=at(kit,pr),yoke=0x785637
 for(const fx of [-2.0,2.0])log(m,[fx,-.2,0],[fx,2.55,0],.16,{tint:grey[1],sides:7})
 log(m,[-2.25,2.45,0],[2.25,2.45,0],.14,{tint:grey[0],sides:7})
 for(let row=0;row<3;row++){
  const ry=.58+row*.68
  for(const fx of [-.95,.95]){
   m.box('oak',yoke,fx,ry,0,1.72,.22,.24,.88)
   m.box('oak',0x63452b,fx,ry+.18,0,.55,.12,.22,.85)
   for(const bx of [-.48,.48]){
    m.tube('plain',iron,[[fx+bx-.18,ry,.02],[fx+bx-.18,ry-.34,.02],[fx+bx+.18,ry-.34,.02],[fx+bx+.18,ry,.02]],.032,6)
   }
  }
 }
})

// 9. Potash-Kettle Pit: massive 2.8 m cracked cast-iron potash kettle tilted on fieldstone piers.
registerProp('south-potash-kettle',(kit,pr)=>{
 const m=at(kit,pr)
 for(let i=0;i<6;i++){
  const ang=i*tau/6+.2
  boulder(m,sin(ang)*1.25,.08,cos(ang)*1.25,.68,.46,.64,{seed:i+91,fine:1,moss:.08,tint:0x7e786e})
 }
 // Huge inverted black cast-iron potash dome with wide flanged rim, rust crack & bracken bed underneath
 m.round('plain',0x242323,0,.48,0,1.42,1.32,.92,14)
 m.round('plain',0x363231,0,.42,0,1.54,.16,1.5,14)
 m.beam('plain',0x8a482a,[.72,.58,1.05],[.24,1.68,.68],.11,.09)
 m.round('stone',0x9a968e,0,.02,0,1.7,.14,1.5,12)
 m.round('oak',0x8a7243,0,.08,.75,.85,.22,.65,9)
})

// 10. Corduroy Sample: 7.5 m peeled tamarack corduroy bed deeply seated on Shield bedrock + upright wagon wheel.
registerProp('south-corduroy',(kit,pr)=>{
 const m=at(kit,pr)
 for(let i=-2;i<=2;i++)boulder(m,i*1.35,-.28,0,1.45,.82,1.85,{seed:i+110,fine:1,moss:.02,tint:0xb6aea2})
 // Deep sill sleepers & cross-cribbing so no corner ever hovers on sloped terrain
 for(const lx of [-3.3,-1.1,1.1,3.3])m.box('oak',0x6c5035,lx,-.42,0,.28,.82,2.45,.82)
 for(const fz of [-1.25,1.25])log(m,[-3.55,.42,fz],[3.55,.42,fz],.13,{tint:0x8c6844,sides:7})
 for(let i=0;i<18;i++){
  const lx=-3.3+i*.39
  log(m,[lx,.44,-1.28],[lx,.44,1.28],.14,{tint:peeled[i%4],end:0xe4c794,sides:7})
 }
 // Tall weathered wagon wheel propped against a cedar post beside the corduroy for clear 16 m silhouette
 log(m,[-2.8,-.2,-1.65],[-2.8,1.65,-1.65],.1,{tint:grey[0],sides:6})
 wheel(m.at(-2.4,.75,-1.45,.25),.72,10,0x7c5a38)
})

// 11. Root-Cellar Hatch: 4.8 m mossy fieldstone cellar mound with proper wide flat sloped cedar double-hatch.
registerProp('south-cellar-mound',(kit,pr)=>{
 const m=at(kit,pr)
 boulder(m,0,.72,-.55,3.45,2.45,2.95,{seed:121,fine:2,moss:.35,tint:0x6e6a61})
 boulder(m,-1.75,.38,.15,1.75,1.45,1.75,{seed:125,fine:2,moss:.38,tint:0x68655c})
 boulder(m,1.75,.38,.15,1.75,1.45,1.75,{seed:129,fine:2,moss:.32,tint:0x746f65})
 // Fieldstone entry cheek walls & head lintel facing +Z
 for(const fx of [-1.05,1.05])m.box('stone',0x868075,fx,-.15,1.2,.38,1.42,1.55,.85)
 m.box('stone',0x7d776d,0,1.18,.52,2.48,.32,.46,.88)
 // Wide flat sloped cedar double-hatch doors spanning x=-.92..+.92 from (y=1.22,z=.62) down to (y=.26,z=1.96)
 for(const [x0,x1] of [[-.9,-.03],[.03,.9]]){
  const a=[x0,.24,1.98],b=[x1,.24,1.98],c=[x1,1.24,.62],d=[x0,1.24,.62]
  const a2=[x0,.14,1.92],b2=[x1,.14,1.92],c2=[x1,1.14,.56],d2=[x0,1.14,.56]
  m.face('oak',0x846445,a,b,c,d,.9)
  m.face('oak',0x6b4e35,a2,b2,b,a,.8)
  m.face('oak',0x6b4e35,c,b,b2,c2,.8)
  m.face('oak',0x6b4e35,a,d,d2,a2,.8)
 }
 // Horizontal iron strap hinges & heavy centre hasp bolt
 for(const t of [.25,.72]){
  const hy=.26+t*1.0,hz=1.96-t*1.34
  m.box('plain',iron,-.52,hy,hz,.76,.06,.1,.8)
  m.box('plain',iron,.52,hy,hz,.76,.06,.1,.8)
 }
 m.box('plain',iron,0,.46,1.76,.26,.12,.14,.8)
})

// 12. Grafted Apple Tree: three gnarled orchard trees hung thick with bright red apples inside a cedar pen.
registerProp('south-apple-trees',(kit,pr)=>{
 const m=at(kit,pr),greens=[0x3d682f,0x4c7a38,0x315725],apple=0xc82b22
 for(const [tx,tz,h,s] of [[0,0,4.3,1.05],[-2.2,-.9,3.8,.9],[2.15,-.7,4.0,.95]]){
  m.tube('bark',0x4f3e31,[[tx,-.2,tz],[tx+.18,h*.42,tz+.12],[tx-.1,h*.72,tz-.08]],t=>.22*s*(1-.35*t),8)
  crown(m,tx,h*.62,tz,1.7*s,1.55*s,greens,5)
  for(let k=0;k<6;k++){
   const ang=k*tau/6+tx
   const bx=tx+sin(ang)*1.3*s,bz=tz+cos(ang)*1.3*s,by=h*.72+(k%2)*.35
   log(m,[tx,h*.52,tz],[bx,by,bz],.07*s,{tint:0x524032,sides:6})
   for(let a=0;a<3;a++){
    const aa=ang+a*.55-.5
    m.round('plain',apple,bx+sin(aa)*.45*s,by-.28+a*.22,bz+cos(aa)*.45*s,.14,.2,.1,7)
   }
  }
 }
 for(const [x0,z0,x1,z1] of [[-3.6,2.2,-3.6,-2.8],[-3.6,-2.8,3.6,-2.8],[3.6,-2.8,3.6,2.2]]){
  for(const ry of [.42,.82,1.22])log(m,[x0,ry,z0],[x1,ry,z1],.05,{tint:grey[1],sides:5})
 }
 for(const [px,pz] of [[-3.6,2.2],[-3.6,-.3],[-3.6,-2.8],[0,-2.8],[3.6,-2.8],[3.6,-.3],[3.6,2.2]]){
  log(m,[px,-.15,pz],[px,1.45,pz],.07,{tint:grey[0],sides:6})
 }
})

// 14. Maple-Spile Grove: twin rock maples wearing birchbark sap buckets beside a stone-arch boiling kettle.
registerProp('south-sugar-kettle',(kit,pr)=>{
 const m=at(kit,pr)
 for(const fx of [-.95,.95])m.box('stone',0x7c766c,fx,-.05,0,.42,.82,1.55,.84)
 m.box('stone',0x6c675f,0,-.05,-.68,1.85,.88,.38,.82)
 m.round('plain',0x252424,0,.52,.1,1.02,.76,.78,12)
 for(const [tx,tz] of [[-2.5,-.9],[2.4,-1.1]]){
  m.tube('bark',0x52463c,[[tx,-.2,tz],[tx,5.4,tz]],t=>.36-.12*t,9)
  crown(m,tx,4.35,tz,1.85,1.65,[0x436d30,0x5b863e,0x355825],5)
  for(const ba of [.5,2.4]){
   const bx=tx+sin(ba)*.48,bz=tz+cos(ba)*.48
   m.round('lime',0xe4d5b7,bx,1.15,bz,.16,.38,.2,9)
  }
 }
})

// 15. Charcoal-Pit Ring: 4.8 m black turf-covered collier mound with glowing vent & birch stack.
registerProp('south-collier-mound',(kit,pr)=>{
 const m=at(kit,pr),y=pr._y??kit.ground(pr.x,pr.z)
 m.round('stone',0x272524,0,-.12,0,2.45,1.72,.82,14)
 m.round('stone',0x36322f,0,1.55,0,.84,.28,.56,12)
 m.effect('ember',0,.62,1.98,.38,.16)
 log(m,[1.9,0,1.2],[.75,2.35,.65],.045,{tint:grey[1],sides:6})
 campfire(kit.b,pr.x,y+1.65,pr.z,.65,{lit:true,smoke:.55})
 kit.lights.push({x:pr.x,y:y+1.2,z:pr.z+1.8,colour:0xff7b2e,power:9,on:()=>true})
})

// 16. Surveyor's Stone Pile: crisp 2.4 m split-granite pyramid beneath a 4.4 m birch tripod & plumb bob.
registerProp('south-survey-tripod',(kit,pr)=>{
 const m=at(kit,pr)
 m.box('stone',0x9b9489,0,-.06,0,2.2,.56,2.2,.88)
 m.box('stone',0xa9a296,0,.5,0,1.65,.52,1.65,.9)
 m.box('stone',0xb6afa3,0,1.02,0,1.12,.48,1.12,.92)
 m.box('stone',0xc5beb2,0,1.5,0,.62,.42,.62,.94)
 for(let i=0;i<3;i++){
  const ang=i*tau/3+.2
  log(m,[sin(ang)*1.95,-.15,cos(ang)*1.95],[0,4.35,0],.095,{tint:0xe5ded1,top:.065,sides:7})
 }
 m.cord([[0,4.28,0],[0,2.25,0]],.016,brass,5)
 m.round('brass',brass,0,2.05,0,.04,.22,.14,8)
})

// 17. Wolfer's Deadfall Row: three tall notched spruce log deadfalls propped harmless with pine cones.
registerProp('south-deadfalls',(kit,pr)=>{
 const m=at(kit,pr)
 for(const [dx,dz,da,hi] of [[-2.2,.4,.25,1.45],[0,0,-.1,2.05],[2.2,-.5,.35,1.55]]){
  const q=m.at(dx,0,dz,da)
  log(q,[-1.5,.14,0],[1.5,.14,0],.16,{tint:grey[1],sides:7})
  log(q,[-1.45,.28,0],[1.35,hi,0],.2,{tint:peeled[0],end:0xdfc294,sides:8})
  for(const fx of [-.68,.68])for(const fz of [-.26,.26])log(q,[fx,-.1,fz],[fx,hi+.25,fz],.06,{tint:grey[2],sides:6})
  log(q,[.95,.14,0],[.95,hi-.15,0],.055,{tint:0xe4d2af,sides:6})
  q.round('bark',0x7a482a,.95,.28,.02,.2,.38,.09,8)
 }
})

// 18. Piano in the Alders: walnut upright on high cedar trestle skids with open lid & brass harp strings.
registerProp('south-alder-piano',(kit,pr)=>{
 const m=at(kit,pr)
 // High squared cedar logging skids lifting the parlour piano well above the alder ferns
 for(const fx of [-.95,.95]){
  m.box('oak',0x7a5c40,fx,-.12,0,.32,.46,3.1,.86)
  m.beam('oak',0x7a5c40,[fx,.18,1.45],[fx,.58,1.98],.28,.24)
 }
 for(const fz of [-.48,.48])m.box('oak',0x6b4e35,0,.32,fz,2.3,.24,.28,.84)
 // Rich walnut upright piano body standing tall atop the skids
 m.box('oak',0x462819,0,.56,0,1.82,1.56,.72,.88)
 m.box('oak',0x5c3621,0,1.38,.36,1.76,.18,.36,.92)
 m.box('plain',0xf7f1e1,0,1.56,.42,1.56,.05,.22,1)
 for(let i=-6;i<=6;i++)if(i%3)m.box('plain',0x181412,i*.1,1.61,.38,.045,.04,.12,.7)
 // Open propped top lid with brass harp bar & white sheet music page visible from the trail
 m.beam('oak',0x462819,[0,2.14,-.34],[0,2.58,.18],1.78,.08)
 m.box('brass',brass,0,2.12,0,1.45,.12,.38,.95)
 m.box('lime',0xf5eedb,0,1.72,.38,.56,.34,.04,1)
 m.box('brass',brass,-.64,1.74,.38,.08,.2,.08,.95)
 m.box('brass',brass,.64,1.74,.38,.08,.2,.08,.95)
})

// 19. Split-Cedar Maze: massive deeply-seated pink Shield granite boulder imprisoned in a cedar snake-rail spiral.
registerProp('south-boulder-jail',(kit,pr)=>{
 const m=at(kit,pr)
 boulder(m,0,.68,0,2.65,2.15,2.4,{seed:161,fine:2,moss:.08,tint:0xb88b84})
 boulder(m,-1.15,.15,.65,1.45,1.05,1.35,{seed:165,fine:2,moss:.12,tint:0xa97d76})
 boulder(m,1.1,.12,-.55,1.35,1.0,1.25,{seed:169,fine:2,moss:.1,tint:0xb0837c})
 const R=3.2,N=8
 for(let i=0;i<N;i++){
  if(i===0)continue
  const a0=i*tau/N-PI/8,a1=(i+1)*tau/N-PI/8
  const x0=sin(a0)*R,z0=cos(a0)*R,x1=sin(a1)*R,z1=cos(a1)*R
  for(const ry of [.32,.66,1.0,1.32])log(m,[x0,ry,z0],[x1,ry,z1],.065,{tint:grey[i%4],sides:6})
  log(m,[x0,-.15,z0],[x0,1.55,z0],.07,{tint:peeled[1],sides:6})
 }
})

// 20. Tamarack Whistle Bench: adzed ridge bench perched high on a granite ledge with a giant chained wooden horn.
registerProp('south-echo-bench',(kit,pr)=>{
 const m=at(kit,pr),y=pr._y??kit.ground(pr.x,pr.z)
 boulder(m,0,.32,-.25,3.1,1.55,2.35,{seed:171,fine:1,moss:.08,tint:0x8c867c})
 logBench(kit.b,pr.x,y+.74,pr.z,pr.a||0,2.25)
 log(m,[-1.4,-.1,0],[-1.4,2.55,0],.12,{tint:peeled[0],sides:7})
 m.tube('oak',0x92683c,[[-1.4,2.18,.12],[-1.4,2.36,-1.65]],t=>.09+.4*t*t,12)
 m.round('brass',brass,-1.4,2.18,.18,.1,.07,.07,8)
 m.cord([[-1.4,2.15,0],[-1.15,1.45,.05]],.018,iron,5)
})

// 21. Sandy Drift Arch: towering 4.1 m bleached red-pine root-knee arch collared in river cobbles.
registerProp('south-root-arch',(kit,pr)=>{
 const m=at(kit,pr),bleach=0xcfc6b6
 for(const fx of [-2.15,2.15]){
  for(let i=0;i<4;i++){
   const ang=i*1.55+.3
   boulder(m,fx+sin(ang)*.72,.08,cos(ang)*.68,.62,.38,.58,{seed:i+181,fine:1,moss:.03,tint:0xa59d90})
  }
 }
 m.tube('bark',bleach,[[-2.2,-.15,0],[-2.05,1.65,.1],[-1.35,3.25,-.05],[0,3.95,0],[1.35,3.25,.05],[2.05,1.65,-.1],[2.2,-.15,0]],t=>.28-.08*sin(PI*t),9)
 for(const f of sides){
  log(m,[f*2.05,.85,0],[f*2.95,-.05,.85],.14,{tint:bleach,sides:6})
  log(m,[f*2.05,.85,0],[f*2.85,-.05,-.75],.13,{tint:bleach,sides:6})
  log(m,[f*1.45,3.15,0],[f*2.15,3.85,.35],.09,{tint:bleach,sides:6})
 }
})

// 22. Ice-Saw Trestle: heavy timber frame on flat granite holding a gleaming 2.9 m steel ice-saw.
registerProp('south-ice-saw',(kit,pr)=>{
 const m=at(kit,pr)
 boulder(m,0,-.08,0,2.45,.44,1.65,{seed:191,fine:1,moss:.04,tint:0x8e887f})
 for(const fx of [-1.25,1.25]){
  log(m,[fx,.18,-.72],[fx,1.45,0],.1,{tint:peeled[1],sides:6})
  log(m,[fx,.18,.72],[fx,1.45,0],.1,{tint:peeled[2],sides:6})
 }
 log(m,[-1.55,1.42,0],[1.55,1.42,0],.12,{tint:peeled[0],sides:7})
 m.box('plain',0xc4ccd0,0,1.45,0,2.65,.42,.05,1)
 for(let i=-8;i<=8;i++)m.box('plain',0xdce4e8,i*.15,1.86,0,.07,.12,.04,1)
 m.beam('oak',0x7c5534,[1.35,1.66,0],[1.68,2.45,0],.08,.08)
 m.beam('oak',0x7c5534,[1.42,2.42,-.38],[1.42,2.42,.38],.07,.07)
})

// 23. Lonely Bay Boathook: split granite cleft gripping a 3.85 m upright ash pike-pole, hook & brass ring.
registerProp('south-boathook',(kit,pr)=>{
 const m=at(kit,pr)
 boulder(m,-1.18,.58,0,1.45,1.1,1.45,{seed:201,fine:2,moss:.12,tint:0x857f76})
 boulder(m,1.2,.55,.1,1.42,1.05,1.4,{seed:207,fine:2,moss:.1,tint:0x7c766d})
 // 3.85 m ash pike-pole mast so the hook and gleaming brass ring frame cleanly in both far & close shots
 log(m,[0,.1,0],[.14,3.85,0],.095,{tint:0xd7c199,top:.065,sides:8})
 m.beam('plain',iron,[.14,3.75,0],[.18,4.28,0],.055,.055)
 m.beam('plain',iron,[.14,3.82,0],[.68,3.55,0],.05,.05)
 m.tube('brass',brass,[[.58,3.55,0],[.82,3.18,0],[.58,2.82,0],[.34,3.18,0],[.58,3.55,0]],.055,8)
})

// 24. Channel Skiff Ribs: 5.2 m white-oak keel & 14 tall steam-bent ribs raised on boatbuilder's stocks.
registerProp('south-skiff-ribs',(kit,pr)=>{
 const m=at(kit,pr),oakc=0xd4b684
 boulder(m,0,.02,0,3.1,.55,1.95,{seed:211,fine:1,moss:.04,tint:0x968f84})
 // Stout timber boatbuilder's stocks lifting the keel well above meadow grass
 for(const fx of [-1.75,0,1.75])m.box('oak',0x6c5136,fx,-.08,0,.38,.95,1.35,.84)
 m.box('oak',0x8a6944,0,.82,0,4.8,.2,.24,.88)
 m.beam('oak',0x8a6944,[-2.35,.86,0],[-2.75,2.05,0],.16,.18)
 m.box('oak',0x8a6944,2.38,.86,0,.16,1.12,1.28,.88)
 for(let i=0;i<7;i++){
  const rx=-1.8+i*.6,w=.58+.64*sin(PI*(i+1)/8)
  for(const f of sides){
   m.tube('oak',oakc,[[rx,.92,0],[rx,1.02,f*w*.75],[rx,1.95,f*w]],.06,6)
  }
 }
 for(const f of sides)m.tube('oak',0x9a784e,[[-2.65,1.98,0],[0,1.92,f*1.22],[2.38,1.96,f*.64]],.05,6)
})

// 25. Granite Bake Oven: 2.8 m domed clay-and-granite shanty bread oven with arched iron door & glow.
registerProp('south-bake-oven',(kit,pr)=>{
 const m=at(kit,pr),y=pr._y??kit.ground(pr.x,pr.z)
 m.box('stone',0x847d72,0,-.06,0,2.75,1.05,2.55,.86)
 m.round('lime',0xbca88e,0,.98,0,1.32,1.38,.52,14)
 m.round('lime',0xb49f84,0,2.28,0,.54,.24,.15,10)
 m.box('stone',0x777167,0,1.85,-.85,.56,1.15,.56,.84)
 m.box('plain',0x1c1715,0,1.02,1.18,.86,.68,.28,.7)
 m.effect('ember',0,1.14,1.28,.48,.22)
 m.box('plain',iron,.68,1.02,1.38,.62,.64,.06,.82)
 kit.lights.push({x:pr.x,y:y+1.25,z:pr.z+1.5,colour:0xff8f3d,power:11,on:()=>true})
})

// 26. Whitefish Salt Barrel: twin Shield boulders & giant stencilled cedar cask perched atop a granite whaleback.
registerProp('south-salt-cask',(kit,pr)=>{
 const m=at(kit,pr)
 // Raised Shield granite whaleback ledge lifting the pinched salt cask cleanly over meadow shrubs
 boulder(m,0,.28,0,3.7,1.48,2.6,{seed:219,fine:1,moss:.12,tint:0x868178})
 boulder(m,-1.45,1.05,0,1.65,1.78,1.65,{seed:221,fine:2,moss:.2,tint:0x767268})
 boulder(m,1.48,1.02,-.1,1.62,1.74,1.62,{seed:227,fine:2,moss:.22,tint:0x6f6b62})
 m.round('oak',0x8b6742,0,.72,0,.78,1.55,.72,14)
 for(const ry of [.92,1.48,2.04])m.round('plain',iron,0,ry,0,.82,.07,.82,14)
 m.box('lime',0xe8e0cc,0,1.38,.76,.74,.42,.04,.95)
})

// 27. Lantern-Perch Point: 5.4 m guyed peeled-spruce ridge spar with pulley & hanging storm-lantern cage.
registerProp('south-beacon-spar',(kit,pr)=>{
 const m=at(kit,pr),y=pr._y??kit.ground(pr.x,pr.z)
 boulder(m,0,.12,0,1.65,.55,1.55,{seed:231,fine:1,moss:.08,tint:0x868077})
 log(m,[0,.1,0],[0,5.4,0],.14,{tint:peeled[0],top:.08,sides:8})
 log(m,[0,5.0,0],[1.2,5.18,0],.085,{tint:peeled[1],sides:6})
 for(let i=0;i<3;i++){
  const ang=i*tau/3+.4
  m.cord([[0,4.25,0],[sin(ang)*2.6,.1,cos(ang)*2.6]],.016,iron,4)
 }
 m.cord([[1.1,5.12,0],[1.1,3.72,0]],.02,0x8d7b5e,5)
 m.cord([[.15,5.0,0],[.22,1.0,0]],.02,0x8d7b5e,5)
 m.round('plain',iron,1.1,3.12,0,.42,.64,.34,10)
 m.lamp(1.1,3.44,0,1.15,{glow:5.0})
 kit.lights.push({x:pr.x+1.1,y:y+3.5,z:pr.z,colour:0xffb866,power:16,on:g=>(g.day??1)<.78})
})

// 28. Blue-Heron Point: woven cedar blind facing a 5.2 m silver pine snag with a sculpted blue heron.
registerProp('south-heron-snag',(kit,pr)=>{
 const m=at(kit,pr),snag=0xc6bfb4
 for(const fx of [-1.45,0,1.45])log(m,[fx,-.15,1.2],[fx,1.48,1.2],.07,{tint:grey[1],sides:6})
 for(const ry of [.35,.72,1.08,1.38])log(m,[-1.55,ry,1.2],[1.55,ry,1.2],.055,{tint:0x4f6841,sides:5})
 m.tube('bark',snag,[[0,-.2,-1.6],[-.25,2.4,-1.8],[.15,4.9,-1.7]],t=>.26*(1-.62*t),8)
 log(m,[-.12,3.4,-1.75],[1.45,4.25,-1.65],.09,{tint:snag,sides:6})
 log(m,[0,4.1,-1.72],[-1.25,4.75,-1.85],.075,{tint:snag,sides:6})
 m.round('plain',0x587185,1.25,4.42,-1.65,.14,.46,.1,8)
 m.tube('plain',0x6b8498,[[1.25,4.82,-1.65],[1.32,5.28,-1.55]],.055,6)
 m.beam('plain',0xc9a84c,[1.32,5.28,-1.55],[1.62,5.22,-1.48],.035,.035)
})

// 29. Cedar Canoe Crib: tall 2.3 m notched cedar crotch rack holding an overturned birchbark canoe.
registerProp('south-canoe-crib',(kit,pr)=>{
 const m=at(kit,pr),y=pr._y??kit.ground(pr.x,pr.z)
 for(const fx of [-1.45,1.45])for(const fz of [-.65,.65]){
  log(m,[fx,-.18,fz],[fx,1.72,fz],.11,{tint:grey[1],sides:7})
 }
 for(const fx of [-1.45,1.45])log(m,[fx,1.62,-.85],[fx,1.62,.85],.095,{tint:grey[0],sides:6})
 const c=kit.b.at(pr.x,y+1.72,pr.z,(pr.a||0)+PI/2)
 barkCanoe(c,{L:4.9,B:.98,D:.44,bark:0xdcc08e,end:0x8f3a2b})
 paddle(m.at(-1.8,.05,.85,.35),{L:1.65})
})

// 30. White-Quartz Cut: deeply-seated dark Shield bedrock trench split by a jagged diagonal white quartz seam.
registerProp('south-quartz-cut',(kit,pr)=>{
 const m=at(kit,pr)
 // Broad deeply-rooted dark Shield rock trench walls flanking the diagonal vein
 boulder(m,-1.75,.18,-.35,1.85,1.05,1.75,{seed:241,fine:2,moss:.08,tint:0x4a4847})
 boulder(m,-2.8,-.05,-.1,1.25,.68,1.35,{seed:243,fine:2,moss:.12,tint:0x54514e})
 boulder(m,1.82,.16,.38,1.82,1.02,1.7,{seed:247,fine:2,moss:.06,tint:0x454342})
 boulder(m,2.85,-.08,.15,1.22,.64,1.3,{seed:249,fine:2,moss:.1,tint:0x524f4c})
 // Jagged diagonal crystalline milky-white quartz vein & slanted crystal ribs cutting right through bedrock
 for(const [qx,qz,h,w,dx,dz] of [
  [-1.9,-.55,1.25,.52,-.22,.14],[-1.15,-.32,1.75,.64,.18,-.1],[-.35,-.08,2.15,.72,-.14,.18],
  [.45,.15,1.92,.66,.22,-.12],[1.22,.38,1.52,.58,-.18,.12],[1.95,.6,1.08,.48,.16,-.08]
 ]){
  m.beam('lime',0xf2efe8,[qx,-.22,qz],[qx+dx,h,qz+dz],w,w*.68)
 }
 // Neat stacked pyramid of brass-glinting sulphide assay cobbles beside the cut
 for(let i=0;i<5;i++){
  const ang=i*tau/5
  boulder(m,1.75+sin(ang)*.42,.12,-1.35+cos(ang)*.42,.4,.28,.36,{seed:255+i,fine:1,moss:0,tint:0x8b7e58})
 }
 m.round('brass',brass,1.75,.4,-1.35,.22,.24,.14,7)
})

// 31. Mile-Stone Argument: 2.15 m dressed granite highway obelisk milestone between the two rival signs.
registerProp('south-milestone',(kit,pr)=>{
 const m=at(kit,pr)
 boulder(m,0,-.08,0,1.25,.42,1.15,{seed:261,fine:1,moss:.14,tint:0x7d7870})
 m.box('stone',0x9b948a,0,.22,0,.74,1.55,.52,.9)
 m.box('lime',0xe8e2d5,0,1.55,0,.78,.36,.56,.96)
 m.round('stone',0xa8a196,0,1.9,0,.38,.28,.08,6)
 m.box('plain',iron,0,1.12,.27,.46,.28,.04,.85)
})

// 32. Beaver-Cut Clearing: 4.8 m woven beaver timber lodge/dam & freshly-chewed hourglass birch trunks.
registerProp('south-beaver-work',(kit,pr)=>{
 const m=at(kit,pr)
 boulder(m,0,.52,-.3,2.95,1.75,2.55,{seed:271,fine:2,moss:.18,tint:0x5b4a3a})
 // Crisscrossing stripped white-birch & alder sticks woven across the beaver mound
 for(let i=0;i<14;i++){
  const ang=i*tau/14+.2,r=2.15
  log(m,[sin(ang)*r,-.05,cos(ang)*r-.3],[sin(ang+.9)*.5,1.45+(i%3)*.22,cos(ang+.9)*.5-.3],.07,{tint:i%2?0xdccdb3:grey[1],sides:6})
 }
 // Three freshly-gnawed hourglass birch trunks with pale conical pencil-point bites
 for(const [sx,sz,h] of [[-2.1,1.0,1.35],[2.0,.85,1.55],[-.6,1.65,1.15]]){
  m.round('bark',0xe6dfd3,sx,-.1,sz,.22,.55,.11,9)
  m.round('oak',0xe6cfa0,sx,.42,sz,.11,.35,.2,9)
  m.round('bark',0xe6dfd3,sx,.75,sz,.2,h-.75,.18,9)
  m.round('oak',0xdfc492,sx,-.04,sz,.52,.08,.48,9)
 }
})

// 33. Choir Cove Echo Wall: 4.0 m pale granite sounding-cliff & cedar choir-chime frame overlooking the cove.
registerProp('south-echo-cliff',(kit,pr)=>{
 const m=at(kit,pr),verdigris=0x558470
 boulder(m,-2.15,.95,-.8,2.45,2.95,2.15,{seed:281,fine:2,moss:.12,tint:0x9e978c})
 boulder(m,2.25,.92,-.9,2.35,2.85,2.05,{seed:287,fine:2,moss:.14,tint:0x948d82})
 // Tall weathered cedar choir-chime gallows framing the open cove water right between the rocks
 for(const fx of [-1.25,1.25])log(m,[fx,-.15,0],[fx,3.25,0],.12,{tint:grey[0],sides:7})
 log(m,[-1.55,3.15,0],[1.55,3.15,0],.11,{tint:grey[1],sides:7})
 // Three graduated verdigris-bronze choir bells hanging cleanly against the water
 for(const [bx,r,h] of [[-.62,.28,.48],[0,.36,.62],[.62,.24,.42]]){
  m.cord([[bx,3.12,0],[bx,2.45,0]],.018,iron,4)
  m.round('plain',verdigris,bx,2.45-h,0,r,h,r*.45,10)
  m.round('brass',brass,bx,2.35-h,0,.06,.12,.06,7)
 }
})

// 34. Marsh Hay-Rack: 2.85 m slatted oak V-frame hay-crib on skids overflowing with golden marsh hay.
registerProp('south-hay-rack',(kit,pr)=>{
 const m=at(kit,pr)
 for(const fx of [-1.55,1.55])m.box('oak',0x6c4f34,fx,-.08,0,.22,.24,2.25,.84)
 // Corner posts & slatted V-frame manger crib
 for(const fx of [-1.45,1.45]){
  log(m,[fx,.08,-.65],[fx,2.55,-1.05],.095,{tint:grey[1],sides:6})
  log(m,[fx,.08,.65],[fx,2.55,1.05],.095,{tint:grey[1],sides:6})
  log(m,[fx,1.1,-.82],[fx,1.1,.82],.08,{tint:grey[0],sides:6})
 }
 for(const [y,z] of [[1.15,-.82],[1.8,-.94],[2.42,-1.02],[1.15,.82],[1.8,.94],[2.42,1.02]]){
  log(m,[-1.55,y,z],[1.55,y,z],.065,{tint:peeled[1],sides:6})
 }
 for(let i=-4;i<=4;i++){
  log(m,[i*.32,1.1,-.82],[i*.32,2.45,-1.02],.04,{tint:peeled[2],sides:5})
  log(m,[i*.32,1.1,.82],[i*.32,2.45,1.02],.04,{tint:peeled[2],sides:5})
 }
 // Tall bright golden marsh-hay mound heaped high inside & spilling over the crib rails
 m.round('lime',0xd4b65c,0,1.05,0,1.38,1.58,.78,12)
 m.round('lime',0xc6a54c,-.65,1.12,.1,.88,1.22,.52,10)
 m.round('lime',0xdec26a,.65,1.12,-.1,.88,1.22,.52,10)
})

// 36. Blueberry Bald: broad 5.8 m warm pink Shield granite whaleback dome carpeted in wild blueberries & lichen.
registerProp('south-berry-dome',(kit,pr)=>{
 const m=at(kit,pr)
 boulder(m,0,.55,-.2,4.2,2.25,3.5,{seed:291,fine:2,moss:.08,tint:0xc1968d})
 boulder(m,-2.25,.12,.4,1.95,1.25,1.85,{seed:295,fine:2,moss:.12,tint:0xb68a82})
 boulder(m,2.28,.15,-.4,1.92,1.28,1.82,{seed:299,fine:2,moss:.1,tint:0xbd9188})
 // Bright clusters of wild indigo-blue berries & pale sunlit lichen seated right on the pink rock crown
 for(let i=0;i<11;i++){
  const ang=i*tau/11+.3,r=.65+(i%3)*.55
  const bx=sin(ang)*r,bz=cos(ang)*r-.2,by=1.22-.16*r
  m.round('moss',0x3d5c35,bx,by,bz,.42,.26,.22,7)
  for(let b=0;b<3;b++){
   m.round('plain',0x384d85,bx+sin(ang+b)*.18,by+.16,bz+cos(ang+b)*.18,.08,.11,.06,6)
  }
 }
})

// 37. Pine Saw-Pit: tall 2.6 m timber-cribbed saw trestle with 5.2 m white-pine baulk & gleaming vertical whipsaw.
registerProp('south-saw-pit',(kit,pr)=>{
 const m=at(kit,pr)
 // Dark cribbed pit framing & tall notched timber stringer bents
 m.box('plain',0x251e18,0,-.06,0,4.2,.14,1.8,.7)
 for(const fx of [-1.75,1.75]){
  for(const fz of [-.95,.95])log(m,[fx,-.15,fz],[fx,1.78,fz],.13,{tint:grey[0],sides:7})
  log(m,[fx,1.72,-1.15],[fx,1.72,1.15],.12,{tint:grey[1],sides:7})
 }
 for(const fz of [-.68,.68])log(m,[-2.35,1.78,fz],[2.35,1.78,fz],.11,{tint:peeled[1],sides:7})
 // Massive 5.2 m peeled heart-pine baulk log clamped high on the trestle with iron saw-dogs
 log(m,[-2.6,2.08,0],[2.6,2.08,0],.34,{tint:0xdfc28e,end:0xeed7ac,sides:10})
 for(const fx of [-1.6,1.6])m.box('plain',iron,fx,1.82,.32,.14,.42,.08,.85)
 // Gleaming 2.1 m vertical steel whipsaw blade & wooden top tiller handle standing proud right in the kerf
 m.box('plain',0xcad4d9,0,.95,0,.38,1.95,.04,1)
 m.beam('oak',0x7a5434,[-.52,2.92,0],[.52,2.92,0],.08,.08)
 m.box('oak',0x7a5434,0,2.78,0,.14,.28,.12,.85)
})

// Helpers for animated quiet-stretch centerpieces (chained cleanly onto kit.turn)
const doingAge=(kit,id)=>(kit.g?.w?.time??0)-(kit.g?.w?.province?.sites?.state?.[kit.site.id+'.'+id+'.at']??-100)
const onTurn=(kit,fn)=>{const prev=kit.turn;kit.turn=env=>{prev?.(env);fn(env)}}

// Helper: true smooth sphere built with multi-ring Mason.tube profile along Y
function sphere(b,mat,col,cx,cy,cz,r,segs=10){
 const pts=[]
 for(let i=0;i<=8;i++){const u=i/8;pts.push([cx,cy-r+2*r*u,cz])}
 b.tube(mat,col,pts,t=>max(.012,r*sin(t*PI)),segs)
}

// 38. Camp-Cook’s Fog Gong: 5.0 m peeled-cedar tripod with hanging solid 1.65 m cast-iron frying pan & swinging mallet.
registerProp('south-fog-gong',(kit,pr)=>{
 const m=at(kit,pr),panCol=0x232221,rimCol=0x3a3634,red=0xa23626
 // Three granite shore boulders anchoring stout peeled-cedar tripod legs up to a 4.85 m apex
 for(let i=0;i<3;i++){
  const ang=i*tau/3+.52,rx=sin(ang)*2.15,rz=cos(ang)*2.15
  boulder(m,rx,-.04,rz,.95,.58,.88,{seed:301+i,fine:1,moss:.08,tint:0x8a8278})
  log(m,[rx,-.35,rz],[0,4.85,0],.14,{tint:peeled[i%3],top:.1,sides:8})
 }
 // Iron apex collar, low tie-pole & hanging red storm lantern on east bracket
 m.round('plain',iron,0,4.68,0,.32,.28,.22,10)
 log(m,[-1.55,1.2,.85],[1.55,1.2,.85],.07,{tint:grey[1],sides:6})
 log(m,[0,3.95,0],[1.65,4.05,.2],.08,{tint:grey[0],sides:6})
 m.cord([[1.48,4.02,.18],[1.48,3.25,.18]],.016,iron,4)
 m.round('plain',red,1.48,3.2,.18,.2,.14,.06,8)
 m.lamp(1.48,2.98,.18,.68,{glow:3.8})
 const lp=m.point(1.48,2.98,.18)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb05c,power:13,on:g=>(g.day??1)<.75})
 // Solid cast-iron giant frying pan (built with 16-sided solid face + raised flared skillet rim + forged iron handle)
 function drawPan(b){
  b.cord([[0,0,0],[0,-1.42,0]],.034,iron,6)
  b.round('plain',iron,0,-1.55,0,.14,.22,.12,8)
  const cy=-2.42,R=.86,N=16
  // Solid cast-iron pan bottom (front & back faces) and flared skillet sidewall
  for(let i=0;i<N;i++){
   const a0=i*tau/N,a1=(i+1)*tau/N
   const x0=sin(a0)*R,y0=cy+cos(a0)*R,x1=sin(a1)*R,y1=cy+cos(a1)*R
   const rx0=sin(a0)*(R+.09),ry0=cy+cos(a0)*(R+.09),rx1=sin(a1)*(R+.09),ry1=cy+cos(a1)*(R+.09)
   b.face('plain',panCol,[0,cy,.06],[x0,y0,.06],[x1,y1,.06],[0,cy,.06],.85)
   b.face('plain',0x1b1a19,[0,cy,-.06],[x1,y1,-.06],[x0,y0,-.06],[0,cy,-.06],.8)
   b.face('plain',rimCol,[x0,y0,-.06],[x1,y1,-.06],[rx1,ry1,.18],[rx0,ry0,.18],.9)
   b.face('plain',0x2c2a29,[rx0,ry0,.18],[rx1,ry1,.18],[x1,y1,.06],[x0,y0,.06],.85)
  }
  // Bright hammered brass striker bullseye & long forged skillet handle jutting down-left
  b.box('brass',brass,0,cy-.11,.08,.22,.22,.05,1)
  b.beam('plain',iron,[0,cy,0],[-.92,cy-1.18,.04],.13,.06)
  b.beam('plain',rimCol,[-.86,cy-1.1,.04],[-1.05,cy-1.35,.04],.18,.06)
 }
 // Swinging cedar-burl striker mallet suspended beside the pan
 function drawMallet(b){
  b.cord([[0,0,0],[0,-1.85,0]],.022,0x857458,5)
  b.beam('oak',peeled[0],[0,-1.85,-.36],[0,-1.85,.36],.17,.17)
  b.beam('oak',0x6e4e34,[0,-1.85,.2],[0,-1.85,.42],.21,.21)
 }
 const part=kit.moving||kit.part
 if(!part){drawPan(m.at(0,4.6,0));drawMallet(m.at(.98,4.15,.55));return}
 const pan=part(drawPan,...m.point(0,4.6,0),m.a)
 const mallet=part(drawMallet,...m.point(.98,4.15,.55),m.a)
 onTurn(kit,({g})=>{
  const t=g.w.time,e=max(0,doingAge(kit,'bang-gong')),kick=e<9?exp(-e*.38):0
  pan.rotation.x=.05*sin(t*1.1)+kick*.46*sin(e*5.4)
  pan.rotation.z=.04*cos(t*.8)+kick*.18*sin(e*3.8)
  mallet.rotation.z=.08*sin(t*1.4)-kick*.65*sin(min(PI,e*8))
 })
})

// 39. Decoy Committee: 4.1 m cedar arch over cranked driftwood lectern & 7 sculpted nodding wooden ducks (Chairman in brass top hat).
registerProp('south-decoy-board',(kit,pr)=>{
 const m=at(kit,pr),red=0xa83226,teal=0x2c6e68,green=0x245e3a,buff=0xd9d2c3,wood=0x6b4f38
 // Deeply grounded stone-cribbed circular timber dais so downhill shore slope never leaves a gap underneath
 m.round('stone',0x7d766d,0,-1.15,0,2.28,1.2,2.16,12)
 m.round('oak',wood,0,.02,0,2.2,.2,2.2,12)
 for(let i=0;i<8;i++){
  const ang=i*tau/8+.2
  boulder(m,sin(ang)*2.15,-.32,cos(ang)*1.95,.9,.55,.82,{seed:311+i,fine:1,moss:.05,tint:0x8e867c})
 }
 // Tall weathered cedar gallows arch framing the lectern & hanging red lantern
 for(const fx of [-2.05,2.05])log(m,[fx,-.65,-.55],[fx,3.95,-.55],.13,{tint:grey[0],sides:7})
 log(m,[-2.35,3.88,-.55],[2.35,3.88,-.55],.12,{tint:grey[1],sides:7})
 for(const fx of [-1.45,1.45])log(m,[fx*1.4,3.1,-.55],[fx*.9,3.88,-.55],.075,{tint:grey[2],sides:6})
 m.cord([[0,3.85,-.55],[0,3.12,-.55]],.018,iron,4)
 m.round('plain',red,0,3.08,-.55,.24,.16,.06,8)
 m.lamp(0,2.85,-.55,.72,{glow:4.0})
 const lp=m.point(0,2.85,-.55)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xff8f52,power:12,on:g=>(g.day??1)<.75})
 // Central driftwood lectern & crank axle box
 log(m,[0,.15,0],[0,1.28,0],.16,{tint:grey[0],sides:8})
 m.box('oak',0x7d5d42,0,1.24,.05,.96,.14,.7,.85)
 m.box('plain',iron,0,.78,.28,.22,.22,.26,.8)
 // Sculpted painted wooden decoy duck (plump tapered body, upturned tail, curved neck, spherical head, flat orange bill)
 function duckMesh(b,bodyCol,headCol,wingCol,scale=1,hat=false){
  const s=scale
  b.tube('plain',iron,[[0,0,0],[0,.46*s,0]],.026,6)
  // Plump horizontal duck body curving from upturned tail (-Z) to rounded breast (+Z)
  b.tube('plain',bodyCol,[[0,.62*s,-.38*s],[0,.52*s,-.2*s],[0,.48*s,0],[0,.52*s,.22*s],[0,.58*s,.34*s]],t=>max(.03*s,.21*s*sin(t*PI)),10)
  // Painted folded wing panels hugging both flanks
  for(const f of sides)b.beam('plain',wingCol,[f*.15*s,.52*s,-.16*s],[f*.16*s,.5*s,.14*s],.07*s,.12*s)
  // Curved neck & round painted duck head
  b.tube('plain',headCol,[[0,.55*s,.2*s],[0,.74*s,.25*s],[0,.84*s,.26*s]],t=>(.1-.03*t)*s,8)
  sphere(b,'plain',headCol,0,.86*s,.26*s,.12*s,9)
  // Flat bright orange-yellow carved duck bill
  b.beam('plain',0xe29e2a,[0,.84*s,.34*s],[0,.81*s,.52*s],.09*s,.045*s)
  if(hat){
   // Crooked shiny brass top hat (flat circular brim + tall stovepipe crown!)
   b.round('brass',brass,0,.97*s,.26*s,.22*s,.035*s,.22*s,12)
   b.round('brass',0xc89830,0,1.0*s,.26*s,.13*s,.26*s,.15*s,12)
   b.round('plain',0x2a2420,0,1.0*s,.26*s,.135*s,.045*s,.138*s,12)
  }
 }
 function crankWheel(b){
  b.round('plain',iron,0,0,0,.24,.06,.24,10)
  b.beam('oak',peeled[0],[0,0,0],[0,.22,.22],.05,.05)
 }
 const seatRing=[
  [-1.52,.42,0x7d6245,green,0x4a3b2c],[-1.12,1.18,teal,0x1d403c,0x1f4f4a],[-.44,1.62,0x6e543e,green,0x3f2f22],
  [.44,1.62,buff,0x232629,0x55585c],[1.12,1.18,teal,green,0x1f4f4a],[1.52,.42,0x7d6245,0x245e3a,0x4a3b2c]
 ]
 const part=kit.moving||kit.part
 if(!part){
  duckMesh(m.at(0,1.34,0),red,0x7e2018,0x6a1c15,1.5,true)
  for(const [dx,dz,bc,hc,wc] of seatRing)duckMesh(m.at(dx,.22,dz),bc,hc,wc,1.12,false)
  crankWheel(m.at(0,.84,.48))
  return
 }
 const chairman=part(b=>duckMesh(b,red,0x7e2018,0x6a1c15,1.5,true),...m.point(0,1.34,0),m.a)
 const crank=part(crankWheel,...m.point(0,.84,.48),m.a)
 const ducks=seatRing.map(([dx,dz,bc,hc,wc])=>part(b=>duckMesh(b,bc,hc,wc,1.12,false),...m.point(dx,.22,dz),m.a+Math.atan2(-dx,-dz)))
 onTurn(kit,({g})=>{
  const t=g.w.time,e=max(0,doingAge(kit,'crank-ducks')),kick=e<8?exp(-e*.34):0
  crank.rotation.z=t*.3+kick*24
  chairman.rotation.y=m.a+.22*sin(t*.7)+(e<6?min(1,e/2.4)*tau:0)
  chairman.rotation.x=.06*sin(t*1.2)+kick*.35*sin(e*4.8)
  for(let i=0;i<ducks.length;i++){
   ducks[i].rotation.x=.06*sin(t*1.5+i*.7)+kick*.46*sin(e*6.2-i*.65)
  }
 })
})

// 40. Net-Float Chime: 5.4 m bleached driftwood root arch hung with 11 spherical sea-green, amber & cobalt glass floats.
registerProp('south-float-chime',(kit,pr)=>{
 const m=at(kit,pr),drift=0xc8bfb0,drift2=0xb3aa9b
 for(const fx of [-2.45,2.45])boulder(m,fx,.04,0,1.15,.65,1.05,{seed:331+(fx>0?1:0),fine:1,moss:.06,tint:0x8c867e})
 // Two sweeping bleached white-pine root trunks curving cleanly into a 5.4 m arch
 m.tube('bark',drift,[[-2.45,-.25,0],[-2.35,1.9,.08],[-1.75,3.85,.04],[-.65,5.05,0],[.35,5.35,0]],t=>.24*(1-.52*t),10)
 m.tube('bark',drift2,[[2.45,-.25,0],[2.35,1.9,-.08],[1.75,3.85,-.04],[.65,5.05,0],[-.35,5.35,0]],t=>.24*(1-.52*t),10)
 // Cross-stay pole & central brass storm lantern beneath the arch peak
 log(m,[-2.1,3.7,0],[2.1,3.7,0],.075,{tint:drift,sides:7})
 m.cord([[0,5.2,0],[0,4.35,0]],.018,iron,4)
 m.round('brass',brass,0,4.32,0,.2,.14,.06,8)
 m.lamp(0,4.08,0,.85,{glow:4.8})
 const lp=m.point(0,4.08,0)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffe2a6,power:16,on:g=>((g.day??1)<.75?1:.35)+max(0,1-max(0,doingAge(kit,'chime-floats'))/8)*.8})
 // Eleven graded spherical hand-blown glass floats in sea-green, amber & cobalt wrapped in hemp rings
 const palette=[0x49b597,0xe3a142,0x3772b8,0x67c4a6,0xd98a36,0x49b597,0x3b7ec9,0xe3a142,0x58bd9f,0x3772b8,0xd98a36]
 const part=kit.moving||kit.part
 const floats=[]
 for(let i=0;i<11;i++){
  const u=(i-5)/5,fx=u*1.92,archY=3.68,drop=.55+.85*(1-Math.abs(u))+.12*(i%2),rad=.18+.055*(1-Math.abs(u)),col=palette[i]
  const drawFloat=b=>{
   b.cord([[0,0,0],[0,-drop,0]],.014,0x94846b,4)
   sphere(b,'plain',col,0,-drop-rad,0,rad,10)
   // Criss-cross hemp net bands hugging the glass sphere
   b.tube('plain',0x8c7b60,[[-rad*1.04,-drop-rad,0],[rad*1.04,-drop-rad,0]],.018,6)
   b.tube('plain',0x8c7b60,[[0,-drop-rad,-rad*1.04],[0,-drop-rad,rad*1.04]],.018,6)
  }
  if(!part){drawFloat(m.at(fx,archY,0));continue}
  floats.push(part(drawFloat,...m.point(fx,archY,0),m.a))
 }
 if(part){
  onTurn(kit,({g})=>{
   const t=g.w.time,e=max(0,doingAge(kit,'chime-floats')),kick=e<9?exp(-e*.32):0
   for(let i=0;i<floats.length;i++){
    const wave=sin(e*7.2-i*.58)
    floats[i].rotation.z=.08*sin(t*1.4+i*.55)+kick*.44*wave
    floats[i].rotation.x=.05*cos(t*1.1+i*.4)+kick*.22*cos(e*5.4-i*.45)
   }
  })
 }
})

// 41. Up-Ended Skiff Sundial: 5.6 m red-and-white wooden skiff planted vertically nose-up in 12 whitewashed dial stones.
registerProp('south-upright-skiff',(kit,pr)=>{
 const m=at(kit,pr),red=0x9e3226,cream=0xe9e1cf,cedar=0x7c5a3c,interior=0x4a3829,white=0xdcd8ce
 // Twelve whitewashed granite sundial stones forming a 2.5 m clock-face ring around the upright skiff
 for(let i=0;i<12;i++){
  const ang=i*tau/12,r=2.35
  boulder(m,sin(ang)*r,.02,cos(ang)*r,.56,.34,.52,{seed:351+i,fine:1,moss:.01,tint:white})
  if(i%3===0)m.box('plain',iron,sin(ang)*r,.28,cos(ang)*r,.1,.26,.1,.8)
 }
 boulder(m,0,.15,0,1.65,.62,1.45,{seed:365,fine:1,moss:.03,tint:0x8e867c})
 // Vertical skiff hull with real boat cross-section: flat open cockpit facing +Z, curved red clinker back & pointed stem
 const levels=[[0,.86,.55],[1.3,.92,.58],[2.6,.8,.5],[3.9,.54,.36],[4.85,.24,.18],[5.42,.04,.04]]
 for(let i=0;i<levels.length-1;i++){
  const [y0,w0,d0]=levels[i],[y1,w1,d1]=levels[i+1]
  // Back red curved hull planking (two angled bilge strakes + keel)
  for(const f of sides){
   m.face('plain',red,[0,y0,-d0],[f*w0*.65,y0,-d0*.68],[f*w1*.65,y1,-d1*.68],[0,y1,-d1],.88)
   m.face('plain',red,[f*w0*.65,y0,-d0*.68],[f*w0,y0,.18],[f*w1,y1,.18],[f*w1*.65,y1,-d1*.68],.86)
   // Bright cream sheer-strake & cedar gunwale edging along the open cockpit
   m.beam('plain',cream,[f*w0,y0,.12],[f*w1,y1,.12],.14,.1)
   m.beam('oak',cedar,[f*w0,y0,.22],[f*w1,y1,.22],.09,.09)
  }
  // Dark interior floorboard cavity facing +Z so you look straight into the open skiff!
  m.face('oak',interior,[-w0*.82,y0,-.08],[w0*.82,y0,-.08],[w1*.82,y1,-.08],[-w1*.82,y1,-.08],.78)
 }
 // Horizontal cedar bench thwarts & wooden ribs clearly visible inside the open upright boat
 for(const [ty,tw] of [[1.15,1.55],[2.35,1.42],[3.55,1.02],[4.45,.52]]){
  m.box('oak',0xa67e52,0,ty,.08,tw,.14,.32,.9)
 }
 // Keel spine & gleaming brass stem cap at the very top
 m.beam('oak',cedar,[0,.2,-.58],[0,5.42,-.04],.08,.12)
 m.round('brass',brass,0,5.42,.02,.15,.28,.02,10)
 // Hanging brass stem bell bracket & crossed ash semaphore oars (moving!)
 m.beam('plain',iron,[0,4.55,.15],[0,4.55,.72],.055,.055)
 function drawOar(side){
  return b=>{
   b.beam('oak',0xd8be92,[0,0,0],[side*2.35,0,0],.075,.075)
   b.box('plain',red,side*1.92,0,0,.92,.26,.04,.9)
   b.box('plain',cream,side*1.58,0,0,.18,.26,.05,.9)
  }
 }
 function drawBell(b){
  b.cord([[0,0,0],[0,-.32,0]],.016,iron,4)
  b.round('brass',brass,0,-.56,0,.22,.28,.12,10)
 }
 const part=kit.moving||kit.part
 if(!part){
  drawOar(-1)(m.at(-.48,3.15,.22));drawOar(1)(m.at(.48,3.15,.22));drawBell(m.at(0,4.52,.68))
  return
 }
 const leftOar=part(drawOar(-1),...m.point(-.48,3.15,.22),m.a)
 const rightOar=part(drawOar(1),...m.point(.48,3.15,.22),m.a)
 const bell=part(drawBell,...m.point(0,4.52,.68),m.a)
 onTurn(kit,({g})=>{
  const t=g.w.time,e=max(0,doingAge(kit,'ring-sundial')),kick=e<8?exp(-e*.38):0
  const salute=.12*sin(t*.9)+kick*.58*sin(e*4.2)
  leftOar.rotation.z=.22+salute
  rightOar.rotation.z=-.22-salute
  bell.rotation.x=.08*sin(t*1.6)+kick*.65*sin(e*9.5)
 })
})

// 42. Township Weather Stone: 4.8 m grand red timber A-frame gallows & shingled hood holding a swinging granite boulder.
registerProp('south-weather-stone',(kit,pr)=>{
 const m=at(kit,pr),red=0x9c3224,trim=0xe5dcc8,roof=[0x5f4e3f,0x6d5b49,0x524438]
 // Heavy timber sill timbers & mortised red-painted A-frame posts
 for(const fx of [-1.85,1.85]){
  m.box('oak',0x4c3a2b,fx,-.14,0,.38,.34,2.15,.85)
  log(m,[fx,.08,-.82],[fx,3.68,0],.14,{tint:red,sides:8})
  log(m,[fx,.08,.82],[fx,3.68,0],.14,{tint:red,sides:8})
  log(m,[fx,1.45,-.55],[fx,1.45,.55],.09,{tint:trim,sides:6})
 }
 // Stout red ridge beam & overhanging cedar-shingled little peaked hood
 log(m,[-2.25,3.68,0],[2.25,3.68,0],.16,{tint:red,sides:8})
 log(m,[-2.25,4.42,0],[2.25,4.42,0],.11,{tint:trim,sides:7})
 shingles(m,[-2.3,3.55,1.25],[2.3,3.55,1.25],[-2.3,4.45,0],[2.3,4.45,0],{seed:371,colours:roof})
 shingles(m,[2.3,3.55,-1.25],[-2.3,3.55,-1.25],[2.3,4.45,0],[-2.3,4.45,0],{seed:373,colours:roof})
 // Warm highway ridge lantern hung beside the boulder chain
 m.cord([[1.25,3.62,0],[1.25,2.95,0]],.016,iron,4)
 m.lamp(1.25,2.78,0,.72,{glow:4.2})
 const lp=m.point(1.25,2.78,0)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffbe6a,power:15,on:g=>(g.day??1)<.75})
 // Hanging granite boulder on a heavy forged ship’s anchor chain (moving pendulum!)
 function drawStone(b){
  for(let i=0;i<8;i++)b.box('plain',iron,0,-.18-i*.22,0,i%2?.12:.06,.24,i%2?.06:.12,.85)
  b.round('plain',iron,0,-1.96,0,.18,.14,.18,8)
  boulder(b,0,-2.48,0,1.12,.96,1.02,{seed:379,fine:2,moss:.08,tint:0x86817a})
  // Forged iron belly-band hugging the hanging weather rock
  b.tube('plain',iron,[[-.58,-2.45,0],[.58,-2.45,0]],.06,8)
 }
 const part=kit.moving||kit.part
 if(!part){drawStone(m.at(0,3.6,0));return}
 const rock=part(drawStone,...m.point(0,3.6,0),m.a)
 onTurn(kit,({g})=>{
  const t=g.w.time,e=max(0,doingAge(kit,'shove-stone')),kick=e<10?exp(-e*.3):0
  rock.rotation.x=.07*sin(t*1.05)+kick*.56*sin(e*3.7)
  rock.rotation.z=.05*cos(t*.82)+kick*.22*cos(e*2.9)
 })
})
