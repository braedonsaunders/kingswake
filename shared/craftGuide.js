// Invert the actual price lists once, on first inspection. Include the next two
// grades even for a player who hasn't made the weapon or garment yet.
import {recipes,tech,furniture,costOf,needOf,gradeIn,timed} from './workshop.js'
import {plans,crafts} from './rules.js'
import {supplies} from './kit.js'
import {dishes} from './meals.js'
import {batches,townTools} from './industry.js'
import {isArmour} from './armour.js'
import {isWeapon} from './weapons.js'

let index
function catalogue(){
 const use=Object.create(null),made=Object.create(null)
 function add(r){
  for(const k in r.cost)if(r.cost[k]>0)(use[k]??=[]).push(r)
  if(r.key&&!r.grade)(made[r.key]??=[]).push(r)
 }
 for(const [id,[at,name,,,key,n,desc]] of Object.entries(recipes)){
  const yard=Object.keys(batches).find(k=>Object.values(batches[k]).includes(id))
  for(let grade=0;grade<=(isArmour(key)||isWeapon(key)?2:0);grade++){
   const p={gear:{[key]:grade}}
   if(gradeIn(p,id)!==grade)continue
   add({id,key:timed(key)?null:key,n,name,desc,grade,at:furniture[at].name,yard:plans[yard]?.name,need:needOf(p,id),cost:costOf(p,id)})
  }
 }
 // A stave won from the Weaver makes the same bow as living heartwood.
 add({id:'elfbow',key:'bow',n:1,name:recipes.elfbow[1],desc:recipes.elfbow[6],at:furniture.bench.name,need:'arms',cost:costOf({goods:{stave:1}},'elfbow')})
 add({name:'Mend half the hull',at:'Ship’s hold',cost:{ribs:1},desc:'Order repairs after the last kit is gone.'})
 add(townTools)
 for(const [key,r] of Object.entries(supplies)){
  if(!r.station)add({...r,key,n:r.batch,at:'Inventory'})
  else if(dishes[key]?.tech==='fire')add({...r,key,n:r.batch,at:'Cooking fire'})
 }
 for(const r of Object.values(crafts))add({...r,at:'Crafting'})
 for(const r of Object.values(tech))add({...r,at:'Research',parents:r.parents.map(k=>tech[k].name)})
 for(const r of Object.values(furniture))add({...r,at:'Furnishings'})
 for(const r of Object.values(plans))add({...r,at:'Building'})
 return {use,made}
}
export const usesOf=k=>(index??=catalogue()).use[k]||[]
export const sourcesOf=k=>(index??=catalogue()).made[k]||[]
