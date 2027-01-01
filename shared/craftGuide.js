import {tradeGoods,fences} from './tradeGoods.js'
// Invert the actual price lists once, on first inspection. Include the material
// tiers even for a player who hasn't made the weapon or garment yet.
import {recipes,tech,furniture,costOf,needOf,tiered,nextTier,timed} from './workshop.js'
import {plans,crafts} from './rules.js'
import {supplies} from './kit.js'
import {dishes} from './meals.js'
import {batches,townTools} from './industry.js'
import {valuables} from './goods.js'
import {BEST} from './ladder.js'

let index
function catalogue(){
 const use=Object.create(null),made=Object.create(null)
 function add(r){
  for(const k in r.cost)if(r.cost[k]>0)(use[k]??=[]).push(r)
  if(r.key&&(!r.tier||r.tier===nextTier({gear:{}},r.id)))(made[r.key]??=[]).push(r)
 }
 for(const [id,[at,name,,,key,n,desc]] of Object.entries(recipes)){
  const yard=Object.keys(batches).find(k=>Object.values(batches[k]).includes(id))
  const p={gear:{}}
  for(let tier=nextTier(p,id);tier<=(tiered(key)&&id!=='elfbow'?BEST:nextTier(p,id));tier++){
   add({id,key:timed(key)?null:key,n,name,desc,tier:tiered(key)?tier:null,at:furniture[at].name,yard:plans[yard]?.name,need:needOf(p,id,tier),cost:costOf(p,id,tier)})
  }
 }
 // A stave won from the Weaver makes the same bow as living heartwood.
 add({id:'elfbow',key:'bow',n:1,name:recipes.elfbow[1],desc:recipes.elfbow[6],at:furniture.bench.name,need:'arms',cost:costOf({goods:{stave:1}},'elfbow')})
 add({name:'Mend half the hull',at:'Ship’s hold',cost:{ribs:1},desc:'Order repairs after the last kit is gone.'})
 add(townTools)
 for(const [key,v] of Object.entries(tradeGoods)){
  const from=fences.filter(f=>f.buy[key]).map(f=>f.name).join(' or ')
  add({key,n:1,name:v.name,at:v.ports?'Harbour markets':'Yellow purse boats',cost:{},
   desc:v.from||('Forbidden. '+v.reason+' Look off '+from+'. At the wheel choose Orders and lift the loose board.')})
 }
 for(const key of ['coinPouch','pursePouch','captainPouch','goldBar']){
  const bar=key==='goldBar'
  add({key,n:1,at:'Treasure maps',name:bar?'Win a great chest':'Share a chest',cost:{},
   desc:(bar?'Try Northwest Bay or earn the three brass pins.':'Take a chart from a pirate camp or a defeated ship. Stay near when the chest opens.')+' Worth '+valuables[key].silver+' silver.'})
 }
 for(const [key,r] of Object.entries(supplies)){
  if(!r.station)add({...r,key,n:r.batch,at:'Inventory'})
  else if(dishes[key]?.tech==='fire')add({...r,key,n:r.batch,at:'Cooking fire'})
 }
 for(const r of Object.values(crafts))add({...r,at:'Crafting'})
 for(const r of Object.values(tech))add({...r,at:'Research',parents:r.parents.map(k=>tech[k].name)})
 for(const r of Object.values(furniture))add({...r,at:'Furnishings'})
 for(const r of Object.values(plans))add({...r,at:'Building'})
 for(const [key,v] of Object.entries(valuables)){
  const piece=key.endsWith('Piece')
  if(piece)add({key,n:1,at:'Salvage',name:key==='goldPiece'?'Search a captain’s bag':'Search a fallen raider',cost:{},
   desc:'The old stamp is out of circulation. A bank pays '+v.silver+' silver for it.'})
  const item=key.endsWith('Bar')?'the stamped bar':piece?'the old coin':'the sealed pouch'
  add({key,n:1,at:'Trade with another player',name:'Ask for '+item,cost:{},
   desc:'Face the other player and choose Trade, then Ask for. '+(piece?'An ':'A ')+v.name+' weighs '+v.weight+' lb and takes one space in the hold. Check both offers before agreeing.'})
 }
 return {use,made}
}
export const usesOf=k=>(index??=catalogue()).use[k]||[]
export const sourcesOf=k=>(index??=catalogue()).made[k]||[]
