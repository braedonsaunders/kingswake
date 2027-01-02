import {frozenFields} from './season.js'
// The people of the clay plain, what they say, and what they could do with a
// hand with. Everybody on a farm is somebody, and nobody is there for a quest.
import {lotHas,homeAt} from './farms.js'
const {hypot}=Math
const men=['Aurèle','Donat','Eusèbe','Omer','Adélard','Ovila','Zéphirin','Hormisdas','Odilon','Napoléon','Alcide','Dosithée','Josaphat','Polydore','Anthime','Théodule']
const women=['Exilda','Rosanna','Délima','Alma','Malvina','Albertine','Clémentine','Florida','Éva','Célanire','Philoxène','Aurore','Blandine','Zénaïde','Léontine','Corinne']
const children=['Ti-Paul','Rose-Aimée','Euclide','Marie-Ange','Ti-Jean','Yvonne']
const old=['Pépère','Mémère']
const farmers=[
 ['“Clay,” he says. “Two feet of it. In the spring it takes your boots, and in August it gives them back.”','“You came off the lake? Good. Then you can tell me if it is still there. I have not been down since June.”'],
 ['“They told my grandfather there was land here for anybody who would clear it. They did not say what of.”','“Stumps. That was the answer. It was stumps.”'],
 ['“Long and thin, every farm of them. Everybody gets a piece of the road. It means you can shout to the neighbour.”','“It also means that he can shout to you.”'],
 ['“That fence has no nails in it. You can pick it up and put it down somewhere else. My wife has had it in nine places.”','“She says ten. I was away for one.”'],
 ['“My brother-in-law ploughs a straight furrow. You may have heard. He will have told you.”','“It is not that straight.”'],
 ['“We were in Michigan for eleven years. A priest came and said, would you not rather be cold in French?”','“And here we are.”'],
 ['“Every spring there are more stones. I have asked. Nobody is putting them there.”','“I would like to catch him at it, that is all.”'],
 ['“That is wheat, that is hay, and that is where the wagon went in.”','“It was a good wagon.”']
]
const wives=[
 ['“If it is dry by four, it is dry. If it is not dry by four, it is his fault.”','“Mind the blue one. That is for Sunday.”'],
 ['“Twelve loaves, Tuesdays and Fridays. By Thursday there is a discussion.”','“You look as if you have been eating biscuit. Sit down somewhere.”'],
 ['“There is soup. There is always soup. It is the same soup. We only add to it.”','“It was started by my mother.”'],
 ['“You can see everybody who comes up that road for a mile and a half. I had the pot on before you got to the gate.”','“I put your name in it. I just did not know what it was.”'],
 ['“He says the hens are mine. The eggs are his. You see how it is.”','“They know perfectly well who feeds them.”'],
 ['“On a Saturday they push the table back, and somebody’s cousin has a fiddle. There is always a cousin.”','“You need not dance. You will, though.”']
]
const elders=[
 ['“I am helping,” says the one in the chair.','“Somebody has to watch the road.”'],
 ['“Rain by six. My knee says so. The other knee says seven.”','“We go by the left one.”'],
 ['“You see that elm? I was going to cut it down in ’eighty-one. Then I sat under it.”','“That was that.”'],
 ['“They have asked me not to climb on the barn again. They did not ask nicely.”','“The cock was crooked.”']
]
const young=[
 ['“That one is Bishop. That one is Madame. That one has no name, because she knows what she did.”','“Do not turn your back on Madame.”'],
 ['“Are you a pirate? You can say. I will only tell Rosaire, and nobody believes Rosaire.”','“I knew it.”'],
 ['“I can get from the barn to the oven without touching the ground. Do not ask how.”','“There is a bit with a cat.”']
]
// What was here first. Everybody has a piece of the answer.
const before=[
 '“Water,” he says. “All of it. This was the bottom of a lake, when the lake was a sea. That is why it is flat, and why it is clay, and why each of my boots weighs eleven pounds.”',
 '“My grandfather’s axe says pine. My grandfather’s back says the same.” He looks along the fence. “And people. The Nipissing were here when it was trees, and they are here now. We get our maple sugar from them. They know which bush.”',
 '“We came on the last barge before the freeze. You got off, and there was a stump, and somebody had written your name on it. That was the farm. The rest you had to bring.”',
 '“Trees, and then a fire, and then my wife’s father with a mule and a map. The mule could read it better.”'
]
const hers=[
 '“Mud,” she says. “And before the mud, trees. I am told that there were a great many. I have only met the stumps.”',
 '“Ask him, he likes that one. It was a lake. Everything was a lake. In April it still thinks so.”',
 '“The Nipissing people. They showed my mother where the good water was, and what to do for a child with a cough. She paid in bread. We are still paying in bread, and I still think that we got the better of it.”'
]
const gossip=['He ploughs straight, and he will tell you so.','She makes a pie with maple in it that has stopped a quarrel.','Good people. They sing at night. We shut the window.','He borrowed our scythe in the spring. I do not like to say which spring.','They have a piano. Nobody plays it. It is for when the priest comes.','He has a theory about potatoes. Do not ask.','Nine children, and not one of them can find the gate.','He says that his cock crows in tune. You will hear for yourself.']
const paint=['white house with the green about it','yellow house','blue house','red house'],winds=['North','North-east','East','South-east','South','South-west','West','North-west']
const at=(list,n)=>list[((n%list.length)+list.length)%list.length]
// Everything a farmer, his wife, the old and the young may say.
export const farmLines={man:[...farmers.flat(),...before,'“On the left as you go in. There is a cat in it. You will have to arrange that between you.”','“When it is dark, and welcome. On the left as you go in. There is a cat who thinks that it is hers.”','“The nearest ones first,” he says. “They all weigh the same, but the nearest ones are nearer.”'],
 wife:[...wives.flat(),...hers,'“They went that way,” she says. “And that way. And that way.”','“Sit,” she says. “Eat. Talk after.”'],elder:elders.flat(),kid:young.flat()}
// Two farmers and two of their wives have been recorded. A house keeps the one it has.
export const farmVoices={man:['Rufus Clay','watch-pine'],wife:['Ussha','folk-6']},farmVoice=(id,f)=>farmVoices[id]?.[f.voice]||''
export function family(h){
 const s=h.seed,man=at(men,s),wife=at(women,s>>4)
 return {name:'Chez '+man,man,wife,voice:(s>>1)&1,kid:at(children,s>>9),elder:at(old,s>>8),
  girl:/^(Rose|Marie|Yv)/.test(at(children,s>>9)),granny:at(old,s>>8)==='Mémère',before:at(before,s>>5),hers:at(hers,s>>7),gossip:at(gossip,s>>2),
  says:{man:at(farmers,s>>3),wife:at(wives,s>>6),elder:at(elders,s>>10),kid:at(young,s>>12)}}
}

// --- a hand with something ------------------------------------------------------
export const jobs={
 sheaves:{need:5,par:150,gold:14,food:2,
  ask:['“It is going to rain,” he says. The sky is perfectly blue. “Not today. But it is <i>thinking</i> about it. There are five of those I would sooner have under a roof.”',
   '“The boy has gone to the smith for a hinge. That was Monday. I have five of those to get in, and two arms, and one of the arms is not what it was.”',
   '“You have a back,” he says, and walks round you to make sure. “That is a good back. Five of those, into the barn. I would call it a kindness.”'],
  title:'Bring it in',goal:'Fetch one from the field',carry:'Carry it into the barn',take:'Take it up in your arms',
  put:['One in. That one was damp underneath, you see?','Two. You are not doing it how I do it. Go on.','Three. My brother-in-law stops here for his pipe.','Four. One more, and he owes me a crown.','And that is five.'],
  done:['“Dry as a sermon,” he says, with his hand flat on the pile. “Come in. Sit. No? Then take this, and do not argue, she is watching from the window.”','“If you ever get tired of boats,” he says, and looks at the field, and thinks better of it. “No. Keep the boat.”']},
 hens:{need:5,par:110,gold:12,food:3,
  ask:['“Somebody,” she says, “left the hen-house open. I name nobody. He is standing behind the barn. Five of them are out in the field, and they are <i>enjoying</i> it.”',
   '“Can you run?” she says. “Not away. After. There are five hens out there who think that they live in the forest.”',
   '“Do not run <i>at</i> them,” she says. “Everybody runs at them. Go round. Look as if you are thinking about something else. There are five.”'],
  title:'Five hens',goal:'Catch a hen. Go round, not at',carry:'',take:'Got you',
  put:['One. She will want to talk about it.','Two. That is the one who bites.','Three. She came quite willingly, I thought.','Four. She has laid something. Mind your sleeve.','Five. The whole committee.'],
  done:['She counts them, and counts them again, and shuts the door with her foot. “I have been married for thirty years,” she says, “and I have never once seen five.” She gives you what is in her apron.','“You have got straw in your hair,” she says. “No, leave it. It suits you.”']}
}
export const reach={thing:2.7,hen:1.9,barn:4.4}
// The nearest things worth carrying in, and where they lie.
const near=new WeakMap()
export function pickings(land,h){
 const sources=[-1,0,1].map(d=>lotHas(land,h.i+d,h.j))
 const old=near.get(h)
 if(old&&old.sources.every((q,i)=>q===sources[i]))return old.list
 const out=[];for(let i=h.i-1;i<=h.i+1;i++)for(const [k,t] of sources[i-h.i+1].things.entries())if((t[0]==='stook'||t[0]==='cock')&&hypot(t[1]-h.x,t[2]-h.z)<92)out.push({k:i+':'+k,x:t[1],z:t[2],y:t[3],kind:t[0]})
 out.sort((a,b)=>hypot(a.x-h.x,a.z-h.z)-hypot(b.x-h.x,b.z-h.z))
 const list=out.slice(0,14)
 near.set(h,{sources,list})
 return list
}
export function jobOf(land,h,day,w){if(frozenFields(w))return 'hens';const can=pickings(land,h).length>=7;return can&&(h.seed+day)%5<3?'sheaves':'hens'}
export const mowPoint=h=>{const b=h.parts.barn;return {x:b.x+h.s*3.6,z:b.z+h.c*3.6,y:b.y}}
export const hayBed=h=>{const b=h.parts.barn,u=-4.6,v=3.0;return {x:b.x+h.c*u+h.s*v,z:b.z-h.s*u+h.c*v,y:b.y}}
// What a season of it comes to: farms helped, and what the plain thinks of you.
export const ladder={3:{gold:30,text:'They have started to talk about you on the plain. Kindly, so far.'},6:{gold:60,text:'Every farm from here to Verner knows how you take your soup.'},12:{gold:150,text:'Somebody has named a hen after you. It is not the one who bites.'}}
export const homeById=(land,id)=>{const m=/^farm(-?\d+)\.(-?\d+)$/.exec(id||'');return m?homeAt(land,+m[1],+m[2]):null}
export const nextDoor=(h,o)=>{const a=Math.atan2(o.x-h.x,-(o.z-h.z));return winds[(Math.round(a/(Math.PI/4))+8)%8]+' of here, the '+paint[o.look]}
// Somebody who has come up the road hungry is given something. Once a day.
export const supper=['“Sit,” she says, and there is a bowl, and a piece of bread the size of a brick. “Eat. Talk after.”','“You are thin,” she says. You are not. It makes no difference.','“It is only soup.” It is not only soup. There is half a garden in it, and most of a pig.']
export const knocks=['“It is late,” says somebody behind the door. “The barn is open. There is a blanket on the nail. Good night.”','“Who is it? No, do not say, I shall only lie awake. Take the barn.”','A curtain moves. “We are asleep,” says a voice. “All of us. The hay is dry.”']
const abed=[2345,1400]
export const indoors=(time,late=0)=>{const t=((time%2400)+2400)%2400;return t>abed[1]+late&&t<abed[0]+late*.2}
