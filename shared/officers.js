// A berth belongs to a particular hull, even when the owner changes ships.
// Empty berths cost nothing and leave the ship's old figures untouched.
export const berths={
 captain:'Captain',gunner:'Gunner',quartermaster:'Quartermaster',
 boarding:'Boarding master',bosun:'Bosun',mage:'Healer'
}
export const roles=Object.keys(berths)
export const signals=['Follow','Attack','Defend','Hold','Board','Retreat']
export const flagDyes=['#64d8b6','#ef5039','#5cafff','#ffc451','#ed9762','#faf5d8']
export const companyLimit=4
export function muster(ship){
 const crew=ship.officers??={}
 for(const role of roles)crew[role]??=null
 return crew
}
export const officer=(name,people,origin)=>({name,people,origin,xp:0,level:1})
export const rank=(ship,role)=>ship?.officers?.[role]?.level||0
export const quarterPrice=(s,n)=>n?Math.max(1,Math.round(n*(1-.025*rank(s,'quartermaster')))):0
export const nextRank=level=>5*level*(level+1)
export function learn(ship,role,n){
 const o=ship.officers?.[role]
 if(!o||o.level>=10||!(n>0))return
 o.xp=Math.min(nextRank(9),o.xp+n)
 while(o.level<10&&o.xp>=nextRank(o.level))o.level++
}

// The same seat follows a sailor between the watch, the rail and the mess.
export const watchRoles=['gunner','bosun','captain','boarding','quartermaster','mage']
export const habits={captain:'gaze',gunner:'stone',quartermaster:'tally',boarding:'splice',bosun:'caulk',mage:'read'}
export const skills={
 captain:[['Keep close','Leave sea room'],['Run from fire','Brace under fire']],
 gunner:[['Cut sails','Sweep decks'],['Hold fire near friends','Fire over friends']],
 quartermaster:[['Pack chain','Pack grape'],['Pack hot shot','Save a repair kit']],
 boarding:[['Volley first','Shields first'],['Cover the retreat','Rally for a rush']],
 bosun:[['Sails first','Hull first'],['Put out fires','Bail water']],
 mage:[['Hands first','Captain first'],['Restore Will','Heal shipmates']]
}
export const talent=(s,role,level)=>s.officers?.[role]?.['at'+level]
const hands={
 human:['Ned Tallow','Bess Fry','Moll Minnow','Pike Low','Clem Wry','Alba Pike'],
 elf:['Torrel','Elva Lark','Briar Quill','Yew','Mallow Ash','Sorren'],
 dwarf:['Dunnet','Fenn Wick','Orra Brass','Bron Nail','Dill Shale','Welkin'],
 orc:['Gorren','Urra','Brak Fen','Dorr','Krag','Rusk'],
 vesk:['Issi','Sellen','Thess','Susk','Saff','Raska'],
 gral:['Orm','Belch','Gull Thief','Rill','Kettle','Nine Fins'],
 krell:['Kes','Tatter','Kite','Pip Wing','Scree','Vane']
}
export function recruit(s,role,n){
 const i=roles.indexOf(role),folk=Object.keys(hands),j=(s.uid+i+n)%folk.length
 const people=folk[j],name=hands[people][i]
 return officer(name,people,'Hired')
}
export const wage=role=>role==='captain'?18:12
// Three memories each, with the thing they still want in the last.
const tales={
 human:['I kept a lamp for the boats.','One winter I lit it for the wolves.','I want a window facing east.'],
 elf:['I grew up in a boatyard.','I planted an ash for every keel.','I want to see the first one flower.'],
 dwarf:['I used to mend bells.','My last one rang under water.','I mean to hear it again.'],
 orc:['My first berth was a flour sack.','They made bread of my pillow.','I want my own oven.'],
 vesk:['I was last out of the shell.','I swam home with it on my back.','I need a dry shelf for it.'],
 gral:['I learnt your tongue through planks.','I thought you all spoke in rhyme.','Teach me a verse for fair weather.'],
 krell:['I broke a wing in a gale.','A pilot set it with a spoon.','I owe that pilot a spoon.']
}
export function story(o){
 const lines=[...tales[o.people]]
 if(o.origin==='Chain')return ['They chained me to the windlass.','When you raised the chain, I slipped free.','Let me take the first watch. I owe you.']
 if(o.origin==='Freed')return ['I counted days by the bilge pump.','You broke the lock on '+o.from+'.','Let me sleep where I can see the sky.']
 if(o.origin==='Prize')return ['I sailed against you on '+o.from+'.','You spared my hands. They follow you now.','Promise me a fair share for them.']
 return lines
}
