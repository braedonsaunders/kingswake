// Lafleche Point, or the end of it. Everything you shoot at is in the lake.
import {butts,stand,rivals} from './archery.js'
const {PI,sin,cos}=Math
export const slate={x:-15.6,z:-9.6,a:1.02}
export const benches=[]
for(const [row,n,r] of [[0,4,13],[1,5,17.5]])for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.36+.1;benches.push({x:r*sin(a)*1.15,z:-9+r*cos(a),a:PI+a,row})}
export const pavilion={x:19,z:9,r:3.7}
const place=id=>rivals.find(r=>r.id===id)
const who=(id,o)=>({id,x:place(id).x,z:place(id).z+1.1,y:stand.y,reach:2.3,...o})
export const fleche={
 id:'fleche',name:'The Long Shoot',kind:'Archery at Lafleche Point',big:true,view:1500,far:'Pennants on a point, and straw standing in the lake',tall:10,
 line:'Six marks, eleven arrows, and a wind that has been here longer than anybody. La flèche is the arrow. Nobody can say which was named after which.',
 rumour:'You can shoot, can you? Go along to Lafleche Point, a little south and east of the Still Water, and say that to Dibble. Everything you have to hit is out in the water. Some of it moves.',
 talk:'The Long Shoot on Lafleche Point',
 x:butts.x,z:butts.z,y:0,yaw:0,r:46,
 shape:[{x:0,z:13,w:52,d:38,y:1.3,fall:9}],
 clear:[{x:0,z:12,w:58,d:42,lawn:true},{x:0,z:-9,w:36,d:14},{x:pavilion.x,z:pavilion.z,r:5},{x:-1,z:3,w:3.4,d:18},...benches.map(b=>({x:b.x,z:b.z,r:1.3}))],
 beacon:[{x:-9,z:-41,y:4.6,colour:0xffa850,size:8,flame:true},{x:7,z:-85,y:5,colour:0xffa850,size:10,flame:true}],
 floors:[stand,{x:0,z:-6.2,w:6,d:1.8,y:stand.y,to:1.3}],
 solids:[{x:0,z:-14.75,w:stand.w,d:.14,y:stand.y,top:stand.y+.8},{x:-14.4,z:-12.6,w:.14,d:4.6,y:stand.y,top:stand.y+.8},{x:14.4,z:-12.6,w:.14,d:4.6,y:stand.y,top:stand.y+.8},
  {x:slate.x,z:slate.z,a:slate.a,w:3,d:.35,y:0,top:3.4},...benches.map(b=>({x:b.x,z:b.z,a:b.a,w:2.5,d:.45,y:1,top:1.9})),
  {x:pavilion.x,z:pavilion.z+1.2,w:3.6,d:.9,y:1,top:2.3},{x:pavilion.x+2.1,z:pavilion.z-.6,w:.9,d:2.4,y:1,top:2.3},{x:-12.6,z:-8.2,r:.36,y:1,top:2.2},{x:1.9,z:-8.2,r:.36,y:1,top:2.2}],
 marks:[
  {id:'dibble',x:-11.6,z:-9.9,y:stand.y,reach:3,label:'Talk to Dibble',talk:{name:'Dibble, who keeps the slate',nodes:{
   won:{opens:true,need:{keep:'gilt'},text:'“Here comes trouble.” Dibble has wiped the slate before you reach the boards, and written your name on it, and underlined it. “They have been practising. It has not helped. Shall we?”',choices:[{say:'Put me on the slate.',shoot:true,sound:'page'},{say:'Remind me how it goes.',to:'rules'},{say:'Anything I should know?',to:'tip'}]},
   first:{text:'“Name? No, do not tell me, I shall only spell it.” There is chalk on Dibble’s hat, coat, and dog. “Six marks. Two arrows each, one for the last. They are all in the lake, so if you miss, you will know about it. Have you a bow? Have one of ours. Nobody ever brings them back.”',choices:[{say:'Put me on the slate.',shoot:true,sound:'page'},{say:'How does it go?',to:'rules'},{say:'Why is it all in the lake?',to:'lake'},{say:'Who are they?',to:'who'}]},
   rules:{text:'“Old Lady. Pike. Three in a Row. Cork. Ring and Bell. Wand. In that order, whether you like it or not. The flag goes up on the one you want. Hold to draw, let your arm settle, let go. Hold too long and your arm will start telling stories.”<br><br>“An arrow falls. It falls more the further it goes. And the wind has it the whole way.”',choices:[{say:'Put me on the slate.',shoot:true,sound:'page'},{say:'What do I win?',to:'prize'},{say:'Let me practise first.',leave:true}]},
   prize:{text:'“Beat all of them and there is an arrow with gold on it. Only the one. Goes further than it has any right to. Peverell has won it so many times that it lives at Peverell’s house.” Dibble lowers the chalk. “I would like, once, to write down somebody else.”'},
   lake:{text:'“First year, it was all on the grass. Osgood shot a tent.” Dibble looks across at Osgood with something like love. “It was a very good tent. So now it is all in the lake.”',choices:[{say:'How do they stay up?',to:'cribs'}]},
   cribs:{text:'“Cribs. Logs, on the ice, full of rock, and wait for spring. All of them went down exactly where we wanted, except the Wand. The Wand was meant to be at fifty.”'},
   who:{text:'“Osgood, with the opinions. Pim, who is sorry. And Peverell.” Dibble says the last one more quietly. “Peverell said something in August. We are still talking about it.”'},
   tip:{text:'“Watch the pennants, not the water. And the Pike stops, you know. Twice. At each end. Everybody shoots at the middle, where he is busiest.”'}
  }}},
  who('osgood',{label:'Talk to Osgood',talk:{name:'Osgood, who nearly won once',nodes:{
   won:{opens:true,need:{keep:'gilt'},text:'“I <i>said</i> you had it in you.” He did not. “I said to Pim, that one has it. It was the wind that beat me, you understand. But I thought, let it be somebody nice.”'},
   first:{text:'“Thirty-one years. Thirty-one! And every year there is a gust, just as I let go. You could set a clock by it.” He licks a finger and holds it up. There is no wind at all. “There, you see.”',choices:[{say:'And the tent?',to:'tent'},{say:'Any advice?',to:'advice'}]},
   tent:{text:'“It <i>moved</i>,” says Osgood.'},
   advice:{text:'“Aim off. That is the secret. Aim at something else entirely, and let the wind bring it round.” Behind him, very slightly, Pim is shaking their head.'}
  }}}),
  who('pim',{label:'Talk to Pim',talk:{name:'Pim, who is sorry',nodes:{
   won:{opens:true,need:{keep:'gilt'},text:'“You beat <i>Peverell</i>.” It comes out in a whisper. “I was so pleased I shot the bell by accident.”'},
   first:{text:'“Sorry. Were you standing here? I can stand somewhere else.” Pim has moved over before you can answer. “I am only here because my aunt put my name down. I say sorry to them first. The targets. It seems to help.”',choices:[{say:'What do you say to the skunks?',to:'skunks'},{say:'You shoot well.',to:'well'}]},
   skunks:{text:'“They are <i>painted</i>,” says Pim quickly. “From life, though. Three of them, one behind the other, right across the road, as if they had an appointment. We all stopped. You do stop, do you not? There is nothing else to do about it.”'},
   well:{text:'Pim goes the colour of the pavilion. “It is just waiting,” they say. “You hold it, and you wait, and there is a bit where nothing is moving. It is quite short. That is the bit.”'}
  }}}),
  who('peverell',{label:'Stand near Peverell',talk:{name:'Peverell',nodes:{
   won:{opens:true,need:{keep:'gilt'},text:'Peverell looks at you for some time. Then at the gilt arrow. Then nods, once, about the width of a willow stick.<br><br>“Again,” says Peverell.'},
   first:{text:'Peverell looks at you. Peverell looks at the lake. That appears to be all.',choices:[{say:'Say nothing.',to:'nothing'},{say:'Nice day for it.',to:'day'}]},
   nothing:{text:'You both stand there for a while. It is, you realise, quite companionable. When you turn to go, Peverell moves one of your fingers slightly further up the bow.',end:true},
   day:{text:'Peverell considers the day. The day seems to become a little uncomfortable.',end:true}
  }}}),
  {id:'keg',x:pavilion.x-.4,z:pavilion.z+.2,y:1.3,reach:2.6,label:'Help yourself to a mug',heal:10,talk:{name:'The barrel in the pavilion',nodes:{first:{text:'Somebody has chalked HONEST on the lid, and hung a mug on a nail. The mug is on a very short string.',choices:[{say:'Leave a crown and have one.',cost:{gold:1},heal:20,to:'good'},{say:'Leave it.',leave:true}]},good:{text:'It is cold, it is brown, and it makes the far marks look slightly nearer.',end:true}}}}
 ]
}
