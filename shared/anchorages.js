// The heading points out of each cove, down the clear water between the ships.
import {offset} from './navy.js'
import {fort} from './islandFort.js'
export const coves=[
 ['lampblack','Lampblack Bay',-17956,-2128,.7854,['mackinaw','swift','scow'],['Enoch Pin','Polly Reeve'],'The smugglers go ashore after dark. Take the cutter while they eat.'],
 ['thimble','The Thimble',-25256,-364,4.31969,['swift','heron','mackinaw'],['Kit Ferry','Ruth Hob'],'Two deserters keep watch over the channel. Their pay is in the tent.'],
 ['tar','Tar Pot',-11416,-7584,3.92699,['scow','schooner','trader'],['Bill Cooper','Moll Flint'],'Follow the smoke. Grubb’s men are boiling pitch.'],
 ['penny','Penny Island',-7504,1836,.3927,['heron','gunscow','trader'],['Clara Dace','Seth Plumb'],'The deserters have a gun scow. The watch changes at dusk.'],
 ['hook','The Bent Hook',5804,3876,3.53429,['brig','swift','gunscow','schooner'],['Giles Bale','Dot Pilch'],'The smugglers keep a fast boat outside the other two.'],
 ['gallows','Gallows Roads',19668,6848,0,['frigate','gunscow','brig','trader'],['Abel Rusk','Nancy Hake'],'Grubb keeps his best gunners here. Silence the lookout first.'],
 ['bolt','The Crossbolt',38096,2888,1.1781,['brig','frigate','schooner','gunscow'],['James Nock','Bess Fell'],'The deserters row their powder ashore. Look for a pair of lamps.']
].map(([id,name,x,z,yaw,hulls,names,story],i)=>{
 const rank=Math.floor(i/2),members=['archer','bandit','corsair','musketeer','captain'].slice(0,2+rank)
 const c={id:'haven-'+id,name,x,z,yaw,facing:-yaw,hulls,names,story,rank,members,bounty:18+i*9}
 c.berths=(i<4?[[-20,61],[19,78]]:[[-29,62],[8,86],[36,56]]).map(([u,v])=>({...offset(c,u,-v),yaw}))
 return c
})
coves.push(fort)
export const havenById=new Map(coves.map(c=>[c.id,c]))
export const captainAt=(c,round)=>c.names[round%c.names.length]
