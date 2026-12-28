// What keeps a town of one's own from running by itself: what it burns, what
// it wears out, what is on the table, what somebody would like today, and what
// two of them have fallen out over. Both sides read this. The server decides.
import {traits,DAY,partOf,span,hours} from './holds.js'
const {min,max,round,floor}=Math

// ---- Wood on the fire, edges on the tools ----------------------------------
// Timber in a day and a night, for everything that is kept burning.
export const burns={camp:3,home:3,kitchen:5,smithy:6,tavern:6}
const words={camp:'The founding fire',home:'Stoves at home',kitchen:'The bread oven',smithy:'The forge',tavern:'The tavern hearth'}
const isA=(b,k)=>b.kind===k||b.as===k
export function fuelOf(done,folk){
 const homes=new Set(folk.map(q=>q.h).filter(Boolean)).size,out=[]
 const add=(k,n,night)=>n&&out.push({k,name:words[k],n:n*burns[k],night})
 add('camp',done.some(b=>b.kind==='camp')?1:0,1);add('home',homes,1);add('tavern',done.filter(b=>isA(b,'tavern')).length,1)
 add('kitchen',done.filter(b=>isA(b,'kitchen')&&folk.some(q=>q.j===b.id)).length);add('smithy',done.filter(b=>isA(b,'smithy')&&folk.some(q=>q.j===b.id)).length)
 return out
}
const working=hours.rest+DAY-hours.work
// Timber a second, at this hour.
export const burning=(fuel,time)=>{const day=partOf(time)==='work';let n=0;for(const f of fuel)if(!!f.night!==day)n+=f.n/(day?working:DAY-working);return n}
// How keen the tools are, and what that does to the work.
export const edges=[[66,'Keen',1],[36,'Good enough',.94],[14,'Dull',.8],[0,'Blunt',.62]]
export const edgeOf=n=>edges.find(([k])=>n>=k)
export const hone={ore:3,wood:2,gain:65}
// Crowns and rations for a night nobody will forget, and for sending word.
export const party={food:12,gold:6},invite=10

// ---- Room for it -----------------------------------------------------------
// What can be put by. A heap by the fire holds a little, a storeyard a good deal.
const bays={wood:[40,130],stone:[30,90],food:[40,90],ore:[20,50]}
export const roomFor=(k,stores)=>bays[k]?bays[k][0]+bays[k][1]*stores:Infinity
export const storesOf=v=>v.builds.reduce((n,b)=>n+(b.done&&b.kind==='store'?1+(b.level||0)*.5:0),0)
// The bigger a place gets, the better it expects to eat. Seconds to a ration.
export const appetite=grade=>[300,290,225,185,165,155][grade]||155
export const bakes=.7
// Nobody gets up in the night to eat, or not very often.
export const eats=time=>partOf(time)==='night'?.4:1
const asleep=(hours.rise-hours.bed)/DAY
export const dietOf=(souls,grade,bread=false)=>souls*DAY/appetite(grade)*(bread?bakes:1)*(1-.6*asleep)

// ---- At the table ----------------------------------------------------------
export const meals={fish:'Fish',crop:'Greens',bread:'Fresh bread',ale:'Something to drink',away:'Food from away'}
export const tableOf=(d,time)=>Object.keys(meals).filter(k=>d.table?.[k]>time-DAY*1.1)

// ---- How somebody feels, and why -------------------------------------------
// s: {hungry,cold,variety,comfort,cheer}. Every line is something to act on.
export function feelings(q,s,time){
 const out=[],add=(n,text)=>{if(n)out.push({n:round(n),text})}
 add(q.h?14:0,'A bed indoors');add(s.hungry?-24:10,s.hungry?'Nothing to eat':'Enough to eat')
 add(min(16,max(0,s.variety-1)*5),'Something different on the table')
 if(s.cold)add(-15,'A cold night, and no wood')
 if((s.grade||0)<2)add(s.grade?6:14,'A new place, with everything still to do')
 add(-(s.grade||0)*7,['','It is a landing now. People expect a landing','It is a hamlet now, and people expect more','It is a village now, and people expect more','It is a town now, and people expect more','It is a free town now, and people expect a great deal'][s.grade||0])
 add(s.comfort,'The town: lamps, a well, somewhere to sit');add(s.cheer,s.cheer>0?'Good company':'Gloomy company');add(min(8,(s.kids||0)*3),'Children about the place');add(q.g?16:0,'Got what they wished for');add(q.wed?8:0,'Married')
 for(const u of q.ups||[])if(u.till>time)add(u.n,u.why)
 return out
}
export const goalOf=list=>max(5,min(100,32+list.reduce((n,o)=>n+o.n,0)))

// ---- What the market may take ----------------------------------------------
export const keepers={wood:40,stone:30,food:30,ore:12}
export const keepOf=(d,k)=>d.keep?.[k]??keepers[k]

// ---- Asked for today -------------------------------------------------------
// {f} somebody's first name, {x} what or where, {n} how many. The server fills
// them in. None of this is spoken aloud, so names may stand in it.
export const asks={
 fish:{text:['My knee says {x} tonight. The knee has never been wrong.','I dreamt about {x}. It was smoking a pipe. Bring me one and I will say no more about it.','Somebody bet me I would never see {x} come out of this lake. I would like that money.'],hint:'Land {x}, anywhere',gold:7},
 catch:{text:['Three fish. Any fish. Nobody here is proud.','If I eat one more turnip I will start to look like one. Three fish, please.'],hint:'Land {n} fish yourself',gold:6},
 tale:{text:['They say there is another lake under this one. Go and hear something, and then come and tell us at the fire.','We have heard all of each other’s stories. All of them. Please go and find a new one.'],hint:'Hear an echo that is new to you. Then stand at the fire in the evening',gold:9},
 visit:{text:['Is it true, what they say about {x}? Somebody ought to go and look. It cannot be me. I have beans on.','I can see {x} from the roof on a clear day. I should like to know what I am looking at.','I once told somebody I had been to {x}. Go and tell me what it is like, before they ask.'],hint:'See {x} for yourself, then come home',gold:6},
 greet:{text:['If you are ever in {x}, tell them I am eating properly. They will not believe you. Tell them anyway.','I left {x} owing somebody a hat. See if they still look cross.'],hint:'Walk about in {x}, then come home',gold:8},
 iron:{text:['Every hinge in this town is a disgrace. {n} iron would shut them up.','The pump, the gate and my left boot. {n} iron would see to all three.'],hint:'{n} iron, out of the store',gold:4,take:'ore'},
 stone:{text:['There is a draught under my door you could sail on. {n} stone.','I want a step. One flat, dry step. {n} stone and I will never ask again.'],hint:'{n} stone, out of the store',gold:4,take:'stone'},
 wood:{text:['Somebody is going to go through that walkway up to the knee. {n} timber.','I am making something. I will not say what. {n} timber, and nobody look.'],hint:'{n} timber, out of the store',gold:4,take:'wood'},
 lamp:{text:['There is a corner by the store where I keep meeting the wheelbarrow in the dark.','One more light. Then I will stop walking about with a candle on my hat.'],hint:'One more lamp post',gold:4,build:'lamp'},
 table:{text:['We are eating in shifts. It is like being in the navy.','Somebody sat on me at supper. A second table, please.'],hint:'One more long table',gold:4,build:'table'},
 fell:{text:['That tree by my window leans a little more every night. So do I.','It is coming down one way or another, that tree. I would like us to choose.'],hint:'Fell the marked tree by {f}’s door yourself',gold:4},
 cards:{text:['They are saying in the harbours that we cannot play Three Waters. Go and win one.'],hint:'Win a hand of Three Waters in any town',gold:9},
 sit:{text:['Supper at the fire tonight. You are bringing yourself.','Come and sit down this evening. You make us nervous, always standing up.'],hint:'Stand with them at the fire in the evening',gold:3}
}
export const thanks=['I told them you would.','I had already said thank you, in my head. So: twice.','Well. Now I have nothing to complain about. Give me until morning.','That is the nicest thing anybody has done since breakfast.','I will remember that. I remember everything. Ask anybody.','Good. I had a second thing to ask, but it can wait until you have sat down.']
// What a town makes for whoever founded it, once enough has been done for it.
export const gifts=[
 {n:4,id:'chair',name:'A chair of your own',text:'They have made you a chair. It stands at the fire, nobody else sits in it, and they are all pretending it was no trouble.'},
 {n:10,id:'loon',name:'A carved loon',text:'There is a loon on the signboard now. Three people carved it. You can see which one did the feet.'},
 {n:18,id:'garland',name:'A string of lanterns',text:'Lanterns, from the sign right round to the fire. It was meant to be a surprise, but it took four days.'}
]

// ---- Something to settle ---------------------------------------------------
// A and B are first names. Each answer says what comes of it: a, b and all are
// feelings for a day, the rest goes in or out of the store. later is what the
// morning brings, one of them if there are several.
export const matters=[
 {id:'bear',only:true,title:'The bear',text:'{x} has been here twice now. {A} wants to put a plate out every evening, so that it leaves the door on the store. {B} says that is exactly how a person ends up with a bear.',answers:[
  {text:'Put a plate out for it',say:'{A} has painted a small bear on the plate. {B} has pointed out that it cannot read.',a:12,b:-5,all:3,pact:'fish'},
  {text:'Hang the food where it cannot reach',say:'It is up a tree now, on a rope. {A} is the only one who can get it down again.',a:-3,b:8,stock:{wood:-6},pact:'high'},
  {text:'Keep the pans by the door',say:'Everybody has a pan of their own now. {B} has two.',a:-5,b:9,all:3,pact:'pans'}]},
 {id:'goose',title:'The goose',text:'{A} has a goose. {B} has had enough of the goose. Every dawn it stands outside {B}’s door and says what it thinks.',answers:[
  {text:'The goose stays',say:'{B} has put wool in both ears. The goose has noticed.',a:14,b:-9,later:[{text:'The goose saw off a fox in the night. {B} was seen giving it half a biscuit.',b:14}]},
  {text:'The goose is supper',say:'It was a quiet supper. {A} did not come.',a:-18,b:9,stock:{food:6}},
  {text:'Build it a house of its own',say:'It has a door, a step and a better view than {B}.',a:8,b:8,stock:{wood:-6}}]},
 {id:'pine',title:'The big pine',text:'{A} wants the big pine down. It shuts out the morning. {B} once said something important to somebody under it, and wants it left alone.',answers:[
  {text:'Leave it standing',say:'{A} has moved the breakfast table instead. It took all morning.',a:-7,b:13,later:[{text:'An owl has moved into the pine. {A} has named it, and denies this.',a:12}]},
  {text:'Take it down',say:'Twelve good logs. {B} kept a piece of the bark.',a:11,b:-13,stock:{wood:12}},
  {text:'Only the low branches',say:'Everybody agrees it looks ridiculous.',a:6,b:6,stock:{wood:3}}]},
 {id:'stranger',title:'A boat with no light',text:'A boat came in after dark without a lamp. The one in it will not give a name, and asks for a night by the fire. {A} says yes. {B} says look at those boots.',answers:[
  {text:'Stay. There is room',say:'They ate like somebody who had not, for a while.',a:7,b:-6,stock:{food:-4},later:[{text:'The stranger was gone before dawn. There were fifteen crowns under the pot, and the pot had been washed.',all:5,stock:{gold:15}},{text:'The stranger was gone before dawn. So is the good whetstone. {B} has said nothing, very loudly.',b:6,edge:-25}]},
  {text:'Something hot, and then the door',say:'They thanked everybody by name. Nobody had told them any.',stock:{food:-2},later:[{text:'There is a sack of iron on the landing, and a note. It says: for the soup.',all:4,stock:{ore:7}}]},
  {text:'Not here',say:'The boat went out again the way it came.',b:7,all:-3,later:[{text:'It rained until four. Nobody slept, and nobody said why.',all:-5}]}]},
 {id:'scale',needs:'market',title:'Short measure',text:'{A} swears the stall gives short measure. {B} swears the scale is honest, and has brought the scale.',answers:[
  {text:'Weigh something, in front of everybody',say:'It was a hair out, in {A}’s favour. {A} has gone for a walk.',all:4,a:-4},
  {text:'Take {A}’s word for it',say:'{B} has taken down the sign that said Honest.',a:9,b:-12},
  {text:'Buy a new scale',say:'It is brass. People come to look at it.',all:5,stock:{gold:-8}}]},
 {id:'song',title:'Eleven verses',text:'{A} has written a song about this town. It has eleven verses. {B} is in the ninth, and not kindly.',answers:[
  {text:'All eleven',say:'It went very well until the ninth.',a:12,b:-9,all:4},
  {text:'Leave out the ninth',say:'It went very well. People keep asking what is missing.',a:-2,b:4,all:5,later:[{text:'{B} told them what was in the ninth verse. All of it. {B} did the voices.',b:8,all:3}]},
  {text:'Perhaps no songs tonight',say:'It is remarkable how loudly a person can put away a lute.',a:-15,b:4}]},
 {id:'rock',title:'The flat rock',text:'{A} has fished from the flat rock since the first week. This morning {B} was on it.',answers:[
  {text:'It is {A}’s rock',say:'{B} has found another rock. It is not flat.',a:10,b:-9},
  {text:'Turn and turn about',say:'Odd days and even days. Nobody can agree what today is.',a:3,b:3,later:[{text:'They were both on the flat rock this morning. Neither will say who came second.',a:9,b:9}]},
  {text:'Nobody owns a rock',say:'They were both there before dawn, not looking at each other.',a:-5,b:-3,stock:{food:4}}]},
 {id:'wreck',title:'In the reeds',text:'{A} has found a boat sunk in the reeds, sound as a bell. {B} says somebody is looking for it.',answers:[
  {text:'Raise her. She is ours',say:'She came up full of perch.',a:12,b:-5,stock:{wood:-3,food:7},later:[{text:'Nobody has come for the boat. {B} watches the water every evening, just in case.'},{text:'Two brothers came for the boat. {A} gave it back, with new oars. They left a barrel of something.',a:-2,b:8,all:6}]},
  {text:'Tie a note to it',say:'The note says: is this yours? It is now also in the reeds.',b:9,later:[{text:'The owner rowed over, laughed, and paid twelve crowns for the finding of it.',all:3,stock:{gold:12}}]},
  {text:'Leave it for the perch',say:'The perch have been told.',a:-6}]},
 {id:'offer',title:'Twice the money',text:'{A} has been offered work in {x}: twice the money, and a room with a stove. {B} has not said a word since.',answers:[
  {text:'Match it',say:'{A} has sent a very polite letter.',a:16,b:8,stock:{gold:-15}},
  {text:'Go if you want to go',say:'{A} went and sat at the end of the shore for a long time.',leaves:{under:70},later:[{text:'{A} is still here. “They have a stove,” says {A}. “That is all they have.”',a:18,all:8}]},
  {text:'Ask them to stay',say:'{A} said yes at once, and then went rather quiet.',a:-4,b:10,later:[{text:'{A} has written to {x}. Whatever it said, it was short.',a:8}]}]},
 {id:'smoke',title:'The smokehouse question',text:'It has been a good week for fish. {A} wants to smoke half of it for later. {B} says a fresh fish is an argument for eating it.',when:s=>s.food>18,answers:[
  {text:'Smoke it',say:'The whole town smells of alder. So will everybody in it, until spring.',b:-4,stock:{food:-6},later:[{text:'The smoked fish is done. It is so good that it had to be locked up.',all:4,stock:{food:15}}]},
  {text:'Tonight we eat',say:'Nobody could get up afterwards.',all:9,b:4,stock:{food:-5}}]},
 {id:'box',title:'Something in the garden',text:'{A} was digging and hit a box. It is locked and it rattles. {B} says to throw it in the lake.',answers:[
  {text:'Open it',say:'',later:null,either:[{say:'Eighteen crowns, and a letter so wet that only “sorry” can be read.',a:8,all:3,stock:{gold:18}},{say:'Buttons. Three hundred and six buttons.',all:6},{say:'Wasps.',a:-14,b:10}]},
  {text:'In the lake with it',say:'It floated.',b:9,a:-6,later:[{text:'The box has washed up again. It is open now, and empty. {B} is not going near it.',b:-5,all:3}]},
  {text:'Put it on the mantel and leave it shut',say:'Everybody has a theory.',all:6}]},
 {id:'fog',title:'A light in the fog',text:'There is a light out in the fog, going round and round. {A} wants to bang on something. {B} says some people do not want to be found.',answers:[
  {text:'Bang on everything',say:'It was a packet, lost since noon. They came in to the sound of nine saucepans, and paid in oranges.',all:8,stock:{food:8}},
  {text:'Light the big fire',say:'It cost half the woodpile. The light stopped going round, and then came straight in.',all:7,stock:{wood:-8,gold:10}},
  {text:'Leave it be',say:'By midnight it had gone.',b:3,later:[{text:'They found a packet on the rocks this morning. Everybody had got off. Nobody said much at breakfast.',all:-8}]}]},
 {id:'paint',title:'Red or blue',text:'{A} wants the signboard painted red. {B} wants it blue. There are two pots, and one brush.',once:true,answers:[
  {text:'Red',say:'You can see it from the other side of the bay. That was the idea, says {A}.',a:10,b:-6,paint:0xa8402c},
  {text:'Blue',say:'It is the exact colour of the lake at six in the morning. {B} got up to check.',a:-6,b:10,paint:0x2f5f86},
  {text:'Green. Now you are both unhappy',say:'They have not stopped agreeing about it since.',a:4,b:4,paint:0x3f6b4a}]},
 {id:'dawn',needs:'arch',title:'The bell',text:'{A} rings the bell at dawn. {B} would like to talk about dawn.',answers:[
  {text:'Dawn is dawn',say:'{B} has moved the bed to the other wall.',a:9,b:-8},
  {text:'An hour later',say:'{A} stands under it for a whole hour, holding the rope.',a:-3,b:9},
  {text:'Let {B} ring it',say:'{B} has rung it at dawn every day since. “It is different,” says {B}, “when it is you.”',a:2,b:12}]},
 {id:'name',title:'What to call it',text:'The path from the fire to the water needs a name. {A} says Kingsway. {B} says that whoever fell in it twice should decide.',answers:[
  {text:'Kingsway',say:'There is a sign. Somebody has already added a hat to it.',a:9,b:-3},
  {text:'{B}’s Elbow',say:'{B} is furious, and shows it to every visitor.',b:11,all:3},
  {text:'The Path',say:'Nobody has ever been so disappointed by a decision.',all:-3}]}
]
export const matterById=new Map(matters.map(m=>[m.id,m]))
export const fill=(text,o)=>String(text).replace(/\{(\w+)\}/g,(m,k)=>o[k]??m)

// ---- The first thing somebody says -----------------------------------------
const hellos=[q=>`${q.f}. ${q.n}, if you are writing it down.`,q=>`You are the one with the axe. ${q.f}.`,q=>`${q.n}. No, the other one is my cousin.`,q=>`Oh, it is you. I am ${q.f}. I had a speech ready, and now it has gone.`,q=>`${q.f}. I would shake hands, but look at them.`,q=>`${q.n}. It said there was a bed. There had better be a bed.`,q=>`I am ${q.f}. I was told there would be more of you.`,q=>`${q.f} will do. ${q.n.split(' ')[1]} is for when I am in trouble.`]
export const helloOf=q=>{const f=q.n.split(' ')[0];return hellos[(q.s+q.id)%hellos.length]({f,n:q.n})}
export const dayOf=(h,time)=>max(1,floor((time-(h.born||0)+span(h.born||0)-hours.rise)/DAY)+(span(h.born||0)<hours.rise?2:1))
