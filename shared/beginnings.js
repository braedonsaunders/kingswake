// Who a person was before the raid: one page, fifteen points and ten skills,
// asked after the first blade is made and before the Cut.
import {trees,opening,attr,pace} from './growth.js'
import {mornings} from './shanty.js'

export const about={
 oneHanded:'A sword, axe or club in one hand',twoHanded:'Great blades, mauls and long hafts',
 dualWield:'A second weapon in the other hand',blade:'Knives and swords: the edge',axe:'Splitting shields and guards',
 hammer:'Blows that mail cannot turn',marksman:'Bows, crossbows and guns',block:'Turning a blow and answering it',
 lightArmor:'Leather and cloth that let you move',heavyArmor:'Mail and plate',
 sneaking:'Going unseen and unheard',athletics:'Running, swimming and climbing',
 restoration:'Mending, light and warding',combatMagic:'Fire, frost and lightning',spellcraft:'Runes, and shaping what is cast',
 speech:'Haggling, news and talking people round',gathering:'Wood, ore and what grows',fishing:'Rod, net and reading water',
 sailing:'Ships under sail and oar',navigation:'Charts, bearings and weather',provisioning:'Cooking, stores and brewing',
 survival:'Cold, camps and tracks',salvaging:'Wrecks and what they still hold',crafting:'Smithing, leather and joinery',
 shipwright:'Building and mending hulls'
}
// Three answers ready made. Every part of them can still be changed.
const ready=[
 ['fighter','A fighter',{strength:6,health:4,stamina:3,resolve:2},
  'oneHanded block blade heavyArmor athletics twoHanded axe marksman survival restoration lightArmor'],
 ['sailor','A sailor and builder',{stamina:4,intelligence:4,charisma:2,perception:2,resolve:3},
  'sailing navigation shipwright crafting gathering salvaging fishing provisioning speech survival athletics'],
 ['hunter','Magic and hunting',{magicka:7,dexterity:4,perception:3,intelligence:1},
  'combatMagic restoration spellcraft marksman sneaking survival gathering lightArmor athletics provisioning fishing']
]
export const suggestions=ready.map(([id,name,give,list])=>({id,name,give,
 // A skill that is not in the book is passed over for the next one.
 majors:list.split(' ').filter(t=>trees.some(o=>o.id===t)).slice(0,opening.majors)}))

const early=[...mornings,'shanty.morning']
// Open to anyone who has not answered, once the morning's work is done.
export const offered=(p,w)=>!!p?.growth&&!p.growth.majors&&w?.shanty?.phase!=='before'&&w?.shanty?.phase!=='raid'&&
 !early.some(id=>p.jobs?.open?.[id])
// Whoever is still on this side of the Cut is shown the page on reaching it.
export const nearCut=(p,q)=>!!q&&!p.jobs?.done?.['shanty.cut']&&Math.hypot(q.x+35400,q.z-4946)<300
export const marks=['asked','seen','cut']
export const question='“Stop a while. What were you good at, before all this?”'
const left=give=>opening.points-Object.values(give).reduce((n,v)=>n+v,0)

// Nothing here but the choosing itself, so it can be tried without a screen.
export function draft(){
 const d={give:{},majors:[]}
 return Object.assign(d,{
  left:()=>left(d.give),
  ready:()=>left(d.give)===0&&d.majors.length===opening.majors,
  more(p,key){
   const n=d.give[key]||0
   if(!left(d.give)||n>=opening.most||attr(p,key)+n>=pace.limit)return false
   d.give[key]=n+1;return true
  },
  less(key){if(!d.give[key])return false;d.give[key]--;return true},
  pick(id){
   const i=d.majors.indexOf(id)
   if(i>=0)d.majors.splice(i,1)
   else if(d.majors.length<opening.majors)d.majors.push(id)
   else return false
   return true
  },
  take(s){d.give={...s.give};d.majors=[...s.majors]},
  wants(){
   const n=left(d.give),m=opening.majors-d.majors.length
   return [n?'Give '+n+' more '+(n===1?'point':'points'):'',m?'Choose '+m+' more '+(m===1?'skill':'skills'):''].filter(Boolean).join('  ·  ')
  }
 })
}
