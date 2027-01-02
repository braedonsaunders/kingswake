import {dishes,cookable,browned,roastTime} from './meals.js'
import {medicines} from './medicine.js'
import {lifeRate} from './life.js'
import {rank,perk} from './growth.js'

const kettle={willowtea:'teaFire',cordial:'coldBrew',nightdrops:'nightBrew'}
const enough=(stock,cost)=>Object.entries(cost).every(([k,n])=>stock[k]>=n)
export function fireRecipe(p,stock,k){
 if(Object.hasOwn(kettle,k)&&perk(p,kettle[k])){
  const d=medicines[k]
  if(enough(stock,d.cost))return d
 }
 if(!Object.hasOwn(dishes,k))return
 const d=dishes[k]
 if(enough(stock,d.cost))return d
 let cost
 if(k==='peasoup'&&perk(p,'potStock'))cost={grain:1,fish:1}
 if(k==='oatcakes'&&perk(p,'berryCake'))cost={grain:2,berries:2}
 if(cost&&enough(stock,cost))return {...d,cost}
}
export function fireList(p,stock){
 const list=cookable(stock)
 if(p?.growth)for(const k of ['peasoup','oatcakes',...Object.keys(kettle)]){
  if(!list.includes(k)&&fireRecipe(p,stock,k))list.push(k)
 }
 return list
}
export const mealTime=(p,d)=>Math.round(d.seconds*(1+(rank(p,'provisioning')-1)*lifeRate.meal))
export const servings=(p,t)=>browned(Math.round(t*10)/10)||t>=roastTime&&perk(p,'bankCoals')?2:1
export const panReady=(p,elapsed)=>browned(elapsed)&&perk(p,'panClock')
