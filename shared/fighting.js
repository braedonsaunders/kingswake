import {attr,base,per,grown,perk,rank,trees} from './growth.js'
import {twoHands} from './weapons.js'

export const fightRates={light:7,heavy:11,finish:11,shot:18,guard:18,armour:20,cast:24,mend:30,work:18,
 damage:.0015,pace:.001,breath:.0015,soak:.0006,magic:.003}
export const edgeTree=k=>k==='maul'?'hammer':k==='waraxe'||k==='boardingaxe'?'axe':
 ['sword','shortsword','longsword','greatsword','knife'].includes(k)?'blade':null
// A bare hand has no tree of its own: strength is all there is to it.
export const gripTree=k=>k==='hands'?null:twoHands(k)?'twoHanded':'oneHanded'
// Keep the pattern printed in the book and the move the server reads identical.
export const finishers=trees.flatMap(tree=>tree.perks.flatMap(row=>row.options.filter(o=>o.zones).map(({id,zones,effect})=>({tree:tree.id,id,zones,effect}))))
export const forceOf=(p,tree,ranged=false)=>grown(p,ranged?'dexterity':'strength')+(tree?rank(p,tree)-1:0)*fightRates.damage
// Quick to tell on a bare hand, and slower after the first twenty-five points.
export const fistForce=p=>{const n=attr(p,'strength')-base;return 1+per.fist*(Math.min(n,25)+Math.max(0,n-25)/4)}
// Whether a man held in a clinch can be thrown. A weak one often squirms out.
export const grappleChance=p=>Math.min(1,.55+per.grapple*(attr(p,'strength')-base))
export function cutCount(p,k,heavy){
 if(k==='greatsword'&&!heavy)return 2
 if(!heavy)return 1
 return k==='maul'&&perk(p,'maulSweep')||
  k==='sword'&&perk(p,'bladeLine')||edgeTree(k)==='axe'&&perk(p,'axeWake')||
  twoHands(k)&&k!=='spear'&&perk(p,'wideArc')?2:1
}
