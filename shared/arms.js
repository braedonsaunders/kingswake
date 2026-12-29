import {melee,isThrown} from './weapons.js'
// The guns of the lake, about 1850 to 1880. holds: rounds it takes. reload: seconds
// to fill it, or with each, seconds for every single round. delay: seconds between
// two shots. wide and true: how far a shot strays from the mark, in radians, from the
// hip and down the sights. fall: how much of the damage is lost at the full range.
// rest is what somebody else needs between shots; they are not in such a hurry.
export const guns={
 musket:{name:'Flintlock musket',holds:1,range:55,damage:88,wide:.042,true:.009,fall:.3,reload:2.4,delay:.35,rest:4.6,pellets:1,sound:'musket-fire',desc:'Cheap, and it hits hard. Fit a bayonet for close quarters.'},
 pistol:{name:'Cap revolver',holds:6,range:32,damage:31,wide:.036,true:.010,fall:.4,reload:2.2,delay:.34,rest:2.8,pellets:1,sound:'pistol-fire',desc:'Six quick shots at the hip. Reloading swaps the whole cylinder.'},
 scatter:{name:'Double shotgun',holds:2,range:20,damage:14,wide:.078,true:.056,fall:.62,reload:1.9,delay:.26,rest:4.1,pellets:9,sound:'scatter-fire',desc:'Two barrels of buckshot. Nothing hits harder close up.'},
 repeater:{name:'Lever rifle',holds:10,range:70,damage:42,wide:.04,true:.0055,fall:.34,reload:.36,each:true,delay:.56,rest:3.2,pellets:1,sound:'repeater-fire',desc:'Ten rounds, loaded one at a time. You can fire at any moment while you load.'},
 rifle:{name:'Long-range rifle',holds:1,range:205,damage:128,wide:.05,true:.0011,fall:.16,reload:1.7,delay:.35,rest:5.8,pellets:1,sound:'rifle-fire',scope:true,desc:'One shot through a telescope. For deer, and for people a long way off.'}
}
export const isGun=k=>typeof k==='string'&&Object.hasOwn(guns,k)
export const gunGoods={powder:'Powder',shot:'Shot',gunparts:'Gun parts'}
export const gunGoodsDesc={
 gunparts:'Parts for building firearms: Flintlock musket (2 parts, 2 timber), Cap revolver (3 parts, 1 timber), Double shotgun (3 parts, 1 iron bar, 1 timber), Lever rifle or Long-range rifle (5 parts, 2 iron bars, 2 timber), or Socket bayonet. Assemble at a Gunsmith’s bench at your camp (research Gunsmithing in Workshop), or buy finished guns at any town Gunsmith (7 AM to 9 PM).',
 powder:'Black powder for firing any gun: Flintlock musket, Cap revolver, Double shotgun, Lever rifle, or Long-range rifle. Each round uses 1 powder and 1 shot from your pack (press R with a gun in hand to reload). Buy at any town Gunsmith (7 AM to 9 PM) or make at a Gunsmith’s bench.',
 shot:'Lead shot for firing any gun: Flintlock musket, Cap revolver, Double shotgun, Lever rifle, or Long-range rifle. Each round uses 1 shot and 1 powder from your pack (press R with a gun in hand to reload). Buy at any town Gunsmith (7 AM to 9 PM) or make at a Gunsmith’s bench.'
}
export const armedTool=k=>melee(k)||isThrown(k)||k==='bow'||isGun(k)
export const bayonet=p=>p.tool==='musket'&&p.gear?.bayonet

// Rounds in the gun. Older saves only know loaded or not: that counts as full.
export const rounds=(p,k=p.tool)=>{const g=isGun(k)&&guns[k],n=p.loaded?.[k];return !g?0:n===true?g.holds:Math.min(g.holds,Math.max(0,Math.floor(+n)||0))}
export const spare=p=>Math.min(p.goods?.powder||0,p.goods?.shot||0)
const gunOrder=['pistol','musket','scatter','repeater','rifle'],gradeWord=['','Standard','Fine','Masterwork']
const shotPower=k=>guns[k].damage*guns[k].pellets
export function gunUpgradeInfo(p,key,grade=1,condition=100){
 const g=guns[key];if(!g)return null
 const belt=p.belt||[],onBelt=belt.includes(key)
 const prevGrade=+p.gear?.[key]||0,prevCond=p.condition?.[key]??100
 const owned=gunOrder.filter(k=>k!==key&&p.gear?.[k])
 const name=(grade>1?gradeWord[grade]+' ':'')+g.name
 const stats=shotPower(key)+' dmg, '+(g.holds>1?g.holds+' rounds':'1 round')+', '+g.range+' m'
 let beats=''
 if(prevGrade){
  beats=grade>prevGrade
   ?'Beats your '+(prevGrade>1?gradeWord[prevGrade].toLowerCase()+' ':'')+g.name+' ('+gradeWord[grade]+', '+condition+'% vs '+prevCond+'%)'
   :'Beats your '+g.name+' ('+condition+'% condition vs '+prevCond+'%)'
 }else if(owned.length){
  const other=owned.sort((a,b)=>shotPower(b)*guns[b].holds-shotPower(a)*guns[a].holds)[0],o=guns[other]
  const diff=g.holds>o.holds?g.holds+' rounds vs '+o.holds:shotPower(key)>shotPower(other)?shotPower(key)+' dmg vs '+shotPower(other):g.range>o.range?g.range+' m range vs '+o.range+' m':stats
  beats='Beats your '+o.name+' ('+diff+')'
 }else{
  beats='First firearm · beats '+(p.gear?.bow?'your bow':'your blade')+' at range ('+stats+')'
 }
 let slot=onBelt?belt.indexOf(key):belt.indexOf(null)
 if(slot<0){const gs=belt.findIndex(k=>k&&isGun(k));slot=gs>=0?gs:7}
 return {key,name,grade,condition,beats,slot,onBelt}
}
// Opening the gate and closing it again, for a gun that is fed round by round.
export const opening=.28
export const loadTime=(k,first=true)=>guns[k].reload+(guns[k].each&&first?opening:0)
export const loadText=k=>guns[k].each?guns[k].reload+' s for each round':guns[k].reload+' s to reload'

// The same seed gives the same shot to whoever fired it, to the server that
// counts it and to everybody who sees the dust fly.
const hash=n=>{n=Math.imul(n^n>>>15,2246822519);n=Math.imul(n^n>>>13,3266489917);return ((n^n>>>16)>>>0)/4294967296}
export function pellets(k,seed,{steady=false,skill=false,sighted=false}={}){
 const g=guns[k],stray=(steady?g.true:g.wide)*(skill?.6:1),turn=hash(seed|0)*Math.PI*2
 return Array.from({length:g.pellets},(_,i)=>{
  if(sighted&&!i)return [0,0]
  // Buckshot lies round its middle in rings, so that no two shots leave the same hole.
  const a=turn+i*2.39996+hash(seed*31+i)*.7,r=stray*(g.pellets>1?Math.sqrt((i+.25)/g.pellets)*(.8+.35*hash(seed*17+i)):Math.sqrt(hash(seed*7+3)))
  return [Math.sin(a)*r,Math.cos(a)*r]
 })
}
