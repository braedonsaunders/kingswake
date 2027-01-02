import {threats} from './hunt.js'
import {ports} from './harbors.js'
import {clearings} from './clearings.js'

// Recovered goods are shared. The raiders are the remnants of four
// different companies and fight in their old formations.
const records={
 west:['The Last Toll','A pair of deserters stole a widow’s winter stores. She heard a bell on the far bank.','Red ferry bell',0],
 oak:['Sawbones’ Hill','The log drivers found a broken raft. All the axe heads had been pried from their hafts.','Driver’s bronze tally',1],
 veil:['The Reed Blind','Pilots have seen lanterns under the reeds. The lights draw laden ferries into the mud.','Hooded signal lamp',2],
 thorn:['Bastion of Thorns','Three of the old watch sold their keys. One still wears the captain’s cloak.','Warden’s seal',3],
 cairn:['The Empty Measure','Someone has been buying rye with hollow weights. Follow the trail of spilled grain.','False pound weight',1],
 elm:['The Gallows Wood','The patrol that deserted at Narrow Port still flies its old colours at midnight.','Blue elm pennon',3],
 lamp:['An Unlit Wick','A cart of lamp oil vanished uphill in broad daylight. The guards blame ghosts.','Oilman’s silver cap',2],
 saint:['The Bell Thieves','An abbey novice followed the tracks of the bell cart to a rough camp by the water.','Abbey clapper',1],
 salt:['The Penny War','Soldiers on half pay have begun taxing the salt road. The council cannot spare a single sword.','Defaced copper penny',0],
 kiln:['Splinter Company','The kiln guard are selling black powder to the lords. Find the missing cask.','Stamped powder horn',2],
 rook:['A Rook in Winter','One of the fort’s old captains has raised a new standard outside the walls.','Broken knight’s spur',3],
 white:['The Hollow Stair','Two messengers wore the same face. Only one left the cloister. The other took the silver.','Chalice of the steps',0],
 crown:['A Crown of Nails','The garrison paymaster has a payroll in his strongbox. Some of those names are still at court.','The missing payroll',3],
 bell:['The Blue Window','A glass cutter saw his own work in a robber’s shield. His apprentices are still waiting to be paid.','Blue glass token',2],
 pine:['The Drowned Road','Oars went missing in the night. A torch on the next shore marks where the thieves made land.','Carved pine blade',1],
 tarn:['The Weir Cutters','Masked men cut the nets and took a season of smoked fish. The village wants its share back.','Lead net weight',0],
 drift:['The Last Raft','A ferryman was turned out of his own boat at dawn. He traced the smoke to a distant shore.','Worn rowlock',1],
 powder:['The Wrong Bell','Someone rang the wind bell from the bog. While the watch counted heads, a crew walked off with the winter pay.','Brass pay token',2],
 ash:['Ash and Antler','The charcoal burners watched a line of mail disappear into the trees. The iron is still warm.','Black iron torc',3]
}
const parties=[['bandit','outrider'],['archer','bandit','bandit'],['vanguard','archer','outrider'],['captain','vanguard','archer','bandit']]
const companies={
 oak:['archer','mauler','bandit'], veil:['vanguard','musketeer','outrider'],
 elm:['captain','musketeer','duelist','bandit'], cairn:['archer','bandit','duelist'],
 kiln:['mauler','musketeer','outrider'],rook:['captain','vanguard','musketeer','duelist'],
 pine:['corsair','bandit','outrider'],drift:['archer','corsair','bandit'],
 lamp:['duelist','archer','mauler'],crown:['captain','musketeer','mauler','duelist']
}
// Distinct roadside camp furnishings so no two marches camps look alike.
const campGear={
 west:[['cover',-3.6,2.4,1.8,1,1.1],['ale',-3.2,-1.6,2,1,1.1]],
 oak:[['logs',3.6,-1.6,3,.66,.78],['cart',-3.8,2.2,2,1,1]],
 veil:[['lamps',3.6,2.4],['cover',-3.4,2.8,1.8,1,1.1]],
 thorn:[['cover',3.6,2.8,1.8,1,1.1],['cover',-3.6,2.8,1.8,1,1.1],['tent',3.8,-2.2,0,0,-.9]],
 cairn:[['cart',3.6,2.6,2,1,1],['ale',-3.6,-1.4,2,1,1.1]],
 elm:[['awning',-4.2,-1.4,3.4,2,1.2],['cover',3.6,2.6,1.8,1,1.1],['tent',4,-2.2,0,0,-1.0]],
 lamp:[['lamps',-3.4,2.6],['lamps',3.6,-1.4],['cover',3.4,2.8,1.8,1,1.1]],
 saint:[['cart',-3.8,2.2,2,1,1],['cover',3.6,2.4,1.8,1,1.1]],
 salt:[['cover',-3.2,2.6,1.8,1,1.1],['logs',3.8,-1.8,3,.66,.78]],
 kiln:[['logs',-3.8,-1.6,3,.66,.78],['cover',3.6,2.8,1.8,1,1.1]],
 rook:[['rack',3.8,-2.2,3,.7,2],['cover',-3.6,2.6,1.8,1,1.1],['tent',-4.2,-1.8,0,0,1.1]],
 white:[['ale',3.4,-1.8,2,1,1.1],['cover',-3.4,2.4,1.8,1,1.1]],
 crown:[['awning',3.8,-1.8,3.4,2,1.2],['cover',-3.6,2.6,1.8,1,1.1],['tent',-4.2,-1.8,0,0,1.1]],
 bell:[['rack',-3.8,-1.8,3,.7,2],['cover',3.6,2.4,1.8,1,1.1]],
 pine:[['skiff',3.6,-2.2],['cover',-3.4,2.6,1.8,1,1.1]],
 tarn:[['skiff',-3.6,-2.2],['ale',3.4,2.2,2,1,1.1]],
 drift:[['skiff',3.8,-1.8],['logs',-3.6,2.6,3,.66,.78]],
 powder:[['logs',3.4,-2.6,3,.66,.78],['tent',-3.6,-2,0,0,-.9],['cover',3,2,1.4,1,1]],
 ash:[['rack',-3.8,-1.8,3,.7,2],['logs',3.8,2.6,3,.66,.78],['tent',4.2,-2,0,0,-1.0]]
}
const marchDogs={
 oak:[2.4,3.4,-1.8,3.8],
 crown:[2.2,3.6,-2.2,3.6]
}
const marchPrisoners={
 thorn:[-2.4,-2.4,'Watchman’s clerk','They jumped me at dusk for the gate keys. Obliged!'],
 elm:[2.6,1.6,'Pedlar','Never thought I’d see a friendly face in these pines.'],
 salt:[2.6,-2.2,'Salt carter','My wagon’s down the road. Thank you kindly!'],
 rook:[2.8,2.4,'Dispatch rider','My coat’s gone, but my bones are whole. Much obliged!'],
 crown:[2.4,-2.8,'Pay clerk','They took the strongbox and left me tied to the stake.'],
 drift:[-2.6,-2.4,'Ferry hand','They took my boat at dawn. You saved my neck!']
}
export const marches=ports.map(port=>{
 const [name,story,prize,rank]=records[port.id],[x,z,facing]=clearings[port.id]
 const reward=[{food:6,wood:7,gold:4},{ore:4,wood:12,gold:6},{ore:6,stone:10,gold:10},{ore:9,stone:14,gold:18}][rank]
 const members=companies[port.id]||parties[rank],objects=campGear[port.id]||[]
 const seed=[...port.id].reduce((s,k)=>s*31%10007+k.charCodeAt(0),11)
 const hasBell=rank>=2||port.id==='saint'
 return {id:'road-'+port.id,x,z,facing,name,story,prize,port,rank,seed,reward,members,objects,
  bell:hasBell?[-4.2,2.4]:null,
  reserve:hasBell&&port.id!=='ash'?1:0,
  dog:marchDogs[port.id]||null,
  prisoner:marchPrisoners[port.id]||null,
  effect:'Road secured at '+port.name}
})
export const byRoad=new Map(marches.map(c=>[c.id,c]))
export function roadThreat(w,p,radius=15){
 return threats(w?.province).some(e=>!e.warn&&Math.hypot(e.x-p.x,e.z-p.z)<radius)||w?.province?.enemies?.some(e=>e.hp>0&&!e.trainer&&!e.calm&&!e.surrendered&&Math.hypot(e.x-p.x,e.z-p.z)<radius)
}

import {campSite,outlawPlaces} from './outlaws.js'
import {dens} from './clearings.js'
export const hideouts=outlawPlaces.map(row=>campSite(row,dens[row[0]],ports))
export const camps=[...marches,...hideouts]
for(const c of hideouts)byRoad.set(c.id,c)
import {factionAt} from './factions.js'
for(const c of camps)c.faction=factionAt(c.x,c.z)
