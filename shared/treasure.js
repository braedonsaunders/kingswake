// Buried things, and the drawings that lead to them. Every spot is a real one,
// and every drawing is made from the real shoreline there. r is how much of the
// lake the drawing shows to either side.
// A course is read from the named feature towards the hiding place.
// The pencil views were taken from a skiff's height, 47 m off the cache.
const page=(name,x,z,r,gold,text,detail)=>({name,x,z,r,gold,text,...detail})
export const charts={
 gullWake:page('A bell without a tongue',-33315,2353,920,27,'In Warren Bay the bell went over first. The box followed. Look down four metres for the brass lock.',{bearings:['Gull Island','Blind Bay'],bed:-4.08}),
 rushes:page('The short oar',-35597,9253,450,25,'Daoust Bay. Row east-north-east, 068°. When the banks fit the drawing, go another forty-seven metres straight on. Reach under the bow.',{view:23,bed:-1.14}),
 redThwart:page('A red thwart',-26185,3868,520,33,'Look due south in Rogers Bay. The man in the bow drew this. He counted forty-seven metres from here to the box, then fell in measuring the last one.',{view:25,bed:-1.4}),
 thimble:page('The sailmaker’s thimble',-25333,-84.75,680,38,'Jennings Point. A seam in the rock just above the water swallowed my thimble. On a second visit, with a mallet, it swallowed rather more.',{bearings:['Playfair Point','Merganser Bay'],cache:true}),
 littleOak:page('Ink of the owl',-10510,-4398,520,42,'Little Oak Island. Moon milk dries as clear as water. Hold the leaf open between nine at night and four in the morning.',{night:true}),
 table:page('One place laid',-5653,1045,610,48,'Jennings Island. I laid the table on the beach. When I turned round the lake had eaten everything but the salt. Look for two crossed sticks.',{}),
 gullWing:page('The right wing',13139,-5694,630,54,'A gull cut down the middle. Duncan at Goose Island Landing folded the other wing into his hat.',{half:'goose-island-landing.duncan',joined:'The gull flies again. Duncan has pencilled “Burritt Island” under its feet. Dig where the sticks cross.'}),
 redWater:page('A washerwoman’s curse',19722.25,6697.75,470,58,'Rusty Rock, you stained my sheet, / you turned my Sunday linen red. / Three steps up from dripping feet, / I wedged my wash beneath your head.',{verse:true,cache:true}),
 fiddle:page('The fiddler’s elbow',35171,-4682,570,65,'First Rocky Point. Face west-north-west, 293°. Put the bow in the middle of the drawing. Row forty-seven metres. The fiddle case lies in a crack on the bank.',{view:57,cache:true}),
 plum:page('The very last plum',41825,2300,760,72,'East Morrison Island. We planted the stone so close to the water that even a very small tree would need to know how to swim. Dig between the crossed sticks.',{bearings:['Callander Bay','Wasi Falls']})
}
export function readable(h,p,w){
 if(h.half&&!p.tales?.includes('joined.'+h.half))return false
 const clock=((w.time+620)%2400+2400)%2400
 return !h.night||clock>=2100||clock<400
}
export function otherHalf(p,w,key){
 return p.maps?.find(id=>charts[id]?.half===key&&!w.province.sites.found['hoard.'+id]&&!p.tales.includes('joined.'+key))
}
export const hoards={
 elbow:{name:'Where the lake bends its arm',x:-34504,z:-121,r:1500,gold:34,text:'It goes along quite straight for miles, and then it remembers something, and turns. I sat on the inside of the bend and ate my lunch. Then I buried the plate.'},
 oak:{name:'Not that Oak Island',x:-38694,z:-1984,r:1300,gold:46,text:'People have spent two hundred years and a great deal of money digging on an island of this name, somewhere else. Nobody has ever tried <i>this</i> one. I find that very funny. You will not need a pump.'},
 coopers:{name:'The barrel maker’s share',x:-37546,z:-3103,r:1200,gold:38,text:'Up the West Arm, past the narrow part, where a man once made barrels. He said he could never find a safe place to keep his money. He was standing on it at the time.'},
 littles:{name:'One of the small ones',x:-40866,z:-718,r:1100,gold:30,text:'There are several of them. They are all little. It is on the little one. No: the <i>other</i> little one.'},
 bigcut:{name:'The shortcut',x:-35487,z:4868,r:1400,gold:36,text:'There is a big one and there is a small one. The small one is quicker and the big one is prettier. I took the big one, twice, once each way, and dug a hole in between.'},
 playfair:{name:'A fair game',x:-27095,z:2520,r:1300,gold:32,text:'We played cards for it all night, out on the point, and nobody would admit to losing. So we put it in the ground. Whoever comes back for it first is the one who <i>needed</i> it.'},
 umbrella:{name:'For a rainy day',x:-16628,z:62,r:1100,gold:42,text:'It is the shape of what you hold over your head. I have been saving this for a rainy day, and then every time it rained I did not feel like rowing.'},
 gulls:{name:'Guarded by four hundred',x:-16450,z:-4459,r:1300,gold:40,text:'You will hear it before you see it. Wear a hat. I am quite serious about the hat.'},
 hardwood:{name:'The middle of three',x:-13407,z:-5616,r:1800,gold:38,text:'One to the west and one to the east, and the good trees all in the middle. We cut one down, and had a think, and stopped. The stump has the best view.'},
 snake:{name:'Do not put your hand in there',x:-8748,z:-8462,r:1300,gold:44,text:'There are no snakes. I called it that so that people would leave it alone. There was <b>one</b> snake. He knows about the box. He is all right.'},
 ferris:{name:'Mouth of the round bay',x:-6743,z:-10222,r:2400,gold:34,text:'Go in at the front door, and it is just on your right-hand side, where you would keep the umbrellas.'},
 fisher:{name:'The one that got away',x:8584,z:2727,r:1500,gold:36,text:'Everyone fishes off the end of the point. Everyone. Forty years. And not one of them has ever turned round.'},
 manitou:{name:'The smaller brother',x:24916,z:-1868,r:2600,gold:48,text:'Five islands stand together in a ring, in the open lake, and they are the rim of something that blew up. Not the great one. The one that is always being compared to him.'},
 beacon:{name:'Under the old fire',x:26901,z:9374,r:1500,gold:40,text:'They used to burn a fire on it so that people could find the river. When they stopped, nobody took the ashes away. Dig in the black.'},
 stormy:{name:'Well named',x:28086,z:9011,r:1500,gold:44,text:'It went from glass to six feet in the time that it takes to say so. I was ashore by then, holding on to a tree. I promised that if I got home I would give it all away. I am a person of my word, but I did not say to <i>whom</i>.'},
 lonely:{name:'Nobody for miles',x:27648,z:5777,r:1700,gold:42,text:'There is only one, and it is a long way from the others, and it has been called what it is called since before there was anybody to feel sorry for it. I stayed a week. We got on very well.'},
 ...charts
}
export const hoardIds=Object.keys(hoards)
// Letters in bottles. Whoever wrote them did not expect an answer.
export const letters=[
 'To whoever finds this: the fish are at the third weed bed past the point. I am telling you because you will never find the point.',
 'If you are reading this you are holding it the right way up. Well done. Most of them were not.',
 'HELP. I am marooned on an island. (Later.) It is not an island. I walked round the back. Please ignore.',
 'I told her that I would write every day. There are two hundred and eleven more of these.',
 'We launched her this morning in front of everybody, with a band. We had not put the plug in. She is directly underneath where I threw this.',
 'It is so flat tonight that there are two skies. I did not know who else to tell.',
 'Dear Lake. You have had: one boot, one good knife, a dog (returned), my hat, and my uncle’s hat. I should like us to call it even.',
 'There are three skunks who cross the road at the camp every evening, in single file, like people with an appointment. Nobody knows where they go. I followed them once. I will not be doing that again.',
 'The ice spoke all night. If you have never heard it: it is like a very large door, a very long way off, that nobody is ever going to be able to shut.',
 'I have rowed right round it, keeping the shore on my left. It took five weeks. When I got home I found that I had left the lamp on.',
 'The fog came down the lake this morning like a white wall, with the sun on it. It took the island, and then the dock, and then my coffee. I sat inside it for an hour. It was the quietest I have ever been.',
 'If found, please return this bottle. It is a good bottle.',
 'I keep a rock in the bow. I would like it recorded, somewhere, that he was very brave.',
 'Whoever you are, I hope that somebody is waiting for you with the lamp lit. If nobody is: come to the camp. Round Bay, west end. Say that Odile owes me one.',
 'Black flies: 1. Me: 0. This is my last clean piece of paper, and I am spending it on that.',
 'I saw it. It came up beside the boat and it was longer than the boat and it had a face like a very old man who has just been told some news. I am not going to say a word to anybody. I am only going to put it in a bottle.'
]
// Wishes, written on paper lanterns and let go from the stage in Keith’s Bay.
export const wishes=[
 'that he comes home before the ice','more of this, please','a dog','that the roof holds','that she knew','one more summer','to be brave about it','for you, whoever is reading it','a boat of my own, and a bay to keep it in','nothing. I came down to say thank you'
]
// People who are very glad to see you.
export const strays=[
 ['“Out of wind, out of oars, out of <i>biscuit</i>. You are the best-looking boat I have ever seen in my life.”'],
 ['“Do not laugh. It was the plug. It is always the plug.”'],
 ['“There is a rock there,” they say, pointing. “It is not on the chart. I have now put it on the chart.” They have. With the boat.'],
 ['“I have been sitting on this for nine hours, and I have named every one of my toes. Ask me anything.”'],
 ['“It went round and round without me! I fell out, and it just kept going round! I was so <i>angry</i>, and then I was so <i>impressed</i>.”']
]
// What bobs about out there, how close it has to come, and how often.
export const adrift={
 bottle:{near:32,odds:5,name:'A bottle, with something in it'},crate:{near:32,odds:3,name:'Cargo, adrift'},stray:{near:30,odds:2.4,name:'Somebody sitting on a boat that is upside down'},lantern:{near:12,odds:5,night:true,name:'A paper lantern, still lit'}
}

// Select one reachable bottle. A skiff's bow is well ahead of its oarsman.
export function bottleAt(list,q){
 if(!list?.length||!q||q.aboard||q.deck||q.ride||q.gang||Math.abs(q.y)>2.1||q.depth>1.25)return
 let near=q.row?4.6:2.65,found
 for(const o of list){
  if(o.k!=='bottle')continue
  const d=Math.hypot(o.x-q.x,o.z-q.z)
  if(d<near){found=o;near=d}
 }
 return found
}

// The hand has to reach the lid. Standing on the pier directly above it
// or looking through a bank does not count. Shallow boxes can be waded to.
const boxes=Object.entries(charts).filter(([,h])=>h.cache||h.bed!=null)
export function reachChest(w,p,q,chart){
 if(!q||p.hp<=0||q.aboard||q.deck||q.row||q.ride||!Number.isFinite(q.x+q.y+q.z))return
 for(const [id,h] of boxes){
  const dx=h.x-q.x,dz=h.z-q.z
  if(dx*dx+dz*dz>4||w.province.sites.found['hoard.'+id]||!p.maps.includes(id)||!readable(h,p,w))continue
  const bed=chart.height(h.x,h.z),wet=h.bed!=null
  if(wet&&(!chart.water(h.x,h.z)||Math.abs(bed-h.bed)>.3))continue
  if(h.bed< -2&&(!q.swim||!(q.depth>.44&&q.depth<=10)||Math.abs(q.y+.59+q.depth)>.2))continue
  const y=q.y+1,dy=bed+.42-y,d=Math.hypot(dx,dy,dz)
  if(d<=2&&!chart.ray({x:q.x,y,z:q.z},{x:dx,y:dy,z:dz},d))return {id,label:'Open '+h.name}
 }
}
