import {float,snag,ridgeLamp} from '../corkLine.js'
// The terrace above the Cut. The two landings start where the bank drops
// through a metre. Leave the west side of the long one clear to look up-lake.
export default [{
 id:'corkwater',name:'Corkwater',kind:'Fishing village',size:'cluster',on:'shore',
 x:-35144,z:5006,yaw:17*Math.PI/16,r:68,view:660,detail:315,fixed:true,frontage:true,
 text:'Three houses, two landings and one great net. The corks are cut nearly through, every one on the same side.',
 open:[{x0:0,z0:9,x1:0,z1:25,r:6},{x0:10,z0:7,x1:10,z1:21,r:5}],
 buildings:[
  {id:'firth',type:'house',paint:0x984336,name:'Firth House',x:-12,z:-9,a:.35,seed:273,open:true},
  {id:'bell',type:'house',paint:0xa9a194,name:'The Blue Door',x:1,z:-13,a:-.12,seed:182,open:true},
  {id:'roan',type:'cabin',name:'Roan’s',x:15,z:-11.5,a:-.99,seed:344,open:true},
  {id:'smoker',type:'smokehouse',name:'The Split Herring',x:-18,z:1,a:1.36,seed:77,open:true},
  {id:'loft',type:'netshed',name:'The Net Loft',x:-11,z:7,a:1.22,seed:411,open:true},
  {id:'broth',type:'cookhouse',paint:0x5f7785,name:'The All Night Kettle',x:13,z:-1.4,a:-1.24,seed:125,open:true},
  {id:'privy',type:'privy',x:21,z:-13,a:-1,seed:34}
 ],
 props:[
  {id:'line',type:'jetty',x:0,z:18,to:[0,45],w:3.35},
  {id:'short',type:'jetty',x:10,z:14,to:[10,28],w:2.4},
  {id:'tender',type:'rowboat',x:12.24,z:23,a:.04},
  {id:'double',type:'rowboat',x:-2.81,z:37.2,a:-.06},
  {id:'birch',type:'canoe',x:-5.6,z:15,a:.98},
  {id:'tear',type:'nets',torn:true,x:-4.35,z:10.2,a:.38},
  {id:'tail',type:'nets',x:-5.55,z:5.25,a:1.43},
  {id:'lakefish',type:'fishrack',x:-11.2,z:1.4,a:-.12},
  {id:'perch',type:'fishrack',x:-8.1,z:1.7,a:-.12},
  {id:'salt',type:'barrels',x:-14.5,z:-1.8,a:.03},
  {id:'alder',type:'woodpile',x:-21.1,z:1,a:1.53},
  {id:'pot',type:'fire',x:3.3,z:3.1,a:.1},
  {id:'supper',type:'table',x:4.3,z:-1.45,a:-.28},
  {id:'seat',type:'bench',x:6.35,z:5.08,a:-1.97},
  {id:'lamp',type:'lantern',x:1.85,z:10.7},
  {id:'wick',type:'lantern',x:-5.2,z:-3.9},
  {id:'pump',type:'pump',x:6.2,z:-6.2,a:-.4},
  {id:'greens',type:'garden',x:9.5,z:-14.45,a:.04},
  {id:'shirts',type:'washing',x:-6.4,z:-14.25,a:.39},
  {id:'bolts',type:'stump',x:-18.3,z:-5},
  {id:'pitch',type:'pitchpot',x:-8.4,z:11.1}
 ],
 paths:[[0,-8,0,18,2.05],[-15,1,0,-2,1.65],[-10,-5,-5,-1,1.25],[0,-2,9,-6,1.47],[0,1,8,1,1.75],
  [-8,8,0,7,1.5],[0,8,9,11,1.4],[8,3,7,9,1.48],[7,9,10,14,1.64],[-1,13,-6,13,1.15]],
 beasts:[{kind:'dog',name:'Gravy',x:-2.4,z:14.7,n:1},{kind:'hen',x:-14,z:-15,n:4}],
 finds:[
  {id:'bowl',x:4.3,z:-1.45,on:'supper',y:.8,model:'basket',cover:0x8fa6ae,label:'Lift the blue napkin',
   text:'Two little loaves with a thumb pressed deep in each one. Just enough room for the butter.',give:{bannock:2}}
 ],
 people:[
  {id:'sella',name:'Sella Firth',sex:'f',age:45,craft:'owner of the fishing net',temper:'quiet',home:'firth',quiet:true,
   day:[[5,'loft','sorts needles'],[7,'line','follows the corks'],[16,'tear','mends the net'],[19,'line','follows the corks'],[22,'broth','drinks tea'],[23,'home','rests']],
   lines:{
    questions:[
     ['break','What happened here?',[
     'There was a hill where I hang my nets. I know how that sounds. The cloud lifted off it and I could see the rivets. Iron, every inch. You know the little sigh a coal gives when you sprinkle it last thing at night? Imagine a whole hill doing it.',
     'My teeth went cold. Then a black light came out of the bottom of her. I saw the far side of my hand through it. The Cut went the way ice goes in spring. One little crack by your boot. Then the whole bay gets up.']],
     ['rivets','Who built her?',[
     'I’ve never seen anything like it. But I know a dwarven rivet. See the three little dents round the head? There’s one in the leg of our stove. I could see them on her belly from down here.']],
     ['soldiers','Who did it?',[
     'Two doors opened underneath her. Down came a boat full of soldiers. Then two abreast. I counted two dozen. There were more coming when we went under here.',
     'Someone rang the all-clear. With the boats still coming. One in a grey hood came along these boards. I knew where his feet were. The nails went white with frost.']],
     ['chain','Did they come back?',[
     'Before sundown. We were still under here. My boy had his nose in a knot hole. He said, ‘Mam, they’re towing a chain.’ Then he said, ‘It’s on their hands.’',
     'They went up those ramps in pairs. One little girl turned at the top. She’d seen his eye in the hole. She put a finger to her lips.']],
     ['east','Which way did they go?',[
     'East. The ramps came up, and she rose over the trees. See that bit of cork against the post? I watched to see how far the wash would take it. It never even turned over.']]
    ],
    hello:['Give it a moment. There’s a bubble coming all the way along under these boards.','You came through the Cut. I’ve been looking up there so long I know the trees apart.'],
    again:['There. It broke. Now I can listen.'],
    evening:['We used to hang our lamps as high as we could reach.'],rain:['Every drop makes a little crown. See?'],
    about:['The three houses own that net between us. If we fall out, we still have to sit down and mend it together.']
   }},
  {id:'nev',name:'Nev Firth',sex:'m',age:17,as:'lad',size:.98,hat:{name:'felt',tint:0x713226},craft:'bow oar',home:'firth',
   day:[[5,'short','hauls a line'],[9,'birch','mends the seam'],[14,'line','watches the shallows'],[19,'seat','eats supper'],[21,'home','rests']],
   lines:{
    hello:['If you find a bit of rope with a loop made big enough for a thumb, that’s mine.','I had it twice round my wrist. I had to take it off.'],
    again:['There’s a hole in the boards about the size of my eye.'],evening:['She saw me. I know she did.'],
    about:['I can row all the way to Still Water without changing hands. Mam says that explains the bend in me.']
   }},
  {id:'min',name:'Min Firth',sex:'f',age:8,craft:'cork cutter',home:'firth',
   day:[[7,'supper','eats a crust'],[9,[-2,5],'skips rope'],[13,'loft','sorts corks'],[16,'seat','sits in the sun'],[19,'home','rests']],
   lines:{
    hello:['Put your lips to the little cut. You can breathe right through it. Nev showed me.','I can do twelve skips on my left foot. I can’t do any if you count.'],
    again:['I had his hand. Ask him.'],rain:['It’s fair if I skip indoors. The floor’s lower.'],
    about:['Gravy came in after us and swam round and round, licking our ears. We didn’t dare laugh.']
   }},
  {id:'ida',name:'Ida Bell',sex:'f',age:67,craft:'night cook',home:'broth',
   day:[[2,'broth','stirs the kettle'],[6,'supper','sells bread'],[9,'home','rests'],[17,'broth','cooks supper'],[21,'pot','stirs the broth']],
   trade:{sells:{bannock:2,peasoup:3,oatcakes:2},buys:{fish:4,berries:3}},
   lines:{
    hello:['Thin end of the pot or thick? I’ve only got the one ladle.','If it’s sleep you want, you can try the settle. Lift the dog off first.'],
    again:['It’s tomorrow’s soup already.'],evening:['I keep a pot on all night now. Nobody wants to be first to put the light out.'],
    about:['I put my hand over the dog’s mouth. He put his paw over mine.']
   }},
  {id:'jory',name:'Jory Bell',sex:'m',age:39,craft:'net mender',home:'bell',
   day:[[6,'tail','mends a net'],[10,'tear','stitches a mesh'],[15,'loft','sorts twine'],[17,'tail','mends the net'],[20,'pot','drinks tea'],[22,'home','rests']],
   lines:{
    hello:['Take a corner, will you? If I lose this row I shall have to marry it.','Somebody’s been cutting our corks with my best gutting knife.'],
    again:['There’s a whole morning in that much net.'],evening:['Feel the knot with your thumb. That way you can work till the owls go to bed.'],
    about:['The hole’s the shape of a great hook. You can mend a hole. It’s the pull on the rest of it that worries me.']
   }},
  {id:'sol',name:'Sol Bell',sex:'m',age:70,craft:'boat carpenter',home:'bell',
   day:[[6,'bolts','splits kindling'],[9,'short','hammers a nail'],[13,'birch','caulks a seam'],[17,'pitch','stirs pitch'],[20,'broth','drinks tea'],[22,'home','rests']],
   lines:{
    hello:['Step over the pale plank. It’s sound enough. I just put some pitch on it.','I can give you three sorts of oar. Heavy, very heavy, and the one my wife uses.'],
    again:['I’ll have that squeak out by spring.'],rain:['She’ll take up. Leave her out in it.'],
    about:['I pulled the old plank up to get the little ones down. I put it back over our heads.']
   }},
  {id:'bee',name:'Bee Bell',sex:'f',age:24,craft:'fishing partner',home:'bell',
   day:[[5,'short','angles for perch'],[8,'lakefish','hangs the catch'],[11,'tail','mends the net'],[16,'short','hauls the line'],[20,'supper','eats supper'],[22,'home','rests']],
   lines:{
    hello:['The little ones go to Ida for the pot. The big ones go to Ida through the back door.','I’ll tell you something odd. No gulls that day.'],
    again:['I can smell the smoke on you already.'],evening:['See that wake? There’s a pike under there about as long as my leg.'],
    about:['One oar came ashore. Thick leather round the loom. A man put his hand there every day.']
   }},
  {id:'dal',name:'Dal Roan',sex:'m',age:52,craft:'fish smoker',home:'roan',
   day:[[5,'smoker','tends the smoke'],[9,'perch','hangs the catch'],[13,'smoker','tends the smoke'],[18,'supper','sells the catch'],[21,'home','rests']],
   trade:{sells:{fish:3,oil:4,peg:2},buys:{wood:3,fish:2}},
   lines:{
    hello:['Alder for the perch. I tried pine once. You could have stuck two boats together with that fish.','Break a bit off the tail before you pay.'],
    again:['You’ll want a rag for your hands.'],evening:['The smoke goes blue when it’s ready.'],
    about:['My fire was out when we came up. The alder hadn’t burned. It was white as bone.']
   }},
  {id:'nan',name:'Nan Roan',sex:'f',age:51,craft:'sail maker',home:'roan',
   day:[[6,'shirts','hangs the wash'],[9,'loft','sews a hem'],[12,'supper','drinks tea'],[14,'tear','mends the net'],[19,'seat','knits a cuff'],[21,'home','rests']],
   lines:{
    hello:['Hold still. Your collar’s turned in.','That little red bow is a piece of my wedding dress. You can see it halfway across the bay.'],
    again:['Got a pin about you?'],rain:['A wet knot remembers how it was tied.'],
    about:['It was the sound of their coats I heard. All that wet cloth, rubbing as they climbed.']
   }},
  {id:'gil',name:'Gil Roan',sex:'m',age:28,craft:'stern oar',home:'roan',
   day:[[5,'short','angles for perch'],[8,'salt','sorts the catch'],[11,'line','angles for pike'],[14,'lakefish','hangs the catch'],[18,'pot','warms his hands'],[21,'short','watches for lights'],[23,'home','rests']],
   lines:{
    hello:['I’ll give you a shove off. Say when.','Pull the left oar a shade harder coming in. There’s a little set towards the short stage.'],
    again:['Give Bee the bow. She can see in the dark.'],evening:['I’m waiting to see the light on the point.'],
    about:['We tied the boats up in pairs. One came back upside down with the other one still tied to it.']
   }}
 ],
 jobs:[{
  id:'corkwater.line',main:1,giver:'sella',title:'The Cork Line',kind:'mystery',
  offer:'“Put your lips to the cut in that cork. You can breathe through it. We had the children up under the planks all day.”',
  ask:'Who cut them?',
  steps:[
   {do:'ask',who:'corkwater.sella',text:'“My Nev cut the corks. A chain off that ship caught the net and took our skiff out with it. He had hold of her painter. He let go.” Sella leans past you. “That’s his cap out there. He said he’d leave it till morning. Will you go out to him? Start at the white float.”',
    log:'Nev went back for the skiff alone. Row beyond the long pier to the white float.'},
   {do:'find',at:'corkwater',afloat:true,...float,r:6,label:'Lift the white float',
    text:'A row of corks stands on end. You lift one and the next one goes under. A boy calls across the water. “Don’t wind it round your hand! Come up on my side.”',
    log:'Follow the sinking corks to Nev at the far end of the net.'},
   {do:'choose',at:'corkwater',afloat:true,...snag,r:6,label:'Take the strain with Nev',
    text:'“I can hold her if you cut.” The iron has bitten through the gunwale. One link bears a little ring with a dot in it. The same mark as the chalk on your door. “Quick. I’m losing her.”',
    options:[
     {say:'Cut the lashing. Let the iron go.',log:'We kept the net whole. The marked link lies under the reef.',end:'The whole net',reward:{fish:4}},
     {say:'Cut through the mesh. Keep the link.',log:'The link in Nev’s net bears the mark from my door. I can show Kit.',end:'The marked link'}
    ]},
   {do:'ask',who:'corkwater.ida',
    text:'“Nine for supper. I’ve got the water.” Ida Bell puts her rod in your hands. “Cast off the long pier. When it pulls, strike. Give him line when he runs. Then wind him in.”',
    log:'Ida needs a fish. Cast off the long pier.',winterLog:'Ida needs a fish. Cast from the long pier into the dark strip of open water.'},
   {do:'ask',who:'corkwater.jory',
    text:'“Feel that. Old cord cuts a float in two.” Jory bends a strip of bark round a cork. “Look for willow by the water. Take a strip from a young branch. Leave the rest of the way round, so it lives.”',
    log:'Gather willow bark for Jory’s float ties. Land a fish for Ida. Either first.'},
   {do:'ask',who:'corkwater.sella',text:'“Take the skiff. I’ve got a pair of oars here to fit her. He let go to take his sister’s hand. I’d like him to hear me say he chose right.”',
    log:'Sella gave me the skiff. Take the Row-Skiff to Haddo.',winterLog:'Sella gave me the skiff. Take the Row-Skiff to Haddo. Keep to dark open water.'}
  ],
  after:'Nev puts the oars in. “East to Still Water. Kit’s the one in the chair by the water.” Sella catches your sleeve. “When you get as far as Haddo, keep off the cliffs. Something up in those trees has learned to sit very still.”',
  next:'haddo.light'
 },{
  id:'haddo.light',main:1,giver:'bee',title:'The Answering Lamp',kind:'mystery',
  offer:'“If a boat is late I put a lamp in my window. Somebody on Haddo used to light one back. Three nights now I’ve had no answer.”',
  ask:'I’ll take a light up.',
  steps:[
   {do:'ask',who:'corkwater.bee',
    text:'“Last night I let my lamp go out.” Bee Bell has a wick laid across her palm. “I thought, well, if he won’t. Then I sat up thinking of the boat between us.” She closes your fingers round it. “South ridge of Haddo. At dusk. If the long shadow moves first, step aside. Put Light on it.”',
    log:'Row past Still Water to Haddo. Land west of the south ridge. Light the lamp at dusk. Cast Light on the long shadow to hold the Borrower.',winterLog:'Follow dark water past Still Water to Haddo. Land west of the south ridge. Light the lamp at dusk. Cast Light on the long shadow to hold the Borrower.'},
   {do:'find',...ridgeLamp,r:3.8,label:'Light the ridge lamp at dusk',
    text:'There is oil in the lamp. The wick is gone. You put in Bee’s and strike a spark. Across the black water a window goes dark. Then bright. Then dark. Then bright.',
    log:'Bee saw the light. I can return at dusk for the Borrower and his Borrowed Step.'}
  ],
  reward:{food:4},after:'The light in the window stays on. West of the island lies Still Water. Kit Gannet keeps the log of every boat that comes in.',next:'still.witness'
 }]
}]
