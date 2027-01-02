// Only completed work earns time. One unit is one second of practice.
import {perks as fighting} from './growthFight.js'
import {perks as life} from './growthLife.js'
import {perks as work} from './growthWork.js'
import {perks as craft} from './growthRunes.js'

export const ranks=[10,20,30,45,60,75,90,100]
export const pace={practice:22,character:100,points:2,limit:20,window:60,repeat:3,award:120,place:60,quest:120}
export const changeCost=25
const data={...fighting,...life,...work,...craft},byTree=new Map(),byPerk=new Map()
export const trees=[]
function group(group,rows){
 for(const [id,name] of rows){
  const perks=ranks.map((rank,i)=>{
   const row=data[id][i],options=Array.isArray(row)?row:[row]
   for(const o of options){
    if(!o.id||byPerk.has(o.id))throw Error('Duplicate or missing perk in '+id+' at '+rank)
    byPerk.set(o.id,{tree:id,rank,choice:options.length>1})
   }
   return {rank,options}
  })
  const tree={id,name,group,perks}
  byTree.set(id,tree)
  trees.push(tree)
 }
}
group('Fighting',[
 ['oneHanded','One-Handed'],['twoHanded','Two-Handed'],['dualWield','Dual Wield'],['blade','Blade'],
 ['axe','Axe'],['hammer','Hammer'],['marksman','Marksman'],['block','Block']
])
group('Armour and movement',[
 ['lightArmor','Light Armor'],['heavyArmor','Heavy Armor'],['sneaking','Sneaking'],['athletics','Athletics']
])
group('Magic',[['restoration','Restoration / Alteration'],['combatMagic','Combat Magic'],['spellcraft','Spellcraft / Enchanting']])
group('World',[
 ['speech','Speech'],['gathering','Gathering'],['fishing','Fishing'],['sailing','Sailing'],
 ['navigation','Navigation'],['provisioning','Provisioning'],['survival','Survival'],
 ['salvaging','Salvaging'],['crafting','Crafting'],['shipwright','Shipwright']
])

export const attributes=[
 ['health','Health','+4 maximum health'],['stamina','Stamina','+4 maximum stamina'],
 ['speed','Speed','+1% speed on foot'],['strength','Strength','+1% melee damage · heavy weapons, fists and carrying'],
 ['magicka','Magicka','+5 maximum Will and +2% Will recovery'],['dexterity','Dexterity','+1% ranged damage'],
 ['perception','Perception','+1% spotting distance'],['intelligence','Intelligence','+1% experience from practice'],
 ['charisma','Charisma','+0.5% when haggling'],['luck','Luck','+2% chance of rare finds while fishing']
].map(([id,name,text])=>({id,name,text}))
export const newGrowth=()=>({xp:{},total:0,spent:{},choices:{}})
export const attr=(p,key)=>1+(p?.growth?.spent[key]||0)
export const maxHealth=p=>100+4*(attr(p,'health')-1)
export const maxStamina=p=>100+4*(attr(p,'stamina')-1)
export const maxWill=p=>100+5*(attr(p,'magicka')-1)
export const willRegen=p=>1+.02*(attr(p,'magicka')-1)
export const moveFactor=p=>1+.01*(attr(p,'speed')-1)
export const trainer=p=>p?.growth?.trainer||null

const maxLevel=1+attributes.length*(pace.limit-1)/pace.points
const threshold=(n,k)=>k*(n-1)**2
const at=(xp,k,limit)=>Math.min(limit,1+Math.floor(Math.sqrt(xp/k)))
export const rank=(p,tree)=>at(p?.growth?.xp[tree]||0,pace.practice,100)
export const level=p=>at(p?.growth?.total||0,pace.character,maxLevel)
export const points=p=>(level(p)-1)*pace.points-Object.values(p?.growth?.spent||{}).reduce((n,v)=>n+v,0)
export function progress(p,tree){
 const n=tree?rank(p,tree):level(p),k=tree?pace.practice:pace.character
 const xp=tree?p?.growth?.xp[tree]:p?.growth?.total
 const need=n===(tree?100:maxLevel)?0:threshold(n+1,k)-threshold(n,k)
 return {rank:n,xp:Math.floor(xp||0)-threshold(n,k),need}
}
export const choice=(p,tree,n)=>p?.growth?.choices[tree+n]
export function perk(p,id){
 const o=byPerk.get(id)
 return !!o&&rank(p,o.tree)>=o.rank&&(!o.choice||choice(p,o.tree,o.rank)===id)
}
export function choose(p,id,change=false,pay){
 const o=byPerk.get(id)
 if(!o?.choice||rank(p,o.tree)<o.rank)return false
 const key=o.tree+o.rank,was=p.growth.choices[key]
 if(!!was!==change||was===id||pay&&!pay())return false
 p.growth.choices[key]=id
 return true
}
export function spendPoint(p,key){
 if(!attributes.some(a=>a.id===key)||points(p)<1||attr(p,key)>=pace.limit)return false
 p.growth.spent[key]=attr(p,key)
 return true
}

// Cards and fixtures use the same thresholds as normal play.
export function setRank(p,tree,n){
 if(!byTree.has(tree)||!Number.isInteger(n)||n<1||n>100)return false
 const g=p.growth??=newGrowth(),xp=threshold(n,pace.practice)
 g.total=Math.min(threshold(maxLevel,pace.character),g.total+Math.max(0,xp-(g.xp[tree]||0)))
 g.xp[tree]=xp
 for(const row of byTree.get(tree).perks)if(row.rank>n&&row.options.length>1)delete g.choices[tree+row.rank]
 return true
}
const practice=new WeakMap()
function repeated(p,tree,why,now){
 let recent=practice.get(p)
 if(!recent)practice.set(p,recent=new Map())
 const key=tree+':'+why,last=recent.get(key)
 if(last&&now-last.at<pace.window){
  last.at=now
  return 2**-Math.max(0,++last.count-pace.repeat)
 }
 if(recent.size>=128)recent.delete(recent.keys().next().value)
 recent.set(key,{at:now,count:1})
 return 1
}
export function learn(world,p,tree,amount,why){
 if(!p?.growth||!byTree.has(tree)||!Number.isFinite(amount)||amount<=0)return 0
 const gain=Math.min(pace.award,amount)*(1+(attr(p,'intelligence')-1)*.01)
 return award(world,p,tree,why?gain*repeated(p,tree,why,world.w.time):gain)
}
export function discover(world,p,amount=pace.place){
 if(p?.growth&&Number.isFinite(amount)&&amount>0)return award(world,p,null,amount)
 return 0
}
// Keep fractional travel on the same rank boundaries as whole seconds.
const seconds=n=>Math.round(n*1e6)/1e6
function award(world,p,tree,gain){
 const g=p.growth,before=level(p)
 let rise=0
 if(tree){
  const n=rank(p,tree),xp=g.xp[tree]||0
  gain=Math.min(threshold(100,pace.practice)-xp,gain)
  if(gain<=0)return 0
  g.xp[tree]=seconds(xp+gain)
  if(rank(p,tree)>n)rise=rank(p,tree)
 }
 g.total=Math.min(threshold(maxLevel,pace.character),seconds(g.total+gain))
 const next=level(p)
 if(rise||next>before)world.emit?.({type:'growth',only:p.id,tree,rank:rise,level:next>before?next:0})
 return gain
}

export function validGrowth(p){
 const g=p.growth,record=o=>o&&typeof o==='object'&&!Array.isArray(o)
 if(!record(g)||!record(g.xp)||!record(g.choices)||!record(g.spent)||
    !(g.total>=0&&g.total<=threshold(maxLevel,pace.character))||!Number.isFinite(g.total))return false
 for(const [tree,xp] of Object.entries(g.xp)){
  if(!byTree.has(tree)||!Number.isFinite(xp)||xp<0||xp>threshold(100,pace.practice))return false
 }
 for(const [key,n] of Object.entries(g.spent)){
  if(!attributes.some(a=>a.id===key)||!Number.isInteger(n)||n<0||n>=pace.limit)return false
 }
 for(const [key,id] of Object.entries(g.choices)){
  const o=byPerk.get(id)
  if(!o?.choice||key!==o.tree+o.rank||!perk(p,id))return false
 }
 return points(p)>=0
}
