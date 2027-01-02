// What people without a name say when somebody stops and says good day to them.
// It depends on the sky, the hour, what they are doing, where they live and
// what they have heard about you.
import {greatFish} from './greatFish.js'
import {dayOfYear,yearDays} from './season.js'
import {ambientVoice,isFemale} from './voiceBase.js'
const {floor}=Math
// Harbour talk starts three days before each event.
const yearTalk=[
 {id:'ice',days:[10,19],towns:['crown','bell'],text:'They are hauling the first loads of ice up from the shore next week; bring dry mittens if you mean to pull a saw.'},
 {id:'boil',days:[26,33],towns:['lamp','cairn'],text:'The Charrons are firing the maple pan above Stone Keel, and every man in the bush has already doubled his gallon count.'},
 {id:'smelt',days:[46,53],towns:['salt','saint'],text:'The smelt are running thick under the lanterns at the rapids; two minutes with a dip-net fills a frypan.'},
 {id:'social',days:[62,69],towns:['oak','veil'],text:'The inn has ribbons up for the feast; bid high on the heavy basket, whatever is in it.'},
 {id:'berry',days:[85,92],towns:['crown','white'],text:'The lowbush berries are blue all on the heights, and somebody carried a teapot up the ladder.'},
 {id:'cider',days:[98,105],towns:['drift','kiln'],text:'They are turning the big press in the clearing this week. Bring a mug, and get there before the wasps do.'},
 {id:'goose',days:[112,119],towns:['tarn','white'],text:'Tobias Lindholm is out on Goose Island counting them again. Petrus says he has missed twelve already.'},
 {id:'lantern',days:[134,141],towns:['drift','kiln'],text:'The village sets out the ice-lanterns once the black ice sings; walk slow and keep to the spruce boughs.'},
 {id:'freeze',days:[136,143],text:'Hear that tinkling at the bow? Last chance for a berth. Give the order if you mean to sleep under canvas.'}
]
export function yearLine(town,w){
 if(!town||!w)return -1
 const d=dayOfYear(w)
 return yearTalk.findIndex(e=>{
  if(e.towns&&!e.towns.includes(town))return false
  const a=((e.days[0]-3)%yearDays+yearDays)%yearDays,b=e.days[1]
  return a<=b?d>=a&&d<b+1:d>=a||d<b+1
 })
}
const lines={
 steel:['Put that away. Somebody lives here.','Is that for me? I’d rather it wasn’t.','Very shiny. Point it at the lake.','I’ve got soup on. I can’t be stabbed today.','You’ll have an eye out. Probably mine.','Good day to you both. You and the big knife.'],
 wanted:['I never saw you. I’m not seeing you now.','There’s a guard asking after you. I said you were taller.','You’ve got one of those faces. It’s up on a board by the hall.','Keep walking. I’m too honest for this conversation.','What did you do? No. Don’t tell me. Was it good?','They drew your nose wrong, on the poster. If that helps.'],
 wet:['You’re dripping.','There’s a pier for that, you know.','Was it cold? It looked cold. I watched the whole thing.','Did you fall, or was it your idea?','You’ve got a bit of lake on you.','You’ll want to stand by a fire. Not mine, I’ve just swept.'],
 rain:['It’s only water. That’s what I tell my boots.','It’ll stop. It always has so far.','Lovely weather for the pike.','I came out for bread. I’m having soup.','Come in under here. There’s room, if we both breathe in.','I washed this shirt for nothing.'],
 storm:['Are you going out in that? No. Say no.','Count after the flash. If you only get to one, stop counting.','My hat’s halfway to the next town.','I left the washing out. It’s somebody else’s washing now.','The lake’s in one of its moods.','Hold on to something. Not me.'],
 // To whoever has just stepped off a boat: after a bad crossing, or in a town they have never been to.
 rough:['You came over in that? On purpose?','We watched you come in. Half of us couldn’t look.','You’re a funny colour. Stand still a bit. The ground won’t move.','I said nobody would be out in that. And then there was you.','That’s a three-soup crossing, that is. Go and have the first one.','Did it frighten you? It frightened me, and I was in here.'],
 landed:['New face! We don’t get many. We’ve been managing with the old ones.','First time here? The inn’s by the gate. You’ll smell it before you see it.','Welcome ashore. The first step’s the hard one, and you’ve done it.','Off the boat? Whatever they tell you at the market, it was less yesterday.','Somebody new! Quick, everybody, look busy.','You’ve not been here before. I’d have said something rude by now.'],
 fog:['Who’s there? Oh. Are you sure?','I’ve been walking home for an hour. I live there.','You could lean on it, this fog.','I said good day to a post just now. It was very polite.','If you find a bucket, it’s mine.','I can hear you, but I’m taking the rest on trust.'],
 night:['Have you looked up? Somebody left the sky on.','Mind the step. There isn’t one. I just like to say it.','I’m not out late. I’m out early.','I only came out to see what the noise was. It was me.','You’ll hear a loon in a minute. It’s not a ghost. That’s what they tell you.','Can’t sleep either? It’s the cheese.','Keep your voice down. My husband thinks I’m in bed.','I told the wife I was checking the boat. I am looking at it.','Everybody sensible’s asleep. So, hello.'],
 dawn:['Is it morning? I haven’t agreed to that.','You’re up early. Or late. I won’t ask.','First kettle’s on at the inn. Follow your nose.','Don’t talk to me yet. I’m still in bed, as far as I know.','I like this bit. Nobody’s wanted anything yet.','That cockerel and I are going to have words.'],
 dusk:['That’s the good light, that is. We get it free.','Lamps in a minute. I like it when they all go on at once.','Another day done. I nearly finished something.','Is that the time? I’ve only just got the hang of today.','Supper soon. I can tell by my knees.','I’m on my way home. I’ve been on my way for two hours.'],
 loaded:['Can’t stop. If I put it down I’ll never get it up again.','I don’t ask what’s in it, and it doesn’t ask me.','Mind your toes!','They want it at the other end. Yesterday they wanted it at this end.','It’s not heavy. It’s just always there.','Is my nose itching? I can’t check.'],
 porter:['I’m on my way back for another one. There’s always another one.','This is the good half of the job. My arms agree.','They said it was one load. They didn’t say of what.','My back went an hour ago. I’m following it.','You look strong. No? Worth a try.','Empty hands. Don’t tell anybody.'],
 angler:['Shh.','The big one’s down there. We know each other.','I’ve had three bites, and one of them was me.','It isn’t about the fish. Don’t tell the fish.','You want deep water and no talking. I’m only doing one of those.','I’ve been here since Tuesday. Nobody’s come to look.','That one was this big. You just missed it.','If anybody asks, I’m working.','Don’t cast a shadow. They gossip.'],
 pair:['We’re only walking. It’s allowed.','Don’t ask them, ask me.','Eleven years we’ve walked this pier. It hasn’t got any longer.','We came out so as not to talk about it.','One of us is right. We’re walking until we know which.','Don’t mind us. We’ve been having this conversation since spring.'],
 child:['Are you a pirate? You can say.','My boat’s bigger than yours. It’s invisible.','I can hold my breath until Tuesday.','I’m not supposed to talk to you. What’s your favourite fish?','I’ve got a tooth coming out. Do you want to see?','I’m not hiding. I’m just very small.','My mum says you’re a bad influence. What’s an influence?','I found a frog. It’s in my pocket. It was in my pocket.','I’m going to be a captain. Or a horse.','You walk funny. Do it again!','I had cake for breakfast. Don’t tell.','Have you got a sword? Can I have it?','I can spit further than my brother.','I know a word you’re not allowed to say.','Are you old? You look a bit old.'],
 old:['When I was your age, this was all lake.','I’ve outlived four cats and a bishop.','Sit down, would you? You’re making me tired.','I only came out for the air. I’ve had it now.','In my day we had one fish. We took turns.','I used to know your grandmother. Or somebody’s.','Speak up. No, don’t. I’ve changed my mind.','I’d get up, but then I’d be up.','I’m not lost. I’m letting the street come to me.','You’ve a kind face. The rest of you needs feeding.','Everything hurts today except this ear.','I’ve been to the end of that pier. It’s overrated.'],
 guard:['Move along. Or don’t. It’s a nice day.','Nothing to report. I’ve reported it twice.','Halt! Sorry. Force of habit. Carry on.','I’m not allowed to talk on duty. Lovely weather, though.','This helmet weighs more than I do.','If you see any trouble, walk it over to somebody else.','Eight hours of standing. I was told there’d be fighting.','Yes, it’s a real spear. No, you can’t.','Keep it clean, keep it quiet, keep it moving.'],
 fish:['Fresh? It was arguing with me ten minutes ago.','They say it’s a pike. It says it’s a pike. I have my doubts.','Smell that? That’s money.','Look it in the eye. If you like it, it’s yours.','I’ve stopped smelling it. My wife hasn’t.','Two for the price of one, if you take the ugly one.'],
 fruit:['Don’t squeeze the pumpkins. They don’t like it, and neither do I.','Everything here came out of the ground this morning. Including me.','That one’s not bruised. It’s thinking.','Best turnips on the lake. It’s not a crowded field.','Have an apple. Have the one at the front. It’s been there longest.','You break it, you’ve bought supper.'],
 lute:['Four songs, that one knows. This is all of them.','I’m not dancing. I’m standing on a loose stone.','I asked for the sad one. They’re all the sad one.','If you clap now, it might stop.','I know this one. I wish I didn’t.','My foot’s tapping. I’ve told it not to.'],
 cooper:['Knock on it. Go on. That’s a good barrel.','It’s a hole with wood round it. The hard part is the hole.','It only leaks from the inside.','I slept in one once. Never again. Twice, at most.','That’s oak, that is. It’ll see us all out.','Don’t roll it. Everybody wants to roll it.'],
 joiners:['Measure twice, cut once, then look for the bit that rolled away.','Can’t stop. Somebody’s holding the other end.','It’ll be a door. It’s a table now, but it’ll be a door.','If it wobbles, that’s the floor.','I had ten fingers this morning. Still have. Good day so far.','It’s not crooked. It’s relaxed.'],
 nets:['Every hole in this net was a fish once.','It’s mostly holes. That’s what makes it a net.','I’ve been mending this one since I was twelve.','Don’t stand there. You’re in the net.','If I ever meet that pike, I’ll send it the bill.','Over, under, through, and swear. That’s the stitch.'],
 stew:['What’s in it? You’d have to ask the pot.','It’s ready when the cook stops frowning.','I’ve had two bowls. I’m only here to make sure.','Don’t ask what the lumps are. They don’t ask about you.','It was carrot yesterday. It’s a bit of everything now.','I’m next. I’ve been next for a while.'],
 gossip:['We weren’t talking about you. We were, but it was nice.','You’ve just missed it. I can’t possibly say it twice.','I’m not one to talk. Pull up a crate.','You didn’t hear it from me. Nobody ever does.','Oh, go on, then. No. I promised. Come back later.','We were just saying. Never mind what.'],
 dice:['I’m not losing. I’m letting everybody get comfortable.','Don’t look at my dice. Look at theirs.','One more throw. That’s what I said at breakfast.','I had a boat this morning.','If my wife asks, I was at church.','They’re not loaded. They’re just well brought up.'],
 flowers:['Are these for somebody? They ought to be.','They don’t last. That’s how you know they’re real.','You look like somebody who’s forgotten a birthday.','Buy the yellow ones. Nobody buys the yellow ones.','Smell that. Not that, that’s the drain.','I’d take two. One for whoever answers the door.'],
 crier:['You’ve missed the first half. It was the same as the second.','It’s read out every hour. We come for the hat.','Did you hear that? No, nor did I.','There’s no news. It’s just very loud.','I liked it better last week, with the goat.','They’ll do it again at four. Bring a chair.'],
 hens:['That one’s Duchess. The others work for her.','They’re not lost. They’re only thinking.','Don’t look her in the eye. She takes it personally.','Seven hens and one egg. Somebody’s lying.','That one follows me home. I’ve stopped asking why.','They were on the roof this morning. I didn’t ask.'],
 porters:['Count those for me, would you? I keep getting a number.','It was all here when I started counting.','That one goes on the bottom. It’s on the top, but it goes on the bottom.','We’re having a rest. It’s our third.','Whoever packed this has never met a stair.','It says “this way up”. It doesn’t say which way.'],
 grinder:['Mind the sparks. They’re free, but they bite.','That’ll shave a trout.','Blunt ones cut you worse. So do sharp ones.','My ears have been ringing since spring.','Everybody brings one knife. Nobody says what it’s for.','Stand on that side. No. The other that side.'],
 common:['Good day. That’s all. It’s just a good day.','You’re not from here. That’s all right. It’s mostly gulls that are from here.','Nice boots. Are they finished?','If you’re lost, this is it.','I’ve seen you go by four times. Are you winning?','Somebody said there’d be news today. Is it you?','I was about to say something, and then you said good day.','Mind how you go. Mind how I go, as well.','Everybody’s going somewhere. I’m going there later.','Don’t mind me. I’m only holding this street up.','Hello! Have we met? Don’t answer. I’m awful with faces.','Oh! You made me jump. I needed that.','Morning. Or whatever it is.','I’d stop and talk, but I’d enjoy it.','You’ve something on your chin. No. It is your chin.','Whatever it is, I didn’t do it. Hello.','Lovely to see you. Who are you?','I came out for something. It’ll come to me.','Don’t eat the pies on a Thursday. I’ll say no more.','You smile a lot. What do you want?','All right? Good. Me too. Mostly.','My sister’s staying. I’m out for a walk. A long one.','If you’re collecting money, I’m my own brother.','Hello, love. Mind the gull. It’s had a sausage off me.','You’re tall. Are you always?','I owe somebody a wheelbarrow. It isn’t you, is it?','A bit of sun and everybody’s a poet.','Well met. I’ve always wanted to say that.','I’m not busy. I only walk like this.','Between you and me, I’ve no idea what day it is.','You’ve got a face like good news. Is it?','I had a joke for you. It was a good one, too.','Can’t complain. I do, but I can’t.','Hello! Goodbye! That’s how I like it.','I’ve got new teeth. Notice anything?','You’re the first person today who isn’t my mother.'],
 again:['We’ve done this.','Still here. Both of us.','You again! I’ve run out. That was my good one.','I’ll wave, if it’s all the same to you.','People will talk.','Twice in one day. I should charge.','Hello again. I’ve not changed much.','Did you forget something? I didn’t take it.','We should stop meeting like this. Or start.'],
 // What gets around. Each is only ever said to somebody it is true of.
 victor:['You’re the one who’s been sinking them. My soup’s been a lot quieter.','They say you never miss. They also say you’re nine feet tall, so.','You sank a raider? My cousin was a raider. Good.'],
 founder:['You’re the one building that new town. My cousin wants to move. Please take my cousin.','How’s that town of yours? Has it got a roof on yet? Don’t tell me, I like to worry.','They say there’s room at your place. They say it’s all room.'],
 fisher:['Is it true about that fish? Show me with your hands. Oh, get away.','I heard you talked that fish into the boat.','You’re the one with the fish. My husband hasn’t slept since.'],
 player:['I won’t play cards with you. I’ve heard.','You’re the card player. My purse is staying where it is.','They say you win at cards. They say it quietly.'],
 marbles:['You race children for marbles. I’m not saying it’s wrong.','You’re the one with all the marbles. That’s one way to put it.','My boy says you cheat at running. How do you cheat at running?'],
 stones:['You’re the one who touches the stones. Do they say anything? No. Don’t tell me.','Somebody saw you talking to a rock. I said it was a private matter.','Leave the old stones be, I say. But what do they feel like?'],
 kind:['You helped somebody, didn’t you? You’ve got the look. And a bit of jam.','I heard what you did. Stop it, you’ll make the rest of us look bad.','You’re a good sort. I can hold that against you later.'],
 rich:['You jingle.','I can hear your purse from here. It’s got a lovely voice.','Lend me ten crowns? No? Lend me the hat, then.'],
 poor:['You don’t jingle at all. Well. Have a good day, anyway.','No money? Come and stand with us. We’ve got lots of none.','You’ve a hole in your purse. I can see the other side.'],
 hungry:['You want to eat something. You’re the colour of porridge.','Was that your stomach, or is it thunder?','Get a pie down you, before you blow away.'],
 ship:['Is that your ship out there? She sits well. Better than I do.','That’s yours, tied up at the pier? You want to dust it.','Nice boat. Is it meant to lean?'],
 dog:['That dog doesn’t like anybody. Look at it. Terrible judge of character.','Does it bite? Do you?','What a good dog. And you’re all right, too.'],
 west:['Past here it’s the West Arm, and after that it’s moose.','Forty islands out there. I’ve hit most of them.','Still Water. We’re at the end of everything, and it’s very handy.'],
 oak:['We don’t cut the old ones. We ask them to lean the other way.','You can smell the sawdust from the water. That’s how we find home in a fog.','I’ve splinters older than you.'],
 veil:['Two days in ten you can see across the street. This is one of them.','Ring before you tie up. It’s only manners, in a fog.','I’ve never seen the house next door. We write.'],
 thorn:['We’ve got a wall, a gate, and a man who likes to say “halt”.','Nobody’s ever taken this town. Nobody’s ever asked.','The wall’s not to keep you out. It’s to lean on.'],
 cairn:['Everything here weighs what it says it weighs. Even me.','Count your change. We’d be hurt if you didn’t.','You can buy anything in Hammer Point. I bought a door once.'],
 elm:['We’re a watching sort of town. We saw you coming on Tuesday.','There’s a good view from the top. That’s why we keep telling people to go up.','I can see my house from everywhere. It’s a curse.'],
 lamp:['Somebody’s always up, here. The lamps won’t light themselves.','If you can see us, you’re nearly home. If you can’t, it’s fog.','I haven’t slept properly since they polished the big one.'],
 saint:['It’s quiet here on purpose.','They ring it for boats, for bread, and for no reason. That was no reason.','I came for a week of peace. That was nine years ago.'],
 salt:['Don’t lick anything. It’s all salt. Everyone does it once.','Everything keeps, in Crown Shore. Even grudges.','I’ve not needed to season anything in years.'],
 kiln:['Red hands, red boots, red cat. The cat was a mistake.','If your roof doesn’t leak, that was us.','It’s warm here in winter. It’s warm here in summer as well.'],
 rook:['There are more steps in Pine-Reach than people. Somebody checked, and had to sit down.','Court’s in session. It’s always in session. Nobody’s found the end of it.','Don’t feed the rooks. They write it down.'],
 white:['Stay a year and you’ll have good legs. Or no knees.','It’s lovely at the top of the stair. I’ve been told.','I live at the bottom. I’m not proud.'],
 crown:['Everything on the lake comes through here, and most of it stops for a pie.','You came by water? Good. The road’s only a rumour.'],
 bell:['That’s the fog bell. If it rings by itself, we don’t talk about it.','This bay’s an old volcano. It’s been very polite about it.','You stop hearing the bell after a year. What did you say?'],
 pine:['I was up a tree once. Best view I ever had of the ground.','Wind’s in the tops. Hear it? That’s the town talking in its sleep.','You’ll be picking pine needles out of your bread for a week.'],
 tarn:['Dig anywhere here and you’ll strike something. It’s usually water.','Black water, brown bread, and my sister. That’s Silt-Fang.','They say there’s gold down there. They’ve said it for forty years.'],
 powder:['Cross the red stripe in felt. They keep spare pairs on the peg.','The wind bell rang at my wedding. Never saw a room empty so fast.','Oak comes by the tree. The elves make you say which one.'],
 drift:['Half this town floated here. The other half swam after it.','That’s not a house. That’s a boat that gave up.','If it’s nailed down, it’s new.'],
 ash:['It isn’t ash. It’s sand with a past.','Never turn your back on a campfire, or on the spit.','Everything I own has sand in it. So has everything you own, now.'],
 // At a fire you have lit yourself, and in the town that grows round it.
 home:['There you are! We were just saying. All good.','Morning, boss. Is it boss? What do we call you?','I’ve only been here a week and I’ve already got a favourite log.','Mind the paint. There isn’t any. I’m being hopeful.','I slept like a stone. I think it was a stone.','Best town on the lake. I’ve told the other two people.','It’s coming on, isn’t it? I say that to everything.','Whoever chose this spot had an eye for mud.','You’ve been busy. I’ve been watching you be busy.'],
 great:Object.values(greatFish).map(g=>g.rumour),
 year:yearTalk.map(e=>e.text)
}
// Who has recorded which. Everybody keeps one voice, so everybody has their own
// share of what there is to say, and in a busy street the shares are never the same.
export function voiceOf(o,n=0){
 const slot=ambientVoice(o,o.seed??n)
 if(slot)return slot
 const i=Math.floor(Math.abs(Number(n)||0))
 if(o.child||o.kid||['lad','lass','cub'].includes(o.as))return ({cub:'young-2',lass:'young-3'})[o.as]||'young-1'
 if(o.as==='elder')return 'Old teller'
 if(o.as==='crone')return 'Old teller’s wife'
 if(o.job==='guard')return watch[(o.town?.length*7+(o.town?.charCodeAt(1)||0)+i)%6]
 const fem=isFemale({kind:o.as,name:o.name})
 return 'folk-'+((fem==null?i%6:(fem?3:0)+i%3)+1)
}
const watch=['watch-fort','watch-north','watch-quay','watch-pine','watch-gate','watch-abbey'],his=/\bwife\b/,hers=/\bhusband\b/
function readers(heap,i,text=lines[heap][i]){
 if(heap==='child')return ['young-'+(i%3+1),'young-'+((i+1)%3+1)]
 if(heap==='old')return ['Old teller','Old teller’s wife']
 if(heap==='guard')return [watch[i%6],watch[(i+3)%6]]
 const m='folk-'+(i%3+1),w='folk-'+(4+(i+floor(i/3))%3);return his.test(text)?[m]:hers.test(text)?[w]:[m,w]
}
// Each new cast part supplies its own heaps, in recording order. Entries
// are a subtitle or {text,direct}. Keep the existing human take numbers.
export const readings=Object.create(null),streetStories=Object.create(null)
// The server never needs to load a shore's script to advance a watch.
const loading=Object.create(null),books={
 orc:()=>import('./orcTalk.js'),
 elf:()=>import('./elfTalk.js'),
 gral:()=>import('./gralTalk.js'),
 vesk:()=>import('./veskTalk.js'),
 krell:()=>import('./krellTalk.js'),
 dwarf:()=>import('./dwarfTalk.js'),
}
export const speaks=k=>Object.hasOwn(books,k)
export function warmSpeech(people){
 if(!speaks(people))return
 if(!streetStories[people])loading[people]??=books[people]().catch(()=>{delete loading[people]})
 return loading[people]
}
export function ownLine(voice,key,heard=new Set(),roll=Math.random()){
 const entries=readings[voice]?.[key]
 if(!entries?.length)return
 const list=entries.map(subtitle),fresh=list.filter(t=>!heard.has(t))
 if(fresh.length)return fresh[floor(roll*fresh.length)%fresh.length]
}
const subtitle=q=>typeof q==='string'?q:q.text
export function greetings(){
 const takes=Object.entries(lines).flatMap(([heap,l])=>l.flatMap((text,i)=>readers(heap,i,text).map(voice=>({id:heap+'-'+(i+1),text,voice}))))
 for(const [voice,book] of Object.entries(readings)){
  if(!book.common?.length)throw Error('Missing common greetings for '+voice)
  for(const [heap,entries] of Object.entries(book)){
   entries.forEach((q,i)=>takes.push({voice,id:heap+'-'+(i+1),text:subtitle(q),direct:q.direct}))
  }
 }
 return takes
}
// The heaps to try, best first. `luck` is a number from 0 to 1.
function heaps(o,luck,book=lines){
 const mine=[o.scene,o.job==='porter'?(o.loaded?'loaded':'porter'):o.job].filter(k=>k&&book[k])
 if(o.child)return ['child']
 if(o.as==='elder'||o.as==='crone'||o.old&&book!==lines)return ['old']
 if(o.job==='guard'&&!o.wanted)return ['guard']
 if(o.town==='home')return ['home','common']
 if(o.steel)return ['steel']
 if(o.wanted)return ['wanted']
 if(o.news)return [o.news]
 const sky=o.wet?['wet']:o.sky&&book[o.sky]?[o.sky]:o.part!=='day'&&book[o.part]?[o.part]:[],deeds=o.deeds||[]
 const deed=deeds.length?[deeds[floor(luck*7919)%deeds.length]]:[],old=o.old?['old']:[]
 const season=o.year!=null&&o.year>=0&&book.year?.[o.year]?['year']:[]
 const order=luck<.3?[season,deed,sky,mine,[o.town]]:luck<.55?[season,sky,mine,deed,[o.town]]:luck<.78?[season,mine,old,[o.town],deed,sky]:[season,[o.town],deed,mine,old,sky]
 if(luck<.33&&Object.values(greatFish).some(g=>g.town===o.town))order.unshift(['great'])
 return [...order.flat(),'common']
}
// Urgent things first. Let a different true detail get the first word
// on each meeting. A quiet day still leaves work, food and local news.
function occasions(o,luck){
 if(o.child)return [o.news,o.sky,o.season,o.part,luck<.5?'child':'rhyme','common']
 if(o.deck)return [o.emergency,o.station,'aboard']
 if(o.waking)return ['wake']
 if(o.steel)return o.gear==='arms'?['arms','steel']:['steel']
 if(o.wanted)return ['wanted']
 if(o.news)return [o.news]
 if(o.sky==='storm')return ['storm','wet']
 const sky=o.wet?'wet':o.sky||o.part
 const deeds=o.deeds||[],deed=deeds[floor(luck*7919)%deeds.length]
 const keys=[o.job==='guard'?'guard':o.work,sky,o.occasion||o.season,o.gear||deed,
  o.standing,o.visitor,(readings[o.voice][o.local]&&o.local)||o.part,o.loaded?'loaded':o.job==='angler'?'angler':o.work,o.recent||deed,o.occasion||o.season]
 keys.push(['guest','family','beasts','lake','blessing','curse','saying','song','mourning','feast','mine','reeds','cliff','forge','oven','clay',
  o.season==='Winter'?'ice':'net'][floor(luck*7919)%17])
 if(o.gifts?.length)keys.push(o.gifts[floor(luck*71429)%o.gifts.length])
 const i=floor(luck*keys.length)
 return [...keys.slice(i),...keys.slice(0,i)].filter(Boolean)
}
// The next thing to say, out of what this voice has to say, and never the same
// thing twice running.
export function greet(o,luck,told){
 const book=readings[o.voice],list=book?occasions(o,luck):heaps(o,luck)
 if(book){
  if(o.times&&!o.news&&!o.waking&&!o.emergency&&!o.steel&&!o.wanted)list.unshift(o.times===1?'again':'tired')
  if(!list.includes('common'))list.push('common')
 }
 function mine(k){
  if(book){
   const entries=book[k]||[]
   if(k==='year')return entries[o.year]?[subtitle(entries[o.year])]:[]
   if(k==='windcall'&&o.windSeconds>12)return entries.map(subtitle).filter(t=>!t.startsWith('Twelve seconds'))
   return entries.map(subtitle)
  }
  if(k==='year'){
   const text=lines.year[o.year]
   return text&&(!o.voice||readers(k,o.year,text).includes(o.voice))?[text]:[]
  }
  return (lines[k]||[]).filter((t,i)=>(k!=='great'||Object.values(greatFish)[i].town===o.town)&&(!o.voice||readers(k,i,t).includes(o.voice)))
 }
 for(const k of list){const fresh=mine(k).filter(t=>!told.has(t));if(fresh.length)return {heap:k,text:fresh[floor(luck*997)%fresh.length]}}
 // When every eligible pool is exhausted, pick the least-recently-heard line.
 const past=[...told]
 let oldest=Infinity,spare
 for(const k of list)for(const text of mine(k)){
  const at=past.indexOf(text)
  if(at<oldest){oldest=at;spare={heap:k,text}}
 }
 if(spare){told.delete(spare.text);return spare}
 const k=list.find(k=>mine(k).length)||'common',all=mine(k).length?mine(k):lines[k];return {heap:k,text:all[floor(luck*997)%all.length]}
}
const names={docker:'A docker',sailor:'A sailor',rover:'A traveller',smith:'A smith',cook:'A cook',elder:'An old man',clerk:'A clerk',merchant:'A merchant',goodwife:'A townswoman',maid:'A young woman',crone:'An old woman',deckhand:'A deckhand',captain:'A captain',lord:'A gentleman',abbess:'A sister',lad:'A boy',cub:'A small boy',lass:'A girl'}
export const called=o=>o.child?names[o.as]||'A child':o.job==='angler'?'Somebody fishing':o.job==='guard'?'A guard':o.job==='porter'?'A porter':o.clip==='lute'?'The musician':names[o.as]||'Somebody'
