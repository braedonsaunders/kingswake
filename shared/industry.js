// Everything here is made from a recipe a player can use, with exactly
// the same cost, output and research. The town supplies the labour.
import {recipes,tech,learned} from './workshop.js'
import {seamOf,seamAt} from './materials.js'
import {reserveAt} from './reserves.js'
import {reach} from './stores.js'
import {nearbyGrove} from './grove.js'

export const townTools={name:'Tools',at:'Town forge',cost:{ore:1,wood:1},key:'tools',n:1,desc:'Assign a smith and select Tools in the town book.'}
export const batches={sawpit:{peg:'pins',maplepins:'maplepins'},smokeShed:{whitefish:'cookwhitefish'},smelter:{bar:'cast',mould:'mould',nsteel:'nsteel',ammo:'mouldshot',gunparts:'parts'},woodyard:{peg:'pins',maplepins:'maplepins'}}
export const batch=(kind,k)=>Object.hasOwn(batches[kind]||{},k)?recipes[batches[kind][k]]:null
export function locked(ws,recipe){
 if(!recipe||learned(ws,recipe[2]))return ''
 return 'Study '+tech[recipe[2]].name
}
export const forestProduct=n=>n.form===2?'maple':n.form===3||n.form===7?'gum':null
export function extraWood(n){
 const k=forestProduct(n)
 return k==='maple'?{maple:1}:k==='gum'?{gum:1+(Math.abs(n.x*7)|0)%2}:{}
}
const radius=72
export function inRange(n,b,h){
 return n.y>.1&&n.radius>.09&&Math.hypot(n.x-b.x,n.z-b.z)<=radius&&
  (!h||Math.hypot(n.x-h.x,n.z-h.z)<=reach-8)&&!reserveAt(n.x,n.z)
}
// Count physical sites, including temporarily worked-out rock, separately
// from what a crew could take today. Never offer a tapped tree for felling.
export function resourcesAt(chart,b,h,v={},time=0,tapped=v.hearths?.[h?.id]?.tapped){
 const all={},ready={}
 for(const n of nearbyGrove(chart.source||chart,b.x,b.z,radius)){
  const until=v.felled?.[n.id]
  if(!inRange(n,b,h)||until===-1||until>time+1e6)continue
  const rock=n.type==='rock',k=rock?seamOf(n):forestProduct(n)
  const add=k=>{
   all[k]=(all[k]||0)+1
   if(!v.felled?.[n.id]&&(k==='ore'||!rock||seamAt(v,n,time)))ready[k]=(ready[k]||0)+1
  }
  if(rock&&(!k||!seamAt(v,n,time)))add('ore')
  if(k&&(rock||!tapped?.[n.id]))add(k)
 }
 return {all,ready}
}
export const specialists={mine:['nickel','garnet','soapstone','goldOre','silverOre'],woodyard:['maple','gum']}
export function localError(kind,k,resources){
 if(specialists[kind]?.includes(k)&&!resources.all[k])return 'None within '+radius+' m inside this town'
 return ''
}
