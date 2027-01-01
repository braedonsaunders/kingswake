import {crowns} from '../purse.js'
import {cradle} from '../fortyOars.js'
// The original survey of the lake, in local metres. +Z faces the approach.
export default [
{
 id:"slow-echo",
 size:"stop",
 kind:"Echoing cliff",
 on:"bush",
 wild:true,
 name:"The Slow Echo",
 x:8847,
 z:16633,
 yaw:-0.78,
 r:34,
 sight:[
  [-14,-1,10],
  [0,18,18],
  [14,16,14]
 ],
 text:"A sheer rock wall rises straight out of the brush. A painted post stands at the foot, facing the stone.",
 buildings:[
  {"id":"shelter","type":"leanto","x":8.5,"z":-3.2,"a":-1.5,"name":"Listening Shelter","paint":6706242,"seed":41}
 ],
 props:[
  {"id":"echo-post","type":"sign","x":0,"z":0,"a":1.25,"text":"SHOUT HERE\nRETURN TOMORROW"},
  {"id":"horn-rock","type":"stones","x":3.4,"z":-2.2,"a":0},
  {"id":"wait-bench","type":"bench","x":-3.8,"z":-1.8,"a":0.35},
  {"id":"cairn-lantern","type":"lantern","x":-4.5,"z":0.8,"a":0}
 ],
 paths:[
  [-14,-1,-6.5,-0.4,1.4],
  [-6.5,-0.4,0,0,1.4],
  [0,0,-3.8,-1.8,1.1],
  [0,0,6.5,-3,1.1]
 ],
 finds:[
  {"id":"slate","x":3.4,"z":-2.2,"y":0.85,"label":"Read the chalked times","text":"A flat stone scratched with hours. 8:10, Halloo. 11:40, Where is the kettle. 3:15, Tell Mrs. Amory he is asleep again. A silver crown sits weighted under a pebble.","give":{"gold":1}}
 ],
 people:[
  {"id":"amos","name":"Amos Pledger","sex":"m","age":49,"craft":"echo keeper","looks":"woollen muffler, brass pocket watch open in his palm, one ear turned to the rock","temper":"curious","day":[[6,"wait-bench","listens"],[12,"shelter","eats"],[14,"wait-bench","times echoes"],[20,"shelter","rests"]],"home":"shelter","lines":{"hello":["Wait, what time do you make it? Quarter past? Did you hear a dog whistle just as you came over the rise?","Have you tried shouting at the face yet? Did you know it holds a word almost twenty-four hours before letting go?"],"again":["Was that your voice at noon? Did it sound clearer from the cliff than it did when you left it?","Have you ever shouted a question on Thursday, forgotten what you asked, and heard the cliff answer Yes on Friday?"],"evening":["Are you staying past supper? Do you find the owls ever say anything new, or is it the same note every night?"],"rain":["Did you notice how the rain slows it by twenty minutes? Why would wet granite hold a vowel longer than dry?"],"winter":["Have you heard a January echo yet? How could a man’s sneeze keep three days in the frost without losing a sneeze’s worth of sharp?"],"known":["Do you know the fellow who plays harp up at the pines? Why do half his waltzes end up in this wall a day late?"],"trouble":["Who comes all this way to shout a whole recipe for turnip soup at a cliff? Four minutes it took the rock to get through the parsnips."],"about":["Could you check your watch against mine? I timed it with a copper pan at twenty-three hours and fifty-eight minutes, did I miscount?"]},"people":"elf"}
 ],
 doings:[
  {"id":"shout-cow","do":"shout","x":-3.2,"z":1.2,"words":"Has anybody seen a swimming cow?","lines":"Your call climbs the granite and stops dead. Amos checks his watch.","rain":"Wet stone takes the words without a ripple. Come back tomorrow.","flag":"echo-shouted"},
  {"id":"shout-kettle","do":"shout","x":0,"z":0,"words":"Put the kettle on!","lines":"The cliff keeps every syllable. Amos tilts one ear toward the ledge.","flag":"echo-shouted"},
  {"id":"shout-amory","do":"shout","x":3.2,"z":1.2,"words":"Mr. Amory is asleep again!","lines":"Nothing answers off the grey wall. A crow lifts off the pine above the lip.","flag":"echo-shouted","heard":"mr-amory"},
  {"id":"shout-waltz","do":"shout","x":1.6,"z":3.6,"words":"B-flat is still sticking!","lines":"The sheer rock swallows it clean. Return at this hour tomorrow.","flag":"echo-shouted","heard":"pine-ballroom"},
  {"id":"mark-slate","do":"sign-on","x":3.4,"z":-2.2,"y":0.85,"label":"Chalk your time on the stone","needs":"echo-shouted","shut":"Nothing to time yet. Shout at the face first.","lines":["You scratch the hour beneath the last line. Amos compares it with his watch and nods."],"again":["You add a second tally mark beside your hour. Amos taps the chalk dry."]},
  {"id":"listen-bench","do":"listen","x":-3.8,"z":-1.8,"label":"Listen to the rock","lines":["A faint voice drifts off the ledge, a day old: “THREE HOURS FOR A KETTLE.”"],"night":["Only wind in the cedar roots, and somewhere behind it a fiddle finishing a reel from last night."],"again":["A copper pan clangs softly from the cliff face."],"heard":"pine-ballroom"}
 ],
 race:"elf",
 roadside:true
},
{
 id:"black-pool",
 size:"stop",
 kind:"Still water",
 on:"shore",
 wild:true,
 name:"Black Pool",
 x:-7900,
 z:10086,
 yaw:3.14,
 r:30,
 sight:[
  [0,14,11],
  [0,-10,5]
 ],
 text:"Dark water under the cedars. A cedar bench on the rock.",
 buildings:[],
 props:[
  {"id":"seat","type":"bench","x":0,"z":4.5,"a":0},
  {"id":"rock","type":"stones","x":-4.8,"z":3.2,"a":0.4},
  {"id":"landing-canoe","type":"canoe","x":6.5,"z":8.5,"a":-0.65}
 ],
 paths:[
  [0,-12,0,4.5,1.1]
 ],
 people:[],
 finds:[],
 doings:[
  {"id":"sit-pool","do":"sit","x":0,"z":4.5,"y":0.48,"a":0,"label":"Sit on the bench","lines":["The water is dark as tea. A cedar bough dips and lifts."],"night":["A loon calls from the far bend. The water holds the last light."],"rain":["Rings widen and cross on the black glass."],"winter":["The channel keeps a dark seam open along the ledge."],"again":["Nothing has moved except the shadow of the pine."],"flag":"black-pool-sat"},
  {"id":"skim-stone","do":"wave","x":1.6,"z":9.2,"sound":"plunge","label":"Skim a flat stone","needs":"black-pool-sat","shut":"Sit a moment first. The water has not settled yet.","lines":["Three skips across the dark glass, then a fourth nobody expected."],"again":["Two quiet rings widen toward the far cedars."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"portage-constable",
 size:"stop",
 kind:"Portage post",
 on:"shore",
 name:"The Portage Constable",
 x:-5660,
 z:10240,
 yaw:5.5,
 r:34,
 sight:[
  [0,24,14],
  [0,-16,10]
 ],
 text:"A red-painted hut stands beside a cedar pole across the landing. A brass scale sits on the inspection desk.",
 buildings:[
  {"id":"booth","type":"hut","x":-6.8,"z":-5.2,"a":0.25,"name":"Portage Customs","paint":9186856,"seed":51}
 ],
 props:[
  {"id":"jetty","type":"jetty","x":0,"z":8,"to":[0,20],"w":1.8},
  {"id":"bar","type":"fence","x":-3.5,"z":3,"to":[3.5,3]},
  {"id":"desk","type":"table","x":0,"z":-2,"a":0},
  {"id":"lamp","type":"lantern","x":4.2,"z":5.8,"a":0},
  {"id":"flag","type":"flag","x":-5.5,"z":5.2,"a":0,"colour":10365732},
  {"id":"impound","type":"canoe","x":6.2,"z":1.2,"a":-0.4},
  {"id":"wait-bench","type":"bench","x":-5.5,"z":1.2,"a":0.5},
  {"id":"sign","type":"sign","x":5.2,"z":-6.5,"a":0.15,"text":"PORTAGE CUSTOMS\nDECLARE ALL HATS"}
 ],
 paths:[
  [0,-16,0,8,1.5],
  [0,-2,-6.8,-2.5,1.2],
  [0,1,-5.5,1.2,1.1]
 ],
 finds:[
  {"id":"tariff","x":0,"z":-2,"y":0.9,"label":"Read the schedule of duties","text":"Schedule B, in neat purple ink. Birchbark canoes, nil. Salt pork, nil. Felt hats over four inches in the crown, one crown or surrender into bond. A spare silver coin rests under the brass weight.","give":{"gold":1}}
 ],
 people:[
  {"id":"vernon","name":"Vernon Hesketh","sex":"m","age":52,"craft":"customs officer","looks":"brushed serge tunic, pocket inkwell on a string, brass ruler tucked in his belt","temper":"fussy","day":[[6,"desk","checks tariffs"],[11,"jetty","watches river"],[14,"desk","weighs hats"],[18,"lamp","lights post"],[21,"booth","sleeps"]],"home":"booth","lines":{"hello":["Halt at the cedar pole, kindly. Are you crossing from the south bank into the Crown proper, or merely taking air?","Everyone insists this is all the realm on both sides, which only shows nobody reads the revised boundary bulletin of eighty-nine.","Step up to the table and set your hat on the left pan. If you are bareheaded I still have to enter a nil return in column four."],"again":["Back across the line already? I have my purple ink uncorked, so we can clear your papers in two minutes.","A logging crew tried to carry a flat-bottomed skiff through the cedars behind my hut yesterday to dodge the hat schedule. I heard them snapping twigs for half a mile."],"evening":["Lantern goes up at seven so the river traffic sees the bar in time. Nothing worse than an uninspected canoe gliding past in the dark."],"rain":["Wet felt weighs twice as much as dry, which puts honest travellers into the upper bracket, so I make a fair allowance of two ounces in rain."],"winter":["Dog teams have to stop at the pole just the same as canoes. I stamped a lead husky’s collar last January for want of a hat."],"known":["Your slip is already on file, so you may lift the cedar pole yourself whenever you pass through."],"trouble":["There is a grounded barge west of here that has never submitted a harbour manifest since eighty-eight."],"about":["Crown Shore office stopped answering my quarterly returns in ninety-one, which I take to mean the accounts balance to the penny."]},"people":"human"}
 ],
 doings:[
  {"id":"declare-hat","do":"bribe","x":0,"z":-0.6,"cost":{"gold":1},"short":"Vernon taps the brass scale. “One crown for the Crown stamp, or kindly leave your hat in bond.”","label":"Pay the hat duty ("+crowns(1)+")","lines":["He weighs your hat, enters three figures in purple ink, and stamps a paper slip with a firm thump."],"again":["He checks the scale, nods at your previous entry, and initials the margin in purple ink."],"flag":"portage-stamped"},
  {"id":"lift-bar","do":"turn","x":0,"z":3,"needs":"portage-stamped","shut":"The cedar pole is pegged down. Vernon points quietly back to his inspection table.","label":"Lift the portage bar","lines":["The cedar pole swings up with a clean wooden clack. Vernon salutes with two fingers and turns back to his ledger."],"again":["The bar lifts smoothly. Vernon calls out “Safe crossing” without looking up from column four."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"lantern-lilies",
 size:"stop",
 kind:"Quiet cove",
 on:"shore",
 wild:true,
 name:"Lantern Lilies",
 x:-12300,
 z:10500,
 yaw:0,
 r:30,
 sight:[
  [0,16,14],
  [0,-12,6]
 ],
 text:"A sheltered cove tucked out of the French River current. A small shore lamp marks a cedar bench beside the water.",
 buildings:[],
 props:[
  {"id":"seat","type":"bench","x":0,"z":4.5,"a":0},
  {"id":"shore-lamp","type":"lantern","x":-3.8,"z":6.2,"a":0},
  {"id":"boat","type":"canoe","x":5.2,"z":7.5,"a":-0.5},
  {"id":"cove-stones","type":"stones","x":-5.5,"z":3.5,"a":0.2}
 ],
 paths:[
  [0,-14,0,4.5,1.1]
 ],
 people:[],
 finds:[],
 doings:[
  {"id":"light-lily","do":"light","x":0,"z":7.5,"label":"Set a paper lantern on the water","lines":["The little wax cup catches a slow eddy and drifts out among the lily leaves, trailing a pale gold ring."],"night":["The lantern floats out to join six others already turning slowly in the black cove."],"rain":["You cup your palm round the match until the wick takes. The small flame rides steady under the drops."],"flag":"lily-lit"},
  {"id":"sit-cove","do":"sit","x":0,"z":4.5,"y":0.48,"a":0,"label":"Sit by the cove","lines":["Still water held between two cedar banks. Wide lily leaves rock in the small wash."],"night":["Warm dots of candlelight turn slowly along the far reeds without a sound."],"rain":["Fine rain dimples the cove from bank to bank."],"again":["A paper lantern drifts halfway to the opposite cedars and is still burning."]}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"heron-island",
 size:"stop",
 kind:"Granite point",
 on:"island",
 wild:true,
 wildlife:{"kind":"heron","x":2,"z":13.5,"reach":9},
 name:"Heron Point",
 x:-6684,
 z:-7876,
 yaw:8.247,
 r:28,
 sight:[
  [0,16,14],
  [0,-12,7]
 ],
 text:"Pale granite sloping into clear water. A cedar bench faces the open lake.",
 buildings:[],
 props:[
  {"id":"seat","type":"bench","x":0,"z":5,"a":0},
  {"id":"shore-stone","type":"stones","x":-5,"z":4,"a":0.3}
 ],
 paths:[
  [0,-12,0,2.4,1.4],
  [0,2.4,0,6,2.6]
 ],
 people:[],
 finds:[],
 doings:[
  {"id":"sit-heron","do":"sit","x":0,"z":5,"y":0.48,"a":0,"label":"Sit on the point","lines":["Grey water and pale granite. A blue heron lifts from the shallows without a hurry."],"night":["Low stars sit steady on the dark strait."],"rain":["Soft rain mists the far island pines."],"winter":["Wind-swept blue ice stretches clear to the horizon."],"again":["The point is quiet again."],"flag":"heron-sat"},
  {"id":"watch-water","do":"listen","x":3.2,"z":8.5,"needs":"heron-sat","shut":"Rest on the bench first and let the shore grow still.","label":"Wait by the shallows","lines":["Two silver minnows turn together in the clear inch of water over the stone."],"again":["The heron settles back on the far boulder, folding its wings once."]}
 ],
 race:"krell",
 roadside:true
},
{
 id:"birch-tarn",
 size:"stop",
 kind:"Highland tarn",
 on:"shore",
 wild:true,
 name:"The Birch Tarn",
 x:4100,
 z:16600,
 yaw:0,
 r:28,
 sight:[
  [0,16,14],
  [0,-12,5]
 ],
 text:"Tall trunks ring a small green pond deep in the south bush. A cedar bench sits close to the reeds.",
 buildings:[],
 props:[
  {"id":"seat","type":"bench","x":0,"z":4.5,"a":0},
  {"id":"moss-rock","type":"stones","x":4.5,"z":3.5,"a":0.5}
 ],
 paths:[
  [0,-14,0,4.5,1]
 ],
 people:[],
 finds:[],
 doings:[
  {"id":"sit-tarn","do":"sit","x":0,"z":4.5,"y":0.48,"a":0,"label":"Sit by the quiet tarn","lines":["Tall trunks and still green water. Sunlight falls straight down between the leaves."],"night":["Frogs answer one another from both banks of the pond."],"rain":["Rain taps through the high canopy a moment after the cloud passes."],"winter":["Snow lies unbroken across the small round pond."],"again":["The air smells of damp birch bark and moss."],"flag":"tarn-sat"},
  {"id":"dip-hand","do":"wave","x":-1.5,"z":9,"sound":"plunge","needs":"tarn-sat","shut":"Sit a moment first and hear how quiet the hollow is.","label":"Touch the cold tarn water","lines":["Cold spring water right off the granite. A single ring travels all the way to the opposite reeds."],"again":["The pond goes back to glass before your fingers are dry."]}
 ],
 race:"elf",
 roadside:true
},
{
 id:"half-bridge",
 jobs:[cradle],
 size:"stop",
 kind:"Unfinished bridge",
 on:"shore",
 wild:true,
 name:"The Half-Bridge",
 x:-16780,
 z:11440,
 yaw:1.57,
 r:36,
 sight:[
  [0,26,14],
  [-3.5,-15,10]
 ],
 text:"A stout timber bridge walks cleanly out over the French River from a stack of cedar cribbing and stops halfway across.",
 buildings:[],
 props:[
  {"id":"span","type":"footbridge","x":0,"z":6,"to":[0,21],"w":2.2},
  {"id":"end-lamp","type":"lantern","x":1.8,"z":6.4,"a":0},
  {"id":"wood","type":"woodpile","x":-8.5,"z":1,"a":1.2},
  {"id":"sawhorse","type":"sawhorse","x":-6.4,"z":2.6,"a":0.35},
  {"id":"crates","type":"crates","x":-8.2,"z":4.6,"a":0.2},
  {"id":"bench","type":"bench","x":5.2,"z":2.8,"a":-0.45},
  {"id":"sign","type":"sign","x":-3.8,"z":5.8,"a":0.2,"text":"TOWNSHIP BRIDGE NO. 4\nSECOND HALF PENDING"}
 ],
 paths:[
  [-3.5,-15,-1.2,-2.5,1.5],
  [-1.2,-2.5,0,6,1.8],
  [0,4.5,5.2,2.8,1.1],
  [-1.2,-2.5,-6.2,1.8,1.1]
 ],
 finds:[
  {"id":"minutes","x":5.2,"z":2.8,"y":0.65,"label":"Read the council minutes","text":"Council minutes from October old, folded inside an oilskin pouch. Moved and carried: that work cease at pier two until the far township agrees to meet us in the middle. Two cedar planks lean beneath the bench.","give":{"wood":2}}
 ],
 people:[
  {"id":"lottie","name":"Lottie Spicer","sex":"f","age":51,"craft":"bridge clerk","looks":"canvas carpenter apron, red pencil behind her ear, brass tape coiled on her belt","temper":"stubborn","day":[[6,"crates","counts spikes"],[10,"sawhorse","checks beams"],[15,"bench","keeps subscription book"],[19,"end-lamp","lights bridge"],[22,"bench","guards timber"]],"lines":{"hello":["Walk right out to the end and test the stringers with your boot. Best cedar joinery on the French River, and do not let anybody tell you we mismeasured.","The far bank sat ten yards closer in ninety-one before the spring ice shoved it back, which is the only reason pier two looks lonely."],"again":["Good morning! Still waiting on the council across the channel to match our timber, though I have four fresh crowns in the subscription box already.","Walked the planks yourself yet? Once you have inspected the joinery you are welcome to sign the pier-three fund."],"evening":["I hang the lantern at dusk so canoeists do not bump our cribbing. Nobody has ever dented our cedar yet."],"rain":["Wet cedar grips better than dry oak. Step straight out and look at how true those deck bolts still sit."],"winter":["In February you can walk straight off the end onto the ice and cross the rest of the way, which proves the line is completely sound."],"known":["Your name is in the subscription book under Pier Three. When the far township finally turns up, we are putting you first across."],"trouble":["The ferryman upstream keeps telling travellers this bridge goes nowhere, which is only half true."],"about":["My father laid the cribs out of white pine from the north bay. Two men with cant hooks and one mule built every foot of it."]},"people":"krell"}
 ],
 doings:[
  {"id":"walk-span","do":"listen","x":0,"z":20,"y":0.5,"label":"Look over the unfinished end","lines":["The planks stop clean above the dark current. On the far shore, somebody has stacked three stones as if they meant to start too."],"night":["Water mutters round the cedar cribbing underneath while the shore lantern reflects behind you."],"flag":"bridge-inspected"},
  {"id":"fund-half","do":"donate","x":0,"z":5.2,"cost":{"gold":1},"needs":"bridge-inspected","shut":"Walk out to the end of the planks first so Lottie knows you saw the joinery.","short":"Lottie lowers the copper box. “One crown gets us two spikes closer to the far bank.”","label":"Pay into the bridge box ("+crowns(1)+")","lines":["The coin clinks onto four others. Lottie enters your name in her pocket book under Subscribers to Pier Three."],"again":["Another crown for the far span. Total subscribed: {all} entries, still short of cedar."]}
 ],
 race:"krell",
 roadside:true
},
{
 id:"ice-out-post",
 size:"stop",
 kind:"Breakup post",
 on:"island",
 wild:true,
 name:"The Ice-Out Post",
 x:-3140,
 z:4520,
 yaw:0.79,
 r:34,
 sight:[
  [0,22,12],
  [14,-3,9]
 ],
 text:"A yellow flag snaps above an open ledger desk on the island rocks. A copper wire runs from a shore stake down into the bay.",
 buildings:[],
 props:[
  {"id":"plank","type":"footbridge","x":9.5,"z":-1.5,"to":[3.5,0.5],"w":1.4},
  {"id":"rock-east","type":"stones","x":7.5,"z":-5,"a":0.3},
  {"id":"board-table","type":"table","x":0.5,"z":1.5,"a":0.15},
  {"id":"wager-kettle","type":"kettle","x":-3.6,"z":0.2,"a":0},
  {"id":"wood","type":"woodpile","x":-6.2,"z":-2,"a":1.1},
  {"id":"bench","type":"bench","x":-2.5,"z":3.5,"a":0.4},
  {"id":"tripod-lamp","type":"lantern","x":1.2,"z":7.2,"a":0},
  {"id":"flag","type":"flag","x":-4.8,"z":6.2,"a":0,"colour":13736506},
  {"id":"sign","type":"sign","x":3.8,"z":3.8,"a":-0.35,"text":"ICE-OUT WAGER POST\nAPRIL GUESSES ONLY"}
 ],
 paths:[
  [15,-4,9.5,-1.5,1.1],
  [3.5,0.5,0.5,1.5,1.1],
  [0.5,1.5,1,6.8,1.1]
 ],
 finds:[
  {"id":"almanac","x":0.5,"z":1.5,"y":0.9,"label":"Read the breakup almanac","text":"Ten years of breakup dates in blue pencil. old, April 22, 4:10 pm. old, May 1, 7:45 am. old, April 26, 2:18 pm, won by Mrs. Pelletier of Sturgeon’s Gate. A stray silver crown sits in the ink tray.","give":{"gold":1}}
 ],
 people:[
  {"id":"simeon","name":"Simeon Galt","sex":"m","age":64,"craft":"wager keeper","days":[142,133],"looks":"checked wool vest, spectacles on a silver chain, ink-stained fingers","temper":"cheerful","day":[[6,"wager-kettle","boils tea"],[10,"board-table","takes entries"],[15,"tripod-lamp","checks shore stake"],[19,"bench","tallies pot"],[22,"wager-kettle","watches embers"]],"lines":{"hello":["Welcome ashore! Never too early to put your minute down for next April. Every crown goes straight into the pot and the pocket chronometer in my copper box is checked by signal bell twice a month.","People love arguing about whether a wet autumn makes an early spring. Sit down and look at the ten-year book if you want to study the dates!"],"again":["Good to see you back on the island! Did you want to add a second April guess, or check the copper wire down at the stake?"],"evening":["Pretty evening across the bay. Hard to picture three feet of blue ice sitting out there in February, is it not?"],"rain":["Warm rain is what melts the snowpack in April. Stand close to the kettle fire if you want to keep your ink dry."],"winter":["The tripod is painted bright red and standing sixty yards out on the bay ice! Pull the wire tight and wait for spring!"],"known":["I pressed your minute into the April ledger myself. Feel the little notch below the number. The shore stake is ready for you to try again."],"trouble":["Once a pair of boys tried to saw round the tripod in March to win the pot early, and both fell in up to their knees while everybody watched from the rocks."],"about":["We started the pool in eighty-five to give the whole lake something cheerful to look forward to in March. Every settlement sends a page of guesses by snowshoe."]},"people":"gral"}
 ],
 doings:[
  {"id":"place-guess","do":"donate","x":0.5,"z":1.5,"y":0.9,"cost":{"gold":1},"short":"Simeon smiles and taps the copper box. “One crown buys your minute on the April sheet, friend.”","label":"Enter an April ice-out guess ("+crowns(1)+")","lines":["Simeon dips his nib, writes April 24 at 3:15 pm beside your name, and blots it carefully with dry cedar sawdust."],"again":["He opens a fresh line for your second guess. The April pot now stands at {all} entries."],"flag":"ice-out-entered"},
  {"id":"sight-tripod","do":"measure","x":1.2,"z":7.2,"needs":"ice-out-entered","shut":"Enter your minute in Simeon’s book first, then he lets you sight the tripod line.","label":"Sight the breakup marker line","lines":["A taut copper wire runs from the shore stake down to the water’s edge. When the winter tripod goes through the ice, it pulls the brass bell bolted to the table leg."],"winter":["Out on the grey bay ice, the painted red tripod leans slightly east in the wind, holding the copper wire tight."]}
 ],
 race:"gral",
 roadside:true
},
{
 id:"cinder-tarn",
 size:"stop",
 kind:"Old burn",
 on:"shore",
 wild:true,
 name:"Cinder Tarn",
 x:1000,
 z:18220,
 yaw:5.5,
 r:28,
 sight:[
  [0,16,14],
  [0,-12,5]
 ],
 text:"Tall magenta fireweed and silver snags rise beside a dark highland tarn. A weathered bench faces the water.",
 buildings:[],
 props:[
  {"id":"seat","type":"bench","x":0,"z":4.5,"a":0},
  {"id":"burn-stones","type":"stones","x":-4.8,"z":3.5,"a":0.4}
 ],
 paths:[
  [0,-14,0,4.5,1]
 ],
 people:[],
 finds:[],
 doings:[
  {"id":"sit-burn","do":"sit","x":0,"z":4.5,"y":0.48,"a":0,"label":"Sit among the fireweed","lines":["Bright purple stalks stand waist-high around the silver deadwood. Bees work steadily along the bank."],"night":["Pale dead pines stand clear against the stars above the black pond."],"rain":["Wet petals bow heavy over the charred logs."],"winter":["Dry hollow stalks rattle softly above the snow crust."],"again":["The breeze turns the whole hillside purple and grey."],"flag":"burn-sat"},
  {"id":"brush-down","do":"wave","x":2.2,"z":7.5,"needs":"burn-sat","shut":"Sit a moment first and watch the wind cross the stems.","label":"Brush the fireweed seed down","lines":["White silk lifts off the tall stalks and drifts slowly out across the dark tarn."],"again":["A handful of pale fluff catches the draft and rises past the silver snags."]}
 ],
 race:"orc",
 roadside:true
},
{
 id:"beaver-dusk",
 size:"stop",
 kind:"Beaver backwater",
 on:"shore",
 wild:true,
 wildlife:{"kind":"beaver","x":0,"z":16,"lodge":[4,18],"reach":12},
 name:"Beaver Backwater",
 x:-15520,
 z:14000,
 yaw:0,
 r:28,
 sight:[
  [0,16,14],
  [0,-12,5]
 ],
 text:"Still dark water in a deep west bend of the river. Gnawed alder stumps sit beside a cedar bench.",
 buildings:[],
 props:[
  {"id":"seat","type":"bench","x":0,"z":4.5,"a":0},
  {"id":"shore-canoe","type":"canoe","x":-5.8,"z":7.5,"a":0.55},
  {"id":"gnawed-stump","type":"stump","x":4.4,"z":3.8,"a":0}
 ],
 paths:[
  [0,-14,0,4.5,1]
 ],
 people:[],
 finds:[],
 doings:[
  {"id":"sit-beaver","do":"sit","x":0,"z":4.5,"y":0.48,"a":0,"label":"Sit by the backwater","lines":["Fresh woodchips lie bright against the dark mud. The water holds every cedar branch upside down."],"night":["Slow ripples widen from the far reeds without a single bird calling."],"rain":["The backwater turns pewter grey under a steady drizzle."],"winter":["A mound of snow-capped sticks sits quiet near the far bank."],"again":["Only the faint rustle of alder leaves behind the bench."],"flag":"beaver-sat"},
  {"id":"hear-tail","do":"listen","x":1.5,"z":8.5,"sound":"plunge","needs":"beaver-sat","shut":"Sit still on the bench first. A beaver will not show itself to moving boots.","label":"Wait beside the reeds","lines":["A slow V cuts cleanly across the water, then a flat tail slap breaks the glass and leaves only rings."],"again":["Two dark eyes watch from the reed line for ten seconds before slipping under without a sound."]}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"singing-bar",
 size:"stop",
 kind:"Singing granite shoal",
 on:"shore",
 wild:true,
 name:"The Bar That Sings",
 x:-1640,
 z:4600,
 yaw:0.79,
 r:34,
 sight:[
  [0,22,12],
  [-14,-6,9]
 ],
 text:"A low shelf of smooth grey granite stretches into the south bay past a shoulder of boulders. Three tuned cedar stakes stand along the water’s edge where the west wind hums across the wet rock.",
 buildings:[],
 props:[
  {"id":"bar-stones","type":"stones","x":-6.5,"z":-2.5,"a":0.4},
  {"id":"camp-fire","type":"fire","x":-6.2,"z":2.2,"a":0},
  {"id":"bench","type":"bench","x":-3.2,"z":3,"a":0.55},
  {"id":"bar-lamp","type":"lantern","x":4.2,"z":3.4,"a":0},
  {"id":"shore-canoe","type":"canoe","x":5.8,"z":5.2,"a":-0.6}
 ],
 paths:[
  [-14,-7,-7.5,-3.5,1],
  [-7.5,-3.5,-2.5,2.8,1],
  [-2.5,2.8,0,6.5,1]
 ],
 finds:[
  {"id":"reed-notes","x":-3.2,"z":3,"y":0.65,"label":"Read the cedar tuning card","text":"Three pencilled staves on birchbark. West stake, low D. Middle stake, A. East stake, high D. Beneath them: Play them in order while the breeze is up and hear the shoal join in. Two sticks of dry cedar kindling lie under the bench.","give":{"wood":2}}
 ],
 people:[
  {"id":"alvin","name":"Alvin Truelove","sex":"m","age":39,"craft":"shoal listener","looks":"sun-faded linen shirt, bare ankles above rolled wool trousers, cedar whistle on a leather string","temper":"peaceful","day":[[6,[0,6.5],"listens to wind"],[11,"bench","carves reeds"],[16,"bar-stones","tunes stakes"],[19,"camp-fire","tends driftwood"],[22,"bench","rests by embers"]],"lines":{"hello":["Sit right down and take your boots off if you feel like it. The wet sand is warm today and the wind is sitting nicely in the west.","Hear that low hum under the water? When the breeze crosses the shoal at the right angle, the whole point sings like a cellar glass."],"again":["Good to see you back down by the spit. The water is clearer this afternoon than it has been all week.","Try the three cedar stakes from west to east when you have a minute. They match the shoal’s own chord."],"evening":["Best hour of the twenty-four right here. When the sun drops behind the west islands, the granite shelf keeps humming after the breeze settles."],"rain":["Warm summer rain makes the wet granite ring a whole tone lower. Pull your collar up beside the stones and listen with me."],"winter":["Even under January snow the wind across the point makes a clean soft whistle through the dry sedge."],"known":["You caught the whole chord cleanly! Step down onto the wet rock now and hear the bay carry it back."],"trouble":["Nothing to complain about at all. The gulls borrowed half my lunch bread yesterday, and they looked hungry enough to need it."],"about":["I came out here five summers back to mend a gill net, sat down to hear the wind on the granite shoal, and saw no good reason to pack up."]},"people":"dwarf"}
 ],
 doings:[
  {"id":"stake-low","do":"play","x":-3.2,"z":7,"note":0,"order":1,"label":"Tap the west cedar stake (low)","lines":["A warm low tone rises off the wet granite and hangs over the shallow water."]},
  {"id":"stake-mid","do":"play","x":0,"z":7.4,"note":7,"order":2,"label":"Tap the middle cedar stake","lines":["A clear fifth rings out along the spit, lifting right into the west breeze."]},
  {"id":"stake-high","do":"play","x":3.2,"z":7,"note":12,"order":3,"label":"Tap the east cedar stake (high)","lines":["The bright upper note carries over the bay."],"finish":"All three notes meet the low hum of the wet granite shelf and swell together into one clear chord across the water.","flag":"bar-tuned"},
  {"id":"listen-bar","do":"listen","x":0,"z":8.8,"needs":"bar-tuned","shut":"Sound the three cedar stakes in order from west to east first to wake the bar.","label":"Listen on the wet granite shelf","lines":["Under your boots the whole granite shelf hums steady and warm, carrying out toward the open islands."],"night":["Stars double in the calm wash while the shoal holds one long golden note."],"again":["The west breeze strokes the wet rock and answers with the same gentle hum."]}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"reed-mirror",
 size:"stop",
 kind:"Sheltered bay",
 on:"shore",
 wild:true,
 name:"Reed Mirror",
 x:-10196,
 z:15211,
 yaw:5.895,
 r:28,
 sight:[
  [0,16,14],
  [0,-12,5]
 ],
 text:"Wide still water tucked deep in the southwest bush. A single cedar bench faces the open channel.",
 buildings:[],
 props:[
  {"id":"seat","type":"bench","x":0,"z":4.5,"a":0},
  {"id":"shore-rock","type":"stones","x":-4.8,"z":3.5,"a":0.3}
 ],
 paths:[
  [0,-14,0,4.5,1]
 ],
 people:[],
 finds:[],
 doings:[
  {"id":"sit-mirror","do":"sit","x":0,"z":4.5,"y":0.48,"a":0,"label":"Sit beside the mirror water","lines":["Every cloud lies upside down on the still bay. Not a single boat wake crosses the channel."],"night":["Pale water holds the whole sky between two dark lines of spruce."],"rain":["Soft silver rings spread across the channel from reed to reed."],"winter":["Flat white ice runs unbroken toward the far pines."],"again":["A single cedar waxwing tilts on a reed stem ten feet from the bench."],"flag":"mirror-sat"},
  {"id":"watch-reeds","do":"listen","x":2.2,"z":7.5,"needs":"mirror-sat","shut":"Sit on the bench a moment first and let the bank grow quiet.","label":"Watch the reed line","lines":["A painted turtle slides silently off a submerged log and leaves three widening rings."],"again":["Two dragonflies hover blue and still above the shallow gravel."]}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"the-sumac-bank",
 size:"stop",
 kind:"River bank",
 on:"shore",
 name:"The Sumac Bank",
 x:-16580,
 z:14300,
 yaw:-1.57,
 r:28,
 wild:true,
 text:"A ferny granite bank bright with red sumac above the wide French River reach. One weathered bench faces west over the evening water.",
 sight:[
  [0,26,14]
 ],
 buildings:[],
 props:[
  {"id":"sumac-bench","type":"bench","x":0,"z":2.5,"a":0},
  {"type":"stones","x":-4.5,"z":1.2,"a":0.4}
 ],
 paths:[
  [0,-14,0,3.5,1.1]
 ],
 doings:[
  {"id":"sumac-seat","do":"sit","x":2.2,"z":5.2,"a":0,"y":0.22,"label":"Sit in the sumac","lines":["Slow river water catches the late light past the dark pine points to the west.","Warm bracken and red sumac rustle softly behind your shoulders."],"night":"White starlight trembles in the slow current across the narrows."}
 ],
 finds:[],
 people:[],
 jobs:[],
 race:"human",
 roadside:true
},
{
 id:"the-beaver-pond",
 size:"stop",
 kind:"Quiet pond",
 on:"shore",
 wildlife:{"kind":"beaver","x":-2,"z":16,"lodge":[-6,14],"reach":14},
 name:"The Beaver Pond",
 x:-26671,
 z:13220,
 yaw:-1.57,
 r:28,
 wild:true,
 text:"Still dark water pooled behind a mossy bank in deep timber. Across the pond, a wooded granite slope catches the evening sun.",
 sight:[
  [0,24,14],
  [0,-14,10]
 ],
 buildings:[],
 props:[
  {"id":"pond-bench","type":"bench","x":0,"z":1.4,"a":0},
  {"type":"stones","x":3.8,"z":0.4,"a":0.3}
 ],
 paths:[
  [-2.2,-10,-0.8,-2,0.75],
  [-0.8,-2,0,1.8,0.75]
 ],
 doings:[
  {"id":"pond-seat","do":"sit","x":-2,"z":2.8,"a":0,"y":0.25,"label":"Sit above the still pond","lines":["Circles widen from a rising trout and smooth out again before they reach the reeds.","Cool spruce shade behind you, warm light on the far rock bank."],"night":"Tree frogs answer each other from opposite ends of the pond."}
 ],
 finds:[],
 people:[],
 jobs:[],
 race:"vesk",
 roadside:true
},
{
 id:"the-fireweed-burn",
 size:"stop",
 kind:"Inlet bank",
 on:"shore",
 name:"The Cattail Reach",
 x:-24320,
 z:12140,
 yaw:1.57,
 r:28,
 text:"A low mossy bank tucked behind tall cattails and sweetgale on a calm eastern inlet. Across the still water, sunlit spruce climbs the far bank.",
 sight:[
  [-18,14,14],
  [0,26,14]
 ],
 buildings:[],
 props:[
  {"id":"burn-bench","type":"bench","x":2.2,"z":0.4,"a":-0.85},
  {"type":"stones","x":5.2,"z":-1.4,"a":0.5}
 ],
 paths:[
  [4.5,-10,2.8,-0.6,0.75]
 ],
 doings:[
  {"id":"burn-seat","do":"sit","x":2.2,"z":0.4,"a":-0.85,"y":0.58,"label":"Sit behind the cattails","lines":["Cattail heads nod in the light breeze while the calm inlet holds the sky.","Sweetgale and warm marsh water scent the air beside the bench."],"night":"Mist lifts in thin white ribbons off the calm inlet below."}
 ],
 finds:[],
 people:[],
 jobs:[],
 race:"vesk",
 roadside:true
},
{
 id:"still-bay-shelf",
 size:"stop",
 kind:"Granite point",
 on:"shore",
 name:"Still Bay Shelf",
 x:-18750,
 z:12500,
 yaw:-1.57,
 r:28,
 text:"A broad flat shelf of bare Shield granite sloping clean into deep western water. Far across the bay, pines stand sharp against the sky.",
 sight:[
  [0,26,16],
  [0,-14,10]
 ],
 buildings:[],
 props:[
  {"id":"shelf-bench","type":"bench","x":0,"z":2,"a":0},
  {"type":"stones","x":4.4,"z":0.8,"a":0.2}
 ],
 paths:[
  [1.8,-10,0.4,1.2,0.7]
 ],
 doings:[
  {"id":"shelf-seat","do":"sit","x":-2.2,"z":4.4,"a":0,"y":0.24,"label":"Sit on the granite shelf","lines":["Bare stone holds the afternoon warmth long after the wind drops off the water.","Clear deep water laps twice against the shelf and falls still."],"night":"The long western water holds a pale band of sky after the woods go black."}
 ],
 finds:[],
 people:[],
 jobs:[],
 race:"dwarf",
 roadside:true
},
{
 id:"tin-dipper",
 name:"The Copper Dipper",
 x:-37095,
 z:4909,
 yaw:1.743,
 text:"One cup hangs by the pump.",
 size:"stop",
 kind:"Footpath",
 on:"bush",
 r:20,
 wild:true,
 sight:[
  [0,39,5],
  [0,-16,4]
 ],
 paths:[
  [0,18,0,-18,1.4],
  [0,1,-3,1,1.3]
 ],
 buildings:[],
 props:[
  {"type":"lantern","x":-3.8,"z":0.8,"a":1.8},
  {"type":"pump","x":-2.5,"z":0,"a":0.4},
  {"type":"stones","x":-3.2,"z":-0.2,"a":0.1},
  {"type":"bench","x":2.9,"z":1.5,"a":-1.57}
 ],
 doings:[
  {"id":"draw-water","do":"drink","x":-2,"z":0.8,"y":0.9,"label":"Pump a cup of water","sound":"creak","lines":["Iron at first. Then cold enough to hurt your teeth.","The water runs clear at once."],"winter":"A thin wafer of ice floats up in the cup."},
  {"id":"dipper-seat","do":"sit","x":2.9,"z":1.5,"y":0.46,"a":-1.57,"label":"Sit by the spring","lines":["A drop falls. Then another."]}
 ],
 finds:[],
 people:[],
 jobs:[],
 race:"human",
 roadside:true
},
{
 id:"lesson-outside",
 name:"The Practice Room",
 x:-37383,
 z:7676,
 yaw:-2.18,
 text:"The harp has been moved well out of earshot.",
 size:"stop",
 kind:"Footpath",
 on:"bush",
 r:20,
 wild:true,
 sight:[
  [0,39,5],
  [0,-16,4]
 ],
 paths:[
  [0,18,0,-18,1.4],
  [0,1,-3,1,1.3]
 ],
 buildings:[],
 props:[
  {"type":"harp","x":-2.5,"z":0,"a":0.35},
  {"type":"lantern","x":-4,"z":-0.5,"a":0},
  {"type":"sign","x":2.5,"z":1,"a":-0.45,"text":"PRACTICE · HALF AN HOUR"}
 ],
 doings:[
  {"id":"practice-key","do":"play","note":4,"x":-2.1,"z":1,"y":0.8,"label":"Try the middle key","lines":["One note. A thrush has the rest of it.","This time you wait for the thrush to go first."],"night":"The sound goes a long way. A lamp comes on."}
 ],
 finds:[],
 people:[],
 jobs:[],
 race:"human",
 roadside:true
}
]
