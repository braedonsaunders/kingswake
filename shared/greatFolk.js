// Who is in the great halls, what they have to say, and the one thing in each
// that is there to be touched. Metres from the middle of the hall, +z to the doors.
// [id, name, figure, dye, x, z, looks at x, z, pose, lines, the rest]
export const company={
 west:[
  ['oar','An old oarsman','sailor',0x3f5a64,-5.01,1.9,-4.15,1.9,'sit',['“We rowed her to the French River and back for a bet. I cannot remember what the bet was.”','“Stroke side. You can tell by the shoulders. Go on. Have a look at them.”']],
  ['pilot','A pilot','merchant',0x5a4a36,-3.29,.4,-4.15,.4,'sit',['“I am waiting to be told where a rock is. I know where it is. I want it in writing.”','“Two hours I have been sitting here. The rock has not moved.”']],
  ['clerk','The clerk of the oars','clerk',0x24485c,2.6,-2.6,0,1.5,'',['“Eighteen quays, eighteen oars. Lungehold’s is a door. We do not mention it.”','“Do wipe your feet. That is somebody’s keel you came in under.”']],
  ['hand','A ferry hand','deckhand',0x7a4a34,5.01,2.4,4.15,2.4,'sit',['“Look up. No, higher. If that rope ever goes, we shall all have had a very short morning.”','“It is lovely when it rains. You can hear exactly where you would be, if you were a fish.”']]
 ],
 oak:[
  ['crone','An old woman','crone',0x5a4b62,-2.333,.983,0,.7,'sit',['“That one dropped an acorn on the bench, in the middle of a hearing. We took it as a ruling.”','“They were here first. You ask them before you put in a nail. They have never said yes.”']],
  ['song','A player','rover',0x4d6b3a,2.333,.983,0,.7,'lute',['“It is a song about a saw. They do not like it. But they cannot very well leave.”','“I only know the one. I play it slowly, so that it lasts.”'],{sits:.5,lute:true}],
  ['hedge','A man about a hedge','docker',0x7a5a34,5.68,-1.3,3,-1.3,'sit',['“I have come about a hedge. He has come about the same hedge. His side of it is wrong.”','“I was here first. I got up at four. He got up at three, but he stopped for breakfast.”']],
  ['other','Another man about a hedge','merchant',0x6b3a2f,5.68,.1,3,.1,'sit',['“It is my hedge. He has only got the leaves.”','“We came in the same cart. It was a long way to come in the same cart.”']]
 ],
 veil:[
  ['sing','A singer','maid',0x3f7a78,-2.95,1.7,0,.4,'sing',['“It is a hymn for getting a boat off the mud. It works better with more people. And a rope.”','“You come in on the second splash.”']],
  ['still','Somebody sitting very still','crone',0x6a6a58,4.75,-.4,0,-.4,'sit',['“Sit still for long enough, and the loon comes over. That is all the teaching there is. The rest is housekeeping.”','“Shh.”']],
  ['light','A lamplighter','clerk',0x8a6a34,-2.95,-1.6,0,-1.6,'tend',['“I light them. The loon puts them out. We have both been at it for years.”','“In a wet spring you come in, and the chair is over by the door. Nobody asks where it was going.”']],
  ['wet','A boatman','deckhand',0x4a5a6a,-4.75,2.6,0,2.6,'sit',['“I came in to get dry.” He looks at the water in the middle of the floor. “I did not think it through.”','“It is the same lake, you know. It just has better manners in here.”']]
 ],
 thorn:[
  ['g1','A guard','guard',null,-2.1,-4,-2.1,4,'',['“Nobody is allowed past here.” A pause. “You are past here.”','“I am not supposed to talk. It has been very hard.”'],{guard:true}],
  ['g2','The other guard','guard',null,2.1,-4,2.1,4,'',['“Is he talking to you? He is not supposed to talk.”','“Mind the roses. They are the sharp ones.”'],{guard:true}],
  ['count','Somebody who is counting','docker',0x6a5a3a,2.2,1.9,3.4,1.2,'lean',['“Four hundred and eleven. Twelve. And now I have lost it.”','“They let you off if you get it right. Nobody has ever got it right.”']],
  ['dust','A woman with a small brush','maid',0x5a3444,-4.55,1.2,-3.4,1.2,'tend',['“I do the dusting. Every single thorn. There is a special brush.”','“One hand for the brush, and one for the bandage.”']]
 ],
 cairn:[
  ['clerk','A weighing clerk','clerk',0x5a4630,5.8,1.9,6.6,1.9,'sit',['“Name, weight, and what you <i>say</i> it weighs.”','“People lie to me. They do not lie to that.”']],
  ['one','A merchant','merchant',0x7a3a2a,-2.7,2.3,-1.7,2.8,'',['“I said a hundredweight. I said <i>about</i> a hundredweight.”','“He has had his thumb on it. I know his thumb.”']],
  ['two','Another merchant','goodwife',0x3a4a6a,-1.7,2.9,-2.7,2.3,'',['“It is about a hundredweight. In feathers.”','“I have not got my thumb on it. I am pointing.”']],
  ['cat','The keeper of the cat','docker',0x6a5a48,3.8,-.6,2.55,-1.4,'lean',['“The cat is official. Take the cat off, and nothing in this town weighs what it did yesterday.”','“She is nine pounds and two ounces. If she has had her breakfast, there is a table.”']]
 ],
 elm:[
  ['usher','The usher','elder',0x3a5a44,2.75,-4.6,0,3,'',['“All rise.” You are the only one standing. “Thank you.”','“We shall hear the goat next. Would somebody go and get the goat?”']],
  ['box','Somebody in the box','docker',0x6a5a40,4.6,-3.7,0,-7.2,'',['“It was not me. I am only standing where he was standing. It has a very nice rail.”','“They asked how I plead. I said, with my hands together, mostly.”'],{y:.2}],
  ['week','A regular','goodwife',0x7a4a5a,-3.1,1.7,-3.1,-6,'sit',['“I come every week. It is free, and it is warm, and somebody always cries.”','“Not that bench. That bench is for the family.”']],
  ['argue','Somebody at the front','merchant',0x4a4a5e,3.5,0,3.5,-6,'sit',['“I am here to argue. I do not mind what about.”','“I object.” To what? “I will know it when I hear it.”']],
  ['hush','Somebody at the back','captain',0x34506a,-4.4,3.4,-3.4,-6,'sit',['“Shh! He is about to say it was the wind.”','“It is always the wind.”']]
 ],
 lamp:[
  ['wax','A girl with a bucket','maid',0x2f6a68,1.35,1.75,0,.2,'tend',['“It runs down. I put it back. It is a living.”','“There is more of it on the floor than there is on the candle. Do not tell her.”']],
  ['watch','A watcher','elder',0x5a5a4a,-1.7,-1.4,0,.2,'sit',['“I have watched it since I was six. Do you know, I have never once seen it do anything? Marvellous.”','“It went a bit blue, one Thursday.”']],
  ['steer','A sailor','sailor',0x3a4a6a,-2.4,3,0,.2,'',['“We steer by it, on the east side. If it ever goes out, there will be a great many boats in that field.”','“I came to see what I have been looking at.”']]
 ],
 saint:[
  ['nurse','A sister with a spoon','goodwife',0x5a6f94,4.55,-2.8,5.75,-2.8,'tend',['“Open.” You open. “Drink. No, I will not tell you what it is. That is how I know you will drink it.”','“You are standing on my clean floor in the lake’s boots.”']],
  ['soup','A visitor','docker',0x6a5a3a,5.2,1.8,3,1.8,'sit',['“There is nothing the matter with me. I brought a friend in, and they gave me soup.”','“That was in the autumn.”']],
  ['horse','A sister','abbess',0x3a5787,-2.7,1.2,0,3,'',['“We take everybody. We took a horse once. He had the end bed. Lovely manners.”','“The windows are for the patients. You may look, but quietly.”']]
 ],
 salt:[
  ['teller','A teller','clerk',0x236477,7.12,1.5,5,1.5,'',['“Three hundred and six. Three hundred and seven. Hello. Three hundred and six.”','“Do not sneeze. Somebody sneezed in here, once, and we had to go back to March.”']],
  ['rake','Somebody with a rake','docker',0x6a6a5a,3.05,-.1,3,-1.6,'tend',['“It has to come to a point. The last fellow did it flat. There was a meeting.”','“Lick it? Everybody asks. You may lick that one. We do not sell that one.”']],
  ['pencil','A merchant','merchant',0x7a4a2a,-5.35,2.4,-6.3,2.4,'lean',['“They have charged me for the pencil.”','“I came in to ask the price. That was four crowns.”']]
 ],
 kiln:[
  ['second','A seconder','smith',0x6a4434,-2.373,-1.216,0,.7,'sit',['“Seconded.” Nobody has said anything yet. “I am getting ready.”','“Red is for no. They are all red. It is a very decided sort of town.”']],
  ['hot','An old potter','crone',0x7a5a4a,-2.976,1.368,0,.7,'sit',['“The motion is that it is too hot in here. It has been carried every week since the roof went on.”','“You can tell a good brick by the ring. You can tell a bad one by the hole it leaves.”']],
  ['mine','A bricklayer','docker',0x5a5a62,2.373,-1.216,0,.7,'sit',['“That one by the door is mine. Third row. I visit it.”','“Everybody gets a brick. You put it on the pile, and then you are from here.”']],
  ['floor','Somebody who has the floor','maid',0xa06a44,0,3.55,0,.7,'',['“I have the floor. It is that bit, there. I would like it swept.”','“I have not finished.”']]
 ],
 rook:[
  ['g1','A guard','guard',null,-2,-4.3,-2,4,'',['“There were sixteen last night.” He looks up again. “I do not want to talk about it.”','“Do not feed them. They are iron. He tried.”'],{guard:true}],
  ['g2','The other guard','guard',null,2,-4.3,2,4,'',['“One of them moved. He says it did not. It <i>did.</i>”','“It ate the biscuit. That is all I am saying.”'],{guard:true}],
  ['pins','A clerk with pins','clerk',0x4a2a34,-2.95,-.3,-4.3,-.3,'tend',['“The red ones are ours. The blue ones are ours as well. We have never needed a third colour.”','“I moved that one by a finger last week. Two hundred men walked nine miles.”']],
  ['north','A marshal','lord',0x34343e,-4.3,2.85,-4.3,.4,'lean',['“The north is no trouble at all. I have it here, on a table. It is the real one that is always moving about.”','“Somebody has put a cup on Silt-Fang.”']]
 ],
 white:[
  ['sit','A pilgrim','crone',0x6a7a8a,5.72,.8,2,.8,'sit',['“I am having a little sit before the steps. I have been having it since Tuesday.”','“You go up. You can tell me what it is like, and that will do me nicely.”']],
  ['count','A walker','rover',0x5a6a4a,1.7,3.1,0,-6,'',['“Seventeen. I counted them on the way up. On the way down there were sixteen. I would sooner not discuss it.”','“It took me nine days to get here. I had thought it would be taller.”']],
  ['top','Somebody at the top','maid',0x4080a1,-2.7,-6.6,0,2,'',['“Is that it?” she says, to nobody, and laughs. “Is that <i>it?</i>”','“You can put something down, up here. I put down a trowel. I do not miss it.”'],{y:3.06}]
 ],
 crown:[
  ['g1','A hall guard','guard',null,-2.7,-7.2,-2.7,4,'',['“Six doors and seven guards. Today I get to sit.”','“No, I don’t have the keys.”'],{guard:true}],
  ['g2','The other guard','guard',null,2.7,-7.2,2.7,4,'',['“We change over at noon. He does the left side then. It keeps one fresh.”','“I sneezed, in the summer. You could hear it all the way to the doors and back.”'],{guard:true}],
  ['mind','A courtier','merchant',0x6a2436,-3.4,5.3,-2.4,5.9,'',['“I could read out the names, if nobody minded.”','“Somebody has to. It might as well be somebody with the right sort of trousers.”']],
  ['would','Another courtier','goodwife',0x3a4a7a,-2.4,6,-3.4,5.3,'',['“I would mind.”','“He practises. At home. On a stool.”']],
  ['queue','Somebody in a queue','elder',0x5a5a50,7.62,1.9,4,1.9,'sit',['“I have been in the queue for six years. I am third.”','“The one in front has gone for a sandwich. I am watching his place.”']],
  ['sweep','A sweeper','maid',0x6a6a5a,3.35,9,2,8,'tend',['“Every morning. I do not look at it. I do the legs from memory.”','“Eighteen colours on those columns. I wash them all in the same water, and nothing has ever happened.”']]
 ],
 bell:[
  ['flat','The bell-master','merchant',0x35526a,2.1,-1.5,0,3,'',['“The fourth one is flat. It was flat when it came. By now the whole town sings a little flat. It is easier than a new bell.”','“One, two, three, one. Anybody can do it. That is what is so annoying about it.”']],
  ['broke','A glass-blower','maid',0x3f7a8a,-3.3,1.6,-4.2,1.6,'lean',['“Do not touch that one. Or that one. That one you may touch. It is already broken.”','“When the big bell goes, they all hum. The green one is always a bit behind.”']],
  ['wait','Somebody waiting','elder',0x5a5060,2.4,5.66,2.4,0,'sit',['“I shouted something in here when I was nine. I am waiting for it to come back.”','“It was a very good word. I should like to hear it again.”']]
 ],
 pine:[
  ['plane','A shipwright','docker',0x7a5a34,-2.15,.4,-3.1,.4,'tend',['“She is forty feet too long. Or else the room is forty feet too short. It depends who you ask, and we do not ask him.”','“You can hear it when it’s right. It stops sounding like wood.”']],
  ['draw','A draughtsman','clerk',0x33634c,2.2,1.2,3.2,1.2,'sit',['“I drew it the right size. Then somebody folded it.”','“That is not a coffee ring. That is a hatch.”']],
  ['sweep','The apprentice','lad',0x8a6a44,-.95,3.1,-2,2.4,'tend',['“I sweep up the curls. Then I put them on the fire. Then he makes some more.”','“I found one as long as me. I am keeping it.”'],{size:.8}]
 ],
 tarn:[
  ['aye','A member, on the left','elder',0x4a6a44,-4.02,-.8,0,-.8,'sit',['“I am for it. I do not know what it is. I am always for it.”','“They have cushions, over there. Real ones. Ask them where they got the cushions.”'],{y:.31}],
  ['no','A member, on the right','goodwife',0x6a4a3a,4.02,.6,0,.6,'sit',['“I was against it before it was even written down.”','“He has been for everything since the spring. It is not natural.”'],{y:.31}],
  ['nap','A member, asleep','sailor',0x4a5a6a,5.17,2.5,0,2.5,'sit',['He is asleep. He votes, now and then, by snoring. It has been counted.','“Mm? Against.”'],{y:.62}],
  ['new','A new member','maid',0x7a6a34,-5.17,-1.5,0,-1.5,'sit',['“It is my first day. Do I shout, or does somebody tell me when?”','“I have written a speech. It is about mud.”'],{y:.62}],
  ['clerk','The clerk of the House','clerk',0x2f6a48,0,-2.4,0,3,'',['“The ayes have it. The noes would like it back.”','“Order! Not you. The frog.”']]
 ],
 powder:[
  ['heel','A boot inspector','guard',0x843b28,-2.7,2.2,-4.3,2,'tend',['“That boot squeaks. Keep it. You’ll never lose your mate in the fog.”','“There’s a nail under the heel. There’s always one under the heel.”']],
  ['rule','A girl with a rule','lass',0x457267,2.9,-1.3,4.3,-1,'',['“I’ve grown two fingers since the thaw.”','“I was wearing the same hat. Ask him.”'],{size:.8}],
  ['proof','Keeper of the yardstick','clerk',0x424956,2.6,2.4,2.9,-1,'',['“She measures herself every day. It’s a long walk for so little.”','“Yesterday she brought me a pear. Tomorrow I shall measure her in her boots.”']]
 ],
 drift:[
  ['hat','A man in the wrong hat','merchant',0x6b5a3a,-1.9,.4,.2,2,'sit',['“I lost a hat here once. This is not it. But it has been very good to me.”','“I come back every year to look. By now I would be sorry to find it.”']],
  ['found','A boy','lad',0x5a6a7a,-.75,-1.5,0,2,'',['“I am not lost. I am waiting to be found. It is different.”','“She said, stay where you are. So I am where I are.”'],{size:.78}],
  ['keep','The keeper of strays','crone',0x7a5a5a,-2.85,1.7,-4.3,1.7,'tend',['“We kept an umbrella for nine years. Then he walked in, soaking wet, and took the wrong one.”','“Write down what it looks like. No. Write down what it looked like when you <i>liked</i> it.”']],
  ['clock','Somebody looking at a clock','sailor',0x4a5060,-4,4.3,-5.35,4.1,'',['“That clock is quite right. It is just right somewhere else.”','“They both say something different. I am waiting to see who wins.”']]
 ],
 ash:[
  ['ladle','A founder','smith',0x5a4a44,-2.75,.5,0,.5,'sit',['“It was a good ladle. It is still a good ladle. It is only that it is in the floor.”','“You do not get used to it. You just stop mentioning it.”']],
  ['brow','A stoker','docker',0x4a4a50,1.437,2.844,0,.5,'sit',['“I had eyebrows when we started this meeting.”','“Pass the water. Not to drink.”']],
  ['item','A clerk with short sleeves','clerk',0x6a4a34,1.418,-1.857,0,.5,'sit',['“Item one. Is anybody on fire? Good. Item two.”','“Keep your papers flat. When they curl up, that is the end of that item.”']],
  ['cold','An engraver','goodwife',0x7a5a3a,-1.437,2.844,0,.5,'sit',['“I am the only one with a coat on. I like to be asked about it.”','“There is a cold spot. Under the ladle. We take turns.”']]
 ]
}
// What is there to be touched: where, how it is put, how it sounds, and what
// comes of it. Those with an op have something more to them.
export const touches={
 west:[{at:[5.7,1.5,-2.2],text:'Rap on the hull',sound:'knock',lines:['It booms, all the way along. Everybody in the room looks up at once, and then pretends not to have.','A deeper one. Some dust comes down. It is very old dust.','Somebody knocks back. It takes you a moment to work out that it came from outside.']}],
 oak:[{at:[0,.5,.7],text:'Put a log on the fire',sound:'wood',lines:['It catches. Four trees watch you do it.','The sparks go up as far as the leaves, and think better of it.','Everybody moves their stump back by one inch.']}],
 veil:[{at:[1.9,.4,1.9],text:'Float a candle',op:'candle'},{at:[-1.9,.4,1.9],text:'Float a candle',op:'candle'},{at:[0,.4,2.3],text:'Float a candle',op:'candle'}],
 thorn:[{at:[3.4,1.6,1.2],text:'Count the thorns',sound:'tools',lines:['Four hundred and six. Somebody coughs, and you have to start again.','Two hundred and … no. You did that one.','Six hundred and ninety-three, with the one in your thumb.']},{at:[-3.4,1.6,5.6],text:'Count the thorns',sound:'tools',lines:['A hundred and nineteen on this side. It goes all the way round. That is the trouble with it.','You count them backwards, for a change. There are fewer.']}],
 cairn:[{at:[-2.55,.7,-1.4],text:'Step on the scales',op:'weigh'},{at:[7.4,2.2,-1.9],text:'Read the slate',op:'prices'},{at:[-7.4,2.2,-1.9],text:'Read the slate',op:'prices'}],
 elm:[{at:[.55,1.62,-7.1],text:'Bang the gavel',sound:'knock',times:3,lines:['“Order!” you say. There is order. It is awful. Nobody knows what happens next, least of all you.','Everybody stands up. Then nothing happens, and one by one they sit down again.','“Guilty!” shouts somebody at the back. “Who?” says somebody else.','It makes a very good noise. You can see how people get into this line of work.']}],
 lamp:[{at:[0,1.7,1.0],text:'Blow, very gently',sound:'gust',lines:['A long way up, the flame leans over, and thinks about it, and stands up again. Behind you, a good many people start breathing.','Nothing. And then, from up there, one drip. It lands beside your foot.','“Please do not do that,” says somebody, without any voice at all.']}],
 saint:[{at:[4.55,1.45,-2.8],text:'Have that seen to',op:'mend',folk:true}],
 salt:[{at:[6,1.05,2.8],text:'Look in the book of prices',op:'prices'},{at:[-6,1.05,2.8],text:'Look in the book of prices',op:'prices'}],
 kiln:[{at:[3.95,.35,3.4],text:'Put a brick on the pile',op:'brick'}],
 rook:[{at:[3.6,2.2,-4.2],text:'Stare back',sound:'raven',lines:['It does not blink. Nor do you. It has been doing this for longer.','You are quite sure that its head was the other way round.','Somewhere up in the beams, something iron shuffles its feet.']}],
 white:[{at:[0,4.2,-5.5],text:'Look back down',lines:['It is not very high. It is exactly high enough.','You can see everybody you walked in past. They all look busier than they are.','Somebody waves. You wave back. It was for somebody else.']}],
 crown:[{at:[-2.75,2.1,-13.8],text:'Do the dusting',sound:'cloth',lines:['You do the arms. You do the legs. You find a button down the side, and it is nobody’s.','You do it without looking at it. It is harder than you would think.','“Left a bit,” says one of the guards, out of the side of his mouth.']}],
 bell:Array.from({length:7},(_,i)=>({at:[-3.4+i*1.13,1.65,-3+(0)],rope:i,op:'ring',text:'Pull the '+['first','second','third','fourth','fifth','sixth','last'][i]+' rope'})),
 pine:[{at:[-3.1,1.2,.2],text:'Take a shaving off',sound:'tools',lines:['It comes off in one piece, as long as your arm. It smells like a forest that has not heard the news yet.','“Lighter,” says the shipwright. You do it lighter. “Lighter than <i>that,</i>” says the shipwright.','A good one. You put it in your pocket. By the door, it has already uncurled.']}],
 tarn:[{at:[0,.95,-1.6],text:'Read today’s motion',op:'motion'}],
 powder:[{at:[-4.35,.87,.35],text:'Try the brass rule',sound:'metal',lines:['Every inch has a notch. The brass has worn thin at two feet and a thumb.','In a small hand below the mark, <i>Pip stood here. No hat.</i>']}],
 drift:[{at:[4,.6,-2.7],text:'Look in the lost box',sound:'chest',lines:['One glove. A tooth, not yours. A letter that begins: <i>Do not be angry about the boat.</i>','A key. The label says <i>spare.</i>','A very small bell. You ring it, and somewhere outside a very small dog goes mad.','A hat, with a note pinned on it. The note says: <i>not this one either.</i>','Half a chart. The other half must be extremely puzzling to somebody.']}],
 ash:[{at:[0,.95,1.5],text:'Warm your hands',sound:'match',lines:['Too hot. Too hot. Too hot. Lovely. Too hot.','Everybody at the table is watching to see how long you last. Quite long. They are a little annoyed.','You can feel it in your buttons.']}]
}
// One motion a day, until they run out, and then the first one again. Nobody has noticed.
export const motions=[
 'That the lake be asked to keep the noise down after ten.','That eels be counted as fish, for the purposes of Friday.','That nobody be allowed to say “it was this big” without a witness.',
 'That the north wind pay the same toll as everybody else.','That mud be called something nicer.','That this House adjourn for soup.','That frogs be admitted, provided that they sit on the left.',
 'That the last motion be found, and read out again.','That somebody else do the minutes.','That the bridge be painted before it is mended, so that at least it looks nice.','That the word “damp” be struck from all the maps.','That it not be Monday again until everybody is ready.'
]
export const motionOf=day=>({text:motions[((day%motions.length)+motions.length)%motions.length],ayes:6+(day*5+3)%4,noes:6+(day*7+1)%4})
// The tune on the card beside the ropes, by number.
export const tune=[1,2,3,1,1,2,3,1,3,4,5,3,4,5]
export const scale=[1,9/8,5/4,4/3,3/2,5/3,15/8]
export const candles=28,ladder={6:12,12:24,18:60}
