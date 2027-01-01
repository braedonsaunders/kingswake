import {rigOf} from './iceFleet.js'
import {settleSites} from './settle/index.js'
import {roadStops} from './sites.js'
import {placeWorld} from './jobs.js'
import {ports} from './harbors.js'
import {reserveAt} from './reserves.js'
import {roadLines,toRoad,wagonDistance} from './roads.js'
import {trunks} from './trunks.js'
import {ours} from './clans.js'
// Loads for whoever has a horse, a cart or a wagon. Every village on a road has
// one waiting at its door each day, there is always something to take back to
// where the last one came from, and whoever comes often is paid better for it.
// p.haul is what is on the way, p.hauls how many each place has had from them,
// p.hauled the last trip. What is loaded is also on the vehicle, to be seen.
const {hypot,floor,round,min,sin,cos}=Math
const DAY=2400
export const freight={
 flour:{one:'sack of flour',many:'sacks of flour',weight:62,prop:'sack'},
 oats:{one:'sack of oats',many:'sacks of oats',weight:55,prop:'sack'},
 pork:{one:'barrel of salt pork',many:'barrels of salt pork',weight:110,prop:'barrel'},
 nails:{one:'keg of nails',many:'kegs of nails',weight:80,prop:'keg'},
 lampoil:{one:'case of lamp oil',many:'cases of lamp oil',weight:70,prop:'crate'},
 shingles:{one:'bundle of shingles',many:'bundles of shingles',weight:60,prop:'crate'},
 butter:{one:'tub of butter',many:'tubs of butter',weight:50,prop:'keg'},
 apples:{one:'crate of apples',many:'crates of apples',weight:45,prop:'crate'},
 potatoes:{one:'sack of potatoes',many:'sacks of potatoes',weight:60,prop:'sack'},
 maple:{one:'keg of maple syrup',many:'kegs of maple syrup',weight:75,prop:'keg'},
 empties:{one:'empty barrel',many:'empty barrels',weight:40,prop:'barrel'}
}
export const amount=(k,n)=>n+' '+freight[k][n===1?'one':'many']
const shop=['store','mill','inn','cookhouse','depot','station'],from={mill:['flour','shingles','oats'],shop:['flour','oats','pork','nails','lampoil'],farm:['potatoes','butter','apples','maple','empties']}
const stops=new Set(roadStops.map(r=>r.id))
export const ends=settleSites.filter(s=>stops.has(s.id)&&(s.settle?.people||[]).length>2).map(s=>{
 const all=s.settle.buildings||[],b=shop.map(t=>all.find(b=>b.type===t&&b.open)).find(Boolean)||all.find(b=>b.open)||all[0]
 // Before the door, and to one side of whoever comes out of it.
 const d=(b?._d??b?.d??6)/2+2.9,a=b?.a||0,at=b?placeWorld(s.settle,(b.x||0)+sin(a)*d+cos(a)*1.3,(b.z||0)+cos(a)*d-sin(a)*1.3):{x:s.x,z:s.z}
 return {id:s.id,name:s.name,x:at.x,z:at.z,deals:from[b?.type==='mill'?'mill':shop.includes(b?.type)?'shop':'farm']}
})
// A team can also pick up a load at a livery gate or the outside
// stair of a town on the road. Island towns still trade by water.
for(const s of roadStops)if(s.id.startsWith('livery.')){
 ends.push({id:s.id,name:s.name,x:s.x,z:s.z,deals:from.farm})
}
for(const [id,kind,,l] of roadLines)if(kind==='gate'){
 const x=l[2],z=l[3]
 if(reserveAt(x,z)||!toRoad(x,z,110))continue
 ends.push({id:'gate.'+id,name:ports.find(p=>p.id===id).name,x,z,deals:from.shop})
}
export const endById=new Map(ends.map(e=>[e.id,e]))
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return (h^h>>>13)>>>0}
const crow=(a,b)=>hypot(a.x-b.x,a.z-b.z)/1000
// Normal road pace in metres per second, allowing for bends in a wagon.
const pace={horse:5.46,buggy:7.14,carriage:6.392,wagon:18}
function trip(a,b){
 const d=wagonDistance(a,b)
 return d/1000
}
// Keep the old day's range in road kilometres. A bridge is a way across,
// even when the straight line between the doors goes over open water.
const known=new Map()
export function reachable(chart,id){
 let list=known.get(id);if(list)return list
 const a=endById.get(id);if(!a)return []
 list=ends.filter(b=>{
  if(b===a||crow(a,b)<1.8)return false
  const road=wagonDistance(a,b)
  return road<=16900
 }).map(b=>b.id)
 known.set(id,list);return list
}
// Who has had many loads from the same hands pays a little more: up to 30%.
export const regular=(p,id)=>min(6,p.hauls?.[id]||0)/20
export const room=(kind,k)=>min(24,floor((trunks[kind]?.weight||0)/freight[k].weight))
export function offerAt(chart,time,p,id,kind='buggy'){
 const a=endById.get(id);if(!a||!trunks[kind])return null
 const back=p.hauled?.to===id&&endById.has(p.hauled.from)&&p.hauled.from!==id,near=reachable(chart,id)
 const seed=id+'.'+floor((time||0)/DAY)+'.'+(p.hauls?.[id]||0)
 const to=endById.get(back?p.hauled.from:near[hash(seed)%near.length]);if(!to)return null
 const k=a.deals[hash(seed+'k')%a.deals.length],n=room(kind,k);if(!n)return null
 const km=trip(a,to)
 if(!Number.isFinite(km))return null
 return {from:id,to:to.id,k,n,km:round(km*10)/10,seconds:round(km*1000/pace[kind]),back,pay:round((4+.0052*n*freight[k].weight*km)*(1+regular(p,to.id)))}
}
// The vehicle that is meant: theirs or a clan friend's, standing by the door.
const cartAt=(land,p,e)=>{
 let best=null,near=34
 for(const v of Object.values(land.vehicles||{})){
  if(rigOf(v)||!trunks[v.kind]||!ours(v.owner,p)||Math.abs(v.v||0)>.6)continue
  const d=hypot(v.x-e.x,v.z-e.z);if(d<near){best=v;near=d}
 }
 return best
}
export const endAt=(q,reach=4)=>q&&ends.find(e=>hypot(e.x-q.x,e.z-q.z)<reach)
// What can be done here, for the one who asks and for the lake that answers.
export function haulHere(chart,w,p,q,reach=4){
 if(!q||q.ride||q.swim||q.deck||q.row||q.aboard)return null
 const e=endAt(q,reach);if(!e)return null
 const land=w.province,h=p.haul,cart=h&&land.vehicles?.[h.ride]
 if(h?.to===e.id&&cart&&hypot(cart.x-e.x,cart.z-e.z)<34&&Math.abs(cart.v||0)<=.6)return {op:'unload',end:e,cart,haul:h}
 const v=cartAt(land,p,e);if(!v||v.load&&v.load.by!==p.id)return null
 // The same load again only when what carried it is gone.
 if(h?.from===e.id&&cart)return null
 const o=offerAt(chart,w.time,p,e.id,v.kind)
 return o&&{op:'load',end:e,cart:v,haul:o,instead:!!(h&&cart)}
}
