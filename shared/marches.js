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
 elm:['The Gallows Wood','The patrol that deserted at Elmwatch still flies the king’s colours at midnight.','Blue elm pennon',3],
 lamp:['An Unlit Wick','A cart of lamp oil vanished uphill in broad daylight. The guards blame ghosts.','Oilman’s silver cap',2],
 saint:['The Bell Thieves','An abbey novice followed the tracks of the bell cart to a rough camp by the water.','Abbey clapper',1],
 salt:['The Penny War','Soldiers on half pay have begun taxing the salt road. The council cannot spare a single sword.','Defaced copper penny',0],
 kiln:['Splinter Company','The kiln guard are selling black powder to the lords. Find the missing cask.','Stamped powder horn',2],
 rook:['A Rook in Winter','One of the fort’s old captains has raised a new standard outside the walls.','Broken knight’s spur',3],
 white:['The Hollow Stair','Two messengers wore the same face. Only one left the cloister. The other took the silver.','Chalice of the steps',0],
 crown:['A Crown of Nails','The king’s last paymaster has a payroll in his strongbox. Some of those names are still at court.','The king’s last payroll',3],
 bell:['The Blue Window','A glass cutter saw his own work in a robber’s shield. His apprentices are still waiting to be paid.','Blue glass token',2],
 pine:['The Drowned Road','Oars went missing in the night. A torch on the next shore marks where the thieves made land.','Carved pine blade',1],
 tarn:['The Weir Cutters','Masked men cut the nets and took a season of smoked fish. The village wants its share back.','Lead net weight',0],
 drift:['The Last Raft','A ferryman was turned out of his own boat at dawn. He traced the smoke to a distant shore.','Worn rowlock',1],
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
export const marches=ports.map(port=>{
 const [name,story,prize,rank]=records[port.id],[x,z,facing]=clearings[port.id]
 const reward=[{food:6,wood:7,gold:4},{ore:4,wood:12,gold:6},{ore:6,stone:10,gold:10},{ore:9,stone:14,gold:18}][rank]
 return {id:'road-'+port.id,x,z,facing,name,story,prize,port,rank,reward,members:companies[port.id]||parties[rank],effect:'Road secured at '+port.name}
})
export const byRoad=new Map(marches.map(c=>[c.id,c]))
export function roadThreat(w,p,radius=15){
 return threats(w?.province).some(e=>!e.warn&&Math.hypot(e.x-p.x,e.z-p.z)<radius)||w?.province?.enemies?.some(e=>e.hp>0&&!e.calm&&Math.hypot(e.x-p.x,e.z-p.z)<radius)
}

import {campSite,outlawPlaces} from './outlaws.js'
import {dens} from './clearings.js'
export const hideouts=outlawPlaces.map(row=>campSite(row,dens[row[0]],ports))
export const camps=[...marches,...hideouts]
for(const c of hideouts)byRoad.set(c.id,c)
