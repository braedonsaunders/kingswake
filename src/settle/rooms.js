// Walkable interior architecture and trade-fitting furnishings for open village
// buildings. Everything batches into the settlement's shared Mason materials
// and Goods BatchedMesh (zero per-object draw calls, zero extra point lights).
import {soupRoom} from './quietAcre.js'
import {fittings,knee,rushes,trestle} from '../peoples/fittings.js'
import {peoples} from '../../shared/peoples.js'
import {placesIn,cramped,bunkEdge} from '../../shared/settle/interiors.js'
import {sides,iron,brass,gilt,honey} from '../portsMason.js'
import {hash,moulding,lathe} from '../timbers.js'
import {fielded} from '../portsTrades.js'
import {stained,cast,wheel as roseWindow,taper} from '../portsGreatWork.js'
import {picture,on as printOn} from '../prints.js'
import {has} from '../props.js'

const {sin,cos,PI,min,max,abs,floor,round}=Math
const walnut=0x5b3a26,cream=0xf0e7d4,paper=0xf2ead6

// Roof soffit height at local (x, z) inside a building.
function roofHeightAt(x,z,w,d,h,ridge,frontGable=false,gambrel=false){
 const span=max(.1,(frontGable?w:d)/2),u=min(1,abs(frontGable?x:z)/span)
 if(gambrel)return u<.62?h+ridge*(.54+.46*(1-u/.62)):h+ridge*.54*(1-(u-.62)/.38)
 return h+ridge*(1-u)
}

// Infer a village's livelihood for trade-specific stock and decor.
function villageTrade(place,b){
 const s=String((place?.kind||'')+' '+(place?.on||'')+' '+(b?.name||'')).toLowerCase()
 if(/quarry|granite|stone|mine|nickel|iron|ore|assay|copper|prospect/.test(s))return 'quarry'
 if(/fish|net|portage|boat|ferry|harbour|cove|bay|island|shore/.test(s))return 'fishing'
 if(/timber|lumber|saw|mill|shingle|log|boom|bush|camp|pine|cedar/.test(s))return 'timber'
 if(/rail|station|depot|siding|switch|junction|freight/.test(s))return 'rail'
 if(/farm|dairy|cream|clay|homestead|parish|orchard/.test(s))return 'farm'
 return 'general'
}

// Choose varied interior wall, wainscot, floor, and trim palettes by
// building type, exterior wall style, village livelihood, and seed.
const WAIN_COLS=[0x6d4a2f,0x855a37,0x496150,0x4a5f6c,0x5a3c28,0x7d6142]
const PLASTER_COLS=[0xece3cf,0xe4d5b7,0xdedbd0,0xe8dec9,0xdcd4c0]
const PAPER_SCHEMES=[
 {a:0xd9ceb2,b:0xcbbda0},{a:0xc4d0c2,b:0xb4c2b2},{a:0xdcc5b4,b:0xceb2a0},
 {a:0xc7d2d8,b:0xb6c3cb},{a:0xe0d1a8,b:0xd1bf92}
]
const FLOOR_SETS=[
 [0x9c744c,0x8e6742,0xa77f56,0x825e3b],
 [0x8b6745,0x7d5b3c,0x97714d,0x725235],
 [0xa8865e,0x9b7a54,0xb39168,0x8e6e4a],
 [0x78593d,0x6c4f35,0x846344,0x62472f]
]

function interiorLook(b,look,place,seed){
 const ext=look?.wallStyle||'clapboard',t=b.type,tr=villageTrade(place,b)
 const h1=floor(hash(seed,31)*100),h2=floor(hash(seed,53)*100),h3=floor(hash(seed,79)*100)
 const wainCol=WAIN_COLS[(seed+h1)%WAIN_COLS.length]
 const plasterCol=PLASTER_COLS[(seed+h2)%PLASTER_COLS.length]
 const paperPair=PAPER_SCHEMES[(seed+h3)%PAPER_SCHEMES.length]
 const floors=FLOOR_SETS[(seed+h1)%FLOOR_SETS.length]
 const trimCol=ext==='log'?0x5a3e28:(look?.trim&&((look.trim>>16)&255)>180?0x6a4930:(look?.trim||0x543a26))

 // A brick exterior shows brick or plaster+wainscot inside — never raw red wood.
 if(ext==='brick'){
  const showBrick=t==='smithy'||t==='mill'||(seed%3===0)
  const rawLower=showBrick&&(t==='smithy'||t==='mill')
  const brickCol=[0x7d4c3e,0x8a5848,0x72463a][seed%3]
  return {
   upper:showBrick?'brick':'plaster',
   lower:rawLower?'brick':'wainscot',
   upperCol:showBrick?brickCol:plasterCol,
   wainCol:t==='chapel'?0x5e4029:wainCol,
   wainH:rawLower?0:1.05,
   trimCol,beamCol:0x4a3322,ceilCol:0x6b5038,floors,
   floorKind:t==='smithy'||(t==='inn'&&seed%2===0)?'flags':'boards',
   curtains:['house','inn','school','cabin','hut'].includes(t),
   curtainCol:[0x8c3b32,0x37584a,0x455c72,0xb38a4c][seed%4],
   accentCol:[0x8f342d,0x2f5345,0x374c6b,0x7d582e][seed%4],
   trade:tr
  }
 }
 // Log / squared buildings keep warm timber inside on rustic types, or limewashed
 // upper plaster over wainscot in chapels/inns/houses so two buildings never look alike.
 if(ext==='log'||ext==='squared'){
  const lined=(t==='chapel'||t==='inn'||t==='house'||t==='school')&&seed%2===0
  return {
   upper:lined?'plaster':'log',
   lower:lined?'wainscot':(t==='chapel'||t==='inn'||t==='store'?'wainscot':'log'),
   upperCol:lined?plasterCol:0xa87d52,
   wainCol:t==='chapel'?(seed%2?0x6b4a2f:0x583c26):wainCol,
   wainH:lined?1.12:(t==='chapel'||t==='inn'||t==='store'?.96:0),
   trimCol:0x573b26,beamCol:0x4e3522,ceilCol:0x71543a,floors,
   floorKind:t==='smithy'?'flags':'boards',
   curtains:['house','inn','school','cabin','hut'].includes(t),
   curtainCol:[0x8a3b30,0x365647,0x425b70,0xa97f44][seed%4],
   accentCol:[0x8c342e,0x2e5244,0x344a68,0x8c6430][seed%4],
   trade:tr
  }
 }
 // Clapboard, batten, or plaster exteriors get genuine finished interiors.
 const usePaper=(t==='house'||t==='inn'||t==='cabin')&&(seed%2===1)
 const rusticWork=['barn','stable','boathouse','netshed','mill','smokehouse','icehouse','sugarshack'].includes(t)
 return {
  upper:rusticWork?'boards':(usePaper?'stripes':'plaster'),
  lower:rusticWork?'boards':(t==='smithy'?'stone':'wainscot'),
  upperCol:rusticWork?0x8c6c4d:plasterCol,
  paperPair,
  wainCol:t==='chapel'?[0x65452c,0x775336,0x4e3725][seed%3]:wainCol,
  wainH:rusticWork?0:(t==='chapel'?1.18:1.02),
  trimCol,beamCol:0x4d3523,ceilCol:t==='chapel'||t==='school'?0x8c6b49:0x6e5239,floors,
  floorKind:t==='smithy'?'flags':(t==='inn'&&seed%3===1?'flags':'boards'),
  curtains:['house','inn','school','cabin','hut'].includes(t),
  curtainCol:[0x8e3c33,0x355849,0x415a72,0xb88f4c][seed%4],
  accentCol:[0x8c332c,0x2d5446,0x334b6b,0x8b6230][seed%4],
  trade:tr
 }
}

// --- Shared architectural & furnishing helpers ---

// Soft 2-stage translucent contact shadow under furniture and wall bases (1 shared material).
function contactShadow(m,x,z,w,d,fy=.08,pad=.12){
 const put=(W,D,y)=>m.face('shade',0xffffff,[x-W/2,y,z+D/2],[x+W/2,y,z+D/2],[x+W/2,y,z-D/2],[x-W/2,y,z-D/2],1)
 put(w+pad*2,d+pad*2,fy+.003)
 put(w+pad*.35,d+pad*.35,fy+.0045)
}

// These fittings use the same floor marks as the joiner's plan. The local
// origin for a seat, a bed or a counter is on the finished floor.
function oval(m,x,y,z,w,d,r,c,material='oak',n=16){
 const loop=Array.from({length:n+1},(_,i)=>[x+w*cos(2*PI*i/n),y,z+d*sin(2*PI*i/n)])
 m.tube(material,c,loop,r,5)
}

// A split quill, or the unbroken blade of a leaf. The keel stands proud
// of both faces so each side catches light from a different direction.
function plume(m,x,y,z,h,w,c,lean=0){
 const feather=m.style.id==='krell'
 const point=(t,f)=>[x+lean*t+f*w*sin(t*PI)**.7,y+h*t,z+(f?0:.047)*sin(t*PI)]
 for(let i=0;i<8;i++){
  const a=i/8,b=(i+1)/8,t=feather&&i%2?b-.042:b
  for(const f of sides){
   const p=point(a,0),q=point(a,f),r=point(t,f),s=point(b,0)
   const right=f*h>0
   if(!i)m.face('canvas',c,p,right?r:s,right?s:r,null,.76)
   else if(i===7)m.face('canvas',c,p,right?q:s,right?s:q,null,.88)
   else m.face('canvas',c,p,right?q:s,r,right?s:q,.79+.1*f)
   if(i===2||i===5)m.beam('oak',m.style.rim,p,point(t,f*.85),.008)
  }
 }
 m.tube('oak',cream,[point(0,0),point(.5,0),point(1,0)],.011,5)
}

function meshNet(m,w,h){
 // Diagonal strands terminate on the four binding ropes.
 for(const f of sides)for(let i=1;i<13;i++){
  const t=i/6,a=max(0,t-1),b=min(t,1)
  m.cord([[f*(a-.5)*w,(t-a)*h,0],[f*(b-.5)*w,(t-b)*h,0]],.008,0xbba780,4)
 }
 for(const f of sides)m.cord([[f*w/2,0,0],[f*w/2,h,0],[-f*w/2,h,0]],.016)
}

function crest(m,w,h){
 const {id,rim,wood,cloth}=m.style
 if(id==='orc'){
  for(const f of sides){
   const p=(u,v)=>[f*u*w,v*h,.04]
   m.tube('oak',cream,[p(0,.12),p(.22,.33),p(.4,.65),p(.48,1)],t=>.052*(1-t)+.006,6)
   for(const [u,v] of [[.22,.33],[.36,.58]])m.tube('oak',cream,[p(u,v),p(u*.8,v+.16),p(u*.82,v+.35)],t=>.036*(1-t)+.004,5)
  }
  m.facets('oak',paper,0,0,.05,.04,h*.28,.103,6)
 }else if(id==='dwarf'){
  for(const f of sides)for(const g of sides){
   m.beam('brass',brass,[0,h*(.5+f*.48),0],[g*w*.47,h*.5,0],.045)
   m.beam('plain',iron,[0,h*(.5+f*.32),.012],[g*w*.31,h*.5,.012],.06)
  }
  m.box('brass',gilt,0,h*.4,.03,w*.15,h*.2,.05)
 }else if(id==='gral'){
  for(let i=-5;i<=5;i+=w<.3?2:1){
   const a=i*.238,X=w*.5*sin(a),Y=h*(.28+.7*cos(a))
   m.tube('lime',i%2?0x92bcae:cream,[[i*.014,0,0],[X*.85,Y*.76,.1],[X,Y,.025]],t=>.019+t*w*.045,6)
  }
 }else if(id==='vesk'){
  for(let i=-5;i<=5;i++){
   m.beam('oak',i%2?rim:0xd7b76a,[0,0,0],[i*w*.09,h*(1-.016*i*i),0],.027)
   m.facets('oak',cloth,i*w*.09,h*(1-.016*i*i),0,.025,.12,.018,5)
  }
  m.box('oak',wood,0,h*.28,.019,w*.35,.042,.045)
 }else for(const f of [-1,1,0])plume(m,0,0,.044-f*f*.045,h*(1-.25*f*f),w*.14,f?cloth:id==='elf'?0x95ae4b:paper,f*w*.38)
}

function floorWork(m,w,d){
 const {id,wood,rim,cloth,stone}=m.style
 if(id==='vesk'){
  rushes(m,0,.012,0,w,d)
  for(const f of sides)for(const k of [.24,.29,.305])m.box('canvas',k===.29?cream:cloth,w*k*f,.017,0,.023,.004,d)
 }else if(id==='dwarf'){
  // Brass keywork set flush into a field of four differently cut slates.
  for(const f of sides)for(const g of sides){
   const t=m.at(f*w*.22,.006,g*d*.22)
   t.box('rock',f===g?stone:0x594e47,0,0,0,w*.43,.008,d*.43)
   for(const k of [.16,.34]){
    t.box('brass',brass,f*w*(k-.22),.008,g*d*(k*.5-.22),.029,.006,d*k)
    t.box('brass',brass,f*w*(k*.5-.22),.008,g*d*(k-.22),w*k,.006,.029)
   }
   t.box('plain',iron,0,.008,0,w*.081,.009,d*.081)
   t.box('brass',gilt,0,.016,0,.062,.006,.062)
  }
 }else if(id==='gral'){
  const p=(i,r)=>[w*r*cos(i*PI/8),.013,d*r*sin(i*PI/8)]
  for(let i=0;i<16;i++){
   const c=i%2?0x518b85:0x295863
   m.face('rock',c,p(i,.49),p(i,.38),p(i+1,.38),p(i+1,.49))
   m.face('rock',0xa2c8b9,p(i,.37),p(i%2?i-1:i+1,.16),p(i+1,.37),null,.86)
  }
  oval(m,0,.014,0,w*.15,d*.15,.013,cream,'brass')
 }else if(id==='krell'){
  for(let i=0;i<5;i++)oval(m,0,.016,0,w*(.31+i*.04),d*(.31+i*.04),.018,i%2?rim:wood,'hemp')
  for(let i=0;i<12;i++){
   const a=i*PI/6
   m.beam('canvas',cloth,[w*.29*sin(a),.027,d*.29*cos(a)],[w*.49*sin(a),.027,d*.49*cos(a)],.055,.012)
  }
 }else if(id==='orc'){
  // A stretched hide, cut unevenly at the neck, legs and tail.
  const edge=[[0,.48],[.12,.43],[.15,.29],[.42,.44],[.49,.4],[.37,.19],[.29,.1],[.27,-.08],[.47,-.33],[.39,-.41],[.17,-.29],[.11,-.46],[0,-.5]]
  for(const f of sides)for(let i=0;i<edge.length-1;i++){
   const point=(j,r)=>[w*edge[j][0]*f*r,.015,d*edge[j][1]*r]
   const a=f<0?i+1:i,b=f<0?i:i+1
   m.face('canvas',0x975435,[0,.015,0],point(a,.91),point(b,.91),null,.64+.08*sin(i))
   m.face('canvas',0xd7b380,point(a,.91),point(a,1),point(b,1),point(b,.91))
  }
 }else{
  // Inlay a rosette of paired leaf halves. Both faces look up.
  const p=(a,r)=>[sin(a)*w*r,.015,cos(a)*d*r]
  for(let i=0;i<8;i++){
   const a=i*PI/4
   for(const f of sides){
    const root=p(a,.03),tip=p(a,.48),side=p(a+f*.32,.23)
    m.face('oak',f>0?cloth:0x9eb45a,root,f<0?side:tip,f<0?tip:side,null,.87)
   }
   m.beam('oak',rim,p(a,.03),p(a,.43),.018)
  }
  oval(m,0,.015,0,w*.4,d*.4,.012,rim)
  m.facets('brass',brass,0,.008,0,.083,.012,.08,8)
 }
}

function seatFrame(m,w){
 const {id,wood,rim,cloth,stone}=m.style
 const single=w<.6
 if(id==='dwarf'){
  m.box('rock',stone,0,0,0,w-.05,.39,.36)
  m.box('plain',iron,0,.39,0,w,.075,.4)
  for(const f of sides)m.box('brass',brass,f*(w/2-.08),.05,.184,.046,.36,.024)
 }else if(id==='vesk'){
  const n=Math.ceil(w/.55)
  for(let j=0;j<n;j++){
   const x=(j-(n-1)/2)*w/n
   m.facets('lime',0xb75e37,x,0,0,.162,.42,.21,9)
   for(let i=0;i<6;i++)m.facets('oak',i%2?rim:wood,x,.2+i*.043,0,.193+i*.006,.034,.199+i*.006,9,false)
  }
  rushes(m,0,.46,0,w,.36)
 }else if(id==='krell'){
  for(const f of sides)m.beam('oak',wood,[f*(w*.5-.074),0,.12],[f*w*.26,.4,0],.086)
  for(const f of sides)m.tube('oak',rim,[[-w/2,.4,f*.074],[w/2,.4,f*.074]],.074,7)
  for(const f of sides)for(let i=0;i<3;i++)m.cord([[f*(w*.35+i*.021),.32,.12],[f*(w*.35+i*.021),.48,.12],[f*(w*.35+i*.021),.48,-.12],[f*(w*.35+i*.021),.32,-.12]],.011)
 }else if(id==='gral'){
  for(const f of sides)m.facets('rock',stone,f*(w*.5-.115),0,0,.135,.44,.09,6)
  m.box('oak',wood,0,.4,0,w,.066,.38)
  for(let i=0;i<6;i++)m.cord([[-w/2,.47,i*.06-.15],[w/2,.47,i*.06-.15]],.016,0x82a594)
 }else if(id==='orc'){
  for(const f of sides)m.beam('oak',wood,[f*w*.39,0,.13],[-f*w*.39,.41,-.12],.096)
  m.box('oak',rim,0,.36,0,w,.074,.37)
  for(let i=0;i<5;i++)m.box('canvas',i%2?0x965338:0x87442f,(i-2)*w/5,.426,.018,w/5,.053,.42+.037*sin(i))
 }else{
  for(const f of sides)for(const g of sides)m.tube('oak',wood,[[f*w*.43,0,g*.14],[f*w*.22,.22,0],[f*w*.4,.43,g*.125]],.04,6)
  for(const f of sides)m.box('oak',f>0?rim:cloth,0,.412,f*.093,w,.06,.18)
 }
 if(!single){
  for(const f of sides)m.beam('oak',rim,[f*w*.47,.34,-.15],[f*w*.47,.87,-.2],.056)
  m.beam('oak',wood,[-w*.48,.83,-.2],[w*.48,.83,-.2],.065)
  if(id==='gral')meshNet(m.at(0,.46,-.19),w*.93,.37)
  else if(id==='elf'||id==='krell')for(const f of [-1,0,1])plume(m,f*w*.31,.44,-.19,.61,.125,cloth,f*.12)
  else for(const f of sides)m.beam('oak',rim,[f*w*.45,.46,-.18],[0,.82,-.19],.046)
 }
}

function localBed(m,w,d,top){
 const {id,rim,wood,stone,cloth}=m.style
 contactShadow(m,0,0,w,d,0)
 const X=w/2-.05,Z=d/2-.06
 if(id==='dwarf'){
  m.box('rock',stone,0,0,0,w,.39,d)
  for(const f of sides){
   for(let i=0;i<5;i++)m.box('rock',stone,0,.39+i*.274,f*Z,w,.267,.13,.69+.06*i)
   m.box('plain',iron,0,1.73,f*Z,w+.05,.1,.19)
   m.box('brass',brass,0,1.81,f*Z,w+.07,.042,.21)
  }
  m.box('rock',stone,0,1.84,0,w+.06,.14,d+.05)
  m.box('oak',wood,-X,.39,0,.085,1.45,d-.22)
  crest(m.at(0,.83,Z+.08),w*.68,.65)
  for(const f of sides)m.box('canvas',cloth,X,.42,f*(Z-.21),.07,1.39,.24)
 }else if(id==='elf'){
  for(const f of sides){
   const t=m.at(0,0,f*Z)
   t.tube('oak',wood,[[-X,.99,0],[-X*.76,.58,0],[0,.35,0],[X*.76,.58,0],[X,.99,0]],.051,7)
   for(const g of sides)t.tube('oak',rim,[[g*X,.96,0],[g*X*.71,1.44,0],[g*X*.5,top,0]],.019,5)
   crest(t.at(0,.38,.035),w*.83,.56)
  }
  for(const f of sides){
   m.tube('oak',rim,[[f*X,.93,-Z],[f*X,.56,0],[f*X,.93,Z]],.038,6)
   for(let i=-4;i<5;i++)m.beam('oak',wood,[f*X*.55,.39,i*Z*.22],[f*X,.56+.078*abs(i),i*Z*.22],.044)
  }
  m.box('oak',wood,0,.336,0,w-.27,.075,d-.18)
 }else if(id==='krell'){
  for(const f of sides){
   m.beam('oak',wood,[0,0,f*Z*.63],[f*X,.53,f*Z*.52],.118)
   m.cord([[f*X,.48,0],[f*X,top,0]],.026)
  }
  for(let i=0;i<7;i++)oval(m,0,.34+i*.052,0,X-.11+.023*i,Z-.14+i*.022,.042,i%2?wood:rim)
  for(let i=0;i<12;i++){
   const a=i*PI/6
   m.beam('oak',rim,[X*.74*cos(a),.29,Z*.81*sin(a)],[X*cos(a+.27),.72,Z*sin(a+.27)],.034)
  }
  crest(m.at(0,.57,-Z),w,.97)
 }else if(id==='gral'){
  for(const f of sides){
   for(const g of sides)m.facets('rock',stone,g*X*.89,0,f*Z,.127,1.12,.08,7)
   m.tube('oak',wood,[[-X,.73,f*Z],[X,.73,f*Z]],.045)
   meshNet(m.at(f*X,.32,0,PI/2),d-.14,.46)
   for(let i=-3;i<=3;i++)m.cord([[i*X/3,.71,f*Z],[i*X/3,.36,0]],.021)
  }
  crest(m.at(0,.6,-Z),w,.7)
 }else if(id==='vesk'){
  m.box('lime',0xa25131,0,0,0,w,.37,d)
  for(let i=0;i<4;i++)m.box('lime',i%2?cream:cloth,0,.09+i*.066,0,w+.014,.022,d+.019)
  rushes(m,0,.38,0,w,d)
  for(const f of sides)for(let i=0;i<4;i++)m.tube('oak',rim,[[-X,.39,f*Z],[0,.52+i*.09,f*Z],[X,.39,f*Z]],.041,6)
  crest(m.at(0,.66,-Z),w,.66)
 }else{
  for(const f of sides){
   m.tube('oak',wood,[[f*X,0,-Z],[f*X,.86,-Z]],.076)
   m.tube('oak',wood,[[f*X,.31,-Z],[f*X,.31,Z]],.1)
   m.facets('oak',wood,f*X,0,Z,.094,.44,.097,7)
   m.box('oak',rim,0,.12,f*Z,w,.22,.116)
  }
  m.put('pelt',0,.41,.23,.1,.92)
  m.tube('oak',wood,[[-X,.79,-Z],[X,.79,-Z]],.063,7)
  crest(m.at(0,.76,-Z),w,.76)
  m.box('oak',wood,0,.26,0,w,.14,d)
 }
 if(id==='gral'||id==='elf'||id==='krell'){
  // Sag the cloth between the end rails and turn the edges up around
  // the sleeper. The ribs of the nest hold the bedding in an oval.
  const nest=id==='krell',long=nest?.83:.96
  const point=(i,j)=>{
   const u=i/4,v=j/5
   const span=nest?.8-.33*v*v:id==='elf'?.79+.11*v*v:.93
   return [X*u*span,.423+(nest?.06:.22)*v*v+.086*u*u,Z*v*long]
  }
  for(let j=-5;j<5;j++)for(let i=-4;i<4;i++){
   const c=j<-3?cream:i===-4||i===3||j===3?rim:cloth
   const a=point(i,j),b=point(i,j+1),e=point(i+1,j+1),g=point(i+1,j)
   m.face('canvas',c,a,b,e,g,.8)
   m.face('canvas',c,g,e,b,a,.62)
  }
  for(const f of sides)m.tube('oak',rim,Array.from({length:11},(_,i)=>point(f*4,i-5)),.022,5)
  m.tube('canvas',paper,[[-.28,.572,-Z*.57],[0,.546,-Z*.58],[.28,.572,-Z*.57]],.104,8)
 }else{
  if(id==='dwarf'){
   m.box('canvas',cream,0,.396,0,w*.91,.145,d*.91)
   for(let i=-3;i<=3;i++)m.box('canvas',abs(i)===2?rim:cloth,0,.54,Z*.18+i*.15,w*.91,.044+.014*cos(i),.154)
  }else if(id==='vesk'){
   rushes(m,0,.399,.08,w*.95,d*.8)
   for(let i=0;i<3;i++)m.tube('canvas',i===1?cloth:cream,[[-X*.91,.48,Z*.61+i*.083],[X*.91,.48,Z*.61+i*.083]],.062,7)
  }else for(const f of sides)m.box('canvas',cloth,0,.397,.66*f,w*.94,.046,.44)
  m.box('canvas',paper,0,id==='dwarf'?.534:.44,-Z*.65,w*.56,.13,.29)
 }
}

// The wall behind a serving board or a bed is also working storage.
// Hang from the rafters, brace to the floor or grow out of the corner.
export function stockFrame(m,w,h){
 const {id,rim,wood,stone,cloth}=m.style
 for(const f of sides){
  const x=f*w/2
  if(id==='elf'){
   m.tube('oak',wood,[[x,0,0],[x*.91,h*.22,.12],[x,h*.6,0],[x*.93,h*.84,0],[x*.52,h,0]],.091,7)
   for(let i=0;i<3;i++){
    const y=h*(.27+i*.24)
    m.tube('oak',rim,[[x,y,.03],[x*.82,y+.24,.12],[x*.65,y+.25,.04]],.038,6)
    plume(m,x*.78,y+.2,.12,.26,.077,cloth,-f*.12)
   }
  }else if(id==='dwarf'){
   for(let j=0;j<6;j++)m.box('rock',stone,x,j*h/6,0,j%3?.17:.23,h/6-.01,.28)
   for(let j=1;j<4;j++)m.box('plain',iron,x,h*j/4,.01,.22,.063,.32)
   m.beam('rock',stone,[x,h*.68,0],[x*.65,h,0],.14)
  }else if(id==='vesk'){
   for(let i=-2;i<=2;i++)m.tube('oak',i%2?rim:0xd8b26a,[[x+i*.032,0,0],[x+i*.032,h,0]],.023,5)
   for(let i=0;i<5;i++)m.box('oak',wood,x,h*(.1+i*.2),0,.22,.05,.072)
  }else if(id==='orc'){
   m.tube('oak',wood,[[x,0,0],[x*.95,h*.66,.04],[x,h,0]],.099,7)
   for(const y of [.33,.8])for(let i=0;i<3;i++)oval(m,x*.98,y*h+i*.032,.01,.12,.12,.017,cream,'hemp',8)
   m.tube('oak',cream,[[x*.97,h*.7,.09],[x*.84,h*.85,.176],[x*.8,h,.16]],t=>.084*(1-t)+.005,6)
  }else{
   m.cord([[x,h,-.11],[x,.1,0],[x,h,.09]],.023)
   for(let i=1;i<5;i++)oval(m,x,h*i/5,0,.045,.115,.016,wood,'hemp',8)
   if(id==='gral')meshNet(m.at(x*.79,h*.48,.054),w*.19,h*.43)
   else for(let i=0;i<3;i++)plume(m,x*.94,h*(.4+i*.22),.11,-.42,.085,i%2?cloth:cream,f*.09)
  }
 }
 m.box('oak',wood,0,h-.08,0,w+.22,.095,.19)
 if(id==='vesk')for(let i=-4;i<=4;i++)driedSprig(m.at(i*w*.1,h-.04,.115))
}

// The counter, like the hearth, has a fixed working height. Leave the
// underside open for the rope sling, roots or bins where the stock lives.
function localCounter(m,w,h){
 const {id,wood,rim,cloth,stone}=m.style
 const rock=id==='gral'||id==='dwarf',n=max(2,round(w/1.08)),s=w/n
 const mat=rock?'rock':id==='vesk'?'lime':'oak',col=rock?stone:id==='vesk'?0xbb6a42:wood
 m.box(mat,col,0,h-.092,0,w+.13,.092,.8)
 for(let i=0;i<n;i++){
  const t=m.at((i+.5)*s-w/2,0,0)
  if(id==='elf'){
   for(const f of sides){
    t.tube('oak',wood,[[f*s*.44,0,.28],[f*s*.13,.27,.13],[0,.55,0],[f*s*.31,h-.08,.31]],.09,7)
    t.tube('oak',rim,[[f*s*.46,.01,-.3],[f*s*.08,.49,0],[f*s*.4,h-.08,-.24]],.052,6)
    plume(t,f*.06,.24,.19,.53,.12,cloth,f*.29)
   }
  }else if(id==='dwarf'){
   for(let j=0;j<4;j++)t.box('rock',stone,0,j*(h-.09)/4,0,s-.014,(h-.09)/4-.01,.66,.66+.07*j)
   for(const f of sides)t.box('plain',iron,f*s*.41,0,.34,.09,h-.09,.035)
   crest(t.at(0,.16,.36),s*.61,.63)
  }else if(id==='vesk'){
   for(const f of sides){
    const pot=t.at(f*s*.245,0,0)
    lathe(pot,'lime',f<0?col:0x9a472c,0,0,0,[[.126,0],[.21,.19],[.215,.48],[.122,.66],[.15,.72]],10)
    for(const y of [.29,.36,.43])pot.round('lime',y===.36?cloth:cream,0,y,0,.218,.029,.218,10,false)
    pot.round('oak',rim,0,.72,0,.168,.046,.154,10)
   }
   t.box('oak',wood,s*.48,0,0,.06,h-.08,.54)
  }else if(id==='orc'){
   for(let j=0;j<5;j++)t.tube('oak',j%2?wood:rim,[[-s/2,.095+j*.19,.17],[s/2,.095+j*.19,.17]],.105,7)
   t.box('oak',wood,0,0,-.15,s-.02,h-.09,.22)
   t.face('canvas',i%2?0x96442a:cloth,[-s*.35,h-.09,.29],[0,.18,.33],[s*.35,h-.09,.29],null,.7)
   if(i===0||i===n-1)crest(t.at(0,.39,.33),s*.48,.42)
   else for(const f of sides)t.beam('oak',cream,[f*.09,.83,.32],[-f*.09,.49,.34],.036)
  }else{
   for(const f of sides)t.facets(mat,col,f*s*.438,0,0,.092,h-.083,.06,7)
   if(rock){
    t.box('rock',stone,0,0,0,s-.02,.25,.67)
    meshNet(t.at(0,.25,.3),s-.06,h-.35)
    crest(t.at(0,.34,.31),s*.61,.48)
   }else{
    for(const f of sides)t.cord([[f*s*.48,h-.08,.29],[0,.21,.33],[-f*s*.48,h-.08,-.3]],.03)
    t.box('oak',rim,0,.2,0,s,.06,.61)
    for(const f of sides)plume(t,f*.07,h-.12,.33,-.57,.093,f>0?cream:cloth,f*.16)
   }
  }
 }
 m.box(rock?'brass':'oak',rock?brass:rim,0,h-.086,.397,w+.135,.042,.03)
}

function cookPlace(m,roof,kettle){
 const {id,wood,rim,stone}=m.style
 const clay=id==='vesk',long=id==='orc',gral=id==='gral'
 const width=long?1.08:.92
 const c=clay?0xb76136:gral?0x466b67:stone
 const mat=clay?'lime':'rock'
 for(let j=0;j<3;j++)m.box(mat,c,0,.065+.072*j,0,width-.04*j,.071,.87-.04*j)
 if(clay){
  lathe(m,'lime',c,0,.28,-.06,[[.39,0],[.438,.26],[.36,.51],[.18,.69],[.18,.74]],12)
  for(const y of [.7,.78,.86])m.round('lime',cream,0,y,-.06,.406-(y-.7)*.72,.022,.391-(y-.7)*.72,12,false)
  m.box('plain',iron,0,.26,.34,.35,.31,.05)
 }else{
  for(const f of sides)m.facets('rock',c,f*(width/2-.09),.26,-.04,.117,.62,.09,7)
  if(long)m.tube('plain',iron,[[-.48,.84,.12],[.48,.84,.12]],.021,6)
  else m.round('plain',iron,0,.85,0,.46,.066,.43,8)
  m.facets(mat,c,0,1.19,-.12,.5,.4,.16,8)
  crest(m.at(0,1.2,.245),.51,.33)
 }
 const z=clay?.38:.17
 m.round('fire',0xff8225,0,.28,z,long?.39:.16,.06,.1,8)
 m.fire(0,.32,z,long?.81:clay?.25:.53,clay?.21:.39,{depth:clay?.08:.27,sparks:false})
 m.effect('wick',0,.36,z,long?.67:.23,.19)
 m.effect('halo',0,.5,.34,1.55)
 const y=clay?.96:1.57
 m.round(mat,c,0,y,-.12,.14,roof-y+.08,.118,8)
 for(let i=0;i<3;i++)m.round('brass',brass,0,y+i*.085,-.12,.154,.031,.15,8)
 if(kettle)m.put('stockpot',0,long?.56:clay?1.02:.92,.12,.2,.59)
 if(gral||id==='krell')for(const f of sides)m.cord([[f*.3,1.27,-.02],[f*.34,.88,.06]],.018)
 if(id==='elf')for(const f of sides)m.tube('oak',wood,[[f*.46,.09,-.22],[f*.42,1.16,-.21],[f*.19,1.51,-.15],[f*.29,1.8,-.16]],.045)
 if(id==='krell')m.beam('oak',rim,[-.4,.27,.41],[.4,.27,.41],.053)
}

function driedSprig(m){
 m.cord([[0,.035,0],[0,-.1,0]],.017)
 for(let j=-2;j<=2;j++){
  const t=m.at(0,-.064,0,j*2.51)
  t.beam('oak',0x83904b,[0,0,0],[.072,-.26,0],.01)
  for(let i=0;i<4;i++){
   const y=-.1-i*.042,x=-y*.27
   t.face('canvas',j%2?0x6a843a:0x98a14d,[x,y,0],[x-.053,y-.054,0],[x,y-.082,.015],[x+.058,y-.045,0],.65)
  }
 }
}
// Reflected light is softer than the colour of the flame itself.
const lightTints={elf:0xe4f7a8,gral:0x8be1cf,orc:0xff914b,vesk:0xffce78,dwarf:0xffad65,krell:0xffdfa7}
const roomLight=(m,base=0xffb86b)=>lightTints[m.style.id]??base

function pendant(m,x,y,z,s,glow){
 const {id,rim,wood}=m.style
 m.lamp(x,y,z,s,{glow})
 if(id==='human'||y<2.34)return
 const t=m.at(x,y,z)
 if(id==='elf'||id==='gral'||id==='krell'){
  const n=id==='krell'?4:6
  for(let i=0;i<n;i++){
   const blade=t.at(0,0,0,2*PI*i/n)
   if(id==='gral')crest(blade.at(0,-.49*s,.17*s),.22*s,.29*s)
   else plume(blade,0,-.19*s,.19*s,(id==='krell'?-.48:.27)*s,.095*s,i%2?rim:id==='elf'?0x92bb56:cream,.12*s)
  }
 }else if(id==='vesk'){
  for(let i=0;i<4;i++)oval(t,0,-.09*s-i*.038,0,.1+i*.038,.1+i*.038,.02,rim)
  for(const f of sides)driedSprig(t.at(f*.18,-.18,0))
 }else if(id==='orc')crest(t.at(0,-.14*s,0),.81*s,.33*s)
 else for(const f of sides)t.beam('plain',iron,[f*.26,-.32*s,0],[0,0,0],.051)
}

// Crisp low-poly woven rug using the shared prints texture sheet (~24 tris).
export function wovenRug(m,name,x,fy,z,w,l,a=0){
 if(m.style.id!=='human')return floorWork(m.at(x,fy,z,a),w,l)
 const g=m.at(x,fy,z,a),nx=3,nz=3,y0=.011
 const lift=(u,v)=>y0+.005*sin(u*PI)*sin(v*PI)
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const u0=i/nx,u1=(i+1)/nx,v0=j/nz,v1=(j+1)/nz
  const P=(u,v)=>[(u-.5)*w,lift(u,v),(v-.5)*l]
  g.face('print',0xffffff,P(u0,v1),P(u1,v1),P(u1,v0),P(u0,v0),.94,[...printOn(name,u0,v1),...printOn(name,u1,v1),...printOn(name,u1,v0),...printOn(name,u0,v0)])
 }
 // Subtle woven fringe bars at both ends + dark contact rim underneath.
 for(const f of sides)g.face('canvas',0xdfd2b6,[-w*.48,.006,f*(l/2+.055)],[w*.48,.006,f*(l/2+.055)],[w*.48,.009,f*l/2],[-w*.48,.009,f*l/2],.85)
 contactShadow(m,x,z,w,l,fy,.04,.22)
}

// Framed wall print/chart on a wall frame (+z points into room).
export function framedPrint(w,name,x,y,z,W,H,frameCol=walnut){
 picture(w,name,x,y,z+.018,W,H,.96)
 const t=.042
 w.box('oak',frameCol,x,y+H/2,z+.014,W+t*2,t,.032,.88)
 w.box('oak',frameCol,x,y-H/2-t,z+.014,W+t*2,t,.032,.84)
 for(const f of sides)w.box('oak',frameCol,x+f*(W/2+t/2),y-H/2,z+.014,t,H,.032,.86)
}

// Soft daylight pool + faint sunbeam falling inward from a window (fades at night).
function windowDaylight(w,x,y,W,H,reach,cols=[0xffe7b8,0xfff2d2],{k=.16,shaft=.032,floorY=.088,slant=.15}={}){
 const nx=3,nz=4,z0=.35,z1=z0+reach
 let last
 for(let j=0;j<=nz;j++){
  const row=[]
  for(let i=0;i<=nx;i++){
   const u=i/nx*2-1,v=j/nz*2-1
   const a=max(0,1-u*u)*max(0,1-v*v)*k
   row.push(w.vertex('shaft',cols[(i+j)%cols.length],[x+slant*(z0+(z1-z0)*j/nz)+u*W*.68,floorY,z0+(z1-z0)*j/nz],[0,1,0],0,0,a))
  }
  if(last)for(let i=0;i<nx;i++)w.link('shaft',last[i],row[i],row[i+1],last[i],row[i+1],last[i+1])
  last=row
 }
 if(!shaft)return
 const c=cols[0],A=[[x-W*.42,y+H*.88,.08],[x+W*.42,y+H*.88,.08]]
 const B=[[x+slant*z1-W*.52,floorY,z1],[x+slant*z1+W*.52,floorY,z1]]
 const N=[0,0,1],mid=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t)
 const R=[0,.5,1].map((t,i)=>[
  w.vertex('shaft',c,mid(A[0],B[0],t),N,0,0,0),
  w.vertex('shaft',c,mid(mid(A[0],A[1],.5),mid(B[0],B[1],.5),t),N,0,0,shaft*[1,.55,.1][i]),
  w.vertex('shaft',c,mid(A[1],B[1],t),N,0,0,0)
 ])
 for(let i=0;i<2;i++)for(let j=0;j<2;j++)w.link('shaft',R[i][j],R[i+1][j],R[i+1][j+1],R[i][j],R[i+1][j+1],R[i][j+1])
}

// Detailed cast-iron stove on a stone hearth pad with glowing firebox, kettle & ceiling thimble.
export function castStove(m,x,z,fy,roofY,seed=1,{woodSide=null,kettle=true}={}){
 // Stone hearth slab protecting the floorboards + contact shadow
 contactShadow(m,x,z,1.18,1.18,fy,.06,.16)
 m.box('rock',m.style.stone,x,fy,z,1.12,.055,1.12,.86)
 m.box('rock',0x8d8579,x,fy+.045,z,1.02,.02,1.02,.92)
 if(m.style.id!=='human'&&m.style.id!=='dwarf'){
  cookPlace(m.at(x,fy,z),roofY-fy,kettle)
  m.put('woodpile',x+(woodSide??(x>0?-.74:.74)),fy,z,0,.62)
  return
 }
 // The iron belly sits between two cheeks of local stone.
 for(const f of sides)for(let j=0;j<5;j++){
  m.box('rock',m.style.stone,x+f*.449,fy+.065+j*.211,z-.09,.169,.207,.74+.05*hash(seed+j,f),.9)
 }
 m.box('rock',m.style.stone,x,fy+.055,z-.385,.9,1.14,.123)
 m.box('rock',m.style.stone,x,fy+1.12,z-.28,1.13,.17,.34)
 m.fire(x,fy+.426,z+.355,.146,.115,{n:3,depth:.07,sparks:false})
 // Four short iron legs + cast-iron base plate + ash lip
 for(const fx of sides)for(const fz of sides)m.box('plain',0x1f1d1c,x+fx*.26,fy+.055,z+fz*.26,.07,.16,.07,.75)
 m.round('plain',0x282624,x,fy+.2,z,.37,.06,.37,10)
 // Main belly barrel + cast-iron decorative bands + stepped top lid
 m.round('plain',0x252321,x,fy+.26,z,.34,.66,.31,10)
 m.round('plain',0x363330,x,fy+.44,z,.36,.04,.36,10)
 m.round('plain',0x363330,x,fy+.76,z,.34,.045,.34,10)
 m.round('plain',0x2c2a28,x,fy+.92,z,.35,.06,.32,10)
 // Firebox door with brass latch & glowing ember grille
 m.box('plain',0x1c1a19,x,fy+.34,z+.32,.28,.3,.05,.7)
 m.box('plain',0x3b2214,x,fy+.41,z+.342,.2,.14,.02,.9)
 m.box('brass',brass,x+.12,fy+.48,z+.355,.035,.08,.025,.95)
 m.effect('wick',x,fy+.47,z+.35,.2,.14)
 m.effect('halo',x,fy+.48,z+.44,1.35)
 // Stovepipe rising cleanly into the ceiling/roof thimble collar
 const pipeH=max(1.2,roofY-(fy+.95)+.14)
 m.round('plain',0x1f1d1c,x,fy+.95,z,.095,pipeH,.09,8)
 // Cast-iron flue collar, damper key & flanged ceiling thimble plate at roof soffit
 m.round('plain',0x34312e,x,fy+1.42,z,.115,.04,.11,8)
 m.box('plain',0x45403c,x+.11,fy+1.43,z,.06,.022,.022,.85)
 m.round('plain',0x3a3734,x,roofY-.06,z,.22,.08,.18,10)
 // Copper/iron kettle warming on the stovetop
 if(kettle&&has('stockpot'))m.put('stockpot',x-.08,fy+.98,z+.06,seed*.7,.62)
 // Split firewood beside stove (kept inside footprint & away from traffic)
 const ws=woodSide??(x>0?-.74:.74)
 m.put('woodpile',x+ws,fy,z,0,.62)
}

// Coat-peg rail with hanging wool cloaks and plaited belts (+z faces into room).
function coatRack(w,x,fy,z,seed=1,n=4){
 const L=n*.34+.28
 w.box('oak',walnut,x,fy+1.52,z+.02,L,.13,.04,.86)
 w.box('oak',honey,x,fy+1.65,z+.127,L+.06,.045,.254,.9)
 for(const f of sides)w.beam('oak',walnut,[x+f*(L/2-.056),fy+1.41,z+.04],[x+f*(L/2-.056),fy+1.65,z+.233],.047)
 // A traveller leaves wet gear with their cloak.
 for(let i=0;i<n;i++)w.put(['hat_coif','hat_nasal','hat_fur','handbasket'][(i+seed)%4],x+(i-(n-1)/2)*.34,fy+1.695,z+.132,i*.27,.77)
 const coats=[0x3f4e5c,0x6e4736,0x3c5241,0x5a4c3e,0x78382e]
 for(let i=0;i<n;i++){
  const px=x-(L/2-.24)+i*(L-.48)/max(1,n-1)
  w.round('brass',brass,px,fy+1.58,z+.06,.016,.07,.012,6)
  if((i+seed)%3!==2){
   const c=coats[(i*3+seed)%coats.length]
   w.box('canvas',c,px,fy+.82,z+.07,.22,.72,.09,.82)
   w.box('canvas',c,px,fy+1.36,z+.07,.26,.18,.11,.9)
  }
  if((i+seed)%2===0){
   const c=coats[(i+seed)%coats.length]
   for(const f of sides)w.tube('canvas',c,[[px,fy+1.67,z+.09],[px+f*.068,fy+1.46,z+.16],[px+f*.042,fy+1.04+f*.07,z+.16]],.025,6)
   w.box('brass',brass,px,fy+1.43,z+.173,.14,.054,.026)
   w.box('plain',iron,px,fy+1.44,z+.19,.08,.031,.008)
  }
 }
}

// A clear stretch of wall, W wide between heights y0 and y1, as near to x as one
// can be had. Windows, doors and whatever hangs there already keep their room.
// Returns null when the wall has none.
function hangAt(ctx,wall,L,x,W,y0,y1){
 const hung=(ctx.hung??={})[wall]??=[]
 const busy=[...(ctx.holes?.[wall]||[]).map(o=>({x:-o.at,w:o.w+.34,y0:o.y0-.06,y1:o.y1+.14})),...hung].filter(o=>o.y1>y0&&o.y0<y1)
 const end=L/2-W/2-.1,free=c=>abs(c)<=end&&busy.every(o=>abs(c-o.x)>=(o.w+W)/2-1e-6)
 const spot=[x,end,-end,...busy.flatMap(o=>sides.map(f=>o.x+f*(o.w+W)/2))].filter(free).sort((a,b)=>abs(a-x)-abs(b-x))[0]
 if(spot===undefined)return null
 hung.push({x:spot,w:W+.08,y0,y1})
 return spot
}
const wallFrame=(m,sp,wall)=>{const t=.18,{w,d}=sp;return wall==='front'?[m.at(0,0,d/2-t,PI),w-t*2]:wall==='back'?[m.at(0,0,-d/2+t,0),w-t*2]:wall==='left'?[m.at(-w/2+t,0,0,PI/2),d-t*2]:[m.at(w/2-t,0,0,-PI/2),d-t*2]}
// Coats go by the door if there is room for them, fewer if need be, or else on
// the next wall round.
function hangCoats(m,sp,ctx,x,fy,seed,n,walls=['front','left','right']){
 for(const wall of walls){
  const [w,L]=wallFrame(m,sp,wall)
  for(let k=n;k>0;k--){
   const c=hangAt(ctx,wall,L,wall==='front'?x:0,k*.34+.34,fy+.8,fy+1.92)
   if(c!==null)return coatRack(w,c,fy,.01,seed,k)
  }
 }
}
function hangPrint(m,sp,ctx,wall,name,x,y,W,H,col){
 for(const side of new Set([wall,'front','right','left'])){
  const [w,L]=wallFrame(m,sp,side),c=hangAt(ctx,side,L,x,W+.1,y-H/2-.05,y+H/2+.05)
  if(c!==null)return framedPrint(w,name,c,y,.01,W,H,col)
 }
}

// --- Interior Shell Builder (walls, wainscot, stripes, trim, curtains, beams, floor) ---

const CAP_PROF=[[-.02,-.03],[.04,-.03],[.055,-.01],[.055,.02],[.035,.035],[-.02,.035]]
const BASE_PROF=[[-.02,-.08],[.035,-.08],[.035,.05],[.015,.08],[-.02,.08]]

// Fill one inward-facing wall surface of width L from y0..y1, leaving hole openings clear.
function wallFill(w,L,y0,y1,z,holes,put){
 if(y1-y0<.02)return
 const cuts=holes.filter(o=>o.y1>y0+.02&&o.y0<y1-.02)
 if(!cuts.length){put(0,y0,L,y1-y0);return}
 // Slice horizontally at every unique hole boundary y0/y1.
 const ys=[y0,y1]
 for(const o of cuts){if(o.y0>y0+.01&&o.y0<y1-.01)ys.push(o.y0);if(o.y1>y0+.01&&o.y1<y1-.01)ys.push(o.y1)}
 ys.sort((a,b)=>a-b)
 for(let j=0;j<ys.length-1;j++){
  const a=ys[j],b=ys[j+1];if(b-a<.02)continue
  const ym=(a+b)/2
  let runs=[[-L/2,L/2]]
  for(const o of cuts)if(ym>o.y0&&ym<o.y1){
   runs=runs.flatMap(([p,q])=>[[p,min(q,o.x-o.w/2)],[max(p,o.x+o.w/2),q]].filter(([u,v])=>v-u>.03))
  }
  for(const [p,q] of runs)put((p+q)/2,a,q-p,b-a)
 }
}

// Horizontal moulding strip along a wall, skipping openings that cross its y.
function wallRail(w,L,y,z,holes,mat,col,prof){
 let runs=[[-L/2,L/2]]
 for(const o of holes)if(y>o.y0-.04&&y<o.y1+.04){
  runs=runs.flatMap(([p,q])=>[[p,min(q,o.x-o.w/2-.06)],[max(p,o.x+o.w/2+.06),q]].filter(([u,v])=>v-u>.08))
 }
 for(const [p,q] of runs)moulding(w,mat,col,[[p,y,z],[q,y,z]],[0,0,1],prof,{ends:false})
}

// Trim every window and doorway opening on the inside face of a wall.
function trimOpenings(w,holes,fy,il,b,seed,wallName){
 const tc=il.trimCol
 for(const o of holes){
  const W=o.w,H=o.y1-o.y0,x=o.x,y=o.y0
  if(o.kind==='door'){
   // Deep interior door jambs, header casing & oak threshold
   for(const f of sides){
    w.box('oak',tc,x+f*(W/2+.045),y,-.06,.09,H+.02,.22,.82)
    w.box('oak',tc,x+f*(W/2+.055),y,.02,.11,H+.06,.045,.9)
   }
   w.box('oak',tc,x,y+H,-.04,W+.24,.11,.24,.88)
   w.box('oak',tc,x,y+H+.04,.03,W+.32,.075,.055,.94)
   w.box('oak',0x7a593a,x,fy-.005,.04,W+.12,.03,.18,.88)
   continue
  }
  // Leaded light recessed between the inner case and the outer shutter.
  w.panel('pane',0x94aab3,x,y,-.006,W,H)
  for(const f of sides)w.box('oak',tc,x+f*W/6,y,.002,.023,H,.025)
  w.box('oak',tc,x,y+H*.52,.002,W,.031,.029)
  // Window: full 4-sided jamb reveal box hiding exterior wall thickness & raw log ends
  for(const f of sides){
   w.box('oak',tc,x+f*(W/2+.02),y,-.06,.065,H+.02,.2,.78)
   w.box('oak',tc,x+f*(W/2+.055),y-.02,.022,.095,H+.08,.042,.9)
  }
  // Header lintel + projecting moulded interior sill & apron
  w.box('oak',tc,x,y+H,-.05,W+.18,.075,.22,.84)
  w.box('oak',tc,x,y+H+.02,.03,W+.28,.085,.052,.94)
  w.box('oak',tc,x,y-.05,-.04,W+.24,.065,.24,.88)
  w.box('oak',honey,x,y-.035,.065,W+.3,.05,.12,.94)
  w.box('oak',tc,x,y-.11,.02,W+.18,.07,.035,.82)

  // Tied-back curtains on domestic/inn/school windows
  if(il.curtains&&W>=.65){
   w.tube('brass',brass,[[x-W/2-.18,y+H+.07,.09],[x+W/2+.18,y+H+.07,.09]],.012,6)
   for(const f of sides){
    w.round('brass',brass,x+f*(W/2+.2),y+H+.07,.09,.022,.025,.018,6)
    for(let q=0;q<2;q++){
     const u=x+f*(W/2+.06-q*.075)
     w.tube('canvas',il.curtainCol,[[u,y+H+.05,.09],[u+f*.01,y+H*.58,.095],[u+f*(.055+q*.025),y+H*.3,.105],[u+f*.02,y-.02,.09]],t=>.042*(1-.2*abs(t-.65)),6,()=>.78+.18*q)
    }
   }
  }
  // Soft daylight pool + gentle shaft from side & front windows (skipped on chapels which cast coloured glass)
  if(b.type!=='chapel'&&(wallName==='left'||wallName==='right'||wallName==='front')){
   const reach=min(2.6,H*1.4)
   windowDaylight(w,x,y,W,H,reach,[0xffeac4,0xfff3d8],{k:.13,shaft:.024,floorY:fy+.008,slant:wallName==='left'?.14:-.14})
  }
 }
}

// Complete interior room shell: floor, walls, wainscot/stripes/brick, skirting,
// picture rail, trimmed windows/doors, structural cross-trusses & soffit ceiling.
function* roomShell(kit,m,b,sp,ctx){
 const {w,d,h}=sp,X0=w/2,Z0=d/2,fy=.08,wallIn=.18
 const {seed,look,ridge,frontGable,gambrel,holes,place}=ctx
 const il=interiorLook(b,look,place,seed),style=m.style
 const {id,wood,rim,cloth}=style
 Object.assign(il,{beamCol:wood,trimCol:rim,curtainCol:cloth,accentCol:peoples[id].dye})
 if(id!=='human'){
  il.wainCol=wood
  if(id==='orc'&&il.upper==='plaster')il.upperCol=0xb2784d
  if(id==='elf'||id==='vesk'||id==='krell'){
   il.upper='plaster'
   il.upperCol=id==='vesk'?0xc67c4f:id==='elf'?0xbbca91:0xb6a692
  }
  // Cut adjacent boards from the same log. Reserve the pale rim for joinery.
  const grain=[16,8,0].reduce((c,k)=>c|(round(((wood>>k&255)*3+(rim>>k&255))/4)<<k),0)
  il.floors=[wood,grain,sp.wood,grain]
  if(id==='dwarf'||id==='gral'){
   il.floorKind='flags'
   il.upper='stone'
   il.upperCol=sp.stone
  }
 }
 // Never close a breach with clean panelling or lay new boards over the ash.
 if(b.ruin>.23)return il

 // 1. Interior flooring (varied staggered boards or warm flagstones)
 const inW=w-wallIn*2,inD=d-wallIn*2
 if(il.floorKind==='flags'){
  const nx=max(4,round(inW/.72)),nz=max(4,round(inD/.68)),sx=inW/nx,sz=inD/nz
  m.box('rock',0x6c655c,0,0,0,inW+.04,fy-.005,inD+.04,.74)
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
   const x=-inW/2+(i+.5)*sx,z=-inD/2+(j+.5)*sz,k=hash(i*7+seed,j*11)
   const col=id==='gral'?(k>.5?0x395858:0x496463):k>.55?0x8a8275:k>.25?0x7d766a:0x948c7e
   m.face('rock',col,[x-sx/2+.008,fy,z+sz/2-.008],[x+sx/2-.008,fy,z+sz/2-.008],[x+sx/2-.008,fy,z-sz/2+.008],[x-sx/2+.008,fy,z-sz/2+.008],.82+.16*k)
  }
 }else{
  // Base subfloor + varied longitudinal boards worn slightly pale along the centre walkway
  m.box('oak',0x423020,0,0,0,inW+.04,fy-.01,inD+.04,.6)
  const nb=max(10,round(inW/.28)),bw=inW/nb
  for(let i=0;i<nb;i++){
   const x=-inW/2+(i+.5)*bw,cut=(hash(i,seed+17)-.5)*inD*.55
   const worn=1.02-.18*min(1,abs(x)/max(1.2,inW*.38))
   const c0=il.floors[(i*3+seed)%il.floors.length],c1=il.floors[(i*3+seed+1)%il.floors.length]
   for(const [z0,z1,cc] of [[-inD/2,cut,c0],[cut,inD/2,c1]]){
    if(z1-z0<.08)continue
    m.face('oak',cc,[x-bw/2+.004,fy,z1-.004],[x+bw/2-.004,fy,z1-.004],[x+bw/2-.004,fy,z0+.004],[x-bw/2+.004,fy,z0+.004],worn*(.84+.14*hash(i,z0)))
   }
  }
 }

 // Baseboard contact shadow perimeter along all 4 walls
 for(const [x,z,W,D] of [[0,-Z0+wallIn+.08,inW,.16],[0,Z0-wallIn-.08,inW,.16],[-X0+wallIn+.08,0,.16,inD],[X0-wallIn-.08,0,.16,inD]]){
  m.face('shade',0xffffff,[x-W/2,fy+.003,z+D/2],[x+W/2,fy+.003,z+D/2],[x+W/2,fy+.003,z-D/2],[x-W/2,fy+.003,z-D/2],1)
 }

 // 2. Four inward-facing interior walls
 const mapHoles=arr=>(arr||[]).map(o=>({...o,x:-o.at}))
 const wallDefs=[
  ['front',m.at(0,0,Z0-wallIn,PI),inW,mapHoles(holes?.front)],
  ['back',m.at(0,0,-Z0+wallIn,0),inW,mapHoles(holes?.back)],
  ['left',m.at(-X0+wallIn,0,0,PI/2),inD,mapHoles(holes?.left)],
  ['right',m.at(X0-wallIn,0,0,-PI/2),inD,mapHoles(holes?.right)]
 ]

 for(const [name,wf,L,hs] of wallDefs){
  yield
  const wainTop=il.wainH?fy+il.wainH:fy
  // Lower wall (wainscot, brick, stone, or bare log/boards)
  if(il.lower==='wainscot'){
   wallFill(wf,L,fy,wainTop,.005,hs,(x,y,W,H)=>wf.panel('oak',il.wainCol,x,y,.005,W,H,.86))
   // Raised fielded panels on wide uncluttered wainscot bays
   const bays=max(2,round(L/1.1)),step=L/bays
   for(let i=0;i<bays;i++){
    const bx=-L/2+(i+.5)*step
    if(hs.some(o=>o.y0<wainTop-.1&&abs(o.x-bx)<o.w/2+step*.48))continue
    if(id==='gral'||id==='krell'||id==='elf'){
     for(const f of sides)wf.beam('oak',rim,[bx+f*step*.43,fy+.12,.032],[bx,wainTop-.1,.03],.044)
    }else fielded(wf,il.wainCol,bx-step*.41,bx+step*.41,fy+.18,wainTop-.12,.01,.045)
   }
   wallRail(wf,L,wainTop,.008,hs,'oak',il.trimCol,CAP_PROF)
  }else if(il.lower==='brick'){
   wallFill(wf,L,fy,h,.005,hs,(x,y,W,H)=>wf.panel('brick',il.upperCol,x,y,.005,W,H,.92))
  }else if(il.lower==='stone'){
   wallFill(wf,L,fy,fy+1.1,.005,hs,(x,y,W,H)=>wf.panel('rock',0x867f75,x,y,.005,W,H,.82))
  }

  // Upper wall (plaster, striped limewash, dressed boards, or exposed log)
  const uStart=il.lower==='wainscot'?wainTop:(il.lower==='stone'?fy+1.1:fy)
  if(il.upper==='plaster'&&il.lower!=='brick'){
   wallFill(wf,L,uStart,h+.04,.002,hs,(x,y,W,H)=>wf.panel('lime',il.upperCol,x,y,.002,W,H,.92))
  }else if(il.upper==='stripes'){
   const stripes=max(8,round(L/.36)),sw=L/stripes
   wallFill(wf,L,uStart,h+.04,.002,hs,(x,y,W,H)=>{
    const s0=max(0,floor((x-W/2+L/2)/sw)),s1=min(stripes-1,floor((x+W/2+L/2-.001)/sw))
    for(let s=s0;s<=s1;s++){
     const p0=max(x-W/2,-L/2+s*sw),p1=min(x+W/2,-L/2+(s+1)*sw)
     if(p1-p0<.01)continue
     wf.panel('lime',s%2?il.paperPair.a:il.paperPair.b,(p0+p1)/2,y,.002,p1-p0,H,.94)
    }
   })
  }else if(il.upper==='brick'&&il.lower!=='brick'){
   wallFill(wf,L,uStart,h+.04,.002,hs,(x,y,W,H)=>wf.panel('brick',il.upperCol,x,y,.002,W,H,.86))
  }else if(il.upper==='stone'){
   wallFill(wf,L,uStart,h+.04,.002,hs,(x,y,W,H)=>wf.panel('stone',il.upperCol,x,y,.002,W,H,.88))
  }else if(il.upper==='boards'){
   wallFill(wf,L,uStart,h+.04,.002,hs,(x,y,W,H)=>wf.panel('oak',il.upperCol,x,y,.002,W,H,.84))
  }else if(il.upper==='log'){
   // Warm lime-mortar chinking seal behind exterior log joints (leaves window/door holes open)
   wf.box('oak',wood,0,fy,.002,L,.135,.094)
   wallFill(wf,L,uStart,h+.04,-.06,hs,(x,y,W,H)=>wf.panel('lime',0xc7b99e,x,y,-.06,W,H,.78))
  }

  // Skirting baseboard + picture rail / top cornice
  wallRail(wf,L,fy+.075,.012,hs,'oak',il.trimCol,BASE_PROF)
  if(il.upper==='plaster'||il.upper==='stripes'){
   wallRail(wf,L,h-.28,.01,hs,'oak',il.trimCol,[[-.015,-.02],[.03,-.02],[.038,0],[.03,.022],[-.015,.022]])
  }
  // Top plate cornice sealing the wall-to-roof joint cleanly
  wf.box('oak',il.beamCol,0,h-.11,.02,L+.06,.16,.14,.76)
  // Corner timber pilasters hiding interior wall seams
  for(const f of sides)wf.box('oak',il.trimCol,f*(L/2-.04),fy,.02,.11,h-fy,.11,.8)

  for(const f of sides){
   const x=f*(L/2-.1)
   knee(style,(c,a,b,d,r)=>wf.beam('oak',c,a,b,r,d),x,h-.09,.086,-f,.72,.59,.069)
   if(id==='krell'||id==='vesk'||id==='gral'){
    // Split pinions, bundled reeds or a string of glass floats on the brace.
    for(let j=0;j<5;j++){
     const u=x-f*(.12+j*.117),v=h-.67+j*.113
     if(id==='gral'){
      wf.cord([[u,h-.08,.14],[u,v,.14]],.009,cloth)
      wf.facets('glass',peoples[id].trim,u,v,.14,.058,.1,.029,7)
     }else wf.beam('oak',j%2?cloth:rim,[u,v,.14],[u+(id==='krell'?f*.25:0),h-.06,.14],.052,.031)
    }
   }
  }

  // The elf roof builder lines its own curved, offset gable.
  const isGable=frontGable?(name==='front'||name==='back'):(name==='left'||name==='right')
  if(id==='gral'&&!isGable){
   // The sheer lifts both ends above the top plate. Carry the lining
   // up to the first overlapping strake along the sides as well.
   for(let j=0;j<4;j++)wf.panel('oak',wood,0,h-.04+j*ridge*.096,0,L+.08,ridge*.098,.8+.05*(j%2))
  }
  if(isGable&&id==='orc'){
   // The ridge leans right when seen from the front (left from behind).
   const skew=(name==='front'||name==='left'?-1:1)*(L+.36)*.09
   const X=L/2+.45
   wf.face('oak',wood,[-X,h-.06,.004],[X,h-.06,.004],[skew,h+ridge,.004],null,.79)
   for(const f of sides)wf.beam('oak',rim,[f*L*.41,h,.04],[skew,h+ridge*.75,.04],.086)
  }else if(isGable&&id!=='krell'&&id!=='elf'){
   const mat=il.upper==='stone'?'stone':il.upper==='brick'?'brick':il.upper==='boards'?'oak':'lime',col=il.upper==='stripes'?il.paperPair.a:il.upperCol
   if(id==='gral'){
    // The upturned roof rises above a straight gable on either side of
    // the ridge. Fit the end boards to its rounded section.
    const arch=i=>{
     const t=i*.081
     return [(L*.5+.04)*sin(t*PI/2)/sin(.405*PI),h+ridge*(.88*(1-abs(t)**1.58)**.67+.105),.004]
    }
    for(let i=-10;i<10;i++){
     const a=arch(i),c=arch(i+1)
     wf.face('oak',i%2?wood:rim,[a[0],h-.02,.004],[c[0],h-.02,.004],c,a,.76)
    }
   }else if(gambrel){
    const u=L/2*.625,y=h+ridge*.52
    wf.face(mat,col,[-L/2,h,.004],[L/2,h,.004],[u,y,.004],[-u,y,.004],.94)
    wf.face(mat,col,[-u,y,.004],[u,y,.004],[0,h+ridge+.03,.004],undefined,.94)
   }else wf.face(mat,col,[-L/2,h,.004],[L/2,h,.004],[0,h+ridge+.03,.004],undefined,.94)
  }

  // Interior window & door casings, sills, curtains, daylight shafts
  trimOpenings(wf,hs,fy,il,b,seed,name)
 }

 yield
 // 3. Structural crosswise roof trusses (aligned with the TRUE roof span!)
 const rm=frontGable?m.at(0,0,0,PI/2):m,rw=frontGable?d:w,rd=frontGable?w:d
 const rX=rw/2-wallIn,rZ=rd/2-wallIn
 const nTruss=max(2,round(rw/2.4))
 for(let i=1;i<nTruss;i++){
  const tx=-rw/2+i*rw/nTruss
  // Tie beam across the room + diagonal knee braces + king post to ridge
  rm.box('oak',il.beamCol,tx,h-.18,0,.14,.18,rd-wallIn*2+.06,.74)
  if(id!=='krell'&&ridge>=1.2){
   rm.box('oak',il.beamCol,tx,h-.04,0,.12,ridge+.02,.12,.72)
   for(const f of sides){
    rm.beam('oak',il.beamCol,[tx,h-.14,f*(rZ-.05)],[tx,h-.68,f*rZ],.1,.1)
    rm.beam('oak',il.beamCol,[tx,h+.08,0],[tx,h+ridge*.52,f*rZ*.48],.09,.09)
   }
  }
 }
 // Ridge purlin along the full peak
 if(id!=='krell')rm.box('oak',il.beamCol,0,h+ridge-.14,0,rw-wallIn*2+.08,.14,.14,.7)

 return il
}

// --- Chapel Builder ---

const CHAPEL_GLASS=[
 {cols:[0x3b6fb5,0xe5b64d,0x8c2e32],field:0xeadfc4,edge:0x2b4570,heart:0xf2c85c,cast:[0x7ba8e8,0xf5d67a,0xc96c62]},
 {cols:[0x3c7d5e,0xe8bd52,0x4a7ea8],field:0xe8e4ce,edge:0x2b5442,heart:0xf4ce62,cast:[0x84c4a2,0xf4da84,0x8db8dc]},
 {cols:[0x8f343c,0xe6b54c,0x45689e],field:0xefe2c6,edge:0x5d242a,heart:0xf7cf60,cast:[0xd87c74,0xf4d47c,0x8aa8dc]},
 {cols:[0x427c94,0xe8c468,0x6e8c52],field:0xeae4d2,edge:0x2b5263,heart:0xf2d072,cast:[0x8ec4d8,0xf4dc92,0xa6c488]}
]
const RUNNER_DYES=[0x7d2926,0x27463c,0x2a3d5c,0x6e3528]

function furnishChapel(kit,m,b,sp,ctx,il){
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.18
 const {seed,ridge,frontGable,gambrel,holes,hearth}=ctx
 const gp=CHAPEL_GLASS[seed%CHAPEL_GLASS.length]
 const dye=RUNNER_DYES[(seed>>1)%RUNNER_DYES.length]
 const backZ=-d/2+wallIn

 // 1. Chancel dais + moulded oak step + woven central aisle carpet runner
 const daisW=w-wallIn*2-.16,daisD=2.15,daisH=.24,daisZ=-Z+.95
 m.box('oak',0x6c4c30,0,fy,daisZ,daisW,daisH-.04,daisD,.82)
 m.box('oak',0x8a6440,0,fy+daisH-.04,daisZ,daisW+.06,.045,daisD+.08,.92)
 // Central aisle carpet runner from doorway up over the chancel step
 const runW=min(1.22,max(.92,w*.17)),zDoor=Z-.08,zStep=daisZ+daisD/2+.05
 const strip=(z0,z1,y0,y1)=>{
  m.face('canvas',dye,[-runW/2,y0,z0],[runW/2,y0,z0],[runW/2,y1,z1],[-runW/2,y1,z1],.92)
  for(const f of sides){
   const u=f*(runW/2-.1),v=f*(runW/2-.045)
   m.face('canvas',gilt,[min(u,v),y0+.003,z0],[max(u,v),y0+.003,z0],[max(u,v),y1+.003,z1],[min(u,v),y1+.003,z1],.96)
  }
 }
 if(m.style.id==='human'){
  strip(zDoor,zStep,fy+.012,fy+.012)
  strip(zStep,zStep-.01,fy+.012,fy+daisH+.012)
  strip(zStep-.01,daisZ-.35,fy+daisH+.012,fy+daisH+.012)

 }else {
  const n=max(2,round((zDoor-zStep)/1.18)),span=(zDoor-zStep)/n
  for(let i=0;i<n;i++)floorWork(m.at(0,fy,zStep+(i+.5)*span),runW,span*.93)
  floorWork(m.at(0,fy+daisH,daisZ+.57),runW,.84)
 }

 // 2. Panelled altar table with white linen cloth, antependium frontal, cross, candlesticks & bible
 const ay=fy+daisH,az=-Z+.56,aw=min(2.15,w*.32),ad=.76
 contactShadow(m,0,az,aw,ad,ay,.08,.18)
 if(m.style.id==='human'){
  m.box('oak',walnut,0,ay,az,aw,.94,ad,.84)
  // Fielded oak panels + embroidered coloured frontal & crisp linen mensa cloth
  const altFront=m.at(0,ay,az+ad/2+.006)
  for(let i=-1;i<=1;i++)fielded(altFront,0x775234,i*aw*.31-aw*.13,i*aw*.31+aw*.13,.14,.84,0,.04)
  m.box('canvas',dye,0,ay+.18,az+ad/2+.022,aw*.56,.74,.018,.94)
  m.box('canvas',gilt,0,ay+.48,az+ad/2+.034,.055,.32,.01,.98)
  m.box('canvas',gilt,0,ay+.62,az+ad/2+.034,.22,.05,.01,.98)
  m.box('oak',honey,0,ay+.94,az,aw+.12,.06,ad+.1,.92)
 }else localCounter(m.at(0,ay,az),aw,1)
 // White linen altar cloth hanging over the front & ends
 m.box('canvas',cream,0,ay+1.0,az,aw+.14,.02,ad+.12,.98)
 m.box('canvas',cream,0,ay+.84,az+ad/2+.055,aw+.14,.17,.015,.96)
 for(const f of sides)m.box('canvas',cream,f*(aw/2+.065),ay+.78,az,.015,.23,ad+.12,.95)
 // Brass altar candlesticks with lit flickering tapers, altar cross & open lectionary
 for(const f of sides){
  const cx=f*(aw*.36)
  lathe(m,'brass',brass,cx,ay+1.02,az-.05,[[.085,0],[.09,.02],[.035,.06],[.025,.24],[.05,.28],[.03,.32],[.06,.37],[.001,.38]],10)
  taper(m,cx,ay+1.4,az-.05,.88,0)
  if(aw>1.8){
   const cx2=f*(aw*.23)
   lathe(m,'brass',brass,cx2,ay+1.02,az-.1,[[.065,0],[.07,.016],[.024,.05],[.02,.17],[.045,.22],[.001,.23]],8)
   taper(m,cx2,ay+1.25,az-.1,.76,0)
  }
 }
 m.effect('halo',0,ay+1.55,az-.05,2.4)
 // Stepped brass altar cross standing on the retable ledge
 m.box('oak',walnut,0,ay+1.02,az-.22,aw*.72,.14,.18,.84)
 m.box('brass',brass,0,ay+1.16,az-.22,.22,.05,.14,.92)
 m.box('brass',gilt,0,ay+1.21,az-.22,.055,.68,.04,.98)
 m.box('brass',gilt,0,ay+1.64,az-.22,.38,.055,.04,.98)
 // Open scripture book on a low oak desk on the altar
 m.box('oak',0x7a5434,.02,ay+1.02,az+.14,.42,.08,.3,.88)
 if(has('tomes'))m.put('tomes',.02,ay+1.08,az+.14,.05,.88)

 // 3. Carved oak pulpit / lectern to one side of the chancel (clear of keeper at x=0)
 const pSide=seed%2?1:-1,px=pSide*min(X-.95,aw/2+.78),pz=-Z+1.35
 contactShadow(m,px,pz,.72,.68,ay,.06,.18)
 m.box('oak',walnut,px,ay,pz,.66,.12,.64,.82)
 m.box('oak',0x6d4b30,px,ay+.12,pz,.54,1.02,.5,.86)
 fielded(m.at(px,ay,pz+.254),0x7c5738,-.22,.22,.22,1.06,0,.035)
 m.box('oak',honey,px,ay+1.14,pz,.68,.07,.6,.92)
 // Slanted reading desk & candle on the pulpit
 m.face('oak',honey,[px-.28,ay+1.21,pz+.22],[px+.28,ay+1.21,pz+.22],[px+.28,ay+1.32,pz-.16],[px-.28,ay+1.32,pz-.16],.95)
 if(has('books'))m.put('books',px-.04,ay+1.25,pz+.04,0,.78)
 taper(m,px+pSide*.24,ay+1.21,pz-.1,.8,1.1)

 // 4. Low oak communion rail flanking the central aisle at the chancel step
 const railZ=daisZ+daisD/2-.12,gapX=runW/2+.12
 for(const f of sides){
  const x0=f*gapX,x1=f*(daisW/2-.16),rl=abs(x1-x0)
  if(rl<.45)continue
  const xm=(x0+x1)/2
  m.box('oak',walnut,xm,ay,railZ,rl,.06,.1,.82)
  m.box('oak',honey,xm,ay+.68,railZ,rl+.06,.065,.14,.92)
  m.box('oak',walnut,x0,ay,railZ,.09,.72,.1,.86)
  m.box('oak',walnut,x1,ay,railZ,.09,.72,.1,.86)
  const nb=max(2,round(rl/.26))
  for(let i=1;i<nb;i++)m.round('oak',0x7a5536,x0+f*i*rl/nb,ay+.06,railZ,.024,.62,.022,6)
 }

 // 5. Coloured stained-glass chancel window + rose window casting coloured light
 const backW=m.at(0,0,backZ,0)
 const sw=min(1.65,w*.26),sh=min(1.85,h-1.65)
 stained(backW,0,ay+1.18,sw,sh,{...gp,frame:'oak',tone:il.trimCol,seed,cell:.24,heads:2,point:2})
 cast(backW,0,ay+1.18,sw+.2,sh+.3,1.25,gp.cast,{k:.32,floor:ay+.016,shaft:.048,slant:.06})
 if(ridge>=2.1&&frontGable&&sp.race!=='krell'){
  const rr=min(.88,ridge*.28)
  roseWindow(backW,0,h+ridge*.42,rr,gp.cols,{heart:gp.heart,n:10,tone:il.trimCol,frame:'oak'})
 }
 if(m.style.id!=='human'){
  const posts=backW.at(0,ay,.176)
  stockFrame(posts,sw+.84,h-ay-.1)
  for(const f of sides){
   const wing=posts.at(f*(sw/2+.42),1.94,.16)
   crest(wing,.68,.89)
   if(m.style.id==='krell'||m.style.id==='elf'){
    for(let i=0;i<4;i++)plume(wing,f*(i+.5)*.24,.94,0,m.style.id==='elf'?.76-i*.09:-1.52+i*.19,.137,i%2?cream:m.style.cloth,f*.255)
    wing.box('oak',m.style.wood,f*.53,.94,0,1.16,.07,.09)
   }
  }
 }
 // Side lancet stained-glass heads + gentle coloured floor light from side windows
 const mapHoles=arr=>(arr||[]).map(o=>({...o,x:-o.at}))
 for(const [wf,hs,sl] of [[m.at(-w/2+wallIn,0,0,PI/2),mapHoles(holes?.left),.12],[m.at(w/2-wallIn,0,0,-PI/2),mapHoles(holes?.right),-.12]]){
  for(const o of hs)if(o.kind==='window'){
   const W=o.w,H=o.y1-o.y0
   // Leaded stained-glass transom lights along the top of each side window
   const topY=o.y1-.34,th=.32,nc=max(3,min(5,round(W/.22))),cw=(W-.06)/nc
   wf.box('oak',il.trimCol,o.x,topY-.02,.012,W-.02,.038,.045,.86)
   for(let i=0;i<nc;i++){
    const u0=o.x-(W-.06)/2+i*cw,u1=u0+cw,mid=i===floor(nc/2)
    const c=mid?gp.heart:(i===0||i===nc-1?gp.edge:gp.cols[i%gp.cols.length])
    wf.face('stained',c,[u0+.012,topY+.012,.015],[u1-.012,topY+.012,.015],[u1-.012,o.y1-.025,.015],[u0+.012,o.y1-.025,.015],mid?.95:.82)
    if(i>0)wf.box('plain',0x221d1a,u0,topY,.018,.02,th,.018,.7)
   }
   wf.box('plain',0x221d1a,o.x,topY+th*.5,.018,W-.06,.018,.018,.7)
   windowDaylight(wf,o.x,o.y0,W,H,min(2.8,w*.38),gp.cast,{k:.18,shaft:.032,floorY:fy+.008,slant:sl})
  }
 }

 // 6. Hymn board on the chancel back wall (opposite side from pulpit; geometric plaques, no text!)
 const hx=-pSide*min(X-.65,aw/2+.75)
 backW.box('oak',walnut,hx,ay+1.32,.02,.64,.96,.045,.85)
 backW.box('plain',0x1f1d1b,hx,ay+1.38,.042,.52,.84,.012,.75)
 backW.face('oak',walnut,[hx-.35,ay+2.28,.03],[hx+.35,ay+2.28,.03],[hx,ay+2.48,.03],undefined,.9)
 for(let r=0;r<4;r++){
  const ry=ay+1.48+r*.19
  backW.box('oak',honey,hx,ry,.048,.52,.024,.022,.9)
  // Three brass/ivory numeral tile plaques per row
  const cnt=2+((seed+r)%2)
  for(let k=0;k<cnt;k++)backW.box('lime',paper,hx-(cnt-1)*.065+k*.13,ry+.026,.05,.095,.12,.01,.96)
 }

 // 7. Moulded pews with shaped ends & slanted hymnal book racks (exact placesIn coords!)
 const rows=max(3,floor((d-3.2)/1.15)),span=max(1.2,X-.7)
 const bookCols=[0x5c2320,0x273b54,0x2c4a38,0x4a3324,0x6e3a28]
 for(let r=0;r<rows;r++){
  const pz=-Z+2.57+r*1.12
  for(const f of sides){
   const cut=ctx.stairs&&f>0?.32:0,pw=span-cut,px=f*(X*.52)-cut/2
   contactShadow(m,px,pz,pw,.44,fy,.05,.18)
   if(m.style.id==='human'){
    // Seat plank + moulded front roll + panelled backrest + top rail
    m.box('oak',0x7a5636,px,fy+.42,pz,pw,.055,.38,.88)
    m.box('oak',0x6c4b2e,px,fy+.44,pz+.17,pw,.46,.045,.82)
    m.box('oak',honey,px,fy+.89,pz+.17,pw+.06,.045,.075,.92)
    // Shaped pew ends (base foot + upright + curved arm rest)
    for(const g of sides){
     const ex=px+g*(pw/2-.045)
     m.box('oak',walnut,ex,fy,pz,.08,.94,.42,.8)
     m.box('oak',honey,ex,fy+.94,pz+.04,.095,.05,.46,.9)
    }
   }else seatFrame(m.at(px,fy,pz,PI),pw)
   // Book rack on the back of each pew holding hymnals
   m.box('oak',0x63442a,px,fy+.62,pz+.235,pw-.18,.04,.09,.82)
   m.box('oak',honey,px,fy+.66,pz+.275,pw-.18,.045,.02,.88)
   for(let k=0;k<3;k++){
    if((r*3+k+seed)%5===0)continue
    const bx=px+(k-1)*(pw*.28)
    m.box('canvas',bookCols[(r+k+seed)%bookCols.length],bx,fy+.66,pz+.235,.13,.15,.035,.9)
    m.box('lime',paper,bx,fy+.665,pz+.235,.115,.14,.025,.95)
   }
   m.seat(px,fy+.46,pz,PI,pw*.9,'bench')
  }
 }

 // 8. Chapel cast-iron stove in a clear front corner aligned with exterior stovepipe
 if(hearth){
  const ry=roofHeightAt(hearth.x,hearth.z,w,d,h,ridge,frontGable,gambrel)
  castStove(m,hearth.x,hearth.z,fy,ry,seed,{woodSide:hearth.x>0?-.72:.72,kettle:false})
 }

 // 9. Two warm wrought-iron hanging sanctuary/nave lanterns down the central aisle
 for(const lz of [-Z*.42,Z*.24]){
  const topY=roofHeightAt(0,lz,w,d,h,ridge,frontGable,gambrel)
  const dropY=h-.28
  m.tube('brass',iron,[[0,topY-.06,lz],[0,dropY,lz]],.011,6)
  pendant(m,0,dropY,lz,.88,3.4)
 }
 // Warm interior lighting (stronger golden glow in evening/night!)
 const lp=m.point(0,h-.6,-Z*.1)
 kit.lights?.push({x:lp[0],y:lp[1],z:lp[2],colour:roomLight(m),power:7.5,on:g=>.55+.85*(1-(g.day??1))})
}


// --- Store Builder (General Store / Trade Outfitter) ---

const GLAZES=[0x9e3229,0xc79232,0x2e5846,0x2f4b70,0xd6c7a8,0x7d4429,0x4c6654]
const CLOTH_COLS=[0x8c2e2b,0x2c4a6b,0x355947,0xb88d42,0xcfc2a7,0x61394b,0x526348]

// Row of colourful banded pantry crocks on a shelf (+z faces customer).
function crockRow(m,x,y,z,w,seed){
 const n=max(3,min(6,floor(w/.13))),step=w/n
 for(let i=0;i<n;i++){
  const tx=x-w/2+(i+.5)*step,h=.14+.04*((i+seed)%2),c=GLAZES[(i*3+seed)%GLAZES.length]
  m.round('plain',0x9a6843,tx,y,z,.039,h+.012,.036,8)
  m.round('plain',c,tx,y+.012,z,.055,h-.036,.047,8)
  m.round('lime',paper,tx,y+h*.42,z,.052,.038,.052,8)
 }
}

// Neat stack of rolled wool/cotton cloth bolts on a shelf.
function clothStack(m,x,y,z,w,seed){
 const n=max(2,min(4,floor(w/.19))),step=w/n
 for(let i=0;i<n;i++){
  const bx=x-w/2+(i+.5)*step,c=CLOTH_COLS[(i*5+seed)%CLOTH_COLS.length]
  m.box('canvas',c,bx,y,z,.14,.11,.26,.9)
  m.box('canvas',CLOTH_COLS[(i*5+seed+2)%CLOTH_COLS.length],bx,y+.11,z,.13,.1,.25,.88)
  if((i+seed)%2===0)m.box('canvas',CLOTH_COLS[(i*5+seed+4)%CLOTH_COLS.length],bx,y+.21,z,.12,.09,.23,.92)
 }
}

// Painted dry-goods caddies / wooden tea chests on a shelf.
function goodsBoxes(m,x,y,z,w,seed){
 const cols=[0x7d2d25,0x274038,0x34465e,0xa67c37,0x5e422b]
 const n=max(2,min(4,floor(w/.22))),step=w/n
 for(let i=0;i<n;i++){
  const bx=x-w/2+(i+.5)*step,bh=.16+.06*((i+seed)%3),c=cols[(i*2+seed)%cols.length]
  m.box('oak',c,bx,y,z,.17,bh,.2,.88)
  m.box('brass',gilt,bx,y+bh*.5,z+.103,.11,.05,.006,.95)
 }
}

// Brown linen twine-tied parcel sitting on a counter or shelf.
function parcel(m,x,y,z,W=.26,H=.12,D=.2,a=0){
 const g=m.at(x,y,z,a)
 g.box('canvas',0xb89c72,0,0,0,W,H,D,.9)
 g.box('canvas',0x6e5438,0,0,0,.018,H+.008,D+.008,.8)
 g.box('canvas',0x6e5438,0,0,0,W+.008,H+.008,.018,.8)
}

// Counting frame with uneven columns of amber and bone beads.
function reckoner(m,x,y,z){
 const a=m.at(x,y,z,.1)
 for(const f of sides){
  a.box('oak',walnut,.202*f,0,0,.04,.325,.065)
  a.box('oak',honey,0,f<0?0:.3,0,.44,.033,.073)
  a.box('brass',brass,.2*f,0,0,.063,.04,.18)
 }
 for(let i=0;i<6;i++){
  const u=(i-2.5)*.06
  a.round('brass',brass,u,.03,0,.005,.28,.005,5)
  for(let j=0;j<5;j++)a.round('plain',j%2?cream:0xb45621,u,.036+.031*j+(j>i?.106:0),0,.024,.027,.023,7)
 }
}

const TRADE_STOCK={
 quarry:{
  shelf:['jar','flask','lantern','compass','hammer','bottle','mug','bolts','jug','pewter'],
  floor:['barrel','crate','keg','sack','pick','bucket','coil','chest'],
  hang:['lantern','bucket','coil','pan','ham','garlic'],
  tools:['pick','hammer','spade','axe','lantern','coil']
 },
 fishing:{
  shelf:['jar','jug','bottle','flask','lantern','compass','bolts','bowl','mug','pewter'],
  floor:['barrel','fishbasket','netheap','coil','keg','crate','bucket','sack'],
  hang:['coil','lantern','bucket','herbs','ham','pan'],
  tools:['coil','lantern','hatchet','bucket','coil','compass']
 },
 timber:{
  shelf:['flask','bolts','jar','jug','bottle','lantern','mug','plates','plane','pewter'],
  floor:['barrel','sack','grain','crate','keg','bucket','chest','coil'],
  hang:['ham','pan','bucket','lantern','coil','onions'],
  tools:['axe','saw','hatchet','plane','coil','lantern']
 },
 farm:{
  shelf:['jar','cheese','loaf','pitcher','bowl','plates','bottle','bolts','flask','mug'],
  floor:['barrel','apples','potato','sack','grain','pumpkin','cabbage','crate'],
  hang:['garlic','onions','herbs','ham','handbasket','bucket'],
  tools:['spade','trowel','coil','herbs','axe','bucket']
 },
 rail:{
  shelf:['lantern','compass','flask','bottle','jar','bolts','case','pewter','compass','mug'],
  floor:['crate','chest','barrel','sack','case','keg','coil','bucket'],
  hang:['lantern','coil','bucket','ham','pan','herbs'],
  tools:['lantern','hammer','pick','coil','compass','case']
 },
 general:{
  shelf:['jar','bottle','bolts','flask','cheese','plates','bowl','pitcher','jug','compass'],
  floor:['barrel','sack','crate','apples','keg','grain','basket','chest'],
  hang:['ham','garlic','onions','herbs','bucket','pan','lantern'],
  tools:['axe','saw','spade','lantern','coil','coil']
 }
}

function furnishStore(kit,m,b,sp,ctx,il){
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.18
 const {seed,ridge,frontGable,gambrel,holes,hearth}=ctx
 const st=TRADE_STOCK[il.trade]||TRADE_STOCK.general
 const cw=min(w*.62,4.4),cz=-Z*.28,cy=fy+1.03

 // 1. Panelled oak shop counter with brass scale, reckoner, flat ledger, showcase & parcels
 contactShadow(m,0,cz,cw,.74,fy,.08)
 if(m.style.id==='human'){
  m.box('oak',walnut,0,fy,cz,cw,.96,.68,.84)
  m.box('oak',0x473120,0,fy,cz+.02,cw+.04,.1,.72,.78)
  const cf=m.at(0,fy,cz+.345)
  const cbays=max(3,min(5,round(cw/1.05))),cbw=(cw-.16)/cbays
  for(let i=0;i<cbays;i++){
   const bx=-(cw-.16)/2+(i+.5)*cbw
   fielded(cf,0x734f32,bx-cbw*.42,bx+cbw*.42,.15,.88,0,.04)
  }
  // Overhanging honey-oak counter slab with brass edge rail
  m.box('oak',honey,0,fy+.96,cz,cw+.14,.07,0.8,.94)
  m.box('brass',brass,0,fy+.985,cz+.405,cw+.14,.025,.018,.94)
 }else localCounter(m.at(0,fy,cz),cw,1.03)
 // Countertop fittings: reckoner, flat open ledger, brass balance scale, glazed display case, parcels & lamp
 const flip=seed%2?1:-1
 reckoner(m,-flip*cw*.34,cy,cz-.05)
 m.put('ledger',-flip*cw*.1,cy+.01,cz+.02,.08,.82,null,0,-PI/2)
 m.round('plain',0x22201f,-flip*cw*.1+.26,cy,cz-.08,.028,.055,.024,8)
 m.put('scale',flip*cw*.13,cy,cz+.02,-.18,1.02)
 // Glazed countertop display case on the far end with rolled fabric & crocks inside
 const gx=flip*cw*.34
 m.box('oak',walnut,gx,cy,cz-.02,.64,.04,.38,.86)
 m.box('oak',walnut,gx,cy+.25,cz-.02,.64,.03,.38,.86)
 for(const fx of sides)for(const fz of sides)m.box('oak',walnut,gx+fx*.305,cy+.03,cz-.02+fz*.175,.03,.23,.03,.86)
 m.box('glass',0xddeef5,gx,cy+.04,cz-.02,.59,.21,.34,.95)
 m.box('canvas',CLOTH_COLS[seed%CLOTH_COLS.length],gx-.14,cy+.04,cz-.02,.18,.1,.22,.92)
 m.box('canvas',CLOTH_COLS[(seed+2)%CLOTH_COLS.length],gx+.1,cy+.04,cz-.02,.18,.1,.22,.92)
 if(has('jar'))m.put('jar',gx-.12,cy+.28,cz-.02,.3,.78)
 parcel(m,flip*cw*.24,cy,cz-.16,.24,.11,.19,.18)
 parcel(m,flip*cw*.24,cy+.11,cz-.16,.2,.09,.16,-.12)
 // Countertop oil lamp / candle taper
 taper(m,-flip*cw*.22,cy,cz-.18,.9,1.2)
 if(has('jar'))m.put('jar',flip*cw*.01,cy,cz-.18,.4,.86)

 // 2. Floor-to-ceiling back-wall shop dresser packed with crocks, cloth bolts, jars, boxes & crockery
 const backZ=-d/2+wallIn,backW=m.at(0,0,backZ,0)
 const dw=min(w-.76,max(3.6,w*.86)),dd=.38,nb=max(3,min(5,round(dw/1.05))),bw=dw/nb
 const shelfYs=[fy+.82,fy+1.26,fy+1.7,fy+2.14].filter(y=>y<h-.34)
 const topH=shelfYs[shelfYs.length-1]+.44
 contactShadow(m,0,backZ+dd/2,dw,dd,fy,.06)
 // Lower cupboard plinth + fielded doors + brass knobs
 backW.box('oak',walnut,0,fy,dd/2,dw,.8,dd,.82)
 backW.box('oak',honey,0,fy+.8,dd/2+.02,dw+.08,.05,dd+.06,.92)
 // Vertical carcass dividers & back beadboard + crowned cornice
 backW.panel('oak',0x593e28,0,fy+.82,.025,dw-.06,topH-(fy+.82),.76)
 for(let i=0;i<=nb;i++){
  const dx=-dw/2+i*bw
  backW.box('oak',walnut,dx,fy,dd/2,.055,topH-fy,dd,.84)
 }
 backW.box('oak',walnut,0,topH,dd/2+.03,dw+.14,.1,dd+.09,.88)
 backW.box('oak',honey,0,topH+.08,dd/2+.05,dw+.2,.055,dd+.12,.92)
 for(const sy of shelfYs)backW.box('oak',honey,0,sy,dd/2,dw-.04,.045,dd-.02,.88)

 if(m.style.id!=='human'){
  stockFrame(backW.at(0,fy,dd),dw,topH+.07)
  // The front of the rack is seen above the stock, even from the door.
  const g=m.at(0,fy,cz+.18)
  for(const f of sides){
   const post=g.at(f*(cw/2-.085),0,0)
   if(m.style.id==='elf'){
    post.tube('oak',m.style.wood,[[0,1,0],[f*.096,1.69,0],[0,2.12,0],[-f*.51,h-.51,0]],.056,7)
    for(let i=0;i<3;i++)plume(post,-f*i*.17,2.08+i*.12,.06,.45,.116,m.style.cloth,-f*.29)
   }else if(m.style.id==='dwarf'){
    post.box('rock',sp.stone,0,1,0,.155,h-1.42,.216)
    for(let j=0;j<4;j++)post.box('plain',iron,0,1.12+j*.34,0,.18,.066,.234)
    post.beam('plain',iron,[0,h-.92,0],[-f*.55,h-.45,0],.114)
   }else if(m.style.id==='gral'){
    meshNet(post.at(-f*.26,1.63,0),.53,h-2.12)
    post.cord([[0,h-.5,0],[0,1.45,0]],.027)
    crest(post.at(0,1.31,.018),.34,.35)
   }else if(m.style.id==='vesk'){
    for(let i=0;i<5;i++)driedSprig(post.at(-f*.154*i,h-.5,.12,i))
    for(let i=0;i<3;i++)post.beam('oak',m.style.rim,[0,1.04,i*.04],[f*.12,h-.48,i*.04],.036)
   }else if(m.style.id==='krell'){
    for(let i=0;i<4;i++){
     const t=post.at(-f*i*.206,h-.53,.1)
     if(i)t.cord([[0,0,0],[0,-.074*i,0]],.012)
     plume(t,0,-.074*i,0,-.66+i*.13,.08,i%2?cream:m.style.cloth,-f*.12)
    }
   }else{
    post.tube('oak',m.style.wood,[[0,1.02,0],[0,h-.51,0]],.079,7)
    crest(post.at(-f*.23,1.54,0),.67,.8)
   }
  }
  g.box('oak',m.style.rim,0,h-.53,0,cw+.14,.093,.127)
 }

 // Populate every single bay on every shelf!
 for(let i=0;i<nb;i++){
  const bx=-dw/2+(i+.5)*bw,inner=bw-.14
  // Cupboard door panel + brass knob
  fielded(m.at(bx,fy,backZ+dd+.004),0x755235,-inner*.44,inner*.44,.12,.72,0,.035)
  backW.round('brass',gilt,bx+inner*.26,fy+.48,dd+.022,.018,.025,.018,6)

  for(let r=0;r<shelfYs.length;r++){
   const sy=shelfYs[r]+.045,slot=(i*3+r*2+seed)%5
   if(r===0){
    // Bottom shelf: cloth bolts, crockery & preserve jars
    if(slot===0||slot===3)clothStack(backW,bx,sy,.19,inner,.0+seed+i*7)
    else{
     for(let k=-1;k<=1;k++){
      const p=st.shelf[(i*3+k+2+seed)%st.shelf.length]
      if(has(p))backW.put(p,bx+k*inner*.31,sy,.2,k*.35,.86)
     }
    }
   }else if(r===1){
    // Eye-level shelf: colourful crocks, tea caddies, bottles & jars
    if(slot===1||slot===4)crockRow(backW,bx,sy,.2,inner,seed+i*5+r)
    else if(slot===2)goodsBoxes(backW,bx,sy,.19,inner,seed+i*3)
    else{
     for(let k=-1;k<=1;k++){
      const p=st.shelf[(i*5+k+4+seed)%st.shelf.length]
      if(has(p))backW.put(p,bx+k*inner*.31,sy,.21,-k*.25,.88)
     }
    }
   }else if(r===2){
    // Upper-mid shelf: dry-goods boxes, cloth bolts, bottles & hardware
    if(slot===0)goodsBoxes(backW,bx,sy,.19,inner,seed+i*11+2)
    else if(slot===2)clothStack(backW,bx,sy,.19,inner,seed+i*5+3)
    else if(slot===4)crockRow(backW,bx,sy,.2,inner,seed+i*7+9)
    else{
     for(let k of [-1,1]){
      const p=st.shelf[(i*4+k+7+seed)%st.shelf.length]
      if(has(p))backW.put(p,bx+k*inner*.26,sy,.2,k*.4,.86)
     }
    }
   }else{
    // Top shelf: baskets, belts, jugs, parcels & big boxes
    if((i+seed)%2===0){
     parcel(backW,bx-.16,sy,.18,.26,.14,.22,.06)
     const p=st.shelf[(i*2+seed)%st.shelf.length]
     if(has(p))backW.put(p,bx+.18,sy,.19,-.2,.88)
    }else{
     const belts=['compass','coil','pewter','herbs','pitcher','basket']
     for(let k of [-1,1]){
      const p=belts[(i*2+(k>0?1:0)+seed)%belts.length]
      if(has(p))backW.put(p,bx+k*inner*.25,sy,.2,k*.25,.9)
     }
    }
   }
  }
 }

 // 3. Left-wall side shelves & trade tool pegboard (skipping window openings!)
 const mapHoles=arr=>(arr||[]).map(o=>({...o,x:-o.at}))
 const lHoles=mapHoles(holes?.left),leftW=m.at(-w/2+wallIn,0,0,PI/2)
 const lSpans=[]
 {
  let runs=[[-d/2+.55,d/2-.55]]
  for(const o of lHoles)runs=runs.flatMap(([p,q])=>[[p,min(q,o.x-o.w/2-.22)],[max(p,o.x+o.w/2+.22),q]].filter(([u,v])=>v-u>.82))
  for(const [p,q] of runs)lSpans.push([(p+q)/2,min(1.65,q-p-.12)])
 }
 for(let si=0;si<lSpans.length;si++){
  const [sx,sw]=lSpans[si]
  if(si%2===0){
   // Wall-mounted 3-tier dry-goods shelf rack
   for(const f of sides)leftW.box('oak',walnut,sx+f*(sw/2-.03),fy+.85,.14,.05,1.25,.28,.82)
   for(let r=0;r<3;r++){
    const sy=fy+.95+r*.42
    leftW.box('oak',honey,sx,sy,.14,sw,.04,.28,.88)
    if(r===0)crockRow(leftW,sx,sy+.04,.16,sw-.12,seed+si*9)
    else if(r===1)clothStack(leftW,sx,sy+.04,.15,sw-.12,seed+si*7+1)
    else{
     const p0=st.shelf[(si*3+seed)%st.shelf.length],p1=st.shelf[(si*3+2+seed)%st.shelf.length]
     if(has(p0))leftW.put(p0,sx-sw*.24,sy+.04,.16,.2,.84)
     if(has(p1))leftW.put(p1,sx+sw*.24,sy+.04,.16,-.2,.84)
    }
   }
  }else{
   // Wooden hardware / trade tool pegboard rack
   leftW.box('oak',walnut,sx,fy+1.2,.02,sw,.86,.04,.84)
   leftW.box('oak',honey,sx,fy+2.06,.07,sw+.06,.045,.16,.92)
   const nt=max(2,min(4,floor(sw/.34)))
   for(let k=0;k<nt;k++){
    const tx=sx-(sw-.28)/2+k*(sw-.28)/max(1,nt-1)
    leftW.round('brass',brass,tx,fy+1.78,.06,.014,.06,.012,6)
    const tp=st.tools[(k+si+seed)%st.tools.length]
    if(has(tp))leftW.put(tp,tx,fy+1.25,.12,0,.86)
    const hp=st.shelf[(k+seed+3)%st.shelf.length]
    if(has(hp))leftW.put(hp,tx,fy+2.1,.08,k*.3,.78)
   }
  }
 }

 // 4. Overhead wrought-iron hanging goods rail above the counter (hams, garlic, buckets, lanterns, coils)
 const railZ=cz+.16,railW=cw*.86,railY=max(2.38,h-.38)
 for(const fx of sides){
  const rx=fx*(railW*.42),topY=roofHeightAt(rx,railZ,w,d,h,ridge,frontGable,gambrel)
  m.tube('plain',0x242220,[[rx,topY-.06,railZ],[rx,railY,railZ]],.014,6)
 }
 m.tube('plain',0x242220,[[-railW/2,railY,railZ],[railW/2,railY,railZ]],.018,6)
 const nh=max(4,min(7,round(railW/.56)))
 for(let i=0;i<nh;i++){
  const hx=-railW/2+(i+.5)*railW/nh
  const hp=st.hang[(i+seed)%st.hang.length]
  const drop=hp==='ham'?.62:(hp==='garlic'||hp==='herbs'||hp==='onions'?.52:.48)
  m.tube('plain',0x2b2927,[[hx,railY,railZ],[hx,railY-.18,railZ]],.008,5)
  if(has(hp))m.put(hp,hx,railY-drop,railZ,i*.7,hp==='ham'?.78:.86)
 }

 // 5. Grouped floor barrels, grain sacks, crates & produce baskets (clear of all stands/seats!)
 const putFloor=(list,x,z,a=0,sc=1,idx=0)=>{
  const p=list[(idx+seed)%list.length]
  if(has(p)){contactShadow(m,x,z,.55,.55,fy,.05);m.put(p,x,fy,z,a,sc)}
 }
 // Left-front merchandising cluster (barrel + crate topped with produce/trade goods + grain sack)
 if(has('barrel')){contactShadow(m,-X+.38,Z*.1,.62,.62,fy,.05);m.put('barrel',-X+.38,fy,Z*.1,.35,1)}
 if(has('crate')){
  contactShadow(m,-X+.38,Z*.52,.64,.64,fy,.05);m.put('crate',-X+.38,fy,Z*.52,-.12,.96)
  const topProd=st.floor.find(k=>!['barrel','crate','chest','keg'].includes(k))||'apples'
  if(has(topProd))m.put(topProd,-X+.38,fy+.56,Z*.52,.4,.95)
 }
 if(has('sack'))m.put('sack',-X+.38,fy,Z*.84,.55,.95)
 if(has('crate')){
  contactShadow(m,-X+.36,-Z+.52,.62,.62,fy,.05)
  m.put('crate',-X+.36,fy,-Z+.52,.15,.95)
  const topItem=st.floor[(seed+3)%st.floor.length]
  if(has(topItem)&&topItem!=='barrel'&&topItem!=='crate')m.put(topItem,-X+.36,fy+.56,-Z+.52,-.3,.82)
 }
 // Front-right corner beside door (clear of door at x=0 and stove stools at X-1.5)
 putFloor(st.floor,ctx.stairs?-X+1.09:X-.36,Z-.34,-.4,.94,2)
 if(has('grain'))m.put('grain',ctx.stairs?-X+1.61:X-.86,fy,Z-.32,.25,.88)

 // 6. Woven runner rug in front of the counter, framed print/chart, coat rack by door
 wovenRug(m,['rug','kilim','faded'][seed%3],0,fy,cz+.95,min(2.6,cw*.68),1.15,0)
 if(w>=6.2){
  hangCoats(m,sp,ctx,w/2-1.25,fy,seed,3,['front'])
  hangPrint(m,sp,ctx,'front',['chart','pilot','hanging'][seed%3],w/2-.6,fy+1.62,.62,.47,il.trimCol)
 }

 // 7. Aligned cast-iron stove + warm overhead hanging shop lamps
 const sx=hearth?hearth.x:X-.6,sz=hearth?hearth.z:Z*.4
 const ry=roofHeightAt(sx,sz,w,d,h,ridge,frontGable,gambrel)
 castStove(m,sx,sz,fy,ry,seed,{woodSide:.42,kettle:true})

 for(const lz of [cz+.08,Z*.46]){
  const topY=roofHeightAt(0,lz,w,d,h,ridge,frontGable,gambrel),dropY=h-.3
  m.tube('brass',iron,[[0,topY-.06,lz],[0,dropY,lz]],.011,6)
  pendant(m,0,dropY,lz,.86,3.5)
 }
 const lp=m.point(0,h-.6,cz+.45)
 kit.lights?.push({x:lp[0],y:lp[1],z:lp[2],colour:roomLight(m),power:7.5,on:g=>.55+.85*(1-(g.day??1))})
}


// --- Inn / Tavern Builder ---

const BOTTLE_COLS=[0x2a5c36,0x7d4c1e,0x6e2426,0x274566,0x9e6a26,0x334f2c]

// Row of gleaming turned glass bottles along a tavern back-bar shelf.
export function bottleRow(m,x,y,z,w,seed){
 const n=max(4,min(8,floor(w/.11))),step=w/n
 for(let i=0;i<n;i++){
  const bx=x-w/2+(i+.5)*step,bh=.18+.06*((i+seed)%3),c=BOTTLE_COLS[(i*3+seed)%BOTTLE_COLS.length]
  m.round('plain',c,bx,y,z,.034,bh*.68,.034,8)
  m.round('plain',c,bx,y+bh*.66,z,.015,bh*.34,.015,6)
  m.round('oak',0x8f6b47,bx,y+bh*.98,z,.013,.022,.013,6)
  if((i+seed)%2===0)m.round('lime',paper,bx,y+bh*.26,z,.036,.06,.036,8)
 }
}

// Fanned playing cards, draw deck, and brass coin pot on a tavern table (geometric, no text).
function cardGame(m,x,y,z,seed){
 const card=(cx,cz,a,pip)=>{
  const g=m.at(cx,y+.004,cz,a)
  g.box('lime',0xf2e9d5,0,0,0,.065,.004,.092,.96)
  g.box('canvas',pip,0,.003,0,.02,.003,.026,.92)
 }
 // Neat draw deck + upturned card + stacked brass coins in the middle
 m.box('lime',0xe8dcc2,x,y+.002,z,.066,.024,.094,.92)
 m.box('canvas',0x7d2926,x,y+.026,z,.062,.004,.088,.9)
 card(x+.11,z+.02,.35,0x9e2a24)
 card(x-.11,z-.04,-.25,0x22201e)
 // Two fanned hands on opposite sides of the table
 for(let i=-1;i<=1;i++){
  card(x-.24+i*.045,z+.24+abs(i)*.01,i*.28+(seed%3)*.1,i===0?0x9e2a24:0x22201e)
  card(x+.22+i*.045,z-.25-abs(i)*.01,PI+i*.25,i===0?0x22201e:0x9e2a24)
 }
 // Small brass coin stacks beside the pot
 for(let c=0;c<4;c++)m.round('brass',gilt,x+.02+c*.034,y+.002,z+.12+(c%2)*.02,.015,.006+.005*(c%3),.015,8)
}

// Timber staircase rising to upstairs guest rooms with turned balusters & braided hemp rope across bottom.
function innStair(m,x0,x1,z,fy,topY,il){
 const run=x1-x0,sw=.82,steps=10,rise=(topY-fy)/steps,tread=run/steps
 contactShadow(m,(x0+x1)/2,z,run,sw,fy,.06)
 // Twin sloped oak stringers
 for(const f of sides){
  m.beam('oak',walnut,[x0,fy+.08,z+f*(sw/2-.04)],[x1,topY-.06,z+f*(sw/2-.04)],.07,.2)
 }
 // Solid risers & overhanging honey-oak treads
 for(let i=0;i<steps;i++){
  const sx=x0+(i+.5)*tread,sy=fy+i*rise
  m.box('oak',0x5a3e28,sx-tread*.45,sy,z,.04,rise,sw-.08,.78)
  m.box('oak',honey,sx,sy+rise-.04,z,tread+.05,.045,sw-.04,.9)
  // Under-stair dark panelled spandrel wall on the higher half
  if(i>=3)m.box('oak',0x4d3421,sx,fy,z,tread+.01,sy-fy,sw-.12,.76)
 }
 // Upper landing deck with panelled drop apron & railing
 const landW=.68,landX=x1+landW/2-.06
 m.box('oak',walnut,landX,topY-.14,z,landW,.14,sw+.1,.82)
 m.box('oak',honey,landX,topY-.02,z,landW+.06,.045,sw+.14,.92)
 // Inner handrail & turned oak balusters facing the tavern room (-z side)
 const rz=z-sw/2+.04
 m.beam('oak',honey,[x0,fy+.96,rz],[x1,topY+.88,rz],.065,.055)
 m.box('oak',honey,landX,topY+.86,rz,landW,.055,.065,.92)
 for(let i=1;i<steps;i++){
  const bx=x0+i*tread,by=fy+i*rise
  m.round('oak',0x735032,bx,by,rz,.022,.88,.022,6)
 }
 for(const fx of [-.22,.02,.24])m.round('oak',0x735032,landX+fx,topY,rz,.022,.86,.022,6)
 // Two sturdy bottom newel posts with turned finials + sagging braided hemp rope across foot of stair!
 for(const f of sides){
  const pz=z+f*(sw/2-.02)
  m.box('oak',walnut,x0-.03,fy,pz,.12,1.06,.12,.86)
  lathe(m,'oak',honey,x0-.03,fy+1.06,pz,[[.065,0],[.055,.04],[.072,.09],[.045,.15],[.001,.18]],8)
  m.round('brass',gilt,x0-.03,fy+.78,pz-f*.07,.022,.026,.022,6)
 }
 m.tube('hemp',0xc8b086,[
  [x0-.03,fy+.78,z-sw/2+.06],
  [x0-.04,fy+.69,z-sw*.18],
  [x0-.04,fy+.66,z],
  [x0-.04,fy+.69,z+sw*.18],
  [x0-.03,fy+.78,z+sw/2-.06]
 ],.024,8)
}

function furnishInn(kit,m,b,sp,ctx,il){
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.18
 const {seed,ridge,frontGable,gambrel,hearth}=ctx
 const bx=-X*.35,barW=w*.42,barZ=-Z+1.29,by=fy+1.09

 // 1. Panelled tavern bar with brass footrail, keg, tankards, bottles & flat guest register
 contactShadow(m,bx,barZ,barW,.76,fy,.08)
 if(m.style.id==='human'){
  m.box('oak',walnut,bx,fy,barZ,barW,1.02,.68,.84)
  m.box('oak',0x452f1e,bx,fy,barZ+.02,barW+.04,.1,.72,.78)
  const bf=m.at(bx,fy,barZ+.345),bbays=max(3,min(5,round(barW/1.05))),bbw=(barW-.16)/bbays
  for(let i=0;i<bbays;i++){
   const fx=-(barW-.16)/2+(i+.5)*bbw
   fielded(bf,0x704c30,fx-bbw*.42,fx+bbw*.42,.15,.94,0,.04)
  }
  // Overhanging elm bar top + gleaming brass footrail on brackets
  m.box('oak',honey,bx,fy+1.02,barZ,barW+.16,.07,0.82,.94)
  m.box('brass',brass,bx,fy+1.045,barZ+.415,barW+.16,.024,.018,.94)
  m.tube('brass',brass,[[bx-barW*.46,fy+.16,barZ+.47],[bx+barW*.46,fy+.16,barZ+.47]],.018,8)
  for(const fx of [-.42,-.14,.14,.42]){
   m.tube('brass',brass,[[bx+fx*barW,fy+.01,barZ+.47],[bx+fx*barW,fy+.16,barZ+.47]],.014,6)
   m.tube('brass',brass,[[bx+fx*barW,fy+.16,barZ+.35],[bx+fx*barW,fy+.16,barZ+.47]],.014,6)
  }
 }else localCounter(m.at(bx,fy,barZ),barW,1.09)
 // Bar counter items: oak keg on cradle, bottles, tankards, mugs, cheese, ledger & candles
 m.put('keg',bx-barW*.34,by,barZ-.02,.25,.95)
 m.box('brass',gilt,bx-barW*.34,by+.14,barZ+.24,.03,.03,.1,.95)
 m.put('bottle',bx-barW*.14,by,barZ-.12,.2,1);m.put('bottle',bx-barW*.08,by,barZ-.18,-.3,.92)
 m.put('tankard',bx+.02,by,barZ+.08,.5,1);m.put('mug',bx+.14,by,barZ+.14,-.4,.95)
 m.put('cheese',bx+barW*.22,by,barZ-.06,.1,.9);m.put('bowl',bx+barW*.12,by,barZ-.12,0,.85)
 m.put('ledger',bx+barW*.35,by+.01,barZ+.06,-.12,.8,null,0,-PI/2)
 taper(m,bx-barW*.22,by,barZ-.16,.9,1.1);taper(m,bx+barW*.28,by,barZ-.18,.88,2.2)

 // 2. Back-bar bottle dresser with framed mirror & glowing bottle rows (leaves aisle for keeper at z=-Z+.46)
 const backZ=-d/2+wallIn,backW=m.at(bx,0,backZ,0),dw=min(barW+.2,4.4),dd=.32
 contactShadow(m,bx,backZ+dd/2,dw,dd,fy,.05)
 backW.box('oak',walnut,0,fy,dd/2,dw,.82,dd,.82)
 backW.box('oak',honey,0,fy+.82,dd/2+.02,dw+.08,.045,dd+.05,.92)
 backW.panel('oak',0x4f3622,0,fy+.86,.02,dw-.06,1.62,.76)
 for(const fx of [-.5,-.22,.22,.5])backW.box('oak',walnut,fx*dw,fy,dd/2,.055,2.52,dd,.84)
 backW.box('oak',walnut,0,fy+2.48,dd/2+.03,dw+.14,.1,dd+.09,.88)
 backW.box('oak',honey,0,fy+2.56,dd/2+.05,dw+.2,.05,dd+.12,.92)
 if(m.style.id!=='human')stockFrame(backW.at(0,fy,.16),dw,2.68)
 // Central dark-oak back-bar bay with framed tavern print & extra bottle shelf
 const mw=dw*.42
 backW.box('oak',0x452f1e,0,fy+.86,.035,mw-.08,1.62,.025,.76)
 framedPrint(backW,['hanging','chart','kilim'][seed%3],0,fy+1.82,.045,mw-.36,.84,walnut)
 backW.box('oak',honey,0,fy+1.26,dd/2,mw-.06,.04,dd-.02,.88)
 bottleRow(backW,0,fy+1.3,.17,mw-.14,seed+43)
 for(const sy of [fy+.88,fy+1.36,fy+1.84,fy+2.26]){
  for(const side of sides){
   const sx=side*dw*.36,sw=dw*.26
   backW.box('oak',honey,sx,sy,dd/2,sw,.04,dd-.02,.88)
   if(sy<fy+1.9)bottleRow(backW,sx,sy+.04,.17,sw-.08,seed+(side>0?11:3)+round(sy*10))
   else{
    for(const k of [-1,1]){
     const p=['tankard','jug','mug','pitcher','plates','pewter'][abs(round(sy*10)+k+seed)%6]
     if(has(p))backW.put(p,sx+k*sw*.24,sy+.04,.17,k*.3,.88)
    }
   }
  }
 }
 // Bottle row on the mirror ledge too
 bottleRow(backW,0,fy+.865,.18,mw-.14,seed+29)
 // Overhead wrought-iron bar beam with hanging herbs & lanterns
 const brY=max(2.38,h-.38)
 for(const f of sides){
  const rx=bx+f*barW*.38,topY=roofHeightAt(rx,barZ+.08,w,d,h,ridge,frontGable,gambrel)
  m.tube('plain',0x242220,[[rx,topY-.06,barZ+.08],[rx,brY,barZ+.08]],.013,6)
 }
 m.tube('plain',0x242220,[[bx-barW*.42,brY,barZ+.08],[bx+barW*.42,brY,barZ+.08]],.016,6)
 pendant(m,bx-barW*.24,brY-.16,barZ+.08,.78,3.0)
 pendant(m,bx+barW*.24,brY-.16,barZ+.08,.78,3.0)
 if(has('herbs'))m.put('herbs',bx,brY-.48,barZ+.08,.2,.85)

 // 3. Grand stone/brick hearth fireplace with roaring fire, hourglass, fender & hearth rug
 const hx=hearth?hearth.x:X*.5,hz=hearth?hearth.z:-Z+.32
 const ry=roofHeightAt(hx,hz,w,d,h,ridge,frontGable,gambrel)
 const hMat='rock'
 const hCol=sp.stone,hCol2=0x7a7368
 // Stone hearth slab + wrought-iron fender rail
 contactShadow(m,hx,hz+.24,2.35,1.2,fy,.06)
 m.box('rock',0x6e675e,hx,fy,hz+.28,2.32,.06,1.16,.84)
 m.box('rock',0x857e72,hx,fy+.045,hz+.28,2.18,.025,1.06,.92)
 m.tube('plain',0x22201e,[[hx-1.0,fy+.15,hz+.44],[hx-1.0,fy+.15,hz+.78],[hx+1.0,fy+.15,hz+.78],[hx+1.0,fy+.15,hz+.44]],.016,6)
 for(const fx of [-1,0,1])m.round('brass',brass,hx+fx*1.0,fy+.15,hz+.78,.024,.04,.024,6)
 // Fireplace jambs, dark soot firebox, lintel, and full-height tapered chimney breast into roof
 for(const f of sides)m.box(hMat,f<0?hCol:hCol2,hx+f*.72,fy+.06,hz,.48,1.28,.82,.84)
 m.box('plain',0x1d1a17,hx,fy+.06,hz-.22,.98,1.08,.28,.7)
 if(m.style.id==='vesk'){
  lathe(m,'lime',0xbd5a38,hx,fy+1.34,hz,[[.96,0],[.92,.25],[.69,.66],[.61,.72]],12)
 }else if(m.style.id==='dwarf'){
  for(let i=0;i<3;i++)m.box('rock',hCol,hx,fy+1.34+i*.22,hz,2.03-i*.24,.21,1.04-i*.1)
  for(const f of sides)m.box('plain',iron,hx+f*.71,fy+.09,hz+.424,.125,1.27,.066)
 }else m.box(hMat,hCol,hx,fy+1.34,hz,1.92,.66,.82,.86)
 m.box(hMat,hCol2,hx,fy+2.0,hz-.04,1.28,max(.7,ry-(fy+2.0)+.16),.72,.82)
 // Heavy carved oak mantelpiece beam projecting cleanly PROUD of the chimney face (hz+.45)
 m.box('oak',walnut,hx,fy+1.3,hz+.44,2.16,.14,.28,.86)
 m.box('oak',honey,hx,fy+1.43,hz+.46,2.24,.055,.32,.94)
 for(const f of sides)m.box('oak',walnut,hx+f*.86,fy+1.16,hz+.46,.12,.16,.22,.82)
 // Sand running between two blown bulbs held by brass pins.
 for(const f of sides){
  m.box('oak',walnut,hx,fy+1.49+(f>0?.29:0),hz+.48,.24,.025,.18)
  m.round('brass',brass,hx+f*.093,fy+1.51,hz+.48,.008,.28,.008,6)
 }
 lathe(m,'glass',cream,hx,fy+1.515,hz+.48,[[.069,0],[.073,.05],[.009,.13],[.073,.21],[.069,.265]],12)
 m.round('plain',honey,hx,fy+1.516,hz+.48,.066,.085,.004,10)
 m.round('plain',honey,hx,fy+1.641,hz+.48,.006,.077,.059,10)
 for(const f of sides){
  lathe(m,'brass',brass,hx+f*.82,fy+1.49,hz+.5,[[.06,0],[.025,.05],[.02,.16],[.045,.2],[.001,.21]],8)
  taper(m,hx+f*.82,fy+1.7,hz+.5,.78,f*1.4)
 }
 if(has('plates'))m.put('plates',hx-.44,fy+1.49,hz+.48,.1,.82)
 if(has('jug'))m.put('jug',hx+.44,fy+1.49,hz+.48,-.3,.82)
 framedPrint(m.at(hx,0,hz+.34,0),['hanging','chart','kilim'][(seed+1)%3],0,fy+2.42,.01,.94,.68,walnut)
 if(m.style.id!=='human'){
  for(const f of sides)crest(m.at(hx+.71*f,fy+.45,hz+.43),.43,.72)
  if(m.style.id==='orc')m.put('trophy',hx,fy+2.39,hz+.67,0,.68)
  if(m.style.id==='gral')meshNet(m.at(hx,fy+1.94,hz+.41),1.34,.93)
  if(m.style.id==='elf'||m.style.id==='krell')for(const f of sides){
   m.tube('oak',m.style.wood,[[hx+f,fy+.14,hz+.39],[hx+f*1.03,fy+1.49,hz+.5],[hx+f*.79,fy+2.25,hz+.4],[hx+f*.48,h-.06,hz+.36]],.066,7)
   plume(m,hx+f*.83,fy+1.95,hz+.48,m.style.id==='elf'?.86:-.53,.15,m.style.cloth,f*.31)
  }
 }
 // Iron andirons, horizontal split firewood logs, roaring animated fire & glowing embers
 for(const f of sides){
  m.box('plain',0x22201e,hx+f*.28,fy+.08,hz+.16,.05,.24,.38,.75)
  m.round('brass',brass,hx+f*.28,fy+.31,hz+.33,.032,.04,.032,6)
 }
 m.round('fire',0xff6e1a,hx,fy+.09,hz+.22,.3,.07,.2,10)
 m.beam('oak',0x332114,[hx-.34,fy+.17,hz+.18],[hx+.34,fy+.17,hz+.24],.085,.085)
 m.beam('oak',0x2b1b10,[hx-.3,fy+.24,hz+.26],[hx+.3,fy+.2,hz+.14],.08,.08)
 if(m.style.id==='orc'){
  m.beam('oak',0x382318,[hx-.82,fy+.18,hz+.54],[hx+.82,fy+.18,hz+.54],.15)
  m.fire(hx,fy+.24,hz+.56,1.69,.67,{depth:.31})
 }else m.fire(hx,fy+.24,hz+.24,.82,.77,{depth:.45})
 m.effect('wick',hx,fy+.16,hz+.26,.64,.28)
 m.effect('halo',hx,fy+.62,hz+.42,2.8)
 m.put('woodpile',hx+1.36,fy,hz+.18,PI/2,.78)
 // Warm woven hearth rug in front of the fender
 wovenRug(m,['kilim','rug','faded'][(seed+2)%3],hx,fy,hz+1.32,1.95,1.05,0)

 // 4. Two tavern tables with panelled wall settles, half-finished meals & playing cards (exact placesIn coords!)
 const mealSide=seed%2?1:-1
 for(const f of sides){
  const tx=f*(X-.98),tz=Z*.15,ty=fy+.78,tw=.86,tl=1.88
  contactShadow(m,tx,tz,tw,tl,fy,.07)
  // Heavy trestle tavern table
  m.box(m.style.id==='dwarf'||m.style.id==='gral'?'rock':'oak',m.style.id==='human'?0x6e4c30:m.style.rim,tx,fy+.72,tz,tw,.065,tl,.9)
  if(m.style.id==='human'){
   m.box('oak',walnut,tx,fy+.22,tz,.09,.09,tl-.48,.8)
   for(const g of sides){
    m.box('oak',walnut,tx,fy,tz+g*(tl/2-.24),tw-.12,.1,.14,.8)
    m.box('oak',0x5e4028,tx,fy+.1,tz+g*(tl/2-.24),.14,.62,.14,.82)
   }
  }else for(const g of sides)trestle(m.at(tx,fy,tz,PI/2),g*(tl/2-.24),tw,.72,m.style)
  // High-backed panelled oak wall settle on outer side (exact placesIn own:true seat!)
  const sx=f*(X-.35)
  contactShadow(m,sx,tz,.44,tl-.12,fy,.05)
  if(m.style.id==='human'){
   m.box('oak',0x765234,sx,fy+.42,tz,.42,.055,tl-.14,.88)
   m.box('oak',walnut,sx+f*.18,fy,tz,.06,1.06,tl-.12,.82)
   m.box('oak',honey,sx+f*.18,fy+1.06,tz,.08,.05,tl-.08,.92)
   for(const g of sides)m.box('oak',walnut,sx,fy,tz+g*(tl/2-.12),.46,.76,.07,.82)
  }else seatFrame(m.at(sx,fy,tz,-f*PI/2),tl-.14)
  m.seat(sx,fy+.46,tz,-f*PI/2,1.5,'bench')

  // Table dressing: one table set with half-finished supper, the other with playing cards & drinks
  if(f===mealSide){
   m.face('canvas',il.accentCol,[tx-.2,ty+.003,tz+tl*.42],[tx+.2,ty+.003,tz+tl*.42],[tx+.2,ty+.003,tz-tl*.42],[tx-.2,ty+.003,tz-tl*.42],.9)
   m.put('plates',tx-.14,ty,tz-.42,.2,.88);m.put('bowl',tx+.16,ty,tz-.32,-.3,.9)
   m.put('loaf',tx-.04,ty,tz+.06,.4,.92);m.put('cheese',tx+.18,ty,tz+.18,-.2,.88)
   m.put('dish',tx-.16,ty,tz+.44,.1,.86);m.put('tankard',tx+.18,ty,tz-.54,.7,.95)
   m.put('mug',tx-.18,ty,tz+.24,-.4,.92);m.put('bottle',tx+.06,ty,tz-.12,.1,.94)
   if(has('spoon'))m.put('spoon',tx+.02,ty+.01,tz-.34,.6,.9)
   taper(m,tx-.02,ty,tz+.32,.86,0)
  }else{
   cardGame(m,tx,ty,tz+.02,seed)
   m.put('tankard',tx-.22,ty,tz-.54,.4,.96);m.put('mug',tx+.2,ty,tz+.52,-.5,.94)
   m.put('bottle',tx+.24,ty,tz-.42,.2,.96);m.put('bowl',tx-.2,ty,tz+.56,0,.85)
   taper(m,tx+.04,ty,tz-.52,.86,1.8)
  }
 }
 // Central woven tavern carpet runner
 wovenRug(m,['rug','kilim','faded'][seed%3],0,fy,Z*.14,min(2.6,w*.26),2.2,0)

 // 5. Timber stair to upstairs guest rooms with braided hemp rope across bottom (front-right bay, clear of all paths!)
 if(!ctx.stairs&&w>=8.2&&d>=6.4){
  const stX0=max(sp.door/2+.75,1.65),stX1=min(w/2-wallIn-.65,4.35),stZ=d/2-wallIn-.95
  if(stX1-stX0>=1.8)innStair(m,stX0,stX1,stZ,fy,min(2.45,h-.7),il)
 }

 // 6. Coat-peg rack with wool cloaks & belts by front door + framed prints on clear walls
 hangPrint(m,sp,ctx,'left',['chart','pilot','hanging'][seed%3],0,fy+1.72,.98,.7,il.trimCol)
 hangCoats(m,sp,ctx,w/2-1.85,fy,seed,4)

 // 7. Overhead wrought-iron & oak wheel chandelier + warm tavern evening light
 const chZ=Z*.12,chY=h-.24,topY=roofHeightAt(0,chZ,w,d,h,ridge,frontGable,gambrel)
 m.tube('plain',0x242220,[[0,topY-.06,chZ],[0,chY+.42,chZ]],.016,6)
 if(m.style.id==='human'){
  const rCh=.58
  for(let i=0;i<6;i++){
   const a0=i*PI/3,a1=(i+1)*PI/3
   m.beam('oak',walnut,[cos(a0)*rCh,chY,chZ+sin(a0)*rCh],[cos(a1)*rCh,chY,chZ+sin(a1)*rCh],.06,.05)
   if(i%2===0)m.tube('plain',0x242220,[[0,chY+.42,chZ],[cos(a0)*rCh,chY+.02,chZ+sin(a0)*rCh]],.01,5)
   taper(m,cos(a0)*rCh,chY+.03,chZ+sin(a0)*rCh,.74,i*.9)
  }
 }else {
  for(const f of sides){
   m.cord([[0,chY+.42,chZ],[f*.59,chY,chZ]],.016)
   crest(m.at(f*.49,chY-.37,chZ),.56,.45)
  }
  m.box('oak',m.style.rim,0,chY,chZ,1.36,.074,.082)
 }
 pendant(m,0,chY-.1,chZ,.9,3.8)
 const lp=m.point(0,h-.55,-Z*.05)
 kit.lights?.push({x:lp[0],y:lp[1],z:lp[2],colour:roomLight(m,0xffaf58),power:8.5,on:g=>.58+.92*(1-(g.day??1))})
}


// --- Home Builder (House / Cabin / Hut) ---

const QUILT_SETS=[
 [0x8e332e,0xdfd3b8,0x2e4a69,0xc2923c],
 [0x2e5846,0xe2d7be,0x8f3a32,0x735234],
 [0x334c6e,0xe6dcc4,0xa85734,0x4c6e55],
 [0x7d323b,0xdfd4bc,0xb88d42,0x37525e]
]

// Wooden bedstead with plump linen pillow & colourful geometric patchwork quilt.
function quiltBed(m,x,z,fy,w,l,seed){
 const cols=QUILT_SETS[seed%QUILT_SETS.length]
 contactShadow(m,x,z,w,l,fy,.07)
 // Bedstead rails, corner posts with turned finials, panelled headboard & footboard
 m.box('oak',walnut,x,fy+.24,z,w,.18,l,.84)
 for(const fx of sides)for(const fz of sides){
  const ph=fz<0?1.12:.72
  m.box('oak',walnut,x+fx*(w/2-.04),fy,z+fz*(l/2-.04),.085,ph,.085,.82)
  lathe(m,'oak',honey,x+fx*(w/2-.04),fy+ph,z+fz*(l/2-.04),[[.048,0],[.035,.04],[.052,.08],[.001,.13]],8)
 }
 m.box('oak',0x6a492e,x,fy+.42,z-l/2+.04,w-.12,.64,.055,.86)
 m.box('oak',honey,x,fy+1.06,z-l/2+.04,w-.06,.05,.075,.92)
 m.box('oak',0x6a492e,x,fy+.38,z+l/2-.04,w-.12,.32,.055,.86)
 // Cream mattress + plump folded pillow at headboard
 m.box('canvas',cream,x,fy+.4,z,w-.1,.18,l-.1,.96)
 m.box('canvas',paper,x,fy+.58,z-l/2+.3,w-.26,.13,.38,.98)
 // Colourful geometric patchwork quilt (3x4 squares + draped side/foot skirt)
 const nx=3,nz=4,qw=w-.08,ql=l-.52,qz0=z-l/2+.5,sqW=qw/nx,sqL=ql/nz
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const sx=x-qw/2+(i+.5)*sqW,sz=qz0+(j+.5)*sqL
  const c=cols[(i+j*2+seed)%cols.length]
  m.box('canvas',c,sx,fy+.575,sz,sqW-.008,.032,sqL-.008,.92)
 }
 // Quilt overhang along inner side & foot
 m.box('canvas',cols[0],x+w/2-.02,fy+.34,qz0+ql/2,.035,.26,ql,.88)
 m.box('canvas',cols[2],x,fy+.34,z+l/2-.02,qw,.26,.035,.88)
}

// Domestic washstand with ceramic pitcher, washbasin, draped towel & optional wall mirror.
function washstand(w,x,fy,z,seed,mirrorX=x){
 const W=.76,D=.44
 w.box('oak',0x68482e,x,fy,z+D/2,W,.74,D,.84)
 fielded(w,0x775336,x-W*.38,x+W*.38,fy+.14,fy+.64,z+D+.005,.03)
 w.box('oak',honey,x,fy+.74,z+D/2+.015,W+.08,.045,D+.05,.92)
 if(mirrorX===x)w.box('oak',0x68482e,x,fy+.78,z+.03,W+.04,.16,.04,.86)
 // Side towel bar + folded cream linen towel
 w.tube('oak',walnut,[[x+W/2+.02,fy+.66,z+.08],[x+W/2+.08,fy+.66,z+.08],[x+W/2+.08,fy+.66,z+D-.06],[x+W/2+.02,fy+.66,z+D-.06]],.014,6)
 w.box('canvas',cream,x+W/2+.085,fy+.34,z+D/2,.035,.33,.24,.95)
 // Washbasin & ceramic pitcher on top
 if(has('bowl'))w.put('bowl',x-.13,fy+.785,z+D/2+.02,0,1.08)
 if(has('pitcher'))w.put('pitcher',x+.18,fy+.785,z+D/2-.02,.3,.92)
 // Framed wall mirror hung ONLY on solid wall (never across a window!)
 if(mirrorX!==null){
  w.box('oak',walnut,mirrorX,fy+1.2,.02,.48,.62,.035,.86)
  w.box('plain',0x333f47,mirrorX,fy+1.25,.038,.38,.52,.012,.76)
  w.box('glass',0x9fb6c2,mirrorX,fy+1.25,.045,.38,.52,.008,.85)
 }
}

// Woven wicker dog bed with plump cushion pad & food bowl by the stove.
function dogBed(m,x,z,fy,seed){
 const c=[0x7d322c,0x345445,0x374c6b,0x9e7134][seed%4]
 contactShadow(m,x,z,.64,.5,fy,.05)
 m.round('oak',0x9a7549,x,fy,z,.32,.14,.25,12)
 m.round('canvas',c,x,fy+.06,z,.27,.1,.2,12)
 m.round('canvas',cream,x-.1,fy+.13,z-.04,.1,.05,.08,8)
 // Little ceramic water bowl beside the bed
 m.round('plain',0x6e5440,x+.38,fy,z+.1,.08,.06,.08,8)
}

// Children's wooden toys: stacked painted building blocks & carved wooden pull-horse.
function homeToys(m,x,z,fy,seed){
 const cols=[0xa6332c,0x2c4e73,0xc99634,0x366147,0xcfbca0]
 // Pyramid of colourful solid wooden blocks (zero text!)
 for(let i=0;i<3;i++)m.box('oak',cols[(i+seed)%cols.length],x-.14+i*.11,fy,z,.095,.095,.095,.92)
 for(let i=0;i<2;i++)m.box('oak',cols[(i+3+seed)%cols.length],x-.085+i*.11,fy+.095,z,.092,.092,.092,.94)
 m.box('oak',cols[(seed+1)%cols.length],x-.03,fy+.187,z,.088,.088,.088,.96)
 // Little carved wooden pull-horse on 4 wheels beside the blocks
 const g=m.at(x+.24,fy,z+.14,.4)
 g.box('oak',0x9e6c3d,0,.04,0,.28,.025,.14,.9)
 for(const fx of sides)for(const fz of sides)g.round('oak',0x593a22,fx*.09,.035,fz*.08,.038,.02,.038,8)
 g.box('oak',0x8a522a,0,.065,0,.22,.13,.07,.88)
 g.box('oak',0x8a522a,.1,.16,0,.07,.12,.06,.9)
 g.box('oak',0x7a4622,.14,.22,0,.1,.06,.055,.92)
 g.box('canvas',0x422d1e,-.12,.11,0,.04,.09,.03,.8)
}

function furnishHome(kit,m,b,sp,ctx,il){
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.18
 const {seed,ridge,frontGable,gambrel,hearth}=ctx
 const roomy=X>2,small=w<5.2

 // 1. Quilt bed in back-left corner (clear of stand(-X+1.7, -Z+1.1) and washstand)
 const bw=small?1.08:1.28,bl=small?1.72:1.96
 const hanging=m.style.id==='elf'||m.style.id==='krell'
 const bedX=-w/2+wallIn+bw/2+.14,bedZ=-d/2+wallIn+bl/2+.14+(hanging&&d>5.6?.54:0)
 if(hanging){
  // Carry the sling and the reading shelf on beams pocketed into the
  // side walls. A tie beam need not fall on either end of a bed.
  for(const f of sides){
   const z=bedZ+(m.style.id==='elf'?f*(bl/2-.06):0)
   if(f<0||m.style.id==='elf'){
    m.box('oak',m.style.wood,0,h-.32,z,w-.32,.17,.16)
    const anchors=m.style.id==='elf'?bw*.25:bw*.5-.05
    for(const g of sides){
     const x=bedX+g*anchors
     m.box('oak',m.style.rim,x,h-.35,z,.142,.22,.19)
     m.cord([[x,h-.15,z-.11],[x,h-.37,z-.11],[x,h-.37,z+.11],[x,h-.15,z+.11]],.017)
    }
   }
  }
 }
 if(m.style.id==='human')quiltBed(m,bedX,bedZ,fy,bw,bl,seed)
 else localBed(m.at(bedX,fy,bedZ),bw,bl,h-fy)
 // Small bedside table with candlestick beside the bed
 if(!small){
  const ntx=bedX+bw/2+.3,ntz=-d/2+wallIn+.42
  if(hanging||m.style.id==='gral'){
   m.box('oak',m.style.rim,ntx,h-.29,ntz-.19,.61,.17,.53)
   for(const f of sides)m.cord([[ntx+f*.2,h,ntz],[ntx+f*.2,fy+.55,ntz+.17],[ntx+f*.2,fy+.55,ntz-.17],[ntx+f*.2,h,ntz-.11]],.013)
  }else if(m.style.id==='vesk')lathe(m,'lime',0xb86338,ntx,fy,ntz,[[.16,0],[.21,.2],[.13,.46],[.17,.56]],10)
  else m.box(m.style.id==='dwarf'?'rock':'oak',0x6e4d30,ntx,fy,ntz,.42,.56,.4,.84)
  m.box('oak',honey,ntx,fy+.56,ntz,.46,.04,.44,.92)
  taper(m,ntx,fy+.6,ntz,.82,.4)
  if(has('books'))m.put('books',ntx+.06,fy+.6,ntz+.08,.2,.68)
 }

 // 2. Washstand with basin, pitcher, towel & mirror on back wall (keeps center window clear!)
 const backW=m.at(0,0,-d/2+wallIn,0),hasBackWin=(ctx.holes?.back||[]).length>0
 if(!small){
  const wx=hasBackWin?(w>=7.2?-1.1:0):0
  const mx=hasBackWin?(w>=7.2?-1.1:-1.02):0
  washstand(backW,wx,fy,.01,seed,mx)
  if(m.style.id!=='human'&&(!hasBackWin||w>=7.2)){
   const shelf=backW.at(wx,fy,.153)
   stockFrame(shelf,1.06,h-.22)
   shelf.box('oak',m.style.rim,0,1.94,0,1.23,.055,.29)
   crockRow(shelf,0,2,0,.99,seed)
  }
 }

 // 3. Aligned cast-iron cookstove in back-right corner + kitchen crockery shelf
 const {x:sx,z:sz}=hearth
 const ry=roofHeightAt(sx,sz,w,d,h,ridge,frontGable,gambrel)
 castStove(m,sx,sz,fy,ry,seed,{woodSide:.42,kettle:true})
 // Wall crockery/spice shelf on back wall near stove
 if(w>=5.5){
  const shx=sx
  backW.box('oak',honey,shx,fy+1.45,.12,.96,.04,.22,.88)
  backW.box('oak',honey,shx,fy+1.86,.12,.96,.04,.22,.88)
  for(const f of sides)backW.box('oak',walnut,shx+f*.42,fy+1.38,.1,.04,.55,.2,.82)
  if(has('plates'))backW.put('plates',shx-.25,fy+1.49,.12,.1,.8)
  if(has('jar'))backW.put('jar',shx+.08,fy+1.49,.12,0,.8)
  if(has('mug'))backW.put('mug',shx+.3,fy+1.49,.12,.3,.8)
  if(has('herbs'))backW.put('herbs',shx-.22,fy+1.9,.12,0,.78)
  if(has('bowl'))backW.put('bowl',shx+.2,fy+1.9,.12,0,.8)
 }

 if(!small&&m.style.id!=='human'){
  const t=backW.at(sx,fy+2.1,.22)
  if(m.style.id==='vesk'){
   t.box('oak',m.style.wood,0,.23,0,1.37,.052,.055)
   for(let i=-2;i<=2;i++)driedSprig(t.at(i*.28,.22,.045,.27*i))
  }else crest(t,.83,.44)
 }
 // 4. Woven dog bed warmed by the stove (snug against back wall, clear of stove stool!)
 if(ctx.stairs)dogBed(m,-X+1.01,bedZ+bl/2+.48,fy,seed)
 else dogBed(m,sx-1.15,-d/2+wallIn+.4,fy,seed)

 // 5. Laid kitchen table on the right side (exact placesIn coords: X-.88, Z*.2)
 const tx=X-.88,tz=Z*.2,tw=roomy?.74:.64,tl=small?.95:d<5.5?1.03:1.38,ty=fy+.76
 contactShadow(m,tx,tz,tw,tl,fy,.06)
 m.box('oak',0x735032,tx,fy+.7,tz,tw,.06,tl,.9)
 for(const f of sides)trestle(m.at(tx,fy,tz,PI/2),f*(tl/2-.12),tw,.7,m.style)
 // Woven table runner + domestic supper settings
 m.face('canvas',il.accentCol,[tx-.18,ty+.003,tz+tl*.42],[tx+.18,ty+.003,tz+tl*.42],[tx+.18,ty+.003,tz-tl*.42],[tx-.18,ty+.003,tz-tl*.42],.92)
 if(has('plates'))m.put('plates',tx-.1,ty,tz-.32,.15,.85)
 if(has('bowl'))m.put('bowl',tx+.12,ty,tz+.28,-.2,.88)
 if(has('loaf'))m.put('loaf',tx,ty,tz-.02,.35,.88)
 if(has('pitcher'))m.put('pitcher',tx+.14,ty,tz-.22,-.3,.82)
 if(has('mug'))m.put('mug',tx-.14,ty,tz+.3,.4,.86)
 if(has('apple'))m.put('apple',tx+.14,ty,tz+.06,0,.95)
 taper(m,tx-.04,ty,tz+.14,.84,1.1)

 // 6. Oak blanket chest bench along front-left wall (exact placesIn own:true seat at -X+.68, Z*.35!)
 const cx=-X+.68,cz=Z*.35
 contactShadow(m,cx,cz,.52,.98,fy,.05)
 if(m.style.id==='human'){
  m.box('oak',0x67472c,cx,fy,cz,.48,.44,.94,.84)
  m.box('oak',honey,cx,fy+.44,cz,.52,.045,.98,.92)
  for(const g of sides)m.box('plain',0x272523,cx+.245,fy+.06,cz+g*.36,.016,.38,.05,.72)
  m.box('canvas',il.curtainCol,cx,fy+.485,cz-.24,.44,.045,.36,.92)
 }else seatFrame(m.at(cx,fy,cz,PI/2),.98)
 m.seat(cx,fy+.46,cz,PI/2,.85,'bench')

 // 7. Wooden children's toys near front-left corner + central woven rug
 homeToys(m,-X+.68,Z-.48,fy,seed)
 wovenRug(m,['rug','kilim','faded'][seed%3],-.12,fy,.2,min(2.1,w*.32),min(1.65,d*.3),0)

 // 8. Coat pegs with hanging clothes & belts + framed wall print + warm hanging lamp
 hangPrint(m,sp,ctx,'right',['hanging','chart','kilim'][(seed+2)%3],0,fy+1.58,.78,.58,il.trimCol)
 hangCoats(m,sp,ctx,w/2-1.25,fy,seed,3)

 const topY=roofHeightAt(0,0,w,d,h,ridge,frontGable,gambrel),dropY=h<2.65?h-.055:h-.26
 m.tube('brass',iron,[[0,topY-.06,0],[0,dropY,0]],.011,6)
 pendant(m,0,dropY,0,.82,3.4)
 const lp=m.point(0,h-.55,0)
 kit.lights?.push({x:lp[0],y:lp[1],z:lp[2],colour:roomLight(m),power:6.8,on:g=>.55+.9*(1-(g.day??1))})
}

// --- Schoolhouse Builder ---

// Framed slate chalkboard with geometric chalk lesson (triangles, circles, abacus lines — NO text!).
function chalkboard(w,x,y,z,W,H,seed){
 // Moulded oak surround + projecting chalk ledge tray
 w.box('oak',walnut,x,y,z+.02,W+.16,H+.16,.05,.84)
 w.box('plain',0x1d2524,x,y+.07,z+.046,W,H,.014,.74)
 w.box('oak',honey,x,y-.03,z+.075,W+.2,.055,.11,.92)
 // White chalk sticks & wooden felt eraser resting on the chalk ledge
 for(let i=0;i<3;i++)w.round('lime',paper,x-.35+i*.12,y+.025,z+.09,.009,.075,.009,6)
 w.box('oak',0x6e4b2e,x+.38,y+.025,z+.09,.15,.035,.055,.86)
 w.box('canvas',0x353330,x+.38,y+.058,z+.09,.15,.018,.055,.8)

 // Geometric chalk diagrams on the slate (pure geometry, zero text!)
 const cy=y+.07+H/2,cz=z+.058,line=(x0,y0,x1,y1,col=0xeae5d6)=>w.beam('lime',col,[x0,y0,cz],[x1,y1,cz],.011,.006)
 // Left: Euclidean right triangle + right-angle square + circumscribed circle
 const lx=x-W*.3,r=min(.34,H*.28)
 line(lx-r*.8,cy-r*.6,lx+r*.8,cy-r*.6)
 line(lx-r*.8,cy-r*.6,lx-r*.8,cy+r*.75)
 line(lx-r*.8,cy+r*.75,lx+r*.8,cy-r*.6)
 line(lx-r*.8,cy-r*.42,lx-r*.62,cy-r*.42);line(lx-r*.62,cy-r*.42,lx-r*.62,cy-r*.6)
 const seg=14
 for(let i=0;i<seg;i++){
  const a0=i/seg*PI*2,a1=(i+1)/seg*PI*2
  line(lx+cos(a0)*r*.95,cy+r*.06+sin(a0)*r*.95,lx+cos(a1)*r*.95,cy+r*.06+sin(a1)*r*.95,0xd8e4df)
 }
 // Center: geometric fraction/abacus bars + tally marks
 const mx=x
 for(let row=0;row<4;row++){
  const ry=cy+.32-row*.21
  line(mx-.44,ry,mx+.44,ry,0xc7d2cd)
  const dots=2+((row*2+seed)%4)
  for(let k=0;k<dots;k++)w.box('lime',0xf0ead8,mx-.34+k*.15,ry+.03,cz,.055,.055,.006,.95)
 }
 // Right: meridian globe circle with equator & 4-point compass star
 const rx=x+W*.3,gr=min(.33,H*.27)
 for(let i=0;i<seg;i++){
  const a0=i/seg*PI*2,a1=(i+1)/seg*PI*2
  line(rx+cos(a0)*gr,cy+sin(a0)*gr,rx+cos(a1)*gr,cy+sin(a1)*gr)
 }
 line(rx-gr,cy,rx+gr,cy,0xf2e0a2);line(rx,cy-gr,rx,cy+gr,0xf2e0a2)
 line(rx-gr*.7,cy-gr*.7,rx+gr*.7,cy+gr*.7,0xd5ded9);line(rx-gr*.7,cy+gr*.7,rx+gr*.7,cy-gr*.7,0xd5ded9)
}

function furnishSchool(kit,m,b,sp,ctx,il){
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.18
 const {seed,ridge,frontGable,gambrel,hearth}=ctx
 const backW=m.at(0,0,-d/2+wallIn,0)

 // 1. Large framed slate chalkboard with geometric chalk lesson (no text!)
 const cbW=min(3.1,w*.44),cbH=1.18
 chalkboard(backW,0,fy+1.06,.005,cbW,cbH,seed)

 // 2. Pull-down roller wall map on left of chalkboard + schoolhouse wall clock & bookshelf on right
 const mapX=-min(w/2-wallIn-.62,cbW/2+.95)
 const mapW=min(1.12,max(.72,(w/2-wallIn)-cbW/2-.45)),mapH=.96
 picture(backW,['chart','pilot'][seed%2],mapX,fy+1.72,.024,mapW,mapH,.96)
 backW.box('oak',walnut,mapX,fy+1.72+mapH/2,.03,mapW+.12,.04,.04,.86)
 backW.box('oak',walnut,mapX,fy+1.72-mapH/2-.04,.03,mapW+.12,.04,.04,.86)
 backW.tube('hemp',0xc8b086,[[mapX-mapW*.35,fy+1.72+mapH/2+.03,.02],[mapX,fy+1.72+mapH/2+.22,.02],[mapX+mapW*.35,fy+1.72+mapH/2+.03,.02]],.008,5)
 // Octagon schoolhouse wall clock + oak bookcase on right of chalkboard
 const rSideX=min(w/2-wallIn-.62,cbW/2+.95)
 backW.box('oak',walnut,rSideX,fy+1.98,.02,.44,.44,.06,.86)
 backW.panel('brass',gilt,rSideX,fy+2.04,.054,.32,.32,.96)
 backW.panel('lime',paper,rSideX,fy+2.07,.058,.26,.26,.98)
 backW.box('plain',0x1c1a18,rSideX,fy+2.2,.065,.016,.09,.008,.8)
 backW.box('plain',0x1c1a18,rSideX+.04,fy+2.2,.065,.075,.014,.008,.8)
 // Warm panelled oak bookcase packed with colourful schoolbooks below the clock
 {
  const bkw=min(1.06,max(.72,(w/2-wallIn)-cbW/2-.48)),bkh=1.54,bkd=.3
  backW.box('oak',walnut,rSideX,fy,bkd/2,bkw,.08,bkd,.82)
  backW.panel('oak',0x4c3420,rSideX,fy+.06,.02,bkw-.06,bkh-.1,.74)
  for(const f of sides)backW.box('oak',walnut,rSideX+f*(bkw/2-.025),fy,bkd/2,.05,bkh,bkd,.84)
  backW.box('oak',honey,rSideX,fy+bkh,bkd/2+.02,bkw+.1,.055,bkd+.06,.92)
  const bcols=[0x7a2a24,0x274261,0x2d5440,0x9e712e,0x593a2b,0x41564a]
  for(let sh=0;sh<3;sh++){
   const sy=fy+.14+sh*.44
   backW.box('oak',honey,rSideX,sy,bkd/2,bkw-.08,.035,bkd-.03,.88)
   const nb=max(5,floor((bkw-.14)/.075))
   for(let k=0;k<nb;k++){
    if((k+sh*3+seed)%7===0)continue
    const bx=rSideX-(bkw-.18)/2+(k+.5)*(bkw-.18)/nb,bh=.18+.06*((k+sh+seed)%3)
    backW.box('canvas',bcols[(k*3+sh+seed)%bcols.length],bx,sy+.035,.16,.048,bh,.18,.9)
   }
  }
  if(has('lantern'))backW.put('lantern',rSideX,fy+bkh+.055,.16,0,.78)
 }

 // 3. Teacher's desk centered at (0, -Z+1.36) — clear of stand(0,-Z+.5) & via x=1.35!
 const tdz=-Z+1.36,tdw=1.54,tdd=.72,tdy=fy+.8
 contactShadow(m,0,tdz,tdw,tdd,fy,.07)
 m.box('oak',walnut,0,fy,tdz,tdw,.74,tdd,.84)
 fielded(m.at(0,fy,tdz+tdd/2+.004),0x755235,-tdw*.44,tdw*.44,.12,.68,0,.035)
 m.box('oak',honey,0,fy+.74,tdz,tdw+.12,.06,tdd+.1,.94)
 // Teacher's desk items: flat open ledger, brass school bell, stacked books, apple & candle
 m.put('ledger',-.22,tdy+.01,tdz+.02,.08,.82,null,0,-PI/2)
 if(has('bell'))m.put('bell',.45,tdy,tdz+.1,0,.78)
 else lathe(m,'brass',gilt,.45,tdy,tdz+.1,[[.065,0],[.05,.04],[.025,.1],[.015,.16],[.001,.18]],8)
 if(has('books'))m.put('books',-.55,tdy,tdz-.1,.15,.92)
 if(has('apple'))m.put('apple',.2,tdy,tdz+.14,0,1)
 m.round('plain',0x22201e,.08,tdy,tdz-.14,.025,.05,.022,8)
 taper(m,.56,tdy,tdz-.16,.84,.8)

 // 4. Rows of double pupil desks with individual writing slates & inkwells (exact placesIn coords!)
 const rows=max(2,floor((d-3.4)/1.25)),dw=1.34
 const bookCols=[0x5c2320,0x273b54,0x2c4a38,0x6e3a28]
 for(let r=0;r<rows;r++){
  const seatZ=-Z+2.96+r*1.2,deskZ=seatZ-.44
  for(const f of sides){
   const px=f*X*.52
   contactShadow(m,px,deskZ+.16,dw,.74,fy,.05)
   // Cast-iron side standards + oak book cubby + slanted desktop
   for(const g of sides){
    m.box('plain',0x22201e,px+g*(dw/2-.07),fy,deskZ,.06,.7,.4,.74)
    m.box('plain',0x22201e,px+g*(dw/2-.07),fy,seatZ,.055,.44,.32,.74)
   }
   m.box('oak',0x6b4b2e,px,fy+.56,deskZ,dw-.1,.12,.38,.82)
   m.box('oak',honey,px,fy+.69,deskZ,dw,.045,.46,.92)
   // Attached pupil bench seat (exact placesIn own:true seat!)
   m.box('oak',0x7a5636,px,fy+.42,seatZ,dw,.048,.3,.88)
   m.box('oak',0x6b4b2e,px,fy+.46,seatZ+.23,dw,.34,.04,.82)
   m.seat(px,fy+.46,seatZ,PI,dw*.92,'bench')
   // Two framed writing slates + inkwells on every pupil desk!
   for(const g of [-.34,.34]){
    const sx=px+g,sy=fy+.74
    m.box('oak',0x7a5434,sx,sy,deskZ+.02,.28,.018,.22,.88)
    m.box('plain',0x222928,sx,sy+.014,deskZ+.02,.22,.008,.16,.76)
    // Tiny white chalk geometric scratch on slate + recessed inkwell
    m.box('lime',0xd8d4c6,sx-.02,sy+.022,deskZ+.02,.12,.003,.01,.9)
    m.round('plain',0x1d1c1b,sx+.15,sy,deskZ-.14,.02,.03,.02,6)
   }
   // Occasional schoolbook tucked in the cubby or resting on desktop
   if((r*2+(f>0?1:0)+seed)%2===0){
    m.box('canvas',bookCols[(r+seed)%bookCols.length],px,fy+.74,deskZ-.06,.14,.035,.19,.9)
   }
  }
 }

 // 5. Coat-peg racks flanking front door + aligned cast-iron stove + warm hanging lamps
 hangCoats(m,sp,ctx,-w/2+.8,fy,seed,4)
 hangCoats(m,sp,ctx,w/2-.8,fy,seed+5,4)
 if(hearth){
  const ry=roofHeightAt(hearth.x,hearth.z,w,d,h,ridge,frontGable,gambrel)
  castStove(m,hearth.x,hearth.z,fy,ry,seed,{woodSide:hearth.x>0?-.72:.72,kettle:false})
 }
 for(const lz of [-Z*.35,Z*.28]){
  const topY=roofHeightAt(0,lz,w,d,h,ridge,frontGable,gambrel),dropY=h-.28
  m.tube('brass',iron,[[0,topY-.06,lz],[0,dropY,lz]],.011,6)
  pendant(m,0,dropY,lz,.86,3.5)
 }
 const lp=m.point(0,h-.6,-Z*.1)
 kit.lights?.push({x:lp[0],y:lp[1],z:lp[2],colour:roomLight(m),power:7.5,on:g=>.55+.85*(1-(g.day??1))})
}

// --- Smithy / Forge Builder ---

function forgeHood(m){
 const {id,stone,wood,cloth}=m.style
 if(id==='dwarf'){
  for(let i=0;i<4;i++){
   m.box('rock',stone,0,1.65+i*.17,0,1.63-i*.235,.166,1.08-i*.119)
   m.box('plain',iron,0,1.65+i*.17,0,1.69-i*.235,.048,1.12-i*.119)
  }
  for(const f of sides)m.box('plain',iron,f*.716,.94,.19,.13,.74,.51)
  crest(m.at(0,1.68,.57),.64,.55)
 }else if(id==='vesk'){
  lathe(m,'lime',0xc3683a,0,1.64,0,[[.72,0],[.74,.14],[.61,.46],[.4,.7]],12)
  for(let i=0;i<4;i++)oval(m,0,1.72+i*.094,0,.77-.031*i,.77-.031*i,.024,i%2?cream:cloth,'lime')
  for(const f of sides)m.facets('lime',0xa44826,f*.6,.95,.12,.144,.76,.113,8)
 }else if(id==='orc'){
  for(const f of sides){
   m.beam('plain',iron,[f*.75,1.63,.02],[0,2.42,.02],.09,.94)
   m.tube('plain',iron,[[f*.66,1.69,.49],[0,2.37,.49],[-f*.67,1.67,.49]],.046,6)
  }
  m.face('plain',iron,[-.71,1.65,.46],[.71,1.65,.46],[0,2.39,.46])
  crest(m.at(0,1.66,.51),1.03,.71)
 }else{
  const sea=id==='gral'
  m.facets(sea?'rock':'plain',sea?0x436964:iron,0,1.64,0,.793,.68,.364,sea?10:8)
  for(const f of sides){
   if(id==='krell'){
    m.cord([[f*.64,1.68,.22],[f*.68,2.82,.2]],.026)
    for(let i=0;i<3;i++)plume(m,f*(.66-.11*i),1.67,.42,.8-i*.13,.071,i===1?cream:wood,f*.36)
   }else if(sea)crest(m.at(f*.34,1.68,.61),.65,.54)
   else m.tube('brass',brass,[[f*.72,.94,.39],[f*.58,1.76,.48],[f*.31,2.29,.32],[f*.58,2.54,.37]],.047,6)
  }
  if(id==='elf')crest(m.at(0,1.64,.73),.74,.63)
 }
}

function furnishSmithy(kit,m,b,sp,ctx,il){
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.18
 const {seed,ridge,frontGable,gambrel,hearth}=ctx
 const hx=hearth?hearth.x:-X+.9,hz=hearth?hearth.z:-Z+.55
 const ry=roofHeightAt(hx,hz,w,d,h,ridge,frontGable,gambrel)
 const fMat=(il?.lower==='brick'||seed%2===1)?'brick':'rock'
 const fCol=fMat==='brick'?0x6f3e32:0x746d63,fCol2=fMat==='brick'?0x5e3328:0x635d54

 // 1. Stone/brick blacksmith forge hearth, glowing coal bed, iron hood & full-height flue
 contactShadow(m,hx,hz+.22,1.88,1.42,fy,.07)
 m.box(fMat,fCol,hx,fy,hz+.24,1.64,.9,1.22,.82)
 m.box('rock',0x555049,hx,fy+.88,hz+.24,1.74,.065,1.3,.86)
 // Recessed firepot rim + glowing heaped smithy coals + animated forge fire
 m.box('plain',0x1d1b19,hx,fy+.94,hz+.26,.74,.05,.6,.72)
 m.round('fire',0xff6a14,hx,fy+.96,hz+.28,.27,.09,.23,10)
 m.fire(hx,fy+1.04,hz+.28,m.style.id==='orc'?1.33:.88,.56,{depth:.5})
 m.effect('wick',hx,fy+.98,hz+.3,.54,.24)
 m.effect('halo',hx,fy+1.25,hz+.34,2.9)
 // Sloped wrought-iron forge hood supported on iron straps, rising cleanly into brick/stone flue (clear of left window)
 for(const fx of sides)m.beam('plain',0x242220,[hx+.04+fx*.62,fy+.94,hz+.78],[hx+.04+fx*.42,fy+1.98,hz+.36],.045,.045)
 if(m.style.id==='human'){
  m.box('plain',0x252321,hx+.04,fy+1.66,hz+.2,1.36,.36,1.04,.76)
  m.box('plain',0x1f1d1b,hx+.04,fy+2.02,hz+.08,1.08,.32,.8,.74)
 }else forgeHood(m.at(hx,fy,hz+.2))
 m.box(fMat,fCol2,hx,fy+2.3,hz-.04,.9,max(.55,ry-(fy+2.3)+.16),.66,.78)
 // Wood-and-leather pleated blacksmith bellows mounted beside the forge (clear of warm stand at -X+2.25,-Z+1.05)
 {
  const bx=hx+.98,bz=hz-.04
  m.box('oak',walnut,bx,fy,bz,.16,1.05,.16,.8)
  m.beam('oak',0x6c4a2d,[bx-.18,fy+.95,bz],[bx+.22,fy+1.18,bz],.36,.05)
  m.beam('oak',0x6c4a2d,[bx-.18,fy+.82,bz],[bx+.22,fy+.7,bz],.34,.05)
  m.box('canvas',0x423328,bx+.02,fy+.78,bz,.34,.28,.3,.78)
  m.tube('plain',0x2c2926,[[bx-.42,fy+.92,bz+.12],[bx-.16,fy+.92,bz+.02]],.04,6)
  m.beam('oak',honey,[bx+.18,fy+1.22,bz],[bx+.38,fy+1.45,bz+.24],.035,.035)
 }

 // 2. Iron anvil at (.3, -Z+1.28) with flat hammer & water quench tub (keeper stands at .3,-Z+2.0 facing PI!)
 contactShadow(m,.3,-Z+1.28,.78,.62,fy,.06)
 // The surveyed anvil is already on its stump.
 if(has('hammer'))m.put('hammer',.38,fy+.955,-Z+1.22,.45,.92,null,0,PI/2)
 // Wooden quench tub filled with dark cooling water + glowing hot iron bar across rim
 contactShadow(m,-.76,-Z+1.9,.64,.64,fy,.05)
 m.put('tub',-.76,fy,-Z+1.9,0,1.02)
 m.round('plain',0x253c48,-.76,fy+.31,-Z+1.9,.26,.02,.26,10)
 m.beam('plain',0x2a2726,[-.94,fy+.36,-Z+1.72],[-.56,fy+.36,-Z+2.08],.025,.025)
 m.box('fire',0xff7620,-.56,fy+.36,-Z+2.08,.11,.028,.028,.95)

 // 3. Heavy oak smithy workbench (clear of barrel & grindstone!), iron vice & back-wall tool/horseshoe board
 const wbX=X-.34,wbZ=-.92,wbW=.64,wbL=1.44,wbY=fy+.84
 contactShadow(m,wbX,wbZ,wbW,wbL,fy,.06)
 m.box('oak',0x5e4028,wbX,fy+.78,wbZ,wbW,.065,wbL,.88)
 m.box('oak',walnut,wbX,fy+.22,wbZ,wbW-.1,.04,wbL-.2,.78)
 for(const fx of sides)for(const fz of sides)m.box('oak',walnut,wbX+fx*(wbW/2-.06),fy,wbZ+fz*(wbL/2-.1),.08,.78,.08,.8)
 if(has('vice'))m.put('vice',wbX-.18,wbY,wbZ-.36,PI/2,.95)
 if(has('hammer'))m.put('hammer',wbX+.04,wbY+.015,wbZ+.18,1.1,.95,null,0,PI/2)
 if(has('trowel'))m.put('trowel',wbX-.06,wbY,wbZ+.44,.4,.95)
 // Iron bar stock laid neatly along back edge of workbench
 for(let i=0;i<3;i++)m.box('plain',0x2c2a29,wbX+.14,wbY+.01+i*.024,wbZ-.1,.03,.022,.72,.78)
 // Prominent oak smithy tool rack & horseshoes on clear back-right wall (never crossing a window!)
 {
  const backW=m.at(0,0,-d/2+wallIn,0),rx=min(w/2-wallIn-.95,1.88)
  backW.box('oak',walnut,rx,fy+1.22,.02,1.64,.78,.04,.84)
  backW.box('oak',honey,rx,fy+2.0,.06,1.7,.045,.12,.9)
  const rTools=['axe','pick','saw','hammer','spade','hatchet']
  for(let i=0;i<4;i++){
   const tx=rx-.58+i*.39,tp=rTools[(i+seed)%rTools.length]
   backW.round('plain',0x2a2826,tx,fy+1.82,.06,.012,.06,.012,6)
   if(has(tp))backW.put(tp,tx,fy+1.16,.185,0,.84)
  }
  for(let i=0;i<4;i++)backW.round('plain',0x282625,rx-.54+i*.36,fy+2.05,.07,.055,.02,.055,8)
 }

 if(m.style.id!=='human'){
  const rack=m.at(min(w/2-wallIn-.95,1.88),fy,-d/2+.35)
  stockFrame(rack,1.77,2.38)
  rack.box('oak',m.style.wood,0,.44,0,1.86,.1,.18)
  for(const f of sides){
   rack.box('oak',m.style.wood,f*.56,.54,0,.043,.68,.042)
   crest(rack.at(f*.56,.53,.038),.46,.58)
  }
 }

 // 4. Pedal grindstone (right mid, clear of workbench, stand & stool!), coal bin & back-right barrel
 contactShadow(m,X-.72,Z*.22,1.0,.62,fy,.05)
 m.put('grindstone',X-.72,fy,Z*.22,-1.15,.96)
 // Open timber coal bin along left wall beside forge
 {
  const cx=-X+.42,cz=.18
  contactShadow(m,cx,cz,.72,.92,fy,.05)
  m.box('oak',0x4c3523,cx,fy,cz,.68,.58,.86,.8)
  m.box('rock',0x1f1e1d,cx,fy+.48,cz,.58,.18,.76,.7)
  m.round('rock',0x262524,cx-.05,fy+.62,cz-.08,.2,.12,.22,7)
  m.round('rock',0x1b1a19,cx+.1,fy+.6,cz+.14,.18,.1,.2,7)
  if(has('spade'))m.put('spade',cx+.32,fy,cz+.42,.4,.92)
 }
 // Barrel in back-right corner (clean gap behind workbench!) + bucket & firewood
 if(has('barrel')){contactShadow(m,X-.44,-Z+.42,.7,.7,fy,.05);m.put('barrel',X-.44,fy,-Z+.42,.3,1)}
 if(has('bucket'))m.put('bucket',hx+.56,fy,hz+.89,.5,.92)
 if(has('woodpile'))m.put('woodpile',-X+.52,fy,Z*.55,PI/2,.75)

 // 5. Hanging wrought-iron smithy lamps + 1 warm forge-tinted interior light
 for(const [lx,lz] of [[-.2,-Z*.25],[.8,Z*.3]]){
  const topY=roofHeightAt(lx,lz,w,d,h,ridge,frontGable,gambrel),dropY=h-.28
  m.tube('plain',0x22201e,[[lx,topY-.06,lz],[lx,dropY,lz]],.012,6)
  pendant(m,lx,dropY,lz,.84,3.6)
 }
 const lp=m.point(-.2,h-.55,-Z*.18)
 kit.lights?.push({x:lp[0],y:lp[1],z:lp[2],colour:roomLight(m,0xff9c48),power:8.0,on:g=>.68+.82*(1-(g.day??1))})
}

// --- Bunkhouse Builder ---

const BLANKET_COLS=[0x7d2925,0x2b4c3d,0x2e4562,0x8f6930,0x593a2b,0x495a46]

function furnishBunkhouse(kit,m,b,sp,ctx,il){
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.18
 const {seed,ridge,frontGable,gambrel,hearth}=ctx
 const nb=max(2,floor((d-1.6)/2.05))

 // 1. 2-tier notched timber bunk beds along both walls matching exact placesIn own:true seats!
 for(const f of sides){
  const innerX=bunkEdge(sp,f),bx=sp.stairs?innerX+f*.42:f*(X-.56)
  for(let i=0;i<nb;i++){
   const bz=-Z+1.1+i*2.0,bl=1.86,bw=.96
   contactShadow(m,bx,bz,bw,bl,fy,.06)
   // Four sturdy timber corner posts
   for(const gx of sides)for(const gz of sides){
    m.box('oak',walnut,bx+gx*(bw/2-.04),fy,bz+gz*(bl/2-.04),.085,2.04,.085,.82)
   }
   // Climbing ladder rungs on the front inner corner of each bunk
   const lx=bx-f*(bw/2-.04),lz0=bz+bl/2-.30,lz1=bz+bl/2-.06
   m.box('oak',0x63442a,lx,fy,lz0,.05,1.52,.05,.82)
   for(const ry of [.38,.74,1.1,1.42])m.box('oak',honey,lx,fy+ry,(lz0+lz1)/2,.045,.04,lz1-lz0,.88)

   // Lower & upper bunk slats, straw-cream mattresses, pillows & striped wool blankets
   for(let tier=0;tier<2;tier++){
    const by=fy+(tier===0?.42:1.65)
    m.box('oak',0x6c4c2f,bx,by-.06,bz,bw,.1,bl,.84)
    m.box('oak',0x5c3f26,bx,by+.04,bz-bl/2+.04,bw-.08,.36,.05,.82)
    m.box('oak',0x5c3f26,bx,by+.04,bz+bl/2-.04,bw-.08,.24,.05,.82)
    // Cream mattress + plump pillow at head end
    m.box('canvas',cream,bx,by+.03,bz,bw-.1,.13,bl-.12,.95)
    m.box('canvas',paper,bx,by+.155,bz-bl/2+.28,bw-.22,.11,.34,.98)
    // Wool camp blanket with classic multi-band stripes across foot
    const bc=BLANKET_COLS[(i*3+tier*2+(f>0?1:0)+seed)%BLANKET_COLS.length]
    const sc=BLANKET_COLS[(i*2+tier+3+seed)%BLANKET_COLS.length]
    m.box('canvas',bc,bx,by+.155,bz+.16,bw-.06,.04,bl-.56,.92)
    m.box('canvas',0xe8dec5,bx,by+.195,bz+bl/2-.42,bw-.06,.008,.12,.94)
    m.box('canvas',sc,bx,by+.198,bz+bl/2-.42,bw-.06,.008,.045,.92)
    // Blanket drape over inner bunk rail
    m.box('canvas',bc,bx-f*(bw/2-.01),by-.02,bz+.16,.032,.2,bl-.58,.88)
   }
   // Register lower bunk edge as own:true bench seat at exact placesIn coords!
   m.seat(innerX,fy+.46,bz,-f*PI/2,1.6,'bench')
   // Footlocker chest tucked snugly under the lower bunk + wool cap on post
   m.box('oak',0x523722,bx,fy+.01,bz+.12,.58,.32,.78,.78)
   m.box('plain',0x2a2826,bx-f*.295,fy+.18,bz+.12,.018,.07,.16,.75)
   const ht=['pewter','compass','mug'][(i+seed+(f>0?2:0))%3]
   if(has(ht))m.put(ht,bx-f*(bw/2-.04),fy+2.05,bz+bl/2-.04,i*.5,.88)
   if(tierBedroll(i,f,seed)&&has('bedroll'))m.put('bedroll',bx,fy+1.58,bz+bl/2-.32,f*PI/2,.78)
  }
 }

 // 2. Central cast-iron camp stove at (0,-Z+1.0) + overhead timber drying rack with wool clothes
 const sx=hearth?hearth.x:0,sz=hearth?hearth.z:-Z+1.0
 const ry=roofHeightAt(sx,sz,w,d,h,ridge,frontGable,gambrel)
 castStove(m,sx,sz,fy,ry,seed,{woodSide:.78,kettle:true})
 // Overhead wooden drying rail anchored cleanly into roof deck above stovepipe
 {
  const dryY=min(h-.22,2.48),rx=.84,rz=.54
  for(const fx of sides)for(const fz of sides){
   const px=sx+fx*rx,pz=sz+fz*rz,ty=roofHeightAt(px,pz,w,d,h,ridge,frontGable,gambrel)
   m.tube('plain',0x2b2926,[[px,ty+.06,pz],[px,dryY,pz]],.009,5)
  }
  for(const fz of sides)m.beam('oak',0x735234,[sx-rx,dryY,sz+fz*rz],[sx+rx,dryY,sz+fz*rz],.04,.04)
  for(const fx of sides)m.beam('oak',0x735234,[sx+fx*rx,dryY,sz-rz],[sx+fx*rx,dryY,sz+rz],.04,.04)
  const cloths=[0x8e332c,0x334d66,0x3c5844,0xb58d46,0x6e4736]
  for(let k=0;k<3;k++){
   const cx=sx-.52+k*.52,cc=cloths[(k+seed)%cloths.length]
   m.box('canvas',cc,cx,dryY-.36,sz+rz,.24,.36,.05,.9)
   if(k!==1)m.box('canvas',cloths[(k+2+seed)%cloths.length],cx,dryY-.24,sz-rz,.12,.24,.04,.9)
  }
 }

 // 3. Back-wall camp shelf & framed chart, central woven aisle runner, coat racks by front door
 const backW=m.at(0,0,-d/2+wallIn,0)
 framedPrint(backW,['chart','pilot','hanging'][seed%3],-2.1,fy+1.65,.01,1.02,.74,walnut)
 // Camp gear shelf on back-right wall
 backW.box('oak',honey,2.1,fy+1.45,.14,1.35,.045,.26,.88)
 for(const f of sides)backW.box('oak',walnut,2.1+f*.55,fy+1.2,.12,.05,.26,.22,.82)
 if(has('lantern'))backW.put('lantern',1.65,fy+1.5,.15,0,.85)
 if(has('mug'))backW.put('mug',2.05,fy+1.5,.15,.4,.9)
 if(has('books'))backW.put('books',2.45,fy+1.5,.15,-.2,.85)
 // Corner packs/crates against back wall (clear of bunks and stands)
 if(has('backpack'))m.put('backpack',-2.2,fy,-Z+.38,.4,.96)
 if(has('crate')){
  const x=ctx.stairs?-.98:2.2
  contactShadow(m,x,-Z+.42,.62,.62,fy,.05);m.put('crate',x,fy,-Z+.42,.15,.92)
 }
 // Woven camp aisle runner & twin coat racks flanking front door
 wovenRug(m,['faded','kilim','rug'][seed%3],0,fy,Z*.22,1.55,min(2.8,d*.42),0)
 hangCoats(m,sp,ctx,-w/2+1.2,fy,seed,4)
 hangCoats(m,sp,ctx,w/2-1.2,fy,seed+3,4)

 // 4. Overhead hanging camp lamps + 1 warm interior light
 for(const lx of [-1.85,1.85]){
  const lz=.2,topY=roofHeightAt(lx,lz,w,d,h,ridge,frontGable,gambrel),dropY=h<2.65?h-.055:h-.26
  m.tube('brass',iron,[[lx,topY-.06,lz],[lx,dropY,lz]],.011,6)
  pendant(m,lx,dropY,lz,.84,3.5)
 }
 const lp=m.point(0,h-.55,0)
 kit.lights?.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb462,power:8.0,on:g=>.58+.88*(1-(g.day??1))})
}
const tierBedroll=(i,f,seed)=>((i+(f>0?1:0)+seed)%2===0)

// --- Cookhouse Builder ---

function furnishCookhouse(kit,m,b,sp,ctx,il){
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.18
 const {seed,ridge,frontGable,gambrel,hearth}=ctx
 const backW=m.at(0,0,-d/2+wallIn,0)

 // 1. Large cast-iron camp range at (0,-Z+.62) with glowing firebox, brass rail, warming shelf & aligned flue
 const rx=0,rz=-Z+.62,rw=2.42,rd=.86,ryTop=fy+.86
 contactShadow(m,rx,rz,rw+.16,rd+.16,fy,.06)
 m.box('rock',0x736c63,rx,fy,rz,rw+.24,.045,rd+.2,.84)
 m.box('plain',0x242220,rx,fy+.045,rz,rw,.8,rd,.76)
 m.box('plain',0x33302d,rx,fy+.82,rz,rw+.08,.045,rd+.08,.82)
 // Brass towel/pot bar across range front + twin oven doors + glowing firebox
 m.tube('brass',brass,[[rx-rw*.46,fy+.74,rz+rd/2+.08],[rx+rw*.46,fy+.74,rz+rd/2+.08]],.014,6)
 for(const fx of [-.68,.55]){
  m.box('plain',0x1b1a18,rx+fx,fy+.16,rz+rd/2+.01,.62,.46,.03,.72)
  m.box('brass',brass,rx+fx,fy+.48,rz+rd/2+.03,.16,.025,.025,.95)
 }
 // Firebox ember grille on left end of range
 m.box('plain',0x3a2012,rx-.7,fy+.48,rz+rd/2+.015,.36,.16,.02,.88)
 m.effect('wick',rx-.7,fy+.54,rz+rd/2+.03,.32,.14)
 m.effect('halo',rx-.7,fy+.58,rz+rd/2+.16,1.65)
 // Six round cast-iron stove burner lids + upper warming shelf on iron brackets
 for(let c=-1;c<=1;c++)for(const r of [-.18,.18])m.round('plain',0x1a1817,rx+c*.62,ryTop,rz+r,.16,.018,.16,10)
 for(const fx of [-.95,.95])m.box('plain',0x242220,rx+fx,ryTop,rz-rd/2+.06,.05,.62,.05,.76)
 m.box('plain',0x2d2a28,rx,ryTop+.56,rz-rd/2+.16,rw-.16,.04,.28,.82)
 if(has('plates'))m.put('plates',rx-.65,ryTop+.6,rz-rd/2+.16,.1,.82)
 if(has('bowl'))m.put('bowl',rx-.15,ryTop+.6,rz-rd/2+.16,0,.82)
 if(has('jug'))m.put('jug',rx+.28,ryTop+.6,rz-rd/2+.16,.3,.82)
 // Aligned stovepipe rising cleanly from hearthPos (.6, -Z+.5) to roofHeightAt
 const px=hearth?hearth.x:.6,pz=hearth?hearth.z:-Z+.5
 const roofY=roofHeightAt(px,pz,w,d,h,ridge,frontGable,gambrel)
 m.round('plain',0x1e1c1a,px,ryTop,pz,.105,max(1.2,roofY-ryTop+.16),.1,8)
 m.round('plain',0x363330,px,roofY-.06,pz,.22,.08,.18,10)
 // Simmering pots & pans on the range top (well clear of stovepipe!)
 if(has('stockpot'))m.put('stockpot',rx-.68,ryTop+.01,rz+.14,.2,1.05)
 if(has('cauldron'))m.put('cauldron',rx-.04,ryTop+.01,rz-.12,0,.98)
 if(has('pan'))m.put('pan',rx+.26,ryTop+.01,rz+.22,.25,1.0)

 // 2. Overhead iron pot & provisions rack above range (skipping stovepipe x, cords tied cleanly to every prop!)
 {
  const rkY=max(2.26,h-.46),rkZ=rz+.24
  for(const fx of sides){
   const topY=roofHeightAt(fx*.95,rkZ,w,d,h,ridge,frontGable,gambrel)
   m.tube('plain',0x22201e,[[fx*.95,topY+.02,rkZ],[fx*.95,rkY,rkZ]],.012,6)
  }
  m.tube('plain',0x22201e,[[-1.12,rkY,rkZ],[1.12,rkY,rkZ]],.016,6)
  const slots=[[-.88,'garlic'],[-.44,'herbs'],[0,'ham'],[.96,'herbs']]
  for(let i=0;i<slots.length;i++){
   const [hx,hp]=slots[i]
   if(abs(hx-px)<.28)continue
   const sc=hp==='ham'?.76:.88,drop=hp==='ham'?.44:.38
   m.tube('plain',0x2a2826,[[hx,rkY,rkZ],[hx,rkY-drop+.1,rkZ]],.008,5)
   if(has(hp))m.put(hp,hx,rkY-drop,rkZ,i*.7,sc)
  }
 }

 // 3. Pantry shelves flanking the range on back wall + butcher-block prep counter along left wall
 for(const side of sides){
  const shx=side*(w/2-wallIn-.68),shw=min(1.12,(w/2-wallIn)-1.42)
  if(shw<.55)continue
  for(const sy of [fy+.95,fy+1.45,fy+1.95]){
   backW.box('oak',honey,shx,sy,.16,shw,.04,.28,.88)
   if(sy<fy+1.1)crockRow(backW,shx,sy+.04,.18,shw-.1,seed+(side>0?5:1))
   else if(sy<fy+1.6){
    if(has('jar'))backW.put('jar',shx-shw*.24,sy+.04,.17,.2,.88)
    if(has('bottle'))backW.put('bottle',shx+shw*.24,sy+.04,.17,-.2,.88)
   }else{
    if(has('pitcher'))backW.put('pitcher',shx-shw*.2,sy+.04,.17,.3,.86)
    if(has('bowl'))backW.put('bowl',shx+shw*.22,sy+.04,.17,0,.86)
   }
  }
 }
 // Left-wall butcher block prep counter (clear of -1.95 lane and -X+.9,Z*.5 stand!)
 {
  const cx=-X+.32,cz=-.28,cw=.58,cl=1.78,cy=fy+.84
  contactShadow(m,cx,cz,cw,cl,fy,.05)
  m.box('oak',walnut,cx,fy,cz,cw,.78,cl,.82)
  m.box('oak',0xb38a56,cx,fy+.78,cz,cw+.06,.065,cl+.06,.94)
  if(has('loaf'))m.put('loaf',cx,cy,cz-.45,.3,.95)
  if(has('cheese'))m.put('cheese',cx+.04,cy,cz+.02,-.2,.92)
  if(has('carrots'))m.put('carrots',cx-.04,cy,cz+.48,.5,.95)
  if(has('bowl'))m.put('bowl',cx+.06,cy,cz-.18,0,.86)
 }
 // Provision barrels, grain sacks, produce basket & firewood box in corners (clear of keeper via ±1.95!)
 if(has('barrel')){contactShadow(m,-X+.42,-Z+.52,.66,.66,fy,.05);m.put('barrel',-X+.42,fy,-Z+.52,.2,1)}
 if(has('grain'))m.put('grain',-X+.42,fy,-Z+1.26,.5,.92)
 if(has('woodpile'))m.put('woodpile',X-.44,fy,-Z+.52,PI/2,.78)
 if(has('sack'))m.put('sack',X-.42,fy,-.15,.3,.94)
 if(has('basket')){
  contactShadow(m,X-.44,-Z+1.26,.54,.54,fy,.04)
  m.put('basket',X-.44,fy,-Z+1.26,.2,.92)
  if(has('cabbage'))m.put('cabbage',X-.44,fy+.06,-Z+1.26,.4,.95)
 }

 // 4. Central oak camp mess table (0, .3) & twin long benches at x = ±.8 (exact placesIn own:true seats!)
 {
  const tx=0,tz=.3,tw=.98,tl=2.12,ty=fy+.78
  contactShadow(m,tx,tz,tw,tl,fy,.07)
  m.box('oak',0x735032,tx,fy+.72,tz,tw,.065,tl,.9)
  m.box('oak',walnut,tx,fy+.22,tz,.09,.09,tl-.52,.8)
  for(const g of sides){
   m.box('oak',walnut,tx,fy,tz+g*(tl/2-.24),tw-.1,.1,.14,.8)
   m.box('oak',0x5e4028,tx,fy+.1,tz+g*(tl/2-.24),.14,.62,.14,.82)
  }
  for(const f of sides){
   const bx=f*.8
   contactShadow(m,bx,tz,.34,tl-.16,fy,.04)
   m.box('oak',0x785435,bx,fy+.42,tz,.32,.05,tl-.18,.88)
   for(const g of sides)m.box('oak',walnut,bx,fy,tz+g*(tl/2-.32),.28,.42,.07,.8)
   m.seat(bx,fy+.46,tz,-f*PI/2,1.8,'bench')
  }
  // Hearty camp supper laid along the mess table + brass dinner bell
  m.face('canvas',il?.accentCol||0x8c332c,[tx-.22,ty+.003,tz+tl*.42],[tx+.22,ty+.003,tz+tl*.42],[tx+.22,ty+.003,tz-tl*.42],[tx-.22,ty+.003,tz-tl*.42],.9)
  for(const [px2,pz2,pr] of [[-.26,-.52,'plates'],[.24,-.5,'plates'],[-.24,.46,'plates'],[.26,.48,'plates'],[0,-.12,'loaf'],[.16,.16,'bowl'],[-.18,.12,'cheese'],[0,.62,'pitcher'],[-.22,-.22,'mug'],[.22,.22,'mug'],[.12,-.68,'jug']]){
   if(has(pr))m.put(pr,tx+px2,ty,tz+pz2,px2*2,.88)
  }
  if(has('bell'))m.put('bell',tx-.02,ty,tz-.78,0,.72)
  taper(m,tx,ty,tz+.24,.88,.5);taper(m,tx,ty,tz-.38,.86,1.9)
 }

 // 5. Coat rack by front door + twin hanging kitchen lamps + 1 warm light
 hangCoats(m,sp,ctx,w/2-.8,fy,seed,3)
 for(const lz of [-Z*.24,Z*.32]){
  const topY=roofHeightAt(0,lz,w,d,h,ridge,frontGable,gambrel),dropY=h<2.65?h-.055:h-.26
  m.tube('brass',iron,[[0,topY-.06,lz],[0,dropY,lz]],.011,6)
  pendant(m,0,dropY,lz,.84,3.5)
 }
 const lp=m.point(0,h-.55,-.2)
 kit.lights?.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb25e,power:7.8,on:g=>.58+.88*(1-(g.day??1))})
}

// --- Freight Hall Builder ---

function furnishDepot(kit,m,b,sp,ctx,il){
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.18
 const {seed,ridge,frontGable,gambrel,hearth}=ctx
 const cw=min(w*.5,3.4),cz=-Z+1.07,cy=fy+1.03
 const backW=m.at(0,0,-d/2+wallIn,0),frontW=m.at(0,0,d/2-wallIn,PI)

 // 1. Panelled oak tally counter with brass tally-window grille, wax seal, bell & flat freight ledger
 contactShadow(m,0,cz,cw,.74,fy,.07)
 m.box('oak',walnut,0,fy,cz,cw,.96,.68,.84)
 m.box('oak',0x46301f,0,fy,cz+.02,cw+.04,.1,.72,.78)
 const cf=m.at(0,fy,cz+.345),bays=max(3,min(4,round(cw/.95))),bw=(cw-.16)/bays
 for(let i=0;i<bays;i++){
  const bx=-(cw-.16)/2+(i+.5)*bw
  fielded(cf,0x724e31,bx-bw*.42,bx+bw*.42,.15,.88,0,.04)
 }
 m.box('oak',honey,0,fy+.96,cz,cw+.14,.07,.8,.94)
 // Upper wooden tally-window screen & vertical brass grille bars (with pass-through arch open!)
 {
  const gw=min(1.65,cw*.52),gh=1.08,gz=cz+.28
  for(const fx of sides)m.box('oak',walnut,fx*(gw/2),cy,gz,.09,gh,.1,.86)
  m.box('oak',walnut,0,cy+gh-.06,gz,gw+.16,.09,.12,.88)
  m.box('oak',honey,0,cy+gh+.03,gz,gw+.24,.045,.16,.92)
  // Vertical brass grille rods stopping .28m above counter so tallys/parcels slide under
  const nbars=9
  for(let i=1;i<nbars;i++){
   const gx=-gw/2+i*gw/nbars,cut=abs(gx)<.24?.3:.08
   m.round('brass',brass,gx,cy+cut,gz,.009,gh-cut-.06,.009,6)
  }
  m.box('brass',brass,0,cy+.3,gz,gw-.08,.018,.018,.95)
 }
 // Tally counter fittings: flat open freight ledger, brass wax seal, bell, scale, parcel & lantern
 m.put('ledger',-cw*.3,cy+.01,cz+.02,.08,.82,null,0,-PI/2)
 m.box('oak',0x462d1b,cw*.02,cy,cz-.08,.2,.025,.14,.84)
 m.round('plain',0x8e2020,cw*.02,cy+.025,cz-.08,.045,.012,.043,9)
 lathe(m,'brass',gilt,cw*.02,cy+.037,cz-.08,[[.038,0],[.036,.018],[.011,.036],[.021,.09],[.008,.105]],8)
 if(has('bell'))m.put('bell',cw*.28,cy,cz+.12,0,.76)
 if(has('scale'))m.put('scale',cw*.38,cy,cz-.06,-.2,.86)
 parcel(m,-cw*.38,cy,cz-.14,.26,.12,.2,.15)
 if(has('lantern'))m.put('lantern',-cw*.06,cy,cz-.18,0,.8)

 // 2. Harbourmaster back wall: pigeonhole tally cabinet, octagon wind rose & Lake Nipissing map
 {
  const pw=min(1.6,cw*.48),ph=.92,py=fy+.98
  backW.box('oak',walnut,0,py,.12,pw,ph,.24,.84)
  backW.box('oak',honey,0,py+ph,.14,pw+.1,.05,.28,.92)
  for(let r=0;r<3;r++)backW.box('oak',0x7a5636,0,py+.08+r*.28,.13,pw-.08,.03,.22,.88)
  for(let c=-2;c<=2;c++)backW.box('oak',0x6c4c2f,c*(pw*.2),py+.04,.13,.03,ph-.08,.22,.84)
  const slips=[0xf0e6ce,0xd9c298,0xc4d0c2,0xdec4b8]
  for(let c=-1;c<=1;c++)for(let r=0;r<2;r++){
   backW.box('lime',slips[(c+2+r+seed)%4],c*(pw*.2)+.06,py+.11+r*.28,.16,.12,.12,.14,.92)
  }
  // Crisp octagon wind rose centered above tally cubby
  backW.box('oak',walnut,0,py+ph+.08,.02,.44,.44,.065,.86)
  backW.panel('brass',gilt,0,py+ph+.14,.056,.32,.32,.96)
  backW.panel('lime',paper,0,py+ph+.17,.06,.26,.26,.98)
  backW.box('plain',0x1c1a18,0,py+ph+.3,.068,.016,.09,.008,.8)
  backW.box('plain',0x1c1a18,.038,py+ph+.3,.068,.075,.014,.008,.8)
  // Framed route/waterway chart on left & right of back wall
  const mapX=min(w/2-wallIn-.7,cw/2+.6)
  framedPrint(backW,['chart','pilot'][seed%2],-mapX,fy+1.72,.01,.96,.72,walnut)
  framedPrint(backW,['pilot','chart'][seed%2],mapX,fy+1.72,.01,.96,.72,walnut)
 }

 // 3. Twin slatted oak waiting benches at exact placesIn own:true coords (±(X-.55), Z*.2)!
 for(const f of sides){
  const bx=f*(X-.55),bz=Z*.2,bl=1.12
  contactShadow(m,bx,bz,.48,bl,fy,.05)
  m.box('oak',0x775335,bx,fy+.42,bz,.44,.055,bl,.88)
  for(const yoff of [.62,.82,1.0])m.box('oak',0x6c4c2f,bx+f*.2,fy+yoff,bz,.045,.13,bl-.06,.86)
  for(const g of [-1,0,1]){
   m.box('plain',0x22201e,bx,fy,bz+g*(bl/2-.1),.46,.42,.055,.74)
   m.box('plain',0x22201e,bx+f*.04,fy+.47,bz+g*(bl/2-.025),.38,.20,.045,.76)
  }
  m.seat(bx,fy+.46,bz,-f*PI/2,1.08,'bench')
 }

 // 4. Stacked freight crates, leather luggage cases, trunks, sacks & parcels in back corners
 if(has('crate')){
  contactShadow(m,-X+.52,-Z+.58,.68,1.0,fy,.05)
  m.put('crate',-X+.52,fy,-Z+.58,.18,.95)
  if(has('case'))m.put('case',-X+.52,fy+.45,-Z+.58,-.15,.92)
 }
 if(has('chest')){contactShadow(m,X-.54,-Z+.56,.88,.54,fy,.05);m.put('chest',X-.54,fy,-Z+.56,-.18,.94)}
 if(has('sack'))m.put('sack',X-.52,fy,-Z+1.26,.4,.92)
 if(has('barrel'))m.put('barrel',-X+.48,fy,-Z+1.34,.2,.92)
 parcel(m,X-.54,fy+.6,-Z+.56,.3,.14,.22,.22)

 // 5. Geometric timetable slate on front wall (pure lines/dots, zero text!) + coat rack + rug + stove
 {
  const sw=.72,sh=.74,sy=fy+1.28,sx=hangAt(ctx,'front',w-.28,w/2-.6,sw+.12,sy,sy+sh+.12)??0
  if(sx){
  frontW.box('oak',walnut,sx,sy,.02,sw+.12,sh+.12,.045,.84)
  frontW.box('plain',0x1e2524,sx,sy+.06,.044,sw,sh,.012,.76)
  for(let r=0;r<4;r++){
   const ly=sy+.16+r*.15
   frontW.box('lime',0xd8d4c6,sx,ly,.052,sw-.14,.012,.005,.9)
   frontW.box('lime',0xf0dfa0,sx-.22+(r%3)*.2,ly+.04,.052,.06,.04,.005,.94)
  }
  }
 }
 hangCoats(m,sp,ctx,-w/2+.8,fy,seed,3)
 wovenRug(m,['faded','rug','kilim'][seed%3],0,fy,cz+1.05,min(2.4,cw*.72),1.05,0)
 // Aligned cast-iron waiting-room stove in front-left corner (completely clear of waiting bench!)
 const stX=hearth?hearth.x:-X+.7,stZ=hearth?hearth.z:Z-.48
 const stRY=roofHeightAt(stX,stZ,w,d,h,ridge,frontGable,gambrel)
 castStove(m,stX,stZ,fy,stRY,seed,{woodSide:.72,kettle:true})
 for(const lx of [-w*.2,w*.2]){
  const lz=.15,topY=roofHeightAt(lx,lz,w,d,h,ridge,frontGable,gambrel),dropY=h-.28
  m.tube('brass',iron,[[lx,topY-.06,lz],[lx,dropY,lz]],.011,6)
  pendant(m,lx,dropY,lz,.86,3.6)
 }
 const lp=m.point(0,h-.58,0)
 kit.lights?.push({x:lp[0],y:lp[1],z:lp[2],colour:roomLight(m),power:8.0,on:g=>.56+.88*(1-(g.day??1))})
}

// --- Grist & Saw Mill Builder ---

function furnishMill(kit,m,b,sp,ctx,il){
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.18
 const {seed,ridge,frontGable,gambrel}=ctx
 const mx=0,mz=-Z+1.45

 // 1. Heavy timber hurst frame, dressed granite millstone, wooden tun hoop, grain hopper & meal chute
 contactShadow(m,mx,mz,2.15,2.15,fy,.08)
 for(const fx of sides)for(const fz of sides)m.box('oak',walnut,mx+fx*.82,fy,mz+fz*.82,.16,.86,.16,.8)
 m.box('oak',0x6c4c2f,mx,fy+.82,mz,1.98,.1,1.98,.86)
 m.round('rock',0x9a9387,mx,fy+.92,mz,.84,.58,.84,16)
 m.round('oak',0x7a5738,mx,fy+.92,mz,.88,.5,.88,16)
 m.round('plain',0x2a2826,mx,fy+1.04,mz,.9,.045,.9,16)
 m.round('plain',0x2a2826,mx,fy+1.34,mz,.9,.045,.9,16)
 for(const fx of sides)m.box('oak',walnut,mx+fx*.56,fy+1.42,mz,.09,.52,.09,.82)
 m.box('oak',0x8a6540,mx,fy+1.52,mz,.46,.22,.46,.88)
 m.box('oak',0x967048,mx,fy+1.74,mz,.78,.28,.78,.9)
 m.box('oak',0xa27b52,mx,fy+2.02,mz,1.04,.24,1.04,.92)
 // Slanted wooden meal chute pouring pale flour into waiting tub at front of hurst
 m.beam('oak',honey,[mx,fy+1.02,mz+.78],[mx,fy+.56,mz+1.32],.26,.14)
 m.box('lime',0xefe6cf,mx,fy+.56,mz+1.32,.22,.06,.18,.95)
 if(has('tub'))m.put('tub',mx,fy,mz+1.34,0,.94)
 m.round('lime',0xf0e7d0,mx,fy+.31,mz+1.34,.25,.04,.25,10)
 // Vertical timber king-shaft rising from millstone to overhead wooden cogwheel & main drive shaft
 const topY=roofHeightAt(mx,mz,w,d,h,ridge,frontGable,gambrel)
 m.round('oak',walnut,mx,fy+2.24,mz,.12,max(.6,topY-(fy+2.24)-.04),.12,10)
 const gearY=min(h-.22,topY-.55)
 m.round('oak',0x6c4c2f,mx,gearY,mz,.68,.12,.68,14)
 for(let i=0;i<10;i++){
  const a=i*PI*2/10
  m.box('oak',honey,mx+cos(a)*.71,gearY+.01,mz+sin(a)*.71,.09,.1,.09,.9)
 }
 m.beam('oak',walnut,[-w/2+wallIn,gearY+.18,mz],[w/2-wallIn,gearY+.18,mz],.16,.16)

 // 2. Overhead sack hoist pulley & hemp tackle tied cleanly into lifted sack
 {
  const hz=Z*.18,hy=roofHeightAt(-1.2,hz,w,d,h,ridge,frontGable,gambrel)
  m.tube('hemp',0xc2aa80,[[-1.2,hy+.02,hz],[-1.2,fy+1.44,hz]],.018,6)
  m.round('oak',walnut,-1.2,hy-.24,hz,.14,.14,.08,10)
  if(has('sack'))m.put('sack',-1.2,fy+.82,hz,.3,.88)
 }

 // 3. Miller's tally bench with brass scale & flat ledger along right wall (clear of stand X-1.35,.1)
 {
  const tx=X-.38,tz=-.65,ty=fy+.84
  contactShadow(m,tx,tz,.62,1.38,fy,.05)
  m.box('oak',walnut,tx,fy,tz,.58,.78,1.34,.82)
  m.box('oak',honey,tx,fy+.78,tz,.64,.06,1.4,.92)
  m.put('ledger',tx-.04,ty+.01,tz-.28,.06,.8,null,0,-PI/2)
  if(has('scale'))m.put('scale',tx-.02,ty,tz+.34,-PI/2,.92)
  taper(m,tx+.12,ty,tz-.52,.84,1.2)
 }

 // 4. Tiered flour & grain sacks, barrels, crates & tools along side walls (clear of stands & stools!)
 for(const [gx,gz,pr,sc] of [
  [-X+.52,-Z+.56,'grain',1.08],[-X+.52,-Z+1.26,'sack',1.02],[-X+.52,-.25,'grain',1.05],
  [-X+.52,.45,'sack',.98],[-X+.52,Z*.72,'barrel',1.0],
  [X-.52,-Z+.56,'barrel',1.02],[X-.52,-Z+1.34,'barrel',.98],[X-.52,Z*.24,'crate',.94],[X-.52,Z*.76,'sack',.96]
 ]){
  if(has(pr)){contactShadow(m,gx,gz,.62,.62,fy,.05);m.put(pr,gx,fy,gz,(gx+gz)*.5,sc)}
 }
 if(has('broom'))m.put('broom',-X+.28,fy,Z-.35,.3,.95)
 // Wall tool pegs on clear back-left wall
 const backW=m.at(0,0,-d/2+wallIn,0)
 backW.box('oak',walnut,-w/2+1.25,fy+1.55,.02,1.4,.14,.04,.84)
 for(let i=0;i<3;i++){
  const tp=['saw','axe','spade'][(i+seed)%3]
  if(has(tp))backW.put(tp,-w/2+.8+i*.45,fy+1.15,.11,0,.88)
 }

 // 5. Hanging mill lanterns + 1 warm interior light
 for(const [lx,lz] of [[0,Z*.3],[-1.5,-Z*.25],[1.5,-Z*.25]]){
  const ty=roofHeightAt(lx,lz,w,d,h,ridge,frontGable,gambrel),dropY=h-.35
  m.tube('plain',0x242220,[[lx,ty-.06,lz],[lx,dropY,lz]],.011,6)
  pendant(m,lx,dropY,lz,.86,3.5)
 }
 const lp=m.point(0,h-.65,0)
 kit.lights?.push({x:lp[0],y:lp[1],z:lp[2],colour:roomLight(m),power:8.0,on:g=>.55+.88*(1-(g.day??1))})
}

// --- Boathouse & Netshed Builder ---

// Crafted wooden oar mounted horizontally along a boathouse/netshed wall frame (+z faces room).
function wallOar(w,x,y,z,L,bladeCol){
 w.beam('oak',0x9a754a,[x-L/2,y,z+.05],[x+L*.22,y,z+.05],.036,.036)
 w.box('oak',0xa57e50,x+L*.35,y-.065,z+.05,L*.32,.13,.024,.9)
 w.box('canvas',bladeCol,x+L*.44,y-.065,z+.055,L*.12,.134,.028,.92)
}

function furnishBoathouse(kit,m,b,sp,ctx,il){
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.18
 const {seed,ridge,frontGable,gambrel}=ctx
 const big=b.type==='boathouse'&&d>=7

 // 1. Boatbuilder's & net-mender's heavy workbench along left wall (-X+.4, clear of keeper at -X+1.2)
 {
  const bx=-X+.38,bz=-.2,bw=.68,bl=min(d*.48,3.8),by=fy+.84
  contactShadow(m,bx,bz,bw,bl,fy,.06)
  m.box('oak',0x6c4c2f,bx,fy+.78,bz,bw,.06,bl,.88)
  m.box('oak',walnut,bx,fy+.22,bz,bw-.1,.04,bl-.2,.78)
  for(const fx of sides)for(const fz of sides)m.box('oak',walnut,bx+fx*(bw/2-.06),fy,bz+fz*(bl/2-.12),.08,.78,.08,.82)
  if(has('vice'))m.put('vice',bx+.2,by,bz-.65,-PI/2,.92)
  if(has('plane'))m.put('plane',bx,by,bz-.1,.3,.95)
  if(has('saw'))m.put('saw',bx-.06,by,bz+.52,.2,.92)
  if(has('coil'))m.put('coil',bx+.02,by,bz-bl*.35,.4,.78)
  if(has('lantern'))m.put('lantern',bx-.06,by,bz+bl*.34,0,.84)
  const fish=['trout','pike','perch','herring'][seed%4]
  if(has(fish))m.put(fish,bx+.06,by+.05,bz+.22,PI/2+.2,1.0)
 }

 // 2. Oar & spar rack mounted safely ABOVE side windows (or on solid back wall in netsheds)
 {
  const oarCol=[0x8e332c,0x2b4e6e,0x2e5844,0xc2923c][seed%4]
  if(big){
   const rightW=m.at(w/2-wallIn,0,0,-PI/2),oarL=2.6,oy=min(h-.42,2.46)
   for(const fx of [-.75,.75])rightW.box('oak',walnut,fx,oy-.12,.04,.07,.62,.08,.82)
   for(let r=0;r<2;r++)wallOar(rightW,0,oy+r*.26,.05,oarL,oarCol)
  }else{
   const backW=m.at(0,0,-d/2+wallIn,0)
   for(const f of sides){
    const ox=f*min(w/2-wallIn-.65,1.45)
    backW.beam('oak',0x9a754a,[ox,fy+.12,.06],[ox,fy+1.45,.06],.036,.036)
    backW.box('oak',0xa57e50,ox,fy+1.42,.06,.14,.56,.024,.9)
    backW.box('canvas',oarCol,ox,fy+1.66,.065,.144,.22,.028,.92)
   }
  }
 }

 // A net drying between the oars. Each float is tied onto the head rope.
 if(b.type==='netshed'&&w>=4.4){
  const t=m.at(0,fy+.64,-d/2+.29),nh=min(1.23,h-1)
  meshNet(t,2,nh)
  for(const f of sides)t.box('oak',walnut,f,nh-.02,-.05,.06,.06,.2)
  for(let i=-4;i<=4;i++){
   const x=i*.225
   t.round('oak',i%2?honey:0xb45132,x,nh-.064,0,.049,.125,.047,7)
   t.round('plain',iron,x,-.052,0,.024,.055,.024,6)
  }
  // Spare line wound around a spool, with a bone shuttle on the lid.
  const x=.75,z=-Z+.16
  contactShadow(m,x,z,.46,.46,fy,.04)
  for(const y of [0,.32])m.round('oak',walnut,x,fy+y,z,.24,.04,.24,12)
  for(let i=0;i<8;i++)m.round('oak',i%2?0xc59754:0xaf8044,x,fy+.04+.035*i,z,.19,.035,.19,12)
  m.box('oak',cream,x,fy+.36,z,.32,.02,.043)
 }

 // 3. Slipway timber skids & mooring cleats flanking back water door on large boathouses
 if(big){
  for(const f of sides){
   m.box('oak',0x5c422a,f*1.35,fy,-Z+1.65,.22,.14,3.1,.8)
   m.box('oak',walnut,f*1.68,fy,-Z+.65,.18,.68,.18,.82)
   m.box('oak',honey,f*1.68,fy+.56,-Z+.65,.34,.08,.12,.88)
   m.tube('hemp',0xc2aa80,[[f*1.68,fy+.48,-Z+.65],[f*1.52,fy+.12,-Z+.92],[f*1.68,fy+.06,-Z+1.18]],.022,6)
  }
 }

 // 4. Fishbaskets filled with fish, netheaps, traps, barrels, crates, coils & compact anchor (back door clear!)
 {
  const fbx=X-.48,fbz=-.55
  if(has('fishbasket')){
   contactShadow(m,fbx,fbz,.68,.62,fy,.04)
   m.put('fishbasket',fbx,fy,fbz,.25,1.02)
   if(has('herring'))m.put('herring',fbx-.08,fy+.16,fbz,.4,1)
   if(has('perch'))m.put('perch',fbx+.1,fy+.16,fbz-.06,-.5,1)
  }
  if(has('netheap')){contactShadow(m,X-.55,Z*.46,1.0,1.0,fy,.04);m.put('netheap',X-.55,fy,Z*.46,.6,.9)}
  if(has('trap'))m.put('trap',X-.48,fy,Z*.82,-.3,.82)
  const bz=max(Z*.58,-.2+min(d*.48,3.8)/2+.42)
  if(has('barrel')&&bz<Z-.3){contactShadow(m,-X+.48,bz,.68,.68,fy,.05);m.put('barrel',-X+.48,fy,bz,.15,.98)}
  if(has('bucket'))m.put('bucket',-X+.52,fy,Z*.86,.5,.95)
  if(has('crate')){
   contactShadow(m,X-.52,-Z+.62,.62,.9,fy,.05)
   m.put('crate',X-.52,fy,-Z+.62,.2,.88)
   if(has('coil'))m.put('coil',X-.52,fy+.41,-Z+.62,.1,.74)
  }
  if(big&&has('anchor'))m.put('anchor',-X+.62,fy,-Z+.68,.5,.52)
 }

 // 5. Hanging shiplamps / lanterns + 1 warm interior light
 const lzs=big?[-Z*.32,Z*.32]:[0]
 for(const lz of lzs){
  const ty=roofHeightAt(0,lz,w,d,h,ridge,frontGable,gambrel),dropY=h<2.65?h-.055:h-.26
  m.tube('plain',0x242220,[[0,ty-.06,lz],[0,dropY,lz]],.011,6)
  pendant(m,0,dropY,lz,.82,3.5)
 }
 const lp=m.point(0,h-.55,0)
 kit.lights?.push({x:lp[0],y:lp[1],z:lp[2],colour:roomLight(m),power:7.5,on:g=>.55+.88*(1-(g.day??1))})
}

// --- Barn / Stable / Dairy Builder ---

function furnishBarn(kit,m,b,sp,ctx,il){
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.18
 const {seed,ridge,frontGable,gambrel}=ctx
 const dairy=/dairy|cream|milk/i.test(String(b.id||'')+' '+(b.name||''))
 const vatHall=/vat hall/i.test(String(b.name||''))

 // 1. Timber stall partitions, hay mangers, feed troughs & golden straw bedding along both walls
 if(!vatHall)for(const f of sides){
  const cut=f>0&&ctx.stairs?.78:0,side=X-cut,sx=f*(X-.95-cut/2)
  for(const pz of [-Z+1.65,-.05,1.55]){
   m.box('oak',0x6c4c2f,sx,fy,pz,1.9-cut,1.28,.08,.82)
   m.box('oak',walnut,f*(X-1.9),fy,pz,.13,1.42,.13,.8)
  }
  for(const sz of [-Z+.82,-.82,.75]){
   m.box('oak',0x7a5738,f*(side-.28),fy+.68,sz,.44,.42,1.1,.84)
   m.face('canvas',0x9a7f4a,[sx-.55,fy+.008,sz+.48],[sx+.55,fy+.008,sz+.48],[sx+.55,fy+.008,sz-.48],[sx-.55,fy+.008,sz-.48],.82)
   if(has('hay'))m.put('hay',f*(side-.68),fy,sz,f*.35,1.12)
  }
  if(has('trough'))m.put('trough',f*(side-.88),fy,-Z+1.15,0,.92)
 }

 // 2. High timber hayloft deck tucked across the back bay (y = h-.38) loaded with hay + full-height loft ladder
 {
  const ly=h-.38,lz=-Z+1.05
  m.box('oak',0x63452a,0,ly,lz,w-wallIn*2-.1,.14,2.05,.82)
  m.beam('oak',walnut,[-w/2+wallIn,ly-.08,lz+1.02],[w/2-wallIn,ly-.08,lz+1.02],.18,.18)
  if(!vatHall)for(const fx of [-2.2,-.6,1.0,2.4]){
   if(has('hay'))m.put('hay',fx,ly+.14,lz-.15,fx*.4,1.25)
  }
  // Full-height sturdy wooden ladder leaning cleanly from floor up onto the hayloft beam
  const ladX=-X+2.05,zBot=lz+1.48,zTop=lz+1.04,ladTop=ly+.28
  for(const fx of [-.24,.24])m.beam('oak',0x7a5738,[ladX+fx,fy,zBot],[ladX+fx,ladTop,zTop],.055,.07)
  const rungs=8
  for(let i=1;i<=rungs;i++){
   const t=i/(rungs+1),ry=fy+t*(ladTop-fy),rz=zBot+t*(zTop-zBot)
   m.box('oak',honey,ladX,ry,rz,.48,.04,.045,.9)
  }
 }

 // 3. Dairy churn / tack bench, wheelbarrow, barrels, grain sacks, floor coil & wall tools
 if(vatHall){
  // Whey pails at either end of the draining tables, outside the centre aisle.
  for(const f of sides){
   const x=f*2.54,z=3.48,t=m.at(x,fy,z,f*.4)
   contactShadow(m,x,z,.65,.65,fy,.05)
   t.round('oak',honey,0,0,0,.21,.46,.26,14)
   for(const y of [.06,.38])t.round('brass',brass,0,y,0,.22+y*.11,.038,.224+y*.11,14)
   t.round('plain',f<0?cream:0xe6b94e,0,.46,0,.233,.005,.233,14)
   t.tube('plain',iron,Array.from({length:13},(_,i)=>[.265*cos(i*PI/12),.38+.33*sin(i*PI/12),0]),.014,5)
   t.box('oak',walnut,0,.692,0,.16,.038,.046)
   t.beam('oak',0xb98851,[-.11,.468,.08],[.37,.76,.12],.034,.048)
   t.round('oak',walnut,-.11,.469,.08,.081,.028,.081,8)
  }
  const salt=m.at(-5.5,fy,3.87,.21)
  contactShadow(m,-5.5,3.87,1.14,.74,fy,.06)
  for(const f of sides){
   salt.box('oak',walnut,f*.49,0,0,.05,.46,.64)
   for(let i=0;i<3;i++)salt.box('oak',honey,0,i*.15,.3*f,.94,.14,.04)
  }
  salt.box('plain',cream,0,.31,0,.93,.093,.56)
  salt.box('oak',walnut,.28,.46,0,.39,.05,.7)
  if(has('bucket'))salt.put('bucket',.28,.51,0,.4,.8)
  if(has('sack'))salt.put('sack',.92,0,0,.2,.85)
  for(const lx of [-3.6,0,3.6])for(const lz of [-Z*.28,Z*.28]){
   const ty=roofHeightAt(lx,lz,w,d,h,ridge,frontGable,gambrel),dropY=h-.45
   m.tube('plain',0x242220,[[lx,ty-.06,lz],[lx,dropY,lz]],.011,6)
   pendant(m,lx,dropY,lz,.88,4.2)
  }
  for(const lx of [-3.5,3.5]){
   const lp=m.point(lx,h-.7,0)
   kit.lights?.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffc478,power:11.5,on:g=>.72+.68*(1-(g.day??1))})
  }
  return
 }
 if(dairy){
  const cx=X-.58,cz=Z*.18
  m.round('oak',0x9a7244,cx,fy,cz,.24,.72,.24,12)
  m.round('brass',brass,cx,fy+.18,cz,.25,.03,.25,12)
  m.round('brass',brass,cx,fy+.54,cz,.25,.03,.25,12)
  m.round('oak',honey,cx,fy+.72,cz,.024,.56,.024,6)
  if(has('bucket')){m.put('bucket',cx-.48,fy,cz-.28,.2,1);m.put('bucket',cx-.48,fy,cz+.32,-.3,1)}
 }
 if(has('wheelbarrow')){contactShadow(m,-X+1.15,Z*.64,1.3,1.4,fy,.05);m.put('wheelbarrow',-X+1.15,fy,Z*.64,1.15,.95)}
 if(has('barrel')){contactShadow(m,X-.55,Z*.62,.7,.7,fy,.05);m.put('barrel',X-.55,fy,Z*.62,.25,1.02)}
 if(has('grain'))m.put('grain',X-.58,fy,Z*.84,.5,.96)
 if(has('sack'))m.put('sack',-X+.52,fy,Z*.82,-.2,.96)
 if(has('coil'))m.put('coil',X-.58,fy,Z*.34,.4,.86)
 const frontW=m.at(0,0,d/2-wallIn,PI)
 for(let i=0;i<2;i++){
  const tp=['spade','axe'][i]
  if(has(tp))frontW.put(tp,-w/2+1.25+i*.55,fy+1.18,.1,0,.9)
 }
 if(has('broom'))m.put('broom',X-.34,fy,Z-.35,-.2,.95)

 // 4. Hanging barn lanterns + 1 warm interior light
 for(const lz of [-Z*.25,Z*.28]){
  const ty=roofHeightAt(0,lz,w,d,h,ridge,frontGable,gambrel),dropY=h-.35
  m.tube('plain',0x242220,[[0,ty-.06,lz],[0,dropY,lz]],.011,6)
  pendant(m,0,dropY,lz,.86,3.6)
 }
 const lp=m.point(0,h-.6,0)
 kit.lights?.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb25e,power:8.2,on:g=>.55+.88*(1-(g.day??1))})
}

// --- Sugarshack Builder ---

function furnishSugarshack(kit,m,b,sp,ctx,il){
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.18
 const {seed,ridge,frontGable,gambrel,hearth}=ctx
 const ex=0,ez=-Z+1.32

 // 1. Brick maple-sap evaporator arch, glowing firebox, dark tinned-iron pan with amber sap & dark tapered hood
 contactShadow(m,ex,ez,1.38,2.16,fy,.06)
 m.box('brick',0x8a4233,ex,fy,ez,1.28,.82,2.06,.84)
 m.box('rock',0x6c665d,ex,fy+.8,ez,1.34,.045,2.12,.86)
 m.box('plain',0x201e1c,ex,fy+.16,ez+1.03,.74,.48,.04,.74)
 m.box('plain',0x3b2012,ex,fy+.26,ez+1.05,.48,.22,.02,.88)
 m.effect('wick',ex,fy+.35,ez+1.06,.44,.2)
 m.fire(ex,fy+.36,ez+1.06,.65,.36)
 m.effect('halo',ex,fy+.48,ez+1.18,2.1)
 // Weathered tinned-iron evaporator pan filled with rich simmering maple sap
 m.box('slate',0x464b50,ex,fy+.845,ez,1.16,.18,1.9,.84)
 m.box('oak',0x8a4814,ex,fy+1.015,ez,1.02,.022,1.76,.92)
 for(let i=-2;i<=2;i++)m.box('slate',0x34383b,ex,fy+1.025,ez+i*.34,1.08,.025,.035,.82)
 // Tapered sheet-metal steam hood hung cleanly above pan + stovepipe at hearthPos
 const px=hearth?hearth.x:0,pz=hearth?hearth.z:-Z+.7
 const roofY=roofHeightAt(px,pz,w,d,h,ridge,frontGable,gambrel)
 for(const fx of sides)for(const fz of sides){
  const rx=ex+fx*.46,rz=ez+fz*.76,ryc=roofHeightAt(rx,rz,w,d,h,ridge,frontGable,gambrel)
  m.tube('plain',0x262422,[[rx,fy+1.96,rz],[rx,ryc+.04,rz]],.01,5)
 }
 m.box('slate',0x3a3e42,ex,fy+1.94,ez,1.1,.22,1.82,.78)
 m.box('slate',0x2d3033,ex,fy+2.16,ez-.12,.76,.22,1.24,.76)
 m.round('plain',0x1e1c1a,px,fy+1.0,pz,.11,max(1.0,roofY-(fy+1.0)+.16),.105,8)

 // 2. Sap buckets, maple syrup barrels, bottling shelf with amber jugs & generous cordwood pile
 if(has('barrel')){contactShadow(m,-X+.48,-.15,.68,.68,fy,.05);m.put('barrel',-X+.48,fy,-.15,.2,1)}
 if(has('bucket')){m.put('bucket',-X+.48,fy,-Z+.62,.4,1);m.put('bucket',-X+.48,fy,-Z+1.1,-.3,.96)}
 if(has('woodpile')){
  m.put('woodpile',X-.54,fy,.05,PI/2,.92)
  m.put('woodpile',X-.54,fy,-Z+.82,PI/2,.86)
 }
 const leftW=m.at(-w/2+wallIn,0,0,PI/2)
 // Two short shelves, one on each side of the window.
 for(const f of sides){
  const c=hangAt(ctx,'left',d-wallIn*2,f*1.4,.9,fy+1.16,fy+1.6);if(c===null)continue
  leftW.box('oak',honey,c,fy+1.22,.14,.86,.045,.26,.88)
  for(const i of [0,1]){const p=i?'bottle':'jug';if(has(p))leftW.put(p,c-.2+i*.4,fy+1.265,.15,i*.3+f,.88)}
 }

 // 3. Warm hanging lantern + 1 warm firelight
 const topY=roofHeightAt(0,Z*.4,w,d,h,ridge,frontGable,gambrel)
 m.tube('plain',0x242220,[[0,topY-.06,Z*.4],[0,h-.28,Z*.4]],.011,6)
 pendant(m,0,h-.28,Z*.4,.82,3.5)
 const lp=m.point(0,h-.55,0)
 kit.lights?.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffa44c,power:7.5,on:g=>.64+.82*(1-(g.day??1))})
}

// --- Smokehouse Builder ---

function furnishSmokehouse(kit,m,b,sp,ctx,il){
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.18
 const {seed}=ctx

 // 1. Stone smoke-pit & smouldering hardwood embers tucked near back center
 contactShadow(m,0,-Z+.52,.88,.76,fy,.05)
 m.round('rock',0x6c665d,0,fy,-Z+.52,.42,.26,.38,10)
 m.round('plain',0x24201c,0,fy+.22,-Z+.52,.32,.06,.28,10)
 m.effect('wick',0,fy+.26,-Z+.52,.42,.2)
 m.effect('halo',0,fy+.45,-Z+.52,1.6)

 // 2. Overhead timber smoke-poles hung with cured hams, smoked fish, garlic & dried herbs (cords tied cleanly!)
 for(const [py,pz] of [[h-.08,-Z+.56],[h-.1,-.18]]){
  m.beam('oak',0x4d3522,[-w/2+wallIn,py,pz],[w/2-wallIn,py,pz],.06,.06)
  const items=['ham','garlic','pike','herbs','ham']
  for(let i=-1;i<=1;i++){
   const px=i*min(.68,X*.58),it=items[abs(i+round(pz*4)+seed)%items.length]
   const drop=it==='ham'?.44:.36,sc=it==='ham'?.74:.82
   m.tube('hemp',0x9a8460,[[px,py,pz],[px,py-drop+.1,pz]],.008,5)
   if(has(it))m.put(it,px,py-drop,pz,i*.5,sc)
  }
 }

 // 3. Salting barrel, curing tub & oak bench matching default placesIn own:true seat at (-X+.68,Z*.35)
 if(has('barrel'))m.put('barrel',X-.34,fy,-Z+.38,.2,.86)
 if(has('tub'))m.put('tub',-X+.36,fy,-Z+.38,0,.86)
 const cx=-X+.68,cz=Z*.35
 m.box('oak',0x68482d,cx,fy+.4,cz,.38,.05,.72,.84)
 for(const g of sides)m.box('oak',walnut,cx,fy,cz+g*.26,.34,.4,.06,.8)
 m.seat(cx,fy+.46,cz,PI/2,.68,'bench')

 pendant(m,0,h-.22,Z*.55,.76,3.0)
 const lp=m.point(0,h-.55,0)
 kit.lights?.push({x:lp[0],y:lp[1],z:lp[2],colour:0xff9c44,power:6.5,on:g=>.65+.8*(1-(g.day??1))})
}

// --- Icehouse Builder ---

function furnishIcehouse(kit,m,b,sp,ctx,il){
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.18
 const {seed,ridge,frontGable,gambrel}=ctx

 // 1. Sawdust-lined timber ice crib packed with tiered translucent lake-ice blocks (sized to keep all stands clear!)
 const iceD=d>=7?min(d*.38,3.6):.8,iz=-Z+iceD/2+.12,iw=w-wallIn*2-.4
 m.box('oak',0xb3945f,0,fy,iz,iw,.12,iceD,.86)
 m.box('oak',0x63452a,0,fy,iz+iceD/2+.04,iw,.42,.08,.82)
 for(const fx of [-.42,0,.42])m.box('oak',walnut,fx*iw,fy,iz+iceD/2+.05,.1,.72,.1,.8)
 const cols=max(3,floor((iw-.3)/.72)),rows=max(1,min(4,floor((iceD-.08)/.68)))
 for(let r=0;r<rows;r++){
  const tiers=r===0?(d>=7?3:2):(r===1?2:1)
  for(let t=0;t<tiers;t++){
   for(let c=0;c<cols;c++){
    if(t>0&&c>=cols-1&&(r+seed)%2===0)continue
    const bx=-(cols-1)*.35+c*.7,by=fy+.12+t*.45,bz=-Z+.48+r*.68
    m.box('plain',t%2?0x7fb4c4:0x6ba0b3,bx,by,bz,.62,.41,.58,.86)
    m.box('glass',0xc6e8f2,bx,by-.005,bz,.65,.43,.61,.86)
   }
  }
 }
 // Heavy tarpaulin folded neatly atop the solid left 2-block ice stack
 m.box('canvas',0x8f846e,-(cols-1)*.35+.35,fy+1.02,-Z+.48,1.32,.035,.58,.84)

 // 2. Tall timber bench at (-X+.68, Z*.35) (default placesIn own:true) + right tally table + saws/crates
 const cx=-X+.45,cz=.39
 contactShadow(m,cx,cz,.48,.92,fy,.05)
 m.box('oak',0x6c4c2f,cx,fy+.42,cz,.44,.05,.9,.86)
 for(const g of sides)m.box('oak',walnut,cx,fy,cz+g*.34,.38,.42,.07,.8)
 m.seat(cx,fy+.46,cz,PI/2,.82,'bench')
 {
  const tx=X-1.18,tz=.39,ty=fy+.76
  contactShadow(m,tx,tz,.72,1.12,fy,.05)
  m.box('oak',0x735032,tx,fy+.7,tz,.7,.06,1.1,.88)
  for(const fx of sides)for(const fz of sides)m.box('oak',walnut,tx+fx*.28,fy,tz+fz*.44,.07,.7,.07,.8)
  if(has('scale'))m.put('scale',tx,ty,tz-.22,-PI/2,.86)
  if(has('lantern'))m.put('lantern',tx+.06,ty,tz+.28,0,.82)
 }
 if(has('barrel'))m.put('barrel',-X+.48,fy,Z-.48,.3,.95)
 if(has('crate'))m.put('crate',X-.48,fy,Z-.48,-.2,.9)
 const rightW=m.at(w/2-wallIn,0,0,-PI/2)
 if(has('saw'))rightW.put('saw',-.4,fy+1.35,.09,0,.98)
 if(has('pick'))rightW.put('pick',.35,fy+1.1,.09,0,.92)

 for(const lz of [Z*.2,Z*.62]){
  const ty=roofHeightAt(0,lz,w,d,h,ridge,frontGable,gambrel),dropY=h<2.65?h-.055:h-.26
  m.tube('plain',0x242220,[[0,ty-.06,lz],[0,dropY,lz]],.011,6)
  pendant(m,0,dropY,lz,.82,3.4)
 }
 const lp=m.point(0,h-.55,Z*.2)
 kit.lights?.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffe4b8,power:7.2,on:g=>.55+.85*(1-(g.day??1))})
}

// --- Camp Shelter Builder (Bigtent, Tent, Leanto) ---

function furnishCamp(kit,m,b,sp,ctx){
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,{seed}=ctx
 const tr=villageTrade(ctx.place,b)

 // Canvas groundsheet floor mat
 m.box('canvas',0x9a8c70,0,fy-.02,0,w-.56,.03,d-.64,.82)

 if(b.type==='bigtent'){
  wovenRug(m,['faded','kilim','rug'][seed%3],0,fy,.35,min(2.2,w*.42),min(2.2,d*.36),0)
  // Folding wooden camp drafting table with spread map, flat open ledger, compass & candle
  const tz=-Z+.86,tw=1.52,td=.78,ty=fy+.76
  contactShadow(m,0,tz,tw,td,fy,.06)
  m.box('oak',0x7a5738,0,fy+.71,tz,tw,.05,td,.9)
  for(const fx of sides){
   m.beam('oak',walnut,[fx*(tw/2-.12),fy,tz-td*.4],[fx*(tw/2-.12),fy+.71,tz+td*.4],.055,.055)
   m.beam('oak',walnut,[fx*(tw/2-.12),fy,tz+td*.4],[fx*(tw/2-.12),fy+.71,tz-td*.4],.055,.055)
  }
  m.face('print',0xffffff,[-.42,ty+.005,tz+.28],[.42,ty+.005,tz+.28],[.42,ty+.005,tz-.28],[-.42,ty+.005,tz-.28],.96,[...printOn('chart',0,1),...printOn('chart',1,1),...printOn('chart',1,0),...printOn('chart',0,0)])
  m.put('ledger',.48,ty+.01,tz+.04,.1,.78,null,0,-PI/2)
  if(has('compass'))m.put('compass',-.52,ty,tz-.16,.3,.88)
  if(has('lantern'))m.put('lantern',-.56,ty,tz+.18,0,.8)
  taper(m,.56,ty,tz-.2,.82,1.1)

  // Twin canvas folding camp cots tucked neatly along left & right walls (clear of stools at ±1.35!)
  for(const f of sides){
   const cx=f*(X-.38),cz=-.15,cw=.72,cl=1.74
   contactShadow(m,cx,cz,cw,cl,fy,.05)
   m.box('canvas',0xdfd3b8,cx,fy+.38,cz,cw,.06,cl,.92)
   m.box('canvas',paper,cx,fy+.44,cz-cl/2+.22,cw-.16,.09,.3,.96)
   m.box('canvas',BLANKET_COLS[(seed+(f>0?1:3))%BLANKET_COLS.length],cx,fy+.44,cz+.16,cw-.04,.04,cl-.54,.9)
   for(const gz of [-.7,0,.7])m.box('oak',walnut,cx,fy,cz+gz,cw-.06,.38,.055,.8)
  }
  if(has('chest'))m.put('chest',-X+.52,fy,Z*.65,PI/2,.86)
  if(has('crate'))m.put('crate',X-.52,fy,Z*.65,-PI/2,.86)
  if(has('backpack'))m.put('backpack',-X+.48,fy,-Z+.48,.5,.95)
  if(has('barrel'))m.put('barrel',X-.48,fy,-Z+.5,.2,.92)
  if(has('pelt'))m.put('pelt',0,fy+.01,Z*.48,.2,.78)

  pendant(m,0,h+sp.ridge-.48,-.6,.8,3.5)
  pendant(m,0,h+sp.ridge-.48,.85,.8,3.5)
  const lp=m.point(0,h-.3,0)
  kit.lights?.push({x:lp[0],y:lp[1],z:lp[2],colour:roomLight(m),power:7.5,on:g=>.56+.88*(1-(g.day??1))})
  return
 }

 if(b.type==='leanto'){
  // Bush / trappers' lean-to: spruce-bough & blanket sleeping deck along back, pelt, trap, pack & kettle
  const bz=-Z+.58,bw=w-.85
  m.box('oak',0x465c39,0,fy,bz,bw,.08,.82,.84)
  m.box('canvas',BLANKET_COLS[seed%BLANKET_COLS.length],-.38,fy+.08,bz,bw*.44,.05,.72,.9)
  m.box('canvas',BLANKET_COLS[(seed+2)%BLANKET_COLS.length],.42,fy+.08,bz,bw*.42,.05,.72,.9)
  if(has('bedroll'))m.put('bedroll',-X+.46,fy+.12,bz,.15,.85)
  if(has('pelt'))m.put('pelt',.45,fy+.13,bz+.02,-.2,.72)
  if(has('backpack'))m.put('backpack',-X+.45,fy,Z*.05,.6,.9)
  if(has('crate')){m.put('crate',X-.45,fy,-Z+.58,-.25,.78);if(has('lantern'))m.put('lantern',X-.45,fy+.37,-Z+.58,.2,.8)}
  if(has('trap'))m.put('trap',X-.48,fy,Z*.12,.4,.78)
  if(has('axe'))m.put('axe',-X+.32,fy,Z*.52,.3,.9)
  if(has('woodpile'))m.put('woodpile',X-.42,fy,Z*.62,0,.62)
  pendant(m,X-.22,h-.32,Z-.05,.64,3.0)
  const lp=m.point(0,h-.55,Z*.2)
  kit.lights?.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb25e,power:6.2,on:g=>.55+.85*(1-(g.day??1))})
  return
 }

 // Compact ridge tent (prospectors / surveyors / painters)
 m.box('canvas',BLANKET_COLS[seed%BLANKET_COLS.length],-X+.46,fy,-.15,.72,.05,1.52,.9)
 m.box('canvas',paper,-X+.46,fy+.05,-.74,.52,.08,.28,.96)
 if(has('bedroll'))m.put('bedroll',-X+.46,fy+.05,.46,.1,.82)
 if(has('backpack'))m.put('backpack',X-.42,fy,-Z+.48,-.5,.86)
 if(has('crate')){
  m.put('crate',X-.44,fy,.12,-.2,.76)
  if(has('lantern'))m.put('lantern',X-.44,fy+.36,.12,0,.78)
 }
 m.put('stool',-.64,fy,Z-.22,.12,.75)
 const tp=tr==='quarry'?'pick':(tr==='timber'?'hatchet':'books')
 if(has(tp))m.put(tp,X-.44,fy,Z*.46,.3,.82)
 const lp=m.point(0,h*.75,0)
 kit.lights?.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb25e,power:5.4,on:g=>.5+.85*(1-(g.day??1))})
}

// --- Bandstand Pavilion Builder ---

function musicStand(m,x,sy,z,yaw){
 const g=m.at(x,sy,z,yaw)
 g.round('oak',walnut,0,0,0,.22,.04,.22,8)
 g.round('oak',walnut,0,.04,0,.028,.92,.028,8)
 g.box('oak',0x735032,0,.92,0,.46,.3,.035,.88)
 g.box('oak',honey,0,.77,.035,.48,.035,.07,.92)
 g.box('lime',paper,-.1,.82,.024,.18,.24,.008,.96)
 g.box('lime',paper,.1,.82,.024,.18,.24,.008,.96)
 for(const fx of [-.1,.1])for(let l=0;l<4;l++)g.box('plain',0x302c28,fx,.86+l*.045,.03,.13,.007,.004,.82)
}

function furnishBandstand(kit,m,b,sp,ctx){
 const {w,d,h,ridge}=sp,X=w/2,Z=d/2,sy=.47,{seed}=ctx
 // Inward-facing cedar pavilion ceiling lining & eave beams so the underside of the roof is solid wood
 const eX=X+.48,eZ=Z+.48,ey=h-.07,pk=[0,h+ridge-.05,0]
 m.face('oak',0x63472d,[eX,ey,eZ],[-eX,ey,eZ],pk,undefined,.86)
 m.face('oak',0x5a4028,[-eX,ey,-eZ],[eX,ey,-eZ],pk,undefined,.84)
 m.face('oak',0x63472d,[eX,ey,-eZ],[eX,ey,eZ],pk,undefined,.86)
 m.face('oak',0x5a4028,[-eX,ey,eZ],[-eX,ey,-eZ],pk,undefined,.84)
 for(const [x,z,W,D] of [[0,Z-.16,w-.16,.12],[0,-Z+.16,w-.16,.12],[X-.16,0,.12,d-.16],[-X+.16,0,.12,d-.16]]){
  m.box('oak',0x5a4028,x,h-.1,z,W,.12,D,.85)
 }
 m.tube('plain',0x242220,[[0,h+ridge-.05,0],[0,h-.08,0]],.012,5)
 // Woven performance rug cleanly atop the .47 plank deck & flanking music stands clear of piano/stools
 wovenRug(m,['kilim','rug','faded'][seed%3],0,sy+.004,.35,2.0,1.3,0)
 musicStand(m,-1.62,sy,-.22,-.45)
 musicStand(m,1.62,sy,-.22,.45)
 if(has('lute'))m.put('lute',-1.72,sy,-1.35,.4,.95)
 for(const f of sides){
  if(has('urnflowers'))m.put('urnflowers',f*1.95,sy,-1.85,f*.3,.82)
  else if(has('planter'))m.put('planter',f*1.95,sy,-1.85,0,.82)
 }
 // Festoon of 4 warm pavilion lamps hung directly from the sloped cedar ceiling canopy (drawBandstand already adds the 1 light!)
 for(let i=0;i<4;i++){
  const a=i*PI/2+PI/4,r=min(w,d)*.32,lx=cos(a)*r,lz=sin(a)*r
  const topY=ey+(1-max(abs(lx)/eX,abs(lz)/eZ))*(h+ridge-.05-ey)
  m.tube('plain',0x242220,[[lx,topY,lz],[lx,h-.2,lz]],.01,5)
  pendant(m,lx,h-.2,lz,.76,3.5)
 }
}

// Main entry called by src/settle/buildings.js for every open:true building.
export function furnishRoom(kit,m,b,sp,ctx){
 const steps=furnishRoomSteps(kit,m,b,sp,ctx)
 let next
 do{next=steps.next()}while(!next.done)
 return next.value
}
// Only the streaming town pauses between walls, furniture and seats.
// The harbour and village builders finish the same work in one call.
export function* furnishRoomSteps(kit,m,b,sp,ctx){
 const fy=.08
 // Mix village id into interior seed so two buildings of a type in different villages never match.
 const rseed=Array.from(String((ctx.place?.id||ctx.place?.name||'')+':'+(b.id||b.type))).reduce((n,c)=>(n*33+c.charCodeAt(0))%65521,(ctx.seed||7)^137)
 const rc={...ctx,seed:rseed}
 m.style={...fittings(sp.race),stone:sp.stone}
 const enclosed=!sp.canvas&&!sp.openFront&&!sp.pavilion&&!cramped(b,sp)
 const il=enclosed?yield* roomShell(kit,m,b,sp,rc):null
 yield
 if(b.soup){
  const room=m.at(0,fy,0)
  return soupRoom(room,placesIn(b,sp).seats,(x,z,w,d,h)=>{
   room.box('oak',m.style.rim,x,h-.08,z,w,.08,d)
   for(const f of sides)trestle(room.at(x,0,z),f*(w/2-.15),d,h-.08,m.style)
  })
 }
 if(cramped(b,sp)&&!sp.canvas)return
 if(enclosed&&sp.d>4)rushes(m,0,fy+.009,sp.d/2-.55,sp.door,.61,rseed)

 switch(b.type){
  case 'chapel':furnishChapel(kit,m,b,sp,rc,il);break
  case 'store':furnishStore(kit,m,b,sp,rc,il);break
  case 'inn':furnishInn(kit,m,b,sp,rc,il);break
  case 'house':case 'cabin':case 'hut':furnishHome(kit,m,b,sp,rc,il);break
  case 'school':furnishSchool(kit,m,b,sp,rc,il);break
  case 'smithy':furnishSmithy(kit,m,b,sp,rc,il);break
  case 'bunkhouse':furnishBunkhouse(kit,m,b,sp,rc,il);break
  case 'cookhouse':furnishCookhouse(kit,m,b,sp,rc,il);break
  case 'depot':case 'station':furnishDepot(kit,m,b,sp,rc,il);break
  case 'mill':furnishMill(kit,m,b,sp,rc,il);break
  case 'boathouse':case 'netshed':furnishBoathouse(kit,m,b,sp,rc,il);break
  case 'barn':case 'stable':furnishBarn(kit,m,b,sp,rc,il);break
  case 'sugarshack':furnishSugarshack(kit,m,b,sp,rc,il);break
  case 'smokehouse':furnishSmokehouse(kit,m,b,sp,rc,il);break
  case 'icehouse':furnishIcehouse(kit,m,b,sp,rc,il);break
  case 'bigtent':case 'tent':case 'leanto':furnishCamp(kit,m,b,sp,rc);break
  case 'bandstand':furnishBandstand(kit,m,b,sp,rc);break
  default:return
 }

 yield
 furnishSeats(m,b,sp)
}

// Workshops with their own walls and fittings still use the village seats.
export function furnishSeats(m,b,sp,race){
 if(!m.style){
  const style=fittings(race)
  m.style={...style,stone:style.stone??0x847568}
 }
 if(!cramped(b,sp))for(const q of placesIn(b,sp).seats)if(!q.own){
  const y=b.type==='bandstand'?.47:.08
  if(m.style.id==='human')m.put('stool',q.x,y,q.z,q.a,1.1)
  else{
   seatFrame(m.at(q.x,y,q.z,q.a),.42)
   m.seat(q.x,y+.46,q.z,q.a,.42,'bench')
  }
 }
}
