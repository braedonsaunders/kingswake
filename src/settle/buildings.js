// Architectural builders for all 28 settlement building types.
// Every type has 3+ distinct designs (log, squared log, board-and-batten,
// clapboard, stone footing; shingle/bark/tin/sod roofs; porches, lean-tos,
// stove pipes with occupancy smoke, roof ladders, lit night windows,
// swinging doors, and trade-fitting interiors behind open:true).
import {buildingSpec} from '../../shared/settle/kit.js'
import {sides,iron,brass,tau} from '../portsMason.js'
import {hash,mix,add} from '../timbers.js'
import {log,boulder,sign,tent as barkTent} from '../backwoods.js'
import {wheel} from '../farmYard.js'

const {sin,cos,PI,min,max,abs,floor,ceil,round,hypot}=Math

// Palettes matching 1880-1910 northern Ontario settlements.
const LOG_TINTS=[
 [0xb28a5c,0xa47c50,0xbc9668,0x96724a],
 [0x94897c,0x867c70,0xa19688,0x7a7166],
 [0x8d6e52,0x7f6248,0x997a5d,0x745941]
]
const BATTEN_TINTS=[
 [0x8f4334,0x823b2d,0x9b4b3b,0x793629],
 [0x9a9082,0x8d8477,0xa79d8e,0x80786c],
 [0x826d57,0x75614d,0x8f7962,0x6b5845],
 [0x586b5c,0x4f6153,0x627666,0x48584c]
]

// Lift overly dark or tarred wall colours so buildings never read as black holes from afar.
function liftWall(col){
 let r=(col>>16)&255,g=(col>>8)&255,bl=col&255
 const lum=.299*r+.587*g+.114*bl
 if(lum<116){
  const boost=116-lum
  r=min(255,round(r+boost*1.04))
  g=min(255,round(g+boost*.98))
  bl=min(255,round(bl+boost*.90))
 }
 return (r<<16)|(g<<8)|bl
}
function scaleCol(col,f){
 const r=min(255,max(0,round(((col>>16)&255)*f)))
 const g=min(255,max(0,round(((col>>8)&255)*f)))
 const bl=min(255,max(0,round((col&255)*f)))
 return (r<<16)|(g<<8)|bl
}
function varyTints(col){
 const c=liftWall(col)
 return [c,scaleCol(c,.93),scaleCol(c,1.07),scaleCol(c,.88)]
}
// Vary roof pitch naturally by building type and seed (shared by near & distant stand-ins).
function roofPitch(bldg,sp,seed){
 if(bldg.ridge!=null)return sp.ridge
 const t=bldg.type,u=hash(seed,19)
 if(t==='chapel')return sp.ridge*(1.14+.22*u)
 if(t==='house'||t==='cabin'||t==='inn')return sp.ridge*(.82+.44*u)
 if(t==='school'||t==='station')return sp.ridge*(.96+.28*u)
 if(t==='barn'||t==='stable')return sp.ridge*(1.05+.22*u)
 if(t==='store'||t==='cookhouse'||t==='depot')return sp.ridge*(.76+.28*u)
 return sp.ridge*(.86+.3*u)
}
const CLAP_SCHEMES=[
 {wall:0xece1cc,trim:0x365947,door:0x8c3429,roof:0x6f5f50},
 {wall:0xd5b172,trim:0xede3cf,door:0x38543d,roof:0x625a52},
 {wall:0xbfc9c8,trim:0xefe8d8,door:0x2f4960,roof:0x58635a},
 {wall:0xc47a5b,trim:0xebe0c8,door:0x293d35,roof:0x6b5e50}
]
const SHINGLE_TONES=[0x7d6b58,0x6e5e4d,0x8a7763,0x635547,0x756451]
const TIN_TONES=[0x6d7477,0x636b6e,0x777e81,0x586063]
const BARK_TONES=[0x5c4a3c,0x504034,0x685444,0x48392e]
const STONE_TONES=[0xa9a091,0x9a9183,0xb6ad9d,0x8d8578]

const hashSeed=b=>Array.from(String(b.id||b.type)).reduce((n,c)=>(n*31+c.charCodeAt(0))%65521,b.seed||7)

// Cheap 1..3-material stand-in for distant rendering (keeps far draws <= 4).
export function distantBuilding(b,bldg,y=0){
 const sp=buildingSpec(bldg),m=b.at(bldg.x,y,bldg.z,bldg.a||0)
 const {w,d,h}=sp,X=w/2,Z=d/2,seed=hashSeed(bldg),ridge=roofPitch(bldg,sp,seed)
 const wallCol=liftWall(bldg.paint||(bldg.type==='barn'||bldg.type==='school'?0x8c3f30:bldg.type==='chapel'||bldg.type==='house'||bldg.type==='inn'?0xe2d6be:0x8d7254))
 const roofCol=bldg.type==='tent'||bldg.type==='bigtent'?0xcfc2a3:0x62584f
 if(sp.tower){
  for(const fx of sides)for(const fz of sides)m.box('oak',0x7a5c3d,fx*(X-.25),0,fz*(Z-.25),.3,h,.3,.8)
  m.box('oak',wallCol,0,h,0,w,2.2,d,.9)
  m.face('slate',roofCol,[-X-.3,h+2.2,Z+.3],[X+.3,h+2.2,Z+.3],[0,h+2.2+ridge,0])
  m.face('slate',roofCol,[X+.3,h+2.2,-Z-.3],[-X-.3,h+2.2,-Z-.3],[0,h+2.2+ridge,0])
  m.face('slate',roofCol,[X+.3,h+2.2,Z+.3],[X+.3,h+2.2,-Z-.3],[0,h+2.2+ridge,0])
  m.face('slate',roofCol,[-X-.3,h+2.2,-Z-.3],[-X-.3,h+2.2,Z+.3],[0,h+2.2+ridge,0])
  return
 }
 if(!sp.shore)m.box('rock',STONE_TONES[seed%4],0,-.8,0,w+.24,1.22,d+.24,.84)
 m.box('oak',wallCol,0,sp.shore?-.8:.36,0,w,h-(sp.shore?-.8:.36),d,.88)
 m.box('oak',0xebe1cc,0,h-.12,0,w+.16,.14,d+.16,.92)
 // Gable ends + pitched roof (slate material -> snow in winter).
 const fg=d>w||['chapel','school','boathouse','netshed','privy'].includes(bldg.type)
 const rm=fg?m.at(0,0,0,PI/2):m,rX=fg?Z:X,rZ=fg?X:Z
 for(const f of sides){
  const g=rm.at(0,0,0,f*PI/2)
  g.face('oak',wallCol,[-rZ,h,rX],[rZ,h,rX],[0,h+ridge,rX],undefined,.9)
  const z0=f*(rZ+.35),y0=h-.15
  if(f>0)rm.face('slate',roofCol,[-rX-.3,y0,z0],[rX+.3,y0,z0],[rX+.3,h+ridge,0],[-rX-.3,h+ridge,0],.88)
  else rm.face('slate',roofCol,[rX+.3,y0,z0],[-rX-.3,y0,z0],[-rX-.3,h+ridge,0],[rX+.3,h+ridge,0],.88)
 }
 if(!['barn','privy','cellar','henhouse','tent','bigtent','leanto'].includes(bldg.type)){
  m.panel('lit',0xe5c78f,-X*.45,h*.36,Z+.04,.7,.9)
  if(w>5)m.panel('lit',0xe5c78f,X*.45,h*.36,Z+.04,.7,.9)
 }
 if(bldg.type==='chapel'){
  m.box('oak',wallCol,0,h+ridge*.4,Z*.35,1.5,3.2,1.5,.9)
  m.face('slate',roofCol,[-.8,h+ridge*.4+3.2,.8+Z*.35],[.8,h+ridge*.4+3.2,.8+Z*.35],[0,h+ridge*.4+6.0,Z*.35])
  m.face('slate',roofCol,[.8,h+ridge*.4+3.2,-.8+Z*.35],[-.8,h+ridge*.4+3.2,-.8+Z*.35],[0,h+ridge*.4+6.0,Z*.35])
 }
 void seed
}

// --- Architectural primitives ---

// Stone or crib foundation skirting down -1.2m so nothing floats on slopes.
function foundation(m,w,d,mode='stone',seed=1){
 const X=w/2,Z=d/2
 if(mode==='crib'){
  for(const fx of sides)for(const fz of sides){
   const cx=fx*(X-.45),cz=fz*(Z-.45)
   for(let j=0;j<4;j++){
    const y=-1.1+j*.32
    m.box('oak',LOG_TINTS[1][(j+seed)%4],cx,y,cz,.85,.24,.85,.75)
   }
  }
  return
 }
 if(mode==='piers'){
  const nx=max(2,round(w/2.8)),nz=max(2,round(d/2.8))
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
   if(i>0&&i<nx&&j>0&&j<nz)continue
   const px=-X+.25+i*(w-.5)/nx,pz=-Z+.25+j*(d-.5)/nz
   m.box('rock',STONE_TONES[(i+j+seed)%4],px,-1.25,pz,.48,1.35,.48,.8)
  }
  m.box('oak',0x5a4633,0,-.08,0,w+.06,.16,d+.06,.7)
  return
 }
 // Continuous laid fieldstone footing rising visibly to a bevelled water-table sill.
 for(const [x,z,W,D] of [[0,Z,w+.28,.38],[0,-Z,w+.28,.38],[X,0,.38,d+.28],[-X,0,.38,d+.28]]){
  m.box('rock',STONE_TONES[seed%4],x,-1.25,z,W,1.59,D,.84)
 }
 // Projecting corner quoins and stone water-table cap
 for(const fx of sides)for(const fz of sides)m.box('rock',STONE_TONES[(seed+1)%4],fx*(X+.08),-.25,fz*(Z+.08),.34,.62,.34,.9)
 m.box('rock',0x9a9182,0,.31,0,w+.34,.08,d+.34,.92)
}

// Multi-pane framed window with sill, lintel, mullions, optional shutters and night glow.
function windowAt(at,x,y,z,w,h,{trim=0x523b29,shutter=null,lit=true,open=false,lancet=false}={}){
 const pane=open?'clearPane':(lit?'lit':'pane')
 const col=pane==='lit'?0xf0c988:0x6d848d
 // Deep recessed window reveal: projecting sill, drip hood, deep side casings & shadowed jambs.
 at.box('oak',trim,x,y-.09,z+.06,w+.28,.095,.24,.9)
 at.box('oak',trim,x,y+h,z+.06,w+.3,.11,.22,.94)
 at.box('oak',trim,x,y+h+.09,z+.09,w+.34,.055,.12,.78)
 for(const f of sides)at.box('oak',trim,x+f*(w/2+.055),y,z+.02,.105,h,.2,.86)
 if(!open)at.box('oak',0x2a241e,x,y,z-.075,w+.02,h+.02,.05,.4)
 // Recessed glazing (front and back if open so visible from inside)
 at.panel(pane,col,x,y,z-.045,w,h)
 if(open)at.at(0,0,0,PI).panel(pane,col,-x,y,-z+.045,w,h)
 // Crisp mullions sitting in front of the recessed pane
 at.box('oak',trim,x,y,z-.025,.04,h,.045,.86)
 at.box('oak',trim,x,y+h*.5-.02,z-.025,w,.04,.045,.86)
 if(h>1.15)at.box('oak',trim,x,y+h*.75-.02,z-.025,w,.032,.04,.86)
 if(lancet){
  at.face('oak',trim,[x-w/2-.06,y+h,z+.06],[x+w/2+.06,y+h,z+.06],[x,y+h+.42,z+.06],undefined,.9)
  at.face(lit?'lit':pane,lit?0xd99b4e:col,[x-w/2,y+h,z+.03],[x+w/2,y+h,z+.03],[x,y+h+.32,z+.03],undefined,1)
 }
 if(shutter!=null){
  for(const f of sides){
   const sx=x+f*(w/2+.09+w*.23)
   at.box('oak',shutter,sx,y-.01,z+.04,w*.44,h+.02,.04,.88)
   for(let k=0;k<4;k++)at.box('oak',shutter,sx,y+.08+k*h*.22,z+.065,w*.32,h*.11,.02,.65)
  }
 }
}

// Detailed closed door or jamb+swinging door(s) for open:true buildings.
function buildDoor(kit,m,b,sp,{trim=0x4f3826,doorCol=0x6b452c,Z,open}){
 const dw=sp.door,dh=min(2.22,sp.h-.24),y0=open?.08:.04
 // Jambs, lintel, stone threshold
 for(const f of sides)m.box('oak',trim,f*(dw/2+.055),y0,Z,.12,dh,.3,.85)
 m.box('oak',trim,0,y0+dh,Z,dw+.28,.13,.32,.9)
 m.box('rock',0x9c9486,0,0,Z+.08,dw+.36,.09,.38,.85)
 if(!open){
  // Recessed planked or panelled closed door with iron strap hinges and brass latch.
  const n=max(4,round(dw/.24))
  for(let i=0;i<n;i++)m.box('oak',doorCol,-dw/2+(i+.5)*dw/n,y0,Z+.03,dw/n-.012,dh-.03,.06,.78+.12*(i%2))
  for(const hy of [.32,dh-.36])m.box('plain',iron,-dw*.14,y0+hy,Z+.065,dw*.62,.055,.018,.7)
  m.box('plain',brass,dw*.34,y0+dh*.46,Z+.08,.045,.12,.045,.95)
  // Upper glass transom on stores/inns/stations/houses
  if(['store','inn','station','house','school'].includes(b.type)&&sp.h>2.7){
   m.panel('lit',0xebc688,0,y0+dh+.14,Z+.03,dw*.88,.26)
   m.box('oak',trim,0,y0+dh+.4,Z+.03,dw+.16,.06,.12,.88)
  }
  return
 }
 // Open building: swinging door leaf (or double leaves if dw >= 2.0) via kit.part!
 const dbl=dw>=2.0
 const addLeaf=(hx,lw,dir)=>{
  const pt=m.point(hx,y0,Z)
  const pivot=kit.part(p=>{
   const segs=max(3,round(lw/.24))
   for(let i=0;i<segs;i++){
    const lx=dir*(i+.5)*lw/segs
    p.box('oak',doorCol,lx,0,0,lw/segs-.012,dh-.04,.055,.82+.1*(i%2))
   }
   // Keep each swinging door to 1 material (oak) so open buildings stay at 1 draw/leaf.
   for(const hy of [.28,dh-.34])p.box('oak',iron,dir*lw*.32,hy,.035,lw*.56,.05,.015,.45)
   p.box('oak',iron,dir*lw*.32,dh*.5,-.035,lw*.56,.045,.015,.45)
   p.box('oak',brass,dir*(lw-.14),dh*.46,.045,.04,.1,.06,.95)
   if(['store','inn','station','house','chapel'].includes(b.type)){
    p.box('oak',0x5c727a,dir*lw*.5,dh*.39,0,lw*.54,dh*.28,.062,.85)
   }
  },pt[0],pt[1],pt[2],b.a||0)
  pivot.userData.moves=true
  kit.doors.push({pivot,x:pt[0],z:pt[2],baseA:b.a||0,dir,open:0,buildingId:b.id})
 }
 if(dbl){
  addLeaf(-dw/2+.02,dw/2-.03,1)
  addLeaf(dw/2-.02,dw/2-.03,-1)
 }else{
  addLeaf(-dw/2+.02,dw-.04,1)
 }
}

// Build one wall face along local X in [-L/2, L/2] at local z=depth, leaving holes clear.
// holes: [{at, w, y0, y1, kind, ...}]
function buildWall(at,L,h,depth,style,opts){
 const {holes=[],tints,wallCol,trim,seed=1,stoneBase=0}=opts
 const yStart=stoneBase
 if(stoneBase>0){
  // Fieldstone lower wall around doorways, staying solid beneath windows.
  let runs=[[-L/2,L/2]]
  for(const o of holes)if(o.y0<stoneBase)runs=runs.flatMap(([p,q])=>[[p,min(q,o.at-o.w/2)],[max(p,o.at+o.w/2),q]].filter(([u,v])=>v-u>.08))
  for(const [p,q] of runs)at.box('rock',STONE_TONES[seed%4],(p+q)/2,0,depth,q-p,stoneBase,.28,.85)
  for(const o of holes)if(o.y0<stoneBase&&o.y0>.25)at.box('rock',STONE_TONES[seed%4],o.at,0,depth,o.w+.04,o.y0,.28,.85)
 }
 if(style==='log'||style==='squared'){
  const r=style==='log'?.13:.125,rows=max(4,ceil((h-yStart)/(r*1.82))),step=(h-yStart)/rows
  for(let j=0;j<rows;j++){
   const y=yStart+(j+.5)*step
   let runs=[[-L/2-(style==='log'?.22:.08),L/2+(style==='log'?.22:.08)]]
   for(const o of holes)if(y>o.y0+.02&&y<o.y1-.02){
    runs=runs.flatMap(([p,q])=>[[p,min(q,o.at-o.w/2)],[max(p,o.at+o.w/2),q]].filter(([u,v])=>v-u>.12))
   }
   const c=tints[(j*3+seed)%tints.length]
   for(const [p,q] of runs){
    if(style==='log'){
     log(at,[p,y,depth],[q,y,depth],r*(.96+.08*hash(j,p+seed)),{tint:c,sides:7})
    }else{
     at.box('oak',c,(p+q)/2,y-step*.46,depth,q-p,step*.86,.24,.84+.1*hash(j,seed))
     // Recessed lime chinking line
     at.box('lime',0xc9beaa,(p+q)/2,y-step*.5,depth,max(.05,q-p-.04),step*.16,.2,.72)
    }
   }
  }
  return
 }
 if(style==='batten'){
  const n=max(6,round(L/.38)),bw=L/n
  for(let i=0;i<n;i++){
   const x=-L/2+(i+.5)*bw,c=tints[(i*5+seed)%tints.length],sh=.78+.2*hash(i,seed)
   let segs=[[yStart,h]]
   for(const o of holes)if(x+bw*.45>o.at-o.w/2&&x-bw*.45<o.at+o.w/2){
    segs=segs.flatMap(([u,v])=>[[u,min(v,o.y0)],[max(u,o.y1),v]].filter(([a,b])=>b-a>.06))
   }
   for(const [u,v] of segs){
    at.box('oak',c,x,u,depth,bw-.01,v-u,.2,.9*sh)
    // Raised vertical batten strip on seam
    if(i>0)at.box('oak',c,x-bw/2,u,depth+.11,.055,v-u,.035,sh*.95)
   }
  }
  // Horizontal sill, plate & corner boards
  at.box('oak',trim,0,h-.11,depth+.03,L+.06,.12,.24,.88)
  for(const f of sides)at.box('oak',trim,f*(L/2+.02),yStart,depth+.02,.15,h-yStart,.24,.85)
  return
 }
 // Clapboard: textured overlapping horizontal boards with lap shadows, water-table & corner trim.
 const rows=max(8,round((h-yStart)/.22)),sh=(h-yStart)/rows
 for(let j=0;j<rows;j++){
  const y=yStart+j*sh,k=.80+.20*hash(j,seed),cc=tints[(j*3+seed)%tints.length]
  let runs=[[-L/2,L/2]]
  for(const o of holes)if(y+sh*.5>o.y0&&y+sh*.5<o.y1){
   runs=runs.flatMap(([p,q])=>[[p,min(q,o.at-o.w/2)],[max(p,o.at+o.w/2),q]].filter(([u,v])=>v-u>.06))
  }
  for(const [p,q] of runs){
   at.box('oak',cc,(p+q)/2,y,depth,q-p,sh+.012,.22,k)
   at.face('oak',cc,[p,y,depth+.135],[q,y,depth+.135],[q,y+sh,depth+.105],[p,y+sh,depth+.105],k)
   at.face('oak',cc,[p,y-.012,depth+.105],[q,y-.012,depth+.105],[q,y,depth+.135],[p,y,depth+.135],k*.52)
  }
 }
 if(yStart>0)at.box('oak',trim,0,yStart-.02,depth+.04,L+.12,.09,.28,.88)
 at.box('oak',trim,0,h-.14,depth+.04,L+.12,.15,.28,.92)
 for(const f of sides)at.box('oak',trim,f*(L/2+.03),yStart,depth+.03,.19,h-yStart,.27,.9)
}

// Fill triangular gable end (at local +X and -X when ridge runs along X).
function buildGables(m,w,d,h,ridge,style,opts){
 const X=w/2,Z=d/2,{tints,wallCol,trim,seed=1,gambrel=false}=opts
 const halfAt=y=>{
  const t=max(0,min(1,(y-h)/max(.01,ridge)))
  if(gambrel)return t<.52?Z*(1-t*.72):Z*.625*(1-(t-.52)/.48)
  return Z*(1-t)
 }
 for(const f of sides){
  const at=m.at(0,0,0,f*PI/2)
  if(style==='log'){
   const r=.13,n=max(3,ceil(ridge/(r*1.82)))
   for(let j=0;j<n;j++){
    const y=h+(j+.5)*ridge/n,hw=halfAt(y)
    if(hw<.18)break
    log(at,[-hw,y,X],[hw,y,X],r,{tint:tints[(j+seed)%tints.length],sides:7})
   }
  }else if(style==='batten'||style==='squared'){
   const n=max(6,round(d/.42)),bw=d/n
   for(let i=0;i<n;i++){
    const x=-Z+(i+.5)*bw,frac=1-abs(x)/Z
    const gh=gambrel?(abs(x)<Z*.625?ridge*(.52+.48*(1-abs(x)/(Z*.625))):ridge*.52*(1-(abs(x)-Z*.625)/(Z*.375))):ridge*frac
    if(gh<.08)continue
    const c=tints[(i*3+seed)%tints.length]
    at.box('oak',c,x,h,X,bw-.01,gh,.2,.85+.12*hash(i,seed))
    if(style==='batten'&&i>0)at.box('oak',c,x-bw/2,h,X+.11,.05,gh,.03,.82)
   }
  }else{
   const rows=max(5,round(ridge/.22))
   for(let j=0;j<rows;j++){
    const y0=h+j*ridge/rows,y1=h+(j+1)*ridge/rows,a=halfAt(y0),b=halfAt(y1)
    if(a<.06)break
    const k=.82+.18*hash(j,seed+f),cc=tints[(j*3+seed+f)%tints.length]
    at.face('oak',cc,[-a,y0,X+.12],[a,y0,X+.12],[b,y1,X+.09],[-b,y1,X+.09],k)
    at.face('oak',cc,[a,y0,X-.08],[-a,y0,X-.08],[-b,y1,X-.08],[b,y1,X-.08],.65)
   }
  }
  // Small gable attic louver or window on bigger buildings
  if(ridge>=1.5&&d>=4.5){
   if(style==='clapboard'||opts.atticWindow)windowAt(at,0,h+ridge*.24,X+.06,.62,.76,{trim,lit:opts.lit})
   else at.box('oak',trim,0,h+ridge*.32,X+.08,.5,.42,.08,.65)
  }
 }
}

// Roof builder: shingle (boardwood -> snow!), bark, tin (slate -> snow!), sod (moss), or gambrel.
function buildRoof(m,w,d,h,ridge,roofStyle,{seed=1,trim=0x4f3826,over=.42,eave=.46,gambrel=false,ladder=false}={}){
 const X=w/2,Z=d/2,slope=ridge/max(.1,Z),E=Z+eave,ey=h-eave*slope+.08
 const mat=roofStyle==='tin'?'slate':roofStyle==='sod'?'rock':'boardwood'
 const tones=roofStyle==='tin'?TIN_TONES:roofStyle==='bark'?BARK_TONES:roofStyle==='sod'?[0x606b48,0x556040]:SHINGLE_TONES

 const drawSlope=(f,z0,y0,z1,y1)=>{
  const a=[-X-over,y0,f*z0],e=[X+over,y0,f*z0],p=[-X-over,y1,f*z1],q=[X+over,y1,f*z1]
  // Soffit underside
  if(f>0)m.face('oak',0x5c4734,p,q,e,a,.62)
  else m.face('oak',0x5c4734,q,p,a,e,.62)
  const L=hypot(z1-z0,y1-y0)
  if(roofStyle==='shingle'){
   // Stepped shingle bands (fast, rich horizontal shadow lines, winter snow via boardwood!)
   const rows=max(8,round(L/.24))
   for(let j=0;j<rows;j++){
    const t0=j/rows,t1=min(1,(j+1.12)/rows)
    const A=mix(a,p,t0),B=mix(e,q,t0),C=mix(e,q,t1),D=mix(a,p,t1)
    const lift=.018
    const sA=[A[0],A[1]+lift,A[2]],sB=[B[0],B[1]+lift,B[2]]
    const col=tones[(j*3+seed+f+5)%tones.length],sh=.82+.18*hash(j,seed+f)
    if(f>0)m.face('boardwood',col,sA,sB,C,D,sh)
    else m.face('boardwood',col,sB,sA,D,C,sh)
    // Butt edge shadow strip
    if(f>0)m.face('oak',col,A,B,sB,sA,.5)
    else m.face('oak',col,B,A,sA,sB,.5)
   }
  }else if(roofStyle==='tin'){
   // Standing-seam metal roof sheets
   if(f>0)m.face('slate',tones[seed%tones.length],a,e,q,p,.92)
   else m.face('slate',tones[seed%tones.length],e,a,p,q,.92)
   const seams=max(4,round((w+over*2)/.65))
   for(let i=0;i<=seams;i++){
    const sx=-X-over+i*(w+over*2)/seams
    m.beam('slate',tones[(i+1)%tones.length],[sx,y0+.04,f*z0],[sx,y1+.04,f*z1],.03,.055)
   }
  }else if(roofStyle==='bark'){
   // Bark slabs weighted down with horizontal binder poles
   if(f>0)m.face('boardwood',tones[seed%tones.length],a,e,q,p,.84)
   else m.face('boardwood',tones[seed%tones.length],e,a,p,q,.84)
   for(const t of [.2,.5,.8]){
    const y=y0+(y1-y0)*t+.07,z=f*(z0+(z1-z0)*t)
    log(m,[-X-over*.9,y,z],[X+over*.9,y,z],.055,{tint:LOG_TINTS[1][1],sides:6})
   }
  }else{
   // Mossy sod roof with heavy timber eaves retaining curb
   if(f>0)m.face('rock',tones[0],a,e,q,p,.88)
   else m.face('rock',tones[0],e,a,p,q,.88)
   log(m,[-X-over,y0+.09,f*(z0-.06)],[X+over,y0+.09,f*(z0-.06)],.09,{tint:LOG_TINTS[0][2],sides:6})
  }
  // Bargeboards at gable ends + exposed rafter tails
  for(const g of sides)m.beam('oak',trim,[g*(X+over),y0-.04,f*z0],[g*(X+over),y1-.04,f*z1],.055,.19)
  const nr=max(4,round(w/1.1))
  for(let i=0;i<=nr;i++){
   const rx=-X+i*w/nr
   m.beam('oak',trim,[rx,y0-.05,f*z0],[rx,y0+.16,f*(z0-.5)],.06,.08)
  }
 }

 for(const f of sides){
  if(gambrel){
   const zm=Z*.62,ym=h+ridge*.54
   drawSlope(f,E,ey,zm,ym)
   drawSlope(f,zm,ym,0,h+ridge+.08)
  }else{
   drawSlope(f,E,ey,0,h+ridge+.08)
  }
 }
 // Ridge cap
 m.box(mat,roofStyle==='tin'?TIN_TONES[2]:trim,0,h+ridge+.05,0,w+over*2+.06,.1,.26,.9)
 // Iconic northern Ontario wooden roof ladder hooked over ridge (for chimney fires)
 if(ladder&&!gambrel){
  const lx=(seed%2?1:-1)*X*.42
  for(const rx of [lx-.22,lx+.22])m.beam('oak',0x7a5c3d,[rx,ey+.1,E-.08],[rx,h+ridge+.16,.05],.045,.065)
  const rungs=max(4,round(hypot(E,ridge)/.45))
  for(let i=1;i<rungs;i++){
   const t=i/rungs,ry=ey+(h+ridge+.08-ey)*t+.12,rz=E*(1-t)
   m.box('oak',0x8d6c49,lx,ry,rz,.48,.035,.045,.88)
  }
 }
}

// Stone chimney or iron stovepipe with rain cap; registers into kit.chimneys for occupancy smoke.
function addChimney(kit,m,b,sp,{x,z,kind='pipe',always=false}){
 const top=sp.h+sp.ridge+1.05,base=sp.open?sp.h-.1:sp.h*.4
 if(kind==='stone'){
  m.box('rock',0x9e9588,x,base,z,.95,top-base,.9,.82)
  m.box('rock',0x857c70,x,top-.06,z,1.12,.14,1.06,.9)
  m.box('plain',0x181310,x,top+.06,z,.55,.04,.55,.5)
 }else if(kind==='brick'){
  m.box('brick',0x964536,x,base,z,.68,top-base,.68,.86)
  m.box('brick',0x80392c,x,top-.05,z,.82,.12,.82,.92)
  m.box('plain',0x181310,x,top+.05,z,.4,.04,.4,.5)
 }else{
  // Sheet-iron stovepipe with roof collar, wire stays and conical rain cap
  const pb=sp.open?sp.h-.08:sp.h*.65
  m.round('plain',0x2c2a28,x,pb,z,.11,top-pb,.1,8)
  m.round('plain',0x3d3a37,x,sp.h+sp.ridge*.4,z,.19,.18,.13,8)
  m.round('plain',0x242220,x,top+.08,z,.21,.11,.02,8)
  for(const fx of sides)m.beam('plain',iron,[x,top-.35,z],[x+fx*.9,sp.h+sp.ridge*.45,z+.3],.012)
 }
 const pt=m.point(x,top+.22,z)
 kit.chimneys.push({buildingId:b.id,always,x:pt[0],y:pt[1],z:pt[2],r:kind==='pipe'?.34:.46})
}

// Front porch/veranda with plank deck, steps, chamfered posts, knee braces, rail, awning roof & lantern.
function addPorch(kit,m,b,sp,{trim=0x523b29,roofStyle='shingle',rail=true,seed=1,porchD}){
 const w=sp.w,X=w/2,Z=sp.d/2,P=porchD??sp.porch
 if(P<=0)return
 const deckY=.08,eaveY=min(sp.h-.18,2.45)
 // Planked porch deck on stone piers
 m.box('rock',0x999082,0,-1.15,Z+P-.18,w+.06,1.15,.26,.76)
 const planks=max(8,round(w/.26))
 for(let i=0;i<planks;i++){
  m.box('boardwood',LOG_TINTS[1][(i+seed)%4],-X+(i+.5)*w/planks,deckY-.06,Z+P/2,w/planks-.012,.06,P,.84)
 }
 // Front steps aligned with doorway
 const sw=max(1.5,sp.door+.25)
 m.box('boardwood',0x8d8376,0,deckY-.08,Z+P+.32,sw,.07,.38,.86)
 m.box('boardwood',0x80776b,0,-.12,Z+P+.64,sw,.07,.36,.82)
 for(const f of sides)m.beam('oak',trim,[f*(sw/2-.06),deckY-.05,Z+P],[f*(sw/2-.06),-.22,Z+P+.8],.07,.16)
 // Porch posts & diagonal knee braces
 const gap=max(.85,sp.door/2+.2)
 const xs=w>6.8?[-X+.16,-gap,gap,X-.16]:[-X+.16,X-.16]
 for(const px of xs){
  m.box('oak',trim,px,-.2,Z+P-.12,.13,eaveY+.2,.13,.88)
  for(const f of sides)if(abs(px+f*.32)<X)m.beam('oak',trim,[px,eaveY-.35,Z+P-.12],[px+f*.32,eaveY-.02,Z+P-.12],.065)
 }
 m.box('oak',trim,0,eaveY-.06,Z+P-.12,w+.24,.14,.14,.9)
 // Balustrade railing leaving doorway entry open
 if(rail&&w>5.4){
  for(const f of sides){
   const x0=f>0?gap:-X+.16,x1=f>0?X-.16:-gap,len=x1-x0
   if(len<.6)continue
   for(const ry of [.22,.88])m.box('oak',trim,(x0+x1)/2,ry,Z+P-.12,len,.06,.06,.88)
   const nb=max(2,round(len/.28))
   for(let i=1;i<nb;i++)m.box('oak',trim,x0+i*len/nb,.24,Z+P-.12,.04,.64,.035,.85)
  }
 }
 // Sloped porch roof (boardwood/slate -> snow in winter!)
 const rMat=roofStyle==='tin'?'slate':'boardwood'
 const rCol=roofStyle==='tin'?TIN_TONES[1]:SHINGLE_TONES[seed%SHINGLE_TONES.length]
 const a=[-X-.32,eaveY+.02,Z+P+.32],c=[X+.32,eaveY+.02,Z+P+.32],e=[-X-.32,min(sp.h+.06,eaveY+.62),Z-.02],g=[X+.32,min(sp.h+.06,eaveY+.62),Z-.02]
 m.face(rMat,rCol,a,c,g,e,.88)
 m.face('oak',0x5c4734,e,g,c,a,.62)
 // Porch lantern + night point light
 const lx=min(X-.5,sp.door/2+.55)
 m.lamp(lx,eaveY-.12,Z+P-.22,.65,{glow:1.6})
 const lp=m.point(lx,eaveY-.35,Z+P-.22)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb066,power:7,on:g=>(g.day??1)<.75})
}

// Side firewood lean-to shed (attached to side wall of cabins/sugarshacks/smithies).
function addSideLeanto(m,sp,{side=1,seed=1,trim=0x523b29}={}){
 const X=sp.w/2,Z=sp.d/2,lw=1.7,ld=min(sp.d*.7,3.2),sx=side*(X+lw/2)
 for(const fz of sides)m.box('oak',trim,side*(X+lw-.1),-.5,fz*(ld/2-.1),.12,2.1,.12,.82)
 const a=[side*(X+lw+.25),1.58,ld/2+.2],c=[side*(X+lw+.25),1.58,-ld/2-.2]
 const e=[side*X,2.22,ld/2+.2],g=[side*X,2.22,-ld/2-.2]
 if(side>0)m.face('boardwood',SHINGLE_TONES[seed%5],c,a,e,g,.85)
 else m.face('boardwood',SHINGLE_TONES[seed%5],a,c,g,e,.85)
 // Stacked firewood inside the lean-to
 m.put('woodpile',sx,.02,0,side*PI/2,1.1)
 if(ld>2.4)m.put('woodpile',sx,.02,ld*.26,side*PI/2,.9)
}

// Trade-fitting walkable interior for any open:true building (keeps door->centre path clear!).
function furnishInterior(kit,m,b,sp,seed){
 const {w,d,h}=sp,X=w/2-.42,Z=d/2-.42,fy=.08
 // Interior plank flooring & exposed overhead beams
 const nBoards=max(8,round(d/.32))
 for(let i=0;i<nBoards;i++){
  m.box('oak',LOG_TINTS[0][(i+seed)%4],0,0,-d/2+(i+.5)*d/nBoards,w-.26,.08,d/nBoards-.012,.76+.08*(i%2))
 }
 const nBeams=max(2,round(w/2.2))
 for(let i=1;i<nBeams;i++)m.box('oak',0x5c4430,-w/2+i*w/nBeams,h-.16,0,.14,.16,d-.3,.65)

 // Warm overhead interior lantern + registered light
 m.lamp(0,h-.22,-Z*.1,.78,{glow:2.5})
 if(sp.h>2.65&&!sp.pavilion&&!sp.canvas&&!sp.openFront)m.panel('lit',0xf2c982,0,min(2.38,sp.h-.28),sp.d/2+.05,sp.door*.84,.24)
 const lp=m.point(0,h-.6,-Z*.1)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb86b,power:9,on:()=>true})

 const stove=(sx,sz)=>{
  m.round('plain',0x252321,sx,fy,sz,.36,.72,.32,10)
  m.round('plain',0x1d1b1a,sx,fy+.72,sz,.09,h-fy,.09,7)
  m.effect('ember',sx,fy+.28,sz+.24,.18,.12)
  m.put('woodpile',sx+(sx>0?-.7:.7),fy,sz,0,.65)
 }

 switch(b.type){
  case 'store':{
   // Long sales counter across back, stocked shelves behind, barrels & stove on side
   m.box('oak',0x6c4c31,0,fy,-Z*.28,min(w*.62,4.4),.96,.68,.84)
   m.box('oak',0x8a6542,0,fy+.96,-Z*.28,min(w*.64,4.5),.07,.78,.92)
   m.put('ledger',-.7,fy+1.03,-Z*.28,.1,1)
   m.put('scale',.55,fy+1.03,-Z*.28,-.2,1)
   m.put('candle',1.25,fy+1.03,-Z*.28,0,1)
   // Back wall shelves loaded with provisions
   for(const sy of [.65,1.35,1.95])m.box('oak',0x7a5738,0,fy+sy,-Z+.18,w*.78,.06,.34,.82)
   for(let i=-2;i<=2;i++){
    const sx=i*min(1.0,w*.15)
    m.put(['jar','bottle','bolts','tin','cheese'][Math.abs(i+seed)%5]==='tin'?'can':['jar','bottle','bolts','cheese','loaf'][Math.abs(i+seed)%5],sx,fy+.71,-Z+.18,i*.4,1)
    m.put(['bottle','jar','bowl','plates','jug'][Math.abs(i+2)%5],sx,fy+1.41,-Z+.18,-i*.3,1)
   }
   m.put('barrel',-X+.5,fy,Z*.15,.4,1);m.put('sack',-X+.55,fy,-Z*.2,.8,1);m.put('crate',X-.5,fy,Z*.1,-.3,1)
   stove(X-.6,Z*.4)
   break
  }
  case 'inn':{
   // Tavern bar at back-left, dining tables & benches on sides, warm stone hearth at back-right
   m.box('oak',0x64432a,-X*.35,fy,-Z+.9,w*.44,1.02,.68,.84)
   m.box('oak',0x825a3a,-X*.35,fy+1.02,-Z+.9,w*.46,.07,.78,.92)
   m.put('keg',-X*.6,fy+1.09,-Z+.9,.2,1);m.put('bottle',-X*.2,fy+1.09,-Z+.9,0,1);m.put('tankard',-X*.05,fy+1.09,-Z+.9,.5,1)
   // Hearth fireplace
   m.box('rock',0x8d8578,X*.5,fy,-Z+.35,1.8,2.1,.75,.8)
   m.box('plain',0x18120e,X*.5,fy,-Z+.68,1.0,.95,.15,.5)
   m.fire(X*.5,fy+.15,-Z+.58,.5,.55,{smoke:.1,halo:2.8})
   // Dining tables & benches on left and right
   for(const f of sides){
    m.put('table',f*(X-.95),fy,Z*.15,PI/2,1)
    m.put('bench',f*(X-.35),fy,Z*.15,f*-PI/2,1)
    m.put('plates',f*(X-.95),fy+.78,Z*.15,.3,1)
    m.put('mug',f*(X-.95),fy+.78,Z*.15+.3,.1,1)
   }
   break
  }
  case 'chapel':{
   // Central aisle, rows of wooden pews, chancel step, altar & candles
   m.box('oak',0x755639,0,fy,-Z+.95,w*.68,.24,1.6,.82)
   m.box('oak',0x5c3e27,0,fy+.24,-Z+.75,1.7,.96,.68,.86)
   m.put('candlestick',-.55,fy+1.2,-Z+.75,0,1);m.put('candlestick',.55,fy+1.2,-Z+.75,0,1)
   m.put('tomes',0,fy+1.2,-Z+.75,0,1)
   // Cross behind altar
   m.box('plain',brass,0,fy+1.65,-Z+.12,.09,1.1,.06,.95)
   m.box('plain',brass,0,fy+2.35,-Z+.12,.64,.09,.06,.95)
   const rows=max(3,floor((d-3.2)/1.15))
   for(let r=0;r<rows;r++){
    const pz=-Z+2.3+r*1.12
    for(const f of sides){
     const px=f*(X*.52),pw=max(1.2,X-.7)
     m.box('oak',0x6c4c30,px,fy+.42,pz,pw,.06,.38,.84)
     m.box('oak',0x62442a,px,fy+.42,pz+.16,pw,.44,.05,.8)
     for(const g of sides)m.box('oak',0x583c25,px+g*(pw/2-.06),fy,pz,.07,.44,.36,.78)
     m.seat(px,fy+.46,pz,PI,pw*.9,'bench')
    }
   }
   break
  }
  case 'school':{
   // Blackboard on back wall, teacher's desk, rows of pupil benches
   m.box('plain',0x242826,0,fy+.95,-Z+.08,min(3.4,w*.55),1.2,.05,.8)
   m.box('oak',0x6b4b30,0,fy+.9,-Z+.1,min(3.5,w*.57),.07,.09,.88)
   m.put('desk',0,fy,-Z+1.2,0,1);m.put('bell',.3,fy+.78,-Z+1.2,0,.8);m.put('ledger',-.2,fy+.78,-Z+1.2,.1,1)
   const rows=max(2,floor((d-3.4)/1.25))
   for(let r=0;r<rows;r++){
    const pz=-Z+2.6+r*1.2
    for(const f of sides){
     m.box('oak',0x7a5738,f*(X*.52),fy+.66,pz,max(1.1,X-.75),.05,.42,.86)
     m.box('oak',0x6b4b30,f*(X*.52),fy+.38,pz+.36,max(1.1,X-.75),.05,.28,.82)
     for(const g of sides)m.box('oak',0x5a3e26,f*(X*.52)+g*.45,fy,pz,.06,.66,.38,.78)
    }
   }
   stove(X-.6,Z*.5)
   break
  }
  case 'smithy':{
   // Stone forge hearth with glowing embers, heavy anvil on block, water tub, tool rack
   m.box('rock',0x7f7970,-X+.9,fy,-Z+.9,1.7,.92,1.3,.78)
   m.box('rock',0x6e6961,-X+.9,fy+.92,-Z+.55,1.2,h-fy,.75,.74)
   m.fire(-X+.9,fy+.94,-Z+.95,.55,.5,{smoke:.15,halo:3.2})
   m.put('anvil',.3,fy,-Z+1.3,.4,1.1)
   m.put('tub',-X+.8,fy,Z*.2,0,1.0)
   m.put('hammer',.3,fy+.78,-Z+1.3,.2,1);m.put('axe',X-.4,fy,-Z+.4,.3,1);m.put('grindstone',X-.7,fy,Z*.1,-1.1,1)
   m.put('barrel',X-.55,fy,-Z+.9,0,1)
   break
  }
  case 'barn':case 'stable':{
   // Timber stall partitions, hay mangers, wheelbarrows & grain barrels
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
   // Side workbenches, coiled rope, barrels, fish baskets, hanging nets & oars
   m.box('oak',0x73563a,-X+.45,fy,0,.75,.82,d*.55,.82)
   m.put('coil',-X+.45,fy+.84,-.4,.3,1);m.put('fishbasket',X-.5,fy,-.6,.2,1)
   m.put('netheap',X-.55,fy,.5,.8,1);m.put('barrel',-X+.5,fy,Z*.5,0,1)
   m.put('crate',X-.55,fy,-Z+.6,.4,1)
   break
  }
  case 'mill':{
   // Heavy timber millstone drum, grain sacks, flour barrels & hoist wheel
   m.round('stone',0x9a9387,0,fy,-Z+1.4,.95,.85,.95,14)
   m.box('oak',0x6e4f33,0,fy+.85,-Z+1.4,1.1,.55,1.1,.85)
   m.put('sack',-X+.6,fy,-Z+.8,.2,1.1);m.put('sack',-X+.65,fy,0,.9,1)
   m.put('barrel',X-.6,fy,-Z+.8,.4,1);m.put('barrel',X-.6,fy,.2,.1,1)
   break
  }
  case 'bunkhouse':{
   // Double-tier wooden bunks along left & right walls, central cast-iron stove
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
   // Large cookstove at back, long mess table, benches, pots & food
   m.box('plain',0x262422,0,fy,-Z+.7,2.2,.85,.85,.78)
   m.round('plain',0x1d1b1a,.6,fy+.85,-Z+.5,.11,h-fy,.11,8)
   m.put('stockpot',-.4,fy+.86,-Z+.7,0,1);m.put('pan',.4,fy+.86,-Z+.7,.4,1)
   m.put('trestle',0,fy,.3,0,1);m.put('bench',-1.1,fy,.3,PI/2,1);m.put('bench',1.1,fy,.3,-PI/2,1)
   m.put('loaf',0,fy+.78,.2,.2,1);m.put('bowl',.45,fy+.78,.4,0,1);m.put('barrel',-X+.5,fy,-Z+.8,0,1)
   break
  }
  case 'sugarshack':{
   // Brick evaporator arch with boiling sap pan & cordwood
   m.box('brick',0x8d4233,0,fy,-Z+1.5,1.25,.82,2.4,.85)
   m.box('plain',0x9aa0a3,0,fy+.82,-Z+1.5,1.15,.16,2.1,.92)
   m.effect('ember',0,fy+.35,-Z+2.65,.28,.16)
   m.put('barrel',-X+.55,fy,-.2,0,1);m.put('woodpile',X-.65,fy,.2,PI/2,1)
   break
  }
  case 'depot':case 'station':{
   // Ticket/telegraph window desk at back, waiting benches, freight crates & trunks
   m.box('oak',0x6c4c31,0,fy,-Z+.85,min(w*.5,3.4),.96,.68,.84)
   m.put('ledger',-.3,fy+1.0,-Z+.85,.1,1);m.put('lantern',.5,fy+1.0,-Z+.85,0,1)
   m.put('bench',-X+.55,fy,Z*.2,PI/2,1);m.put('bench',X-.55,fy,Z*.2,-PI/2,1)
   m.put('crate',-X+.6,fy,-Z+.7,.3,1);m.put('chest',X-.6,fy,-Z+.7,-.2,1);m.put('sack',X-.65,fy,-.3,.5,1)
   stove(-X+.7,Z*.55)
   break
  }
  case 'tent':case 'bigtent':case 'leanto':{
   // Real camp interior: canvas groundcloth, bedroll(s), pack, crate table, kettle
   m.box('canvas',0x9d8f74,0,fy-.02,0,w-.6,.03,d-.7,.8)
   m.put('bedroll',-X+.55,fy,-.2,.1,1)
   if(w>4)m.put('bedroll',X-.55,fy,-.2,-.15,1)
   m.put('backpack',-X+.5,fy,-Z+.5,.6,1)
   m.put('crate',X-.5,fy,-Z+.5,-.3,.9)
   m.put('lantern',X-.5,fy+.65,-Z+.5,0,.85)
   break
  }
  case 'bandstand':{
   m.put('chair',-.9,fy+.38,-.6,.4,.6);m.put('chair',.9,fy+.38,-.6,-.4,.6)
   m.put('lute',0,fy+.38,-.8,.3,1)
   break
  }
  default:{
   // Cabin, house, hut, smokehouse, icehouse, cellar, etc.: hearth/stove, table, bed/bunk, shelf
   stove(X-.65,-Z+.65)
   m.put('bed',-X+.75,fy,-Z+.95,PI/2,.92)
   m.put('table',X-.85,fy,Z*.2,0,.9)
   m.put('stool',X-.35,fy,Z*.2,0,.9)
   m.put('bowl',X-.85,fy+.76,Z*.2,0,1);m.put('candle',X-.65,fy+.76,Z*.2+.2,0,1)
   m.put('chest',-X+.6,fy,Z*.35,PI/2,.9)
  }
 }
}

// --- Specialised builders (tents, lean-to, lookout, bandstand, cellar, chapel, mill, station) ---

function drawTent(kit,m,b,sp,v,seed){
 const {w,d,h}=sp,dye=[0xd4c6a5,0xc2b699,0xb9a886][v%3]
 if(v===0&&b.type==='tent'){
  barkTent(m,{w,d,h,dye,open:.85})
  // Guy ropes & wooden stakes
  for(const fx of sides)for(const fz of [-d*.35,d*.35]){
   m.cord([[fx*w*.45,h*.28,fz],[fx*(w/2+.7),0,fz]],.01,0x7a684e,4)
   m.round('oak',0x6b4e32,fx*(w/2+.7),-.05,fz,.025,.28,.02,5)
  }
 }else{
  // Wall tent / big pavilion tent with short vertical sidewalls, ridge poles & guy ropes
  const sw=b.type==='bigtent'?1.55:.88,X=w/2,Z=d/2
  for(const fx of sides)for(const fz of [-Z,0,Z])log(m,[fx*X,-.08,fz],[fx*X,sw,fz],.038,{tint:LOG_TINTS[0][1],sides:6})
  log(m,[0,-.08,-Z],[0,h+sp.ridge,-Z],.048,{tint:LOG_TINTS[0][0],sides:6})
  log(m,[0,-.08,Z],[0,h+sp.ridge,Z],.048,{tint:LOG_TINTS[0][0],sides:6})
  log(m,[0,h+sp.ridge,-Z-.25],[0,h+sp.ridge,Z+.25],.045,{tint:LOG_TINTS[0][2],sides:6})
  // Side canvas walls & pitched canvas roof (double-sided)
  for(const f of sides){
   const wq=[[f*X,0,-Z],[f*X,0,Z],[f*X,sw,Z],[f*X,sw,-Z]]
   m.face('canvas',dye,...(f>0?wq:[wq[1],wq[0],wq[3],wq[2]]),.9)
   m.face('canvas',dye,...(f>0?[wq[1],wq[0],wq[3],wq[2]]:wq),.68)
   const rq=[[f*X,sw,-Z],[f*X,sw,Z],[0,h+sp.ridge,Z],[0,h+sp.ridge,-Z]]
   m.face('canvas',dye,...(f>0?rq:[rq[1],rq[0],rq[3],rq[2]]),.95)
   m.face('canvas',dye,...(f>0?[rq[1],rq[0],rq[3],rq[2]]:rq),.7)
   // Guy ropes
   for(const fz of [-Z*.8,0,Z*.8]){
    m.cord([[f*X,sw,fz],[f*(X+.85),0,fz]],.011,0x7a684e,4)
    m.round('oak',0x6b4e32,f*(X+.85),-.05,fz,.025,.28,.02,5)
   }
  }
  // Back wall + parted front flaps
  m.face('canvas',dye,[X,0,-Z],[-X,0,-Z],[-X,sw,-Z],[X,sw,-Z],.85)
  m.face('canvas',dye,[X,sw,-Z],[-X,sw,-Z],[0,h+sp.ridge,-Z],undefined,.88)
  for(const f of sides){
   const fl=[[f*X,0,Z],[f*(X*.48),0,Z+.35],[f*(X*.48),sw,Z+.22],[f*X,sw,Z]]
   m.face('canvas',dye,...(f>0?fl:[fl[1],fl[0],fl[3],fl[2]]),.9)
   m.face('canvas',dye,...(f>0?[fl[1],fl[0],fl[3],fl[2]]:fl),.7)
  }
  if(b.type==='bigtent'){
   for(const fz of [-Z,Z])m.face('flag',0x9a3629,[0,h+sp.ridge+.05,fz],[.55,h+sp.ridge+.18,fz],[0,h+sp.ridge+.35,fz])
  }
 }
 furnishInterior(kit,m,b,sp,seed)
}

function drawLeanto(kit,m,b,sp,v,seed){
 const {w,d,h}=sp,X=w/2,Z=d/2,tints=LOG_TINTS[v%3]
 foundation(m,w,d,'piers',seed)
 const backH=h*.58,rows=ceil(h/.24)
 // Stacked back logs and stepped side logs
 for(let j=0;j<ceil(backH/.24);j++)log(m,[-X-.18,(j+.5)*.24,-Z],[X+.18,(j+.5)*.24,-Z],.125,{tint:tints[(j+seed)%4],sides:7})
 for(const f of sides){
  for(let j=0;j<rows;j++){
   const y=(j+.5)*.24
   const z0=y<=backH?-Z:-Z+((y-backH)/(h-backH))*d
   if(z0<Z-.2)log(m,[f*X,y,z0],[f*X,y,Z+.15],.125,{tint:tints[(j+1+seed)%4],sides:7})
  }
  log(m,[f*X,0,Z],[f*X,h,Z],.11,{tint:tints[0],sides:7})
 }
 log(m,[-X-.3,h,Z],[X+.3,h,Z],.11,{tint:tints[2],sides:7})
 // Sloped bark/shingle roof
 const a=[-X-.35,backH-.05,-Z-.35],c=[X+.35,backH-.05,-Z-.35],e=[-X-.35,h+.12,Z+.42],g=[X+.35,h+.12,Z+.42]
 m.face('boardwood',v===1?BARK_TONES[0]:SHINGLE_TONES[seed%5],a,c,g,e,.88)
 m.face('oak',0x5c4734,e,g,c,a,.62)
 furnishInterior(kit,m,b,sp,seed)
}

function drawLookout(kit,m,b,sp,v,seed){
 const {w,d,h,ridge}=sp,X=w/2,Z=d/2,baseX=X+.65,baseZ=Z+.65
 const legCol=v===1?0x4c5255:0x76583b
 for(const fx of sides)for(const fz of sides){
  m.box('rock',0x999082,fx*baseX,-1.1,fz*baseZ,.65,1.25,.65,.8)
  m.beam('oak',legCol,[fx*baseX,0,fz*baseZ],[fx*(X-.12),h,fz*(Z-.12)],.18,.18)
 }
 // Horizontal girts and X-bracing at 3 tiers
 const tiers=3
 for(let t=0;t<tiers;t++){
  const y0=t*h/tiers,y1=(t+1)*h/tiers
  const rx0=baseX+(X-.12-baseX)*(t/tiers),rx1=baseX+(X-.12-baseX)*((t+1)/tiers)
  const rz0=baseZ+(Z-.12-baseZ)*(t/tiers),rz1=baseZ+(Z-.12-baseZ)*((t+1)/tiers)
  for(const f of sides){
   m.beam('oak',legCol,[-rx1,y1,f*rz1],[rx1,y1,f*rz1],.11,.11)
   m.beam('oak',legCol,[f*rx1,y1,-rz1],[f*rx1,y1,rz1],.11,.11)
   m.beam('oak',legCol,[-rx0,y0,f*rz0],[rx1,y1,f*rz1],.075,.075)
   m.beam('oak',legCol,[rx0,y0,f*rz0],[-rx1,y1,f*rz1],.075,.075)
   m.beam('oak',legCol,[f*rx0,y0,-rz0],[f*rx1,y1,rz1],.075,.075)
   m.beam('oak',legCol,[f*rx0,y0,rz0],[f*rx1,y1,-rz1],.075,.075)
  }
 }
 // Climb ladder up front face
 for(const fx of [-.24,.24])m.beam('oak',0x8d6c49,[fx,0,baseZ+.08],[fx,h+.4,Z+.08],.05,.07)
 const rungs=ceil(h/.34)
 for(let i=1;i<=rungs;i++){
  const t=i/rungs,ry=t*h,rz=baseZ+(Z-baseZ)*t+.1
  m.box('oak',0x9a7852,0,ry,rz,.5,.04,.045,.9)
 }
 // Top observation deck + cab + hip roof
 m.box('boardwood',0x826c54,0,h-.1,0,w+.7,.16,d+.7,.88)
 const cabH=2.25
 for(const fx of sides)for(const fz of sides)m.box('oak',0x6c4f35,fx*(X-.06),h,fz*(Z-.06),.14,cabH,.14,.86)
 // Lower knee wall + wrap-around lookout glazing
 for(const [x,z,W,D] of [[0,Z,w,.14],[0,-Z,w,.14],[X,0,.14,d],[-X,0,.14,d]]){
  m.box('oak',b.paint||0x884232,x,h,z,W,.95,D,.86)
 }
 for(const a of [0,PI/2,PI,-PI/2])m.at(0,0,0,a).panel('lit',0xebc688,0,h+.96,Z+.03,w-.45,1.05)
 // Pyramidal hip roof
 const rMat=v===1?'slate':'boardwood',rCol=v===1?TIN_TONES[0]:SHINGLE_TONES[seed%5]
 const eX=X+.55,eZ=Z+.55,ry=h+cabH,pk=[0,ry+ridge,0]
 m.face(rMat,rCol,[-eX,ry,eZ],[eX,ry,eZ],pk,undefined,.9)
 m.face(rMat,rCol,[eX,ry,-eZ],[-eX,ry,-eZ],pk,undefined,.88)
 m.face(rMat,rCol,[eX,ry,eZ],[eX,ry,-eZ],pk,undefined,.9)
 m.face(rMat,rCol,[-eX,ry,-eZ],[-eX,ry,eZ],pk,undefined,.88)
 m.lamp(0,ry-.15,0,.65,{glow:1.6})
}

function drawBandstand(kit,m,b,sp,v,seed){
 const {w,d,h,ridge}=sp,X=w/2,Z=d/2,py=.45
 const trim=v===1?0x76573b:0xefe5d0,wall=b.paint||(v===1?0x8a6a4a:0x4a6657)
 // Elevated skirt & plank deck + front steps
 m.box('oak',wall,0,-1.0,0,w+.08,1.0+py,.08+d,.8)
 m.box('boardwood',0x8d765c,0,py-.08,0,w+.24,.1,d+.24,.88)
 m.box('boardwood',0x826d55,0,py*.5,Z+.35,2.2,.08,.45,.86)
 m.box('boardwood',0x77634d,0,.04,Z+.75,2.2,.08,.42,.82)
 // Corner posts, decorative railings (open at front steps)
 for(const fx of sides)for(const fz of sides){
  m.box('oak',trim,fx*(X-.16),py,fz*(Z-.16),.16,h-py,.16,.9)
  for(const g of sides){
   m.beam('oak',trim,[fx*(X-.16),h-.45,fz*(Z-.16)],[fx*(X-.16)-fx*.38,h-.05,fz*(Z-.16)],.06)
   m.beam('oak',trim,[fx*(X-.16),h-.45,fz*(Z-.16)],[fx*(X-.16),h-.05,fz*(Z-.16)-fz*.38],.06)
  }
 }
 for(const [x,z,W,D] of [[0,-Z+.16,w-.32,.08],[X-.16,0,.08,d-.32],[-X+.16,0,.08,d-.32]]){
  m.box('oak',trim,x,py+.82,z,W,.07,D,.9)
  m.box('oak',trim,x,py+.16,z,W,.06,D,.85)
 }
 // Pyramidal pavilion roof with finial
 const rMat=v===2?'slate':'boardwood',rCol=v===2?TIN_TONES[0]:SHINGLE_TONES[seed%5]
 const eX=X+.55,eZ=Z+.55,pk=[0,h+ridge,0]
 m.face(rMat,rCol,[-eX,h-.05,eZ],[eX,h-.05,eZ],pk,undefined,.92)
 m.face(rMat,rCol,[eX,h-.05,-eZ],[-eX,h-.05,-eZ],pk,undefined,.88)
 m.face(rMat,rCol,[eX,h-.05,eZ],[eX,h-.05,-eZ],pk,undefined,.9)
 m.face(rMat,rCol,[-eX,h-.05,-eZ],[-eX,h-.05,eZ],pk,undefined,.9)
 m.round('plain',brass,0,h+ridge,0,.04,.65,.02,8)
 m.lamp(0,h-.15,0,.7,{glow:1.8})
 const lp=m.point(0,h-.4,0)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb86b,power:8,on:g=>(g.day??1)<.75})
 furnishInterior(kit,m,b,sp,seed)
}

function drawCellar(kit,m,b,sp,v,seed){
 const {w,d,h,ridge}=sp,X=w/2,Z=d/2
 // Earth-bermed stone vault with mossy sod roof and heavy timber bulkhead door
 foundation(m,w,d,'stone',seed)
 for(const [x,z,W,D] of [[0,-Z,w,.35],[X,0,.35,d],[-X,0,.35,d]])m.box('rock',STONE_TONES[seed%4],x,0,z,W,h,D,.8)
 // Earth berm cheeks flanking the cellar sides
 for(const f of sides){
  m.face('rock',0x5b6643,[f*(X+1.4),-.3,-Z-.5],[f*(X+1.4),-.3,Z+.2],[f*X,h+.1,Z+.1],[f*X,h+.1,-Z-.2],.82)
 }
 buildWall(m,w,h,Z,v===1?'squared':'stone',{
  holes:[{at:0,w:sp.door,y0:.04,y1:min(1.75,h-.1),kind:'door'}],
  tints:LOG_TINTS[1],wallCol:0x9b9284,trim:0x4f3b28,seed,stoneBase:v===1?0:h
 })
 buildDoor(kit,m,b,sp,{trim:0x4b3826,doorCol:0x5f432c,Z,open:sp.open})
 buildGables(m,w,d,h,ridge,'squared',{tints:LOG_TINTS[1],trim:0x4b3826,seed})
 buildRoof(m,w,d,h,ridge,'sod',{seed,trim:0x4b3826,over:.35,eave:.35})
 // Small wooden vent pipe through the sod
 m.box('oak',0x6c5844,0,h+ridge*.4,-Z*.3,.26,.9,.26,.8)
 if(sp.open)furnishInterior(kit,m,b,sp,seed)
}

// --- Main generator for every building ---
export function* drawBuilding(kit,b,y=0){
 const sp=buildingSpec(b),m=kit.b.at(b.x,y,b.z,b.a||0)
 const seed=hashSeed(b),v=(b.style??(seed%3))%3
 const {w,d,h,open}=sp,X=w/2,Z=d/2,ridge=roofPitch(b,sp,seed)

 // Special shapes first
 if(b.type==='tent'||b.type==='bigtent'){drawTent(kit,m,b,sp,v,seed);yield;return}
 if(b.type==='leanto'){drawLeanto(kit,m,b,sp,v,seed);yield;return}
 if(b.type==='lookout'){drawLookout(kit,m,b,sp,v,seed);yield;return}
 if(b.type==='bandstand'){drawBandstand(kit,m,b,sp,v,seed);yield;return}
 if(b.type==='cellar'){drawCellar(kit,m,b,sp,v,seed);yield;return}

 // Pick wall style, roof style, colours, and signature details by type & variant (3 distinct designs each!)
 const scheme=CLAP_SCHEMES[(seed+v)%CLAP_SCHEMES.length]
 let wallStyle='log',roofStyle='shingle',tints=LOG_TINTS[seed%3],wallCol=b.paint||scheme.wall,trim=scheme.trim,doorCol=scheme.door
 let stoneBase=0,gambrel=false,hasChimney=false,chimneyKind='pipe',chimneyAlways=false,roofLadder=false,sideLeanto=false,belfry=false,falseFront=false,waterwheel=false,cupola=false,bayWindow=false,litWin=true

 switch(b.type){
  case 'cabin':
   wallStyle=['log','squared','batten'][v]
   roofStyle=['shingle','bark','sod'][v]
   tints=v===2?BATTEN_TINTS[2]:LOG_TINTS[v%3]
   hasChimney=true;chimneyKind=v===0?'stone':'pipe';roofLadder=v===1;sideLeanto=v===1
   break
  case 'house':
   wallStyle=['clapboard','batten','squared'][v]
   roofStyle=['shingle','tin','shingle'][v]
   tints=v===1?BATTEN_TINTS[(seed+1)%4]:LOG_TINTS[0]
   stoneBase=v===2?.65:0
   hasChimney=true;chimneyKind=v===1?'brick':'stone';roofLadder=v===2
   break
  case 'store':
   wallStyle=['clapboard','batten','clapboard'][v]
   roofStyle=['shingle','shingle','tin'][v]
   tints=BATTEN_TINTS[seed%4]
   falseFront=v===0;hasChimney=true;chimneyKind='pipe'
   break
  case 'chapel':
   wallStyle=['batten','log','clapboard'][v]
   roofStyle=['shingle','shingle','tin'][v]
   wallCol=b.paint||(v===1?0x9e7d55:0xefe8d8);tints=v===1?LOG_TINTS[0]:[0xefe8d8,0xe6decb,0xf4eee0,0xdfd7c4]
   trim=0x4a382a;stoneBase=v===2?.75:0;belfry=true
   break
  case 'school':
   wallStyle=['clapboard','log','batten'][v]
   roofStyle=['shingle','tin','shingle'][v]
   wallCol=b.paint||(v===0?0x8f3e30:0xe8dec9);tints=v===1?LOG_TINTS[0]:BATTEN_TINTS[0]
   trim=0xefe6d2;belfry=v!==1;hasChimney=true;chimneyKind='pipe'
   break
  case 'smithy':
   wallStyle=['log','batten','squared'][v]
   roofStyle=['shingle','tin','shingle'][v]
   tints=v===1?BATTEN_TINTS[2]:LOG_TINTS[2];stoneBase=v===0?.95:0
   hasChimney=true;chimneyKind=v===2?'brick':'stone';chimneyAlways=true;sideLeanto=v===1
   break
  case 'barn':
   wallStyle=['batten','batten','squared'][v]
   roofStyle=['shingle','shingle','tin'][v]
   tints=v===0?BATTEN_TINTS[0]:v===1?BATTEN_TINTS[1]:LOG_TINTS[1]
   trim=v===0?0xefe4cc:0x685c4e;gambrel=v===0;cupola=v>0;litWin=false;stoneBase=v===1?.7:0
   break
  case 'stable':
   wallStyle=['batten','log','clapboard'][v]
   roofStyle=['shingle','shingle','tin'][v]
   tints=v===0?BATTEN_TINTS[0]:LOG_TINTS[1];litWin=false;cupola=v===2
   break
  case 'boathouse':
   wallStyle=['batten','clapboard','log'][v]
   roofStyle=['shingle','tin','shingle'][v]
   tints=v===2?LOG_TINTS[1]:BATTEN_TINTS[1];litWin=true
   break
  case 'netshed':
   wallStyle=['batten','batten','log'][v]
   roofStyle=['shingle','tin','bark'][v]
   tints=v===2?LOG_TINTS[1]:BATTEN_TINTS[1];litWin=false
   break
  case 'smokehouse':
   wallStyle=['log','batten','batten'][v]
   roofStyle=['shingle','shingle','bark'][v]
   tints=v===0?LOG_TINTS[2]:BATTEN_TINTS[2];stoneBase=v===1?.85:0
   hasChimney=true;chimneyKind='pipe';chimneyAlways=true;litWin=false;cupola=v<2
   break
  case 'icehouse':
   wallStyle=['batten','squared','batten'][v]
   roofStyle=['shingle','shingle','tin'][v]
   tints=BATTEN_TINTS[1];cupola=v===0;litWin=false;stoneBase=v===2?.6:0
   break
  case 'mill':
   wallStyle=['batten','batten','clapboard'][v]
   roofStyle=['shingle','tin','shingle'][v]
   tints=BATTEN_TINTS[1];stoneBase=v!==1?1.0:0;waterwheel=v===0;hasChimney=v===1;chimneyKind='brick';chimneyAlways=v===1
   break
  case 'inn':
   wallStyle=['clapboard','squared','batten'][v]
   roofStyle=['shingle','shingle','tin'][v]
   tints=v===1?LOG_TINTS[0]:BATTEN_TINTS[3]
   hasChimney=true;chimneyKind=v===1?'stone':'brick';roofLadder=v===0
   break
  case 'bunkhouse':
   wallStyle=['log','batten','squared'][v]
   roofStyle=['shingle','tin','bark'][v]
   tints=v===1?BATTEN_TINTS[2]:LOG_TINTS[0]
   hasChimney=true;chimneyKind='pipe';roofLadder=v===2
   break
  case 'cookhouse':
   wallStyle=['log','batten','clapboard'][v]
   roofStyle=['shingle','tin','shingle'][v]
   tints=v===0?LOG_TINTS[0]:BATTEN_TINTS[1]
   hasChimney=true;chimneyKind=v===0?'brick':'pipe';chimneyAlways=true;cupola=v===1
   break
  case 'sugarshack':
   wallStyle=['batten','log','batten'][v]
   roofStyle=['shingle','bark','tin'][v]
   tints=v===1?LOG_TINTS[2]:BATTEN_TINTS[1]
   hasChimney=true;chimneyKind='pipe';chimneyAlways=true;cupola=true;sideLeanto=v>0
   break
  case 'henhouse':
   wallStyle=['batten','batten','log'][v]
   roofStyle=['shingle','shingle','bark'][v]
   tints=v===1?BATTEN_TINTS[0]:v===2?LOG_TINTS[1]:BATTEN_TINTS[1];litWin=false
   break
  case 'privy':
   wallStyle=['batten','clapboard','log'][v]
   roofStyle=['shingle','shingle','bark'][v]
   tints=v===2?LOG_TINTS[1]:BATTEN_TINTS[1];litWin=false
   break
  case 'hut':
   wallStyle=['log','batten','batten'][v]
   roofStyle=['bark','sod','tin'][v]
   tints=v===0?LOG_TINTS[2]:BATTEN_TINTS[1]
   hasChimney=true;chimneyKind='pipe'
   break
  case 'depot':
   wallStyle=['batten','batten','clapboard'][v]
   roofStyle=['shingle','tin','shingle'][v]
   tints=BATTEN_TINTS[(seed+2)%4];litWin=true
   break
  case 'station':
   wallStyle=['clapboard','batten','squared'][v]
   roofStyle=['shingle','shingle','tin'][v]
   wallCol=b.paint||(v===1?0x8a3d2f:0xd9c7a4);tints=v===1?BATTEN_TINTS[0]:LOG_TINTS[0]
   trim=0x4a3524;bayWindow=v===0;hasChimney=true;chimneyKind=v===0?'brick':'pipe'
   break
 }
 if(b.paint){
  wallCol=liftWall(b.paint)
  if(wallStyle==='batten'||wallStyle==='clapboard')tints=varyTints(b.paint)
 }else{
  wallCol=liftWall(wallCol)
  if(wallStyle==='clapboard')tints=varyTints(wallCol)
  else tints=tints.map(liftWall)
 }
 if(!sp.shore&&!['privy','henhouse'].includes(b.type))stoneBase=max(stoneBase,.36)

 // 1. Foundation
 foundation(m,w,d,sp.shore?'crib':(b.type==='privy'||b.type==='henhouse'?'piers':'stone'),seed)

 // 2. Window & doorway layout
 const dh=min(2.22,h-.24),y0=open?.08:.04
 const frontHoles=[{at:0,w:sp.door,y0,y1:y0+dh,kind:'door'}]
 const backHoles=[],leftHoles=[],rightHoles=[]
 if(b.type==='boathouse'&&open)backHoles.push({at:0,w:w-.8,y0,y1:min(2.5,h-.25),kind:'door'})
 const hasWin=!['barn','icehouse','smokehouse','privy','henhouse'].includes(b.type)
 const winW=b.type==='store'?.16*w:b.type==='chapel'?.72:.86
 const winH=b.type==='store'?1.42:b.type==='chapel'?1.45:1.12
 const winY=b.type==='store'?.78:.92
 const shutter=(wallStyle==='clapboard'&&['house','inn','cabin','school'].includes(b.type))?doorCol:null
 if(hasWin){
  if(w>=5.2){
   const wx=max(sp.door/2+winW/2+.42,X*.56)
   if(wx+winW/2<X-.25){
    frontHoles.push({at:-wx,w:winW,y0:winY,y1:winY+winH,kind:'window'})
    frontHoles.push({at:wx,w:winW,y0:winY,y1:winY+winH,kind:'window'})
   }
  }
  if(d>=4.2){
   const count=d>=8?3:d>=5.8?2:1
   for(let i=0;i<count;i++){
    const wz=count===1?0:(-Z+1.6)+i*(d-3.2)/(count-1)
    leftHoles.push({at:wz,w:min(.95,winW),y0:winY,y1:winY+winH,kind:'window'})
    rightHoles.push({at:wz,w:min(.95,winW),y0:winY,y1:winY+winH,kind:'window'})
   }
  }
  if(!backHoles.length&&w>=4.8&&!(open&&['store','school','chapel'].includes(b.type)))backHoles.push({at:0,w:min(.95,winW),y0:winY,y1:winY+winH,kind:'window'})
 }

 // 3. Four walls + windows
 const wOpts={tints,wallCol,trim,seed,stoneBase,atticWindow:b.type==='inn'||b.type==='house',lit:litWin}
 buildWall(m,w,h,Z,wallStyle,{...wOpts,holes:frontHoles})
 buildWall(m.at(0,0,0,PI),w,h,Z,wallStyle,{...wOpts,holes:backHoles})
 buildWall(m.at(0,0,0,-PI/2),d,h,X,wallStyle,{...wOpts,holes:leftHoles})
 buildWall(m.at(0,0,0,PI/2),d,h,X,wallStyle,{...wOpts,holes:rightHoles})

 const drawWindows=(at,holes,dep)=>{
  for(const o of holes)if(o.kind==='window'){
   windowAt(at,o.at,o.y0,dep+.08,o.w,o.y1-o.y0,{trim,shutter,lit:litWin,open,lancet:b.type==='chapel'})
  }
 }
 drawWindows(m,frontHoles,Z)
 drawWindows(m.at(0,0,0,PI),backHoles,Z)
 drawWindows(m.at(0,0,0,-PI/2),leftHoles,X)
 drawWindows(m.at(0,0,0,PI/2),rightHoles,X)

 // 4. Door (swinging if open:true, recessed panelled if closed)
 buildDoor(kit,m,b,sp,{trim,doorCol,Z,open})

 // 5. Gables & roof (front-gable when deeper than wide or chapel/school/boathouse/false-front)
 const frontGable=!gambrel&&(d>w||falseFront||['chapel','school','boathouse','netshed','privy'].includes(b.type))
 const rm=frontGable?m.at(0,0,0,PI/2):m,rw=frontGable?d:w,rd=frontGable?w:d
 buildGables(rm,rw,rd,h,ridge,wallStyle,{...wOpts,gambrel})
 buildRoof(rm,rw,rd,h,ridge,roofStyle,{seed,trim,gambrel,ladder:roofLadder})

 // 6. Signature type features
 if(falseFront){
  // Western/northern Ontario false-front facade rising above the roof
  const fh=ridge*.82
  m.box('oak',wallCol,0,h,Z+.05,w+.12,fh,.22,.9)
  m.box('oak',trim,0,h+fh,Z+.12,w+.32,.18,.32,.95)
  m.box('oak',trim,0,h+fh-.22,Z+.14,w+.18,.08,.24,.88)
 }
 if(belfry){
  // Roof belfry / mission steeple with brass bell
  const bx=0,bz=Z*.42,by=h+ridge*.55,bw=b.type==='chapel'?1.55:1.2,bh=b.type==='chapel'?2.3:1.45
  m.box('oak',wallCol,bx,by-1.1,bz,bw,1.15,bw,.86)
  for(const fx of sides)for(const fz of sides)m.box('oak',trim,bx+fx*(bw/2-.1),by,bz+fz*(bw/2-.1),.13,bh,.13,.9)
  m.put('bell',bx,by+bh*.48,bz,0,b.type==='chapel'?1.2:.9)
  const spH=b.type==='chapel'?2.6:1.3,pk=[bx,by+bh+spH,bz],e=bw/2+.22
  m.face('slate',TIN_TONES[0],[bx-e,by+bh,bz+e],[bx+e,by+bh,bz+e],pk)
  m.face('slate',TIN_TONES[0],[bx+e,by+bh,bz-e],[bx-e,by+bh,bz-e],pk)
  m.face('slate',TIN_TONES[0],[bx+e,by+bh,bz+e],[bx+e,by+bh,bz-e],pk)
  m.face('slate',TIN_TONES[0],[bx-e,by+bh,bz-e],[bx-e,by+bh,bz+e],pk)
  if(b.type==='chapel'){
   m.box('plain',brass,bx,by+bh+spH,bz,.06,.75,.06,.95)
   m.box('plain',brass,bx,by+bh+spH+.48,bz,.42,.06,.06,.95)
  }
 }
 if(cupola){
  // Ridge ventilator / sugarshack steam cupola
  const cw=b.type==='sugarshack'?w*.65:1.3,cd=1.1,cy=h+ridge-.15,ch=.85
  m.box('oak',trim,0,cy,0,cw,ch,cd,.84)
  for(const f of sides){
   const a=[-cw/2-.18,cy+ch,f*(cd/2+.2)],c=[cw/2+.18,cy+ch,f*(cd/2+.2)],e=[-cw/2-.18,cy+ch+.48,0],g=[cw/2+.18,cy+ch+.48,0]
   if(f>0)m.face('boardwood',SHINGLE_TONES[0],a,c,g,e,.9)
   else m.face('boardwood',SHINGLE_TONES[0],c,a,e,g,.9)
  }
 }
 if(waterwheel){
  // Spoked timber waterwheel mounted on the mill gable side
  wheel(m,X+.38,1.55,0,1.65,0)
  wheel(m,X+.88,1.55,0,1.65,0)
  for(let k=0;k<12;k++){
   const a=k*tau/12
   m.box('oak',0x5c422a,X+.63,1.55+1.52*sin(a),1.52*cos(a),.54,.08,.24,.8)
  }
 }
 if(bayWindow){
  // Projecting telegraph operator bay window on railway stations
  const bx=X*.52,bw=2.0,bd=.85
  m.box('plain',wallCol,bx,0,Z+bd/2,bw,h-.2,bd,.88)
  windowAt(m,bx,winY,Z+bd+.04,1.3,1.2,{trim,lit:true})
  m.face('boardwood',SHINGLE_TONES[1],[bx-bw/2-.2,h-.22,Z+bd+.25],[bx+bw/2+.2,h-.22,Z+bd+.25],[bx+bw/2+.2,h+.2,Z],[bx-bw/2-.2,h+.2,Z],.88)
 }
 if(b.type==='barn'){
  // Loft door + projecting hay-hoist beam + weathervane
  m.box('oak',0x241a12,0,h+.5,Z+.05,1.25,1.25,.05,.7)
  m.box('oak',0x6b4d33,0,h+ridge-.45,Z+.45,.15,.15,1.1,.85)
  m.cord([[0,h+ridge-.45,Z+.92],[0,h+.4,Z+.92]],.018,0x7a684e,4)
  m.round('plain',iron,0,h+ridge+.1,0,.025,.85,.015,6)
 }
 if(b.type==='henhouse'){
  // Slatted chicken ramp ladder & pop-hole
  m.box('plain',0x120e0b,X*.45,.32,Z+.06,.38,.44,.04,.6)
  m.beam('oak',0x8d7252,[X*.45,.32,Z+.08],[X*.45,.0,Z+.82],.32,.04)
 }
 if(b.type==='privy'){
  // Crescent vent cutout detail above door
  m.round('plain',0x181310,0,h-.32,Z+.13,.1,.1,.04,8)
 }

 // 7. Chimney / stovepipe (smoke controlled by occupancy in life.js!)
 if(hasChimney){
  addChimney(kit,m,b,sp,{x:(seed%2?1:-1)*X*.62,z:-Z*.35,kind:chimneyKind,always:chimneyAlways})
 }

 yield
 // 8. Porch, side lean-to, painted signboard
 if(sp.porch>0){
  addPorch(kit,m,b,sp,{trim,roofStyle,rail:!['depot','station','store'].includes(b.type),seed})
 }
 if(sideLeanto)addSideLeanto(m,sp,{side:seed%2?1:-1,seed,trim})

 // Exterior building-specific clutter (barrels on store porch, oars on boathouse, anvil/wheels on smithy)
 if(b.type==='store'){
  m.put('barrel',-X+.6,sp.porch?.08:0,Z+(sp.porch?sp.porch*.55:.65),.3,.95)
  m.put('crate',X-.6,sp.porch?.08:0,Z+(sp.porch?sp.porch*.55:.65),-.2,.9)
 }else if(b.type==='smithy'){
  m.put('barrel',-X+.5,0,Z+.65,0,.9)
  wheel(m,X-.4,.5,Z+.22,.48,PI/2)
 }else if(b.type==='sugarshack'){
  m.put('woodpile',-X-.8,0,0,PI/2,1.1)
 }

 // Painted wooden signboard if building has a name
 if(b.name){
  const sy=falseFront?h+ridge*.45:(sp.porch?min(sp.h-.05,2.62):min(h-.44,2.52))
  const sz=Z+(sp.porch?sp.porch+.02:.22)
  const pt=m.point(0,sy,sz)
  const sw=min(w*.78,max(1.8,b.name.length*.13+.5))
  sign(kit,b.name,{x:pt[0],y:pt[1],z:pt[2],a:b.a||0,w:sw,h:.48,double:false})
 }

 yield
 // 9. Interior if open:true
 if(open)furnishInterior(kit,m,b,sp,seed)
 yield
}
