import {tales,signals} from './officers.js'

// The six watches in the same order as the names in tales. Even a hand
// rescued from a hold keeps their own voice if they change ships.
const voices={
 human:['Hollis Row','gunner','Nell Hake','Ansel','Tom Little','Edra Flint'],
 elf:['Moss Pellar','Sorrel Dellane','Will Tern','Hart Oxley','Lorn Rust','Odo Penn'],
 dwarf:['Old Kitto','Bryn','Sola Vir','Bram Tilt','Giles Fir','Albi Lamb'],
 orc:['Lord Thorn','Silke Redhand','Jon Brack','Pike Summer','Lew Hart','Dura Mudlark'],
 vesk:['Rissek','Skeesh','Sim Senn','Per','clerk','Lissk'],
 gral:['Uruul','captain-3','Old teller','watch-north','bandit-1','Rufus Clay'],
 krell:['topman','Rue Moss','Ames Drake','folk-1','watch-pine','Lord Alder']
}
export function officerVoice(o){
 const list=voices[o.people]||voices.human
 if(o.origin==='Chain')return 'Kit Gannet'
 if(o.origin==='Prize')return list[0]
 const name=o.name.split(' of ')[0]
 return list[tales[o.people]?.findIndex(([n])=>n===name)]||list[0]
}

// Two quick calls for each flag, in signal order.
const answers={
 human:[
  ['Aye, following.','Right astern.'],['Give them a broadside!','Guns out!'],
  ['We’ll cover you.','At your side.'],['Hold here.','Drop anchor.'],
  ['Hooks away!','Over the rail!'],['Fall back!','Coming about!']
 ],
 elf:[
  ['In your wake.','Your course is ours.'],['Loose together!','Pick your mark!'],
  ['We have your flank.','We’ll guard the stern.'],['Furl the silk.','Here we stay.'],
  ['Across, lightly!','Take their deck!'],['Turn for home.','Slip away!']
 ],
 dwarf:[
  ['Steady behind you.','Keel to keel.'],['Give them iron!','Let the anvils ring!'],
  ['Shields to the rail!','We’ll take the blows.'],['Set the iron.','Fast as stone.'],
  ['Axes over!','Mind the gap!'],['Back to shelter.','Clear the rocks!']
 ],
 orc:[
  ['Lead on!','Close behind!'],['Break their line!','Split their ribs!'],
  ['Let them come!','They go through us!'],['Stand fast!','Here we plant our feet.'],
  ['Their deck is ours!','Teeth and steel!'],['Back, all hands!','Live to bite again!']
 ],
 vesk:[
  ['One ripple behind.','We’ll take your channel.'],['Strike the waterline!','Snap at them!'],
  ['Watch the shallows.','Nothing slips past.'],['Lie still.','Quiet as reeds.'],
  ['Up the sides!','Catch the rail!'],['Back to the reeds.','Lose them in the mist!']
 ],
 gral:[
  ['We feel your wake.','Same current.'],['Send them down!','Open their hull!'],
  ['We guard your keel.','Safe water behind.'],['Sound the bottom.','Let the chain run.'],
  ['Take the high side!','From below, up!'],['Deep water!','Turn with the tide!']
 ],
 krell:[
  ['Wing to wing.','On your wind.'],['Rake the spars!','Clip their wings!'],
  ['Eyes aloft!','We watch above.'],['Fold sail.','Perch here.'],
  ['Down on their deck!','Take the mast!'],['Catch the wind!','Break away!']
 ]
}
export const shipReplies=(people,order)=>answers[people]?.[signals.indexOf(order)]

// The server staggers the flags. Remember the reply on the ship's model,
// not on a network snapshot which is replaced ten times a second.
export function answerFlag(mark,s,g){
 const hand=s.officers?.captain,age=g.w.time-s.flagAt
 if(!hand||s.escort!==g.p.id||!(age>=0&&age<1)||mark.answered===s.flagAt)return
 const pair=shipReplies(hand.people,s.signal)
 if(!pair)return
 mark.answered=s.flagAt
 mark.take=mark.take==null?(s.uid||0)%2:1-mark.take
 const text=pair[mark.take],at={x:s.x,y:4,z:s.z}
 g.sound?.say?.(text,{voice:officerVoice(hand),by:hand.name,at,r:480,rank:2,wait:4,group:'flag-'+s.uid})
}

// The answer belongs to the sailor. Cutting the lines and asking again
// tomorrow will not talk somebody out of a promise.
export const parole={
 share:'One share, same as the rest. Let me call the first watch.',
 spared:'You could have sunk us. Give me a dry shirt and show me my post.',
 pride:'Serve under the one who took my ship? I’d hear the laughter in every port.',
 loyal:'I gave my word to the hands on that deck. I’m taking them home.',
 kin:'They keep a light for me on our shore. I’ve left them waiting long enough.',
 taken:'You’ve got my mark in your book already.',
 full:'Not one empty berth. Shall I sit on your knee?'
}
export function answerParole(name){
 let n=0
 for(const c of name)n=(n*31+c.codePointAt(0))>>>0
 return ['share','spared','share','pride','loyal','kin'][n%6]
}
