// Three moorings and three brothers, who were born eleven minutes apart and
// have not agreed about anything since. Each has a balloon on a barge.
const rad=Math.PI/180
export const barge={x:0,z:21.5,w:12.4,d:15,y:.62},stand={x:-3.1,z:16.6,y:.62}
export const raft={x:0,z:40,w:7.6,d:8.4,y:.5}
export const colours={westair:{a:0xb5321f,b:0xf1dfb4,c:0xd59a2b,sign:'HOBB'},roundair:{a:0x1f3d6b,b:0xe9e4d4,c:0xc9ced6,sign:'LUCIEN'},eastair:{a:0x1e5a43,b:0xf0e3bf,c:0xc8752b,sign:'OZIAS'}}
const base=o=>({
 kind:'Balloon mooring',big:true,view:1900,tall:26,far:'A balloon, tied to a barge',...o,y:0,r:48,build:'balloon',
 shape:[{x:0,z:30,w:15,d:36,y:-1.7,fall:4,mode:'cut'}],
 clear:[{x:0,z:21,w:16,d:20},{x:0,z:1,w:4,d:9,path:true}],
 beacon:{x:0,z:22,y:6.4,colour:0xffa050,size:9,flame:true,night:true},
 floors:[{x:0,z:7,w:2,d:15,y:.45,to:.62},{x:barge.x,z:barge.z,w:barge.w,d:barge.d,y:barge.y},{x:0,z:32.5,w:1.7,d:8,y:.62},{x:raft.x,z:raft.z,w:raft.w,d:raft.d,y:raft.y},{x:0,z:-2.2,w:2,d:4,y:.3,to:.45}],
 // The hand lines on either side of the gangway hold whoever leans on them.
 solids:[...[-1.12,1.12].map(x=>({x,z:7.3,w:.1,d:11.6,y:0,top:1.7})),{x:0,z:22,w:2.7,d:2.7,y:0,top:2.4},{x:-4.6,z:26.2,w:2.6,d:3,y:0,top:2.6},{x:4.9,z:18.3,w:1.4,d:3.4,y:0,top:2},{x:4.6,z:27,r:.9,y:0,top:2.4}]
})
const up=(to,say,first)=>[{say:say+' (The first one is free.)',need:{not:'flown'},flag:'flown',fly:to,sound:'burner'},{say:say,need:{flag:'flown',lacks:'wing'},cost:{gold:6},fly:to,sound:'burner'},{say:say,need:{keep:'wing'},fly:to,sound:'burner'}]
const board=o=>({id:'board',x:1.8,z:20.2,y:.62,reach:1.5,label:'Look into the basket',read:['The basket',o]})
const westair=base({
 id:'westair',name:'Hobb’s Balloon',x:-21975,z:-547,yaw:45*rad,
 line:'It is a very large bag of hot air, and it belongs to his brother Hobb, and he will tell you all about it.',
 talk:'A man at Still Water with one eyebrow',
 rumour:'You could sail up the Arm. Or you could go and see Hobb, round the back of Still Water, and go up it in twenty minutes with your eyes shut. Most people do shut them.',
 marks:[
  {id:'pilot',...stand,reach:3,label:'Talk to Hobb',talk:{name:'Hobb, who has a balloon',nodes:{
   kin:{opens:true,need:{open:'westair.kin'},text:'He is wearing the hat. It does not fit him either. “We are going to tie all three together,” says Hobb. “At midsummer. One big one. We will be arrested.” He has never been so happy. “<b>Where to?</b>”',choices:[...up('roundair','West, up the Arm to Round Bay.'),...up('eastair','East, right down the lake to Callander Bay.'),{say:'Not today.',leave:true}]},
   hat:{opens:true,need:{keep:'hat'},text:'He sees it before you have got it out properly. He stops talking. It is the first time that you have known him to.',choices:[{say:'It is from the hat.',take:'hat',keep:'wing',open:'kin',marks:24,sound:'success',tells:'$ got three brothers to speak to each other',to:'given'},{say:'(Put it away.)',leave:true}]},
   given:{text:'“That is <b>the hat</b>,” says Hobb, after a while. “We only ever had the one. Between the three of us. We took turns.”<br><br>He turns it round and round by the brim. “I thought that Lucien had it,” he says. “And I thought that it was <i>my</i> turn. Nine years.” Then he unpins a small brass wing from his collar and pins it to yours. “You do not pay. Not here, and not at theirs. If they ask you to pay, you tell me, and I will never speak to them again.”',end:true},
   first:{opens:true,text:'“You want to go up,” says Hobb. It is not a question. He has one eyebrow. The other, he says, is somewhere over Tusk Water.<br><br>Behind him the balloon breathes in and out.',choices:[...up('roundair','West, up the Arm to Round Bay.'),...up('eastair','East, right down the lake to Callander Bay.'),{say:'Is it safe?',to:'safe'},{say:'Who else flies these?',to:'kinfolk'}]},
   safe:{text:'“It is <i>perfectly</i> safe,” says Hobb. “It is the ground that is dangerous. I have looked into it. Every single accident that I have ever had has been with the ground.”',choices:[...up('roundair','West, then.'),{say:'I will think about it.',leave:true}]},
   kinfolk:{text:'“My brother Lucien, at Round Bay. My brother Ozias, at Callander Bay.” He says the names as though they were kinds of weather. “We were born eleven minutes apart, and it has been downhill since. We do not speak.”',choices:[{say:'What about?',to:'why'},{say:'Shall I tell them anything?',to:'word'}]},
   why:{text:'“There was <b>one</b> balloon,” says Hobb. “It was a question of whose.” You look at his balloon, and think of the other two. “Yes,” says Hobb. “You would think that that would have fixed it.”',choices:[{say:'Shall I tell them anything?',to:'word'},{say:'I see.',leave:true}]},
   word:{text:'He thinks about it for longer than you would expect. “Tell Lucien,” says Hobb, “that his <b>knots</b> are <b>soft</b>.” He folds his arms. “He will know.”',choices:[{say:'I will tell him.',flag:'knots',leave:true}]}
  }}},
  board('Wicker, and a brass ring, and a hook with nothing on it. Somebody has scratched three names on the rail with a knife, one under the other, in the same handwriting. <b>HOBB</b>. <b>LUCIEN</b>. <b>OZIAS</b>. The last S is backwards.')
 ]
})
const roundair=base({
 id:'roundair',name:'Lucien’s Balloon',x:-33972,z:-1338,yaw:105*rad,
 line:'The same bag of hot air, in blue. Lucien would like it noted that his is the taller.',
 talk:'A blue balloon at Round Bay',
 rumour:'There is one at Round Bay just the same. Same nose, same balloon. Whatever you do, do not tell him so.',
 marks:[
  {id:'pilot',...stand,reach:3,label:'Talk to Lucien',talk:{name:'Lucien, who has a better balloon',nodes:{
   kin:{opens:true,need:{open:'westair.kin'},text:'“He wrote to me,” says Lucien. “Hobb did. One line. <i>Your knots are fine.</i>” He has had it framed. It is hanging from the burner, where it will certainly catch fire. “<b>East?</b>”',choices:[...up('westair','East, to Still Water.'),{say:'Not today.',leave:true}]},
   hat:{opens:true,need:{keep:'hat'},text:'“That is not <i>my</i> hat,” says Lucien, slowly. “I always thought that it was my hat. It is far too big.” He puts it on. It comes down over his ears. “It is <b>Hobb</b> who has the head.”',choices:[{say:'Shall I take it to him?',to:'send'},{say:'It suits you.',to:'suits'}]},
   send:{text:'“Do not say that it is from me.” He takes it off again, and picks a thread from the brim, and does not quite let go. “Do not say that it is from Ozias either. Say that it is from the <b>hat</b>.”',end:true},
   suits:{text:'“It does not,” says Lucien, from inside it. “But that was kind.”',choices:[{say:'Shall I take it to Hobb?',to:'send'}]},
   knots:{opens:true,need:{flag:'knots',not:'owed'},text:'“<b>Soft?</b>” says Lucien.<br><br>He goes and looks at his knots. He comes back. He goes and looks at them again.',choices:[{say:'I only carry the messages.',to:'reply'},{say:'They look all right to me.',to:'reply'}]},
   reply:{text:'“This is Ozias,” says Lucien. “This has <i>Ozias</i> all over it. You go to Callander Bay, and you tell Ozias that he still owes me <b>a hat</b>.”',choices:[{say:'A hat. Right.',flag:'owed',leave:true}]},
   first:{opens:true,text:'You have met this man before. You have met him this morning. Same nose, same trousers.<br><br>“<b>No,</b>” says Lucien, before you have opened your mouth. “That is my <i>brother</i>. Mine is the taller balloon.”',choices:[...up('westair','East, to Still Water.'),{say:'It is a very nice balloon.',to:'nice'},{say:'You are not at all alike.',to:'alike'}]},
   nice:{text:'“It has <b>stars</b> on it,” says Lucien. “I painted them on myself. There are three hundred and sixty. Hobb said that nobody would count them.” He waits. You count some of them. He is delighted.',end:true},
   alike:{text:'“Thank you,” says Lucien, and has to look out over the water for a moment. “<i>Thank</i> you. Nobody ever says that.”',end:true}
  }}},
  board('Very clean. There is a cushion. There is a small framed notice, facing inwards, which says <b>I TOLD YOU TO HOLD ON</b>.')
 ]
})
const eastair=base({
 id:'eastair',name:'Ozias’s Balloon',x:41441,z:1388,yaw:30*rad,
 line:'Ozias went to the far end of the lake to get away from his brothers, and then he built exactly what they have.',
 talk:'A green balloon at Callander Bay',
 rumour:'I came down the whole lake once in an hour, in a basket. I have the marks of my own fingers in my own hands. I would do it again tomorrow.',
 marks:[
  {id:'pilot',...stand,reach:3,label:'Talk to Ozias',talk:{name:'Ozias, who does not have brothers',nodes:{
   kin:{opens:true,need:{open:'westair.kin'},text:'“They both came,” says Ozias. “Here. On the <i>same day</i>. We had soup.” He shakes his head at it. “We did not say very much. It was very good soup. <b>West?</b>”',choices:[...up('westair','West, the length of the lake.'),{say:'Not today.',leave:true}]},
   wait:{opens:true,need:{keep:'hat'},text:'“Go on, then,” says Ozias. “Take it to Lucien. Before I think about it.”',choices:[...up('westair','West, the length of the lake.'),{say:'I am going.',leave:true}]},
   owed:{opens:true,need:{flag:'owed'},text:'“A <b>hat</b>,” says Ozias.<br><br>He sits down on a sandbag. Then he gets up, and opens the sandbag, and takes out a hat. It has been folded in half for nine years. “I was going to give it back,” he says, “and then it had been too long. And then it had been <i>much</i> too long. Do you know?”',choices:[{say:'I know.',keep:'hat',to:'take'},{say:'I will take it to him.',keep:'hat',to:'take'}]},
   take:{text:'“We had one hat,” says Ozias, “and three heads. We took turns. I kept it a <b>day</b> over.” He looks at it, in your hands. “It does not even fit me. It does not fit <i>any</i> of us. I do not know what we were thinking.”',end:true},
   first:{opens:true,text:'“I know what you are going to say,” says Ozias, “and I do <b>not</b> have brothers.”<br><br>He has the nose. He has the trousers. He has, you notice, both eyebrows, and is careful of them.',choices:[...up('westair','West, the length of the lake.'),{say:'I was not going to say anything.',to:'nothing'},{say:'What is it like up there?',to:'like'}]},
   nothing:{text:'“Good,” says Ozias. And then, when you have got as far as the gangway: “<i>Is he eating?</i>”',choices:[{say:'Which one?',to:'which'},{say:'He seems well.',to:'well'}]},
   which:{text:'“I do <b>not</b>,” says Ozias, “have <b>brothers</b>.”',end:true},
   well:{text:'“Good,” says Ozias. “I was not asking.”',end:true},
   like:{text:'He gives it real thought. “You know when you have been cross all day,” says Ozias, “and then you look up and it is snowing?”',end:true}
  }}},
  board('Three hooks along the rail, for three coats. Only one of them has ever been used.')
 ]
})
export const balloons=[westair,roundair,eastair]
