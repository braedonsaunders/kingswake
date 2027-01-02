// Only completed work earns time. One unit is one second of practice.
import {perks as fighting} from './growthFight.js'
import {perks as life} from './growthLife.js'
import {perks as work} from './growthWork.js'
import {perks as craft} from './growthRunes.js'

export const ranks=[10,20,30,45,60,75,90,100]
export const pace={practice:22,character:64,points:2,limit:100,levels:151,window:60,repeat:3,award:120,place:60,quest:120}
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

// Everybody has five of each before a point is given. One point more is
// small; a hundred is strong without being absurd.
export const base=5
export const per={health:2,stamina:2,speed:.002,strength:.004,will:2,willRegen:.006,dexterity:.004,
 window:.0006,perception:.004,intelligence:.003,charisma:.0015,resolve:.005,recover:.01,fist:.03,grapple:.0125,carry:1}
// What a character was before all this: given once, on one page.
export const opening={points:15,most:10,majors:10,rank:10}
export const attributes=[
 ['health','Health','How much harm you can take'],['stamina','Stamina','Breath for blows, guards and running'],
 ['speed','Speed','Your pace on foot'],['strength','Strength','Weight behind blows, heavy arms, fists and loads'],
 ['magicka','Magicka','How much Will you hold and how fast it returns'],['dexterity','Dexterity','Bows, guns and a quick guard'],
 ['perception','Perception','How far off you notice things'],['intelligence','Intelligence','How fast you learn by doing'],
 ['charisma','Charisma','What people will take for their goods'],['resolve','Resolve','Holding up to cold and hard blows']
].map(([id,name,about])=>({id,name,about}))
const short=n=>+n.toFixed(2)
// What a value does, in plain words, for the two pages that show it.
export function effect(key,value){
 const n=value-base,share=k=>short(100*per[k]*n)+'%'
 if(key==='health')return 100+per.health*n+' health'
 if(key==='stamina')return 100+per.stamina*n+' stamina'
 if(key==='magicka')return 100+per.will*n+' Will'+(n?', returning '+share('willRegen')+' faster':'')
 if(!n)return {speed:'The common pace on foot',strength:'Blows at their common weight',dexterity:'Common aim',
  perception:'Common sight',intelligence:'Common learning',charisma:'Common prices',resolve:'Cold and blows as they come'}[key]
 return {speed:share('speed')+' faster on foot',strength:'Blows '+share('strength')+' harder',
  dexterity:'Bows and guns '+share('dexterity')+' harder',perception:'Notice things '+share('perception')+' farther off',
  intelligence:'Learn '+share('intelligence')+' faster',charisma:share('charisma')+' better prices',
  resolve:'Cold, blocking and staggers cost '+share('resolve')+' less'}[key]
}
export const newGrowth=()=>({xp:{},total:0,spent:{},choices:{}})
export const attr=(p,key)=>base+(p?.growth?.spent[key]||0)
const extra=(p,key)=>attr(p,key)-base
export const grown=(p,key,each=per[key])=>1+each*extra(p,key)
export const maxHealth=p=>100+per.health*extra(p,'health')
export const maxStamina=p=>100+per.stamina*extra(p,'stamina')
export const maxWill=p=>100+per.will*extra(p,'magicka')
export const willRegen=p=>grown(p,'magicka',per.willRegen)
export const moveFactor=p=>grown(p,'speed')
export const trainer=p=>p?.growth?.trainer||null

// Resolve. The share of cold, guard cost and stagger that is still felt.
export const hardy=p=>1-per.resolve*extra(p,'resolve')
export const reel=(p,now,seconds)=>p.stagger=now+seconds*hardy(p)
// For a few seconds after a blow lands, breath and Will come back faster.
export const rally=(p,now)=>p.struck>now-6?grown(p,'resolve',per.recover):1

const maxLevel=pace.levels
const threshold=(n,k)=>k*(n-1)**2
const at=(xp,k,limit)=>Math.min(limit,1+Math.floor(Math.sqrt(xp/k)))
export const rank=(p,tree)=>at(p?.growth?.xp[tree]||0,pace.practice,100)
export const level=p=>at(p?.growth?.total||0,pace.character,maxLevel)
export const points=p=>(level(p)-1)*pace.points+(p?.growth?.majors?opening.points:0)-Object.values(p?.growth?.spent||{}).reduce((n,v)=>n+v,0)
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
 p.growth.spent[key]=extra(p,key)+1
 return true
}
// The one page of who they were: fifteen points and ten skills they already
// had a hand in. The head start is not practice, so it earns no level.
export function beginAs(p,majors,give){
 const g=p.growth
 if(!g||g.majors||!Array.isArray(majors)||majors.length!==opening.majors||new Set(majors).size!==majors.length||
    !majors.every(id=>byTree.has(id))||!give||typeof give!=='object')return false
 let total=0
 for(const [key,n] of Object.entries(give)){
  if(!attributes.some(a=>a.id===key)||!Number.isInteger(n)||n<0||n>opening.most||attr(p,key)+n>pace.limit)return false
  total+=n
 }
 if(total!==opening.points)return false
 g.majors=[...majors]
 for(const [key,n] of Object.entries(give))if(n)g.spent[key]=extra(p,key)+n
 for(const id of majors)g.xp[id]=Math.max(g.xp[id]||0,threshold(opening.rank,pace.practice))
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
 const gain=Math.min(pace.award,amount)*grown(p,'intelligence')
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
  if(!attributes.some(a=>a.id===key)||!Number.isInteger(n)||n<0||n>pace.limit-base)return false
 }
 for(const [key,id] of Object.entries(g.choices)){
  const o=byPerk.get(id)
  if(!o?.choice||key!==o.tree+o.rank||!perk(p,id))return false
 }
 if(g.majors!=null&&!(Array.isArray(g.majors)&&g.majors.length===opening.majors&&new Set(g.majors).size===g.majors.length&&g.majors.every(id=>byTree.has(id))))return false
 if(g.before!=null&&!(record(g.before)&&Object.entries(g.before).every(([k,v])=>['asked','seen','cut'].includes(k)&&v===true)))return false
 return points(p)>=0
}
