// Walkable interior architecture and trade-fitting furnishings for open village
// buildings. Everything batches into the settlement's shared Mason materials
// and Goods BatchedMesh (zero per-object draw calls, zero extra point lights).
import {placesIn} from '../../shared/settle/interiors.js'
import {sides,iron,brass,gilt,tau,soot,oak,honey} from '../portsMason.js'
import {hash,moulding,lathe,scale} from '../timbers.js'
import {fielded} from '../portsTrades.js'
import {stained,cast,wheel as roseWindow,taper} from '../portsGreatWork.js'
import {picture,on as printOn} from '../prints.js'
import {has,high} from '../props.js'

const {sin,cos,PI,min,max,abs,floor,ceil,round,hypot}=Math
const walnut=0x5b3a26,elm=0xb8854f,cream=0xf0e7d4,paper=0xf2ead6

// Roof soffit height at local (x, z) inside a building.
export function roofHeightAt(x,z,w,d,h,ridge,frontGable=false,gambrel=false){
 const span=max(.1,(frontGable?w:d)/2),u=min(1,abs(frontGable?x:z)/span)
 if(gambrel)return u<.62?h+ridge*(.54+.46*(1-u/.62)):h+ridge*.54*(1-(u-.62)/.38)
 return h+ridge*(1-u)
}

// Where the stove or hearth flue rises in an open building so exterior chimney
// and interior stovepipe/chimney breast always align cleanly.
export function hearthPos(b,sp,seed=1){
 const {w,d}=sp,X=w/2-.42,Z=d/2-.42,v=(b.style??(seed%3))%3
 switch(b.type){
  case 'chapel':return {x:(seed%2?1:-1)*min(X-.68,w/2-1.12),z:Z-.65,kind:'pipe'}
  case 'store':return {x:X-.6,z:Z*.4,kind:'pipe'}
  case 'inn':return {x:X*.5,z:-Z+.32,kind:v===1?'stone':'brick'}
  case 'school':return {x:X-.6,z:Z*.5,kind:'pipe'}
  case 'smithy':return {x:-X+.9,z:-Z+.55,kind:v===2?'brick':'stone'}
  case 'bunkhouse':return {x:0,z:-Z+1.0,kind:'pipe'}
  case 'cookhouse':return {x:.6,z:-Z+.5,kind:v===0?'brick':'pipe'}
  case 'depot':case 'station':return {x:-X+.7,z:Z*.55,kind:v===0&&b.type==='station'?'brick':'pipe'}
  case 'sugarshack':return {x:0,z:-Z+.7,kind:'pipe'}
  case 'cabin':case 'house':case 'hut':return {x:X-.65,z:-Z+.65,kind:b.type==='house'?(v===1?'brick':'stone'):(v===0&&b.type==='cabin'?'stone':'pipe')}
  default:return null
 }
}

// Infer a village's livelihood for trade-specific stock and decor.
export function villageTrade(place,b){
 const s=String((place?.kind||'')+' '+(place?.on||'')+' '+(b?.name||'')).toLowerCase()
 if(/quarry|granite|stone|mine|nickel|iron|ore|assay|copper|prospect/.test(s))return 'quarry'
 if(/fish|net|portage|boat|ferry|harbour|cove|bay|island|shore/.test(s))return 'fishing'
 if(/timber|lumber|saw|mill|shingle|log|boom|bush|camp|pine|cedar/.test(s))return 'timber'
 if(/rail|station|depot|siding|switch|junction|freight/.test(s))return 'rail'
 if(/farm|dairy|cream|clay|homestead|parish|orchard/.test(s))return 'farm'
 return 'general'
}

// Choose varied 1880-1910 interior wall, wainscot, floor, and trim palettes by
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

export function interiorLook(b,look,place,seed){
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
  upper:rusticWork?'boards':(usePaper?'wallpaper':'plaster'),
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
export function contactShadow(m,x,z,w,d,fy=.08,pad=.12){
 const put=(W,D,y)=>m.face('shade',0xffffff,[x-W/2,y,z+D/2],[x+W/2,y,z+D/2],[x+W/2,y,z-D/2],[x-W/2,y,z-D/2],1)
 put(w+pad*2,d+pad*2,fy+.003)
 put(w+pad*.35,d+pad*.35,fy+.0045)
}

// Crisp low-poly woven rug using the shared prints texture sheet (~24 tris).
export function wovenRug(m,name,x,fy,z,w,l,a=0){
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
export function windowDaylight(w,x,y,W,H,reach,cols=[0xffe7b8,0xfff2d2],{k=.16,shaft=.032,floorY=.088,slant=.15}={}){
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
 m.box('rock',0x777066,x,fy,z,1.12,.055,1.12,.86)
 m.box('rock',0x8d8579,x,fy+.045,z,1.02,.02,1.02,.92)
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
 m.effect('ember',x,fy+.47,z+.35,.2,.14)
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

// Coat-peg rail with hanging wool cloaks and period hats (+z faces into room).
export function coatRack(w,x,fy,z,seed=1,n=4){
 const L=n*.34+.28
 w.box('oak',walnut,x,fy+1.52,z+.02,L,.13,.04,.86)
 w.box('oak',honey,x,fy+1.65,z+.05,L+.06,.045,.1,.9)
 const hats=['hat_felt','hat_tuque','hat_fur','hat_straw']
 const coats=[0x3f4e5c,0x6e4736,0x3c5241,0x5a4c3e,0x78382e]
 for(let i=0;i<n;i++){
  const px=x-(L/2-.24)+i*(L-.48)/max(1,n-1)
  w.round('brass',brass,px,fy+1.58,z+.06,.016,.07,.012,6)
  if((i+seed)%3!==2){
   const c=coats[(i*3+seed)%coats.length]
   w.box('canvas',c,px,fy+.82,z+.07,.22,.72,.09,.82)
   w.box('canvas',c,px,fy+1.36,z+.07,.26,.18,.11,.9)
  }
  const ht=hats[(i+seed)%hats.length]
  if((i+seed)%2===0&&has(ht))w.put(ht,px,fy+1.69,z+.05,(i-.5)*.3,.88)
 }
}

// --- Interior Shell Builder (walls, wainscot, wallpaper, trim, curtains, beams, floor) ---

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

// Complete interior room shell: floor, walls, wainscot/wallpaper/brick, skirting,
// picture rail, trimmed windows/doors, structural cross-trusses & soffit ceiling.
export function roomShell(kit,m,b,sp,ctx){
 const {w,d,h}=sp,X0=w/2,Z0=d/2,fy=.08,wallIn=.14
 const {seed,look,ridge,frontGable,gambrel,holes,place}=ctx
 const il=interiorLook(b,look,place,seed)

 // 1. Interior flooring (varied staggered boards or warm flagstones)
 const inW=w-wallIn*2,inD=d-wallIn*2
 if(il.floorKind==='flags'){
  const nx=max(4,round(inW/.72)),nz=max(4,round(inD/.68)),sx=inW/nx,sz=inD/nz
  m.box('rock',0x6c655c,0,0,0,inW+.04,fy-.005,inD+.04,.74)
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
   const x=-inW/2+(i+.5)*sx,z=-inD/2+(j+.5)*sz,k=hash(i*7+seed,j*11)
   const col=k>.55?0x8a8275:k>.25?0x7d766a:0x948c7e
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
  const wainTop=il.wainH?fy+il.wainH:fy
  // Lower wall (wainscot, brick, stone, or bare log/boards)
  if(il.lower==='wainscot'){
   wallFill(wf,L,fy,wainTop,.005,hs,(x,y,W,H)=>wf.panel('oak',il.wainCol,x,y,.005,W,H,.86))
   // Raised fielded panels on wide uncluttered wainscot bays
   const bays=max(2,round(L/1.1)),step=L/bays
   for(let i=0;i<bays;i++){
    const bx=-L/2+(i+.5)*step
    if(hs.some(o=>o.y0<wainTop-.1&&abs(o.x-bx)<o.w/2+step*.48))continue
    fielded(wf,il.wainCol,bx-step*.41,bx+step*.41,fy+.18,wainTop-.12,.01,.045)
   }
   wallRail(wf,L,wainTop,.008,hs,'oak',il.trimCol,CAP_PROF)
  }else if(il.lower==='brick'){
   wallFill(wf,L,fy,h,.005,hs,(x,y,W,H)=>wf.panel('brick',il.upperCol,x,y,.005,W,H,.92))
  }else if(il.lower==='stone'){
   wallFill(wf,L,fy,fy+1.1,.005,hs,(x,y,W,H)=>wf.panel('rock',0x867f75,x,y,.005,W,H,.82))
  }

  // Upper wall (plaster, period striped wallpaper, dressed boards, or exposed log)
  const uStart=il.lower==='wainscot'?wainTop:(il.lower==='stone'?fy+1.1:fy)
  if(il.upper==='plaster'&&il.lower!=='brick'){
   wallFill(wf,L,uStart,h+.04,.002,hs,(x,y,W,H)=>wf.panel('lime',il.upperCol,x,y,.002,W,H,.92))
  }else if(il.upper==='wallpaper'){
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
  }else if(il.upper==='boards'){
   wallFill(wf,L,uStart,h+.04,.002,hs,(x,y,W,H)=>wf.panel('oak',il.upperCol,x,y,.002,W,H,.84))
  }else if(il.upper==='log'){
   // Warm lime-mortar chinking seal behind exterior log joints (leaves window/door holes open)
   wallFill(wf,L,uStart,h+.04,-.06,hs,(x,y,W,H)=>wf.panel('lime',0xc7b99e,x,y,-.06,W,H,.78))
  }

  // Skirting baseboard + picture rail / top cornice
  wallRail(wf,L,fy+.075,.012,hs,'oak',il.trimCol,BASE_PROF)
  if(il.upper==='plaster'||il.upper==='wallpaper'){
   wallRail(wf,L,h-.28,.01,hs,'oak',il.trimCol,[[-.015,-.02],[.03,-.02],[.038,0],[.03,.022],[-.015,.022]])
  }
  // Top plate cornice sealing the wall-to-roof joint cleanly
  wf.box('oak',il.beamCol,0,h-.11,.02,L+.06,.16,.14,.76)
  // Corner timber pilasters hiding interior wall seams
  for(const f of sides)wf.box('oak',il.trimCol,f*(L/2-.04),fy,.02,.11,h-fy,.11,.8)

  // Interior gable lining when plaster/wallpaper so gable triangles match the walls
  const isGable=frontGable?(name==='front'||name==='back'):(name==='left'||name==='right')
  if(isGable&&(il.upper==='plaster'||il.upper==='wallpaper'||il.upper==='brick')){
   const mat=il.upper==='brick'?'brick':'lime',col=il.upper==='wallpaper'?il.paperPair.a:il.upperCol
   wf.face(mat,col,[-L/2,h,.004],[L/2,h,.004],[0,h+ridge+.03,.004],undefined,.94)
  }

  // Interior window & door casings, sills, curtains, daylight shafts
  trimOpenings(wf,hs,fy,il,b,seed,name)
 }

 // 3. Structural crosswise roof trusses (aligned with the TRUE roof span!)
 const rm=frontGable?m.at(0,0,0,PI/2):m,rw=frontGable?d:w,rd=frontGable?w:d
 const rX=rw/2-wallIn,rZ=rd/2-wallIn
 const nTruss=max(2,round(rw/2.4))
 for(let i=1;i<nTruss;i++){
  const tx=-rw/2+i*rw/nTruss
  // Tie beam across the room + diagonal knee braces + king post to ridge
  rm.box('oak',il.beamCol,tx,h-.18,0,.14,.18,rd-wallIn*2+.06,.74)
  if(ridge>=1.2){
   rm.box('oak',il.beamCol,tx,h-.04,0,.12,ridge+.02,.12,.72)
   for(const f of sides){
    rm.beam('oak',il.beamCol,[tx,h-.14,f*(rZ-.05)],[tx,h-.68,f*rZ],.1,.1)
    rm.beam('oak',il.beamCol,[tx,h+.08,0],[tx,h+ridge*.52,f*rZ*.48],.09,.09)
   }
  }
 }
 // Ridge purlin along the full peak
 rm.box('oak',il.beamCol,0,h+ridge-.14,0,rw-wallIn*2+.08,.14,.14,.7)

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
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.14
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
 strip(zDoor,zStep,fy+.012,fy+.012)
 strip(zStep,zStep-.01,fy+.012,fy+daisH+.012)
 strip(zStep-.01,daisZ-.35,fy+daisH+.012,fy+daisH+.012)

 // 2. Panelled altar table with white linen cloth, antependium frontal, cross, candlesticks & bible
 const ay=fy+daisH,az=-Z+.56,aw=min(2.15,w*.32),ad=.76
 contactShadow(m,0,az,aw,ad,ay,.08,.18)
 m.box('oak',walnut,0,ay,az,aw,.94,ad,.84)
 // Fielded oak panels + embroidered coloured frontal & crisp linen mensa cloth
 const altFront=m.at(0,ay,az+ad/2+.006)
 for(let i=-1;i<=1;i++)fielded(altFront,0x775234,i*aw*.31-aw*.13,i*aw*.31+aw*.13,.14,.84,0,.04)
 m.box('canvas',dye,0,ay+.18,az+ad/2+.022,aw*.56,.74,.018,.94)
 m.box('canvas',gilt,0,ay+.48,az+ad/2+.034,.055,.32,.01,.98)
 m.box('canvas',gilt,0,ay+.62,az+ad/2+.034,.22,.05,.01,.98)
 m.box('oak',honey,0,ay+.94,az,aw+.12,.06,ad+.1,.92)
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
 if(ridge>=2.1&&frontGable){
  const rr=min(.88,ridge*.28)
  roseWindow(backW,0,h+ridge*.42,rr,gp.cols,{heart:gp.heart,n:10,tone:il.trimCol,frame:'oak'})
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
 const rows=max(3,floor((d-3.2)/1.15)),pw=max(1.2,X-.7)
 const bookCols=[0x5c2320,0x273b54,0x2c4a38,0x4a3324,0x6e3a28]
 for(let r=0;r<rows;r++){
  const pz=-Z+2.3+r*1.12
  for(const f of sides){
   const px=f*(X*.52)
   contactShadow(m,px,pz,pw,.44,fy,.05,.18)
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
  m.lamp(0,dropY,lz,.88,{glow:3.4})
 }
 // Warm interior lighting (stronger golden glow in evening/night!)
 const lp=m.point(0,h-.6,-Z*.1)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb86b,power:7.5,on:g=>.55+.85*(1-(g.day??1))})
}


// --- Store Builder (General Store / Trade Outfitter) ---

const TIN_COLS=[0x9e3229,0xc79232,0x2e5846,0x2f4b70,0xd6c7a8,0x7d4429,0x4c6654]
const CLOTH_COLS=[0x8c2e2b,0x2c4a6b,0x355947,0xb88d42,0xcfc2a7,0x61394b,0x526348]

// Row of colourful banded pantry tins on a shelf (+z faces customer).
function tinRow(m,x,y,z,w,seed){
 const n=max(3,min(6,floor(w/.13))),step=w/n
 for(let i=0;i<n;i++){
  const tx=x-w/2+(i+.5)*step,h=.14+.04*((i+seed)%2),c=TIN_COLS[(i*3+seed)%TIN_COLS.length]
  m.round('plain',0x9fa3a6,tx,y,z,.048,h,.048,8)
  m.round('canvas',c,tx,y+.025,z,.051,h-.05,.051,8)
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

// Brown kraft-paper twine-tied parcel sitting on a counter or shelf.
function parcel(m,x,y,z,W=.26,H=.12,D=.2,a=0){
 const g=m.at(x,y,z,a)
 g.box('canvas',0xb89c72,0,0,0,W,H,D,.9)
 g.box('canvas',0x6e5438,0,0,0,.018,H+.008,D+.008,.8)
 g.box('canvas',0x6e5438,0,0,0,W+.008,H+.008,.018,.8)
}

// Period walnut & brass cash till box on the shop counter.
function shopTill(m,x,y,z){
 m.box('oak',walnut,x,y,z,.42,.15,.32,.84)
 m.box('oak',0x5a3c24,x,y+.15,z-.03,.4,.17,.24,.88)
 m.box('brass',brass,x,y+.05,z+.165,.34,.06,.014,.94)
 m.round('brass',gilt,x,y+.075,z+.18,.018,.025,.018,6)
 m.box('brass',gilt,x,y+.19,z+.095,.3,.09,.014,.96)
 m.box('brass',brass,x,y+.32,z-.03,.36,.035,.18,.92)
}

const TRADE_STOCK={
 quarry:{
  shelf:['jar','can','lantern','compass','hammer','bottle','mug','bolts','jug','pewter'],
  floor:['barrel','crate','keg','sack','pick','bucket','coil','chest'],
  hang:['lantern','bucket','coil','pan','ham','garlic'],
  tools:['pick','hammer','spade','axe','lantern','coil']
 },
 fishing:{
  shelf:['jar','jug','bottle','can','lantern','compass','bolts','bowl','mug','pewter'],
  floor:['barrel','fishbasket','netheap','coil','keg','crate','bucket','sack'],
  hang:['coil','lantern','bucket','herbs','ham','pan'],
  tools:['coil','lantern','hatchet','bucket','hat_straw','hat_felt']
 },
 timber:{
  shelf:['can','bolts','jar','jug','bottle','lantern','mug','plates','plane','hat_tuque'],
  floor:['barrel','sack','grain','crate','keg','bucket','chest','coil'],
  hang:['ham','pan','bucket','lantern','coil','onions'],
  tools:['axe','saw','hatchet','plane','coil','lantern']
 },
 farm:{
  shelf:['jar','cheese','loaf','pitcher','bowl','plates','bottle','bolts','can','mug'],
  floor:['barrel','apples','potato','sack','grain','pumpkin','cabbage','crate'],
  hang:['garlic','onions','herbs','ham','handbasket','bucket'],
  tools:['spade','trowel','hat_straw','hat_bonnet','axe','bucket']
 },
 rail:{
  shelf:['lantern','clock','can','bottle','jar','bolts','case','pewter','hat_felt','mug'],
  floor:['crate','chest','barrel','sack','case','keg','coil','bucket'],
  hang:['lantern','coil','bucket','ham','pan','herbs'],
  tools:['lantern','hammer','pick','coil','hat_felt','case']
 },
 general:{
  shelf:['jar','bottle','bolts','can','cheese','plates','bowl','pitcher','jug','hat_felt'],
  floor:['barrel','sack','crate','apples','keg','grain','basket','chest'],
  hang:['ham','garlic','onions','herbs','bucket','pan','lantern'],
  tools:['axe','saw','spade','lantern','coil','hat_straw']
 }
}

function furnishStore(kit,m,b,sp,ctx,il){
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.14
 const {seed,ridge,frontGable,gambrel,holes,hearth}=ctx
 const st=TRADE_STOCK[il.trade]||TRADE_STOCK.general
 const cw=min(w*.62,4.4),cz=-Z*.28,cy=fy+1.03

 // 1. Panelled oak shop counter with brass scale, cash till, flat ledger, showcase & parcels
 contactShadow(m,0,cz,cw,.74,fy,.08)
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
 // Countertop fittings: till, flat open ledger, brass balance scale, glazed display case, parcels & lamp
 const flip=seed%2?1:-1
 shopTill(m,-flip*cw*.34,cy,cz-.05)
 m.put('ledger',-flip*cw*.1,cy+.01,cz+.02,.08,.82,null,0,-PI/2)
 m.round('plain',0x22201f,-flip*cw*.1+.26,cy,cz-.08,.028,.055,.024,8)
 m.put('scale',flip*cw*.13,cy,cz+.02,-.18,1.02)
 // Glazed countertop display case on the far end with rolled fabric & tins inside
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

 // 2. Floor-to-ceiling back-wall shop dresser packed with tins, cloth bolts, jars, boxes & crockery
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
    // Eye-level shelf: colourful tins, tea caddies, bottles & jars
    if(slot===1||slot===4)tinRow(backW,bx,sy,.2,inner,seed+i*5+r)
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
    else if(slot===4)tinRow(backW,bx,sy,.2,inner,seed+i*7+9)
    else{
     for(let k of [-1,1]){
      const p=st.shelf[(i*4+k+7+seed)%st.shelf.length]
      if(has(p))backW.put(p,bx+k*inner*.26,sy,.2,k*.4,.86)
     }
    }
   }else{
    // Top shelf: baskets, hats, jugs, parcels & big boxes
    if((i+seed)%2===0){
     parcel(backW,bx-.16,sy,.18,.26,.14,.22,.06)
     const p=st.shelf[(i*2+seed)%st.shelf.length]
     if(has(p))backW.put(p,bx+.18,sy,.19,-.2,.88)
    }else{
     const hats=['hat_felt','hat_straw','hat_tuque','hat_bonnet','pitcher','basket']
     for(let k of [-1,1]){
      const p=hats[(i*2+(k>0?1:0)+seed)%hats.length]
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
    if(r===0)tinRow(leftW,sx,sy+.04,.16,sw-.12,seed+si*9)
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
 putFloor(st.floor,X-.36,Z-.34,-.4,.94,2)
 if(has('grain'))m.put('grain',X-.86,fy,Z-.32,.25,.88)

 // 6. Woven runner rug in front of the counter, framed print/chart, coat rack by door
 wovenRug(m,['rug','kilim','faded'][seed%3],0,fy,cz+.95,min(2.6,cw*.68),1.15,0)
 const frontW=m.at(0,0,d/2-wallIn,PI)
 if(w>=6.2){
  coatRack(frontW,-w/2+1.25,fy,.01,seed,3)
  framedPrint(frontW,['chart','pilot','hanging'][seed%3],w/2-1.25,fy+1.62,.01,.88,.66,il.trimCol)
 }

 // 7. Aligned cast-iron stove + warm overhead hanging shop lamps
 const sx=hearth?hearth.x:X-.6,sz=hearth?hearth.z:Z*.4
 const ry=roofHeightAt(sx,sz,w,d,h,ridge,frontGable,gambrel)
 castStove(m,sx,sz,fy,ry,seed,{woodSide:.42,kettle:true})

 for(const lz of [cz+.08,Z*.46]){
  const topY=roofHeightAt(0,lz,w,d,h,ridge,frontGable,gambrel),dropY=h-.3
  m.tube('brass',iron,[[0,topY-.06,lz],[0,dropY,lz]],.011,6)
  m.lamp(0,dropY,lz,.86,{glow:3.5})
 }
 const lp=m.point(0,h-.6,cz+.45)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb86b,power:7.5,on:g=>.55+.85*(1-(g.day??1))})
}


// --- Inn / Tavern Builder ---

const BOTTLE_COLS=[0x2a5c36,0x7d4c1e,0x6e2426,0x274566,0x9e6a26,0x334f2c]

// Row of gleaming turned glass bottles along a tavern back-bar shelf.
function bottleRow(m,x,y,z,w,seed){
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
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.14
 const {seed,ridge,frontGable,gambrel,hearth}=ctx
 const bx=-X*.35,barW=w*.44,barZ=-Z+.9,by=fy+1.09

 // 1. Panelled tavern bar with brass footrail, keg, tankards, bottles & flat guest register
 contactShadow(m,bx,barZ,barW,.76,fy,.08)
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
 // Bar counter items: oak keg on cradle, bottles, tankards, mugs, cheese, ledger & candles
 m.put('keg',bx-barW*.34,by,barZ-.02,.25,.95)
 m.box('brass',gilt,bx-barW*.34,by+.14,barZ+.24,.03,.03,.1,.95)
 m.put('bottle',bx-barW*.14,by,barZ-.12,.2,1);m.put('bottle',bx-barW*.08,by,barZ-.18,-.3,.92)
 m.put('tankard',bx+.02,by,barZ+.08,.5,1);m.put('mug',bx+.14,by,barZ+.14,-.4,.95)
 m.put('cheese',bx+barW*.22,by,barZ-.06,.1,.9);m.put('bowl',bx+barW*.12,by,barZ-.12,0,.85)
 m.put('ledger',bx+barW*.35,by+.01,barZ+.06,-.12,.8,null,0,-PI/2)
 taper(m,bx-barW*.22,by,barZ-.16,.9,1.1);taper(m,bx+barW*.28,by,barZ-.18,.88,2.2)

 // 2. Back-bar bottle dresser with framed mirror & glowing bottle rows (leaves aisle for keeper at z=-Z+.14)
 const backZ=-d/2+wallIn,backW=m.at(bx,0,backZ,0),dw=min(barW+.2,4.4),dd=.32
 contactShadow(m,bx,backZ+dd/2,dw,dd,fy,.05)
 backW.box('oak',walnut,0,fy,dd/2,dw,.82,dd,.82)
 backW.box('oak',honey,0,fy+.82,dd/2+.02,dw+.08,.045,dd+.05,.92)
 backW.panel('oak',0x4f3622,0,fy+.86,.02,dw-.06,1.62,.76)
 for(const fx of [-.5,-.22,.22,.5])backW.box('oak',walnut,fx*dw,fy,dd/2,.055,2.52,dd,.84)
 backW.box('oak',walnut,0,fy+2.48,dd/2+.03,dw+.14,.1,dd+.09,.88)
 backW.box('oak',honey,0,fy+2.56,dd/2+.05,dw+.2,.05,dd+.12,.92)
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
 m.lamp(bx-barW*.24,brY-.16,barZ+.08,.78,{glow:3.0})
 m.lamp(bx+barW*.24,brY-.16,barZ+.08,.78,{glow:3.0})
 if(has('herbs'))m.put('herbs',bx,brY-.48,barZ+.08,.2,.85)

 // 3. Grand stone/brick hearth fireplace with roaring fire, mantel clock, fender & hearth rug
 const hx=hearth?hearth.x:X*.5,hz=hearth?hearth.z:-Z+.32
 const ry=roofHeightAt(hx,hz,w,d,h,ridge,frontGable,gambrel)
 const hMat=(il.lower==='brick'||seed%2===0)?'brick':'rock'
 const hCol=hMat==='brick'?0x764336:0x867e72,hCol2=hMat==='brick'?0x693b30:0x7a7368
 // Stone hearth slab + wrought-iron fender rail
 contactShadow(m,hx,hz+.24,2.35,1.2,fy,.06)
 m.box('rock',0x6e675e,hx,fy,hz+.28,2.32,.06,1.16,.84)
 m.box('rock',0x857e72,hx,fy+.045,hz+.28,2.18,.025,1.06,.92)
 m.tube('plain',0x22201e,[[hx-1.0,fy+.15,hz+.44],[hx-1.0,fy+.15,hz+.78],[hx+1.0,fy+.15,hz+.78],[hx+1.0,fy+.15,hz+.44]],.016,6)
 for(const fx of [-1,0,1])m.round('brass',brass,hx+fx*1.0,fy+.15,hz+.78,.024,.04,.024,6)
 // Fireplace jambs, dark soot firebox, lintel, and full-height tapered chimney breast into roof
 for(const f of sides)m.box(hMat,f<0?hCol:hCol2,hx+f*.72,fy+.06,hz,.48,1.28,.82,.84)
 m.box('plain',0x1d1a17,hx,fy+.06,hz-.22,.98,1.08,.28,.7)
 m.box(hMat,hCol,hx,fy+1.34,hz,1.92,.66,.82,.86)
 m.box(hMat,hCol2,hx,fy+2.0,hz-.04,1.28,max(.7,ry-(fy+2.0)+.16),.72,.82)
 // Heavy carved oak mantelpiece beam projecting cleanly PROUD of the chimney face (hz+.45)
 m.box('oak',walnut,hx,fy+1.3,hz+.44,2.16,.14,.28,.86)
 m.box('oak',honey,hx,fy+1.43,hz+.46,2.24,.055,.32,.94)
 for(const f of sides)m.box('oak',walnut,hx+f*.86,fy+1.16,hz+.46,.12,.16,.22,.82)
 // Victorian mahogany mantel clock (30cm tall, clear of the framed print above!)
 m.box('oak',walnut,hx,fy+1.49,hz+.48,.34,.05,.18,.86)
 m.box('oak',0x4a2f1c,hx,fy+1.54,hz+.48,.26,.22,.15,.88)
 m.round('oak',0x4a2f1c,hx,fy+1.74,hz+.48,.13,.04,.14,10)
 m.panel('brass',gilt,hx,fy+1.58,hz+.56,.16,.16,.96)
 m.panel('lime',paper,hx,fy+1.595,hz+.565,.13,.13,.98)
 m.box('plain',0x1d1b19,hx,fy+1.655,hz+.572,.012,.048,.006,.8)
 m.box('plain',0x1d1b19,hx+.02,fy+1.655,hz+.572,.04,.01,.006,.8)
 for(const f of sides){
  lathe(m,'brass',brass,hx+f*.82,fy+1.49,hz+.5,[[.06,0],[.025,.05],[.02,.16],[.045,.2],[.001,.21]],8)
  taper(m,hx+f*.82,fy+1.7,hz+.5,.78,f*1.4)
 }
 if(has('plates'))m.put('plates',hx-.44,fy+1.49,hz+.48,.1,.82)
 if(has('jug'))m.put('jug',hx+.44,fy+1.49,hz+.48,-.3,.82)
 framedPrint(m.at(hx,0,hz+.34,0),['hanging','chart','kilim'][(seed+1)%3],0,fy+2.42,.01,.94,.68,walnut)
 // Iron andirons, horizontal split firewood logs, roaring animated fire & glowing embers
 for(const f of sides){
  m.box('plain',0x22201e,hx+f*.28,fy+.08,hz+.16,.05,.24,.38,.75)
  m.round('brass',brass,hx+f*.28,fy+.31,hz+.33,.032,.04,.032,6)
 }
 m.round('fire',0xff6e1a,hx,fy+.09,hz+.22,.3,.07,.2,10)
 m.beam('oak',0x332114,[hx-.34,fy+.17,hz+.18],[hx+.34,fy+.17,hz+.24],.085,.085)
 m.beam('oak',0x2b1b10,[hx-.3,fy+.24,hz+.26],[hx+.3,fy+.2,hz+.14],.08,.08)
 m.fire(hx,fy+.24,hz+.24,1.2)
 m.effect('ember',hx,fy+.16,hz+.26,.64,.28)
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
  m.box('oak',0x6e4c30,tx,fy+.72,tz,tw,.065,tl,.9)
  m.box('oak',walnut,tx,fy+.22,tz,.09,.09,tl-.48,.8)
  for(const g of sides){
   m.box('oak',walnut,tx,fy,tz+g*(tl/2-.24),tw-.12,.1,.14,.8)
   m.box('oak',0x5e4028,tx,fy+.1,tz+g*(tl/2-.24),.14,.62,.14,.82)
  }
  // High-backed panelled oak wall settle on outer side (exact placesIn own:true seat!)
  const sx=f*(X-.35)
  contactShadow(m,sx,tz,.44,tl-.12,fy,.05)
  m.box('oak',0x765234,sx,fy+.42,tz,.42,.055,tl-.14,.88)
  m.box('oak',walnut,sx+f*.18,fy,tz,.06,1.06,tl-.12,.82)
  m.box('oak',honey,sx+f*.18,fy+1.06,tz,.08,.05,tl-.08,.92)
  for(const g of sides)m.box('oak',walnut,sx,fy,tz+g*(tl/2-.12),.46,.76,.07,.82)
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
 if(w>=8.2&&d>=6.4){
  const stX0=max(sp.door/2+.75,1.65),stX1=min(w/2-wallIn-.65,4.35),stZ=d/2-wallIn-.95
  if(stX1-stX0>=1.8)innStair(m,stX0,stX1,stZ,fy,min(2.45,h-.7),il)
 }

 // 6. Coat-peg rack with wool cloaks & hats by front door + framed prints on clear walls
 const frontW=m.at(0,0,d/2-wallIn,PI)
 coatRack(frontW,w/2-1.85,fy,.01,seed,4)
 framedPrint(m.at(-w/2+wallIn,0,0,PI/2),['chart','pilot','hanging'][seed%3],0,fy+1.72,.01,.98,.7,il.trimCol)

 // 7. Overhead wrought-iron & oak wheel chandelier + warm tavern evening light
 const chZ=Z*.12,chY=h-.24,topY=roofHeightAt(0,chZ,w,d,h,ridge,frontGable,gambrel)
 m.tube('plain',0x242220,[[0,topY-.06,chZ],[0,chY+.42,chZ]],.016,6)
 const rCh=.58
 for(let i=0;i<6;i++){
  const a0=i*PI/3,a1=(i+1)*PI/3
  m.beam('oak',walnut,[cos(a0)*rCh,chY,chZ+sin(a0)*rCh],[cos(a1)*rCh,chY,chZ+sin(a1)*rCh],.06,.05)
  if(i%2===0)m.tube('plain',0x242220,[[0,chY+.42,chZ],[cos(a0)*rCh,chY+.02,chZ+sin(a0)*rCh]],.01,5)
  taper(m,cos(a0)*rCh,chY+.03,chZ+sin(a0)*rCh,.74,i*.9)
 }
 m.lamp(0,chY-.1,chZ,.9,{glow:3.8})
 const lp=m.point(0,h-.55,-Z*.05)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffaf58,power:8.5,on:g=>.58+.92*(1-(g.day??1))})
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
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.14
 const {seed,ridge,frontGable,gambrel,hearth}=ctx
 const roomy=X>2,small=w<5.2

 // 1. Quilt bed in back-left corner (clear of stand(-X+1.7, -Z+1.1) and washstand)
 const bw=small?1.08:1.28,bl=small?1.72:1.96
 const bedX=-w/2+wallIn+bw/2+.14,bedZ=-d/2+wallIn+bl/2+.14
 quiltBed(m,bedX,bedZ,fy,bw,bl,seed)
 // Small bedside table with candlestick beside the bed
 if(!small){
  const ntx=bedX+bw/2+.3,ntz=bedZ-bl/2+.28
  m.box('oak',0x6e4d30,ntx,fy,ntz,.42,.56,.4,.84)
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
 }

 // 3. Aligned cast-iron cookstove in back-right corner + kitchen crockery shelf
 const sx=hearth?hearth.x:X-.65,sz=hearth?hearth.z:-Z+.65
 const ry=roofHeightAt(sx,sz,w,d,h,ridge,frontGable,gambrel)
 castStove(m,sx,sz,fy,ry,seed,{woodSide:.42,kettle:true})
 // Wall crockery/spice shelf on back wall near stove
 if(w>=5.5){
  const shx=sx-.42
  backW.box('oak',honey,shx,fy+1.45,.12,.96,.04,.22,.88)
  backW.box('oak',honey,shx,fy+1.86,.12,.96,.04,.22,.88)
  for(const f of sides)backW.box('oak',walnut,shx+f*.42,fy+1.38,.1,.04,.55,.2,.82)
  if(has('plates'))backW.put('plates',shx-.25,fy+1.49,.12,.1,.8)
  if(has('jar'))backW.put('jar',shx+.08,fy+1.49,.12,0,.8)
  if(has('mug'))backW.put('mug',shx+.3,fy+1.49,.12,.3,.8)
  if(has('herbs'))backW.put('herbs',shx-.22,fy+1.9,.12,0,.78)
  if(has('bowl'))backW.put('bowl',shx+.2,fy+1.9,.12,0,.8)
 }

 // 4. Cozy dog bed warmed by the stove (snug against back wall, clear of stove stool!)
 dogBed(m,sx-1.15,-d/2+wallIn+.4,fy,seed)

 // 5. Laid kitchen table on the right side (exact placesIn coords: X-.88, Z*.2)
 const tx=X-.88,tz=Z*.2,tw=roomy?.82:.72,tl=small?1.1:1.38,ty=fy+.76
 contactShadow(m,tx,tz,tw,tl,fy,.06)
 m.box('oak',0x735032,tx,fy+.7,tz,tw,.06,tl,.9)
 for(const fx of sides)for(const fz of sides)m.box('oak',walnut,tx+fx*(tw/2-.08),fy,tz+fz*(tl/2-.1),.075,.7,.075,.82)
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
 m.box('oak',0x67472c,cx,fy,cz,.48,.44,.94,.84)
 m.box('oak',honey,cx,fy+.44,cz,.52,.045,.98,.92)
 for(const g of sides)m.box('plain',0x272523,cx+.245,fy+.06,cz+g*.36,.016,.38,.05,.72)
 m.box('canvas',il.curtainCol,cx,fy+.485,cz-.24,.44,.045,.36,.92)
 m.seat(cx,fy+.46,cz,PI/2,.85,'bench')

 // 7. Wooden children's toys near front-left corner + central woven rug
 homeToys(m,-X+.68,Z-.48,fy,seed)
 wovenRug(m,['rug','kilim','faded'][seed%3],-.12,fy,.2,min(2.1,w*.32),min(1.65,d*.3),0)

 // 8. Coat pegs with hanging clothes & hats + framed wall print + warm hanging lamp
 const frontW=m.at(0,0,d/2-wallIn,PI)
 if(w>=5.8)coatRack(frontW,w/2-1.25,fy,.01,seed,3)
 else coatRack(m.at(-w/2+wallIn,0,0,PI/2),Z*.25,fy,.01,seed,3)
 framedPrint(m.at(w/2-wallIn,0,0,-PI/2),['hanging','chart','kilim'][(seed+2)%3],0,fy+1.58,.01,.78,.58,il.trimCol)

 const topY=roofHeightAt(0,0,w,d,h,ridge,frontGable,gambrel),dropY=h-.26
 m.tube('brass',iron,[[0,topY-.06,0],[0,dropY,0]],.011,6)
 m.lamp(0,dropY,0,.82,{glow:3.4})
 const lp=m.point(0,h-.55,0)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb86b,power:6.8,on:g=>.55+.9*(1-(g.day??1))})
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
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08,wallIn=.14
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
  const seatZ=-Z+2.96+r*1.2,deskZ=seatZ-.36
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
   m.box('oak',0x6b4b2e,px,fy+.46,seatZ+.14,dw,.34,.04,.82)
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
 const frontW=m.at(0,0,d/2-wallIn,PI)
 coatRack(frontW,-w/2+1.25,fy,.01,seed,4)
 coatRack(frontW,w/2-1.25,fy,.01,seed+5,4)
 if(hearth){
  const ry=roofHeightAt(hearth.x,hearth.z,w,d,h,ridge,frontGable,gambrel)
  castStove(m,hearth.x,hearth.z,fy,ry,seed,{woodSide:hearth.x>0?-.72:.72,kettle:false})
 }
 for(const lz of [-Z*.35,Z*.28]){
  const topY=roofHeightAt(0,lz,w,d,h,ridge,frontGable,gambrel),dropY=h-.28
  m.tube('brass',iron,[[0,topY-.06,lz],[0,dropY,lz]],.011,6)
  m.lamp(0,dropY,lz,.86,{glow:3.5})
 }
 const lp=m.point(0,h-.6,-Z*.1)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb86b,power:7.5,on:g=>.55+.85*(1-(g.day??1))})
}

// --- Temporary legacy fallback for other building types (upgraded in Milestones 2..5) ---

function furnishLegacy(kit,m,b,sp,ctx){
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08
 const {seed,ridge,frontGable,gambrel,hearth}=ctx
 // Warm overhead interior lantern + registered light
 m.lamp(0,h-.22,-Z*.1,.78,{glow:3.5})
 const lp=m.point(0,h-.6,-Z*.1)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb86b,power:6.5,on:g=>.6+.8*(1-(g.day??1))})

 const stove=(sx,sz)=>{
  const ry=roofHeightAt(sx,sz,w,d,h,ridge,frontGable,gambrel)
  castStove(m,sx,sz,fy,ry,seed)
 }

 switch(b.type){
  case 'store':{
   m.box('oak',0x6c4c31,0,fy,-Z*.28,min(w*.62,4.4),.96,.68,.84)
   m.box('oak',0x8a6542,0,fy+.96,-Z*.28,min(w*.64,4.5),.07,.78,.92)
   m.put('ledger',-.7,fy+1.04,-Z*.28,.1,.8,null,0,-PI/2)
   m.put('scale',.55,fy+1.03,-Z*.28,-.2,1)
   taper(m,1.25,fy+1.03,-Z*.28,1,1.2)
   for(const sy of [.65,1.35,1.95])m.box('oak',0x7a5738,0,fy+sy,-Z+.18,w*.78,.06,.34,.82)
   for(let i=-2;i<=2;i++){
    const sx=i*min(1.0,w*.15)
    m.put(['jar','bottle','bolts','can','cheese'][abs(i+seed)%5],sx,fy+.71,-Z+.18,i*.4,1)
    m.put(['bottle','jar','bowl','plates','jug'][abs(i+2)%5],sx,fy+1.41,-Z+.18,-i*.3,1)
   }
   m.put('barrel',-X+.5,fy,Z*.15,.4,1);m.put('sack',-X+.55,fy,-Z*.2,.8,1);m.put('crate',-X+.5,fy,Z*.52,PI/2+.2,1)
   stove(hearth?hearth.x:X-.6,hearth?hearth.z:Z*.4)
   break
  }
  case 'inn':{
   m.box('oak',0x64432a,-X*.35,fy,-Z+.9,w*.44,1.02,.68,.84)
   m.box('oak',0x825a3a,-X*.35,fy+1.02,-Z+.9,w*.46,.07,.78,.92)
   m.put('keg',-X*.6,fy+1.09,-Z+.9,.2,1);m.put('bottle',-X*.2,fy+1.09,-Z+.9,0,1);m.put('tankard',-X*.05,fy+1.09,-Z+.9,.5,1)
   const hx=hearth?hearth.x:X*.5,hz=hearth?hearth.z:-Z+.32
   const ry=roofHeightAt(hx,hz,w,d,h,ridge,frontGable,gambrel)
   for(const f of sides)m.box('rock',f<0?0x8d8578:0x857d70,hx+f*.7,fy,hz,.42,1.02,.8,.8)
   m.box('rock',0x8d8578,hx,fy+1.02,hz,1.82,.98,.8,.8)
   // Tapered stone chimney breast rising cleanly to the roof deck (no floating chimney stump!)
   m.box('rock',0x857d70,hx,fy+2.0,hz-.04,1.1,max(.6,ry-(fy+2.0)+.15),.72,.78)
   m.box('plain',0x1d1612,hx,fy,hz-.3,1.0,1.02,.12,.5);m.box('rock',0x6f685d,hx,fy,hz+.23,1.9,.05,1.25,.85)
   m.box('oak',0x5a3c26,hx,fy+1.42,hz+.48,2.05,.09,.26,.92)
   m.put('candlestick',hx-.7,fy+1.51,hz+.48,0,1);m.put('clock',hx+.1,fy+1.51,hz+.4,0,.34);m.put('jug',hx+.7,fy+1.51,hz+.48,.5,1)
   m.put('woodpile',hx,fy+.05,hz+.02,.08,.2)
   m.fire(hx,fy+.16,hz+.04,.5,.55,{smoke:.1,halo:3.4})
   {const f=m.point(hx,fy+.7,hz+.63);kit.lights.push({x:f[0],y:f[1],z:f[2],colour:0xff9c4a,power:7,on:()=>true})}
   for(const f of sides){
    m.put('trestle',f*(X-.95),fy,Z*.15,PI/2,1)
    m.put('bench',f*(X-.35),fy,Z*.15,f*-PI/2,1)
    m.put('plates',f*(X-.93),fy+.8,Z*.15-.12,.3,1)
    m.put('tankard',f*(X-1.08),fy+.8,Z*.15+.3,.1,1);taper(m,f*(X-.95),fy+.8,Z*.15+.12,1,0)
   }
   break
  }
  case 'school':{
   m.box('plain',0x242826,0,fy+.95,-Z+.08,min(3.4,w*.55),1.2,.05,.8)
   m.box('oak',0x6b4b30,0,fy+.9,-Z+.1,min(3.5,w*.57),.07,.09,.88)
   m.put('desk',0,fy,-Z+1.2,0,1);m.put('bell',.3,fy+.78,-Z+1.2,0,.8);m.put('ledger',-.2,fy+.78,-Z+1.2,.1,.8,null,0,-PI/2)
   const rows=max(2,floor((d-3.4)/1.25))
   for(let r=0;r<rows;r++){
    const pz=-Z+2.6+r*1.2
    for(const f of sides){
     m.box('oak',0x7a5738,f*(X*.52),fy+.66,pz,max(1.1,X-.75),.05,.42,.86)
     m.box('oak',0x6b4b30,f*(X*.52),fy+.38,pz+.36,max(1.1,X-.75),.05,.28,.82)
     for(const g of sides)m.box('oak',0x5a3e26,f*(X*.52)+g*.45,fy,pz,.06,.66,.38,.78)
    }
   }
   stove(hearth?hearth.x:X-.6,hearth?hearth.z:Z*.5)
   break
  }
  case 'smithy':{
   const hx=hearth?hearth.x:-X+.9,hz=hearth?hearth.z:-Z+.55
   const ry=roofHeightAt(hx,hz,w,d,h,ridge,frontGable,gambrel)
   m.box('rock',0x7f7970,hx,fy,hz+.35,1.7,.92,1.3,.78)
   m.box('rock',0x6e6961,hx,fy+.92,hz,1.2,max(1.2,ry-(fy+.92)+.15),.75,.74)
   m.fire(hx,fy+.94,hz+.4,.55,.5,{smoke:.15,halo:3.6})
   m.put('anvil',.3,fy,-Z+1.3,.4,1.1)
   m.put('tub',-X+.8,fy,Z*.2,0,1.0)
   m.put('hammer',.3,fy+.78,-Z+1.3,.2,1);m.put('axe',X-.4,fy,-Z+.4,.3,1);m.put('grindstone',X-.7,fy,Z*.1,-1.1,1)
   m.put('barrel',X-.55,fy,-Z+.9,0,1)
   break
  }
  case 'barn':case 'stable':{
   for(const f of sides){
    m.box('oak',0x7b5c3e,f*(X-.9),fy,-Z+1.4,1.8,1.35,.08,.82)
    m.box('oak',0x6e5135,f*(X-.9),fy,.2,1.8,1.35,.08,.82)
    m.put('hay',f*(X-.8),fy,-Z+.6,f*.4,1.25)
    m.put('trough',f*(X-.9),fy,-Z+.85,0,.9)
   }
   m.put('wheelbarrow',-X+.7,fy,Z*.55,1.2,1)
   m.put('barrel',X-.55,fy,Z*.5,.3,1);m.put('sack',X-.55,fy,Z*.1,.9,1)
   break
  }
  case 'boathouse':case 'netshed':{
   m.box('oak',0x73563a,-X+.45,fy,0,.75,.82,d*.55,.82)
   m.put('coil',-X+.45,fy+.84,-.4,.3,1);m.put('fishbasket',X-.5,fy,-.6,.2,1)
   m.put('netheap',X-.55,fy,.5,.8,1);m.put('barrel',-X+.5,fy,Z*.5,0,1)
   m.put('crate',X-.55,fy,-Z+.6,.4,1)
   break
  }
  case 'mill':{
   m.round('stone',0x9a9387,0,fy,-Z+1.4,.95,.85,.95,14)
   m.box('oak',0x6e4f33,0,fy+.85,-Z+1.4,1.1,.55,1.1,.85)
   m.put('sack',-X+.6,fy,-Z+.8,.2,1.1);m.put('sack',-X+.65,fy,0,.9,1)
   m.put('barrel',X-.6,fy,-Z+.8,.4,1);m.put('barrel',X-.6,fy,.2,.1,1)
   break
  }
  case 'bunkhouse':{
   const nb=max(2,floor((d-1.6)/2.05))
   for(const f of sides)for(let i=0;i<nb;i++){
    const bz=-Z+1.1+i*2.0
    m.box('oak',0x6f5135,f*(X-.55),fy+.42,bz,.95,.07,1.88,.82)
    m.box('oak',0x6f5135,f*(X-.55),fy+1.38,bz,.95,.07,1.88,.82)
    for(const g of sides)m.box('oak',0x5c422a,f*(X-.95),fy,bz+g*.88,.09,1.95,.09,.78)
    m.put('bedroll',f*(X-.55),fy+.49,bz,f*PI/2,.9)
    m.put('bedroll',f*(X-.55),fy+1.45,bz,-f*PI/2,.9)
   }
   stove(0,-Z+1.0)
   break
  }
  case 'cookhouse':{
   m.box('plain',0x262422,0,fy,-Z+.7,2.2,.85,.85,.78)
   const ry=roofHeightAt(.6,-Z+.5,w,d,h,ridge,frontGable,gambrel)
   m.round('plain',0x1d1b1a,.6,fy+.85,-Z+.5,.11,max(1.2,ry-(fy+.85)+.14),.11,8)
   m.put('stockpot',-.4,fy+.86,-Z+.7,0,1);m.put('pan',.4,fy+.86,-Z+.7,.4,1)
   m.put('trestle',0,fy,.3,PI/2,1);m.put('bench',-.8,fy,.3,PI/2,1);m.put('bench',.8,fy,.3,-PI/2,1)
   m.put('loaf',0,fy+.8,.2,.2,1);m.put('bowl',.12,fy+.8,.52,0,1);m.put('jug',-.14,fy+.8,-.04,.6,1);m.put('barrel',-X+.5,fy,-Z+.8,0,1)
   break
  }
  case 'sugarshack':{
   m.box('brick',0x8d4233,0,fy,-Z+1.5,1.25,.82,2.4,.85)
   m.box('plain',0x9aa0a3,0,fy+.82,-Z+1.5,1.15,.16,2.1,.92)
   m.effect('ember',0,fy+.35,-Z+2.65,.28,.16)
   m.put('barrel',-X+.55,fy,-.2,0,1);m.put('woodpile',X-.65,fy,.2,PI/2,1)
   break
  }
  case 'depot':case 'station':{
   m.box('oak',0x6c4c31,0,fy,-Z+.85,min(w*.5,3.4),.96,.68,.84)
   m.put('ledger',-.3,fy+1.0,-Z+.85,.1,.8,null,0,-PI/2);m.put('lantern',.5,fy+1.0,-Z+.85,0,1)
   m.put('bench',-X+.55,fy,Z*.2,PI/2,1);m.put('bench',X-.55,fy,Z*.2,-PI/2,1)
   m.put('crate',-X+.6,fy,-Z+.7,.3,1);m.put('chest',X-.6,fy,-Z+.7,-.2,1);m.put('sack',X-.65,fy,-.3,.5,1)
   stove(hearth?hearth.x:-X+.7,hearth?hearth.z:Z*.55)
   break
  }
  case 'tent':case 'bigtent':case 'leanto':{
   m.box('canvas',0x9d8f74,0,fy-.02,0,w-.6,.03,d-.7,.8)
   m.put('bedroll',-X+.55,fy,-.2,.1,1)
   if(w>4)m.put('bedroll',X-.55,fy,-.2,-.15,1)
   m.put('backpack',-X+.5,fy,-Z+.5,.6,1)
   m.put('crate',X-.5,fy,-Z+.5,-.3,.9)
   m.put('lantern',X-.5,fy+.65,-Z+.5,0,.85)
   break
  }
  case 'bandstand':{
   m.put('lute',0,fy+.38,-.8,.3,1)
   break
  }
  default:{
   stove(hearth?hearth.x:X-.65,hearth?hearth.z:-Z+.65)
   m.put('bed',-X+.75,fy,-Z+.95,PI/2,.92)
   m.put('trestle',X-.86,fy,Z*.2,PI/2,1)
   m.put('bowl',X-.8,fy+.8,Z*.2,0,1);taper(m,X-.95,fy+.8,Z*.2+.24,1,0)
   m.put('chest',-X+.6,fy,Z*.35,PI/2,.8)
  }
 }
}

// Main entry called by src/settle/buildings.js for every open:true building.
export function furnishRoom(kit,m,b,sp,ctx){
 const fy=.08
 // Mix village id into interior seed so two buildings of a type in different villages never match.
 const rseed=Array.from(String((ctx.place?.id||ctx.place?.name||'')+':'+(b.id||b.type))).reduce((n,c)=>(n*33+c.charCodeAt(0))%65521,(ctx.seed||7)^137)
 const rc={...ctx,seed:rseed}
 const enclosed=!sp.canvas&&!sp.openFront&&!sp.pavilion&&b.type!=='cellar'
 const il=enclosed?roomShell(kit,m,b,sp,rc):null
 if(sp.h>2.65&&enclosed)m.panel('lit',0xf2c982,0,min(2.38,sp.h-.28),sp.d/2+.05,sp.door*.84,.24)

 if(b.type==='chapel')furnishChapel(kit,m,b,sp,rc,il)
 else if(b.type==='store')furnishStore(kit,m,b,sp,rc,il)
 else if(b.type==='inn')furnishInn(kit,m,b,sp,rc,il)
 else if(b.type==='house'||b.type==='cabin'||b.type==='hut')furnishHome(kit,m,b,sp,rc,il)
 else if(b.type==='school')furnishSchool(kit,m,b,sp,rc,il)
 else furnishLegacy(kit,m,b,sp,rc)

 // Everybody the lake sits down in here has something to sit on.
 for(const q of placesIn(b,sp).seats)if(!q.own)m.put('stool',q.x,b.type==='bandstand'?fy+.37:fy,q.z,q.a,1.1)
}
