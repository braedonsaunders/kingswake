import {standings,earn} from '../shared/regard.js'
import {isPort,shores} from '../shared/harbors.js'
import {founders} from '../shared/peoples.js'

function refund(p,letter){
 // 1 and 2 marked free outward and return copies. Only a receipt has a price.
 const paid=typeof letter==='number'?letter>2?letter:0:letter?.cost??letter?.price??letter?.paid
 const bill=typeof paid==='number'?{gold:paid}:paid
 for(const [k,n] of Object.entries(bill||{})){
  if(!Number.isSafeInteger(n)||n<=0)continue
  if(k==='gold')p.gold=(p.gold||0)+n
  else if(Object.hasOwn(p.goods||{},k))p.goods[k]+=n
 }
}
export function restoreStanding({w,people}){
 const lake=w.realm
 if(lake?.store)w.parcels={...lake.store,...w.parcels}
 for(const p of Object.values(people)){
  p.standing=standings(p.standing)
  const old=p.realm
  if(old?.bale)p.bale??=old.bale
  for(const letter of Object.values(old?.letters||{}))refund(p,letter)
  const done=new Set(old?.friends||[])
  for(const [id,t] of Object.entries(lake?.tales||{}))if(t?.closed)done.add(id)
  for(const id of done)if(isPort(id))earn(p,{[founders(shores[id])]:5})
  delete p.realm;delete p.quests;delete p.rumour
  if(p.justice){
   delete p.justice.renown;delete p.justice.heal
   for(const entry of Object.values(p.justice.towns||{}))delete entry.standing
  }
 }
 delete w.realm
}
