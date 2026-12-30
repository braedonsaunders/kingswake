// Invented ships. Each captain chooses work on these soundings. The first
// point is a berth, clear of the trade lane even with two ships alongside.
export const seaPosts=[
 ['float','The Rag Fair','market',8400,-1970,'Stolen stores. Anchor to trade cloth for powder.'],
 ['tap','The Last Drop','tavern',12500,1500,'Anchor alongside the old hulk for a meal and a tip.'],
 ['gaol','The Strongbox','prison',18200,-6900,'Take the turnkey’s ship and anchor to free the prisoners.'],
 ['bones','The Broken Keel','wreck',22300,2100,'Beat the wreckers to the strongroom. Stop alongside.'],
 ['keep','Fort Flintlock','fort',26760,-4280,'Silence the mortar ship to open the magazine.'],
 ['boom','The Red Gate','blockade',31900,1100,'The guard boats carry the key to the chain.']
].map(([id,name,kind,x,z,story])=>({id,name,kind,x,z,story}))

export const rigs={
 cutter:{hull:'heron',paint:'night',rig:'lateen',cloth:'silk',deck:'bolt',order:'sheet'},
 pack:{hull:'gunscow',paint:'ox',rig:'lug',battery:'drake',deck:'falcon',order:'gun'}
}
export const rovers=[
 ['needle','The Needle','cutter','gull','float',42,1,'Keep clear of her hooks. A smoke screen fools her.',[[8550,-1900],[6100,1100],[6500,-2550],[10800,-3950]]],
 ['tongs','The Tongs','pack','chain','gaol',105,2,'Three gunboats. Cut the sails of the one coming round behind.',[[18400,-6850],[15100,-5770],[21300,-5910],[22100,-7910]],['Pincer','Anvil']],
 ['gate','The Lock','pack','grubb','boom',125,2,'They rake both sides of the channel. Strike one wing first.',[[31700,1150],[29400,-1300],[30850,-2300],[33100,1900]],['Latch','Bar']],
 ['snip','The Snip','cutter','gull','bones',60,1,'A thief in a great hurry. Make smoke when she throws hooks.',[[22450,2060],[24600,300],[20000,1320],[23700,4100]]]
].map(([id,name,role,faction,home,bounty,rank,story,points,wing=[]])=>{
 const stops=points.map(([x,z])=>({x,z}))
 return {id,name,role,faction,home,bounty,rank,story,stops,wing,hull:rigs[role].hull,...stops[0]}
})
export const roverById=new Map(rovers.map(r=>[r.id,r]))

export const tap=seaPosts.find(p=>p.id==='tap')
Object.assign(tap,{L:43,B:12,yaw:0,type:'wreck',key:'tap',speed:0})
export const alongsidePost=s=>Math.abs(s.x-tap.x)<40&&Math.abs(s.z-tap.z)<46&&Math.hypot(s.x-tap.x,Math.max(0,Math.abs(s.z-tap.z)-15))<37?tap:null
