import {machines} from './transport.js'
import {equipmentKeys,gearName} from './equipment.js'
import {armour,makes,isArmour} from './armour.js'
import {isWeapon,expendables} from './weapons.js'
import {isGun} from './arms.js'
import {cargoKeys,cargoNames} from './goods.js'
import {mealNames} from './meals.js'
import {medicineNames} from './medicine.js'

export const amounts=[1,10,100]
export const testingItems=new Map()
const add=(group,op,key,name,art,options={})=>{
 const id=op+'.'+key
 testingItems.set(id,{id,group,op,key,name,art,...options})
}
for(const [k,m] of Object.entries(machines))add('Vehicles','vehicle',k,m.name,k,{hint:k==='plane'?'On clear water':'On clear ground'})
add('Ammunition','rounds','ammo','Ammunition','shot',{stack:true,hint:'Powder and shot for any gun'})
for(const k of equipmentKeys){
 if(isArmour(k))continue
 const gun=isGun(k),graded=gun||isWeapon(k)
 add(graded||k==='bayonet'?'Weapons':'Tools','gear',k,gearName(k),k,{graded,hint:gun?'Loaded · 10 spare rounds':k==='bow'?'Unlimited plain arrows':''})
}
for(const [k,m] of Object.entries(makes)){
 const pieces=Object.keys(armour).filter(key=>armour[key].make===k)
 add('Armour','set',k,m.name+' set',pieces.find(key=>armour[key].at==='body'),{pieces,graded:true})
}
for(const [k,a] of Object.entries(armour))add('Armour','piece',k,a.name,k,{pieces:[k],graded:!a.free})
add('Goods','goods','gold','Crowns','gold',{stack:true})
for(const k of cargoKeys){
 const name=cargoNames[k]
 const group=expendables[k]||k==='powder'||k==='shot'?'Ammunition':medicineNames[k]||k==='dressing'?'Medicine':mealNames[k]||['food','stew','trailbread','fish'].includes(k)?'Food':'Goods'
 add(group,'goods',k,name[0].toUpperCase()+name.slice(1),k,{stack:true})
}
add('Health and repairs','heal','health','Heal','hp')
add('Health and repairs','feed','food','Feed','food')
add('Health and repairs','repair','repair','Repair ship or floatplane','hammer')
add('Health and repairs','fuel','fuel','Fill floatplane boiler','wood')
