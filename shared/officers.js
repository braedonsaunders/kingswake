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
// A name always buys the same story, on the quay or on the first watch.
export const tales={
 human:[
  ['Ned Tallow','I took a ferry over thin ice.','Halfway out we had to carry her.','I want a spring crossing for once.'],
  ['Bess Fry','I kept a lamp for the boats.','One winter I lit it for the wolves.','I want a window facing east.'],
  ['Moll Minnow','I sold minnows by the hundred.','A boy counted them. He was right.','I still owe him three.'],
  ['Pike Low','I was the shortest guard on the pier.','I went under a lot of elbows.','Find me a shield that fits.'],
  ['Clem Wry','My father built a boat in the loft.','We took the roof off to launch her.','I want that loft back.'],
  ['Alba Pike','I set a broken leg in a gale.','It was my own.','I want to dance again.']
 ],
 elf:[
  ['Torrel','I steered the night ferry.','One fare paid me in stars.','Show me the one that points home.'],
  ['Elva Lark','I used to scare crows off the rye.','They learnt to duck.','I want a quieter garden.'],
  ['Briar Quill','I wrote the names of the drowned.','Last week one wrote back.','Take me to his pier.'],
  ['Yew','I ran the boom in bare feet.','The last log rolled.','I want my knife back from the mud.'],
  ['Mallow Ash','I grew up in a boatyard.','I planted an ash for every keel.','I want to see the first one flower.'],
  ['Sorren','I brought fever bark over the ridge.','The last strip put me on my feet.','Help me plant a grove.']
 ],
 dwarf:[
  ['Dunnet','I steered by the smell of the kilns.','Then the wind changed.','Teach me the soundings here.'],
  ['Fenn Wick','I cut the fuses at the quarry.','My brother counted too fast.','I want him on the far bank.'],
  ['Orra Brass','I used to mend bells.','My last one rang under water.','I mean to hear it again.'],
  ['Bron Nail','I held a door against six men.','It opened out.','Keep that part between us.'],
  ['Dill Shale','I patched a leak with my boot.','It lasted longer than the ship.','I want a pair like that again.'],
  ['Welkin','I heard a pulse under fallen stone.','We dug for three days.','I want to see that child grown.']
 ],
 orc:[
  ['Gorren','My first berth was a flour sack.','They made bread of my pillow.','I want my own oven.'],
  ['Urra','I won a match with a bent bow.','My sister won it back with a straight one.','Give me one more shot.'],
  ['Brak Fen','I hauled salt in open boats.','We came home a bag short every rain.','I want a roof over the hold.'],
  ['Dorr','They hired me to guard a wedding.','The bride stole my axe.','I want an invitation next time.'],
  ['Krag','I bent the first nail I drove.','The yard hung it over the gate.','Let me build the next gate.'],
  ['Rusk','I delivered twins on a raft.','Their mother did the rowing.','I want to name a boat for her.']
 ],
 vesk:[
  ['Issi','I knew the river before I could walk.','A flood moved it in a night.','I want to chart the new mouth.'],
  ['Sellen','I watched the ripples round the ducks.','I can tell how far they are in fog.','Let me take the dawn watch.'],
  ['Thess','I was last out of the shell.','I swam home with it on my back.','I need a dry shelf for it.'],
  ['Susk','I swam beneath a slaver’s keel.','I cut his anchor in the dark.','I want to see him row.'],
  ['Saff','I sewed a sail from reed mats.','A heron tried to nest in it.','Save me a feather for my cap.'],
  ['Raska','I counted breaths in a diving bell.','Once I heard one more than mine.','I want another look below.']
 ],
 gral:[
  ['Orm','I learnt your tongue through planks.','I thought you all spoke in rhyme.','Teach me a verse for fair weather.'],
  ['Belch','I felt the shot before I heard it.','It split a stone beside my ear.','I want to see the other end.'],
  ['Gull Thief','I traded pearls for dried fish.','The gulls took the fish.','Give me a locker with a lid.'],
  ['Rill','My first fight was under a pier.','We both came up for air laughing.','I want a rematch on deck.'],
  ['Kettle','I pulled an anchor out of a wreck.','The wreck came with it.','Find me a stronger chain.'],
  ['Nine Fins','I led a swimmer through the weeds.','He sang all the way back.','I want to learn that tune.']
 ],
 krell:[
  ['Kes','I broke a wing in a gale.','A pilot set it with a spoon.','I owe that pilot a spoon.'],
  ['Tatter','I used to watch the shot from above.','The smoke always hid the last one.','Let me fire it this time.'],
  ['Kite','I carried letters over the lake.','One had no name, just a blue sail.','Help me find that sail.'],
  ['Pip Wing','I fell into a fight on a barge.','Both sides took me for a sign.','Give me a little warning next time.'],
  ['Scree','I learnt knots on a nest in a pine.','It outlasted the tree.','I want a berth in the rigging.'],
  ['Vane','I flew with broth for a sick child.','It froze above the clouds.','I need a pot with a good lid.']
 ]
}
const memories=new Map(Object.values(tales).flat().map(([name,...lines])=>[name,lines]))
export function recruit(s,role,n,ships=[]){
 const i=roles.indexOf(role),folk=Object.keys(tales),j=(s.uid+i+n)%folk.length
 const people=folk[j],[name]=tales[people][i]
 const taken=ships.some(q=>roles.some(k=>q.officers?.[k]?.name===name))
 return officer(taken?name+' of '+s.name:name,people,'Hired')
}
export const wage=role=>role==='captain'?18:12
export function story(o){
 if(o.origin==='Chain')return ['They chained me to the windlass.','When you raised the chain, I slipped free.','Let me take the first watch. I owe you.']
 if(o.origin==='Freed')return ['I counted days by the bilge pump.',o.from?'You broke the lock on '+o.from+'.':'You broke the lock.','Let me sleep where I can see the sky.']
 if(o.origin==='Prize')return [o.from?'I sailed against you on '+o.from+'.':'I sailed against you once.','You spared my hands. They follow you now.','Promise me a fair share for them.']
 return memories.get(o.name.split(' of ')[0])||tales[o.people][0].slice(1)
}
