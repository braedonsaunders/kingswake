import {powerAt,tierOf} from './ladder.js'
// Times are seconds to recover and seconds to contact. Reach is measured
// from the player. Gear lives with its owner. Missiles travel as cargo.
const arm=(name,brief,desc,reach,delay,contact,power,heavy,damage,cost,sound)=>({
 name,brief,use:['Fighting',desc],reach,delay,contact,power,heavy,damage,cost,sound
})
export const arms={
 shortsword:arm('Short sword','Short','Snap a quick cut under a guard.',2.28,.42,.16,.72,.31,23,{bar:1,wood:1},'draw-cut'),
 longsword:arm('Long sword','Long','Reach past a short blade with a rising cut.',3.05,.68,.31,1.08,.56,37,{bar:2,wood:1},'draw-point'),
 greatsword:arm('Greatsword','Great','Sweep a broad arc with both hands.',3.52,.95,.43,1.38,.72,52,{bar:3,wood:1},'swing-heavy'),
 waraxe:arm('War axe','War axe','Bring both edges down through a guard.',3.21,.83,.39,1.21,.63,46,{bar:2,wood:2},'chop'),
 crossbow:arm('Crossbow','Cross','A flat shot. Wind the string between bolts.',112,1.18,.14,1.18,.14,56,{bar:2,wood:2},'draw-point'),
 wand:arm('Wand','Wand','Cast with one hand. Spend less Will.',1.8,.38,.15,.58,.28,14,{wood:1,bar:1},'draw-point'),
 staff:arm('Staff','Staff','Cast with both hands. Save more Will.',3.75,.76,.36,1.15,.61,26,{wood:2,bar:1},'swing-heavy'),
 boardingaxe:arm('Battle axe','Axe','Hook a raised shield aside. Follow with a heavy cut.',2.63,.63,.26,.98,.49,34,{bar:2,wood:2},'chop'),
 spear:arm('Hunting spear','Spear','Thrust from a distance. A heavy thrust stops a charge. Guard and use heavy attack to throw. Pick it up where it lands.',4.1,.69,.29,1.03,.51,28,{peg:2,ore:1},'draw-point'),
 knife:arm('Dagger','Dagger','Quick and quiet. Double damage from behind. Finish a hunt with it to recover more hide.',1.95,.34,.12,.56,.29,18,{bar:1,leather:1},'draw-cut'),
 maul:arm('Warhammer','Hammer','Break a guard and stagger an opponent. Heavy blows cost more stamina.',2.95,.9,.46,1.29,.74,43,{bar:3,wood:3},'swing-heavy')
}
const item=(name,brief,desc,weight,base,station,tech,cost,n=1)=>({name,brief,use:[tech==='traps'?'Trapping':'Fighting',desc],weight,base,station,tech,cost,n})
export const thrown={
 throwknife:item('Throwing knife','Throw','Throw at a target, then go to the knife and pick it up.',.5,110,'bench','arms',{bar:1,wood:1},3),
 firepot:item('Fire pot','Fire','Burn a small area for six seconds. Scare animals away.',1,170,'kiln','fire',{oil:1,stone:1}),
 smokepot:item('Smoke pot','Smoke','Hide from sight in a smoke cloud for ten seconds.',1,150,'kiln','fire',{cloth:1,wood:2}),
 grenade:item('Powder grenade','Grenade','A delayed blast. A wall blocks it. Other players are safe.',2,310,'gunsmith','locks',{gunparts:1,bar:1}),
 snare:item('Snare','Snare','Set on a trail to catch a hare, fox or raccoon. Check it later.',.75,120,'table','traps',{peg:1,cloth:1}),
 deadfall:item('Deadfall','Deadfall','Catches deer, wolves and bears, or pins the first raider to step on it.',4,340,'table','traps',{wood:5,bar:1}),
 spikes:item('Caltrops','Spikes','Slows and wounds the first enemy to cross them.',1,150,'bench','traps',{bar:1},2),
 tripbell:item('Alarm line','Bell','Rings when an enemy crosses it and alerts the owner. Reusable.',1.5,220,'table','traps',{bar:1,cloth:1,peg:1})
}
export const ammo={
 hawkfeather:item('Long fletching','Long fletching','Fly farther and flatter on the Gale-Breaker’s feathers.',.09,110,'bench','arms',{wood7:1,cloth7:1},8),
 broadhead:item('Broadhead arrows','Broadhead','An enemy hit by one bleeds for four seconds.',.1,85,'bench','arms',{bar:1,wood:1},8),
 bodkin:item('Bodkin arrows','Bodkin','Pierce mail and a raised shield.',.1,120,'bench','arms',{bar:2,wood:1},8),
 hemlockarrow:item('Hemlock arrows','Hemlock','Poison an enemy or a beast. It loses 4 health a second for ten seconds.',.1,140,'bench','tonic',{hemlock:2,wood:1},6),
 firearrow:item('Fire arrows','Fire','Light the ground at impact and scatter animals.',.15,125,'bench','fire',{oil:1,wood:1},6)
}
export const arrows=['plain',...Object.keys(ammo)]
export const expendables={...thrown,...ammo}
export const gearNames=Object.fromEntries(Object.entries(expendables).map(([k,a])=>[k,a.name.toLowerCase()]))
export const gearWeights=Object.fromEntries(Object.entries(expendables).map(([k,a])=>[k,a.weight]))
export const supplies={}
export const recipes={
 ...Object.fromEntries(Object.entries(arms).map(([k,a])=>[k,['bench',a.name,'arms',a.cost,k,1,a.use[1]]])),
 ...Object.fromEntries(Object.entries(expendables).map(([k,a])=>[k,[a.station,a.name,a.tech,a.cost,k,a.n,a.use[1]]]))
}
const campBlades=['shortsword','longsword','greatsword','waraxe']
export const campBlade=(kind,tier,index)=>['duelist','outrider','vanguard'].includes(kind)?campBlades[(tier+index)%campBlades.length]:undefined
export const bowLike=k=>k==='bow'||k==='crossbow'
export const twoHands=k=>bowLike(k)||['spear','maul','greatsword','waraxe','staff'].includes(k)
export const melee=k=>k==='sword'||k!=='crossbow'&&Object.hasOwn(arms,k)
export const isWeapon=k=>bowLike(k)||k==='steel'||melee(k)
export const isAmmo=k=>Object.hasOwn(expendables,k)
export const isThrown=k=>Object.hasOwn(thrown,k)
export const trap=k=>isThrown(k)&&thrown[k].tech==='traps'
export const weaponTier=(p,k)=>p.gear?.[k]?tierOf(p,k):0
const conditionFactor=(p,k)=>.65+.0035*(p.condition?.[k]??100)
export function edgeFactor(p,k){
 if(k==='sword'&&p.gear?.steel)k='steel'
 return conditionFactor(p,k)*powerAt(tierOf(p,k))
}
export const weaponDelay=(k,heavy)=>arms[k]?.[heavy?'power':'delay']||(isThrown(k)?.8:heavy?.93:.57)
export const arrowName=k=>ammo[k]?.brief||'Plain'
export function trapSite(q){
 return {x:q.x+Math.sin(q.yaw)*2.1,z:q.z-Math.cos(q.yaw)*2.1,yaw:q.yaw}
}
export function throwVelocity(k,yaw,pitch){
 const speed=k==='spear'?19:k==='throwknife'?22:12
 const a=pitch+(speed>15?.11:.28),flat=Math.cos(a)*speed
 return {x:Math.sin(yaw)*flat,y:speed*Math.sin(a),z:-Math.cos(yaw)*flat}
}
