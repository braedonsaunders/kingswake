// Chapter VI. Only the pages on the direct road are linked by next.
// Each report from a shore party is a lead that can be taken separately.
export const field=(work,x,z,floor,yaw,label,winter,text,log,extra)=>({
 do:'find',work,x,z,floor,yaw,r:1.24,label,winter,text,log,...extra
})
export const answer=(say,end,after)=>({say,end,after})
export const choose=(q,label,text,...options)=>({do:'choose',x:q.x,z:q.z,r:q.r,bank:q.bank,yaw:q.yaw,label,text,options})
const letter=field('wickets',22732,14061,50.813,0,'Climb the south stile. Pull the pins below the stockade.','Use the south stile above the snow. Draw the pins.',
 'The bottom boards come away in your hands. A pair of boots comes through heels first, followed by a very large man with a very small file behind his ear. He goes back for a sack. It takes four men to carry it.',
 'The smiths came out under the fence. They’ve brought a sack of wrist irons to Kestrel Mill.',
 {won:{beast:'cinderback',text:'Since you brought down Cinder-Back they could have used the front gate. You help them through the boards anyway. One of them has a very small file behind his ear. Four carry a sack between them.'}})
const link=field('ratchet',15278.088,14502.848,57.721,-2.06335,'Try a wrist iron on the wheel at Kestrel Mill','Thaw the wheel at Kestrel Mill. Try a wrist iron.',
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
