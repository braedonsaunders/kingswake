// An incoming left is met on the left of the defender's screen. Keep
// these names through wind-up, contact, replay and the fighting lesson.
import {attr,perk,rank} from './growth.js'
import {edgeTree,gripTree,fightRates,finishers} from './fighting.js'
import {shieldOut} from './armour.js'
import {melee,twoHands} from './weapons.js'

export const zones=['top','left','right','low']
export const tempo=(p,pair)=>1-(rank(p,pair?'dualWield':gripTree(p.tool))-1)*fightRates.pace
export const canGuard=k=>k==='hands'||melee(k)
export const offhand=p=>p.tool==='sword'&&p.belt?.find(k=>(k==='knife'||k==='wand')&&p.gear?.[k])||null

// Seconds on the lake clock, points of breath and relative force.
export const duelRules={
 perfect:.32,master:.085,blade:.025,blockSkill:.00045,weaponSkill:.00025,dexterity:.0015,
 quiet:.018,point:.018,masterCap:.21,lag:.20,tick:.10,press:.65,
 reply:.84,replyTime:.095,chain:.97,feint:.16,wrist:.06,feintCost:4,
 pair:{contact:.12,delay:.31,cost:7},hands:{contact:.16,delay:.36,heavy:.36,power:.68,damage:10,cost:6},
 maul:41,hammerPlate:5,recovery:23,dodgeTime:.72,light:9,heavy:26,dodge:28,bash:32,shove:25,block:18,crush:34,
 dualBlock:1.45,glance:.6,breakTime:.68,open:1.22,broken:1.48,
 glanceCost:8,glanceForce:.72,giant:62,answer:24,repeat:7,repeatMax:3,repeatGrace:.11,rest:.74,
 gap:1.62,plate:.56,joint:1.43,limb:.79,interrupt:.36,disarm:1.65,down:1.35,knockback:1.25,
}
const r=duelRules
export function strokeCost(p,power,pair,reply,now,repeats=0,state=p){
 if(state[power?'freeHeavy':'freeLight']>now||reply&&p.tool==='sword'&&perk(p,'freeReply'))return 0
 const skill=rank(p,pair?'dualWield':gripTree(p.tool))-1
 const base=power?r.heavy:pair?r.pair.cost:p.tool==='hands'?r.hands.cost:r.light
 return (base*(p.tool==='maul'?1.34:p.tool==='knife'?.66:1)+repeats*r.repeat)*(1-skill*fightRates.breath)
}
export const perfectWindow=()=>r.perfect
export function masterWindow(p){
 const edge=edgeTree(p.tool)
 return Math.min(r.masterCap,r.master+(edge==='blade'?r.blade:0)+
  (rank(p,'block')-1)*r.blockSkill+(rank(p,edge||gripTree(p.tool))-1)*r.weaponSkill+
  (attr(p,'dexterity')-1)*r.dexterity+(perk(p,'shieldQuiet')?r.quiet:0)+(perk(p,'bladePoint')&&edge==='blade'?r.point:0))
}

// Fixed attacks, including the water and winter hunts. Side cuts which
// alternate with a return are assigned a hand at the start of the wind.
const blows={
 top:'crush fang thump reply lastbeat castbranch bill stoop hookbill coalroar caststake shroud mawsnap sound keel hewer heave quake rockfall snap stamp bound tear savage wingRake peck talons trample houndBite maul leap',
 low:'thrust shove roll bankrush afterwind painter breach pin whitehart tines upwell undertow upstrike hookice bough uproot surge buck gore toss prong ankles rush charge',
 left:'return hook longshadow theft filaments wingbeat clout broadtail scythe sweep rake rack',
 right:'cut knife pair feint slough gunwale crosswind pendulum rakeOars lash swipe arrow shot'
}
const lines=new Map(Object.entries(blows).flatMap(([z,list])=>list.split(' ').map(move=>[move,z])))
export const strikeZone=move=>lines.get(move)||'right'
export const zoneOf=e=>zones.includes(e?.zone)?e.zone:strikeZone(e?.move)

// One commitment lasts until the edge arrives. Repeating one cut at the
// first available moment is progressively more tiring than changing line.
export function feintWindow(p){
 return r.feint+(perk(p,'recoverPoint')&&gripTree(p.tool)==='oneHanded'?r.wrist:0)
}

function massive(e){
 return e?.kind==='quarrywarden'||e?.beast&&['keel','hewer','quake','rockfall','maul','charge','breach','rush','trample'].includes(e.move)
}
export const giantBlow=(p,e)=>!!(massive(e)&&(p.tool==='knife'||p.tool==='hands'||(e.den||!e.beast)&&!twoHands(p.tool)&&!shieldOut(p)))
export const canSwitch=(p,left)=>left>0&&(left>=.04||!!offhand(p)&&perk(p,'twinWatch'))

// A client can start the motion before the next round trip. Only
// the server advances the sequence, after checking the actual target.
export function predictFinish(p,zone,pair,at){
 const h=p.lastCuts
 if(!h||h.weapon!==p.tool||h.at+r.chain<at||!h.lines.length)return null
 const edge=edgeTree(p.tool),grip=gripTree(p.tool)
 for(const f of finishers){
  const n=f.zones.length-1,start=h.lines.length-n
  if(start<0||f.zones[n]!==zone)continue
  if(f.tree!==edge&&f.tree!==grip&&!(f.tree==='dualWield'&&(pair||h.lines.slice(start).some(l=>l.pair))))continue
  if(f.zones.every((z,i)=>i===n||h.lines[start+i].zone===z)&&perk(p,f.id))return f.effect
 }
 return null
}
