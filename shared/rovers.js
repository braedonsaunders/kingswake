import {crowns} from './purse.js'
// Invented ships. Each captain chooses work on these soundings. The first
// point is a berth, clear of the trade lane even with two ships alongside.
export const seaPosts=[
 ['float','The Rag Fair','market',8400,-1970,'Stolen stores. Anchor to trade cloth for cannon shot.'],
 ['tap','The Last Drop','tavern',12500,1500,'Anchor alongside the old hulk for a meal and a tip.'],
 ['gaol','The Strongbox','prison',18200,-6900,'Take the turnkey’s ship and anchor to free the prisoners.'],
 ['bones','The Broken Keel','wreck',22300,2100,'Beat the wreckers to the strongroom. Stop alongside.'],
 ['keep','Fort Flintlock','fort',26760,-4280,'Silence the mortar ship to open the magazine.'],
 ['boom','The Red Gate','blockade',31900,1100,'The guard boats carry the key to the chain.']
].map(([id,name,kind,x,z,story])=>({id,name,kind,x,z,story,L:id==='keep'?34:43,B:id==='keep'?28:12,yaw:0,type:'wreck',key:id,speed:0}))

export const rigs={
 cutter:{hull:'heron',paint:'dwarf',rig:'lateen',cloth:'silk',deck:'bolt',order:'sheet'},
 ram:{hull:'tug',paint:'dwarf',frame:'beak',order:'sheet'},
 fire:{hull:'scow',paint:'orc',deck:'pot',rig:'lateen',order:'sheet'},
 mortar:{hull:'barge',paint:'human',deck:'pot',frame:'iron',order:'gun'},
 boarders:{hull:'crown',paint:'orc',hold:'hammocks',rig:'square',order:'steel'},
 dread:{hull:'dreadnought',paint:'dwarf',rig:'square',battery:'basilisk',frame:'iron',order:'gun'},
 pack:{hull:'gunscow',paint:'human',rig:'lug',battery:'drake',deck:'falcon',order:'gun'}
}
const waters={ox:'lamp',match:'kiln',needle:'pine',tongs:'veil',assize:'crown'}
export const rovers=[
 ['needle','The Gale-Spire','cutter','gull','float',42,1,'Hail Kit Squall west of Valnairia in the morning. Smoke her spar and pin it to the pontoon.',[[26448,12032],[25445,11334],[24002,10329],[24701,10816]]],
 ['tongs','The Sedge-Barge','pack','chain','gaol',105,2,'At first light, hail the Sedge-Barge off Reed-Hold. Hook the key on Pincer’s yard before Anvil hauls the net tight.',[[-25302,545],[-26427,373],[-24459,674],[-23679,794]],['Pincer','Anvil']],
 ['gate','The Lock','pack','grubb','boom',125,2,'Long guns and hot shot. Break one wing first.',[[31700,1150],[29400,-1300],[30850,-2300],[33100,1900]],['Latch','Bar']],
 ['press','The Press Gang','boarders','gull','tap',145,2,'Use grape before the hooks catch. Marines guard the guns.',[[12300,1600],[9000,1500],[10700,-1800],[13500,750]]],
 ['match','The Red Tusk','fire','cinder','bones',85,1,'Hail Old Kiln north of Ash Isle after noon. Flood his fuse trough with your bow wave.',[[382,186],[1114,-3020],[2140,-7516],[1611,-5199]]],
 ['ox','The Forge-Breaker','ram','grubb','boom',120,2,'Hail Brass Tooth off Stone Keel in winter or late afternoon. Watch the steam and dodge the last two bubbles.',[[-18545,-7255],[-16520,-7153],[-13652,-7007],[-15097,-7080]]],
 // Cross the shoals through the same gap on both legs of the southern run.
 ['bellows','The Pinion-Roost','mortar','chain','keep',180,3,'Hail at noon between Fort Flintlock and the shore below High-Pinion. The bird marks mortar shot. Cut the tether inside 120 m.',[[27050,-4520],[28500,2500],[25450,10750],[28500,2500],[27050,-4520],[28400,-6000],[31700,-6800],[27900,-7700]]],
 ['assize','The Sovereign’s Debt','dread','grubb','gaol',420,4,'At six stars, hail Grubb off High-Anchor at midnight. Watch which witness signals. Break the scales and rake the stern.',[[32348,-8129],[33162,-4564],[34302,431],[33712,-2152]],['Writ','Summons']],
 ['snip','The Snip','cutter','gull','bones',60,1,'Chain shot, then hooks. Make smoke and run.',[[22450,2060],[24600,300],[20000,1320],[23700,4100]]]
].map(([id,name,role,faction,home,bounty,rank,story,points,wing=[]])=>{
 const stops=points.map(([x,z])=>({x,z}))
 return {id,name,role,faction,home,waters:waters[id],bounty,rank,story,stops,wing,circuit:id==='bellows',hull:id==='ox'?'liner':rigs[role].hull,...stops[0]}
})
export const roverById=new Map(rovers.map(r=>[r.id,r]))

// Swept keel with rounded ends, the same shape the ships collide with.
export function nearPost(s,d){
 for(const p of seaPosts){
  if(Math.abs(s.x-p.x)>d||Math.abs(s.z-p.z)>d+22)continue
  if((s.x-p.x)**2+Math.max(0,Math.abs(s.z-p.z)-(p.L-p.B)*.5)**2<d*d)return p
 }
}
export const service={
 tap:'Ale and stew · '+crowns(3),float:'Trade 1 cloth for 4 chain shot',gaol:'Free the prisoners',
 bones:'Lift the strongbox',keep:'Open the magazine',boom:'Cut the blockade chain'
}
export const guards={gaol:'tongs',boom:'gate',keep:'bellows'}
export const alongsidePost=s=>nearPost(s,37)
export const served=(p,s,f,t)=>p.id==='tap'?s.roundAt>t:p.id==='float'?s.boughtAt>t:f.posts?.[p.id]>t

export const gateEnds=[-15,15].map(d=>({...seaPosts.find(p=>p.id==='boom'),L:10,B:9,z:1100+d}))
