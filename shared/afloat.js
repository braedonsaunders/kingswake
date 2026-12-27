import {towns,isPort} from './realm.js'
import {craft} from './traffic.js'
// What is bought and sold by the lot, on a quay or over the side of a boat, and
// what the people in the boats have to say for themselves.
export const lots={wood:{n:10,buy:4,sell:2},stone:{n:10,buy:5,sell:2},ore:{n:4,buy:7,sell:3},food:{n:4,buy:4,sell:2}}
export const wareNames={wood:'Timber',stone:'Stone',ore:'Iron',food:'Provisions'}
// What a town makes is cheap there. What it is short of fetches a price.
export function townPrices(id){
 const t=isPort(id)&&towns[id];if(!t)return null
 return Object.fromEntries(Object.entries(lots).map(([k,l])=>[k,{n:l.n,buy:l.buy+(t.staple===k?-1:0)+(t.input?.[k]&&t.staple!==k?1:0),sell:l.sell+(t.input?.[k]&&t.staple!==k?1:0)}]))
}
const cargo=[{wood:-1},{food:-1},{food:-1},{stone:-1}]
// Boats that sell things, and what they ask. A raft is all timber and glad to be rid of it.
export function boatPrices(o,variant){
 if(o.line)return null
 if(o.k==='pedlar')return Object.fromEntries(Object.entries(lots).map(([k,l])=>[k,{n:l.n,buy:l.buy+1,sell:l.sell+(o.seed%4===['wood','stone','ore','food'].indexOf(k)?1:0)}]))
 if(o.k==='raft')return {wood:{n:15,buy:5}}
 if(o.k==='barge'){const [k]=Object.keys(cargo[variant%4]);return {[k]:{n:lots[k].n,buy:lots[k].buy-1}}}
 return null
}
export const barge=o=>o.seed%4
export const hailRange=105
// One of these when somebody is hailed. [the words, how they are said]
export const lines={
 yawl:[['Cut your way round the nets, would you? They took me all winter to mend.','[weary, friendly] '],
  ['Walleye, mostly. And one boot. Have a couple. Not the boot.','[cheerful] '],
  ['If you see somebody rowing in circles, that’s my brother. Leave him be. He’s thinking.','[deadpan] ']],
 punt:[['Shh! … No. It’s gone. It’s fine. I’ve only been here since Tuesday.','[whispering, then flat] '],
  ['They’re biting by the reeds. Don’t tell anybody. I’ve told everybody.','[confiding] '],
  ['Best spot on the whole lake, this. I’ve never caught a thing here.','[contented] ']],
 skiff:[['Is that yours? The whole ship? I’ve only the two oars.','[impressed] '],
  ['We put the plug in this time. … We did put the plug in?','[proud, then worried] '],
  ['Lovely day for it! Whatever it is!','[cheerful, calling out] ']],
 canoe:[['Three more leagues and then a rest! That’s what he said three leagues ago!','[out of breath, laughing] '],
  ['From La Vase to the French River, and home before the ice! Mind the paddles!','[proud, shouting] '],
  ['Can’t stop! If we stop, somebody starts singing!','[shouting, amused] ']],
 barge:[['She doesn’t turn, she doesn’t stop, and she’s always late. What are you buying?','[gruff] '],
  ['Everything on this deck is for sale, except the washing.','[dry] ']],
 raft:[['Good square pine, cut last winter. Cheaper than chopping it yourself!','[calling out] '],
  ['Eleven days on a raft with the same four people. Buy something. Talk to us.','[pleading, funny] ']],
 racer:[['Round the island and back, and the loser buys supper! Not you. Well … you, if you like!','[excited, shouting] '],
  ['You’re in our wind! Move! … Please!','[shouting, then polite] ']],
 pedlar:[['Pots, pans, lanterns, cheese! If it floats, I sold it. If it sank, it wasn’t one of mine!','[salesperson, sing-song] '],
  ['Come alongside, come alongside! Mind the paint. It’s holding her together.','[welcoming] ']],
 packet:[['The packet’s full, but I’ve news going spare.','[friendly] '],
  ['Some of them say I’m slow. They can get out and walk.','[dry] ']],
 trader:[['Twelve towns in nine days, and every one says the last one cheated me. I’ll tell you what I heard.','[amused] '],
  ['Heading out? Keep an eye on the weather, and a hand on your hat.','[friendly] ']],
 // Your own people, on your own barge.
 own:[['That you? We’re doing fine! Nothing’s fallen in that you’d miss!','[shouting across water, cheerful] '],
  ['Home by supper, if the wind remembers which way it was going!','[calling out, amused] '],
  ['Finest barge on the lake, I told them. Don’t come any closer, they’ll see her!','[proud, joking] '],
  ['Every time I come home I count the chimneys. There’s always one more!','[warm, calling out] ']],
 again:[['You again! Still afloat, I see.','[amused] '],['Nothing new since the last time. Except that you’ve got closer.','[dry] ']],
 close:[['Oi! There’s a whole lake!','[shouting, indignant] '],['That’s my whole boat you’re pointing at!','[shouting, alarmed] '],['Are you steering that thing on purpose?','[shouting] ']],
 night:[['Show a light, would you? I thought you were an island!','[calling out across water] ']],
 fog:[['Is that a ship or a shore?','[calling into fog] ']],
 fight:[['Not us! We only sell turnips!','[shouting, panicked] ']]
}
// Everything exists in one man's voice and one woman's.
const men=['folk-1','folk-3'],ladies=['folk-5','folk-6']
export const boatVoice=(woman,n)=>(woman?ladies:men)[n%2]
export const boatCalls=()=>Object.entries(lines).flatMap(([k,list])=>list.flatMap(([text,how],i)=>(k==='own'?[...men,...ladies]:[men[i%2],ladies[i%2]]).map(who=>({who,event:'sea-'+k+'-'+i,text,how}))))
export const boatName=o=>o.line?.name||craft[o.k].name
