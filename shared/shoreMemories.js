// Measured standing places beside the old stones. Last two numbers are
// heading from the player to the work, and the height of the ground under it.
// Keep the stone and the physical remains clear of one another.
const places={
 rise:['great-lakes-outlet',36494.13,-8233.53,0,16.34],
 sluice:['beaver-dam-1761',40344.91,-7017.63,5.105,8.18],
 thorn:['voyageur-hawthorns',38514.26,-1339.71,5.498,1.56],
 bale:['hbc-sturgeon-river',-1282.26,-10053.38,3.142,1.63],
 raft:['callander-raft',42133.11,2284.79,4.32,0.45],
 keg:['ferguson-nails',34292.48,-7818.26,4.119,11.54],
 cache:['cache-bay-name',-6263.96,-14019.21,.363,9.92],
 lift:['jackladder',41465.60,4541.42,0.393,6],
 sill:['cache-bay-fire',-6324.42,-13688.51,.99,2.75],
 ford:['drowned-shore',37415.20,-977.94,4.32,0.45],
 wall:['west-bay-camps',-24496.00,3100.98,0,2.56],
 belle:['northern-belle',33708.67,-7680.44,2.749,0.62],
 dogs:['nurse-dogteam',43364.35,1818.98,1.178,36.41],
 plate:['fallen-chimneys',34445.47,-7642.90,4.159,8.37],
 hatch:['shadflies',33856.81,-7553.45,3.534,0.4],
}
function work(k,label,text){
 const [stone,x,z,yaw,floor]=places[k]
 return {do:'find',work:'shore-'+k,stone,x,z,yaw,floor,r:1.1,label,text,log:text}
}
const answer=(say,end,after,reward)=>({say,end,after,reward})
function story(id,giver,title,skill,offer,ask,tasks,text,...options){
 const {x,z}=tasks.at(-1)
 return {id:'shore.'+id,giver,title,personal:true,kind:'mystery',skill,offer,ask,
  reward:{standing:{human:5}},steps:[...tasks,{do:'choose',x,z,r:3,label:title,text,options}]}
}
export const shoreStories=[
 story('rise','italian-navvy-camp.pietro','The Wrong Way Down','navigation',
  'I put a cup under the old spill at the pass. Came home dry. My grandfather said there used to be whole lakes pouring through there. Will you try his little tipping trough? I think he put the spout on backwards.',
  'I’ll run a little water through it.',[
   work('rise','Try the tipping trough at the old outlet','A lift no thicker than a thumbnail sends the water out the other end. The high bank has a bed of round stones. Once, the upper lakes ran east through here. Then the land rose.')
  ],'There are two places for a cup. One under the dry lip, one under the running water.',
  answer('Put a cup under each.','The old mouth','A traveller drinks at one end. At the other a small boy lies flat on his belly, looking upstream through the dry lip.',{willowtea:3}),
  answer('Hang the dry cup up as a bell.','A bell for the pass','The first wind rings the cup. Further down the pass a mule answers.',{tools:2})),
 story('water','portage-landing.clara','The Length of a Drink','sailing',
  'A man here once put his canoe below a beaver dam, cut a gap and rode the water out. We teach the children with a trough and a little boat. I’ve lost three boats today. Would you catch the next one?',
  'I’ll set a stop before I let the water go.',[
   work('sluice','Catch the little canoe at the old carry','A rush of water. The canoe noses up against the stop. Three more little boats lie in a neat row under the trough.')
  ],'All three have wee tooth marks in the gunwales. A pup waits at the foot of the run.',
  answer('Give him the fourth boat.','Four good catches','He runs it straight back up to the head of the trough. He’s learnt the other half of the game.',{spitfish:3}),
  answer('Make him a stick with a prow.','A fleet of his own','While you cut the point he sits with one paw on the stick. He knows already.',{bark:4,gum:3})),
 story('thorn','sunshade-cove.silas','What the Paddlers Spat Out','survival',
  'My gran could follow the canoe carry with her eyes shut. Hawthorn blossom all along the bend. She said the men ate dried meat with haws in it and spat the stones. See if you can trace the path down to the old ford.',
  'I’ll start where they shouldered the canoes.',[
   work('thorn','Raise the carry yoke by the hawthorns','On the underside of the yoke, two hollows just a neck apart. A sprig has grown through one. The old carry bends west to the water.'),
   work('ford','Sight along the drowned path','The stakes run straight out into the lake and go under one by one. The shore was out there once. The water has come up over the road.')
  ],'An empty notch in the signpost. Where does a path end when the water has walked up it?',
  answer('Point out over the water.','The old ford','Seen end on, the stakes make one post. From here you can still walk the whole way with your eyes.',{nightdrops:2}),
  answer('Turn the sign back towards the blossom.','Dry feet','A lost man coming up from the water will meet a row of white trees. How they came here is anybody’s guess.',{trailbread:4})),
 story('post','salt.market','Three Addresses','speech',
  'We moved the fur trade to an island, then up the Sturgeon. My grandfather could tell you the weight of every bale we carried. Which island? He’d get out his scales. Have a look under the old trade weights.',
  'I’ll see what he left on the riverbank.',[
   work('bale','Balance the river scales','One weight bears the mark of the old post. The next has the river bend. Between them a loose weight, rubbed quite smooth. It fits either pan.')
  ],'There’s room to strike a mark on the smooth weight. Three islands are in sight on the trader’s old drawing.',
  answer('Cut three islands.','As many as we know','For the first time in years the old traders agree on something. All three say you have left one out.',{bar:3}),
  answer('Leave the face smooth.','A thumb on the scale','A trader takes the weight without looking. His thumb settles in the worn place like a foot in a stair.',{cloth:4})),
 story('raft','the-magistrate.vatcher','Everything They Owned','shipwright',
  'The ox road ended. They made a raft and took the whole household over to this shore. I have the list here. Six chairs. Five people. Will you sound the lashings for me? I’ve a mind to count again.',
  'I’ll look beneath the chairs.',[
   work('raft','Tighten the shore end of the raft','A loop of hide comes up through the decking, still knotted round the sixth chair. The seat has a hole in it. Underneath is a little stone pot.')
  ],'The smallest member of the household owned two chairs.',
  answer('Leave the extra chair tied down.','A seat at sea','It must have been a long crossing. Somebody carved a row of ducks where a small hand could reach.',{salve:2}),
  answer('Rig it as a step ashore.','One foot at a time','Set on its side the chair makes two safe steps. The ducks go up the bank in single file.',{tools:2})),
 story('nails','crown.local','Where to Send the Nails','crafting',
  'First house on a bay without a name. Where do you send the nails? Grandfather said the answer was on the keg. There’s a hoop cutting right through the words. Can you ease it down?',
  'I’ll keep the staves together.',[
   work('keg','Free the writing on the keg','TO THE NORTH BAY OF THE LAKE. The letters begin a thumb high and dwindle to the size of ants. Below them somebody has tried a shorter hand.')
  ],'Two words under the hoop. North Bay. The carpenter has enough nails left for a sign.',
  answer('Put the two words on the road.','A short address','Below the name a later hand adds an arrow. Another adds the distance. The sign will need a longer board.',{tools:2}),
  answer('Leave the address on the keg.','By the keg','A carter sets down a parcel beside it. Before evening there are four. All for the north bay.',{bar:3})),
 story('beds','saint.local','How Many Can You Sleep?','provisioning',
  'The bay got its name from a cache of food for the timber gangs. When the mill burnt, thirty buildings went. Two hundred people needed beds. Gran had a reckoning for a night like that. Start at the cache.',
  'I’ll count the spare sacks.',[
   work('cache','Let down the flour rack','A hundred empty sacks, paired mouth to mouth. A twist of straw in the corner of each. A mark on the rack matches the scorched sill down by the bay.'),
   work('sill','Fit the black sill into the new wall','Inside the joint are two hundred short cuts, in pairs. A sack apiece for bedding. The children shared the long ones.')
  ],'One small cut has been made deep enough for a peg. Someone has hung the key to a house on it.',
  answer('Hang a clean sack there with it.','The first bed','The blue stripe on the sack runs straight through the scorch mark. You leave it folded back, ready to take straw.',{bannock:4}),
  answer('Put the key on the outside.','No knocking','The key turns. The new door swings in on a room wide enough for a long table and a row of beds.',{cloth:4})),
 story('lift','wasi-crossing.gideon','Uphill to the Water','crafting',
  'Wrong side of the watershed for the timber. So they set the falls to dragging logs uphill. I can get a log to climb. What I can’t get it to do is let go. Try the little ladder by the falls.',
  'I’ll take the top end.',[
   work('lift','Free the hook at the crest','At the turn, the hook drops out by its own weight. One log rolls clear. The hook comes back underneath, hungry for another.')
  ],'A bell rope and a brake rope hang beside the wheel. The man at the foot can’t see over the crest.',
  answer('Lead the brake rope down to him.','His own two hands','He stops the whole hill with one pull. Then he takes his time doing up a boot.',{tools:3}),
  answer('Set the bell to ring for each log.','A tune for two','One ring at the crest. Two knocks from below. Four seasons they worked this hill, and there was time for music.',{bar:4})),
 story('wall','pikes-narrows.nora','Hold It Further Out','fishing',
  'At the old fishing camp they carved every guest’s best fish, life size. My mother’s there twice. Once when she was a girl and once when she was old. Same fish. Will you take a measure?',
  'I’ll put the two boards together.',[
   work('wall','Compare the two carved fish','The notches match. So does a slip of the knife at the tail. All along the shed the fish are cut from separate boards.')
  ],'One board has no fish at all, only two small hands. Under them, in a child’s careful letters, it says MOTHER ON THE DAY WE CAUGHT NOTHING.',
  answer('Leave the board bare.','A whole day','Nothing is cut over those hands. She stood up to her knees in the water all day with that child.',{spitfish:4}),
  answer('Carve a very little fish there.','The one she told me about','The tail runs off the edge of the board. Tomorrow somebody will swear it was bigger.',{oil:3})),
 story('belle','italian-navvy-camp.dante','A Boat’s Length of Light','salvaging',
  'The Belle burnt tied up. You could see the fire in the windows across the bay. My father went down to the empty berth every summer after that with a brush and a pan. What was he sweeping up?',
  'I’ll look along the old mooring.',[
   work('belle','Turn the burnt mooring block','Beneath the char, a pale wing. Then a hundred. A row of empty lamp hooks leads east along the strand.'),
   work('hatch','Open the lamp on the strand','Shadfly wings fill the lantern to the wick. On the first warm night the flies came up, he lit the whole length of her in lamps.')
  ],'One hook a pace past the rest. Beyond the bow, out over nothing.',
  answer('Put a lamp there for the bowsprit.','Under way','That last light hangs clear of the shore. The least breath of wind starts the Belle out across the bay.',{oil:4}),
  answer('Leave a dark space to board by.','A place in the line','Your shadow fits the gap. For a moment you are standing at the head of a gangplank.',{nightdrops:2})),
 story('rounds','lost-milestone.verrall','The Last Dog Home','survival',
  'I cut the mile stones. The dogs never needed them. They took the nurse on her winter rounds and brought her home asleep. There’s a short trace on the old sledge I’ve never understood. Would you lay out the team?',
  'I’ll try the traces against each other.',[
   work('dogs','Lay out the nurse’s harness','The short trace won’t reach a collar. It runs from the nurse’s wrist to a little bell on the medicine box. A pull from inside the blankets could wake her.')
  ],'An old mitten still holds the loop. It’s the size of a wren.',
  answer('Leave the loop inside the blankets.','Within reach','You try the pull with one finger. The bell is barely audible from here. With an ear against the box it fills the world.',{poultice:3}),
  answer('Run another loop to the driver.','An answer','A tug from the front lifts the little mitten. A tug from the back sets it down.',{cordial:2})),
 story('plate','italian-navvy-camp.marco','The Blue Plate','crafting',
  'The night the chimneys fell, our bed danced half across the room. That’s how Grandmother told it. Then she’d take out a blue plate. Will you fit the broken pieces by the old hearth? I’d like to know why she kept it.',
  'I’ll match the edges.',[
   work('plate','Fit the pieces on the new hearth','The blue line makes a river. Halfway across, the two ends of a painted bridge meet for the first time in years.')
  ],'Under the glaze, two sets of initials. One cut while the clay was wet, one scratched in much later.',
  answer('Bind the pieces together with wire.','One crossing','You twist the ends flat. The bridge will hold as long as nobody asks the plate to hold soup.',{bar:2,cloth:2}),
  answer('Set one half on either side of the hearth.','Two banks','You sit between them to warm your hands. From here the river runs straight across your knees.',{willowtea:3}))
]
