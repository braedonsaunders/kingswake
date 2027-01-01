// Survey of the game atlas, in metres. The individual lodes and their richness
// are invented. The west faces the Sudbury nickel district. Garnet-bearing
// granite is described south of Callander, and the French River cuts through
// exposed Shield rock. The forest entries point at existing stands in the raster.
// https://www.ontario.ca/page/fortifying-ontarios-economy-critical-minerals
// https://prd-0420-geoontario-0000-blob-cge0eud7azhvfsf7.z01.azurefd.net/lrc-geology-documents/assessment/41I09SE0002/41I09SE0002.Pdf#page=4
// https://files.ontario.ca/ecosystems-ontario-part2-03262019.pdf#page=265
import {reserveAt} from './reserves.js'

const vein=(id,name,k,x,z,degrees,length,width)=>{
 const angle=degrees*Math.PI/180
 return {id,name,k,x,z,dx:Math.cos(angle),dz:Math.sin(angle),length,width}
}
export const veins=[
 vein('westarm','West Arm Ridge','nickel',-39535,-257,-17,840,138),
 vein('warren','Warren Bay','nickel',-33963,3029,31,450,78),
 vein('bear','Bear Bay','nickel',-20546,-947,-57,218,46),
 vein('northwest','Northwest Bay','garnet',-21453,-7791,28,790,132),
 vein('corvenne','High-Anchor Heights','garnet',31479,-9547,-35,320,68),
 vein('callander','Callander Ridge','garnet',41930,4114,-48,524,102),
 vein('french','French River Ledges','soapstone',-12200,10650,26,880,146),
 vein('meadow','Meadow Bay','soapstone',18380,6455,9,390,84),
 vein('durrell','Durrell’s Bay','soapstone',21017,7978,48,270,62)
]
// Short stringers in exposed rock. Unlike the broad, charted workings
// these have to be spotted on the ground. Both use the same folded seam.
export const stringers=[
 [-39994.72,-3251.21,-20,24,11],
 [-32965,3188.62,25,28,9],
 [-24587.26,-825.27,25,24,9],
 [-21105.71,-7399.06,-20,24,3],
 [-17546.19,-7988.54,25,28,7],
 [-6407.42,-12493.62,25,24,4],
 [23506.43,-11535.56,-20,24,3],
 [15949.09,6409.04,25,24,5],
 [31665.39,-10074.15,25,24,3],
 [41046.52,5525.48,-20,24,7],
 [-41617.93,-1500.75,25,24,10],
 [-36266.27,-4539.32,25,24,3],
 [-34530.04,8840.14,-20,28,3],
 [-30592.21,1359.62,25,24,3],
 [-26285.89,-1721.06,25,24,3],
 [-22970.34,2928.53,-20,32,6],
 [-18884.16,-2907.88,25,24,7],
 [-11760.91,9057.36,25,24,8],
 [-13876.59,-10749.97,-20,24,7],
 [-9473.71,-7269.47,25,24,8],
 [-2919.47,-11088.92,25,24,5],
 [1101.62,4726.59,-20,28,8],
 [18429.13,5574.76,25,36,5],
 [24735.15,13232.84,25,28,3],
 [35613.88,-6105.58,-20,24,11],
 [37001.92,6627.05,25,24,11]
].map(([x,z,a,length,width],i)=>vein('stringer'+i,i<10?'Gold in quartz':'Native silver',i<10?'goldOre':'silverOre',x,z,a,length,width))
// The basic iron and stone yield is unchanged. Here the exposed rock
// itself is abundant, including the outcrops within a short walk of Still Water.
export const outcrops=[
 {id:'southbay',name:'South Bay Bluffs',k:'ore',x:25620,z:12860},
 {id:'west',name:'Still Water Hills',k:'ore',x:-34402,z:5082}
]
export const stands=[
 {id:'south',name:'South River',k:'maple',x:28020,z:14510},
 {id:'hunters',name:'Hunters Bay',k:'maple',x:-1028,z:4942},
 {id:'oak',name:'Sylhaven',k:'maple',x:-27478,z:1371},
 {id:'wasi',name:'Wasi Lowlands',k:'gum',x:40261,z:5019},
 {id:'east',name:'Meadow Bay Hollow',k:'gum',x:19130,z:6905},
 {id:'pines',name:'West Arm Pines',k:'wood',x:-38635,z:643},
 {id:'ash',name:'Ashen Spit',k:'wood',x:4184,z:2858}
]
// The trace on the map and the ore in the ground follow the same fold.
export const bend=t=>16*Math.sin(t/75)+5*Math.sin(t/29)
const nearby=new Map(),tile=(x,z)=>Math.floor(x/512)+256*Math.floor(z/512)
for(const v of [...veins,...stringers]){
 const r=v.length/2+v.width+24
 for(let i=Math.floor((v.x-r)/512);i<=Math.floor((v.x+r)/512);i++)
  for(let j=Math.floor((v.z-r)/512);j<=Math.floor((v.z+r)/512);j++){
   const key=i+256*j
   if(!nearby.has(key))nearby.set(key,[])
   nearby.get(key).push(v)
  }
}
// Dense in the middle, thinning at the ends, with intermittent parallel
// stringers. No extra rock meshes or new ids. Roll once for each existing rock.
export function mineralAt(x,z,roll){
 const list=nearby.get(tile(x,z))
 if(!list)return null
 for(const v of list){
  const a=x-v.x,b=z-v.z,t=a*v.dx+b*v.dz
  const end=Math.min(1,(1-2*Math.abs(t)/v.length)*3)
  if(end<=0)continue
  const d=Math.abs(b*v.dx-a*v.dz-bend(t))/v.width
  if(d>=1)continue
  const core=Math.min(.9,1.34-2.35*d)
  const strand=Math.max(0,1-6*Math.abs(d-.76))*(.16+.12*Math.sin(t/24))
  if(roll<end*Math.max(core,strand)&&!reserveAt(x,z))return v.k
 }
 return null
}

// Invented folded seams. Sample the same fold for a chip in the wall
// and for the miner's reward. Small offshoots continue across tile edges.
const strata=['Soil','Clay','Broken rock','Granite','Gneiss']
export const horizons=[.55,1.8,6,55]
export const layerAt=depth=>depth<horizons[0]?0:depth<horizons[1]?1:depth<horizons[2]?2:depth<horizons[3]?3:4
export const mineralsBelow=['ore','soapstone','garnet','nickel']
export function deepVein(x,y,z,depth){
 if(depth<8)return -1
 const fold=y+x*.27+z*.19+Math.sin(x*.13-z*.09)*2
 const seam=Math.round(fold/14)
 if(Math.abs(fold-seam*14)>.5+Math.min(.6,depth/380))return -1
 const spot=Math.sin(x*.34+z*.21+seam*27)
 if(spot<-.56)return -1
 const kind=((seam%7)+7)%7
 return kind<4||depth<23?0:kind===4?1:kind===5||depth<105?2:3
}

// These deposits are fiction. Their depth is measured below the lake,
// so a high ridge on the shore cannot stand in for a deep shaft.
export const deepFinds={
 mouldstone:{name:'Mould stone',base:150,weight:8,depth:60,from:'Green soapstone below 60 m'},
 wheelstone:{name:'Garnet wheelstone',base:185,weight:8,depth:150,from:'Red garnet seams below 150 m'},
 concentrate:{name:'Nickel concentrate',base:220,weight:8,depth:250,from:'Brassy flecks below 250 m'}
}
const richStones=['','mouldstone','wheelstone','concentrate']
export const richBand=y=>y< -250?3:y< -150?2:y< -60?1:0
export const rockName=(depth,y)=>depth<8||y>=-60?strata[layerAt(depth)]:['','Soapstone schist','Garnet gneiss','Black gneiss'][richBand(y)]

// Two sets of veins cross the fold. Even a level cut along one set
// crosses the other. The same sample colours the mesh and pays the miner.
export function richVein(x,y,z,depth){
 if(y>=-60||depth<8||deepVein(x,y,z,depth)>=0)return 0
 const a=x*.27+z*.19+y*.33,b=z*.32-x*.23+y*.28
 return Math.abs(Math.sin(a+.23*Math.sin(b*2)))<.19||Math.abs(Math.sin(b+.32*Math.sin(a)))<.15?richBand(y):0
}

// A fracture may expose the same lens across several tiles. Keep its
// number on the stroke itself. Backfilling and rejoining cannot renew it.
const claims=new WeakMap()
export const seamDelay=1
export function deposit(earth,x,y,z,depth){
 if(y>=-60)return
 const band=richVein(x,y,z,depth),ore=richStones[band]||mineralsBelow[deepVein(x,y,z,depth)]
 if(!ore)return
 let paid=claims.get(earth)
 if(!paid)claims.set(earth,paid={at:0,ids:new Set()})
 for(;paid.at<earth.length;paid.at++){
  const key=earth[paid.at]?.pocket
  if(key)paid.ids.add(key)
  for(const claim of earth[paid.at]?.worked||[])paid.ids.add(claim)
 }
 // An old save records the original three-metre sample, including
 // any seam already worked before the larger lenses were surveyed.
 const cell=size=>[x,y,z].map(a=>Math.floor(a/size)).join(',')
 if(paid.ids.has(cell(3)))return
 const pocket='lode:'+band+':'+cell(band?18:12)
 if(!paid.ids.has(pocket))return {pocket,ore}
}

// The stone is already exposed. Record a settler's claim on the cut
// that revealed it, without making a second cut or changing its shape.
export function claimWall(earth,{cut,pocket,x,y,z,depth}){
 if(deposit(earth,x,y,z,depth)?.pocket!==pocket)return false
 ;(cut.worked??=[]).push(pocket)
 claims.get(earth).ids.add(pocket)
 return true
}
