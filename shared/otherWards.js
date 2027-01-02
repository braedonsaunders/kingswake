// Ward seats are bearings on the street survey, or the old landing on an
// island. The radius bounds each catchment. No streets are cut by this plan.
import {reserveAt} from './reserves.js'
const seats={
 lamp:[
  ['The Glass Steps',-20553.8,-8012.9,355,'dwarf','shop'],
  ['Chain Market',-20269.3,-7935.6,320,'dwarf','market'],
  ['The Anvils',-20247,-8541,490,'dwarf','smithy'],
  ['Cutters’ Rise',-20358.9,-7746.1,325,'dwarf','workshop'],
  ['Lampblack',-19705,-8380,455,'dwarf','warehouse']],
 cairn:[
  ['The Weighhouse',-30486,3657,305,'dwarf','market'],
  ['Masons’ Hill',-30696,3972,460,'dwarf','workshop'],
  ['The Stone Barns',-30091,3730,350,'dwarf','warehouse'],
  ['Quarry End',-30662,4220,370,'dwarf','smithy']],
 bell:[
  ['The Silver Stair',-30993,2753,310,'elf','shop'],
  ['Bellfounders',-30941,2969,370,'elf','workshop'],
  ['The Grain Hall',-31194,3065,355,'elf','market'],
  ['Mirrorwood',-31323.9,2349.4,460,'elf','school']],
 oak:[
  ['The Elder Court',-28142,2688,270,'elf','market'],
  ['The Sawyers',-28300,2160,415,'elf','workshop'],
  ['The Long Bough',-28899,1559,435,'elf','school']],
 thorn:[
  ['Tusk Gate',-28399,3578,332,'orc','market'],
  ['Shield Row',-28687,3597,330,'orc','smithy'],
  ['The Ox Pens',-28899,3903,315,'orc','stable'],
  ['Split Helm',-27141.2,4064.8,325,'orc','workshop']],
 salt:[
  ['The Fish Steps',-2278,-9152.2,240,'human','market'],
  ['Netters’ Bank',-2453.7,-9314.3,340,'human','workshop'],
  ['Salt Cellars',-2625.6,-9142.4,320,'human','warehouse'],
  ['The Horse Fair',-2101,-9846,410,'human','stable']],
 saint:[
  ['The Pilgrim Steps',-6537,-12502,320,'human','inn'],
  ['Lamp Ferry',-6436.7,-13441,365,'gral','inn'],
  ['The Lower Close',-6299,-14050,475,'human','chapel'],
  ['Pilgrim Market',-5975,-13983,430,'human','market'],
  ['The Bell Road',-5532,-14609,460,'human','inn'],
  ['The Remounts',-5038,-14554,560,'orc','stable'],
  ['The Wainwrights',-4067.7,-14576.1,630,'dwarf','workshop'],
  ['Sheaf Hill',-3371,-14584,530,'human','warehouse'],
  ['The Seven Inns',-2337,-14101,690,'human','inn'],
  ['The Dyers',-1667,-13126,545,'vesk','workshop'],
  ['Abbots’ Hill',-1309,-14152,625,'human','chapel'],
  ['The Upper City',-1305,-13525,535,'human','market'],
  ['The Foundry',-899,-13648,525,'dwarf','smithy'],
  ['The High Roost',-617.4,-14124.9,510,'krell','tower'],
  ['Maple Court',-1368,-12433,590,'elf','shop']],
 elm:[
  ['The Toll Steps',-13439,824,345,'human','market'],
  ['The Long Bolt',-12782,949,445,'dwarf','smithy'],
  ['Shuttle Hill',-12650,1670,441,'elf','workshop'],
  ['The South Watch',-13541.9,2365,360,'orc','tower']],
 pine:[
  ['The White Pines',28667,12741,360,'elf','hall'],
  ['Sap Gatherers',29219,13602,420,'elf','workshop'],
  ['The Amber Fair',29434,13859.8,375,'elf','market'],
  ['The High Looms',29713,13856,410,'elf','shop']],
 rook:[
  ['The Bowyers',7433,4487,275,'human','workshop'],
  ['Pine Crown',7580,4750,235,'human','tower']],
 white:[
  ['The Salt Cloister',25113,-3254,295,'gral','chapel'],
  ['Sounding Hill',25343,-3410,245,'gral','hall']],
 tarn:[
  ['The Eel Weirs',16757,4157,245,'vesk','market'],
  ['Sedge Walk',16580,4370,255,'vesk','workshop']],
 ash:[
  ['Cinder Steps',5324,2721,220,'human','smithy'],
  ['The Coal Court',5434,2970,270,'human','warehouse']]
}
const cell=n=>Math.floor(n/512),key=(i,j)=>i+j*512
const byCell=new Map()
export const otherSeats=[]
for(const [city,list] of Object.entries(seats)){
 for(const [name,x,z,r,people,trade] of list){
  const ward={city,name,people,trade,x,z,r,paved:true,tier:2}
  const seat={...ward,core:{...ward,tier:3}}
  otherSeats.push(seat)
  for(let i=cell(x-r);i<=cell(x+r);i++)for(let j=cell(z-r);j<=cell(z+r);j++){
   const k=key(i,j)
   if(!byCell.has(k))byCell.set(k,[])
   byCell.get(k).push(seat)
  }
 }
}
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
 const n=lot.seed>>>0
 if(lot.kind==='row'||lot.kind==='house'){
  if(n%13===0)lot.kind=trade
  else if(n%19===0)lot.kind='shop'
  else if(tier===3&&n%3)lot.kind='row'
 }
 if(lot.kind==='row'||lot.kind==='house'||lot.kind==='shop'){
  lot.floors=tier===3?2+((n>>>8)%3===0?1:0):1+(n>>>8)%2
 }
 return lot
}

export const otherCivic=[]
export function otherOpen(x,z,pad=0){
 return otherCivic.some(o=>(o.x-x)**2+(o.z-z)**2<(pad+o.w/2)**2)
}
