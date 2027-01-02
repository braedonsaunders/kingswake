import {crowns} from './purse.js'
import {trees} from './growth.js'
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
import {monsters} from './monsters.js'
import {mealNames} from './meals.js'
import {medicineNames} from './medicine.js'

export const amounts=[1,10,100]
export const testingItems=new Map()
const add=(group,op,key,name,art,options={})=>{
 const id=op+'.'+key
 testingItems.set(id,{id,group,op,key,name,art,...options})
}
for(const [k,m] of Object.entries(machines))add('Vehicles','vehicle',k,m.name,k,{hint:'On clear ground'})
add('Ammunition','goods','ammo','Ammo','ammo',{stack:true,hint:'One round per shot for any gun'})
for(const k of equipmentKeys){
 if(isArmour(k))continue
 const gun=isGun(k),tiered=gun||isWeapon(k)
 add(tiered||k==='bayonet'?'Weapons':'Tools','gear',k,gearName(k),k,{tiered,hint:gun?'Loaded · 10 spare rounds':k==='bow'?'Unlimited plain arrows':''})
}
for(const [k,m] of Object.entries(makes)){
 const pieces=Object.keys(armour).filter(key=>armour[key].make===k)
 add('Armour','set',k,m.name+' set',pieces.find(key=>armour[key].at==='body'),{pieces,tiered:true})
}
for(const [k,a] of Object.entries(armour))add('Armour','piece',k,a.name,k,{pieces:[k],tiered:!a.free})
add('Goods','goods','gold',crowns(1),'gold',{stack:true})
for(const k of cargoKeys){
 if(k==='ammo')continue
 const name=cargoNames[k]
 const group=expendables[k]?'Ammunition':medicineNames[k]||k==='dressing'?'Medicine':mealNames[k]||['food','stew','trailbread','fish'].includes(k)?'Food':'Goods'
 add(group,'goods',k,name[0].toUpperCase()+name.slice(1),k,{stack:true})
}
add('Health and repairs','heal','health','Heal','hp')
add('Health and repairs','feed','food','Feed','food')
add('Health and repairs','repair','repair','Repair ship','hammer')
for(const [k,h] of Object.entries(hulls)){
 if(!h.enemy)add('Ships','ship',k,h.name,'ship',{hint:h.type+' · Nearest clear water'})
 add('Enemy ships','enemy',k,'Enemy '+h.name,'ship',{hint:h.type+' · At sea'})
}
add('Trouble','peace','near','Clear nearby enemies','whole')
for(const [k,m] of Object.entries(monsters))add('Monsters','monster',k,m.name,'ship',{hint:'Your ship · Deep water'})
add('Monsters','monster','away','Send it down','whole')
add('Trouble','raid','attack','Raid','sword',{hint:'Attack your settlement'})
for(const [k,f] of Object.entries(fighters))add('Trouble','fighter',k,f.name,f.gun||'sword',{hint:'Bandit'})
for(const [k,h] of Object.entries(quarry))if(h.warn)add('Trouble','animal',k,k==='wolf'?'Wolves':creatures[k].name,'bow')

for(const tree of trees){
 add('Skills','practice',tree.id,tree.name,'whole',{stack:true,hint:'Raise the rank by the selected amount, up to 100'})
 for(const step of tree.perks)if(step.options.length>1)for(const o of step.options){
  add('Skills','fork',o.id,o.name,'whole',{tree:tree.id,rank:step.rank,hint:tree.name+' '+step.rank+' · '+o.text})
 }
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
for(const q of sites)if(!q.uncharted)destination('site',q,q.kind||'Landmark')
for(const q of places)destination('water',q,kinds[q.kind])
for(const q of camps)destination('camp',q,'Bandit camp')
for(const q of seaPosts)destination('post',q,'Sea post')
