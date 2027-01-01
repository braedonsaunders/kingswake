import {plusCoin} from '../shared/purse.js'
import {startSpot} from '../shared/start.js'
import {draw} from '../shared/gear.js'

// Return the price on the receipt, never the trade-in value. Found and
// borrowed vehicles have no receipt. Ordinary cargo goes to the reward chest.
const parts={airframe:{wood:10,maple:3,peg:8,bar:2},floats:{wood:10,maple:2,gum:3,bar:2},wings:{wood:8,cloth:8,peg:6,gum:2},engine:{bar:8,ore:6,oil:3,gold:45}}
const stages=[{airframe:1,peg:4},{floats:1,bar:2},{wings:1,cloth:2},{engine:1,oil:2,gold:25}]
function returnGoods(p,goods,n=1){
 for(const [k,count] of Object.entries(goods||{})){
  if(!Number.isSafeInteger(count)||count<=0)continue
  if(Object.hasOwn(parts,k))returnGoods(p,parts[k],count*n)
  else if(k==='gold')p.gold=plusCoin(p.gold||0,count*n)
  else{const bag=p.held??={};bag[k]=(bag[k]||0)+count*n}
 }
}
function salvage(goods,p){
 if(!goods)return
 for(const k in parts)if(Object.hasOwn(goods,k)){
  if(p)returnGoods(p,{[k]:goods[k]})
  else if(goods[k]>0)for(const [key,n] of Object.entries(parts[k]))goods[key]=(goods[key]||0)+n*goods[k]
  delete goods[k]
 }
}
export function restoreVehicles({w,people},chart){
 const land=w.province,players=Object.values(people),owners=new Map(players.map(p=>[p.id,p]))
 for(const v of Object.values(land.vehicles)){
  if(['car','tractor','truck','roadster'].includes(v.kind)){
   v.kind='wagon';v.name='Dwarven forge wagon';delete v.look
  }
  if(v.kind!=='plane')continue
  const owner=owners.get(v.owner),bag=land.trunks?.[v.id]
  if(owner){
   returnGoods(owner,{gold:v.cost??v.price??v.paid})
   returnGoods(owner,bag?.goods)
   for(const k in bag?.rack)draw(owner,bag,k)
   // A second suit of the same armour cannot go in the pack.
   if(Object.keys(bag?.rack||{}).length)land.piles.push({...startSpot(chart),id:++w.serial,by:owner.name,goods:{},rack:bag.rack,lay:[]})
  }
  for(const p of players){
   if(p.travel?.ride===v.id){p.travel=startSpot(chart,p.id);p.district=''}
   if(p.haul?.ride===v.id)delete p.haul
  }
  if(land.trunks)delete land.trunks[v.id]
  delete land.vehicles[v.id]
 }
 land.builds=land.builds.filter(b=>{
  if(b.kind!=='airSlip')return true
  const p=owners.get(b.owner)
  if(p){
   returnGoods(p,b.paid)
   for(const cost of stages.slice(0,b.planeStage||0))returnGoods(p,cost)
  }
  return false
 })
 for(const p of players){
  for(const goods of [p.goods,p.held,p.ship?.goods,p.own?.goods,...(p.ships||[]).map(s=>s.goods)])salvage(goods,p)
 }
 for(const list of [land.builds,land.piles,land.loot,Object.values(land.trunks||{})])for(const b of list||[])salvage(b.goods)
 if(w.workshop?.known)delete w.workshop.known.flight
 for(const k in parts)if(w.workshop?.made)delete w.workshop.made[k]
}
