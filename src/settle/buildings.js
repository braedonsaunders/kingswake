// Architectural builders for all 28 settlement building types.
// Every type has 3+ distinct designs (log, squared log, board-and-batten,
// clapboard, stone footing; shingle/bark/tin/sod roofs; porches, lean-tos,
// stove pipes with occupancy smoke, roof ladders, lit night windows,
// swinging doors, and trade-fitting interiors behind open:true).
import {buildingSpec,buildSeed as hashSeed,roofPitch,gableFront} from '../../shared/settle/kit.js'
import {furnishRoom,hearthPos,roofHeightAt} from './rooms.js'
import {sides,iron,brass,tau} from '../portsMason.js'
import {hash,mix,add} from '../timbers.js'
import {log,boulder,sign,tent as barkTent} from '../backwoods.js'
import {wheel} from '../farmYard.js'

const {sin,cos,PI,min,max,abs,floor,ceil,round,hypot}=Math

// Palettes matching 1880-1910 northern Ontario settlements: painted clapboard,
// lime-washed plaster with timber framing, barn-painted board-and-batten, peeled &
// squared logs, and varied cedar, slate, painted-tin, bark and sod roofs.
const LOG_SCHEMES={
 honey:{group:'honey',wall:0xc09662,tints:[0xc29864,0xb48a57,0xcc9f6c,0xa57d4f],trim:0x4f3825,door:0x325240},
 silverLog:{group:'silver',wall:0xa39a8e,tints:[0xa49b8f,0x968e82,0xb0a79a,0x8a8277],trim:0x473a2d,door:0x86362b},
 chestnut:{group:'chestnut',wall:0x9c7250,tints:[0x9e7452,0x8f6748,0xa97f5c,0x835d40],trim:0x3f2d1e,door:0x344e61}
}
const LOG_TINTS=[LOG_SCHEMES.honey.tints,LOG_SCHEMES.silverLog.tints,LOG_SCHEMES.chestnut.tints]
const BATTEN_SCHEMES={
 red:{group:'red',wall:0x9b3e30,tints:[0x9b3e30,0x8d372a,0xa84637,0x813125],trim:0xf0e6d0,door:0x2d4a3a},
 green:{group:'green',wall:0x4b6b57,tints:[0x4b6b57,0x42604d,0x557762,0x3c5645],trim:0xefe5ce,door:0x82362a},
 silver:{group:'silver',wall:0xa9a194,tints:[0xa9a194,0x9c9487,0xb5ada0,0x90897d],trim:0x4c3a2a,door:0x2f4b61},
 ochre:{group:'ochre',wall:0xc89a52,tints:[0xc89a52,0xbb8d48,0xd4a65e,0xad8140],trim:0x483423,door:0x2e4a3b},
 slateBlue:{group:'blue',wall:0x5f7785,tints:[0x5f7785,0x556b78,0x6a8392,0x4c606c],trim:0xf0e8d6,door:0x7d352a}
}
const CLAP_SCHEMES={
 cream:{group:'cream',wall:0xf0e5ce,trim:0x315642,door:0x8e3429},
 ochre:{group:'ochre',wall:0xe0b96e,trim:0xf2ead6,door:0x2f503e},
 blue:{group:'blue',wall:0x95aebc,trim:0xf2ece0,door:0x2c4358},
 sage:{group:'green',wall:0x94aa90,trim:0xf0e8d6,door:0x7e392b},
 terracotta:{group:'red',wall:0xcc7d5e,trim:0xf2e7d2,door:0x2b4538},
 dove:{group:'silver',wall:0xc8cbc6,trim:0x3e4f5c,door:0x7f3128}
}
const PLASTER_SCHEMES={
 whitewash:{group:'cream',wall:0xf0eadb,trim:0x493524,door:0x325442},
 biscuit:{group:'ochre',wall:0xe6d6b5,trim:0x573e28,door:0x334d63},
 sandstone:{group:'ochre',wall:0xddc495,trim:0x4b3625,door:0x84352a},
 putty:{group:'silver',wall:0xd1d1c8,trim:0x334a3d,door:0x86402e}
}
const BRICK_SCHEMES={
 redBrick:{group:'red',wall:0xa55343,trim:0xebe3d0,door:0x2a4a3a},
 ochreBrick:{group:'ochre',wall:0xc69864,trim:0x4a3626,door:0x2e4a3b},
 agedBrick:{group:'red',wall:0x8e4c3f,trim:0xdcd3bf,door:0x2f4358}
}
const ROOF_PALETTES={
 cedar:{key:'cedar',style:'shingle',mat:'boardwood',col:0x9c7b58,tones:[0x9c7b58,0x8d6e4e,0xa98762,0x806345,0x947452]},
 russetShingle:{key:'russetShingle',style:'shingle',mat:'boardwood',col:0x8e5642,tones:[0x8e5642,0x7f4c3a,0x9b614c,0x734433,0x87513e]},
 silverShingle:{key:'silverShingle',style:'shingle',mat:'boardwood',col:0x8f8c84,tones:[0x8f8c84,0x827f78,0x9b9890,0x76736c,0x88857d]},
 slateShingle:{key:'slateShingle',style:'shingle',mat:'boardwood',col:0x636c74,tones:[0x636c74,0x576068,0x6f7880,0x4e565e,0x5d666e]},
 galvTin:{key:'galvTin',style:'tin',mat:'slate',col:0x8b979e,tones:[0x8b979e,0x7e8a90,0x98a4ab,0x737e84]},
 redTin:{key:'redTin',style:'tin',mat:'slate',col:0x8f4034,tones:[0x8f4034,0x81382e,0x9c483b,0x743228]},
 greenTin:{key:'greenTin',style:'tin',mat:'slate',col:0x466955,tones:[0x466955,0x3d5c4a,0x507660,0x365242]},
 verdigrisTin:{key:'verdigrisTin',style:'tin',mat:'slate',col:0x587c73,tones:[0x587c73,0x4e6f67,0x648a80,0x46635c]},
 bark:{key:'bark',style:'bark',mat:'boardwood',col:0x6e5946,tones:[0x6e5946,0x614e3d,0x7a634f,0x564536]},
 sod:{key:'sod',style:'sod',mat:'rock',col:0x64774a,tones:[0x64774a,0x586a41]}
}
const SHINGLE_TONES=ROOF_PALETTES.cedar.tones
const TIN_TONES=ROOF_PALETTES.galvTin.tones
const BARK_TONES=ROOF_PALETTES.bark.tones
const STONE_TONES=[0xa9a091,0x9a9183,0xb6ad9d,0x8d8578]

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
function boardTone(col,k,warm){
 const r=min(255,max(0,round(((col>>16)&255)*(k+(warm>0?warm*.055:warm*.025)))))
 const g=min(255,max(0,round(((col>>8)&255)*(k+warm*.015))))
 const bl=min(255,max(0,round((col&255)*(k-(warm>0?warm*.035:-warm*.045)))))
 return (r<<16)|(g<<8)|bl
}
function plankRuns(p,q,row,seed){
 if(q-p<=2.9)return [[p,q,0]]
 const out=[],len=2.35+1.15*hash(row*13+7,seed)
 const off=hash(row*29+3,seed)*len
 let x=p,idx=0
 const first=p+(len-off)
 if(first>p+.55&&first<q-.55){out.push([p,first-.014,idx++]);x=first}
 while(x<q-.05){
  const seg=2.25+1.35*hash(row*37+idx*11,seed)
  const nx=x+seg<q-.45?x+seg:q
  out.push([x,nx-(nx<q?.014:0),idx++])
  x=nx
 }
 return out
}
function varyTints(col){
 const c=liftWall(col)
 return [c,scaleCol(c,.93),scaleCol(c,1.07),scaleCol(c,.88)]
}
// Recognise intentional non-brown paint (whitewash, barn red, spruce green, lake blue, ochre)
// while refusing to let generic dark-brown defaults flatten whole villages into one shade.
function paintIntent(col){
 if(col==null)return null
 const r=(col>>16)&255,g=(col>>8)&255,bl=col&255
 const lum=.299*r+.587*g+.114*bl
 if(lum>180)return 'cream'
 if(r>g*1.38&&r>bl*1.38&&r>105)return 'red'
 if(g>=r&&g>bl+8&&g>70)return 'green'
 if(bl>r&&bl>=g&&bl>75)return 'blue'
 if(r>165&&g>125&&bl<105)return 'ochre'
 return null
}
// Vary roof pitch naturally by building type and seed (shared by near & distant stand-ins).
const SPECIAL_SHAPES=new Set(['tent','bigtent','leanto','lookout','bandstand','cellar'])

// Era-authentic wall + colour + roof candidates per building type.
function typeCandidates(type){
 const C=CLAP_SCHEMES,P=PLASTER_SCHEMES,B=BATTEN_SCHEMES,L=LOG_SCHEMES,BR=BRICK_SCHEMES
 switch(type){
  case 'house':return [
   ['clapboard',C.cream,'slateShingle'],['plaster',P.whitewash,'russetShingle'],['clapboard',C.ochre,'greenTin'],
   ['clapboard',C.blue,'silverShingle'],['plaster',P.biscuit,'redTin'],['batten',B.red,'silverShingle'],
   ['clapboard',C.sage,'cedar'],['squared',L.honey,'verdigrisTin'],['clapboard',C.terracotta,'slateShingle'],
   ['batten',B.green,'galvTin'],['plaster',P.putty,'redTin'],['clapboard',C.dove,'russetShingle'],['brick',BR.redBrick,'slateShingle']
  ]
  case 'cabin':return [
   ['log',L.honey,'cedar'],['plaster',P.whitewash,'russetShingle'],['log',L.silverLog,'sod'],
   ['squared',L.honey,'greenTin'],['batten',B.red,'silverShingle'],['plaster',P.biscuit,'verdigrisTin'],
   ['batten',B.green,'bark'],['log',L.chestnut,'silverShingle'],['clapboard',C.ochre,'slateShingle']
  ]
  case 'store':return [
   ['clapboard',C.cream,'redTin'],['clapboard',C.ochre,'verdigrisTin'],['batten',B.red,'galvTin'],
   ['plaster',P.whitewash,'greenTin'],['clapboard',C.blue,'silverShingle'],['batten',B.green,'russetShingle'],
   ['clapboard',C.terracotta,'galvTin'],['plaster',P.sandstone,'slateShingle'],['brick',BR.redBrick,'galvTin'],['brick',BR.ochreBrick,'slateShingle']
  ]
  case 'inn':return [
   ['plaster',P.biscuit,'slateShingle'],['clapboard',C.cream,'verdigrisTin'],['brick',BR.redBrick,'slateShingle'],
   ['clapboard',C.terracotta,'cedar'],['squared',L.honey,'redTin'],['batten',B.green,'silverShingle'],
   ['plaster',P.whitewash,'redTin'],['clapboard',C.ochre,'galvTin'],['brick',BR.agedBrick,'verdigrisTin']
  ]
  case 'chapel':return [
   ['plaster',P.whitewash,'slateShingle'],['clapboard',C.cream,'verdigrisTin'],
   ['plaster',P.biscuit,'redTin'],['log',L.honey,'russetShingle']
  ]
  case 'school':return [
   ['brick',BR.redBrick,'slateShingle'],['batten',B.red,'silverShingle'],['clapboard',C.cream,'verdigrisTin'],
   ['plaster',P.whitewash,'slateShingle'],['clapboard',C.ochre,'redTin'],['log',L.honey,'cedar']
  ]
  case 'cookhouse':return [
   ['plaster',P.whitewash,'redTin'],['batten',B.ochre,'slateShingle'],['log',L.honey,'cedar'],
   ['clapboard',C.cream,'greenTin'],['batten',B.red,'galvTin'],['clapboard',C.sage,'silverShingle']
  ]
  case 'bunkhouse':return [
   ['log',L.honey,'silverShingle'],['batten',B.green,'galvTin'],['squared',L.honey,'redTin'],
   ['batten',B.silver,'greenTin'],['plaster',P.biscuit,'slateShingle'],['batten',B.ochre,'cedar'],
   ['log',L.chestnut,'bark']
  ]
  case 'depot':case 'station':return [
   ['clapboard',C.ochre,'slateShingle'],['brick',BR.redBrick,'slateShingle'],['batten',B.red,'galvTin'],
   ['clapboard',C.cream,'greenTin'],['plaster',P.whitewash,'redTin'],['batten',B.slateBlue,'silverShingle'],['squared',L.honey,'cedar']
  ]
  case 'smithy':return [
   ['brick',BR.agedBrick,'slateShingle'],['plaster',P.sandstone,'slateShingle'],['squared',L.silverLog,'galvTin'],
   ['log',L.chestnut,'redTin'],['batten',B.slateBlue,'slateShingle'],['plaster',P.putty,'cedar']
  ]
  case 'barn':case 'stable':return [
   ['batten',B.red,'silverShingle'],['batten',B.silver,'redTin'],['batten',B.green,'galvTin'],
   ['squared',L.silverLog,'cedar'],['batten',B.ochre,'slateShingle'],['log',L.honey,'bark']
  ]
  case 'boathouse':case 'netshed':return [
   ['clapboard',C.blue,'silverShingle'],['batten',B.silver,'greenTin'],['batten',B.red,'galvTin'],
   ['log',L.silverLog,'cedar'],['plaster',P.whitewash,'slateShingle'],['batten',B.slateBlue,'cedar']
  ]
  case 'mill':return [
   ['plaster',P.whitewash,'slateShingle'],['batten',B.red,'galvTin'],['batten',B.silver,'redTin'],
   ['clapboard',C.ochre,'greenTin'],['squared',L.honey,'cedar']
  ]
  case 'icehouse':case 'smokehouse':case 'sugarshack':return [
   ['batten',B.silver,'cedar'],['plaster',P.putty,'galvTin'],['log',L.chestnut,'bark'],
   ['batten',B.green,'silverShingle'],['squared',L.silverLog,'redTin'],['batten',B.red,'slateShingle']
  ]
  default:return [
   ['log',L.honey,'bark'],['batten',B.silver,'cedar'],['plaster',P.whitewash,'sod'],
   ['batten',B.red,'silverShingle'],['clapboard',C.sage,'galvTin'],['batten',B.slateBlue,'cedar']
  ]
 }
}

const lookCache=new WeakMap()
function makeLook(b,wallStyle,scheme,roofKey){
 const roof=ROOF_PALETTES[roofKey]||ROOF_PALETTES.cedar
 const wallCol=liftWall(scheme.wall)
 const tints=scheme.tints?scheme.tints.map(liftWall):varyTints(wallCol)
 return {
  wallStyle,colorGroup:scheme.group,wallCol,tints,trim:scheme.trim,doorCol:scheme.door,
  roof,roofKey:roof.key,roofStyle:roof.style,x:b.x||0,z:b.z||0
 }
}
// Deterministic neighbour-aware look planner so no two adjacent buildings look alike.
function planLooks(place){
 if(!place||!Array.isArray(place.buildings))return null
 if(lookCache.has(place))return lookCache.get(place)
 const map=new Map(),assigned=[]
 for(const b of place.buildings){
  if(SPECIAL_SHAPES.has(b.type))continue
  const seed=hashSeed(b),cands=typeCandidates(b.type),intent=paintIntent(b.paint)
  // Collect already-assigned neighbours within 32 m (or nearest 2 within 55 m).
  let near=assigned.filter(nb=>hypot(nb.x-(b.x||0),nb.z-(b.z||0))<32)
  if(!near.length&&assigned.length){
   near=assigned.map(nb=>({nb,d:hypot(nb.x-(b.x||0),nb.z-(b.z||0))})).filter(o=>o.d<55).sort((a,c)=>a.d-c.d).slice(0,2).map(o=>o.nb)
  }
  let best=cands[seed%cands.length],bestScore=1e9
  for(let i=0;i<cands.length;i++){
   const [ws,sc,rk]=cands[i],rf=ROOF_PALETTES[rk]
   let score=hash(seed,i*17+3)*4
   if(intent&&sc.group===intent)score-=18
   for(const nb of near){
    const d=hypot(nb.x-(b.x||0),nb.z-(b.z||0)),wt=d<14?1.6:d<24?1.15:.75
    if(nb.wallStyle===ws&&nb.colorGroup===sc.group)score+=160*wt
    if(nb.colorGroup===sc.group)score+=80*wt
    if(nb.wallStyle===ws)score+=48*wt
    if(nb.roofKey===rk)score+=34*wt
    if(nb.roofStyle===rf.style)score+=12*wt
   }
   if(score<bestScore){bestScore=score;best=cands[i]}
  }
  const look=makeLook(b,best[0],best[1],best[2])
  map.set(b,look);assigned.push(look)
 }
 lookCache.set(place,map)
 return map
}
export function buildingLook(place,bldg){
 const map=planLooks(place)
 if(map&&map.has(bldg))return map.get(bldg)
 const seed=hashSeed(bldg),cands=typeCandidates(bldg.type),intent=paintIntent(bldg.paint)
 const pick=(intent&&cands.find(([,sc])=>sc.group===intent))||cands[seed%cands.length]
 return makeLook(bldg,pick[0],pick[1],pick[2])
}

// Cheap 1..3-material stand-in for distant rendering (keeps far draws <= 4).
export function distantBuilding(b,bldg,y=0,place=null){
 const sp=buildingSpec(bldg),m=b.at(bldg.x,y,bldg.z,bldg.a||0)
 const {w,d,h}=sp,X=w/2,Z=d/2,seed=hashSeed(bldg),ridge=roofPitch(bldg,sp,seed)
 const look=buildingLook(place,bldg)
 const wallMat=look.wallStyle==='plaster'?'lime':look.wallStyle==='brick'?'brick':'oak'
 const wallCol=bldg.type==='tent'||bldg.type==='bigtent'?0xd4c6a5:look.wallCol
 const roofMat=bldg.type==='tent'||bldg.type==='bigtent'?'oak':look.roof.mat
 const roofCol=bldg.type==='tent'||bldg.type==='bigtent'?0xcfc2a3:look.roof.col
 if(sp.tower){
  for(const fx of sides)for(const fz of sides)m.box('oak',0x7a5c3d,fx*(X-.25),0,fz*(Z-.25),.3,h,.3,.8)
  m.box('oak',wallCol,0,h,0,w,2.2,d,.9)
  m.face(roofMat,roofCol,[-X-.3,h+2.2,Z+.3],[X+.3,h+2.2,Z+.3],[0,h+2.2+ridge,0])
  m.face(roofMat,roofCol,[X+.3,h+2.2,-Z-.3],[-X-.3,h+2.2,-Z-.3],[0,h+2.2+ridge,0])
  m.face(roofMat,roofCol,[X+.3,h+2.2,Z+.3],[X+.3,h+2.2,-Z-.3],[0,h+2.2+ridge,0])
  m.face(roofMat,roofCol,[-X-.3,h+2.2,-Z-.3],[-X-.3,h+2.2,Z+.3],[0,h+2.2+ridge,0])
  return
 }
 if(!sp.shore)m.box('rock',STONE_TONES[seed%4],0,-.8,0,w+.24,1.22,d+.24,.84)
 m.box(wallMat,wallCol,0,sp.shore?-.8:.36,0,w,h-(sp.shore?-.8:.36),d,.88)
 m.box('oak',look.trim,0,h-.12,0,w+.16,.14,d+.16,.92)
 // Gable ends + pitched roof (boardwood/slate -> snow in winter).
 const fg=d>w||['chapel','school','boathouse','netshed','privy'].includes(bldg.type)
 const rm=fg?m.at(0,0,0,PI/2):m,rX=fg?Z:X,rZ=fg?X:Z
 for(const f of sides){
  const g=rm.at(0,0,0,f*PI/2)
  g.face(wallMat,wallCol,[-rZ,h,rX],[rZ,h,rX],[0,h+ridge,rX],undefined,.9)
  const z0=f*(rZ+.35),y0=h-.15
  if(f>0)rm.face(roofMat,roofCol,[-rX-.3,y0,z0],[rX+.3,y0,z0],[rX+.3,h+ridge,0],[-rX-.3,h+ridge,0],.88)
  else rm.face(roofMat,roofCol,[rX+.3,y0,z0],[-rX-.3,y0,z0],[-rX-.3,h+ridge,0],[rX+.3,h+ridge,0],.88)
 }
 if(!['barn','privy','cellar','henhouse','tent','bigtent','leanto'].includes(bldg.type)){
  m.panel('lit',0xe5c78f,-X*.45,h*.36,Z+.04,.7,.9)
  if(w>5)m.panel('lit',0xe5c78f,X*.45,h*.36,Z+.04,.7,.9)
 }
 if(bldg.type==='chapel'){
  const by0=h+ridge*.65,bh=ridge*.35+2.6,top=by0+bh,bz=Z*.42
  m.box(wallMat,wallCol,0,by0,bz,1.55,bh,1.55,.9)
  m.face(roofMat,roofCol,[-.85,top,.85+bz],[.85,top,.85+bz],[0,top+2.6,bz])
  m.face(roofMat,roofCol,[.85,top,-.85+bz],[-.85,top,-.85+bz],[0,top+2.6,bz])
 }
}

// --- Architectural primitives ---

// Stone or crib foundation skirting down -1.2m so nothing floats on slopes.
function foundation(m,w,d,mode='stone',seed=1,door=0){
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
  m.box('oak',0x5a4633,0,-.1,0,w+.06,.16,d+.06,.7)
  return
 }
 // Continuous laid fieldstone footing rising visibly to a bevelled water-table
 // sill. It runs under the walls and nowhere else: whoever is indoors stands on
 // the boards, and the doorway is left open.
 const out=door?.07:0,tk=door?.32:.38
 const runs=[[0,-Z-out,w+.28+out*2,0],[X+out,0,0,d+.28+out*2],[-X-out,0,0,d+.28+out*2]],half=(w+.28+out*2)/2,leaf=door/2+.06
 if(door)for(const f of sides)runs.push([f*(half+leaf)/2,Z+out,half-leaf,0])
 else runs.push([0,Z,w+.28,0])
 for(const [x,z,W,D] of runs)m.box('rock',STONE_TONES[seed%4],x,-1.25,z,W||tk,1.59,D||tk,.84)
 if(door)m.box('rock',STONE_TONES[(seed+2)%4],0,-1.25,Z+out,leaf*2,1.31,tk,.84)
 // Projecting corner quoins and stone water-table cap
 for(const fx of sides)for(const fz of sides)m.box('rock',STONE_TONES[(seed+1)%4],fx*(X+.08),-.25,fz*(Z+.08),.34,.62,.34,.9)
 for(const [x,z,W,D] of runs)m.box('rock',0x9a9182,x+(D?Math.sign(x)*.05:0),.31,z+(W?Math.sign(z)*.05:0),W?W+.06:.34,.08,D?D+.06:.34,.92)
}

// Multi-pane framed window with sill, lintel, mullions, optional shutters and night glow.
const BOX_BLOOMS=[0xb4585c,0xd6ae46,0x7d6b9c,0xe8dfd0,0xb55742]
function windowAt(at,x,y,z,w,h,{trim=0x523b29,shutter=null,lit=true,open=false,lancet=false,flowerBox=false,seed=0}={}){
 const pane=open?'clearPane':(lit?'lit':'pane')
 const col=pane==='lit'?0xf0c988:0x6d848d
 // Deep recessed window reveal: projecting sill, apron, drip hood, deep side casings & shadowed jambs.
 at.box('oak',trim,x,y-.09,z+.06,w+.28,.095,.24,.9)
 at.box('oak',trim,x,y-.15,z+.04,w+.16,.06,.12,.8)
 at.box('oak',trim,x,y+h,z+.06,w+.3,.11,.22,.94)
 at.box('oak',trim,x,y+h+.09,z+.09,w+.34,.055,.12,.78)
 for(const f of sides)at.box('oak',trim,x+f*(w/2+.055),y,z+.02,.105,h,.2,.86)
 if(!open)at.box('oak',0x2a241e,x,y,z-.075,w+.02,h+.02,.05,.4)
 // Recessed glazing (front and back if open so visible from inside)
 at.panel(pane,col,x,y,z-.045,w,h)
 if(open)at.at(0,0,0,PI).panel(pane,col,-x,y,-z+.045,w,h)
 if(flowerBox){
  at.box('oak',trim,x,y-.26,z+.14,w+.12,.17,.2,.86)
  at.box('green',0x466830,x,y-.11,z+.14,w+.06,.11,.15,.92)
  const bc=BOX_BLOOMS[abs(seed)%BOX_BLOOMS.length],bc2=BOX_BLOOMS[(abs(seed)+2)%BOX_BLOOMS.length]
  for(let i=-2;i<=2;i++){
   const fx=x+i*w*.18,col=(i&1)?bc2:bc
   at.box('green',0x527538,fx,y-.06,z+.15,.09,.07,.09,.9)
   at.box('oak',col,fx-.02,y-.015,z+.17,.045,.040,.045,.96)
   at.box('oak',col,fx+.025,y-.025,z+.15,.042,.038,.042,.94)
  }
 }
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
 // Jambs, lintel, stone threshold & exterior doorstep when porchless
 for(const f of sides)m.box('oak',trim,f*(dw/2+.055),y0,Z,.12,dh,.3,.85)
 m.box('oak',trim,0,y0+dh,Z,dw+.28,.13,.32,.9)
 m.box('rock',0x9c9486,0,0,Z+.1,dw+.42,.09,.4,.86)
 if(!sp.porch){
  m.box('rock',0x898174,0,-.45,Z+.36,dw+.52,.49,.48,.82)
  m.box('oak',0x7a5b3c,0,.03,Z+.14,dw+.2,.05,.24,.88)
 }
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
 // What is left of a band at this height once the doorways are taken out of it.
 const beside=(wide,y)=>holes.filter(o=>o.kind==='door'&&y<o.y1).reduce((runs,o)=>runs.flatMap(([p,q])=>[[p,min(q,o.at-o.w/2)],[max(p,o.at+o.w/2),q]].filter(([u,v])=>v-u>.02)),[[-wide/2,wide/2]])
 if(stoneBase>0){
  // Fieldstone lower wall around doorways, kept proud outside so interior wainscot stays clean.
  const sd=opts.open?depth+.04:depth,st=opts.open?.2:.28
  let runs=[[-L/2,L/2]]
  for(const o of holes)if(o.y0<stoneBase)runs=runs.flatMap(([p,q])=>[[p,min(q,o.at-o.w/2)],[max(p,o.at+o.w/2),q]].filter(([u,v])=>v-u>.08))
  for(const [p,q] of runs)at.box('rock',STONE_TONES[seed%4],(p+q)/2,0,sd,q-p,stoneBase,st,.85)
  for(const o of holes)if(o.y0<stoneBase&&o.y0>.25)at.box('rock',STONE_TONES[seed%4],o.at,0,sd,o.w+.04,o.y0,st,.85)
 }
 if(style==='brick'){
  const rows=max(5,round((h-yStart)/.48)),sh=(h-yStart)/rows
  for(let j=0;j<rows;j++){
   const y=yStart+j*sh,k=.88+.10*hash(j,seed)
   let runs=[[-L/2,L/2]]
   for(const o of holes)if(y+sh*.5>o.y0&&y+sh*.5<o.y1){
    runs=runs.flatMap(([p,q])=>[[p,min(q,o.at-o.w/2)],[max(p,o.at+o.w/2),q]].filter(([u,v])=>v-u>.06))
   }
   for(const [p,q] of runs)at.box('brick',wallCol,(p+q)/2,y,depth,q-p,sh+.01,.24,k)
  }
  // Dressed stone water-table, cornice frieze & corner quoins
  if(yStart>0)for(const [p,q] of beside(L+.14,yStart))at.box('rock',0xa39b8d,(p+q)/2,yStart-.02,depth+.04,q-p,.1,.28,.9)
  at.box('oak',trim,0,h-.14,depth+.04,L+.14,.16,.28,.9)
  const qn=max(4,round((h-yStart)/.42))
  for(const f of sides)for(let j=0;j<qn;j++){
   const y=yStart+j*(h-yStart)/qn,qw=j%2?.26:.18
   at.box('rock',STONE_TONES[(j+seed)%4],f*(L/2-qw/2+.05),y,depth+.035,qw,(h-yStart)/qn-.01,.26,.9)
  }
  return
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
     const damp=y<yStart+.9?.82+.18*(y-yStart)/.9:1,eave=y>h-.42?.90:1
     for(const [u,v,bi] of plankRuns(p,q,j,seed)){
      const bc=boardTone(tints[(j*3+bi*5+seed)%tints.length],(.86+.24*hash(j*19+bi*7,seed))*damp*eave,(hash(j*41+bi*13,seed)-.5)*2.2)
      at.box('oak',bc,(u+v)/2,y-step*.46,depth,v-u,step*.86,.24,.78+.18*hash(j*17+bi*3,seed))
     }
     // Recessed lime chinking line
     at.box('lime',0xc9beaa,(p+q)/2,y-step*.5,depth,max(.05,q-p-.04),step*.16,.2,.68+.08*hash(j,seed))
    }
   }
  }
  return
 }
 if(style==='plaster'){
  // Limewashed plaster panels framed by exposed dark timber posts, sill, plate & corner braces.
  const rows=max(4,round((h-yStart)/.55)),sh=(h-yStart)/rows
  for(let j=0;j<rows;j++){
   const y=yStart+j*sh,k=.88+.10*hash(j,seed)
   let runs=[[-L/2,L/2]]
   for(const o of holes)if(y+sh*.5>o.y0&&y+sh*.5<o.y1){
    runs=runs.flatMap(([p,q])=>[[p,min(q,o.at-o.w/2)],[max(p,o.at+o.w/2),q]].filter(([u,v])=>v-u>.06))
   }
   for(const [p,q] of runs)at.box('lime',wallCol,(p+q)/2,y,depth,q-p,sh+.01,.21,k)
  }
  // Exposed timber frame: sill, top plate, corner posts, intermediate bays & corner braces.
  if(yStart>0)for(const [p,q] of beside(L+.1,yStart))at.box('oak',trim,(p+q)/2,yStart-.02,depth+.035,q-p,.11,.26,.86)
  at.box('oak',trim,0,h-.14,depth+.035,L+.1,.15,.26,.9)
  for(const f of sides){
   at.box('oak',trim,f*(L/2+.02),yStart,depth+.03,.18,h-yStart,.26,.88)
   const bx=f*(L/2-.48)
   if(!holes.some(o=>abs(o.at-bx)<o.w/2+.35&&o.y1>h-.85)){
    at.beam('oak',trim,[f*(L/2-.04),h-.74,depth+.1],[bx,h-.12,depth+.1],.09,.07)
   }
  }
  if(L>=4.8){
   const nb=max(2,round(L/2.6))
   for(let i=1;i<nb;i++){
    const px=-L/2+i*L/nb
    if(!holes.some(o=>abs(o.at-px)<o.w/2+.22))at.box('oak',trim,px,yStart,depth+.025,.12,h-yStart,.24,.84)
   }
  }
  return
 }
 if(style==='batten'){
  const n=max(6,round(L/.38)),bw=L/n
  for(let i=0;i<n;i++){
   const x=-L/2+(i+.5)*bw,sh=.74+.26*hash(i,seed)
   const c=boardTone(tints[(i*5+seed)%tints.length],.85+.28*hash(i*17+3,seed),(hash(i*31+9,seed)-.5)*2.2)
   let segs=[[yStart,h]]
   for(const o of holes)if(x+bw*.45>o.at-o.w/2&&x-bw*.45<o.at+o.w/2){
    segs=segs.flatMap(([u,v])=>[[u,min(v,o.y0)],[max(u,o.y1),v]].filter(([a,b])=>b-a>.06))
   }
   for(const [u,v] of segs){
    const cut=yStart+.72
    if(u<cut&&v>cut+.4){
     const wc=boardTone(c,.85,-.35)
     at.box('oak',wc,x,u,depth,bw-.01,cut-u,.2,.84*sh)
     at.box('oak',c,x,cut,depth,bw-.01,v-cut,.2,.92*sh)
    }else{
     at.box('oak',c,x,u,depth,bw-.01,v-u,.2,.92*sh)
    }
    // Raised vertical batten strip on seam
    if(i>0)at.box('oak',boardTone(c,.92,0),x-bw/2,u,depth+.11,.055,v-u,.035,sh*.95)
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
  const damp=y<yStart+.85?.84+.16*(y-yStart)/.85:1,eave=y>h-.40?.91:1
  for(const [p,q] of runs){
   for(const [u,v,bi] of plankRuns(p,q,j,seed)){
    const bc=boardTone(tints[(j*3+bi*5+seed)%tints.length],(.88+.22*hash(j*23+bi*11,seed))*damp*eave,(hash(j*43+bi*7,seed)-.5)*2)
    const bk=k*(.88+.18*hash(j*13+bi*5,seed))
    at.box('oak',bc,(u+v)/2,y,depth,v-u,sh+.012,.22,bk)
    at.face('oak',bc,[u,y,depth+.135],[v,y,depth+.135],[v,y+sh,depth+.105],[u,y+sh,depth+.105],bk)
    at.face('oak',bc,[u,y-.012,depth+.105],[v,y-.012,depth+.105],[v,y,depth+.135],[u,y,depth+.135],bk*.52)
   }
  }
 }
 if(yStart>0)for(const [p,q] of beside(L+.12,yStart))at.box('oak',trim,(p+q)/2,yStart-.02,depth+.04,q-p,.09,.28,.88)
 at.box('oak',trim,0,h-.14,depth+.04,L+.12,.15,.28,.92)
 for(const f of sides)at.box('oak',trim,f*(L/2+.03),yStart,depth+.03,.19,h-yStart,.27,.9)
}

// Fill triangular gable end (at local +X and -X when ridge runs along X).
function buildGables(m,w,d,h,ridge,style,opts){
 const X=w/2,Z=d/2,{tints,wallCol,trim,seed=1,gambrel=false}=opts,R=ridge+.06
 const halfAt=y=>{
  const t=max(0,min(1,(y-h)/max(.01,R)))
  if(gambrel)return t<.52?(Z+.06)*(1-t*.72):(Z+.06)*.625*(1-(t-.52)/.48)
  return (Z+.06)*(1-t)
 }
 for(const f of sides){
  const at=m.at(0,0,0,f*PI/2)
  // Solid interior gable backing seals rake & corner joints against sky and tree branches.
  const backMat=style==='plaster'?'lime':style==='brick'?'brick':'oak'
  const backCol=style==='plaster'||style==='brick'?wallCol:(tints?tints[0]:wallCol)
  if(gambrel){
   const zm=Z*.625+.04,ym=h+R*.52
   at.face(backMat,backCol,[Z+.06,h-.04,X-.08],[-Z-.06,h-.04,X-.08],[-zm,ym,X-.08],[zm,ym,X-.08],.64)
   at.face(backMat,backCol,[zm,ym,X-.08],[-zm,ym,X-.08],[0,h+R,X-.08],undefined,.64)
  }else{
   at.face(backMat,backCol,[Z+.06,h-.04,X-.08],[-Z-.06,h-.04,X-.08],[0,h+R,X-.08],undefined,.64)
  }
  if(style==='log'){
   const r=.13,n=max(3,ceil(R/(r*1.82)))
   for(let j=0;j<n;j++){
    const y=h+(j+.5)*R/n,hw=halfAt(y)
    if(hw<.14)break
    log(at,[-hw,y,X],[hw,y,X],r,{tint:tints[(j+seed)%tints.length],sides:7})
   }
  }else if(style==='batten'||style==='squared'){
   const n=max(6,round(d/.42)),bw=d/n
   for(let i=0;i<n;i++){
    const x=-Z+(i+.5)*bw,frac=max(0,1-abs(x)/(Z+.04))
    const gh=gambrel?(abs(x)<Z*.625?R*(.52+.48*(1-abs(x)/(Z*.625))):R*.52*(1-(abs(x)-Z*.625)/(Z*.375))):R*frac
    if(gh<.02)continue
    const c=tints[(i*3+seed)%tints.length]
    at.box('oak',c,x,h,X,bw-.008,gh+.04,.2,.85+.12*hash(i,seed))
    if(style==='batten'&&i>0)at.box('oak',c,x-bw/2,h,X+.11,.05,gh,.03,.82)
   }
  }else if(style==='plaster'||style==='brick'){
   const mat=style==='brick'?'brick':'lime',rows=max(4,round(R/.38))
   for(let j=0;j<rows;j++){
    const y0=h+j*R/rows,y1=h+(j+1)*R/rows,a=halfAt(y0),b=halfAt(y1)
    if(a<.04)break
    const k=.88+.10*hash(j,seed+f)
    at.face(mat,wallCol,[-a,y0,X+.11],[a,y0,X+.11],[b,y1,X+.11],[-b,y1,X+.11],k)
   }
   if(style==='plaster'){
    at.box('oak',trim,0,h-.04,X+.05,d+.08,.12,.2,.88)
    at.box('oak',trim,0,h,X+.09,.12,ridge-.04,.08,.86)
    if(d>=4.2&&ridge>=1.2){
     for(const s of sides)at.beam('oak',trim,[0,h+.08,X+.1],[s*Z*.48,h+ridge*.46,X+.1],.09,.07)
    }
   }
  }else{
   const rows=max(5,round(R/.22))
   for(let j=0;j<rows;j++){
    const y0=h+j*R/rows,y1=h+(j+1)*R/rows,a=halfAt(y0),b=halfAt(y1)
    if(a<.04)break
    const k=.82+.18*hash(j,seed+f),cc=tints[(j*3+seed+f)%tints.length]
    at.face('oak',cc,[-a,y0,X+.12],[a,y0,X+.12],[b,y1,X+.09],[-b,y1,X+.09],k)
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
function buildRoof(m,w,d,h,ridge,roofStyle,{seed=1,trim=0x4f3826,over=.42,eave=.46,gambrel=false,ladder=false,roof=null,gutters=false}={}){
 const X=w/2,Z=d/2,slope=ridge/max(.1,Z),E=Z+eave,ey=h-eave*slope+.02
 const mat=roof?.mat||(roofStyle==='tin'?'slate':roofStyle==='sod'?'rock':'boardwood')
 const tones=roof?.tones||(roofStyle==='tin'?TIN_TONES:roofStyle==='bark'?BARK_TONES:roofStyle==='sod'?ROOF_PALETTES.sod.tones:SHINGLE_TONES)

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
   drawSlope(f,zm,ym,0,h+ridge+.02)
  }else{
   drawSlope(f,E,ey,0,h+ridge+.02)
  }
  // Eave fascia & interior wall-plate seal closing the wall-to-roof corner seam
  m.box('oak',0x5c4734,0,h-.06,f*(Z-.04),w+.06,.14+.09*slope,.22,.64)
  if(gutters){
   // Painted tin eave trough + corner downspout
   m.box('plain',0x3d4042,0,ey-.06,f*(E+.02),w+over*2,.065,.085,.78)
   if(f>0){
    const dx=(seed%2?1:-1)*(X-.12)
    m.beam('plain',0x3d4042,[dx,ey-.05,E+.02],[dx,ey-.22,Z+.13],.045)
    m.round('plain',0x3d4042,dx,.02,Z+.13,.032,max(.5,ey-.24),.032,6)
   }
  }
 }
 // Ridge cap
 m.box(mat,roofStyle==='tin'?tones[2%tones.length]:trim,0,h+ridge,0,w+over*2+.06,.1,.26,.9)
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
function addChimney(kit,m,b,sp,{x,z,kind='pipe',always=false,roofY=null}){
 const top=sp.h+sp.ridge+1.05,ry=roofY??(sp.h+sp.ridge*.4)
 const base=sp.open?max(sp.h-.08,ry-.1):sp.h*.4
 if(kind==='stone'){
  m.box('rock',0x9e9588,x,base,z,.95,max(.4,top-base),.9,.82)
  m.box('rock',0x857c70,x,top-.06,z,1.12,.14,1.06,.9)
  m.box('plain',0x181310,x,top+.06,z,.55,.04,.55,.5)
 }else if(kind==='brick'){
  m.box('brick',0x964536,x,base,z,.68,max(.4,top-base),.68,.86)
  m.box('brick',0x80392c,x,top-.05,z,.82,.12,.82,.92)
  m.box('plain',0x181310,x,top+.05,z,.4,.04,.4,.5)
 }else{
  // Sheet-iron stovepipe with roof flashing collar, wire stays and conical rain cap
  const pb=sp.open?max(sp.h-.08,ry-.08):sp.h*.65
  m.round('plain',0x2c2a28,x,pb,z,.105,max(.4,top-pb),.095,8)
  m.round('plain',0x3d3a37,x,ry-.02,z,.21,.16,.13,8)
  for(const f of sides)m.round('plain',iron,x+f*.087,top-.01,z,.012,.1,.012,5)
  m.round('plain',0x242220,x,top+.08,z,.21,.11,.02,8)
  for(const fx of sides)m.beam('plain',iron,[x,top-.35,z],[x+fx*.85,ry+.06,z+.25],.012)
 }
 const pt=m.point(x,top+.09,z)
 kit.chimneys.push({buildingId:b.id,always,x:pt[0],y:pt[1],z:pt[2],r:b.type==='mill'||b.type==='smithy'?.88:kind==='pipe'?.34:.46})
}

// Front porch/veranda with plank deck, steps, chamfered posts, knee braces, rail, awning roof & lantern.
function addPorch(kit,m,b,sp,{trim=0x523b29,roofStyle='shingle',roof=null,rail=true,seed=1,porchD}){
 const w=sp.w,X=w/2,Z=sp.d/2,P=porchD??sp.porch
 if(P<=0)return
 const deckY=.08,eaveY=min(sp.h-.18,2.45)
 // Planked porch deck on stone perimeter skirting down -1.15m so porches never float on slopes
 m.box('rock',0x999082,0,-1.15,Z+P-.18,w+.06,1.18,.26,.76)
 for(const f of sides)m.box('rock',0x91887a,f*(X-.06),-1.15,Z+P/2,.24,1.18,P+.06,.78)
 const planks=max(8,round(w/.26))
 for(let i=0;i<planks;i++){
  m.box('boardwood',LOG_TINTS[1][(i+seed)%4],-X+(i+.5)*w/planks,deckY-.06,Z+P/2,w/planks-.012,.06,P,.84)
 }
 // Front steps aligned with doorway on solid stone step plinth
 const sw=max(1.5,sp.door+.25)
 m.box('rock',0x8d8578,0,-1.15,Z+P+.48,sw+.12,1.06,.74,.78)
 m.box('boardwood',0x8d8376,0,deckY-.08,Z+P+.32,sw,.07,.38,.86)
 m.box('boardwood',0x80776b,0,-.12,Z+P+.64,sw,.07,.36,.82)
 for(const f of sides)m.beam('oak',trim,[f*(sw/2-.06),deckY-.05,Z+P],[f*(sw/2-.06),-.32,Z+P+.82],.07,.16)
 // Porch posts grounded down into stone footing & diagonal knee braces
 const gap=max(.85,sp.door/2+.2)
 const xs=w>6.8?[-X+.16,-gap,gap,X-.16]:[-X+.16,X-.16]
 for(const px of xs){
  m.box('oak',trim,px,-1.15,Z+P-.12,.13,eaveY+1.15,.13,.88)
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
 const rMat=roof?.mat==='slate'?'slate':'boardwood'
 const rCol=roof?.col??(roofStyle==='tin'?TIN_TONES[1]:SHINGLE_TONES[seed%SHINGLE_TONES.length])
 const a=[-X-.32,eaveY+.02,Z+P+.32],c=[X+.32,eaveY+.02,Z+P+.32],e=[-X-.32,min(sp.h+.06,eaveY+.62),Z-.02],g=[X+.32,min(sp.h+.06,eaveY+.62),Z-.02]
 m.face(rMat,rCol,a,c,g,e,.88)
 m.face('oak',0x5c4734,e,g,c,a,.62)
 // Porch lantern + warm night point light (glow >= 3.2 writes into the night lampfield)
 const lx=min(X-.5,sp.door/2+.55)
 m.lamp(lx,eaveY-.12,Z+P-.22,.65,{glow:3.6})
 const lp=m.point(lx,eaveY-.35,Z+P-.22)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb066,power:10,on:g=>(g.day??1)<.75})
}

// Exterior wrought-iron bracket lantern beside the front doorway of porchless inhabited buildings.
function addDoorLantern(kit,m,sp){
 const lx=min(sp.w/2-.42,sp.door/2+.44),ly=min(sp.h-.34,2.16),lz=sp.d/2
 m.beam('plain',iron,[lx,ly,lz],[lx,ly,lz+.36],.032)
 m.beam('plain',iron,[lx,ly-.26,lz],[lx,ly,lz+.26],.022)
 m.lamp(lx,ly-.04,lz+.33,.62,{glow:3.5})
 const lp=m.point(lx,ly-.32,lz+.33)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb066,power:9.5,on:g=>(g.day??1)<.75})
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

// Exterior wooden notice board beside civic building doors (geometric pinned bills, no text).
function addNoticeBoard(m,sp,trim,seed){
 const side=seed%2?1:-1,x=side*min(sp.w/2-.58,sp.door/2+.72),y=1.18,z=sp.d/2+.13
 m.box('oak',trim,x,y,z,.74,.62,.05,.86)
 m.box('oak',0x463222,x,y+.05,z+.024,.62,.5,.02,.76)
 for(const [dx,dy,w,h,c] of [[-.15,.22,.2,.24,0xf0e6ce],[.13,.24,.18,.2,0xe6d4ab],[-.02,.04,.22,.16,0xebe2ce]]){
  m.box('lime',c,x+dx,y+dy,z+.038,w,h,.008,.95)
  for(let k=0;k<3;k++)m.box('plain',0x3a322a,x+dx,y+dy+h*.22+k*h*.22,z+.043,w*.7,.012,.004,.8)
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
  // In front two rafters off the corner posts carry the ridge: a middle pole
  // would stand in the doorway.
  for(const f of sides)log(m,[f*X,sw,Z],[0,h+sp.ridge,Z],.042,{tint:LOG_TINTS[0][0],sides:6})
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
 furnishRoom(kit,m,b,sp,{seed,look:null,ridge:sp.ridge,frontGable:false,gambrel:false,holes:{},place:kit.site?.settle,hearth:null})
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
 furnishRoom(kit,m,b,sp,{seed,look:null,ridge:sp.ridge,frontGable:false,gambrel:false,holes:{},place:kit.site?.settle,hearth:null})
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
 m.lamp(0,ry-.15,0,.65,{glow:3.6})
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
 m.lamp(0,h-.15,0,.7,{glow:3.8})
 const lp=m.point(0,h-.4,0)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb86b,power:10,on:g=>(g.day??1)<.75})
 furnishRoom(kit,m,b,sp,{seed,look:null,ridge:sp.ridge,frontGable:false,gambrel:false,holes:{},place:kit.site?.settle,hearth:null})
}

function drawCellar(kit,m,b,sp,v,seed){
 const {w,d,h,ridge}=sp,X=w/2,Z=d/2
 // Earth-bermed stone vault with mossy sod roof and heavy timber bulkhead door
 foundation(m,w,d,'stone',seed,sp.open?sp.door:0)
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
 if(sp.open)furnishRoom(kit,m,b,sp,{seed,look:null,ridge:sp.ridge,frontGable:false,gambrel:false,holes:{},place:kit.site?.settle,hearth:null})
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

 // Pick neighbour-distinct wall style, colours, roof palette, and signature type details.
 const look=buildingLook(kit.site?.settle,b)
 const {wallStyle,roofStyle,roof,tints,wallCol,trim,doorCol}=look
 let stoneBase=0,gambrel=false,hasChimney=false,chimneyKind='pipe',chimneyAlways=false,roofLadder=false,sideLeanto=false,belfry=false,falseFront=false,waterwheel=false,cupola=false,bayWindow=false,litWin=true

 switch(b.type){
  case 'cabin':hasChimney=true;chimneyKind=v===0?'stone':'pipe';roofLadder=v===1;sideLeanto=v===1;break
  case 'house':stoneBase=v===2?.65:0;hasChimney=true;chimneyKind=v===1?'brick':'stone';roofLadder=v===2;break
  case 'store':falseFront=v===0;hasChimney=true;chimneyKind='pipe';break
  case 'chapel':stoneBase=v===2?.75:0;belfry=true;hasChimney=true;chimneyKind='pipe';break
  case 'school':belfry=v!==1;hasChimney=true;chimneyKind='pipe';break
  case 'smithy':stoneBase=v===0?.95:0;hasChimney=true;chimneyKind=v===2?'brick':'stone';chimneyAlways=true;sideLeanto=v===1;break
  case 'barn':gambrel=v===0;cupola=v>0;litWin=false;stoneBase=v===1?.7:0;break
  case 'stable':litWin=false;cupola=v===2;break
  case 'boathouse':litWin=true;break
  case 'netshed':litWin=false;break
  case 'smokehouse':stoneBase=v===1?.85:0;hasChimney=true;chimneyKind='pipe';chimneyAlways=true;litWin=false;cupola=v<2;break
  case 'icehouse':cupola=v===0;litWin=false;stoneBase=v===2?.6:0;break
  case 'mill':stoneBase=v!==1?1.0:0;waterwheel=v===0;hasChimney=v===1;chimneyKind='brick';chimneyAlways=v===1;break
  case 'inn':hasChimney=true;chimneyKind=v===1?'stone':'brick';roofLadder=v===0;break
  case 'bunkhouse':hasChimney=true;chimneyKind='pipe';roofLadder=v===2;break
  case 'cookhouse':hasChimney=true;chimneyKind=v===0?'brick':'pipe';chimneyAlways=true;cupola=v===1;break
  case 'sugarshack':hasChimney=true;chimneyKind='pipe';chimneyAlways=true;cupola=true;sideLeanto=v>0;break
  case 'henhouse':case 'privy':litWin=false;break
  case 'hut':hasChimney=true;chimneyKind='pipe';break
  case 'depot':litWin=true;break
  case 'station':bayWindow=v===0;hasChimney=true;chimneyKind=v===0?'brick':'pipe';break
 }
 if(!sp.shore&&!['privy','henhouse'].includes(b.type))stoneBase=max(stoneBase,wallStyle==='plaster'?.52:.36)

 // 1. Foundation
 foundation(m,w,d,sp.shore?'crib':(b.type==='privy'||b.type==='henhouse'?'piers':'stone'),seed,sp.open?sp.door:0)

 // 2. Window & doorway layout
 const dh=min(2.22,h-.24),y0=open?.08:.04
 const frontHoles=[{at:0,w:sp.door,y0,y1:y0+dh,kind:'door'}]
 const backHoles=[],leftHoles=[],rightHoles=[]
 if(b.type==='boathouse'&&open)backHoles.push({at:0,w:w-.8,y0,y1:min(2.5,h-.25),kind:'door'})
 const hasWin=!['barn','icehouse','smokehouse','privy','henhouse'].includes(b.type)
 const winW=b.type==='store'?.16*w:b.type==='chapel'?.72:.86
 const winH=b.type==='store'?1.42:b.type==='chapel'?1.45:1.12
 const winY=b.type==='store'?.78:.92
 const shutter=((wallStyle==='clapboard'||wallStyle==='plaster')&&['house','inn','cabin','school'].includes(b.type))?doorCol:null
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
  if(!backHoles.length&&w>=4.8&&!(open&&['store','school','chapel','inn'].includes(b.type)))backHoles.push({at:0,w:min(.95,winW),y0:winY,y1:winY+winH,kind:'window'})
 }

 // 3. Four walls + windows
 const wOpts={tints,wallCol,trim,seed,stoneBase,open,atticWindow:b.type==='inn'||b.type==='house',lit:litWin}
 buildWall(m,w,h,Z,wallStyle,{...wOpts,holes:frontHoles})
 buildWall(m.at(0,0,0,PI),w,h,Z,wallStyle,{...wOpts,holes:backHoles})
 buildWall(m.at(0,0,0,-PI/2),d,h,X,wallStyle,{...wOpts,holes:leftHoles})
 buildWall(m.at(0,0,0,PI/2),d,h,X,wallStyle,{...wOpts,holes:rightHoles})

 const hasFlowerBox=['house','inn','cabin','school','cookhouse'].includes(b.type)
 const drawWindows=(at,holes,dep,front=false)=>{
  for(const o of holes)if(o.kind==='window'){
   windowAt(at,o.at,o.y0,dep+.08,o.w,o.y1-o.y0,{trim,shutter,lit:litWin,open,lancet:b.type==='chapel',flowerBox:front&&hasFlowerBox,seed:seed+round(o.at*7)})
  }
 }
 drawWindows(m,frontHoles,Z,true)
 drawWindows(m.at(0,0,0,PI),backHoles,Z)
 drawWindows(m.at(0,0,0,-PI/2),leftHoles,X)
 drawWindows(m.at(0,0,0,PI/2),rightHoles,X)

 // 4. Door (swinging if open:true, recessed panelled if closed)
 buildDoor(kit,m,b,sp,{trim,doorCol,Z,open})

 // 5. Gables & roof (front-gable when deeper than wide or chapel/school/boathouse/false-front)
 const frontGable=gableFront(b)
 const rm=frontGable?m.at(0,0,0,PI/2):m,rw=frontGable?d:w,rd=frontGable?w:d
 buildGables(rm,rw,rd,h,ridge,wallStyle,{...wOpts,gambrel})
 const hasGutters=['house','inn','store','chapel','school','station','depot','cookhouse'].includes(b.type)
 buildRoof(rm,rw,rd,h,ridge,roofStyle,{seed,trim,gambrel,ladder:roofLadder,roof,gutters:hasGutters})
 if(b.type==='chapel'&&open){
  // Exterior stained-glass chancel lancet surround matching the inside window
  const bw=m.at(0,0,0,PI),sw=min(1.5,w*.24),sh=min(1.75,h-1.65)
  windowAt(bw,0,1.45,Z+.08,sw,sh,{trim,lit:true,open:false,lancet:true,seed})
 }

 // 6. Signature type features
 if(falseFront){
  // Western/northern Ontario false-front facade rising above the roof
  const fh=ridge*.82
  m.box(wallStyle==='plaster'?'lime':'oak',wallCol,0,h,Z+.05,w+.12,fh,.22,.9)
  m.box('oak',trim,0,h+fh,Z+.12,w+.32,.18,.32,.95)
  m.box('oak',trim,0,h+fh-.22,Z+.14,w+.18,.08,.24,.88)
 }
 if(belfry){
  // Roof belfry / mission steeple seated into the front-gable ridge slope with substantial
  // corner posts, upper cornice entablature, and slatted timber louvres on all four faces.
  const isCh=b.type==='chapel'
  const bx=0,bz=Z*.42,baseY=h+ridge*.62,by=h+ridge+.32,bw=isCh?1.64:1.24,bh=isCh?2.18:1.38
  const wMat=wallStyle==='plaster'?'lime':'oak'
  // Solid lower belfry base rising from the ridge + moulded water-table sill
  m.box(wMat,wallCol,bx,baseY,bz,bw,by-baseY+.10,bw,.86)
  m.box('oak',trim,bx,by-.06,bz,bw+.22,.14,bw+.22,.92)
  // Substantial corner posts with moulded plinth bases and upper frieze capitals
  const pW=isCh?.24:.18,apronH=isCh?.34:.22,friezeH=isCh?.28:.20
  m.box(wMat,wallCol,bx,by+.04,bz,bw-.06,apronH,bw-.06,.86)
  m.box('oak',trim,bx,by+apronH,bz,bw+.06,.08,bw+.06,.90)
  for(const fx of sides)for(const fz of sides){
   const px=bx+fx*(bw/2-pW*.45),pz=bz+fz*(bw/2-pW*.45)
   m.box('oak',trim,px,by,pz,pW,bh,pW,.90)
   m.box('oak',trim,px,by+bh-friezeH-.08,pz,pW+.06,.10,pW+.06,.94)
  }
  // Solid upper entablature frieze & cornice crown seating the pyramid spire roof cleanly
  m.box(wMat,wallCol,bx,by+bh-friezeH,bz,bw+.02,friezeH,bw+.02,.88)
  m.box('oak',trim,bx,by+bh-.08,bz,bw+.26,.12,bw+.26,.94)
  m.box('oak',trim,bx,by+bh-friezeH-.02,bz,bw+.14,.07,bw+.14,.90)
  // Chapel slatted timber louvre bays on all four faces + recessed shadowed bell-chamber core
  if(isCh){
   const lBot=by+apronH+.08,lTop=by+bh-friezeH-.04,lH=lTop-lBot,lW=bw-pW*2+.06
   m.box('oak',0x241f1a,bx,lBot,bz,lW-.10,lH,lW-.10,.45)
   const slats=7
   for(let faceI=0;faceI<4;faceI++){
    const fm=m.at(bx,0,bz,faceI*PI/2)
    // Inner louvre casing jambs
    for(const sx of sides)fm.box('oak',trim,sx*(lW/2-.04),lBot,bw/2-.07,.07,lH,.10,.88)
    // Angled horizontal wooden louvre slats shedding rain while venting the bell
    for(let k=0;k<slats;k++){
     const sy=lBot+.08+(k+.5)*(lH-.14)/slats
     fm.face('oak',trim,[-lW/2+.05,sy-.045,bw/2-.01],[lW/2-.05,sy-.045,bw/2-.01],[lW/2-.05,sy+.055,bw/2-.13],[-lW/2+.05,sy+.055,bw/2-.13],.90)
     fm.face('oak',0x322b23,[-lW/2+.05,sy+.055,bw/2-.13],[lW/2-.05,sy+.055,bw/2-.13],[lW/2-.05,sy-.045,bw/2-.01],[-lW/2+.05,sy-.045,bw/2-.01],.62)
    }
   }
  }
  m.put('bell',bx,by+bh*.48,bz,0,isCh?1.15:.9)
  const spH=isCh?2.65:1.3,pk=[bx,by+bh+spH,bz],e=bw/2+.24
  m.face(roof.mat,roof.col,[bx-e,by+bh,bz+e],[bx+e,by+bh,bz+e],pk)
  m.face(roof.mat,roof.col,[bx+e,by+bh,bz-e],[bx-e,by+bh,bz-e],pk)
  m.face(roof.mat,roof.col,[bx+e,by+bh,bz+e],[bx+e,by+bh,bz-e],pk)
  m.face(roof.mat,roof.col,[bx-e,by+bh,bz-e],[bx-e,by+bh,bz+e],pk)
  if(b.type==='chapel'){
   m.box('plain',brass,bx,by+bh+spH,bz,.06,.75,.06,.95)
   m.box('plain',brass,bx,by+bh+spH+.48,bz,.42,.06,.06,.95)
  }
 }
 if(cupola){
  // Ridge ventilator / sugarshack steam cupola seated along the true ridge axis
  const cw=b.type==='sugarshack'?rw*.62:1.3,cd=1.1,cy=h+ridge-.48,ch=1.18
  rm.box('oak',trim,0,cy,0,cw,ch,cd,.84)
  for(const f of sides){
   const a=[-cw/2-.18,cy+ch,f*(cd/2+.2)],c=[cw/2+.18,cy+ch,f*(cd/2+.2)],e=[-cw/2-.18,cy+ch+.48,0],g=[cw/2+.18,cy+ch+.48,0]
   if(f>0)rm.face(roof.mat,roof.col,a,c,g,e,.9)
   else rm.face(roof.mat,roof.col,c,a,e,g,.9)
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
  const behind=frontHoles.find(o=>o.kind==='window'&&o.at>0),bx=behind?.at??X*.52,bw=2.0,bd=.85,ww=1.3,wh=1.2,t=.09,tall=h-.2
  // Hollow when the building can be entered, for its own window looks out through it.
  if(open&&behind){
   const over=winY+wh,zf=Z+bd-t/2,side=(bw-ww)/2
   m.box('plain',wallCol,bx,0,Z+bd/2,bw,winY-.02,bd,.88)
   m.box('plain',wallCol,bx,over,Z+bd/2,bw,tall-over,bd,.88)
   for(const f of sides){m.box('plain',wallCol,bx+f*(ww/2+side/2),winY-.02,zf,side,wh+.02,t,.88);m.box('plain',wallCol,bx+f*(bw/2-t/2),winY-.02,Z+(bd-t)/2,t,wh+.02,bd-t,.88)}
  }else m.box('plain',wallCol,bx,0,Z+bd/2,bw,tall,bd,.88)
  windowAt(m,bx,winY,Z+bd+.04,ww,wh,{trim,lit:true,open:open&&!!behind})
  m.face('boardwood',SHINGLE_TONES[1],[bx-bw/2-.2,h-.22,Z+bd+.25],[bx+bw/2+.2,h-.22,Z+bd+.25],[bx+bw/2+.2,h+.2,Z],[bx-bw/2-.2,h+.2,Z],.88)
 }
 if(b.type==='barn'){
  // Loft door & projecting hay-hoist beam mounted on the true gable end + ridge weathervane
  const bm=frontGable?m:m.at(0,0,0,PI/2),bZ=frontGable?Z:X
  const ly=h+.25,lh=min(1.25,ridge*.52),lw=min(1.25,rd*.28)
  bm.box('oak',trim,0,ly-.05,bZ+.13,lw+.18,lh+.14,.08,.85)
  bm.box('oak',0x2a1e15,0,ly,bZ+.16,lw,lh,.05,.72)
  bm.beam('oak',trim,[-lw/2,ly,bZ+.19],[lw/2,ly+lh,bZ+.19],.045)
  bm.beam('oak',trim,[lw/2,ly,bZ+.19],[-lw/2,ly+lh,bZ+.19],.045)
  const hy=h+ridge-.48
  bm.box('oak',0x6b4d33,0,hy,bZ+.48,.14,.14,1.08,.86)
  bm.cord([[0,hy,bZ+.94],[0,h+.35,bZ+.94]],.018,0x7a684e,4)
  m.round('plain',iron,0,h+ridge+.1,0,.028,.95,.016,6)
  m.box('plain',iron,0,h+ridge+.86,0,.78,.045,.035,.85)
  m.box('plain',iron,.34,h+ridge+.88,0,.18,.12,.025,.85)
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

 // 7. Chimney / stovepipe aligned with interior stove/hearth on open buildings
 const hearth=open?hearthPos(b,sp,seed):null
 if(hasChimney||hearth){
  const cx=hearth?hearth.x:(seed%2?1:-1)*X*.62,cz=hearth?hearth.z:-Z*.35,ck=hearth?hearth.kind:chimneyKind
  const ry=roofHeightAt(cx,cz,w,d,h,ridge,frontGable,gambrel)
  addChimney(kit,m,b,sp,{x:cx,z:cz,kind:ck,always:chimneyAlways,roofY:ry})
 }

 yield
 // 8. Porch (or doorway bracket lantern on porchless inhabited buildings), side lean-to, painted signboard
 if(sp.porch>0){
  addPorch(kit,m,b,sp,{trim,roofStyle,roof,rail:!['depot','station','store'].includes(b.type),seed})
 }else if(['house','cabin','chapel','school','smithy','cookhouse','station','depot','inn','store','bunkhouse','boathouse','mill'].includes(b.type)){
  addDoorLantern(kit,m,sp)
 }
 if(sideLeanto)addSideLeanto(m,sp,{side:seed%2?1:-1,seed,trim})

 // Exterior street-front detail (porch benches, rain barrels, store/smithy/sugarshack goods)
 if(b.type==='store'){
  m.put('barrel',-X+.6,sp.porch?.08:0,Z+(sp.porch?sp.porch*.55:.65),.3,.95)
  m.put('crate',X-.6,sp.porch?.08:0,Z+(sp.porch?sp.porch*.55:.65),-.2,.9)
 }else if(b.type==='smithy'){
  m.put('barrel',-X+.5,0,Z+.65,0,.9)
  wheel(m,X-.4,.5,Z+.22,.48,PI/2)
 }else if(b.type==='sugarshack'){
  m.put('woodpile',-X-.8,0,0,PI/2,1.1)
 }else if(sp.porch>=1.2&&w>=5.8&&['house','inn','cookhouse','station','cabin'].includes(b.type)){
  m.put('bench',(seed%2?1:-1)*min(X-.95,sp.door/2+1.25),.08,Z+sp.porch*.48,0,.92)
 }else if(sp.porch<=0&&['house','cabin','cookhouse','school'].includes(b.type)){
  m.put('barrel',(seed%2?1:-1)*(X-.32),0,Z+.46,.2,.88)
 }

 if(['store','inn','chapel','school','station','depot'].includes(b.type)&&w>=5.8)addNoticeBoard(m,sp,trim,seed)

 // Painted wooden signboard if building has a name (mounted clear of porch roof eave)
 if(b.name){
  const sy=falseFront?h+ridge*.45:(sp.porch?min(sp.h-.18,2.45)+.06:min(h-.44,2.52))
  const sz=Z+(sp.porch?sp.porch+.36:.22)
  const pt=m.point(0,sy,sz)
  const sw=min(w*.78,max(1.8,b.name.length*.13+.5))
  sign(kit,b.name,{x:pt[0],y:pt[1],z:pt[2],a:b.a||0,w:sw,h:.48,double:false})
 }

 yield
 // 9. Interior if open:true
 if(open)furnishRoom(kit,m,b,sp,{seed,look,ridge,frontGable,gambrel,holes:{front:frontHoles,back:backHoles,left:leftHoles,right:rightHoles},place:kit.site?.settle,hearth})
 yield
}
