import {shores} from './harbors.js'
import {founders} from './peoples.js'

// One row per voice. A blank morning means the original recorded introduction.
export const voices=new Map()
function voice(id,name,age,sex,temper,words){
 const [day,evening,known,wanted,buy,sell,money,room]=words.split('|')
 // A livery rides with its garrison. Outlying farms share the human
 // itinerant hands, independent of which pen needs them this week.
 const post=shores[id.startsWith('livery.')?id.slice(7):id.split('.')[0]]
 const people=post?founders(post):'human'
 voices.set(id,{name,people,age,sex,temper,lines:{day,evening,known,wanted,buy,sell,money,room}})
}
voice('west.byre','Ada Moss',51,'F','motherly','Mind the little one. She sucks a sleeve.|Last milking. Come keep me company.|How’s my little family doing?|The watch came asking at breakfast.|I’ll walk them over after milking.|I’ve kept a stall for her.|Count it again, love. You’re short.|Find me a spare stall first.')
voice('west.pigsty','Bert Gale',34,'M','cheerful','Hear that? They think you’re lunch.|Still hungry. Both of us.|There’s a face they know!|Best lose that tail before you buy one.|I’ll take the long way round the bakery.|I’ll put yours in with the cousins.|Even the runt costs more than that.|Where am I to put them, your parlour?')
voice('oak.sheepfold','Rose Birch',27,'F','quiet','Hold still and they’ll come right up.|The white ones shine in this light.|You came back for the soft wool.|Those men in blue frighten the flock.|I’ll see them safely into your fold.|I could use another fleece.|A few more crowns, please.|I need a fold with space.')
voice('oak.byre','Frank Hill',58,'M','matter of fact','Good feet on this lot. Look down.|Milking by lantern again.|A good judge of cattle returns.|I don’t hide folk from the law.|I’ll bring the cattle round.|She’ll earn her keep here.|Short on the price.|No empty stall on your land.')
voice('veil.henHouse','Elsie Moon',46,'F','whispering','Shh. Someone’s laying.|All on the perch bar one.|Did they lay for you yet?|I heard what you did.|I’ll bring a covered basket.|One more for the roost.|That won’t cover the grain.|Make space on the perch.')
voice('thorn.pigsty','Jem Pike',23,'M','impish','Cleanest pigs in town. Just washed them.|All pink in the sunset.|Come to check on my washing?|That poster flatters you.|I’ll get them there clean.|Mine now. Bath time!|I’ll wait while you find the rest.|Better build them a sty.')
voice('cairn.pigsty','Martha Coe',62,'F','stern','Keep your fingers on this side.|I shut up at eight.|You know my terms.|No trouble in my yard.|Expect a delivery.|Leave the fetching to me.|Full price or nothing.|No space. See to it.')
voice('cairn.henHouse','Lou Vine',39,'M','amiable','Eggs for breakfast every day, friend.|Listen to them mutter in their sleep.|Still fond of eggs, I see.|Even the hens heard the news.|I’ll bring them by your place.|There’s room in my basket.|You’re a bit light today.|Have you a coop with room?')
voice('elm.byre','Olive Shaw',32,'F','brisk','Fresh milk beats ship’s tea.|Just in time for the cream.|How’s the butter coming along?|I’ll keep an eye on the road.|Straight to your byre, then.|I’ll collect her at milking.|You haven’t the price yet.|She needs somewhere dry to sleep.')
voice('elm.sheepfold','Alec Bell',53,'M','proud','Finest wool this side of the lake.|See the way they bunch at dusk?|I saved the best for you.|I’d sooner deal without an audience of guards.|I’ll take the flock across myself.|I know good stock when I see it.|That’s fleece money at best.|Your fold won’t take them.')
voice('lamp.sheepfold','Edie Watt',29,'F','merry','I count sheep for a living. Wide awake!|Help me count before dark?|My favourite shepherd!|You’ve got half the watch counting too.|I’ll count them in at your end.|That makes one more here.|I count less than I need.|We’re short a fold.')
voice('saint.henHouse','Jonah Finch',64,'M','soft','These little souls are good company.|Time for a little peace.|Ah, an old friend of the house.|Pray settle things with the watch.|I’ll see them home for you.|She’ll be welcome here.|Come back with a little more.|First make a home for them.')
voice('salt.byre','May Banks',42,'F','dry','They mind the flies more than the sailors.|Watch your step. Hard to see the muck.|Back for another lesson in patience?|Someone’s in the bad books.|I’ll take the lane to your byre.|She knows the way back.|I can’t milk an empty purse.|Try a bigger byre.')
voice('kiln.pigsty','Kit Clay',28,'M','energetic','Pink as bricks and twice as heavy!|One last round of scraps.|There’s my best customer!|The watch is hot on your heels.|I’ll load the cart now.|I’ll pick yours up on my rounds.|Dig deeper, friend.|Clear a sty and we’re set.')
voice('kiln.henHouse','Vera Hunt',48,'F','wry','They lay through all that hammering.|Quiet at last, apart from this lot.|I recognise those boots.|They’re asking for you at the works.|I’ll carry them over in my apron.|Another mouth, another egg.|A few coins shy there.|Mine need their own bit of roof.')
voice('rook.sheepfold','Hugh Frost',61,'M','gruff','Feel that coat. Fit for winter.|Fold’s closing soon.|You again. Good.|Guards on the hill. Mind yourself.|I’ll drive them home.|I’ll bring yours down.|Need more coin.|Need a sound empty fold.')
voice('rook.byre','Ivy Snow',36,'F','gentle','Warm your hands on her neck.|They’re settling for the night.|I was thinking of your herd.|The watch went past twice today.|I’ll lead them up the trail.|I’ll come for her with a halter.|I wish I could take less.|Have a stall ready for me.')
voice('white.henHouse','Ben North',44,'M','placid','A warm egg in each pocket keeps the cold out.|Just gathering the last eggs.|More little heaters for you?|I saw your likeness on a wall.|I’ll keep them warm on the way.|I’ve a nest going spare.|That’s a few crowns short.|A warm coop first, eh?')
voice('crown.byre','Grace King',56,'F','formal','Do you keep dairy cattle?|Good evening. Mind the pail.|Delighted to have your custom again.|I trust the watch is mistaken.|Delivery is included.|I shall arrange collection.|I require the balance.|Adequate housing first, please.')
voice('crown.pigsty','Sam Penny',31,'M','sly','Even a prince loves a piglet.|Supper bells. Hear the chorus?|I knew you’d be back.|Your face is worth a bit today.|I’ll sneak them past the palace.|I’ll get a fine price for yours.|I hear a very small jingle.|Find them lodgings first.')
voice('bell.sheepfold','Fay Reed',22,'F','bright','Each bell has its own note. Listen!|That’s the evening concert.|They remember your step.|I can hear the patrol coming.|I’ll ring when we get there.|I have just the bell for yours.|A little more and we have a deal.|They need room to run.')
voice('pine.henHouse','Ned Wood',50,'M','sleepy','Up since the first crow. Yourself?|I turn in with the birds.|Oh, I know you. Morning.|I slept through the whole search.|I’ll drop them off before bed.|I’ll fetch her before dawn.|Wake me when you’ve got the rest.|Got to have a place to roost.')
voice('tarn.sheepfold','Dot Lake',47,'F','shrewd','Wool pays better than fishing.|Last chance before I bolt the gate.|Still making money on wool?|I won’t ask how you got that price on your head.|They’ll be in your fold soon.|I’ll take that one off your hands.|You’re short. Sell some wool.|You’ll need another fold.')
voice('drift.pigsty','Hal Marsh',37,'M','boisterous','Louder than the flying boat!|Hear them snore already?|My pigs send their regards!|You’ve made quite a splash with the law.|I’ll march them over.|One more for my noisy crew.|A squeal won’t make up the difference.|No berth for them yet!')
voice('ash.henHouse','Anne Grey',60,'F','kindly','Come see the speckled girls.|I’m tucking the girls in.|How are my girls, dear?|Keep your head down, dear.|I’ll take them to your hen house.|She’ll soon feel at home.|Save up a little longer.|Make a little room for them first.')
voice('livery.west','Tamsin Rudd',45,'F','teasing','|Still walking at this hour?|I’d know those boots anywhere.|The watch know those boots too.|Mind the turn out of the yard.|Fair enough. I’ll take it.|Come back a few crowns heavier.|Clear my gate first.')
voice('livery.elm','Corporal Jessop',49,'M','military','|Evening inspection, is it?|Back on parade!|You’re on the charge sheet.|Ready for the road.|I’ll add it to the roll.|Pay’s running short, eh?|Clear the parade ground.')
voice('livery.salt','Nell Petrie',24,'F','frank','|Father’s gone in. I’m still here.|Father said you’d come back.|Father saw the warrant.|I’ll have it out front.|I’ll tell Father it was a bargain.|I can’t let you owe us.|Give me a clear way out.')
voice('livery.saint','Adelaide Crewe',50,'F','imperious','|A late caller at the Mews.|Your custom is appreciated.|I expect discretion while you’re wanted.|An excellent choice.|I accept your offer.|I extend no credit.|Kindly clear the entrance.')
voice('livery.bell','Silas Dunnock',68,'M','slow','|Light’s going. Look closely.|You remember the way in.|I’m too old to give evidence.|Take it easy going out.|I reckon I can use it.|The price stands, I’m afraid.|Too crowded to lead anything out.')
voice('livery.pine','Ingrid Halloran',40,'F','warm','|Come in out of the evening chill.|Good to see you back at the barn.|I hope the watch have it wrong.|Safe travels from here.|It’ll be in good hands.|Keep saving. You’re nearly there.|I need a little space outside.')
export function greeting(person,p,time){
 const t=(time%2400+2400)%2400
 return person.lines[p.justice?.level?'wanted':p.customers?.includes(person.name)?'known':t>=1080&&t<2200?'evening':'day']
}
export function remember(p,person){
 const list=p.customers??=[]
 if(!list.includes(person.name))list.push(person.name)
}

// The outlying farms employ the same four itinerant hands.
voice('byre','Lucy Dale',31,'F','patient','Come in off the track and see the cows.|I’ll be walking home soon.|How did the last lot settle?|Watchmen have been riding the lane.|I’ll lead them by the quiet road.|I’ll collect her tomorrow at first light.|A few more coins will do it.|A cow needs a stall of her own.')
voice('pigsty','Fred Dell',55,'M','amused','Mind the mud round here.|You’ve caught us at swill time.|You found your way back through the mud.|Even out here we’ve heard about you.|I’ll get them to your place.|I’ll find a spot for yours.|We’re a shade under the price.|We need a sty at your end.')
voice('sheepfold','Pearl Rowe',42,'F','earnest','All raised on pasture here.|One last look before I head home.|I know a shepherd when I see one.|The lane is full of blue coats.|My dog and I will see them home.|The dog will help me fetch yours.|I can wait for the rest.|Get the fold ready first.')
voice('henHouse','Robin Fox',38,'M','mild','Have a look round the hen run.|The girls have had a long day.|They know you by now.|I heard the watch are on your trail.|I’ll deliver them in a crate.|One more for the run.|You’re missing a coin or two.|Put up a hen house with room first.')
export const keeperOf=b=>voices.get(b.id)||voices.get(b.kind)

// Keep earlier cuts addressable for the old index.
function newYard(id,words){
 const o=voices.get(id)
 o.archived=o.lines
 const parts=words.split('|')
 o.lines=Object.fromEntries(Object.keys(o.lines).map((key,i)=>[key,parts[i]]))
}
newYard('thorn.pigsty','Cleanest pigs here. Washed them. Twice. Turned my back once.|Pink in the sunset. Mud looks good on them.|Come to see how long they stayed clean?|Poster’s too kind. I’d have drawn the ears bigger.|I’ll get them there clean. After that you’re on your own.|Mine. In the tub with you, beauty.|Short. I’ll wait. Pig won’t.|Build a sty first. They’ll eat your door.')
newYard('kiln.pigsty','Pink as bricks. Twice the weight. Worse to stack.|Scraps! Last feed, you bottomless sacks!|My best customer. Look alive, pigs.|Watch is right behind you. Try looking busy.|I’ll load the cart now. Mind the ramp.|I’ll fetch yours on my rounds. Warn the brute.|Dig deeper, mok. Other pocket.|Clear me a sty. Then we can talk.')
newYard('kiln.henHouse','Hammer away. They’ll lay right through it.|Quiet at last. Apart from you, feathers.|I know those boots. So does the big hen.|They’re asking at the works. About you. Keep low.|I’ll carry them over in my apron. Good pockets.|Another mouth. Better be another egg.|Few coins short. You can count. Try it.|Put a roof up first. These fools need one of their own.')
newYard('drift.pigsty','Hear that? They can drown out the flying boat.|Snoring already. I envy the swine.|Pigs say hello. That’s the polite half of it.|Quite a splash you made with the law. Reached my sty.|I’ll march them over. They like a parade.|One more for the loudest crew ashore.|Short. You can squeal too. Price stands.|Where’ll they sleep? No berth yet.')
newYard('cairn.pigsty',`Count your fingers on the way in. Helps you mind them.|Eight sharp. Pigs keep better time than I do.|Same terms to the last shaving.|No trouble. I've enough to count.|I'll deliver. Two hands on the gate, mind.|I'll fetch. I've got your measurements.|Full price down. You're short.|Reckon the space again. They won't fit.`)
newYard('cairn.henHouse',`I reckon breakfast by the egg here.|Hear them counting tomorrow's work in their sleep?|Room for another egg, bren?|Even my layers have heard of that warrant.|I'll count them in at your place.|Into the basket. Good weight on that.|A few coins shy of the mark.|You need room in a coop first.`)
newYard('lamp.sheepfold',`Count the ewes from the nose end. Half the trouble.|Help me tally before the light goes?|Back to spoil my figures, bren?|Half the watch counting your steps now.|I'll deliver. You check my count.|That's another for my side of the book.|Your total comes up light.|Need more room in a fold first.`)
newYard('crown.byre',`Do you reckon your milk by the pail yet?|Evening. Allow for the swing of that pail.|A repeat customer. The best possible report.|I trust the watch has miscounted.|Delivery included to the last mile.|I'll arrange the cartage myself.|I still require the balance.|You'll need adequate room under cover first.`)
newYard('crown.pigsty',`Even a prince has trouble weighing a piglet.|Supper! Count the voices in that chorus.|I've wagered on your coming back.|The watch has put a figure on you.|I'll get them past the palace two abreast.|I'll buy. Fine weight to yours.|I make that a rather small jingle.|Too tight a fit. Find more room first.`)
newYard('oak.sheepfold',`Wait quite still and the boldest will introduce you.|Look how long the white ones hold the light.|You remember the softness, then.|The watch is looking for you. They startle the ewes.|I'll see them settled in your fold.|I'll take yours. I know that fleece.|A few crowns more, please.|They need a little more room in a fold.`)
newYard('oak.byre',`Look at the feet. They'll carry her a good long life.|The lantern comes out again for milking.|Ava. Such a pleasure to see a good judge return.|I cannot hide you from the watch.|I'll walk the cattle to your place.|I'll take her. She'll grow old here.|A little short of the price.|There's no vacant stall for her yet.`)
newYard('bell.sheepfold',`Listen. I know each one by a single note.|The evening music has begun.|They remember the rhythm of your step.|I can hear the watch coming for you.|You will hear our bells when we arrive.|I have kept just the bell for yours.|A little more and we shall agree.|They need room to run in a fold.`)
newYard('pine.henHouse',`That first crow wakes me as surely as it did in childhood.|I retire with the birds, I'm afraid.|Ava, I remember you now.|I slept through the whole search for you.|I'll deliver before the birds go to bed.|I'll fetch her before first light.|Come wake me when you have the rest.|They need a little space to roost.`)
newYard('livery.bell',`|The light fades. Look closely now.|I see your feet remembered the way.|I have given quite enough evidence in my lifetime.|Leave at a gentle pace, please.|I believe I have a use for it still.|The price stands. You'll need a little more.|We need a clear way out first.`)
newYard('livery.pine',`|Come in. The evening air has teeth.|Ava, how good to have you back in the barn.|I hope the watch has mistaken you for someone else.|May the road be kind from here.|I shall take good care of it for you.|A little longer saving. You are nearly there.|I'll need a little more room outside.`)
