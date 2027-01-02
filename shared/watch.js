import {underWindow,lowHouse,narrows} from './watchPlaces.js'
// Chapter VI. Only the pages on the direct road are linked by next.
// Each report from a shore party is a lead that can be taken separately.
const field=(work,x,z,floor,yaw,label,winter,text,log,extra)=>({
 do:'find',work,x,z,floor,yaw,r:1.24,label,winter,text,log,...extra
})
const answer=(say,end,after)=>({say,end,after})
const choose=(q,label,text,...options)=>({do:'choose',x:q.x,z:q.z,r:q.r,bank:q.bank,yaw:q.yaw,label,text,options})
const letter=field('wickets',22732,14061,50.813,0,'Climb the south stile. Pull the pins below the stockade.','Use the south stile above the snow. Draw the pins.',
 'The bottom boards come away in your hands. A pair of boots comes through heels first, followed by a very large man with a very small file behind his ear. He goes back for a sack. It takes four men to carry it.',
 'The smiths came out under the fence. They’ve brought a sack of wrist irons to Kestrel Mill.',
 {won:{beast:'cinderback',text:'Since you brought down Cinder-Back they could have used the front gate. You help them through the boards anyway. One of them has a very small file behind his ear. Four carry a sack between them.'}})
// Stand on the far side of the mill grindstone, facing back towards
// the saw. The two sawyers cross between the door and the trestle.
const link=field('ratchet',15277.576,14505.304,57.48,Math.PI/2-2.06335,'Try a wrist iron on the wheel at Kestrel Mill','Thaw the wheel at Kestrel Mill. Try a wrist iron.',
 'The teeth on the inside are gone. You can put it on. You can slip it off. It looks shut either way. “I asked them how many they did,” says Nora. “They told me how many they didn’t.” She sets four aside. The two smallest fit inside one another.',
 'The smiths filed the locks smooth. Four still held. Two of the four were very small.',{reach:1.22})
export const smiths={id:'mill.file',personal:true,requires:['stair.tow'],giver:'nora',title:'A Sack of Loose Teeth',kind:'rescue',
 offer:'“I’d like a word with my smiths. Last batch of files they sent me, I could run one up the leg of a silk stocking.”',
 ask:'What have they been filing?',
 steps:[
 {do:'ask',who:'kestrel-mill.nora',text:'“That’s what I want to know. They’re inside the burnt stockade. If you can lead Cinder-Back off, good. If you can’t, climb over the south stile. Two pegs there. Knock the dark one out first.” Nora takes a pin out of her hair and gives it to you. “One of them’s my brother. I forget if I told you.”',log:'Use the stile on the south slope below Cinder-Back, well clear of the bear.'},
 letter,link,choose(link,'The mill whistle','“A man came yesterday to order another gross.” Nora rests her chin on the handle. “I gave him my best chair. I told him it would be some time.”',
 answer('Send him a crate of the smooth ones.','send','“We’ll charge for the teeth.” She whistles up the night shift. In the shavings under the irons you find a duck of bare wood. Lissk has tied directions to its leg.'),
 answer('I’ll take a turn at the wheel.','turn','When you put the file down in the morning there is a neat little pile of teeth beside you. Nora has been sitting up with you. “There. That’s a good start.” There’s a message from Lissk under your cup.'))],
 changes:{nightShift:true},reward:{gold:27,tools:2},after:'The mill whistle blows at sundown.',onward:'reed.post'}
const pair=field('plainDucks',26600,13260,.205,0,'Land south of Sedge-Maw. Draw in the two plain ducks.','Walk to the cut in the south reeds. Draw in the two ducks.',
 'Two ducks of bare wood. Each is towing a wrist iron. A strip of linen runs through both. The ink has taken better on the old blood than it has on the clean bit. We could get out. We’re staying with the little ones. And underneath, Please tell our mother we are together.',
 'Two more got loose. They stayed aboard with the children. The irons are addressed to Annis.',
 {won:{beast:'sedgemaw',text:'Since Sedge-Maw fell even the lily pads have come back. Between them, two ducks towing wrist irons. A note runs through both. We could get out. We’re staying with the little ones. Please tell our mother we are together.'},
 memory:{id:'tarn.duck',flock:'All those fine ducks you sent her, and here are the two with the paint scraped off.',two:'You know the little one by the knot in the wood where her eye ought to be.'}})
export const reeds={id:'reed.post',personal:true,requires:['stair.tow'],giver:'tarn.local',title:'Postage Due',kind:'mystery',
 offer:'“I can hear my post quacking. They’re only supposed to do that when I squeeze them.”',
 ask:'Who’s squeezing them?',steps:[pair,
 choose(pair,'Annis’s answer','In Lissk’s neat hand on the wrapping, “You can give these to Annis if you like. Do warn her. They’re heavier than they look.”',
 answer('Send the note straight to Annis.','tell','Lissk brings back the answer. “I know. You were born holding on to each other.” Hart Oxley wants to know the year. He’s out counting rings at Valnairia.'),
 answer('Wait. Let them tell her themselves.','wait','You wrap the two irons together in clean linen. Someone will have a hell of a time telling them apart. Hart Oxley has sent for you at Valnairia. A tree has come down.'))],
 reward:{gold:18,cloth:3},after:'Two more of ours are free, and stayed to help.'}

export const trace={work:'badYears',x:28643.131,z:12762.049,floor:5.286,yaw:2.981666,r:1.31,reach:2.28,
 winter:'Brush the snow off the pine. Count from the black ring.'}
export const summers={do:'choose',who:'pine.court',label:'The shavings in Hart’s hand',
 text:'“One can always plant another tree,” Hart says. “This is the trouble with paper.” He has a sheet of it on his knee. “When it falls over, none of it comes out.”',
 options:[answer('Give me a copy. You can put yours away.','copy','He gives you the sheet upside down. You turn it round. In one corner, the first really good picture you have seen of a man asleep on watch. “My grandfather,” says Hart. “I did it from life.” Whirra is listening for the children at Gale-Roost.'),
 answer('You may forget it now. I’ve got it.','forget','“Thank you. I should like to go to bed.” He steps on the paper. Half an hour later you see him on the grass trying to make the mark of his boot go the other way. Whirra at Gale-Roost is listening for the six.')]}

const birds=field('hush',31312.262,-10883.596,105.802,.52,'Slip the ranging bells from the birds at Gale-Roost','Warm the knots on the lee side of the roost. Free the bells.',
 'Six answers from the fog. Five sound like the knock on the drum at Tusk Water. The last one tries twice. Whirra holds a finger up for quiet. You hear the other five do it wrong, together, very carefully.',
 'Six taps from the iron ship. They’re teaching the smallest one to give the all clear.')
export const gale={id:'gale.quiet',personal:true,requires:['pine.lock'],giver:'whirra',title:'Hush the Birds',kind:'mystery',
 offer:'“Did you ever hear a man get up in the dark to let a cat out? And have to let it in again? I can hear that from here. Today I can’t hear a thing.”',
 ask:'What’s making all that noise?',steps:[
 {do:'ask',who:'gale-roost.whirra',text:'“The Pinion-Roost sends a bird up from Flintlock, counts till the bell goes, then shoots that far. Let them out at the fort if you like. I’ve caught the stragglers on the lee line here. You take their bells off. I’ll do the listening.”',log:'Hush the Pinion-Roost’s ranging birds on the lee line at Gale-Roost.',
 won:{flag:'bellows',text:'“With the Pinion-Roost gone I can put a bird up again. But how are you supposed to hear anything with that awful clanging? Get those bells off the lee line.”'}},
 birds,choose(birds,'The smallest one tries again','“They’re expecting somebody,” says Whirra. “I think I know who.”',
 answer('Give the knock for clear.','clear','The six knocks come again. There’s only one small one at the end now. Whirra lowers his wing and you see he’s knocking too. At High-Anchor, ask Clemency Vale for the key. Iris Quill has their blankets.'),
 answer('Wait for the last one.','wait','Once more. The little one gets it right first time. Whirra takes the striker out of the biggest bell. “We’ll give them a quiet night.” Ask Clemency Vale at High-Anchor about the boom. Then ask Iris Quill where the blankets went.'))],
 reward:{gold:24,cloth:4},after:'The little one knows the answer.'}

export const thumb={work:'thumb',x:33117.447,z:-8446.975,yaw:3.37881,floor:1.29,r:1.24,reach:1.15,
 label:'Open the three hems at the last post on High-Anchor’s pier',winter:'Break the rime on the blanket hems at the last post',
 memory:{id:'reed.post',tell:'Inside the first hem, a note from Annis. She wants you to keep the irons. The twins will want to know how it was done.',wait:'In one of the hems a folded envelope. Leave it to the twins. You promised.'}}

const tracks=field('hooves',31271,5350,3.017,0,'Follow the prints on the east skirt of the Hollow-King’s mist','Follow the churned snow east of the mist. Stay outside the trees.',
 'Two tracks. A stag walking in its own prints. A man coming the other way, putting his feet very carefully in the holes. Your hand comes away blue. It’s wool. The man is sixty paces south, asleep with his boots off.',
 'The patient came out of the fog on the stag’s tracks. He’s left his knitting between two trees to the south.',
 {won:{beast:'hollowking',text:'With the Hollow-King gone you can see the end of the track. An old man is sitting on his boots, doing a little knitting. He says it helps to have the whole world to look at again.'}})
const chart=field('knitting',31271,5420,1.445,-Math.PI/2,'Stretch the blue knitting between the two branches','Brush the rime off the blue wool. Pull it between the branches.',
 'The arms of the sweater come out and out. A neck. A bay. A small island with a medicine drummer on it. You put a finger in the dropped stitch. Exactly the size of the hole in Wren’s thumb. Through it you see the place to land.',
 'A blind wall under a turf roof. Walk uphill from the landing. Pull the short log where the stitch goes.',{reach:1.56})
export const vane={id:'vane.chart',main:1,giver:'phineas',title:'A Cure for Getting Lost',kind:'mystery',
 offer:'“I have mislaid a patient. I was in the act of pronouncing him a great deal better.”',
 ask:'Which way did he go?',steps:[
 {do:'ask',who:'escaped-drummer-camp.phineas',text:'“East. Into the mist. Said he had to take the old gentleman his knitting. I gave him a bottle for his chest. He gave me a bottle for mine.” Phineas takes an experimental sip. “You can hunt the Hollow-King if you like. I’d go round. Look for the prints on the eastern edge.”',log:'Look for hoofprints on the far side of the mist, out of reach of the stag.'},
 tracks,chart,choose(chart,'The cure','There’s a little square worked into the wool, with a stick of wood across it. The old man puts your thumb through. “That’s the door. If you see my doctor, will you see he gets this?”',
 answer('Take the bottle back for him.','bottle','You wrap the bottle in your coat. “That’s very good of you. He’ll know where it hurts.” Go east to the turf roof. The short log is the latch.'),
 answer('Send him the pattern.','map','He pulls out a second sweater. “Tell him it’ll fit if he lets the west shore out a little.” Take the short log out of the woodpile under the turf roof.'))],
 reward:{gold:26,cloth:3},after:'The hole is big enough for a thumb.',next:'rook.pay'}

const atDoor=underWindow(0,3.47),atBench=underWindow(0,-.16)
const latch=field('shortLog',atDoor.x,atDoor.z,lowHouse.y-.336,-lowHouse.yaw,'Pull the short log in the woodpile above the landing','Come off the ice at the foot of the woodpile path. Pull the short log.',
 'The whole stack swings in. Two deep grooves run back from the door. A chair stood here once, wedged hard under the latch. Somebody has put a little beeswax into the grooves to stop you catching a stocking. “Won’t you sit down?” says a voice under the window.',
 'Someone wedged a chair under this door. Look under the window.',{reach:1.37})
const pay=field('dayPay',atBench.x,atBench.z,lowHouse.y,-lowHouse.yaw,'Fit the two halves of the coin under the window','Come inside. Warm the coin in your hand and fit the halves.',
 'Practice cuts for the seven figures. Half a coin in the slot. The other half slides in while you look. On the pins, a mitten small enough for a baby. Still no thumb. Behind it a family tree worked in wool. You read your mother’s name. The tail of the last letter goes all the way round the last little figure. It’s you, carrying an armful of wood. The top stick is under your chin. Your father did that too.',
 'From the little girl on his knee down to my mother. Then me.',{reach:1.31})
const underTheWindow='“That’s my daughter. You come down from her. I was to go and take her place when they shut the Cut. She came right up to this window. I sat on the floor under it.” He runs a finger along the groove. “She told them I must be out looking for her.”'
export const wages={id:'rook.pay',main:1,giver:'phineas',title:'Under the Window',kind:'mystery',
 offer:'A woodpile with a window in the back of it.',ask:'Where is the door?',
 steps:[latch,pay,choose(pay,'Under the window',underTheWindow,
 answer('Come and stand your watch.','come','He picks up the chair. Puts it down again. “I suppose there’ll be something to sit on.” He gets as far as the door before he says it. “Thank you.” Keeya will show you the narrows from Wind-Spire.'),
 answer('I’ll leave you the chair.','chair','He sits with his back to the door. When you turn at the shore the little window is lit. He’s leaning over the table, writing something. Keeya at Wind-Spire knows the way in.'))],
 reward:{gold:1},after:'A day’s pay. The coin is warm.',next:'spire.glass'}

const panes=field('chimes',36888,5197.39,17.565,Math.PI,'Cup the green glass at Wind-Spire or open the shutter','Warm the green glass in your hands or let in the south wind.',
 'It rings as you breathe out. A long way below, the lamps at the narrows begin to swing. “I thought somebody had to be blowing on it all the time,” Keeya says. “You have to stop. It’ll do the rest.”',
 'One boat’s width at Callander Narrows. The iron ship is there.')
export const spire={id:'spire.glass',main:1,giver:'keeya',title:'The Last Breath of the Day',kind:'mystery',
 offer:'“All winter the green ones rang. I could sleep through that. It’s been quiet since daybreak.”',
 ask:'What happened at daybreak?',steps:[
 {do:'ask',who:'wind-spire.keeya',text:'“She came in over the trees. The iron one. Thirty men on the chains and the winch shedding sparks like a dog shaking itself. There was a sound like someone drawing breath to sing. Then nothing.” Keeya gives you a little glass with the end blown out of it. “Here. Try yours.”',
 log:'Try the green glass on the lee line at Wind-Spire.'},
 panes],reward:{gold:12,oil:1},after:'Out between the lamps. The boat coming the other way is empty.',next:'night.door'}

const pass={do:'find',...narrows,r:14,afloat:true,label:'Pass between the lamps at Callander Narrows',winter:'Follow the gap between the lamps, by ice or on the dark water',
 memory:{id:'crown.keys',open:'All two hundred of Odo’s lamps, and one man in a boat going up and down the line polishing them.',shut:'One boat’s width. The sergeant has Annis’s words on a strip of paper in his fist. Behind you the boom comes down.'},
 text:'The iron ship strains on her chains. Through the open gun ports you can see the pine trees on the other side. The laundry hangs out on a line between the guns. Six empty shirts.',
 log:'Land on the south shore by the broken arch. The iron ship is empty.'}
const pane=field('sixHands',40070,4936.5,1.6,Math.PI,'Put your hand to the milky pane under the broken arch','Come ashore on the south bank. Clear the frost from the milky pane.',
 'Five come away. The little one waits until your hand is up against it. Finger by finger she makes yours into a fist. She wants you to knock.',
 'Six here, all well. Wren is listening on the far side of the stone.',{reach:1.48,
 memory:{id:'rook.pay',come:'He sat down on the floor of the boat again, going through the narrows. This time he got up. He’s up the steps ahead of you.',chair:'A little square of paper tucked into the broken coin. His writing on the outside. To whoever has been doing my work.'}})
export const door={id:'night.door',main:1,giver:'keeya',title:'One Boat Wide',kind:'rescue',
 offer:'The whole bay has drawn a breath.',ask:'What do you see?',steps:[
 pass,pane,choose(pane,'The knock for clear','On the warm side of the glass Wren holds up one finger. Wait.',
 answer('Give her the knock for clear.','signal','A very imperfect copy of your knock comes back. “I could do it if you’d slow down.” You give it again. The latch goes up.'),
 answer('Wait for Wren.','listen','One knock. Another. A pause long enough for her to go away and get somebody. The last knock comes from the very bottom of the door. They’ve let the little one do it.'))],
 reward:{food:6},after:'Six pairs of boots outside the room.',next:'night.watch'}

const relief=field('watchList',40070,4942,1.931,Math.PI,'Turn the watch board over by the chair','Brush the snow off the chair. Turn the watch board.',
 'The warm bay is keeping the last night of the eleven bad years. Somebody has had to sit up with it. The names go round and round the board. Four of them have taken turns. Two more stayed to get them up. They’ve drawn a chair beside each name. The last one has a cushion.',
 'Every watch has a relief. There is room for an adult’s name.')
const wake=field('relief',40073,4941,1.95,Math.PI,'Tie the bell line to the next chair','Warm the bell line. Tie it to the next chair.',
 'Wren takes you to see the other end of the rope. A bell with a stocking stuffed up it. “Otherwise the whole lot of us get up.” You take the stocking out. Six small faces turn towards you. “Oh,” says Wren. “You brought enough people.”',
 'Wake the next watch by name. Wait till they answer before you go.',
 {memory:{id:'night.door',listen:'The smallest one gives her knock again. You answer it.',signal:'One of the twins has drawn your knock on the wall. There is a space between each stroke for a breath.'}})
const firstWatch=choose(wake,'The first name','“Who’ll be getting him up?” Wren asks. You put your own name down. She looks at the hand holding the pencil. “And you?”',
 answer('I’ll take first watch. Call me when the kettle boils.','watch','You settle into the chair. One by one six people take their boots off the step. You watch until you can’t see the boat. You’re just beginning to think you know what a night that lasts eleven years feels like when Sal Hake comes up the steps with breakfast. “Get up,” she says. “I’ve got you.” You wait till she’s in the chair.'),
 answer('I’ll take the six home. I’ll come back for you.','home','You make two trips down the steps. The second is for a stocking. The six are in the boat, the smallest at the tiller, when Sal Hake comes up the steps with breakfast. You start to tell her the rule. “I know,” she says. “I’ve got him. Go on.”'))
firstWatch.memory={id:'rook.pay',come:'He pushes the chair up under the window. “My turn,” he says. The words come out as easily as that.',chair:'You unfold his letter. Two words. My turn. Below the arch there’s a man coming ashore with a chair on his head.'}
export const watch={id:'night.watch',main:1,giver:'keeya',title:'The Night Watch',kind:'rescue',
 offer:'There is one last job for a grown-up.',ask:'Who’s on watch?',steps:[relief,wake,firstWatch],
 reward:{food:7},after:'All six can go home. The lake is yours.'}
