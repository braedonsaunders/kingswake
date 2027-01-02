import {attr,perk,rank,trees} from './growth.js'
import {twoHands} from './weapons.js'

export const fightRates={light:7,heavy:11,finish:11,shot:18,guard:18,armour:20,cast:24,mend:30,work:18,
 damage:.0015,pace:.001,breath:.0015,soak:.0006,magic:.003,attribute:.01,fist:.06}
export const edgeTree=k=>k==='maul'?'hammer':k==='waraxe'||k==='boardingaxe'?'axe':
 ['sword','shortsword','longsword','greatsword','knife'].includes(k)?'blade':null
// A bare hand has no tree of its own: strength is all there is to it.
export const gripTree=k=>k==='hands'?null:twoHands(k)?'twoHanded':'oneHanded'
// Keep the pattern printed in the book and the move the server reads identical.
export const finishers=trees.flatMap(tree=>tree.perks.flatMap(row=>row.options.filter(o=>o.zones).map(({id,zones,effect})=>({tree:tree.id,id,zones,effect}))))
export const forceOf=(p,tree,ranged=false)=>1+(attr(p,ranged?'dexterity':'strength')-1)*fightRates.attribute+(tree?rank(p,tree)-1:0)*fightRates.damage
export const fistForce=p=>1+(attr(p,'strength')-1)*fightRates.fist
// Whether a man held in a clinch can be thrown. A weak one often squirms out.
export const grappleChance=p=>Math.min(1,.55+.025*(attr(p,'strength')-1))
export function cutCount(p,k,heavy){
 if(k==='greatsword'&&!heavy)return 2
 if(!heavy)return 1
 return k==='maul'&&perk(p,'maulSweep')||
  k==='sword'&&perk(p,'bladeLine')||edgeTree(k)==='axe'&&perk(p,'axeWake')||
  twoHands(k)&&k!=='spear'&&perk(p,'wideArc')?2:1
}
