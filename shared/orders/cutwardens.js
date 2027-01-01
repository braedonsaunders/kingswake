export const order={
 id:'cutwardens',name:'Cutwardens',colour:'#efb666',mark:'sword',house:'Second Bell',
 line:'Get the boat through. Get the last soul off the beach. Find out who opened the Cut.',
 ranks:[
  {name:'Spare Hand',need:0,gives:'A bunk by the drying stove'},
  {name:'Oar',need:4,gives:'A split brass ring for your shield'},
  {name:'Shield',need:8,gives:'Your shield on the wall of Second Bell'},
  {name:'Watch Lead',need:13,gives:'The right to call out the rescue boat'},
  {name:'Cutwarden',need:20,gives:'A hand of your choosing to sail with you'}
 ]
}
const fort='second-bell',coats=fort+'.coats',ladle=fort+'.ladle',thimble=fort+'.thimble',brass=fort+'.brass'
order.greetings={
 [coats]:['Spare Hand. Here, catch.','Oar. Take the dry side.'],
 [ladle]:['Spare Hand. One bowl.','Oar. Two helpings. You’ve earned them.'],
 [thimble]:['Spare Hand! Up here. Here.','Oar! How many fingers? Right. Good eyes.'],
 'second-bell.rivet':['Spare Hand. Good. I need one.','Oar. Let me see that ring.'],
 [brass]:['Spare Hand. I remember that hand.','Oar. I’d pull beside you.']
}
const ask=(who,text,log)=>({do:'ask',who,text,log})
const choose=(who,text,...options)=>({do:'choose',who,text,options})
const work=(before,...args)=>({...choose(...args),before})
const find=(at,x,z,label,text,log)=>({do:'find',at,x,z,r:3,label,text,log})
const act=[
 {id:'bell.coats',title:'Two Left Sleeves',kind:'rescue',giver:coats,
  rumour:'A rescue boat is upside down at the deep landing of Second Bell. Its lookout can’t swim.',
  offer:'My lookout’s under that boat. The men on the bank keep waving us off. I saw one draw a knife. Clear the path. Get in the water. Feel under the gunwale.',
  ask:'I’ll go down the steps.',
  steps:[
   {do:'clear',at:fort,x:0,z:-39,r:9,n:2,roster:['bandit','corsair'],who:'the two men above the deep landing',log:'One had a watch coat on inside out.'},
   {do:'reach',at:fort,x:-5,z:-74,r:3,depth:.5,
    ice:{do:'find',at:fort,x:0,z:-74,r:3,label:'Pull the two sleeves through the ice from the landing',log:'Two left sleeves sewn together. Thimble tied herself to a second swimmer.'},
    label:'Swim under the overturned boat west of the pier. Duck below the gunwale.',log:'Thimble’s got an arm through each of two left sleeves. The coats hold a second head above water.'},
   choose(coats,'Two of them! Vak. Hold his neck. She’s sewn their coats together. Which do you want me to take?',
    {say:'Take the man. I’ll tow the boat in with Thimble.',end:'tow',log:'The cutter came in whole. Brass needs a long night by the stove.'},
    {say:'Cut the seam. We carry them both straight to the fire.',end:'warm',log:'Brass could speak before his coat was dry. He said they had already rung us safe.'}),
   ask(coats,'He’s breathing. She’s telling him how to do it. Good. Now I can sit down.','Two Coats has put fish aside for the survivors.')],
  changes:{rescued:true},reward:{gold:14,fish:2},after:'Two more places at the table. Thimble has kept the thread.'},
 {id:'bell.cuff',title:'Dry on the Inside',kind:'mystery',giver:thimble,
  offer:'Three bites. Two if he’s quick. Can you roast him a fish at the yard fire? I tried. I ate it. He won’t let go of that sleeve.',
  ask:'Keep him talking. I’ll get the fish.',
  steps:[
   {do:'bring',to:brass,good:'spitfish',text:'Steam rises off the cuff. A little brass disc falls into the bowl. “You see that hole? That’s what they punch when we come home.”',log:'Brass was marked safe before his boat left.'},
   choose(brass,'I had it in my sleeve when I went out. Who was it that knew I’d get home?',
    {say:'I’ll put it in the captain’s hands.',end:'lodge',then:[ask(ladle,'One disc. Two holes. Somebody had a practice on it. Leave it here.','Ladle put the tally in his apron.')]},
    {say:'Hold still. I’ll sew it back in.',end:'keep',then:[ask(thimble,'Silver thread? No. Black. Look, even I can’t see it.','Thimble hid the tally in the seam.')]})],
  reward:{gold:12,cloth:2},after:'A clean cuff hangs on the line. There is a hole in it the size of a coin.'},
 {id:'bell.sight',title:'The Crooked Pair',kind:'bandits',giver:ladle,
  offer:'Two boards out of plumb. My lookout says they’re quite straight. Up the east light with you. Take a sight. Then go and put a brace on the one that’s wrong.',
  ask:'Lend me the brace.',
  steps:[
   {do:'reach',at:fort,x:20,z:22,r:2,above:6,label:'Climb the east light beside the long slip',give:{wood:1},log:'From the platform the two boards line up perfectly. From a boat they never could.'},
   {do:'clear',x:-28034,z:791,r:13,n:3,grade:2,roster:['archer','outrider','archer'],who:'the bowmen and their runner at Range-Boards Point',log:'The runner dropped a pot of wet white lead.'},
   {do:'mend',at:'range-boards-point',x:0,z:0,r:5,good:{wood:1},label:'Brace the foot of the range board',text:'A fresh cross on the back. A second one high above it. Seen from above, the marks point straight at the Cut.',log:'Somebody painted a bearing for a ship in the sky.'},
   ask(ladle,'White lead? Mind you wash before supper. Gets in under the nails.','Ladle knew what the paint was before I told him.')],
  reward:{gold:23,peg:4},together:{oil:1},after:'The boards stand true for boats again. Their backs still point at the Cut.'},
 {id:'bell.tongue',title:'A Bite out of Brass',kind:'rescue',giver:coats,
  offer:'A hook tore our keel at Submerged Crib Isle. There’s a boat on it now, cutting the line. They’ll come for you. Take a fighting ship. Bring me what’s on the other end.',
  ask:'I’ll dive off the south lip.',
  steps:[
   {do:'reach',x:-26753,z:3261,r:4,depth:1.35,
    ice:{do:'find',x:-26753,z:3241,r:4,label:'Haul the mooring line up the south bank of Submerged Crib Isle',log:'The line comes up through the ice. A bell tongue with cloth bound round one side.'},
    label:'Dive to the hook off the south lip of Submerged Crib Isle',log:'A bell tongue. Cloth round one side to deaden the return stroke.'},
   {do:'clear',x:-26753,z:3375,r:190,ship:'swift',
    ice:{do:'clear',x:-26753,z:3220,r:12,n:4,grade:2,roster:['corsair','bandit','archer','corsair'],who:'the crew of the icebound Hook Knife',log:'They had a long pole with a cutting blade on the end.'},
    who:'the Hook Knife',label:'Take the helm south of the crib. Board or sink the Hook Knife.',log:'The Hook Knife carried a cutting blade on a long pole.'},
   {do:'reach',at:fort,x:0,z:90,r:46,within:600,label:'Run home to the long slip at Second Bell',log:'A hammer rang in the yard. One stroke. The whole watch came running.'},
   choose(coats,'See where it’s worn? One side’s had a hard life. Other side’s still got the maker’s spit on it.',
    {say:'Hang it in the yard. Let the crew learn the sound.',end:'yard',log:'The yard bell can now give a single clear note.'},
    {say:'Rivet it to my shield. I’ll carry the call.',end:'shield',log:'My shield can call a rescue boat.'}),
   ask(coats,'You’re an Oar now. Brass ring for the shield. Leave the gap. You’ll want somewhere to hook a wet thumb.','I earned the split ring of Second Bell.')],
  changes:{ring:true},reward:{gold:35,bar:2,oil:1},together:{cloth:2},after:'A brass ring hangs on your shield rack inside the gate.'},
 {id:'bell.sledge',title:'No Dogs on the Ice',kind:'hunt',giver:thimble,
  offer:'Saw a sledge from up there. No horse. Two men pulling it. Counted the tracks coming back. One long groove. Four paws. Go ask Hervé.',
  ask:'I’ll find the ice cutters.',
  steps:[
   ask('ice-cutters-shanty.herve','My brother follows the dog. I feel the chain drag. Then I feel my brother stop. Please go when it is dark.','Follow the drag marks to the Barrow-hound’s den.'),
   {do:'hunt',den:'barrowhound',x:-25436,z:-769,r:44,animal:'barrowhound',label:'Bring down the Barrow-hound at night. A lantern helps.',log:'The chain fell off the collar. It was tied to a bell clapper.'},
   find(null,-25430,-764,'Follow the chain to the buried runners','A bell-shaped hollow in the straw. A long groove going home. Wilfred had the sense to crawl under the sledge.','The brothers hauled a bell before the first snow.'),
   ask('ice-cutters-shanty.wilfred','Under the sledge, I feel one crack in the metal. I feel two notes. I am very still. There is no third. Ask Joy Bell why.','Wilfred drew the crack for Joy Bell.')],
  reward:{gold:29,pelt:1},after:'Both brothers are back by the fire. The sledge stays where it is.'},
 {id:'bell.glass',title:'The Little Hammer',kind:'mystery',giver:'bell.local',
  offer:'They want the price of a bell out of me for that crack. Hold your lamp behind this glass. When I tap it, watch the flame.',
  ask:'I’ve got a steady hand.',
  steps:[
   work('Put the handle at the top. Tell me when you can see through the weight.','bell.local','A flash. Then a smaller one. A little hammer inside the big one. That’s a clever way to tell a lie.',
    {say:'Hold the lantern high. Let the square see both shadows.',need:'lantern',end:'show',log:'Everybody knows how to fake the second stroke. So do the buyers.'},
    {say:'Shade the glass with my sleeve. Keep the trick for the hearing.',need:'lantern',end:'hide',log:'Joy wrapped the little hammer up for the hearing.'}),
   ask('bell.local','A bad bell keeps on ringing. This one stops dead. Ask the drummer at Tusk Water. He knows what a silence costs.','The hammer was fitted before the wreck.')],
  reward:{gold:19,oil:2},after:'Joy has taken the price of a new bell off her slate.'},
 {id:'bell.beat',title:'Who Pulled?',kind:'mystery',giver:'thorn.local',
  offer:'My hands keep going when I stop. Try my sticks. Two for the doors. Two for the boats. One for the line. Then wait. Don’t give them the last one.',
  ask:'Let me hear it.',
  steps:[
   work('Stand on my right. I can hear on that side.','thorn.local','Five. Then there’s a hole in it. That’s when somebody rang them safe. Thimble was up my mast. I had her boots either side of my head.',
    {say:'Come and tell the watch yourself.',end:'witness',log:'Jon Brack will speak for Thimble.'},
    {say:'Stay here. Lend us the drum with the marks on it.',end:'drum',log:'The drum will stand in for Jon Brack.'}),
   ask(thimble,'He remembers my boots? I lost one. I thought I’d dropped it in the lake. All this time I’ve kept the other.','The lookout was aloft when the bell rang. Who was left below?')],
  reward:{gold:26,cordial:1},after:'The late watch has moved along the bench to make room for Thimble.'}
]
export const quests=act.map((j,i)=>({...j,order:order.id,rank:i<4?1:2,...i?{requires:[act[i-1].id]}:{}}))
