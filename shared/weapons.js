// What a person can hit, throw or catch things with, besides the first sword
// and the guns.
// arms: owned for good, in p.gear. thrown: carried by the piece, in p.goods, but
// taken in hand like a tool; traps too. Each is {name,brief,use:[group,text]}:
// its name, the word for it in 'Press 3 for the …', and its two lines in the pack.
export const arms={}
export const thrown={}
// Kinds of arrow, by the piece as well.
export const ammo={}
export const supplies={}
export const recipes={}
export const isWeapon=k=>['sword','steel','bow'].includes(k)||Object.hasOwn(arms,k)
export const isAmmo=k=>Object.hasOwn(ammo,k)||Object.hasOwn(thrown,k)
// 0 none, 1 as it was made, 2 and 3 bettered, and what the next one costs.
export const weaponGrade=(p,k)=>Math.min(3,+p.gear?.[k]||0)
export const weaponCost=(p,k,cost)=>{const g=weaponGrade(p,k);return g?Object.fromEntries(Object.entries(cost).map(([m,n])=>[m,Math.ceil(n*(.5+.5*g))])):cost}
