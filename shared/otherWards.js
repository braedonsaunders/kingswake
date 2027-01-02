import {harbourBanks} from './harbourBanks.js'
// Ward seats are bearings on the street survey, or the old landing on an
// island. The radius bounds each catchment. No streets are cut by this plan.
import {peoples} from './peoples.js'
import {reserveAt} from './reserves.js'
// The last fields give the spring, radius of its green or square and the
// survey id of a large frontage beside it to carry the ward bell.
// Choose the level side of the fork, beyond cart wheels and door paths.
const seats={
 lamp:[
  ['The Glass Steps',-20553.8,-8012.9,355,'dwarf','shop',-20562,-7999,5,'L-265.34085726436221'],
  ['Chain Market',-20269.3,-7935.6,320,'dwarf','market',-20245,-7926,11,'L-265.6568613613633'],
  ['The Anvils',-20247,-8541,490,'dwarf','smithy',-20261,-8540,5,'L-265.53790158779310'],
  ['Cutters’ Rise',-20358.9,-7746.1,325,'dwarf','workshop',-20347,-7737,5,'L-265.153962193118004'],
  ['Lampblack',-19722.3,-8383.2,455,'dwarf','warehouse',-19736,-8382,5,'L-265.59938086752446']],
 cairn:[
  ['The Weighhouse',-30486,3657,305,'dwarf','market',-30462,3661,11,'L50.74804806349512'],
  ['Masons’ Hill',-30696,3972,460,'dwarf','workshop',-30678,3955,5,'L50.41991645423611'],
  ['The Stone Barns',-30091,3730,350,'dwarf','warehouse',-30082,3720,5,'L50.229258897193600'],
  ['Quarry End',-30662,4220,370,'dwarf','smithy',-30671,4234,5,'L50.42679582703805']],
 bell:[
  ['The Silver Stair',-30993,2753,310,'elf','shop',-30984,2743,5,'L50.172645334639799'],
  ['Bellfounders',-30941,2969,370,'elf','workshop',-30963,2961,5,'L50.55315302819801'],
  ['The Grain Hall',-31194,3065,355,'elf','market',-31178,3061,11,'L50.160228605483772'],
  ['Mirrorwood',-31323.9,2349.4,460,'elf','school',-31333,2363,9,'L50.25525016525418']],
 oak:[
  ['The Elder Court',-28142,2688,270,'elf','market',-28124,2666,11,'L51.83176156513571'],
  ['The Sawyers',-28386.3,2359.8,415,'elf','workshop',-28386,2371,5,'L51.51736417633707'],
  ['The Long Bough',-28944,1904,435,'elf','school',-28947,1889,9,'L-13.161486403784603']],
 thorn:[
  ['Tusk Gate',-28399,3578,332,'orc','market',-28387,3587,11,'L51.168253244111160'],
  ['Shield Row',-28687,3597,330,'orc','smithy',-28687,3608,5,'L51.251085481739090'],
  ['The Ox Pens',-28899,3903,315,'orc','stable',-28913,3904,5,'L51.234439381322347'],
  ['Split Helm',-27141.2,4064.8,325,'orc','workshop',-27129,4074,5,'L52.139766752640644']],
 salt:[
  ['The Fish Steps',-2278,-9152.2,240,'human','market',-2268,-9187,11,'L-257.130116419168849'],
  ['Netters’ Bank',-2453.7,-9314.3,340,'human','workshop',-2445,-9324,5,'L-322.223389042824939'],
  ['Salt Cellars',-2625.6,-9142.4,320,'human','warehouse',-2620,-9126,5,'L-258.15149590240337'],
  ['The Horse Fair',-2101,-9846,410,'human','stable',-2080,-9824,5,'L-321.84826805766656']],
 saint:[
  ['The Pilgrim Steps',-6537,-12502,320,'human','inn',-6499,-12414,5,'L-387.94262907441789'],
  ['Lamp Ferry',-6436.7,-13441,365,'gral','inn',-6452,-13449,5,'L-387.121006125102586'],
  ['The Lower Close',-6299,-14050,475,'human','chapel',-6309,-14066,9,'L-451.220162206015221'],
  ['Pilgrim Market',-5975,-13983,430,'human','market',-5957,-13977,11,'L-451.2345719305124'],
  ['The Bell Road',-5532,-14609,460,'human','inn',-5535,-14624,5,'L-451.179304418200327'],
  ['The Remounts',-5038,-14554,560,'orc','stable',-5042,-14535,5,'L-451.57757879497027'],
  ['The Wainwrights',-4067.7,-14576.1,630,'dwarf','workshop',-4068,-14565,5,'L-450.114412986239175'],
  ['Sheaf Hill',-3371,-14584,530,'human','warehouse',-3371,-14573,5,'L-450.81252293977726'],
  ['The Seven Inns',-2337,-14101,690,'human','inn',-2352,-14109,5,'L-450.208723591735146'],
  ['The Dyers',-1667,-13126,545,'vesk','workshop',-1681,-13125,5,'L-385.115241363582186'],
  ['Abbots’ Hill',-1309,-14152,625,'human','chapel',-1324,-14137,9,'L-449.150413086511223'],
  ['The Upper City',-1305,-13525,535,'human','market',-1287,-13542,11,'L-385.203928667613738'],
  ['The Foundry',-899,-13648,525,'dwarf','smithy',-890,-13658,5,'L-385.135241086529611'],
  ['The High Roost',-617.4,-14124.9,510,'krell','tower',-608,-14135,5,'L-449.113833695382490'],
  ['Maple Court',-1368,-12433,590,'elf','shop',-1382,-12432,5,'L-385.236201072961260']],
 elm:[
  ['The Toll Steps',-13439,824,345,'human','market',-13508,925,11,'L-6.184758622125290'],
  ['The Long Bolt',-12782,949,445,'dwarf','smithy',-12785,934,5,'L-6.70609866105692'],
  ['Shuttle Hill',-12601.6,1689.5,441,'elf','workshop',-12590,1699,5,'L-6.267670482841323'],
  ['The South Watch',-13541.9,2365,360,'orc','tower',-13551,2379,5,'L58.54706580695087']],
 pine:[
  ['The White Pines',28667,12741,360,'elf','hall',28618,12741,5,'L332.239385026879197'],
  ['Sap Gatherers',29219,13602,420,'elf','workshop',29210,13616,5,'L332.52305104561037'],
  ['The Amber Fair',29434,13859.8,375,'elf','market',29435,13839,11,'L396.153606891336209'],
  ['The High Looms',29713,13856,410,'elf','shop',29720,13839,5,'L396.187555811929195']],
 rook:[
  ['The Bowyers',7433,4487,275,'human','workshop',7363,4579,5,'L131.91343132810843'],
  ['Pine Crown',7580,4750,235,'human','tower',7566,4751,5,'L131.140395505853345']],
 white:[
  ['The Salt Cloister',25113,-3254,295,'gral','chapel',25180,-3210,9,'L-118.261398974146783'],
  ['Sounding Hill',25343,-3410,245,'gral','hall',25329,-3409,5,'L-118.158261662517517']],
 tarn:[
  ['The Eel Weirs',16757,4157,245,'vesk','market',16703,4271,11,'L71.118762026100544'],
  ['Sedge Walk',16580,4370,255,'vesk','workshop',16580,4381,5,'L71.2711840157732']],
 ash:[
  ['Cinder Steps',5324,2721,220,'human','smithy',5359,2758,5,'L66.66945878251050'],
  ['The Coal Court',5434,2970,270,'human','warehouse',5432,2945,5,'L66.155438150847140']]
}
const cell=n=>Math.floor(n/512),key=(i,j)=>i+j*512
const byCell=new Map()
export const otherSeats=[]
for(const [city,list] of Object.entries(seats)){
 for(const [name,x,z,r,people,trade,wx,wz,radius,hall] of list){
  const ward={city,name,people,trade,x,z,r,hall,colour:peoples[people].dye,paved:true,tier:2}
  const seat={...ward,wx,wz,radius,core:{...ward,tier:3}}
  otherSeats.push(seat)
  for(let i=cell(x-r);i<=cell(x+r);i++)for(let j=cell(z-r);j<=cell(z+r);j++){
   const k=key(i,j)
   if(!byCell.has(k))byCell.set(k,[])
   byCell.get(k).push(seat)
  }
 }
}
export const otherHalls=otherSeats.map(s=>s.hall)
export function otherWardAt(x,z){
 const near=byCell.get(key(cell(x),cell(z)))
 if(!near)return null
 let best=null,d=Infinity
 for(const s of near){
  const q=(x-s.x)**2+(z-s.z)**2
  if(q<=s.r*s.r&&q<d){best=s;d=q}
 }
 if(!best||reserveAt(x,z))return null
 return d<(.56*best.r)**2?best.core:best
}

// Keep a merchant's shop, the room and all its occupants on the same lot.
// Re-purpose only ordinary frontage, after the footprints have been placed.
export function dressOtherLot(lot){
 const ward=otherWardAt(lot.x,lot.z)
 if(!ward)return lot
 const {city,people,tier,trade}=ward
 Object.assign(lot,{city,people,tier})
 if(lot.id===ward.hall){
  Object.assign(lot,{kind:'hall',seat:ward.name,colour:ward.colour,floors:3})
  return lot
 }
 const n=lot.seed>>>0
 if(lot.kind==='row'||lot.kind==='house'){
  const p=lot.road||lot
  // Journeymen take adjoining doors near the guild. Farther up the
  // street most doors belong to households, even in a busy ward.
  const front=(p.x-ward.x)**2+(p.z-ward.z)**2
  if(n%13===0)lot.kind=trade
  else if(front<92**2&&n%5<2)lot.kind=n%2?trade:'shop'
  else if(n%19===0)lot.kind='shop'
  else if(tier===3&&n%3)lot.kind='row'
 }
 if(lot.kind==='row'||lot.kind==='house'||lot.kind==='shop'){
  lot.floors=tier===3?2+((n>>>8)%3===0?1:0):1+(n>>>8)%2
  if(ward.name==='Lampblack'||ward.name==='The Dyers')lot.floors=Math.min(2,lot.floors)
  if(ward.name==='Abbots’ Hill'||ward.name==='The High Looms')lot.floors=3
 }
 return lot
}

// Gate, bearing across the road, outer width, reach to either watchtower.
// Short curtains climb the shoulders of the pass between two roads.
const gates=[
 ['lamp',-20260.83,-7953.72,2.70408,14,46,46],
 ['lamp',-20125,-8659,3.14159,14,36,36],
 ['cairn',-30755.39,3648.67,1.84496,10,44,44],
 ['bell',-31070.38,2895.17,0.94813,10,34,36],
 ['oak',-28348.41,2376.18,1.16293,10,29,29],
 ['thorn',-28645.74,3559.02,3.00904,10,52,52],
 ['salt',-2455.57,-9369.5,3.12341,10,37,37],
 ['saint',-6173.54,-13785.29,-1.91957,12,45,45],
 ['saint',-2428.13,-14050.94,0.79153,12,40,40],
 ['saint',-1833.01,-13641.7,1.60567,12,55,55],
 ['saint',-1358.5,-12808,-3.12909,10,37,37],
 ['elm',-12664.4,1357.8,-1.80634,10,37,37],
 ['pine',29527.43,13811.34,1.8805,10,25,27]
]
// Turn each fair towards the level ground. The bearings leave a gap
// on the road side, with a second walk opposite for loaded handcarts.
const fairs=new Map([
 ['Chain Market',[-0.25,7.4,1,2,5]],
 ['The Weighhouse',[0.1,6.6,1,2,3,5,6,7]],
 ['The Grain Hall',[0.1,6.6,1,2,3,5,6,7]],
 ['The Elder Court',[-0.1,7.4,1,2,3,5,7]],
 ['Tusk Gate',[-0.65,6.6,2,5,6]],
 ['The Fish Steps',[0,7.4,1,2,3,5,6,7]],
 ['Pilgrim Market',[0.05,7.4,1,3,5,6,7]],
 ['The Upper City',[0,6.8,1,2,3,5,6,7]],
 ['The Toll Steps',[0.25,6.6,2,3,6,7]],
 ['The Amber Fair',[0,6.6,1,2,3,5,6,7]],
 ['The Eel Weirs',[0,6.6,1,2,3,5,6,7]]
])
export const otherCivic=[...harbourBanks],otherSquares=[],otherMarkets=[]
for(const {city,name,people,x,z,wx,wz,radius,colour} of otherSeats){
 const yaw=Math.atan2(x-wx,z-wz)
 otherCivic.push({kind:'well',city,x:wx,z:wz,w:3,h:3.5,yaw,colour})
 if(fairs.has(name)){
  const [turn,r,...booths]=fairs.get(name)
  const id=city+'-market-'+Math.abs(wx),stalls=[]
  otherMarkets.push({id,x:wx,z:wz,yaw,stalls})
  for(const trader of booths){
   const a=yaw+turn+trader*Math.PI/4
   const stall={kind:'stall',city,people,market:id,x:wx+r*Math.sin(a),z:wz+r*Math.cos(a),yaw:a+Math.PI,w:3.84,h:3.1,trader}
   stalls.push(stall)
   otherCivic.push(stall)
  }
 }
 otherSquares.push({city,x:wx,z:wz,r:radius,green:radius===9})
}
for(const [city,x,z,yaw,w,left,right] of gates){
 const {people,colour}=otherWardAt(x,z),trim=peoples[people].trim
 const tall=people==='dwarf'||people==='orc'
 function piece(kind,at,w,h){
  otherCivic.push({kind,city,x:x+at*Math.cos(yaw),z:z-at*Math.sin(yaw),yaw,w,h,colour,trim})
 }
 piece('arch',0,w,w>10?11:9)
 for(const side of [-1,1]){
  const reach=side<0?left:right,n=Math.ceil((reach-w/2)/6),step=(reach-w/2)/n
  for(let i=0;i<n;i++)piece('wall',side*(w/2+(i+.5)*step),step,tall?6.2:5)
  piece('bastion',side*reach,6,tall?13:11)
 }
}

// The bake and the tree scatter both keep a margin around the stonework.
// Use the full width of each arch here so a cart can turn as it comes out.
const open=new Map()
for(const p of [...otherSquares,...otherCivic]){
 if(p.kind==='stall')continue // already inside the square
 const k=key(cell(p.x),cell(p.z))
 if(!open.has(k))open.set(k,[])
 open.get(k).push({x:p.x,z:p.z,r:p.r??p.w/2+2,bank:p.kind==='bank'})
}
// Banks were fitted to finished door paths. The circular tree clearance
// is wider than their masonry and must not move the addresses at bake.
export function otherOpen(x,z,pad=0,includeBanks=true){
 const reach=pad+11
 for(let i=cell(x-reach);i<=cell(x+reach);i++)for(let j=cell(z-reach);j<=cell(z+reach);j++){
  const group=open.get(key(i,j))
  if(group)for(const p of group)if((includeBanks||!p.bank)&&(x-p.x)**2+(z-p.z)**2<(pad+p.r)**2)return true
 }
 return false
}
