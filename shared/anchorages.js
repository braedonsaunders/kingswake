// The heading points out of each cove, down the clear water between the ships.
import {offset} from './navy.js'
import {fort} from './islandFort.js'
const shoreGear=[
 [['skiff',3.8,-2.4],['ale',-3.6,2.2,2,1,1.1]],
 [['cover',3.6,2.4,1.8,1,1.1],['skiff',-3.8,-2.2]],
 [['logs',3.6,-2.2,3,.66,.78],['ale',-3.6,2.2,2,1,1.1],['cover',3.4,2.8,1.8,1,1.1]],
 [['skiff',3.8,-2],['cover',-3.6,2.6,1.8,1,1.1],['rack',-4,-2,3,.7,2]],
 [['awning',-4.2,-2.2,3.4,2,1.2],['cover',3.6,2.8,1.8,1,1.1],['tent',4.4,-1.8,0,0,-1.1]],
 [['skiff',4.2,-2.4],['cover',-3.8,2.8,1.8,1,1.1],['lamps',3.6,2.6],['tent',-4.6,-2,0,0,1.1]],
 [['awning',4.2,-2.4,3.6,2,1.2],['cover',-3.8,3,1.8,1,1.1],['cover',3.8,3,1.8,1,1.1],['tent',-4.8,-2,0,0,1.1]]
]
const covePrisoners={
 hook:[2.8,-2.8,'Schooner mate','They grabbed me off the skiff at dawn. Much obliged!'],
 gallows:[-2.8,-2.8,'Canal pilot','Cut their signal rope if you can. Thank you!']
}
export const coves=[
 ['lampblack','Lampblack Bay',-17978,-2149,.7854,['mackinaw','swift','scow'],['Enoch Pin','Polly Reeve'],'The smugglers go ashore after dark. Take the cutter while they eat.'],
 ['thimble','The Thimble',-25168,-356,4.43969,['swift','heron','mackinaw'],['Kit Ferry','Ruth Hob'],'Two deserters keep watch over the channel. Their pay is in the tent.'],
 ['tar','Tar Pot',-11416,-7584,3.92699,['scow','schooner','trader'],['Bill Cooper','Moll Flint'],'Follow the smoke. Grubb’s men are boiling pitch.'],
 ['penny','Penny Island',-7498,1861,.3927,['heron','gunscow','trader'],['Clara Dace','Seth Plumb'],'The deserters have a gun scow. The watch changes at dusk.'],
 ['hook','The Bent Hook',5804,3876,3.53429,['brig','swift','gunscow','schooner'],['Giles Bale','Dot Pilch'],'The smugglers keep a fast boat outside the other two.'],
 ['gallows','Gallows Roads',19668,6848,0,['frigate','gunscow','brig','trader'],['Abel Rusk','Nancy Hake'],'Grubb keeps his best gunners here. Silence the lookout first.'],
 ['bolt','The Crossbolt',38096,2888,1.1781,['brig','frigate','schooner','gunscow'],['James Nock','Bess Fell'],'The deserters row their powder ashore. Look for a pair of lamps.']
].map(([id,name,x,z,yaw,hulls,names,story],i)=>{
 const rank=Math.floor(i/2),members=['archer','bandit','corsair','musketeer','captain'].slice(0,2+rank)
 const seed=[...id].reduce((s,k)=>s*31%10007+k.charCodeAt(0),23)
 const c={id:'haven-'+id,name,x,z,yaw,facing:-yaw,hulls,names,story,rank,seed,members,bounty:18+i*9,objects:shoreGear[i],
  bell:i>=4?[-3.6,2.2]:null,prisoner:covePrisoners[id]||null}
 // At the Thimble the shoal reaches another 55 m out from camp.
 const shoal=id==='thimble'?55:0
 c.berths=(i<4?[[-20,61],[19,78]]:[[-29,62],[8,86],[36,56]]).map(([u,v])=>({...offset(c,u,-v-shoal),yaw}))
 return c
})
// On the surveyed bank west of the new cut, beyond the raiders' landing.
const till={...coves[0],id:'haven-till',name:'The Empty Till',x:-35984,z:5027,yaw:.31416,facing:-.31416,
 seed:1561,names:['Sedge Hook','Long Tally'],hulls:['swift','scow','mackinaw'],objects:shoreGear[1],
 story:'They count boats through the Cut. Their bookkeeper takes the night watch.'}
till.berths=[[-20,61],[19,78]].map(([u,v])=>({...offset(till,u,-v),yaw:till.yaw}))
coves.push(till,fort)
export const havenById=new Map(coves.map(c=>[c.id,c]))
export const captainAt=(c,round)=>c.names[round%c.names.length]

// Captains recruit at different landings on each change of watch.
const hands=['orc','human','vesk','dwarf','elf','human','gral']
export const shipmate=(seed,i)=>hands[Math.abs(seed+i)%hands.length]
export const articles=[
 ['Russet Pike','“I buy widows their wood. Strike sail. I count to ten.”'],
 ['Half Hitch','“I collect Customs’ debts. Both ways. Strike sail for ten counts.”'],
 ['Kettle','“My lads are hungry. I take the slow ones. Run.”'],
 ['Flax','“They hanged my brother. I always take the mast first.”'],
 ['Nettle','“I owe the forge a ship. I like the rigging whole.”']
]
