// Invented companies. The five headquarters divide the survey into districts.
// Keep this independent of the chart so a boat can ask whose water it is.
import {monthDays} from './season.js'
export const factions={
 grubb:{id:'grubb',name:'Grubb & Company',leader:'Septimus Grubb',colour:0x8c3023,trim:0xffdc8a,mark:'bars',rival:'gull',seat:'den-keep',x:39898,z:5506,
  hair:0xa8481f,skin:1,role:'blade',want:'food',fear:'a good head count',temper:'Polite',tactic:'They count your watch before they run for the store.',quip:'A receipt is a little flag of truce.'},
 pines:{id:'pines',name:'The Split Pines',leader:'Nan Sawtooth',colour:0x175c40,trim:0xe3f2b2,mark:'pine',rival:'cinder',seat:'den-mine',x:-29022,z:2469,
  hair:0x29231b,skin:2,role:'hammer',want:'wood',fear:'fire',temper:'Patient',tactic:'Dogs find you. Axemen come round behind.',quip:'I count the rings before I take a man’s word.'},
 chain:{id:'chain',name:'The Chain Gang',leader:'Lockjaw Bell',colour:0x244a85,trim:0xf1eff2,mark:'ring',rival:'grubb',seat:'den-mouth',x:-6180,z:-10680,
  hair:0x969797,skin:0,role:'axe',want:'ore',fear:'a cut rope',temper:'Exacting',tactic:'Shields lead. Cut the bell rope before the reserves come.',quip:'On charge au maillon. Take the long way round and it costs you double.'},
 cinder:{id:'cinder',name:'Cinder Lodge',leader:'Old Kiln',colour:0xe99a24,trim:0x34251c,mark:'cross',rival:'pines',seat:'den-depot',x:-3974,z:3259,
  hair:0x40251a,skin:3,role:'hammer',want:'stone',fear:'wet powder',temper:'Greedy',tactic:'Stop the powder carriers before they reach the wall.',quip:'Our last treasurer is still coming down.'},
 gull:{id:'gull',name:'The Laughing Gulls',leader:'Kit Squall',colour:0x562f72,trim:0xffc9bf,mark:'wing',rival:'chain',seat:'den-wreck',x:14900,z:-1200,
  hair:0xe9c076,skin:1,role:'marksman',want:'food',fear:'close quarters',temper:'Fickle',tactic:'Keep moving until the smoke clears. Rush the guns.',quip:'I’ll swear on any book you like. I can’t read.'}
}
// The same account goes into the book and round the taverns.
export const lastFlags={
 grubb:'The last receipt came to one flag, paid in full. Grubb signed twice, once for the lake.',
 pines:'Somebody rang Nan’s shift bell. For the first time the whole crew walked out into the sun.',
 chain:'Lockjaw’s toll chain went for scrap. The first boat through was a boy in a washtub.',
 cinder:'Old Kiln’s brass gun still points down the road. A wren has filled it with twigs.',
 gull:'Kit’s flag came down at noon. By supper it was the sail on a very small fishing boat.'
}
export const companies=Object.values(factions)
export function factionAt(x,z){
 let d=Infinity,id
 for(const f of companies){
  const r=(x-f.x)**2+(z-f.z)**2
  if(r<d){d=r;id=f.id}
 }
 return id
}

export const allegiance=(w,p)=>{
 const clan=w.clans?.find(c=>c.with.includes(p.id))
 return clan?'c'+clan.id:'p'+p.id
}
// A sailor can answer a hail without signing for their entire town.
export function relationAtSea(w,p,id){
 const ties=w.factions[id]?.ties,r=ties?.[allegiance(w,p)],sea=ties?.['p'+p.id]?.sea
 return sea?{...r,mood:Math.max(-100,Math.min(100,(r?.mood||0)+sea))}:r||{}
}
export const might=s=>s.gone?0:Math.round(s.men+s.stores/3+s.held*3)
export const disposition=r=>r?.ally?'Allies':r?.mood<=-40?'At war':r?.mood<0?'Hostile':r?.mood>=25?'Friendly':'Wary'
export const terms={trade:8,bribe:20,pact:25,season:150,days:3*monthDays,fee:24}

// There is only one account between two companies. Keep it with the first
// name in the book so a shot fired at sea and one ashore settle the same debt.
export function between(w,a,b){
 if(a===b||!Object.hasOwn(factions,a)||!Object.hasOwn(factions,b))return {grudge:0,truce:0}
 if(a>b)[a,b]=[b,a]
 return w.factions[a].debts?.[b]||{grudge:factions[a].rival===b||factions[b].rival===a?2:0,truce:0}
}

// A contract names one chest or one captive. The lake can change hands
// while the messenger is on the road, so check the post again on signing.
export function commission(w,f,camps){
 const foes=companies.filter(o=>o!==f&&!w.factions[o.id].gone&&between(w,f.id,o.id).truce<=w.time)
 const score=o=>2*between(w,f.id,o.id).grudge+(o.id===f.rival?1:0)
 for(const foe of foes.sort((a,b)=>score(b)-score(a))){
  const sites=camps.filter(c=>{
   const e=w.province.encounters[c.id]
   return c.radius&&e&&!e.looted&&!e.cleared&&!e.retired&&(e.garrison||c.faction)===foe.id
  })
  const rescue=f.want!=='food'&&sites.find(c=>(c.prisoner||c.bellCaptive)&&!w.province.encounters[c.id].freed)
  const c=rescue||sites[0]
  if(c)return {camp:c.id,against:foe.id,op:rescue?'rescue':'payroll'}
 }
}

// Keep a hand's voice when the alarm sounds. The same roster is used in
// the recording script, at the fire and by the envoy at the landing.
const voices={
 grubb:['clerk','bandit-1','private'],
 pines:['watch-pine','bandit-3','sleeper'],
 chain:['qc-louis','qc-pierre','qc-darren'],
 cinder:['glassblower','bandit-4','stuck'],
 gull:['sentry','bandit-2','late']
}
export function companyVoice(id,key,n){
 const cast=voices[id]
 if(cast)return {who:cast[n%cast.length],event:'camp-'+id+'-'+key}
}

// Orders that give away a weakness. The same line is heard and subtitled.
export const vaultOrders={
 rope:{...companyVoice('grubb','rope',1),text:'Mind the bell rope! One cut and we’re on our own!'},
 winded:{...companyVoice('grubb','winded',2),text:'Press on! Don’t let them step back for breath!'},
 keep:{...companyVoice('grubb','keep',0),text:'Guard my left! If they parry the lunge I’m wide open!'}
}
