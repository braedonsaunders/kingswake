// The old settlements planned paint street by street. Keep those choices for
// boards and joinery, leaving each people's stone, canvas and roofs intact.
import {buildSeed as hashSeed} from '../../shared/settle/kit.js'
import {hash} from '../timbers.js'
const {min,max,hypot,round}=Math
const LOG_SCHEMES={
 honey:{group:'honey',wall:0xc09662,tints:[0xc29864,0xb48a57,0xcc9f6c,0xa57d4f],trim:0x4f3825,door:0x325240},
 silverLog:{group:'silver',wall:0xa39a8e,tints:[0xa49b8f,0x968e82,0xb0a79a,0x8a8277],trim:0x473a2d,door:0x86362b},
 chestnut:{group:'chestnut',wall:0x9c7250,tints:[0x9e7452,0x8f6748,0xa97f5c,0x835d40],trim:0x3f2d1e,door:0x344e61}
}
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
 cedar:{key:'cedar',style:'shingle'},
 russetShingle:{key:'russetShingle',style:'shingle'},
 silverShingle:{key:'silverShingle',style:'shingle'},
 slateShingle:{key:'slateShingle',style:'shingle'},
 greyTile:{key:'greyTile',style:'tile'},
 redTile:{key:'redTile',style:'tile'},
 greenTile:{key:'greenTile',style:'tile'},
 glazedTile:{key:'glazedTile',style:'tile'},
 bark:{key:'bark',style:'bark'},
 sod:{key:'sod',style:'sod'}
}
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
   ['clapboard',C.cream,'slateShingle'],['plaster',P.whitewash,'russetShingle'],['clapboard',C.ochre,'greenTile'],
   ['clapboard',C.blue,'silverShingle'],['plaster',P.biscuit,'redTile'],['batten',B.red,'silverShingle'],
   ['clapboard',C.sage,'cedar'],['squared',L.honey,'glazedTile'],['clapboard',C.terracotta,'slateShingle'],
   ['batten',B.green,'greyTile'],['plaster',P.putty,'redTile'],['clapboard',C.dove,'russetShingle'],['brick',BR.redBrick,'slateShingle']
  ]
  case 'cabin':return [
   ['log',L.honey,'cedar'],['plaster',P.whitewash,'russetShingle'],['log',L.silverLog,'sod'],
   ['squared',L.honey,'greenTile'],['batten',B.red,'silverShingle'],['plaster',P.biscuit,'glazedTile'],
   ['batten',B.green,'bark'],['log',L.chestnut,'silverShingle'],['clapboard',C.ochre,'slateShingle']
  ]
  case 'store':return [
   ['clapboard',C.cream,'redTile'],['clapboard',C.ochre,'glazedTile'],['batten',B.red,'greyTile'],
   ['plaster',P.whitewash,'greenTile'],['clapboard',C.blue,'silverShingle'],['batten',B.green,'russetShingle'],
   ['clapboard',C.terracotta,'greyTile'],['plaster',P.sandstone,'slateShingle'],['brick',BR.redBrick,'greyTile'],['brick',BR.ochreBrick,'slateShingle']
  ]
  case 'inn':return [
   ['plaster',P.biscuit,'slateShingle'],['clapboard',C.cream,'glazedTile'],['brick',BR.redBrick,'slateShingle'],
   ['clapboard',C.terracotta,'cedar'],['squared',L.honey,'redTile'],['batten',B.green,'silverShingle'],
   ['plaster',P.whitewash,'redTile'],['clapboard',C.ochre,'greyTile'],['brick',BR.agedBrick,'glazedTile']
  ]
  case 'chapel':return [
   ['plaster',P.whitewash,'slateShingle'],['clapboard',C.cream,'glazedTile'],
   ['plaster',P.biscuit,'redTile'],['log',L.honey,'russetShingle']
  ]
  case 'school':return [
   ['brick',BR.redBrick,'slateShingle'],['batten',B.red,'silverShingle'],['clapboard',C.cream,'glazedTile'],
   ['plaster',P.whitewash,'slateShingle'],['clapboard',C.ochre,'redTile'],['log',L.honey,'cedar']
  ]
  case 'cookhouse':return [
   ['plaster',P.whitewash,'redTile'],['batten',B.ochre,'slateShingle'],['log',L.honey,'cedar'],
   ['clapboard',C.cream,'greenTile'],['batten',B.red,'greyTile'],['clapboard',C.sage,'silverShingle']
  ]
  case 'bunkhouse':return [
   ['log',L.honey,'silverShingle'],['batten',B.green,'greyTile'],['squared',L.honey,'redTile'],
   ['batten',B.silver,'greenTile'],['plaster',P.biscuit,'slateShingle'],['batten',B.ochre,'cedar'],
   ['log',L.chestnut,'bark']
  ]
  case 'depot':case 'station':return [
   ['clapboard',C.ochre,'slateShingle'],['brick',BR.redBrick,'slateShingle'],['batten',B.red,'greyTile'],
   ['clapboard',C.cream,'greenTile'],['plaster',P.whitewash,'redTile'],['batten',B.slateBlue,'silverShingle'],['squared',L.honey,'cedar']
  ]
  case 'smithy':return [
   ['brick',BR.agedBrick,'slateShingle'],['plaster',P.sandstone,'slateShingle'],['squared',L.silverLog,'greyTile'],
   ['log',L.chestnut,'redTile'],['batten',B.slateBlue,'slateShingle'],['plaster',P.putty,'cedar']
  ]
  case 'barn':case 'stable':return [
   ['batten',B.red,'silverShingle'],['batten',B.silver,'redTile'],['batten',B.green,'greyTile'],
   ['squared',L.silverLog,'cedar'],['batten',B.ochre,'slateShingle'],['log',L.honey,'bark']
  ]
  case 'boathouse':case 'netshed':return [
   ['clapboard',C.blue,'silverShingle'],['batten',B.silver,'greenTile'],['batten',B.red,'greyTile'],
   ['log',L.silverLog,'cedar'],['plaster',P.whitewash,'slateShingle'],['batten',B.slateBlue,'cedar']
  ]
  case 'mill':return [
   ['plaster',P.whitewash,'slateShingle'],['batten',B.red,'greyTile'],['batten',B.silver,'redTile'],
   ['clapboard',C.ochre,'greenTile'],['squared',L.honey,'cedar']
  ]
  case 'icehouse':case 'smokehouse':case 'sugarshack':return [
   ['batten',B.silver,'cedar'],['plaster',P.putty,'greyTile'],['log',L.chestnut,'bark'],
   ['batten',B.green,'silverShingle'],['squared',L.silverLog,'redTile'],['batten',B.red,'slateShingle']
  ]
  default:return [
   ['log',L.honey,'bark'],['batten',B.silver,'cedar'],['plaster',P.whitewash,'sod'],
   ['batten',B.red,'silverShingle'],['clapboard',C.sage,'greyTile'],['batten',B.slateBlue,'cedar']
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
  roofKey:roof.key,roofStyle:roof.style,x:b.x||0,z:b.z||0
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
