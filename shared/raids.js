// The people who raid a young town in broad daylight, with an appointment. Their
// captain is called Grubb, and would rather it all went off quietly.
const {min,max,floor,round}=Math
// He is the size of a door, with a red beard in two plaits, and says please.
export const looksLike={hair:0xa8481f,top:0x5b4a3a,bottom:0x3a352f,second:0x6d5a45,skin:1}
export const captain='Captain Grubb',company='Grubb & Company'
// How many souls it takes before anybody thinks a place worth the rowing.
export const worth=4,within=95,earshotOf=3200
// Hours of the day at which they call: after breakfast and well before supper.
export const from=60,until=1040
// How fast they row, how long the captain waits for somebody to talk to, how
// long a sack takes to fill, and how long before they have had enough.
export const rowing=3.8,patience=48,filling=7,enough=170
// What the whole company carries home at the very most, of anything.
export const share=.15,armful=14
export const handsOf=(souls,n=0,players=1)=>min(7,2+floor(souls/6)+min(2,n)+(players>1?1:0))
// Who gets out of the boat, the captain first.
export const crewOf=n=>['captain','bandit','bandit','archer','outrider','bandit','vanguard'].slice(0,n)
export const names={bandit:'Raider',archer:'Raider with a bow',outrider:'Raider',vanguard:'Large raider'}
// To be left alone once, and to be left alone for good.
export const priceOf=(souls,n=0)=>8+2*souls+4*min(3,n)
export const settledOf=souls=>45+3*souls
// Everybody he can see from where he stands, as he counts them.
export const strength=({souls=0,towers=0,players=1,dog=0})=>souls+4*towers+3*players+dog
export const needed=men=>5+3*men
export const beaten=3
const digits=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve']
export const inWords=n=>digits[n]||String(n)
const s=(n,one,many)=>inWords(n)+' '+(n===1?one:many)
// ---- What he says ----------------------------------------------------------
// o: men, souls, price, settle, gold, town, n (times here), won (times seen off)
export const spokenPages={
 back:'“It is only me. I have left the others at home, and the boat is borrowed. I have been thinking about this place. It is the only one on the lake that has ever thrown me out and waved afterwards. Is there any work going?”',
 skill:'“I can count a town in one look. I can lift a full sack without waking a dog. And I know everybody who might ever want to rob you, and what they are afraid of. Mostly it is me.”',
 first:'“Good afternoon. Grubb is the name. We are raiders. I have you down for today, and it should not take long. A little of everything, nothing that anybody is fond of, and we are away before tea.”',
 again:'“Good afternoon. Me again. You were so reasonable last time that the others voted to come back.”',
 bump:'“Good afternoon. Grubb. You will remember me, I still have the bump. It is the same as before, I am afraid: a little of everything, and nobody has to shout.”',
 price:'“That is for the rowing and the loss of face. I will write you a receipt.”',
 poor:'“That is for the rowing and the loss of face. I will write you a receipt.” He looks at your purse. “It does not have to be today. Well. It does.”',
 settle:'“Ah. A standing arrangement. Once, and you go in the back of the book, with the lighthouses and the nuns. You would never hear from us. I would be a little sorry.”',
 wrong:'He shuts the book. “I seem to have the wrong day.”',
 manage:'“One of them is holding a ladle.” He puts the pencil behind his ear. “No, I think we shall manage.”'
}
export function pages(o){
 const {men,souls,price,settle,gold,town,n=0,won=0}=o
 if(o.retire)return {
  first:{text:spokenPages.back,
   choices:[{say:'What can you do?',to:'skill'},{say:'There is a spare bed. Come in.',op:'take'},{say:'Not after last time.',op:'no'}],leave:'Let me think about it'},
  skill:{text:spokenPages.skill,choices:[{say:'There is a spare bed. Come in.',op:'take'},{say:'Not after last time.',op:'no'}],leave:'Let me think about it'}
 }
 const hello=n?won?spokenPages.bump:spokenPages.again:spokenPages.first
 const ask=[{say:'What would it cost to skip today?',to:'price'},{say:'You had better count us first.',op:'count'},{say:'What would it cost never to see you again?',to:'settle'},{say:'You will have to take it.',op:'fight'}]
 return {
  first:{text:hello,choices:ask,leave:'Keep him waiting'},
  price:{text:gold<price?spokenPages.poor:spokenPages.price,tail:price+' crowns',
   choices:[{say:'Pay him '+price+' crowns',op:'pay',off:gold<price},...ask.slice(1)],leave:'Keep him waiting'},
  settle:{text:spokenPages.settle,tail:settle+' crowns, once, for '+town,
   choices:[{say:'Put us in the back of the book · '+settle+' crowns',op:'settle',off:gold<settle},ask[0],ask[1],ask[3]],leave:'Keep him waiting'},
  odds:{text:'',choices:[]}
 }
}
export const said={
 paid:'“Pleasure. Truly. Mind the step as you go up.”',
 settle:'“In ink,” he says, and shows you. “Goodbye, then. You could have been a regular.”'
}
// The same things out loud.
export const aloud={fight:'Oh dear. Right. Bags out, everybody. Mind the vegetables.',impatient:'Nobody? Very well. We shall see ourselves in.',struck:'Well, that is plain enough.',yield:'That will do! Everybody back in the boat. Leave the ham.'}
// He counts, with his lips moving.
export const counted=(o,ok)=>({text:ok?spokenPages.wrong:spokenPages.manage,tail:'He counts '+s(o.souls,'soul','souls').toLowerCase()+(o.towers?', a tower with somebody in it':'')+' and you, and '+inWords(o.men).toLowerCase()+' of his own'})
// ---- What goes up on the screen --------------------------------------------
export const cards={
 soon:['A grey boat, a long way out','It has gone past the point twice, slowly. Somebody aboard is counting the roofs with a pencil.'],
 sight:['A grey boat, straight for {t}','Somebody has blown the horn. {m} of them, and one is standing up in the bow, waving in a friendly way.'],
 late:['A grey boat, almost at {t}','Nobody was watching the water. A guard tower would have seen them half a lake off.'],
 far:['The horn at {t}','{f} from here. A grey boat is rowing in, and the people at home would rather not be alone.'],
 land:['Grubb & Company','They have lined up on the shore like people waiting for a photograph. The captain would like a word.'],
 war:['They are in the town','They want what is in the store. Whoever drops the sack goes home without it.'],
 retire:['One man in a borrowed boat','He has combed his beard.'],
 won:['{t} keeps its supper','{k}Grubb has left his flag behind. He says you may as well have it.{l}'],
 yield:['“That will do!”','Grubb has sat down in the grass. “That will do. Everybody back in the boat. Leave the ham.”'],
 bluff:['The wrong day','They have rowed away again, faster than they came. Grubb has left his flag. He says he will not be needing it here.'],
 away:['They are in the boat with it','They have {n}. Stop the boat, or whoever is rowing it, before they are out of sight.'],
 spilt:['It is all in the water','Grubb & Company are going home lighter than they came. The sacks are floating. What you leave there, the town will fish out later.'],
 sunk:['Their boat is under water','Three planks and a helmet. They are standing up to their necks on the bar, and Grubb is raising a hand to say well played.'],
 paid:['Paid and receipted','They have rowed home without getting their feet wet. Nobody at the fire quite likes it.'],
 settle:['In the back of the book','Grubb & Company will not be calling again. The people at the fire are pretending to be sorry.'],
 some:['Half a raid','{n} went with the boat. The rest of it is lying in the grass, and so {k}.'],
 lost:['They have been and gone','{n}. They shut the store after them. That is the sort of thing that makes people really angry.'],
 took:['Grubb has a room','He has hung his shield on the wrong nail and asked where the ledger is kept.'],
 no:['He rowed off standing up','Which is bad seamanship. He did not look back until he was past the point.']
}
export const flagsMost=5
export const mended=(o)=>o.replace(/\{(\w)\}/g,'')
export const round5=n=>max(5,round(n/5)*5)

// Marks left at the board. Even in a town without a tower there is time
// to send a reply before the oars go in.
export const assaults=[
 {name:'The counting boat',sign:'A letter under a knife',hint:'They will stop for a word on the shore.',crew:['captain','bandit','bandit','archer','outrider','bandit','vanguard']},
 {name:'The shield line',sign:'A shield nailed to the post',hint:'Get behind the shields. Watch for a thief on the other side.',crew:['vanguard','bandit','vanguard','duelist','bandit','archer','vanguard']},
 {name:'The scaling party',sign:'A ladder against the board',hint:'Stop the climber at the wall before the ladder goes up.',crew:['duelist','outrider','bandit','archer','duelist','bandit','vanguard']},
 {name:'The powder boat',sign:'A powder keg with a cold fuse',hint:'Hit the sapper before the fuse burns down. A breach lets the raiders through.',crew:['mauler','bandit','bandit','musketeer','vanguard','duelist','bandit']},
 {name:'The firing line',sign:'A musket ball in the wood',hint:'Break their sight line. Rush the guns while they reload.',crew:['musketeer','bandit','musketeer','vanguard','bandit','musketeer','duelist']},
 {name:'The siege',sign:'A strip of scorched tent cloth',hint:'Burn their camp after dark or stop the ram at the wall.',crew:['vanguard','bandit','mauler','bandit','musketeer','duelist','bandit']},
 {name:'The last word',sign:'The captain’s own colours',hint:'Defeat the leader to end the siege. The camps will still stand.',crew:['captain','bandit','mauler','musketeer','vanguard','duelist','bandit']}
]

// The tier determines the crew. Their scouts decide where to put them.
export const approaches=['north','north-east','east','south-east','south','south-west','west','north-west']
export const bearing=(h,p)=>round(Math.atan2(p.x-h.x,h.z-p.z)*4/Math.PI+8)%8
export const counters={
 line:'Hold the store',
 flank:'Watch the far bank',
 gate:'Ignore the decoy',
 climb:'Hit the climber',
 torch:'Hit the torch bearer',
 powder:'Hit the sapper',
 ram:'Hit the ram bearer'
}
export const scoutNote=o=>o?.tactic?(approaches[o.side]?approaches[o.side]+' · ':'')+counters[o.tactic]:''
