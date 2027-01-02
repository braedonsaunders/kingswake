import {crossings,meat} from '../fortyOars.js'
// The trail of the iron ship, from Still Water to the chain at Narrow Port.
const moss='“If it spoke to you,” says Moss Pellar, “don’t tell the first person who asks.” A curl of wood drops to the floor. “I’m asking.” You say nothing. “Good,” says Moss Pellar. “Six trips for water. We heard them in there. Tell the watch I’ve told you. They can let the boats through now. '
const tam='“Tell Annis I’m one,” says Tam. “She’ll be counting. One of them was from Lothalen. Wouldn’t sit near that stone. '
const listeningStone={
 id:'listening-stone',size:'camp',household:{size:'curio',why:'one keeper, and nobody else dares'},kind:'Old grove',on:'shore',race:'elf',
 name:'The Listening Stone',x:-27246,z:2324,yaw:3.41,r:26,view:420,
 open:[{x:0,z:0,r:12}],
 text:'A grey stone as high as a door, older than the trees that stand round it.',
 buildings:[
  {id:'bower',type:'hut',x:-13,z:-8,a:.9,name:'The keeper’s bower',seed:41,open:true}
 ],
 props:[
  {id:'stone',type:'stones',x:0,z:0,a:0},
  {id:'fire',type:'fire',x:-8,z:2,a:0},
  {id:'bench',type:'bench',x:-5,z:6,a:2.6},
  {id:'lantern',type:'lantern',x:-10,z:-3,a:0}
 ],
 paths:[[0,20,0,3,1.2],[-2,2,-11,-4,1]],
 beasts:[],
 people:[
  {id:'linden',name:'Linden Vay',sex:'f',age:212,people:'elf',craft:'keeper of the stone',
   looks:'grey eyes, grey cloak, moss on the hem that has been there a good while',temper:'mild',
   day:[[5,'bench','listens'],[22,'bower','sleeps with the door open']],home:'bower',
   lines:{
    hello:['Softly. It heard you coming an hour ago.','You may sit. Most people do, and then find out why they came.'],
    again:['Nothing since you left. I am choosing to be pleased about that.'],
    evening:['The wolves start at dusk. They never used to come this close to the lanterns.'],
    rain:['It does not mind the rain. Nor do I, after the first century.'],
    winter:['Snow lies on everything here but the stone.'],
    known:['It hums a little when you come up the path. I thought you should know.'],
    trouble:['Not in here. Please. It remembers things.'],
    about:['My mother kept it, and hers. We were told to write down whatever it says. The book is still empty. It is a very beautiful book.']
   }}
 ],
 finds:[
  {id:'bowl',x:3,z:-2,y:.5,label:'Look into the offering bowl',text:'Acorns, a blue bead, and eleven crowns that somebody thought a stone would want.',give:{gold:11}}
 ],
 jobs:[
  {id:'oak.stone',main:1,giver:'oak.court',title:'The Stone in the Grove',kind:'mystery',
   offer:'“You’re late,” says Moss Pellar. “That isn’t your fault. They were early.”',
   ask:'What did they want here?',
   steps:[
    {do:'ask',who:'oak.court',
     text:'“Water. They set the iron ship down beyond the pines. Six trips with the casks. We let them have it. One doesn’t refuse water.” Moss Pellar is whittling something and does not look at it. “On the seventh trip one of them walked past my guards and up into the grove, with a little girl by the hand. A grey hood. I asked the guards why they let him by. They said nobody had gone by. They said there had been a tree.”',
     log:'The iron ship took on water at Sylhaven. The one in the hood led Wren up to the Listening Stone, and nobody stopped them.'},
    {do:'ask',who:'listening-stone.linden',
     text:'“Two hundred years I’ve kept it, and it has never said a word. I was fond of that about it.” Linden Vay holds her palm close to the stone, and does not touch it. “He put the child’s hand there. It rang. Very low, like a bell at the bottom of the lake. And every wolf from here to the bay sat up and listened. They haven’t lain down since.”',
     log:'The stone rang when Wren touched it, and woke the wolves.'},
    {do:'find',at:'listening-stone',x:0,z:.38,r:2.8,label:'Put your hand where hers was',
     text:'There is a small hand burned into the lichen. You lay your own beside it. The stone is cold. Then it is not. A long way off, something turns its head and looks at you.',
     log:'The stone knew Wren’s hand. It knows mine as well.'},
    {do:'slay',beast:'redthroat',x:-27381,z:2287,r:53,label:'Slay Red-Throat at dusk or at night',
     text:'',log:'The wolves have left the path to the grove. They did not run like animals. They left like people who have been called away.'}
   ],
   beforeRescue:moss+'Try Lew Hart in Lungehold. One of their boats paid him for bread with the things from your houses.”',
   reward:{pelt:3,food:4,gold:10},after:moss+'Ask Fara at Lothalen why the stone knew your hand.”',next:'bell.blood'},
  {id:'bell.blood',main:1,giver:'bell.court',title:'A Drop of Blood',kind:'mystery',
   offer:'“Sylhaven sends me all its difficult questions,” says Fara Nine. “Sit down. Give me your thumb.”',
   ask:'What is that needle for?',
   steps:[
    {do:'ask',who:'bell.court',
     text:'“Everybody bleeds. It proves nothing.” Fara Nine holds a chip of grey stone to the drop on your thumb. It lights up, quite softly, like a window on the other side of the water. She looks at it for some time. Then she blows it out, the way one does with a candle. “There,” she says. “Now we both wish I hadn’t done that.”',
     log:'My blood lights the grey stone, just as Wren’s does. That is why they asked for me.'},
    {do:'ask',who:'bell.local',
     text:'“Before there were seven peoples there was one,” says Joy Bell, “and it could talk to all of it. Wolves, weather, rock. So my grandmother told me, and she was there.” She strikes a chime and waits until it has quite gone. “A few still have it, thin as tea. It sleeps. It takes something very old and very angry to wake it. And now somebody is going round with a bowl, collecting the tea.”',
     log:'A few people still carry the old blood. It sleeps until something old and angry wakes it. Somebody is collecting those who have it.'},
    {do:'bring',good:'juniper',n:3,to:'bell.court',
     text:'Fara Nine burns the juniper in a dish and walks round you with it, twice. “It smells of nothing in particular,” she says, “and for a while, so will you. Keep away from grey stones. And from people who ask how you slept.”',
     log:'Juniper smoke hides me from the stone for a while.'}
   ],
   reward:{gold:15,poultice:2},after:'“The holes in your rock were drilled by dwarves,” says Fara Nine. “A smith can tell you who made a thing. Ask at Hammer Point who ordered it. I’m told they feel dreadful about it. Go and let them.”',next:'cairn.brothers'},
  {id:'cairn.brothers',main:1,giver:'cairn.court',title:'The Next Job',kind:'mystery',
   offer:'“If it’s about the harbour,” says Jan Sedge, “we were told it was a harbour.”',
   ask:'Dorn Flint sent me.',
   steps:[
    {do:'ask',who:'cairn.market',
     text:'“Dorn’s alive?” Bram Tilt puts both hands flat on the counter. “His brothers have been in here every morning. They don’t ask. They buy a nail and look at me.” He gets his coat. “I’ll tell them myself. Let me have that. I’ve sold them forty-one nails.”',
     log:'I told Bram Tilt that Dorn Flint is alive. His brothers will fetch him home.'},
    {do:'ask',who:'cairn.court',
     text:'“Those double rows of rivets you saw on her belly? Our yard. We built her to carry guns. There’s no black light in my drawings. It’s a proper contract. I weighed the silver.” Jan Sedge lays a second sheet on top of the first. “This came a week ago. Sixty drillers this time. Deeper. No place given. Only this: a warm bay, at the end of the lake.” A thick thumb rests on the seal. A ring, with a dot inside it. “I wrote back that we were busy. They wrote that they would come and ask again when we weren’t.”',
     log:'The raiders want sixty drillers for a deeper hole, in a warm bay at the end of the lake. Their seal is the ring from my door.'},
    {do:'clear',x:-30440,z:3625,who:'Recruiters',n:4,grade:2,r:60,label:'Meet the recruiters behind the town',
     text:'',log:'Four recruiters came to Hammer Point with a sack of silver and a length of chain. They brought more chain than silver.'}
   ],
   reward:{tools:1,ore:6,gold:20},after:'Jan Sedge weighs the chain, out of habit. “Boat chain,” says the weigher. “They hired forty backs at Tusk Water to work her launches. Paid them by the stroke.”',next:'thorn.oars'},
  {id:'thorn.oars',main:1,giver:'thorn.court',title:'Forty Oars',kind:'hunt',
   offer:'“You have come to my gate,” says Lord Thorn, “to ask me whether my people rowed for slavers.”',
   ask:'Did they?',
   steps:[
    {do:'ask',who:'thorn.court',
     text:'Lord Thorn stands up. It takes a while. There is a great deal of him. “They did. A season’s wage. Ore, they told my forty. Row it out to the iron ship. Thirty-nine of them came home and said so to my face. Do you know what I did?” He points up. Over the gate hang forty oars, and every one of them is broken. “The fortieth is down at the drum. He’ll talk to you. He doesn’t talk to us.”',
     log:'Forty rowers from Tusk Water were hired to work the launches of the iron ship. They were told the cargo was ore.'},
    {do:'ask',who:'thorn.local',
     text:'“I was the drum,” says Jon Brack. His fingers go on tapping the table. He looks at them, and they stop. “I can’t get it out of my hands. We rowed the coal out. Brought the empty tubs in. Third trip a little girl sat in the empty tub. Two guards sat either side. We had no lamps, because the hood didn’t need any. At Narrow Port the chain was down. Middle of the night.” The fingers have started again. “I’ve been through there a hundred times. That chain doesn’t go down by itself.”',
     log:'Jon Brack beat the drum on the coal run. At Narrow Port somebody had lowered the harbour chain for them at night. Stop at Cross Wake on the way. Rusk teaches tier four ships and the Wind-Cutter there.'},
    {do:'slay',beast:'irontusk',x:-28348,z:3154,r:60,label:'Hunt Iron-Tusk or cut venison on Tusk Water pier',or:meat,
     text:'',log:'The bull that kept Tusk Water off its own road is dead. There were runes cut into the antlers, and they were not old.'}
   ],
   reward:{hide:4,food:10,gold:20},after:'“So,” says Lord Thorn. “You ask hard questions and then you stay and help with the meat.” He has one of the broken oars taken down and gives it to you. “Show them that at Narrow Port. Tell them it’s from me, and that I have thirty-nine more.”',next:'elm.chain'},
  {id:'elm.chain',main:1,giver:'elm.court',title:'The Chain at Narrow Port',kind:'mystery',
   offer:'“The chain,” says Lord Alder, “was lowered at the third hour for urgent repairs.” Lord Alder has said this before.',
   ask:'What needed repairing?',
   steps:[
    {do:'ask',who:'elm.local',
     text:'“I sew for the prison. Shirts, mostly.” Giles Fir goes on sewing. “Twenty-two blankets for the iron ship. Good wool. Somebody told me they’d be going up where it freezes. Small sizes extra. I said, who are they for? They said, cargo.” The thread snaps. “I put a good hem on every one. It was all I could think of.” He puts a bundle of hems in your hand. “The ends. I keep one off each cut till I’m paid. They counted them out at the last ring on the pier.”',
     log:'Giles Fir sewed twenty-two blankets for the people aboard the iron ship, some of them small.'},
    {do:'ask',who:'elm.court',
     text:'“Coal barges. The chain had to come down to get them under her belly. It’s in the book,” says Lord Alder, and opens it. You know the hand. The empty night in Kit’s book. You look at the line. So does he. It is not his writing. He reads it again, with a finger, like a boy at school, and then he sits down. “I don’t remember that night,” he says. “I have been telling everybody about the repairs. I thought that if I said it often enough I would remember them.”',
     log:'The one in the hood made Lord Alder lower the chain and forget it, as he made Kit Gannet sleep.'},
    {do:'choose',who:'elm.court',label:'Tell Lord Alder what to do',
     text:'“I have kept this gate for thirty years,” says Lord Alder. “What does one do?”',
     options:[
      {say:'Say it out loud, on the quay. People should know what is going about.',end:'told',
       then:[{do:'ask',who:'elm.market',text:'“He stood on a fish crate and told everyone,” says Nan Plumb. “You could have heard a pin drop. Then old Betsy from the barge yard said, me too, the same night, I found my own door open. And then another. And another.” She rubs her arms. “Eleven of them. I liked it better when he was lying.”',log:'Lord Alder told the whole quay. Eleven more people have a hole in the same night.'}]},
      {say:'Tell nobody, and set two people to watch the chain who watch each other.',end:'quiet',
       then:[{do:'ask',who:'elm.market',text:'“Two on the chain now, all night, tied together with a bell cord,” says Nan Plumb. “Nobody will say why. One of them is my nephew.” She wraps something in paper and pushes it over. “That’s for not telling me. I can see you’re not telling me.”',log:'Two people watch the chain at Narrow Port now, and each other. Nobody was told why.'}]}
     ]},
    {do:'find',x:-13464.8,z:781.2,r:5,work:'hem',label:'Count Giles’s hems at the last ring',winter:'Lift the frozen blanket hems at the last ring',
     text:'Ten long. Eight middling. Four little. Twenty-two. A thumb fits inside the smallest hem. Tug the loose end and the whole side opens up like a bag. Under the tally cord a bow of red wool, the smallest one yet. Under it somebody has scratched a duck into the planks with a nail. Coal dust in the fresh cuts. The last barge went out to her here. Beyond that there is only water, forty kilometres of it, and not a light to be seen. Somewhere at the far end it is warm.',
     log:'Wren was alive at Narrow Port, and she still had wool. They went out onto the open lake, towards the warm bay at the far end.'}
   ],
   reward:{gold:40,food:10,cloth:2},after:'Behind you the chain comes up out of the lake, link by link, dripping. You are on the outside of it. The nearest light on the water is the big lamp at Stone Keel, and they say nothing passes there without being counted.',next:'lamp.glass'},
  ...crossings
 ]
}
// An old ice house on the shore below Lungehold, and what is kept in it now.
const pound={
 id:'the-pound',size:'camp',household:{size:'curio',why:'guards, not neighbours'},kind:'Slavers’ camp',on:'shore',race:'orc',
 name:'The Pound',x:-33465,z:-3069,yaw:5.76,r:26,view:420,
 open:[{x:0,z:0,r:15}],
 text:'An ice house with a new lock on the outside.',
 buildings:[
  {id:'icehouse',type:'icehouse',x:-8,z:-8,a:.5,name:'The ice house',seed:51,open:true},
  {id:'watch',type:'leanto',x:10,z:-6,a:-.5,name:'The watch',seed:52,open:true}
 ],
 props:[
  {id:'fire',type:'fire',x:2,z:2,a:0},
  {id:'barrels',type:'barrels',x:13,z:1,a:.4},
  {id:'crates',type:'crates',x:-13,z:-1,a:.1},
  {id:'table',type:'table',x:6,z:-1,a:.3},
  {id:'landing',type:'jetty',x:0,z:20,to:[0,34]}
 ],
 paths:[[0,18,0,0,1.3],[0,0,-7,-4,1]],
 beasts:[],
 people:[
  {id:'tam',name:'Tam Orchard',sex:'m',age:19,craft:'net boy, sold once',
   looks:'one arm in a sling made of somebody’s flag',temper:'talkative',
   day:[[6,'fire','keeps warm'],[21,'icehouse','sleeps with a chair against the door']],home:'icehouse',
   lines:{
    hello:['You’re from home! You are! You owe my dad an eel trap!','They sold me for nails. I keep coming back to that.'],
    again:['I’m resting the shoulder. Then I’m coming along.'],
    evening:['I can’t do the dark yet. Leave the door, would you?'],
    rain:['In there you couldn’t hear rain. I’d forgotten it had a noise.'],
    winter:['An ice house. In winter. You have to laugh.'],
    known:['Did you tell Annis? I’m one!'],
    trouble:['Behind you! No? Sorry. I do that now.'],
    about:['They keep what they can sell here till a buyer comes. Lungehold knows. It knows the way you know about a bad tooth.']
   }}
 ],
 finds:[
  {id:'ledger',x:6,z:-1,y:.9,label:'Read the slavers’ tally',text:'Nine lines. Each is a height, a weight and a price. There is no column for the name. Whoever kept it has pressed the pen right through the paper at the last line, and left eight crowns lying on it.',give:{gold:8}}
 ],
 jobs:[
  {id:'drift.things',main:1,giver:'drift.court',title:'Household Goods, Slightly Smoked',kind:'rescue',
   offer:'“Salvage is anything with nobody attached to it,” says Pike Summer. “That’s the law in Lungehold. I wrote it. I was younger.”',
   ask:'I am attached to some of it.',
   steps:[
    {do:'ask',who:'drift.market',
     text:'Lew Hart has laid it all out on a blanket, in rows. A kettle. Nine spoons. Three boots, none of them a pair. A midwife’s scissors with A. H. scratched into the handle. “A boat off that iron ship came in for bread. They emptied a house on my counter,” says Lew Hart. “So I gave them bread. What was I to give them, nothing?”',
     log:'Lew Hart in Lungehold bought what was carried out of our houses. Annis’s scissors are there.'},
    {do:'choose',who:'drift.market',label:'Settle with Lew Hart',
     text:'“I’m not a monster,” says Lew Hart. “I’m a shop.”',
     options:[
      {say:'I will buy it back. All of it.',end:'paid',cost:{gold:12},
       then:[{do:'ask',who:'drift.market',give:{gold:3},text:'Lew Hart counts the money, and counts it again, and pushes three crowns back across the blanket without looking at you. “They sold something else here,” says Lew Hart. “Not to me. Down the shore, where the old ice house is. I don’t go that way. Nobody goes that way. That’s how you’ll know it.”',log:'I bought our things back. Follow the eastern fork to the old ice house. They sold somebody there.'}]},
      {say:'You will give it to me, and we will go and see the judge.',end:'judged',
       then:[{do:'ask',who:'drift.court',text:'Pike Summer looks at the scissors for a long time. “I was born in this town with a pair like that,” says the judge, and takes up a pen, and strikes out a line in a very old book. “Now it’s theft. As of today.” The pen stays where it is. “Since you’re here. There is an ice house down the shore with a lock on the outside. I have been careful not to hear about it. Tell me about it.”',log:'Pike Summer changed the law, and our things are ours again. Follow the eastern fork to the ice house for Pike.'}]}
     ]},
    {do:'clear',at:'the-pound',x:2,z:3,who:'Slavers',n:4,grade:2,r:48,
     text:'',log:'The slavers at the ice house will not be counting anybody tonight.'},
    {do:'ask',who:'the-pound.tam',
     text:'“They counted us every evening. Like eggs.” Tam Orchard cannot stop talking, and you do not stop him. “The four the stone liked went up the little stair in the iron ship. Wren, and Marrow the cooper, and both the Tally twins. They got soup! The rest of us went down the big stair every time she landed. Somebody had to row. I can’t row with this shoulder, so they sold me for a barrel of nails.” He thinks about it. “It was a big barrel.”',
     log:'Tam Orchard is free. The stone lit up for four of them: Wren, Marrow the cooper and the Tally twins. They are kept apart from the others. Twenty-two to go.'}
   ],
   afterGrove:tam+'Ask Fara Nine at Lothalen. He kept asking for her.”',
   afterSail:tam+'Take me back to Still Water. I want to sit next to somebody who doesn’t count me.”',
   reward:{gold:20,dressing:2,food:4},after:tam+'You’ll need a sail to catch her now. Osric’s selling one at Still Water.”',next:'still.boat'}
 ]
}
export default [listeningStone,pound]
