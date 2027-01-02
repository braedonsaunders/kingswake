import {trace,summers,thumb} from '../watch.js'
import {duck,launch,pan,school,crossing} from '../tow.js'
import {nail,flight,tally,sail} from '../letGo.js'
import {lamp,handle,brake,convoy} from '../warmBay.js'
// The second chapter: across the open lake, from the chain at Narrow Port to the
// mouth of the warm bay. Of the twenty-two who are still gone, sixteen are found.
const acre={
 id:'quiet-acre',size:'camp',household:{size:'curio',why:'the dead, and one who sees to them'},kind:'Burying ground',on:'shore',race:'human',
 name:'The Quiet Acre',x:-6400,z:-13443,yaw:.52,r:30,view:520,
 open:[{x:0,z:2,r:24}],
 text:'Where Sturgeon’s Gate buries its dead. It is well kept and there is always soup on.',
 buildings:[
  {id:'bonehouse',type:'chapel',soup:true,h:2.85,ridge:2.5,door:1.35,x:-9,z:-11,a:.25,name:'The bone house',seed:61,open:true},
  {id:'hut',type:'hut',x:13,z:-9,a:-.4,name:'Berta’s hut',seed:62,open:true}
 ],
 props:[
  {id:'graves',type:'graves',n:7,boards:['NELL','TOM','BRAM','HOB MARLOE','MAUD','KIT','ROSE'],x:6,z:6,a:0},
  {id:'old',type:'graves',old:true,n:5,x:-14,z:5,a:.3},
  {id:'kettle',type:'kettle',x:3,z:-7,a:0},
  {id:'bench',type:'bench',x:-1,z:-5,a:.4},
  {id:'cart',type:'cart',x:17,z:0,a:1.2},
  {id:'garden',type:'garden',x:19,z:-13,a:-.4},
  {id:'landing',type:'jetty',x:0,z:28,to:[0,46]}
 ],
 paths:[[0,26,0,-4,1.3],[0,-3,-8,-5,1],[0,-3,12,-6,1]],
 beasts:[{kind:'goat',x:20,z:4,n:1}],
 people:[
  {id:'berta',name:'Sister Berta',sex:'f',age:61,craft:'sexton and cook',
   looks:'sleeves rolled to the shoulder, a spade in one hand and a ladle in the other',temper:'brisk',
   day:[[6,'kettle','stirs the soup'],[19,'bench','sits and listens'],[22,'hut','sleeps']],home:'hut',
   lines:{
    hello:['If you’ve come to visit somebody, they’re in. They’re always in.','Wipe your feet. I know it’s grass. Wipe them.'],
    again:['Soup’s the same as yesterday. That’s the good thing about it.','They’re no trouble, mine. They never leave a door open.'],
    evening:['I say good night to all of them. It takes a while. I skip the Harbottles.'],
    rain:['Good for the grass. Everything out here is good for the grass.'],
    winter:['You can’t dig till April. So in winter people try to hold on. It’s surprising how many manage.'],
    known:['You’ve a better colour than last time. Not by much.'],
    trouble:['Somebody will have to bury whoever loses, and I have a bad back.'],
    about:['I was a cook first. Then I was asked to see to the dead, on account of my being used to early mornings. It’s the same work. You do your best for them and nobody writes to thank you.']
   }},
  {id:'hob',name:'Hob Marlow',fromShanty:true,sex:'m',age:38,craft:'smith of Shanty Bay',as:'smith',
   looks:'a smith’s arms on a man who has been ill, and a child’s blanket round his neck',temper:'quiet',
   day:[[7,'graves','reads his own name'],[12,'kettle','eats'],[20,'bonehouse','sleeps among friends']],home:'bonehouse',
   lines:{
    hello:['I keep reading my own board. They’ve spelled it wrong. I can’t tell you how glad I am.','Seven of us, and one spoon. We take turns. It’s the best soup I ever had.'],
    again:['I could shoe that goat. I won’t. But I could.'],
    evening:['I count them before I lie down. One of these nights I’ll stop.'],
    rain:['We had no roof in the boat. I like to hear it land on something else.'],
    winter:['Wren has one mitten. I made her put it on that night. Just the one. I couldn’t find the other.'],
    known:['Any word? No. Tell me anyway. Tell me there’s no word.'],
    trouble:['Put it down. Please. They’ve only just stopped jumping.'],
    about:['I heard the rock go. I thought it was my own forge. I ran to see to the fire, and I left the door open behind me.']
   }}
 ],
 finds:[
  {id:'spade',x:15,z:-7,y:.8,label:'Look behind Berta’s spades',text:'A bottle of plum spirit with a label on it. The label says HOLY WATER, and under that, smaller, KEEP OFF, RUFUS.',give:{gold:6,dressing:1}}
 ],
 jobs:[
  lamp,handle,convoy,
  {id:'lamp.glass',main:1,giver:'lamp.court',title:'Nothing on the Glass',kind:'mystery',
   offer:'“We count every light on this lake,” says Els Catlow. “It’s what we’re for. Ask me how many I counted that night.”',
   ask:'How many?',
   steps:[
    {do:'ask',who:'lamp.court',
     text:'“None.” Els Catlow turns the big book round for you. It is a whole page, ruled in ink, with nothing on it. “That’s ninety boats and eleven towns, all of them in the dark at the same moment, on a clear night in July. Nobody does that because they’ve been asked. So I thought, it’s the glass. I had it washed. Then I washed it myself.”',
     log:'The iron ship passed Stone Keel the night every lamp disappeared from the glass.'},
    {do:'ask',who:'lamp.local',
     text:'“They didn’t blow out. I was standing next to ours.” Sola Vir holds up a flat hand and tips it slowly over. “It leaned. Like grass does when something big goes by. Then I ran down to the pier with a spark in my apron, and that one was leaning as well. The same way. East. There wasn’t a breath on my face.” The hand stays where it is. “I didn’t write it down. What would I have written?”',
     log:'The flames leaned over towards the east while the iron ship went by.'},
    {do:'find',x:-20470.5,z:-8088.8,r:6,work:'lens',label:'Sight along the melted lamp glass',winter:'Wipe the rime off the glass. Sight along the folds.',
     text:'On the east side the glass has run, and set again in folds. Like the rock at the Cut. Only here the folds point up. Low down on the iron foot, as high as a child can reach from a boat, somebody has tied a red thread. You would take it for rust. She used to have enough for a bow. Beyond the folds a lamp goes out. One nearer you comes on.',
     log:'A tender put in at Stone Keel. Wren is running out of wool.'},
    {do:'choose',who:'lamp.market',label:'Take the book to Tom Little',
     text:'“Cupping glasses,” says Tom Little. “That’s what they wanted. A tender came for every cupping glass I had. Fever in the iron ship, seven down with it. I said, you don’t want a glass blower, you want the abbey at Sturgeon’s Gate. And the one in the hood looked at me as if I’d said something clever.” He wipes his hands for rather a long time. “I hope I did. I’ve been hoping it ever since.”',
     log:'Seven of ours had a fever. A launch took them to the abbey at Sturgeon’s Gate.',
     options:[
      {say:'I’ll sign under Sola. They leaned.',end:'signed',after:'Els dips the pen a second time. “Sola’s been stood outside practising her name in the dust.” Under yours, very carefully, Sola draws a little boat. Seven sick aboard, bound for the abbey at Sturgeon’s Gate.'},
      {say:'Tom, draw me the tender.',end:'drawn',after:'Tom draws the tender with seven little heads on the rail. One is turned the wrong way. “That one watched us all the way out.” Underneath he writes Sturgeon’s Gate, in a hand fit for a wedding cake.'}
     ]}
   ],
   reward:{gold:25,oil:3},after:'Els Catlow dips the pen and hands it to you. “Under ‘none’,” she says. “Write: they leaned. And sign it. I want that in two hands, for when I start to think I made it up.”',next:'saint.graves'},
  {id:'saint.graves',main:1,giver:'saint.court',title:'Seven Graves',kind:'rescue',
   offer:'“They died,” says Mother Linnet. “All seven, on the same night. I am so very sorry.” She is looking at a point just beside your ear.',
   ask:'Who buried them?',
   steps:[
    {do:'ask',who:'saint.local',
     text:'“I did,” says Rufus Clay. “Seven. Good and deep. Very sad.” He thinks about what else people say. “They didn’t suffer. Or they did, but it’s over. It’s out at the Quiet Acre, round the shore. Go and pay your respects.” You are at the door when he calls after you. “You won’t be taking a shovel, will you? Only people do. I’d leave it here. I would.”',
     log:'Rufus Clay says he buried seven of ours at the Quiet Acre, along the shore. He did not want me to take a shovel.'},
    {do:'find',at:'quiet-acre',x:6,z:6,r:6,work:'turf',label:'Feel the turf under Hob’s board',winter:'Brush the snow off Hob’s turf. Feel underneath.',
     text:'There are seven mounds and seven boards, all in the same hand. HOB MARLOE, SMITH. You grew up two doors from Hob Marlow and you know how he spells it. You put your palm on the turf. Somebody has laid it with great care, and has laid it on top of last year’s grass.',
     log:'The names on the graves are spelled wrong, and nobody has dug there.'},
    {do:'ask',who:'quiet-acre.berta',
     text:'“You took your time,” says Sister Berta, and puts the spade down. “He stood just there, in his hood, and asked me if they were dead. Come in and see, I said. It’s very catching. You should have seen him think about it.” She hands you the pot. Her fingers stay round the handles till you say you have it. She pushes open the door of the bone house. It smells of onions. Seven people look up from one bowl. “Turnips,” says Sister Berta. “I buried seven sacks of turnips. I cried, too. They were good turnips.”',
     log:'All seven are alive. The abbey buried turnips instead. Fifteen to go.'},
    {do:'choose',who:'quiet-acre.hob',label:'Talk to Hob Marlow',
     text:'“Pip?” says Hob Marlow. It is the only word he has. You tell him: in the smokehouse, the whole night, without a sound. Hob nods for some time. Then he asks the other one. “Wren?”',
     options:[
      {say:'She leaves a trail. I am following it. Go home, all of you. Pip is waiting.',end:'home',
       then:[{do:'ask',who:'saint.market',text:'“The abbey barge goes west on Thursdays,” says Albi Lamb, “with turnips.” He writes it down: seven sacks. “People never look at a turnip. I’ve often thought there’s a sermon in it.” He goes over the seven again with the pen, until it is quite black. “We had to buy more in, you know. Of turnips.”',log:'The abbey barge is taking Hob Marlow and the other six home to Shanty Bay, as turnips.'}]},
      {say:'She leaves a trail. I am following it. Stay dead until I have the others.',end:'hidden',
       then:[{do:'ask',who:'quiet-acre.berta',text:'“They can stay until the turnips come up,” says Sister Berta. Behind her Hob Marlow has found a rasp and is putting an edge on all of her spades. “I’ve told him it’s a burying ground. He says he knows what it’s for, he’s in it.” She lowers her voice. “There’s one thing. He asked where a person buys salt. The hood did. In July.”',log:'Hob Marlow and the other six stay hidden at the Quiet Acre until the rest are found.'}]}
     ]}
   ],
   reward:{gold:30,poultice:2,food:8},after:'“I have told four lies in my life,” says Mother Linnet, and this time she looks at you. “Three of them were to him. I find that I sleep very well.” She straightens a candle that was straight. “He asked the way to Crown Shore. He wished to buy salt. I did not ask how much. I wish I had, because he told me.”',next:'salt.casks'},
  {id:'salt.casks',main:1,giver:'salt.court',title:'Four Hundred Casks',kind:'bandits',
   offer:'“Whoever they are,” says Vanna Tin, “they pay in advance. I want you to understand how seldom that happens to a city.”',
   ask:'What did they pay for?',
   steps:[
    {do:'ask',who:'salt.market',
     text:'“Four hundred casks,” says Sim Senn. “They ran chains down out of the clouds to lift the first lot. Had to come down for the rest. That’s more than the whole north shore gets through in a winter. What are you pickling, I asked him. I ask everybody, it’s my little joke. And he said, a circle.” Sim Senn tries to laugh and it does not come. “I put it in the book as a firm. Circle and Company. Well, what would you have put?”',
     log:'The one in the hood bought four hundred casks of salt. He said it was for a circle.'},
    {do:'ask',who:'salt.local',
     text:'“Salt doesn’t kill a thing,” says Adel March. “People think that. It only stops it. You lay it all the way round, and whatever’s inside stays just as it was. Leave a gap the width of a hair and you might as well have salted your dinner. It can’t spoil and it can’t get out.” She has both arms in a barrel to the elbow and looks up at you over the rim. “Four hundred casks. I’ve been lying awake over the size of that cucumber.”',
     log:'Salt laid all the way round a thing keeps it as it is, and keeps it in.'},
    {do:'clear',peace:brake,x:-1908,z:-9618,who:'Salt runners',n:5,grade:2,r:60,label:'Stop the last load on the shore behind the city',
     text:'',log:'The last load of salt will not be going anywhere. The runners were paid in advance as well.'},
    {do:'choose',x:-1908,z:-9618,r:9,work:'salt',label:'Find the carter’s slip under the salt',winter:'Scrape the frost from Adel’s salt pan',
     before:'A slip caught under a pan. Adel has laid salt all the way round a sprouting bean. “I put it in the day they took the first load. It hasn’t grown a hair.”',
     text:'Three hundred and twelve delivered, eighty-eight to follow. For the warm bay. Next landing, the brick quay at Ash Isle. The seal is a ring with a dot in it. On the back somebody has been practising sums, and then stopped, and written in very small letters: he never sleeps. we have started to count.',
     log:'They are still eighty-eight casks short at the warm bay. Somebody down there is frightened of the one in the hood.',
     options:[
      {say:'Brush a gap for the shoot.',end:'gap',after:'The shoot uncurls between two grains of salt. Adel carries it back to her kitchen on the flat of a knife. Vanna locks up the last eighty-eight casks. “Try Ash Isle. He’s buying bricks from the orcs.”'},
      {say:'Leave the circle whole.',end:'whole',after:'Adel sets the pan on her kitchen sill. “A little pot of yesterday.” Vanna has the key to the last eighty-eight casks down her collar. “Ash Isle next. Bricks. What’s he building?”'}
     ]}
   ],
   reward:{gold:45,cloth:2},after:'Vanna Tin locks the salt house with her own key and drops the key down her collar. “Eighty-eight short,” she says. “So he has a circle with a gap in it. I don’t know what that means, and I hope it’s very inconvenient.” She holds out the last page of the account. “He asked us for bricks, too. I had to send him to the orcs.”',next:'kiln.bricks'},
  {id:'kiln.bricks',main:1,giver:'kiln.court',title:'Ten Thousand Bricks',kind:'mystery',
   offer:'“Ten thousand and forty,” says the kiln captain, before you have got to the question. “Orcs can count. Your people always look so surprised.”',
   ask:'What is he building?',
   steps:[
    {do:'ask',who:'kiln.local',
     text:'“They’re curved. Every one, by about a thumb.” The brick counter puts two end to end on the table, and then a third. “You don’t see it till you lay a row. I laid one on the beach, for the fun of it. It went off round the boats, and behind the drying racks, and came up and tapped me on the heel.” The third brick turns slowly under one finger. “It’s a well. You could drop this whole yard down it and not hear a thing.”',
     log:'The bricks are for a well, wide enough to drop a shipyard into.'},
    {do:'ask',who:'kiln.court',
     text:'“She sat so low taking brick we could walk straight in and never wet our feet.” The kiln captain bites a coin and throws it to you. It is silver, and very heavy. On one side is a ring with a dot in it, and on the other side is nothing at all. “There’s no king on it. Show me money with nobody on it. There’s always somebody, that’s what money’s for.” You smell your fingers. They smell of mud, and cold, and the underside of a boat. “Yes,” says the captain. “That’s what I thought.”',
     log:'He pays with silver that is older than any king. It comes from the bottom of the lake.'},
    {do:'choose',x:588.37,z:1801.96,r:5,work:'sill',label:'Fit the curved bricks on the long quay',winter:'Thaw the clay on the quay. Fit the curved bricks.',
     before:'Mogra lays the plan flat under three bricks. “Put the short ends in. See how far round she goes.”',
     text:'“There’s nine hundred still on my quay. They’re paid for.” The plan shows those nine hundred in one patch, right down to the sill. The captain looks at the bricks, and then at you, with something like hope. “An orc keeps a bargain. But I’ve never in my life promised to be careful.”',
     options:[
      {say:'Then drop them.',end:'dropped',
       then:[{do:'ask',who:'kiln.market',text:'It takes the whole yard, and it takes until supper. They form a line. They pass the bricks along from hand to hand, very gently, and the last in line says “oh dear” and lets go. By the end there are children in the line. “Nine hundred oh dears,” says the clay treader, who is wiping away tears. “I’ll remember that when I’m old.”',log:'The last nine hundred bricks are at the bottom of the harbour. Everybody said oh dear.'}]},
      {say:'Send them. But fire them again first, badly.',end:'spoiled',
       then:[{do:'ask',who:'kiln.market',text:'“Badly?” says the clay treader. “I’ve been treading clay for thirty years. I don’t know how to do it badly.” It takes two tries and a good deal of advice from the children. The bricks come out the right colour. When you knock on one it says tock, like an empty box. “There,” says the clay treader, and has to sit down. “Oh, that’s awful. Don’t tell my mother.”',log:'Nine hundred bricks are on their way to the warm bay, and the first thing that leans on them will find out.'}]}
     ]}
   ],
   reward:{gold:50,tools:2},after:'“Silver from down there,” says the kiln captain. “So somebody went and got it. There’s one people on this lake that could, and they don’t have a front door.” The captain points with a chin like an anvil, north and east, to where the water is darkest. “Drowned Reach. Knock anyway.”',next:'white.stair',onward:'ash.nail'}
 ]
}
// A shelf of rock on the Manitous, where the Gral put what they do not want.
const saltStair={
 id:'salt-stair',size:'camp',household:{size:'curio',why:'guests, and the one who feeds them'},kind:'Gral landing',on:'shore',race:'gral',
 name:'The Salt Stair',x:25393,z:-4134,yaw:4.19,r:28,view:520,
 open:[{x:0,z:3,r:22}],
 text:'A flat rock with the best view on the lake. The Gral think of it as the cellar.',
 buildings:[
  {id:'ribs',type:'hull',x:-10,z:-9,a:.3,name:'The upturned hull',seed:71,open:true},
  {id:'hut',type:'hut',x:11,z:-10,a:-.5,name:'The dry hole',seed:72,open:true}
 ],
 props:[
  {id:'fire',type:'fire',x:2,z:-1,a:0},
  {id:'catch',type:'whitefish',x:-.6,z:-1.1,a:.2},
  {id:'rack',type:'fishrack',x:12,z:3,a:.5},
  {id:'heap',type:'barrels',x:8,z:-3,a:.2},
  {id:'nets',type:'nets',x:-14,z:3,a:-.2},
  {id:'stones',type:'stones',x:-4,z:12,a:0},
  {id:'landing',type:'jetty',x:0,z:26,to:[0,44]}
 ],
 paths:[[0,24,0,1,1.3],[0,0,-8,-4,1],[1,-1,10,-6,1]],
 beasts:[],
 people:[
  {id:'moruk',name:'Moruk',sex:'m',age:50,craft:'keeper of guests',
   looks:'a great scarred head like a boulder in a stream, and a ladle held the wrong way up',temper:'grave',
   day:[[5,'rack','hangs up fish'],[11,'fire','watches over his guests'],[21,'landing','sits with his feet in the lake']],home:'hut',
   lines:{
    hello:['You are dry. I am sorry.','Sit. I have fish. I have also fish.'],
    again:['They say thank you. They do not eat. I bring more.','I said a joke to them. It is a long joke. They left before the water.'],
    evening:['Dark is better. In the dark up here is nearly down there.'],
    rain:['Ah.'],
    winter:['Soon the lid comes on. Then it is quiet at home.'],
    known:['It is the dry one. Good. I have kept you a fish.'],
    trouble:['Up here we do not fight. Up here we cannot breathe enough for it.'],
    about:['My people say: what falls in is ours. I say: what falls in is cold. So they gave me this rock, and said, then you look after it.']
   }},
  {id:'sal',name:'Sal Hake',fromShanty:true,sex:'f',age:44,craft:'net maker of Shanty Bay',as:'deckhand',
   looks:'wrapped in a sail, with raw wrists and very good manners',temper:'polite',
   day:[[7,'fire','warms her hands'],[21,'ribs','sleeps with five others']],home:'ribs',
   lines:{
    hello:['Oh, thank goodness. Have you any bread? Don’t let him see. He tries so hard.','Six of us. We’re very well looked after. Please take us home.'],
    again:['He sang for us last night. I think it was singing.'],
    evening:['You can hear them under the rock. Knocking. They’re only saying good night.'],
    rain:['He’s out in it with his mouth open. Look at him. He’s so happy.'],
    winter:['I’d like to see winter. I didn’t think I would.'],
    known:['You found us once. I’d know that walk anywhere.'],
    trouble:['Oh, not again. Please.'],
    about:['They bit the boat in half. I was chained to it. And then there was this enormous hand, and it undid the lock as if it were a button.']
   }}
 ],
 finds:[
  {id:'hoard',x:-13,z:-5,y:.4,label:'Look at what the Gral have saved for you',text:'It has all been laid out in order of size: one shoe, a fiddle with no strings, a harbour bell, a wedding hat. And money, in a soup plate. Nobody down there can think what it is for.',give:{gold:28}}
 ],
 jobs:[
  nail,flight,tally,{...sail,onward:'tarn.duck'},duck,school,crossing,
  {id:'white.stair',main:1,giver:'white.court',title:'The Twelfth Step',kind:'rescue',
   offer:'“You are dripping on the wrong side of the door,” says the Warden of the steps. “Up here we try to be dry. For the visitors.”',
   ask:'I am looking for fifteen people.',
   steps:[
    {do:'ask',who:'white.court',
     text:'“The iron one sat on the water above us. Chains down. Boats went between her and the stair. One tasted of blood. We stopped that one.” The Warden opens a hand and shuts it again. It is about the size of a door. “There were people on a chain at the oars. We do not eat what comes on a chain. It is bad manners. Also the teeth.” The great head tilts. “I have put them on the Salt Stair. It is a terrible place. It is all sun. But they seemed to like it.”',
     log:'The Gral bit a launch off the iron ship in half. Whoever was chained in it is on the Salt Stair, across the water from Drowned Reach.'},
    {do:'find',at:'salt-stair',x:-10,z:-4,r:6,label:'Look at the long black hull',peace:launch,
     text:'They have turned it over to make a roof. A short black boat, the bow gone in one bite. On the stern two iron eyes, worn bright inside where the lifting hooks went. A boatman has scratched three little pictures of the iron ship under the seat. Each night, with the boats up, she sits a hand deeper. Along the bench the iron rings are all open. Not broken: open, and wiped clean. On the stern post is a ring with a dot in it, and something has licked at that, and left it.',
     log:'The iron ship used to lift this boat by the stern. All its chains have been undone.'},
    {do:'bring',good:'food',n:6,to:'salt-stair.moruk',peace:pan,
     text:'“I gave them fish,” says Moruk. “They said thank you. So I gave them more fish.” Behind him is a hill of whitefish as high as your shoulder, and behind that sit six people from home, wrapped in sails, smiling as hard as they can. You cut up bread and put a pan on the fire. Moruk bends down to look. “You are burning it,” he says. And then, much later, very softly: “They are eating it burned.”',
     log:'Six more are safe, and have had something to eat. Nine to go.'},
    {do:'ask',who:'white.local',
     text:'The stone carver takes you down the first stair, past the eleventh step, to where the water begins, and holds the lamp under. There is a twelfth. Somebody has cut seven figures into it, all different, holding hands in a ring. Under each, a child’s name. Seven little marks for present, all in the same grown hand. In the middle of the ring there is a hole. “It is not a sign,” says the carver. “It is a picture. Here is the shore. And here is what is in the middle.” You ask what is in the middle. The carver moves the lamp a little. “There the chisel slipped,” says the carver. “You see? He was looking up.”',
     log:'The ring with the dot is a picture. Seven peoples stand round something and hold hands.'}
   ],
   reward:{gold:60,fish:10,dressing:3},after:'“The iron one lifted,” says the Warden. “We had the chain in our hands. Then each of us remembered something at home.” The Warden is silent for the length of a wave. “The elves were in the ring. Ask them. They will say they have forgotten. That is not what the word means.”',next:'stair.roll'},
  {id:'pine.lock',main:1,giver:'pine.court',title:'What the Elves Forgot',kind:'mystery',
   offer:'“We have forgotten it,” says Hart Oxley, pleasantly. “We went to a great deal of trouble.”',
   ask:'Where did you put it?',
   steps:[
    {do:'ask',who:'pine.court',
     text:'“One plants a tree for it,” says Hart Oxley. “That way it is written down, and nobody has to read it. When the tree comes down by itself one may look.” A small, polite silence. “One came down in the spring. We have put it in the square with a railing round it, and told everybody it is about birthdays.”',
     log:'The elves write down what they want to forget in trees. One of those has fallen. It is in the square of Valnairia.'},
    {do:'find',...trace,label:'Count the rings of the fallen pine',
     text:'You count inwards from the bark. Two hundred, three hundred. Near the middle there is a black ring. The eleven inside it are so thin that you have to find them with a fingernail. Eleven years, and not one summer. And then you see that you have it the wrong way round, and count outwards: eleven years of nothing, one black line, and after it a ring as wide as your hand, and golden, as if somebody had shut a door.',
     log:'Long ago there were eleven years without a summer. Then something was shut, and it was warm again.'},
    {do:'ask',who:'pine.local',
     text:'“I was up there when it began to lean,” says the climber. “I always go up, in a wind. You can feel them think.” The climber’s hands are turning round something that is not there. “That one was glad. I know how that sounds. It was like when you have been carrying something up a stair for somebody, and they open the door and say, thank you, I’ll take it from here.” The hands stop. “It was the night your rock went.”',
     log:'The tree came down on the night the Big Cut was opened.'},
    {do:'ask',who:'pine.court',
     text:'“Very well,” says Hart Oxley, and sits down among the shavings like a boy. “It is a lock. There were seven of them, one of each people, and each gave it some blood, because a lock of that kind will take nothing else. The same blood opens it. He need not even hurt her. One drop would do, from the right child.” You ask about the other three. “Yes,” says Hart Oxley. “He has taken four. So he does not know which. That is all the good news I have, and I am giving you the whole of it.”',
     log:'The thing in the warm bay is a lock. The blood of one of our four will open it, and he does not know whose.'},
    summers
   ],
   reward:{gold:70,cloth:4,poultice:2},after:'“Why is it warm there?” you ask, at the door. Hart Oxley has gone back to the tree and is running a thumb along the black line, to and fro. “I had hoped,” says Hart Oxley, “that you would be too well brought up to ask.”',next:'crown.keys',onward:'gale.quiet'},
  {id:'crown.keys',main:1,giver:'crown.court',title:'The Laundry at High-Anchor',kind:'rescue',
   offer:'“Callander is closed,” says Clemency Vale. There are forty keys on her belt, and she is holding on to one of them.',
   ask:'Who closed it?',
   steps:[
    {do:'ask',who:'crown.court',
     text:'“I did. Nobody put a hand on me, nobody whispered. I was wide awake.” She says it as if she has been waiting to be accused. “In June I sent forty soldiers down there to see why the ice had never come. One walked back. He asks me every morning what day it is, and he thanks me, and he cries. So I had a boom laid across the mouth of it, to keep people out.” The key has left a mark in her palm. “It did not cross my mind that there were people in it.”',
     log:'Clemency Vale has closed Callander Bay with a boom. Of forty soldiers that she sent in, one came out.'},
    {do:'ask',who:'crown.local',
     text:'“Twenty-two blankets,” says Iris Quill, “sent up from the boom to be boiled. The washing came ashore in the last boat before they hauled the ramps in. Well, I know a good hem when I see one. Whoever sewed that was sorry about something. So I didn’t boil it, I unpicked it.” She puts a shirt on the pile, and squares the pile. “Two sent their irons out instead. Tied them to a pair of unpainted ducks. Wouldn’t come away from the little ones.” “There was a boy in it. There was somebody in three of them. They’re on the mangle. They do sheets. They’re very good. I’ve told the palace they’re my nieces.”',
     log:'Three of ours got out of Callander in the washing, sewn into the good blankets from Narrow Port. Six to go.'},
    {do:'choose',who:'crown.court',label:'Ask for the key to the boom',
     text:'Clemency Vale takes the key off the ring. It is the only one of the forty that is warm. “If I open it, you go in,” she says. “What do I do after that? I should like, this once, to have been told.”',
     options:[
      {say:'Leave it open behind me. We will be coming out in a hurry.',end:'open',
       then:[{do:'ask',who:'crown.market',text:'“Open?” says Odo Penn. “All night?” Then he goes and gets his lamps. He hangs one on every post along the boom, two hundred of them, palace lamps, with the crest on. “So you’ll see where the hole is,” he says. “From that side. In case you’ve your hands full.” He does not send a bill. He mentions it several times.',log:'The boom stays open, and Odo Penn has hung two hundred lamps along it to show us the way out.'}]},
      {say:'Shut it behind me. And do not open it if I ask nicely.',end:'shut',
       then:[{do:'ask',who:'crown.market',text:'“So how will we know it’s you?” says Odo Penn. He is a practical man. You think about it, and then you tell him what Annis said about the well rope. He writes it down, and reads it back, and seals it, and gives it to the sergeant on the boom. “If they don’t say that,” says Odo Penn, “they can stay in there and be as nice as they like.”',log:'The boom will be shut behind me. It opens for what Annis said about the well rope, and for nothing else.'}]}
     ]},
    {do:'find',...thumb,
     text:'There’s a tally in each of the three hems. Two women and a boy. Three out, six left. You follow the thread up to the last post. This time it is not a bow. It is the last of it: a thumb. Somebody has stood a small red woollen thumb on the post, pointing south. The wind from there is warm, and it smells of nothing whatever. In the fog a light comes up, slowly, and slowly goes away. You have been watching it for some time before you notice that you are breathing with it.',
     log:'Wren has used up her mitten. She is in the warm bay, with five others, and something in there is breathing.'}
   ],
   reward:{gold:90,food:12,dressing:4,oil:4},after:'Behind you a chain begins to run, and a long way out a gap opens in the dark, one boat wide. There’s a man on Dr. Vane’s Island who knows the stitch.',next:'vane.chart'}
 ]
}
export default [acre,saltStair]
