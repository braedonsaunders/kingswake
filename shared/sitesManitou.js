import {room,from} from './plan.js'
import {isles} from './manitou.js'
// The Manitou Islands, and what is the matter with them. A burned hotel, five
// holes in a rock, a mine that filled up, and twenty-nine cottages nobody
// stayed in. The lake runs in under all of it.
const {PI,sin,cos}=Math

// --- The inn on the neck of the big island
export const chimneys=[{x:-11.5,z:-15.5,h:10.6},{x:-.6,z:-16.5,h:7.2},{x:12.4,z:-14.5,h:11.8}]
export const stair={x:5.6,z:-11.6,w:1.7,d:7,top:3.6}
export const deck={x:0,z:63,r:11,y:-1.25}
export const walk=[{z0:-4.4,z1:23,y0:.14,y1:-.3},{z0:23,z1:53,y0:-.3,y1:-1.25}]
export const doctor={x:-22.5,z:20.5,y:-.5}
export const box={x:3.6,z:27.2,y:-.75}
export const skiff={x:-14.6,z:66,a:.4}
const seen='isle-lung'
const grand={
 id:'grand',people:'human',name:'The Grand Manitou',kind:'Burned inn',big:true,view:1500,far:'Three chimneys, and no house',tall:13,
 line:'Hot baths. Dancing nightly. No vacancies, and nobody in.',
 rumour:'There are five islands out in the middle that nobody will sleep on. There was an inn there, once. If you go, do not take anything, and do not say anything about it that you would not say to its face.',
 talk:'The islands nobody sleeps on',
 x:25965,z:-3965,y:2.75,yaw:0,r:80,
 shape:[{x:0,z:-14,w:46,d:20,y:2.75,fall:9},{x:-23,z:20,w:13,d:9,y:2.25,fall:6},{x:0,z:62,r:13,y:-2.6,fall:8,mode:'cut'}],
 clear:[{x:0,z:-12,w:44,d:27},{x:0,z:-12,w:62,d:42,lawn:true},{x:0,z:22,w:4,d:48,path:true},{x:0,z:38,w:46,d:24,lawn:true},{x:-23,z:20,w:15,d:11},{x:box.x,z:box.z,r:3},{x:-10,z:19,w:14,d:2,path:true}],
 // A dancing floor is burned on one side only. The rail is good all round.
 floors:[{x:-11.6,z:-14,w:11,d:12.4,y:.35},{x:-11.6,z:-6.6,w:11,d:2.6,y:.35,to:0},{x:stair.x,z:stair.z,w:stair.w,d:stair.d,y:stair.top,to:0},{x:stair.x,z:stair.z-stair.d/2-1,w:2.6,d:2.1,y:stair.top},
  ...walk.map(k=>({x:0,z:(k.z0+k.z1)/2,w:2.6,d:k.z1-k.z0,y:k.y0,to:k.y1})),{x:deck.x,z:deck.z,r:deck.r,y:deck.y}],
 solids:[...chimneys.map(c=>({x:c.x,z:c.z,w:2.5,d:1.7,y:-1,top:c.h})),{x:stair.x,z:stair.z-stair.d/2-1.95,w:2.6,d:.22,y:stair.top,top:stair.top+2.6},
  {ring:deck.r-.1,t:.22,x:deck.x,z:deck.z,y:deck.y-.4,top:deck.y+1,gaps:[[PI,.17]]},{x:0,z:deck.z+7.4,w:3,d:1.5,y:deck.y,top:deck.y+2.2},
  {x:-1.7,z:-9.6,w:2.6,d:.8,y:0,top:1.15},{x:-17.1,z:-17,w:.35,d:7,y:0,top:3},{x:-14.4,z:-20.4,w:5.6,d:.35,y:0,top:3},{x:9,z:-20.4,w:15,d:.5,y:-.5,top:.8},{x:17.1,z:-14,w:.5,d:12,y:-.5,top:.7},
  {x:-4.4,z:-12.2,w:.95,d:1.9,a:.5,y:-.5,top:.7},{x:box.x,z:box.z-.9,w:.7,d:.6,y:-2,top:.8},{x:doctor.x+2.6,z:doctor.z-1.3,w:1.5,d:.9,y:-1,top:.4},{x:-27.6,z:17.6,w:2.6,d:3,y:-1,top:.9},{x:-18.2,z:22.4,r:.45,y:-1,top:1}],
 marks:[
  {id:'doctor',x:doctor.x,z:doctor.z,y:doctor.y,reach:3.2,label:'Talk to Dr. Larch',talk:{name:'Dr. Ottoline Larch, who studies noises',nodes:{
   told:{opens:true,need:{open:'told'},text:'“Eleven tents,” says the doctor. “And a man selling pies. Somebody has asked me whether the noise could be put back <i>on</i>, for the children.”<br><br>She looks up at the trees, where there is nothing going over at all.<br><br>“It was the right thing to do. I am almost sure. I do miss them.”',choices:[{say:'Has anything gone wrong lately?',to:'fine'}]},
   fine:{text:'“Not a thing. The heralds all swore there was nothing to be afraid of, and so there is not.” She thinks about that. “I am a scholar, and I should like it noted that I do not care for that sentence.”'},
   kept:{opens:true,need:{open:'kept'},text:'“Did you hear it last night?” The doctor is sitting on a new chair. It is holding. “<i>Glorious.</i> A man in a canoe went by at about forty miles an hour.”<br><br>A heron goes over with half a tree in its beak, and she waves to it.',choices:[{say:'I could do with a stone like that one.',need:{lacks:'holed'},keep:'holed',to:'another'},{say:'And the chair?',to:'chair'}]},
   another:{text:'“They keep on coming up. I have a whole shelf.” She finds you one with a good round hole. “It does nothing. I want to be quite clear about that. Do not put it down.”'},
   chair:{text:'“Day nine,” she says, very quietly, so as not to let it hear.'},
   choose:{opens:true,need:{open:'voices.quiet',flag:seen},text:'“Well? What is down there?”<br><br>You tell her. The sea-cave, and the light coming in, and the chairs.<br><br>“<i>My</i> chairs?”<br><br>“And a rake.”<br><br>“So everything that is ever dropped on these islands goes in at the cracks, and the swell carries it round, and it all ends up in one place.” She is writing as fast as she can. “It is a <i>drain</i>. It has been frightening people for three hundred years and it is a drain. And the fifth one? The one that says names. Did you find what makes it?”',choices:[{say:'No.',to:'truth'}]},
   truth:{text:'“No,” she says. “Well. Four out of five.” She does not write that down.<br><br>“There is one other thing I want put right. Zeb will have told you the story. That the first people of this lake were chased out here, and hid, and starved, and that it is them down the hole. So I went and asked them.”<br><br>“They <i>were</i> driven off the lake. There was a war, and that was real enough. They went north, to a bigger one, and they lived, and in twenty years they came home. They are over on the north shore. They gave me tea. They would quite like people to stop burying them.”<br><br>She shuts the book. “It was never anybody’s ghost. It was only ever the lake, breathing.”',choices:[{say:'So now you write it up.',to:'now'}]},
   now:{text:'“So now I write it up. And on the day that I do, somebody will start to build an inn.”<br><br>A heron goes over, slow as a barn door, with a stick. She watches it as far as the trees. There must be a hundred of them in there.<br><br>“Do you know why they are all here? Because nobody has dared to come and bother them. Not in all that time.” She looks at the paper, and at the stove. “I have the best thing I ever wrote, and I do not know what to do with it. You climbed down the hole. You say.”',choices:[
    {say:'Put the voices back. Let people be afraid of it.',open:'kept',keep:'holed',marks:30,sound:'match',tells:'The voices are back in the Speaking Holes. $ and the doctor did it, and nobody is to know',to:'keep'},
    {say:'Send it in. People ought to know.',open:'told',give:{gold:120},marks:10,sound:'page',tells:'The Society has read Dr. Larch’s report aloud. The Manitou Islands are perfectly ordinary, thanks to $',to:'tell'},
    {say:'I want to think about it.',end:true}]},
   keep:{text:'“<i>Good</i>,” says the doctor, straight away, and puts eleven pages in the stove. “Nobody can say it was not a proper experiment. Zeb can see to the organ. I shall go and take the grease off that hinge myself, as soon as I can walk.” She stops. “We might do something about the groan, while we are at it. I always thought it was a little flat.”<br><br>Then she looks for something in her coat, and it is a stone, with a hole worn right through. “It came up the fifth one this morning. It is a perfectly ordinary stone, and I should keep it on you.”'},
   tell:{text:'“Yes.” She folds it into an envelope before she can change her mind. “Yes. They ought to. The Society pays for this sort of thing, and half of that is yours.”<br><br>She holds on to the envelope for a while.<br><br>“I shall put in a paragraph about the herons.”'},
   quiet:{opens:true,need:{open:'voices.quiet'},text:'“Listen!”<br><br>You listen. There is some wind, and a fly.<br><br>“<i>Exactly.</i> Nobody alive has heard that before.” She has tried to stand up, and has sat down again. “Go and look! The big one, in the middle. If there is no air coming up it you could climb down, there must be a sort of a room. I would go myself.” She knocks on the plaster.'},
   some:{opens:true,need:{flag:'isle-asked'},text:'“Well?” The doctor has her pencil ready. She has several. The islands keep taking them. “What did they say to you?”',choices:[
    {say:'One of them is only a kettle.',need:{flag:'isle-kettle'},to:'kettle'},
    {say:'There is a waltz in one. Three bars, over and over.',need:{flag:'isle-fiddler',not:'grand.organ'},to:'fiddler'},
    {say:'One of them groans, like an old man getting up.',need:{flag:'isle-oldman',not:'lots.hinge'},to:'oldman'},
    {say:'Something is knocking. Once, and then twice.',need:{flag:'isle-miner',not:'crater.pump'},to:'miner'},
    {say:'The fifth one said my name.',need:{flag:'isle-caller'},to:'caller'},
    {say:'Where are the holes, again?',to:'where'},{say:'Can I see the tally?',to:'tally'}]},
   where:{text:'“Along the shore to the east, as far as it goes, and up on the crag. You cannot miss it. It is the one going <i>hoo</i>.”'},
   kettle:{text:'“Swell, going in and out under a ledge. I could have told you that one from here.” She puts a tick. “You cannot stop a lake, and there is no need to. That is one.”'},
   fiddler:{text:'“A <i>waltz</i>.” The doctor takes hold of the big brass horn and turns it all the way round, until it is pointing at the end of the boardwalk. “They never took the organ out. It is still there under the dancing floor, and the lake is still turning the handle.”'},
   oldman:{text:'“Wood,” she says at once. “A big door, on a hinge that wants grease. Was that the hole on the south-east side? Then it will be Calder Island, across the water. There were cottages, and they had a boathouse.” She taps her teeth with the pencil. “You will want something to put on it. Cottagers never have any. Miners do.”'},
   miner:{text:'“One, and then two.” She stops writing. “That is a mine signal. <i>Lower away.</i> There has been nobody down there for sixty years.” She starts writing again. “Newman Island, a mile and a half to the south. Go and see what is doing the asking. And do look where you put your feet, because the middle of it fell in.”'},
   caller:{text:'“No, it did not,” says the doctor, and writes it down. “A narrow throat, and a bit of wind, and your ears do the rest. People will hear their own names in anything.”<br><br>She looks at what she has written.<br><br>“How did it <i>say</i> it?”<br><br>You tell her. She shuts the book, and puts another book on top.'},
   first:{text:'“Do not sit on that!”<br><br>It falls over. You had not touched it. “That is the fourth one,” says the woman on the crate. One of her legs is in plaster from the knee to the toes, and somebody has drawn a heron on it. “Chairs. I am down to furniture that is already a box. Ottoline Larch. <i>Doctor.</i> I study noises.”<br><br>A long way under the ground, something groans.<br><br>“That one,” says Dr. Larch. “Among others.”',choices:[{say:'What was that?',to:'noises'},{say:'What happened to your leg?',to:'leg'},{say:'Is this place cursed?',to:'cursed'},{say:'What was all this?',to:'hotel'}]},
   leg:{text:'“I trod on a rake. On Tuesday. It came up and hit me, and I fell down the bank.” She thinks about it. “It was not my rake. I did not bring a rake.”',choices:[{say:'What are the noises?',to:'noises'}]},
   noises:{text:'“Everybody on this lake can tell you about them, and not one of them has ever walked up and put an ear to it. There is a crag, at the far end of the shore. The throat of a very old volcano, with the soft parts washed out of it. Five holes. Five voices.” She looks at the plaster. “I was going to go up there on Wednesday.”',choices:[{say:'What do you think it is?',to:'think'},{say:'I will go and listen for you.',flag:'isle-asked',to:'go'}]},
   think:{text:'“I think rock carries a sound the way a pipe does. Something makes a perfectly ordinary noise, on one of the other islands perhaps, and it comes up <i>here</i>, with a sheet over its head.” She holds up five fingers. “So there are five ordinary things. Find them, and stop them, and it will stop. And I shall write it down, and everybody will be very slightly less silly. That is all that anyone in my line can hope for.”',choices:[{say:'I will go and listen for you.',flag:'isle-asked',to:'go'}]},
   go:{text:'“Stand at each hole until you are <i>sure</i>. Then come and tell me, or go and find what it is, if you think you know.” She gives you a pencil. It has already gone. “And do not take anything from here. I do not believe a word of it. But do not take anything.”'},
   cursed:{text:'“Certainly not.” She says it quickly, and puts a hand on the crate, which is wood. “There was an inn, and it burned. There was a mine, and it filled with water. Somebody sold twenty-nine cottages, and nobody stayed. If people try things, for long enough, then some of them go wrong. That is not a curse. It is <i>arithmetic</i>.”<br><br>Overhead a raven says something short.<br><br>“I keep a tally.”',choices:[{say:'Can I see the tally?',to:'tally'},{say:'What are the noises?',to:'noises'}]},
   tally:{text:'It is a board, with chalk on it. DAYS SINCE ANYTHING HAPPENED. There is a nought. It has been wiped and written again so many times that the board has a dent in it.<br><br>“It was a one, once,” says the doctor. “I got very excited, and fell in the fire.”'},
   hotel:{text:'“The Grand Manitou. Hot baths, and dancing. Forty beds, and a floor built out over the water so that you could waltz above the pickerel. I believe it lasted about as long as the paint took to dry. It burned down one night and nobody built it up again.” She looks round at the chimneys. “If you go up the stairs, do knock.”',choices:[{say:'What are the noises?',to:'noises'}]}
  }}},
  {id:'boatman',x:skiff.x+4.7,z:skiff.z-.4,y:deck.y,reach:3,label:'Talk to the man in the boat',talk:{name:'Zeb, who is not on the island',nodes:{
   told:{opens:true,need:{open:'told'},text:'“I came ashore,” says Zeb. He is still in the boat. “On Thursday. Both feet. I was there for the whole of a pie.” He looks at the island for a while. “It was all right. I thought that it would be <i>more</i> than that.”'},
   kept:{opens:true,need:{open:'kept'},text:'“I do the organ,” he says, out of the side of his mouth. “Mondays and Fridays. I don’t get out of the boat. I use a <i>stick</i>.” He sits up straighter. “My cousin says I’ve changed.”'},
   quiet:{opens:true,need:{open:'voices.quiet'},text:'“It’s stopped,” says Zeb. “I don’t like it. I’ve not slept. You get used to a thing, and then it’s not there, and what you hear instead is what it was <i>covering up</i>.”'},
   first:{text:'“I am not on the island,” says the man in the boat, before you can say anything. “I want that to be clear. There’s a foot and a half of water under me. I measured it.”',choices:[{say:'Why will you not land?',to:'why'},{say:'What is the story, then?',to:'story'},{say:'Are there rules?',to:'rules'},{say:'What is in the basket?',to:'basket'}]},
   why:{text:'“My cousin landed. Five minutes, to look at a bird. His roof came in. They fixed the roof, and his boat went down. Then his wife ran off with the man who fixed the roof.” He shakes his head slowly. “He says it was a <i>very</i> good bird.”',choices:[{say:'What is the story?',to:'story'}]},
   story:{text:'“What I was always told is that the first people of the lake got chased out here, in a war, by some others. And they hid. And the others sat all round in their canoes, and waited, and nobody came off again.” He looks down at the water. “And that’s them, down the holes. That’s how I was told it. You’d want to ask the doctor if it’s so. She went and <i>asked</i> somebody. I would never have thought of that.”'},
   rules:{text:'“Three. Don’t take anything. Don’t speak ill of it. And don’t stop the night.” He counts them again, on the other hand, to be safe. “If you’ve done the first one there’s a box, by the boardwalk. Put it back in there, and say sorry. I’d say sorry to the box as well.”'},
   basket:{text:'“Pickerel sandwiches.” He holds one out to you at the full stretch of his arm, so that no part of him goes over the rail. “I’ve never lost one yet. That’s because I eat them <i>here</i>.”',choices:[{say:'Have a sandwich.',heal:20,sound:'food',to:'ate'},{say:'Are there rules?',to:'rules'}]},
   ate:{text:'It is a very good sandwich. A raven on the rail watches all of it go.'}
  }}},
  {id:'returns',x:box.x,z:box.z,y:box.y,reach:2.6,label:'Look in the box marked RETURNS',returns:true,read:['Returns','It is full of stones, and spoons, and other people’s handwriting.<br><br><i>I took one (1) pebble. Since then, the roof, and the other roof. Here is the pebble.</i><br><br><i>Please find enclosed: spoon.</i><br><br><i>It was my brother who took it but he can’t write at the moment because of his hands.</i><br><br><i>Sorry.</i> &nbsp; <i>Sorry.</i> &nbsp; <i>SORRY.</i><br><br><i>This isn’t from your island at all, but I want to be rid of it and you seem to know about these things.</i>']},
  {id:'bell',x:-1.7,z:-8.2,y:0,reach:1.9,label:'Ring for service',count:9999,sound:'bell-ship'},
  {id:'cashbox',x:-1.7,z:-11,y:0,reach:1.7,label:'Take the inn’s cash box',once:true,taken:true,empty:'There is a clean square in the ash, where a box was',prize:'the cash box of the Grand Manitou. It was still locked',give:{gold:60},keep:'cashbox'},
  {id:'room12',x:stair.x,z:stair.z-stair.d/2-1.1,y:stair.top,reach:1.7,label:'Knock on the door of Room 12',steps:9,sound:'knock'},
  {id:'register',x:-13.4,z:-12.8,y:.35,reach:2,label:'Read the inn register',read:['The Grand Manitou. Guests','The first page is full of names, in good ink.<br><br><i>Remarks: Delightful. Remarks: Most delightful. Remarks: There is a noise.</i><br><br>On the second page there are only four.<br><br><i>Remarks: I was told that the noise was the pipes. I was in the bath at the time and it told me my name.</i><br><br>On the third page there is one, and it is the manager’s.<br><br><i>Remarks: Have moved into 12, as nobody will stay in it. Perfectly quiet. Will write again tomorrow.</i>']},
  {id:'organ',x:0,z:deck.z+5.9,y:deck.y,reach:2.4,label:'Lift the hatch and take the handle out of the organ',when:s=>!s.open['grand.organ'],needs:'isle-fiddler',shut:'Something under the floor is playing three bars of a waltz, over and over. Somebody ought to find out where that goes before it is stopped. The doctor in the camp might know',opens:'organ',sound:'stone',tell:'Three bars, and the beginning of a fourth. It never got as far as that before'}
 ]
}

// --- The five holes at the end of the east shore
const hole=(id,name,a,r,sound)=>({id,name,x:5.7*sin(a),z:5.7*cos(a),a,r,sound})
export const holes=[hole('miner','The Miner',-.55,.62,'isle-miner'),hole('oldman','The Old Man',.85,.8,'isle-oldman'),hole('kettle','The Kettle',1.95,.55,'isle-kettle'),hole('fiddler','The Fiddler',-1.8,.6,'isle-fiddler'),hole('caller','The Caller',-2.72,.42,'isle-caller')]
export const top=10.9,lung={r:7.5,y:1.2,h:9.2},tide={x:.6,z:3.5,r:2.5}
const hear={
 miner:['The Miner','A knock. Then nothing, for so long that you start to breathe again. Then two, close together.<br><br>It is iron on wood, a long way to the <b>south</b>, and it is waiting for somebody to answer.','Nothing. Nobody is asking to be let down.'],
 oldman:['The Old Man','A groan, as if somebody enormous were getting up out of a chair and had thought better of it. You can smell old wood, and boats.<br><br>It comes in from the <b>south-east</b>, under the water.','Nothing. He has got up, or else he has sat down.'],
 kettle:['The Kettle','A gulp, and a breath, and a long wet gurgle. It goes in time with the swell on the rocks below you, because it <i>is</i> the swell on the rocks below you.<br><br>You feel rather better about the others.','It gurgles. It always will. It is only the lake.'],
 fiddler:['The Fiddler','Three bars of a waltz, very wet. Then the same three bars. Whoever is playing has never got as far as the fourth.<br><br>It comes from the <b>west</b>, along the shore, where the inn was.','Nothing. Somewhere, somebody has finally been allowed to sit down.'],
 caller:['The Caller','This is the smallest one. Nothing comes out of it at all, for some time.<br><br>Then it says your name.<br><br>It says it the way that you are called in to supper.','It is very quiet. You have the feeling that it is being polite.']
}
const voices={
 id:'voices',people:'krell',name:'The Speaking Holes',kind:'Throat of a volcano',big:true,view:1500,far:'Steam, from a bare rock with nobody on it',tall:14,
 line:'Five holes. Five voices. Somebody has been trying to get your attention.',
 rumour:'There is a rock at the end of Great Manitou with holes in it that talk. My uncle rowed past it once. He rowed past it <i>very</i> well.',
 talk:'The rock that talks',
 x:26182,z:-3820,y:0,yaw:0,r:48,
 shape:[{x:0,z:0,r:13.2,y:10.5,fall:7.5,mode:'raise'},{x:0,z:-30,w:5,d:34,y:8.9,slope:.1,fall:9,mode:'raise'},{x:0,z:0,r:lung.r+1.3,y:lung.y,fall:1.1},{x:tide.x,z:tide.z,r:tide.r-.8,y:-1.9,fall:1.7}],
 clear:[{x:0,z:0,r:17},{x:0,z:-30,w:3.2,d:40,path:true},{x:0,z:0,r:25,lawn:true}],
 rooms:[{x:0,z:0,w:16,d:16,y0:-3,y1:10.2}],
 floors:[{x:0,z:0,r:10.6,y:top}],
 solids:[...holes.map(h=>({x:h.x,z:h.z,r:h.r+.16,y:top-.3,top:top+.7})),{x:0,z:0,r:1.75,y:top-.3,top:top+.8},{ring:lung.r+.3,t:1.1,x:0,z:0,y:-3,top:9.6}],
 marks:[
  ...holes.map(h=>({id:h.id,x:h.x,z:h.z,y:top,reach:2.1,label:'Listen to '+h.name,hear:hear[h.id],flag:'isle-'+h.id,sound:h.sound,hush:h.id==='kettle'||h.id==='caller'?null:({miner:'crater.pump',oldman:'lots.hinge',fiddler:'grand.organ'})[h.id]})),
  {id:'throat',x:0,z:0,y:top,reach:2.9,label:'Climb down the Throat',go:{x:0,z:-3.4,y:lung.y+.05,yaw:PI},after:['quiet'],shut:'It breathes out, all at once, and very nearly has you off your feet. Nobody is going down there while that is going on',flag:'isle-down',sound:'rope'},
  {id:'out',x:0,z:-1.9,y:lung.y,reach:1.9,label:'Climb out',go:{x:0,z:-2.7,y:top+.02,yaw:0},sound:'rope'},
  {id:'lost',x:-3.9,z:1.4,y:lung.y,reach:2.6,label:'Look for anything of yours',lost:true},
  {id:'crack',x:5.1,z:-2.6,y:lung.y,reach:2.3,label:'Listen at the crack in the wall',hear:['Lower down','There is a crack here, no wider than a hand, and it goes on down. This is where the fifth one comes from.<br><br>You wait. You can hear water, and under that some more water.<br><br>And then, very close, and as if it were trying not to startle you: your name.<br><br>There is nothing in the crack. You put your arm in as far as the shoulder, which was brave.'],flag:seen,sound:'isle-name'}
 ]
}

// --- The mine on Newman Island that filled up
const pit={r:8,fall:6,y:-7.5}
export const pump={x:1.5,z:2.6},shed={x:-21,z:9,a:.35,w:4.4,d:3.6,y:.12,top:2.6,doors:[{side:'f',at:.4,w:1.2}]}
const S=room(shed)
const crater={
 id:'crater',people:'dwarf',name:'Number One Shaft',kind:'Drowned mine',view:1300,far:'A headframe, leaning over a hole',tall:15,
 line:'They went down four hundred feet to see what was there. Then the lake came to see what they were doing.',
 rumour:'There was a mine on one of the Manitous. They never took a single load out of it. It fell in on a Sunday, with everybody at dinner, and that is the only luck anybody ever had out there.',
 talk:'The mine that never opened',
 x:25440,z:-1350,y:4.1,yaw:0,r:40,
 shape:[{x:0,z:0,r:26,y:4.1,fall:6},{x:0,z:0,r:pit.r,y:pit.y,fall:pit.fall},{x:-10.4,z:-9.5,w:2.6,d:19,y:.7,slope:-.36,fall:1.6},S.cut],
 clear:[{x:0,z:0,r:17},{x:-14,z:6,w:24,d:18},{x:18,z:-6,w:16,d:16},{x:0,z:0,r:30,lawn:true},{x:0,z:22,w:2.4,d:26,path:true}],
 rooms:[{x:shed.x,z:shed.z,a:shed.a,w:shed.w-.3,d:shed.d-.3,y0:-.2,y1:3.2}],
 floors:[S.floor,{...from(shed,.4,shed.d/2+.7),a:shed.a,w:1.5,d:1.5,y:.12,to:0},{x:pump.x,z:10,w:1.15,d:12.4,y:.42},{x:pump.x,z:pump.z,w:3.6,d:3.6,y:.42}],
 solids:[...S.solids,{x:pump.x,z:pump.z-.5,r:.3,y:-9,top:4},{x:5.4,z:-15,w:.6,d:.6,y:-1,top:9},{x:-1.6,z:-15.4,w:.6,d:.6,y:-1,top:9},{x:17,z:-9,r:2,y:-1,top:4},{x:21.5,z:-6.4,r:2,y:-1,top:4},{x:17.6,z:4.6,w:1.2,d:4.8,a:-.3,y:-1,top:1.5},{x:21,z:5.6,w:1.2,d:4.8,a:-.3,y:-1,top:1.5}],
 marks:[
  {id:'pump',x:pump.x,z:pump.z+.5,y:.42,reach:2,label:'Knock the pin out of the pump rod',when:s=>!s.open['crater.pump'],needs:'isle-miner',shut:'A pump rod, going up and down with the swell. One. And then two. Somebody ought to find out who can hear it before it is stopped. There is a doctor on the big island who might know',opens:'pump',sound:'metal',tell:'The rod drops away into the dark, and it is a long time before you hear the end of it. Nobody is asking to be let down any more'},
  {id:'grease',...from(shed,-1.3,-.9),y:shed.y,reach:1.9,label:'Take a pot of grease',when:s=>!s.found['crater.grease'],once:true,prize:'a pot of axle grease, half full. It says PROPERTY OF THE COMPANY',sound:'clatter'},
  {id:'tags',...from(shed,1.2,-1.1),y:shed.y,reach:1.9,label:'Look at the shift board',read:['Shift board','Two rows of hooks, IN and OUT, and thirty-one brass tags with a number on each.<br><br>All thirty-one of them are on the side marked OUT.<br><br>Somebody has chalked under it: <i>ALL UP. ALL HERE. COUNTED TWICE.</i> And below that, in different writing: <i>She can have it.</i>']},
  {id:'ticker',...from(shed,-.1,-1.2),y:shed.y,reach:1.5,label:'Look at the ticking box',read:['A wooden box','It has a brass dial, and a needle, and it ticks. Not like a clock. It ticks the way that rain starts.<br><br>You carry it to the door, and it ticks faster. You hold it over the rack of yellow stones, and it stops ticking and <i>purrs</i>.<br><br>On the lid, in pencil: <i>If it does this, do not put any in your pocket. I mean you, Walter.</i>']},
  {id:'stone',x:19.3,z:5.2,y:0,reach:2.2,label:'Take one of the yellow stones',once:true,taken:true,empty:'There is an empty place in the rack, and it is still warm',prize:'a yellow stone. It is warm, and it was dark in there, and you could see it anyway',keep:'yellow',marks:12},
  {id:'pay',deep:true,x:3.4,z:-3.2,y:-11.4,reach:4.4,label:'Open the company strongbox',once:true,empty:'Payday has been and gone',prize:'the last payroll of the Number One Shaft. Nobody had come back for it',give:{gold:46,ore:6},marks:10}
 ]
}

// --- Twenty-nine cottages on Calder Island
export const cabin={x:-22,z:-13,a:.08,w:6.4,d:5,y:.4,top:2.6,doors:[{side:'f',at:-1.2,w:1.15}]}
export const house={x:-4.6,z:25.5,w:7.4,d:9.4,y:-.85}
export const frame={x:24,z:-10,a:-.14,w:7,d:5.4}
const C=room(cabin),H=house
const lots={
 id:'lots',people:'human',name:'Calder Island Estates',kind:'Twenty-nine cottages',view:1100,far:'A row of numbered stakes, and one roof',tall:8,
 line:'Every lot was sold. Then every lot was sold again.',
 rumour:'Somebody sold cottages on one of the Manitous. Twenty-nine of them, in one summer. By the fall you could have had the lot for a sandwich.',
 talk:'Twenty-nine cottages',
 x:26900,z:-2893,y:2.4,yaw:0,r:62,
 shape:[{x:-22,z:-13,w:9,d:8,y:2.7,fall:6},{x:2,z:-13,w:8,d:7,y:2.45,fall:6},{x:24,z:-10,w:9,d:8,y:2.5,fall:6},{x:H.x,z:H.z+3,w:9,d:10,y:-1.7,fall:4,mode:'cut'},C.cut],
 clear:[{x:-22,z:-13,w:10,d:9},{x:2,z:-13,w:8,d:7},{x:24,z:-10,w:10,d:9},{x:0,z:-3,w:86,d:2.4,path:true},{x:0,z:-7,w:92,d:26,lawn:true},{x:-4.6,z:12,w:2.2,d:26,path:true},{x:H.x,z:H.z,w:11,d:13},{x:8,z:15,r:3}],
 rooms:[{x:C.dark.x,z:C.dark.z,a:cabin.a,w:cabin.w-.3,d:cabin.d-.3,y0:.2,y1:3.4},{x:H.x,z:H.z,w:H.w-.3,d:H.d-.4,y0:-3,y1:2.8}],
 floors:[C.floor,{...from(cabin,0,cabin.d/2+.75),a:cabin.a,w:cabin.w,d:1.6,y:.4},{...from(cabin,-1.2,cabin.d/2+2),a:cabin.a,w:1.6,d:1.1,y:.4,to:.05},
  {x:H.x-2.7,z:H.z,w:1.9,d:H.d,y:H.y},{x:H.x+2.9,z:H.z,w:1.5,d:H.d,y:H.y},{x:H.x,z:H.z-H.d/2+.8,w:H.w,d:1.7,y:H.y},{x:H.x,z:H.z-H.d/2-2.6,w:2,d:5.4,y:.05,to:H.y}],
 solids:[...C.solids,...[-1,1].map(f=>({x:H.x+f*H.w/2,z:H.z,w:.25,d:H.d,y:H.y-2,top:H.y+3.4})),{x:H.x-2.35,z:H.z-H.d/2,w:2.7,d:.25,y:H.y-2,top:H.y+3.4},{x:H.x+2.35,z:H.z-H.d/2,w:2.7,d:.25,y:H.y-2,top:H.y+3.4},
  {...from(cabin,1.2,-.3),a:cabin.a,w:1.5,d:1,y:0,top:1.2},{...from(cabin,-2.4,-1.5),a:cabin.a,w:1,d:1.9,y:0,top:1.1},{...from(cabin,2.75,-1.2),a:cabin.a,w:.7,d:1.2,y:0,top:3},{x:2,z:-15,w:1.7,d:1.3,y:-1,top:5.4},...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,c])=>({...from(frame,a*3.4,c*2.6),r:.12,y:-1,top:3})),{...from(frame,.6,-.4),r:.28,y:-1,top:6}],
 marks:[
  {id:'hinge',x:H.x-2.7,z:H.z+3.6,y:H.y,reach:2,label:'Grease the hinge',when:s=>!s.open['lots.hinge'],after:['crater.grease'],shut:'The door swings, and the hinge groans at you, all the way down to your boots. It wants grease. There is none in here',opens:'hinge',sound:'creak',tell:'You put on all the grease there is. The door swings out, and back, and does not say one word about it'},
  {id:'book',...from(cabin,1.2,.55),y:cabin.y,reach:1.8,label:'Read the visitors’ book',read:['Visitors’ book','<i>Lovely spot! The Averys, Lot 3.</i><br><i>Lovely spot. Has anybody seen our kettle? The Averys.</i><br><i>It is up a tree. Lot 5.</i><br><i>Which tree?</i><br><i>There is something in the privy. Lot 9.</i><br><i>The privy has gone. Lot 9.</i><br><i>For sale: Lots 3, 5 and 9.</i><br><i>Have bought Lots 3, 5 and 9! Delighted!! H. Ludlow.</i><br><i>For sale: Lots 3, 5 and 9. Also a kettle. H. Ludlow.</i>']},
  {id:'table',...from(cabin,.1,-.6),y:cabin.y,reach:1.5,label:'Look at the table',read:['Supper for two','Two plates, two knives, two forks, and a candle that nobody lit. The bread is a stone, and somebody has buttered it.<br><br>Both of the chairs are pushed back. One is lying down.<br><br>Under the window is written, very small, in pencil: <i>it said both our names</i>']},
  {id:'knob',x:4.6,z:-10.6,y:0,reach:2,label:'Take the door knob',once:true,taken:true,empty:'A door, lying on its back in the grass, with nothing to open it by',prize:'the brass knob of Lot Twelve. It turned, just as you got hold of it',keep:'knob',marks:12},
  {id:'sale',x:8,z:15,y:-.6,reach:2.4,label:'Read the sign',read:['Calder Island Estates','<b>29 LOTS. ONLY <s>TWENTY</s> <s>NINE</s> 29 LEFT.</b><br><br>Sun! Sand! Silence!<br><br>Somebody has crossed out <i>Silence</i>, and written it in again, and crossed it out.']}
 ]
}

// --- What it says on every one of them
const notices=isles.map(o=>({id:'notice-'+o.id,name:'Notice',kind:'Notice',build:'notice',secret:true,isle:o.id,view:320,x:o.board[0],z:o.board[1],y:o.board[2],yaw:o.board[3],r:5,tall:3,talk:'A notice',line:'',far:'A board on a post',
 clear:[{x:0,z:0,r:1.2},{x:0,z:2.6,r:3,lawn:true}],floors:[],solids:[{x:0,z:0,w:1.9,d:.24,y:-1,top:2.4}],
 marks:[{id:'board',x:0,z:.9,y:0,reach:2.6,label:'Read the notice',read:['Notice','<b>PERSONS ARE ADVISED NOT TO LAND ON, CAMP ON, BUILD ON, OR SPEAK ILL OF THESE ISLANDS.</b><br><br>By Order.<br><br>'+o.pencil]}]}))
export const manitou=[grand,voices,crater,lots,...notices]
