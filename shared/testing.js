import {talents} from './rules.js'
import {hulls} from './navy.js'
import {fighters} from './combat.js'
import {quarry} from './hunt.js'
import {creatures} from './wildlife.js'
import {months} from './season.js'
import {ports} from './harbors.js'
import {sites} from './sites.js'
import {places,kinds} from './gazetteer.js'
import {camps} from './marches.js'
import {seaPosts} from './rovers.js'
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
for(const [k,h] of Object.entries(hulls)){
 if(!h.enemy)add('Ships','ship',k,h.name,'ship',{hint:h.type+' · Nearest clear water'})
 add('Enemy ships','enemy',k,'Enemy '+h.name,'ship',{hint:h.type+' · At sea'})
}
add('Trouble','peace','near','Clear nearby enemies','whole')
add('Trouble','raid','attack','Raid','sword',{hint:'Attack your settlement'})
for(const [k,f] of Object.entries(fighters))add('Trouble','fighter',k,f.name,f.gun||'sword',{hint:'Bandit'})
for(const [k,h] of Object.entries(quarry))if(h.warn)add('Trouble','animal',k,k==='wolf'?'Wolves':creatures[k].name,'bow')

for(const [k,[name,hint,skill,rank]] of Object.entries(talents)){
 add('Skills','points',skill,skill[0].toUpperCase()+skill.slice(1)+' points','whole',{stack:true})
 add('Skills','talent',k,name,'whole',{skill,rank,hint})
}
add('Skills','pardon','wanted','Clear wanted level','gold')
add('Sky','sky','reset','End time and weather preview','compass')
for(const [key,name] of Object.entries({dawn:'Sunrise',morning:'Morning',noon:'Noon',dusk:'Sunset',night:'Midnight'}))
 add('Sky','time',key,name,'lantern',{hint:'Only you see this sky'})
for(const [key,front] of Object.entries({clear:0,cloudy:.55,rain:.82,storm:1.15}))
 add('Sky','weather',key,key[0].toUpperCase()+key.slice(1),'compass',{front,hint:'Weather preview'})
for(const [i,name] of ['End month preview',...months].entries())add('Months','month',String(i),name,'compass',{hint:'Season preview'})

// Positions come from the chart, never from the request. Ports have a
// separate landing on dry ground, while the pin itself is in the channel.
function destination(prefix,q,hint){
 if(!q.name||![q.x,q.z].every(Number.isFinite))return
 add('Travel','go',prefix+'.'+q.id,q.name,'compass',{hint,x:q.landX??q.x,z:q.landZ??q.z})
}
for(const q of ports)destination('port',q,'Port')
for(const q of sites)if(!q.uncharted&&!q.gone&&!q.drift)destination('site',q,q.kind||'Landmark')
for(const q of places)destination('water',q,kinds[q.kind])
for(const q of camps)destination('camp',q,'Bandit camp')
for(const q of seaPosts)destination('post',q,'Sea post')
