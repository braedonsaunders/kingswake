import {crowns} from './purse.js'

// Supplies topped up in the pack when coming alongside a port or home pier.
export const alongsideKeys=['food','oil','powder','shot']
export const alongsideTargets={food:6,oil:4,powder:12,shot:12}
export const alongsideNames={food:'rations',oil:'lamp oil',powder:'powder',shot:'shot'}

// Matches shop prices in shared/shops.js: food 2, oil 3, powder & shot 4 per 6.
export function alongsidePrice(k,n){
 if(!(n>0))return 0
 if(k==='food')return n*2
 if(k==='oil')return n*3
 if(k==='powder'||k==='shot')return Math.ceil(n*4/6)
 return 0
}
export function maxAffordSupply(k,want,gold){
 let n=Math.max(0,Math.floor(want))
 while(n>0&&alongsidePrice(k,n)>gold)n--
 return n
}
export function alongsideLine({taken={},bought={},shotText='',cost=0,fromHold=false,fromStores=false}){
 const parts=[]
 for(const k of alongsideKeys){
  const n=(taken[k]||0)+(bought[k]||0)
  if(n>0)parts.push(n+' '+alongsideNames[k])
 }
 if(shotText)parts.push(shotText)
 if(!parts.length)return ''
 const sources=[fromHold&&'hold',fromStores&&'stores',cost>0&&(fromHold||fromStores)&&'port'].filter(Boolean)
 const head=cost>0?(sources.length?'Restocked ('+sources.join(' & ')+'): ':'Restocked: '):'Taken from '+(sources.join(' & ')||'stores')+': '
 return head+parts.join(', ')+(cost>0?'  ·  −'+crowns(cost):'  ·  free')
}
