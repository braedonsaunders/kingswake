import {factions} from './factions.js'
// The local +z axis points at the road or landing. Measurements here
// drive the scenery, the firing lines and the patrols.
export const sizes=['Camp','Hideout','Stronghold']
// A broad entrance, a breach on one flank and a second gate into the
// strongroom. The gate and the breach change sides between forts.
function fort(side,landing=false){
 return [
  ['gate',side===1?0:-2,14],['gate',0,-5],['hall',0,-9],
  ['pale',side===1?-9:-10,14,side===1?13:11,.45,3],['pale',side===1?9:8,14,side===1?13:15,.45,3],['pale',0,-15,31,.45,3],
  ...landing?[['pale',15.5,-8.15,.45,12.7,3],['pale',15.5,8.15,.45,12.7,3]]:[['pale',15.5*side,0,.45,29,3]],
  ['pale',-15.5*side,7,.45,14,3],['pale',-15.5*side,-9.5,.45,11,3],
  ['block',-5.5,-9,.44,8.4,4],['block',5.5,-9,.44,8.4,4],['block',0,-13,11,.44,4],
  ['block',-3.9,-5,3.4,.44,4],['block',3.9,-5,3.4,.44,4],['cache',0,-11.5,1,.66,.8]
 ]
}
export const outlawPlaces=[
 ['blind',0,'The Hide Rack','Poachers dry their pelts near the spur. Slip past the lookout at the rack.','Stolen winter pelts','furs','archer bandit bandit',
  [['rack',4,-3,3,.7,2],['cover',-4,-3,1.8,1,1.1],['logs',4,3,3,.66,.78]],[[4,4.5,6,4,'lookout'],[-3,6,5,7]]],
 ['cards',0,'The Last Hand','Two thieves have a stolen cask above the beach. Both watch the cards more closely than the path.','The ferryman’s purse','sugar','bandit corsair',
  [['cards',4,.5,2,1,.85],['ale',-5,-3,2,1,1.2],['skiff',4,-5],['awning',-2,-4,4.2,2,1.2],['tent',-.5,5.8,0,0,Math.PI]],[[3,1.8,3,1.8,'cards'],[5,-.75,5,-.75,'cards']]],
 ['farm',0,'Sparrow Farm','Deserters stand watch behind piles of crates. The barn has lost its back wall.','The quartermaster’s chest','grain','outrider musketeer bandit',
  [['ruin',4,-4,6,.45,2.6],['ruin',-4,-4,4,.45,2.6],['wall',7,-2,.44,4,2],['cover',4,2,1.8,1,1.1],['cover',-3,5,1.8,1,1.1],['tent',-6.4,-.8,0,0,1.3]],[[0,6,-4,7],[4,1,4,-2,'cover'],[-3,4]]],
 ['toll',0,'Split Log Toll','Deserters stop the coach with a pine log. The man at the road is well away from his partners.','Unlawful tolls','tools','vanguard bandit outrider bandit',
  [['awning',0,-4,3.6,2,1.2],['toll',0,19,6,.56,.79],['logs',4,3,3,.66,.78],['ale',-4,-4,2,1,1],['tent',5.2,-4.2,0,0,-.7]],[[1,16,-2,14,'lookout'],[6,0,4,5],[-5,-2,-6,3,'torch']]],
 ['horses',0,'The Cut Reins','Two stolen saddlers are tethered by the rails. Take a horse from behind the pen.','A drover’s pay','leather','duelist bandit archer',
  [['rail',4,-5,6,.28,1.24],['rail',4,1,6,.28,1.24],['cover',-4,-3,1.8,1,1.1]],[[5,3,7,4],[-2,-5,-5,-5]]],
 ['still',0,'Juniper Run','Smugglers boil their liquor under canvas. A heavy hammer guards the boiler.','Contraband spirits','spirit','mauler corsair bandit',
  [['still',4,-4,3,2,2.3],['ale',-4,-4,2,1,1.1],['awning',4,3,3.4,2,1.2],['tent',-5.8,-.2,0,0,1.4]],[[4,-1,-4,-1],[1,6,5,6,'torch']]],
 ['timber',0,'The Vanishing Load','A thief with the pay book runs for the next hideout. Follow his trail to learn where.','Stolen logging tools','tools','outrider bandit bandit bandit',
  [['logs',4,-4,4,.66,.78],['logs',4,3,4,.66,.78],['logs',-4,-4,4,.66,.78],['cart',-4,6,2,1,1]],[[4,1,5,-2],[-4,-1,-5,-2,'coward'],[4,6,6,4]]],
 ['refuge',0,'The Kennel','Deserters keep a dog by the sacks. It can smell someone crawling through the grass.','Guard rations','food','mauler bandit bandit',
  [['kennel',4,2,1.8,2,1.2],['cover',-4,-4,1.8,1,1.1],['rack',4,-4,3,.7,2]],[[2,-4,-2,-5],[6,0,6,-4]]],
 ['lantern',0,'The False Beacon','Thieves have hung a line of lamps to lure people off the road. The gunman moves between the crates.','The lamplighter’s stock','oil','musketeer duelist corsair bandit',
  [['lamps',4,4],['lamps',-4,6],['lamps',2,-4],['cover',4,1,1.8,1,1.1],['cover',-4,-2,1.8,1,1.1],['tent',-1.6,-5.6,0,0,.2]],[[4,-.4,5,-2,'cover'],[-4,-3,-5,-4,'cover'],[2,6,-5,6,'torch']]],
 ['river',0,'The Salt Carriers','Smugglers have an armed escort. They watch the road from both ends of the baggage train.','Confiscated salt fish','fish','vanguard musketeer corsair mauler',
  [['ale',0,-4,2,1,1.2],['cart',4,-3,2,1,1],['awning',-4,-3,3,2,1.2],['cover',5,3,1.8,1,1.1],['cover',-3,6,1.8,1,1.1],['tent',-6.6,.2,0,0,1.4]],[[0,7,5,6],[5,2,6,-2,'cover'],[-3,5,-2,3,'cover']]],
 ['stakes',1,'Crow’s Fence','Deserters hold a stockade. The tower watches the gate. The rear wall has a gap behind the tent.','A pay clerk’s ledger','cloth','vanguard musketeer bandit outrider corsair bandit',
  [['tower',6,6,3.4,3.4,4.6],['pale',-5.8,9,8.4,.45,2.4],['pale',5.8,9,8.4,.45,2.4],['pale',10,0,.45,18,2.4],['pale',-10,0,.45,18,2.4],['pale',3,-9,14,.45,2.4],['pale',-8.5,-9,3,.45,2.4],['cover',-3,6,1.8,1,1.1],['cover',5,-5,1.8,1,1.1],['tent',-6.5,-1.5,0,0,1.57],['tent',6.5,-1,0,0,-1.57]],[[1,7,3,5],[-3,5,-3,4,'cover'],[-6,-6,4,-6,'torch'],[3,11,-4,11,'lookout'],[5,-6,4,-7,'cover']]],
 ['mine',1,'The Second Shaft','Smugglers use an abandoned mine. Cut through the back shaft or take the yard from the cart track.','A smuggler’s assay box','tools','mauler musketeer bandit duelist bandit corsair archer vanguard outrider bandit',
  [['adit',0,-8],['rock',-5,-8,6,8,4],['rock',5,-8,6,8,4],['cart',5,1,2,1,1],['cover',4,6,1.8,1,1.1],['cover',-7,2,1.8,1,1.1],['tent',-9.6,5.2,0,0,1.2],['tent',9.2,3.8,0,0,-1.4]],[[0,-6,0,-11,'torch'],[4,5,6,4,'cover'],[-5,7,4,8],[7,-2,4,-2],[-7,1,-6,-2,'cover'],[0,8,2,10,'lookout'],[-8,-3,-4,-2],[6,9,-3,9]]],
 ['mill',1,'The Night Shift','Smugglers hide guns under the boards. Take the long shed or work along the log piles.','Unmarked gun locks','gunparts','duelist musketeer bandit mauler archer outrider corsair bandit',
  [['mill',6,-2,4.8,12,2],['logs',-7,-6,7,.66,.78],['logs',-7,0,7,.66,.78],['logs',-7,6,7,.66,.78],['cover',2,8,1.8,1,1.1],['cover',-6,-3,1.8,1,1.1],['cart',-3,7,2,1,1],['tent',-.5,-7.8,0,0,0],['tent',-11.4,-.5,0,0,1.57]],[[2,-5,-4,-4],[2,7,3,6,'cover'],[-9,9,3,10,'torch'],[-7,3,-4,3],[-6,-4,-9,-4,'cover'],[10,-6,10,6]]],
 ['post',1,'Cinder House','Thieves stripped the trading post after the fire. The shop door and a breach in the rear lead into the ruins.','Silver from the till','furs','vanguard musketeer duelist bandit corsair archer mauler outrider',
  [['char',-6,7,8,.54,2.8],['char',6,7,8,.54,2.8],['char',-10,0,.48,14,2.6],['char',10,0,.48,14,2.8],['char',-4,-7,12,.48,2.6],['char',8,-7,4,.48,2.3],['chimney',-7,-4,2,2,5],['cover',3,4,1.8,1,1.1],['cover',-5,4,1.8,1,1.1],['ale',6,-4,2,1,1],['tent',-1.2,-.5,0,0,0],['tent',6.8,-.2,0,0,-1.57]],[[4,-5,4,1],[3,3,6,4,'cover'],[0,9,5,10],[-6,1,-7,4,'torch'],[-5,3,-4,1,'cover'],[-1,-5,3,-4]]],
 ['crag',1,'The Rope Walk','Poachers string a footbridge over the rocks. Cross above their heads or circle the foot of the ridge.','Illicit hides','leather','outrider archer musketeer mauler duelist bandit bandit corsair',
  [['bridge',6,0],['rock',3.6,0,2,8,2.2],['rock',8.5,0,2,8,2.2],['awning',-7,-4,4,3,1.2],['cover',-5,5,1.8,1,1.1],['cover',6,-7,1.8,1,1.1],['rack',-9,1,3,.7,2],['tent',-9.8,-1.8,0,0,1.4],['tent',-1.2,7.6,0,0,3]],[[6,8,6,11,'lookout'],[3,-7,1,-5,'cover'],[-5,4,-6,3,'cover'],[-3,-4,-4,-1],[-8,6,-9,4],[1,-8,-5,-8,'torch']]],
 ['quarry',1,'The Red Kegs','The Gulls walled in the quarry. Slip through the east breach or take the gate. Cut the bell rope to free the quarry hand.','Quarry wages','tools','vanguard musketeer bandit mauler duelist musketeer outrider bandit corsair vanguard archer bandit',
  [['gate',0,13],['pale',-7.5,13,10.4,.45,3],['pale',7.5,13,10.4,.45,3],['pale',-12.5,0,.45,26,3],
   ['pale',12.5,7.5,.45,11,3],['pale',12.5,-7.5,.45,11,3],['pale',0,-13,25,.45,3],['tower',9,9,3.4,3.4,4.6],
   ['powder',4,4,1.8,1,1.15],['crane',6,1,1,1,5],['rock',-8,0,3,9,3],['rock',8,-5,4,6,2.6],['rock',-2,-8,8,3,2.3],['cart',-4,-4,2,1,1],['cover',-4,6,1.8,1,1.1],['cover',5,-4,1.8,1,1.1],['tent',-.4,-3.5,0,0,0],['tent',-8.8,6.2,0,0,1.2]],[[3,2,4,0],[-4,5,-3,3,'cover'],[4,6,5,8,'torch'],[6,5.8,6,7],[-5,0,-4,-2],[5,-5,3,-6,'cover'],[0,10,-6,10,'lookout'],[10,2,10,-1],[3,10,6,8],[-10,-6,-7,-8]]],
 ['gate',2,'The Iron Toll','A deserter captain guards the silver behind two gates. Cut through the gap by the stores or challenge the gate patrol. Watch for his shove and overhead blow.','The stolen pay chest','gunparts','captain duelist mauler bandit musketeer outrider vanguard archer musketeer corsair bandit mauler outrider',
  [...fort(1),['tower',12,11,3.4,3.4,4.6],['tower',-12,11,3.4,3.4,4.6],['awning',-10,-5,5,3,1.2],['cart',-10,-1,2,1,1],['cover',6,7,1.8,1,1.1],['cover',-6,7,1.8,1,1.1],['cover',9,-1,1.8,1,1.1],['tent',11.5,3.2,0,0,-1.57],['tent',-11.5,3.8,0,0,1.57],['tent',10.8,-9.5,0,0,-1.57]],
  [[0,-9,0,-6],[-4,-7,-3,-10],[4,-7,2,-6],[-9,4,-6,2,'torch'],[6,6,8,6,'cover'],[-1,4,3,5],[2,11,-3,10],[-6,6,-7,4,'cover'],[9,-2,12,-5,'cover'],[-4,17,4,17,'lookout']]],
 ['keep',2,'The Company Vault','Grubb & Company lock their profits under the high roof. Duck behind the short stockades. Cut the bell rope on the left. Step back from the second cut.','The company payroll','cloth','captain mauler vanguard duelist musketeer bandit corsair outrider musketeer mauler archer duelist musketeer vanguard bandit',
  [...fort(-1),['tower',-11,10,3.4,3.4,4.6],['pale',1.6,20,3.6,.45,2.1],['pale',-3.6,7,3.2,.45,2.1],['mill',11,3,4.8,12,2],['cart',-10,-6,2,1,1],['cart',-11,1,2,1,1],['awning',-8,5,4,2,1.2],['cover',-7,-3,1.8,1,1.1],['cover',6,6,1.8,1,1.1],['cover',-5,11,1.8,1,1.1],['ale',8,-8,2,1,1],['tent',-11.5,-10.5,0,0,1.57],['tent',.2,8.8,0,0,Math.PI],['tent',7.2,-11.5,0,0,-.4]],
  [[0,-9,0,-7],[3,-10,3,-7],[-3,-8,-4,-10],[0,-4,4,-4],[-7,-4,-8,-2,'cover'],[-6,1,-4,3,'torch'],[-11,6,-9,3],[2,5,6,3],[6,5,5,4,'cover'],[3,12,2,8],[-5,10,-3,9,'cover'],[-4,18,5,17,'lookout']]],
 // Twelve lonely backcountry camps, no two alike, sizes from 3 to 12.
 ['cedar',0,'Cedar Deadfall','Poachers hang beaver pelts deep in the northwest bush. Listen for their bowman on the ridge.','Poacher’s bale','furs','archer bandit bandit',
  [['rack',4,-3,3,.7,2],['logs',4,3,3,.66,.78],['cart',-4,-4,2,1,1]],[[3,5,6,4,'lookout'],[-4,6,3,7]]],
 ['barge',0,'The Sunk Barge','Shore scavengers stack stolen salt barrels behind a dragged skiff.','Salvaged ironwork','ore','corsair bandit outrider',
  [['skiff',4,-4],['ale',-4,-3,2,1,1.2],['cover',4,3,1.8,1,1.1]],[[4,1,5,-1,'cover'],[-2,6,4,6]]],
 ['marsh',0,'Bog Lanterns','Moonshiners boil spruce spirit in the north reeds and keep a hound by the kettle.','Stillhouse kegs','spirit','musketeer corsair bandit bandit',
  [['still',4,-4,3,2,2.3],['lamps',-3,5],['cover',4,3,1.8,1,1.1],['tent',-5.6,-.6,0,0,1.4]],[[4,1,5,-2,'cover'],[-2,6,3,6,'torch'],[5,5,7,3]]],
 ['birch',0,'Birchbark Camp','Road agents gamble under the birches while two horses wait at the rail.','Marked cards and silver','leather','duelist outrider bandit archer',
  [['cards',4,.5,2,1,.85],['rail',-4,-4,5,.28,1.24],['awning',4,-4,3.4,2,1.2],['tent',-.4,5.6,0,0,Math.PI]],[[3,2,3,2,'cards'],[5,-1,5,-1,'cards'],[-4,5,2,6]]],
 ['slate',0,'Slate Hollow','Powder thieves shelter behind dark slate boulders and a canvas lean-to.','Stolen blasting caps','tools','vanguard musketeer bandit corsair',
  [['rock',-5,-4,3,4,2.2],['awning',4,-4,3.6,2,1.2],['cover',4,3,1.8,1,1.1],['cover',-3,5,1.8,1,1.1]],[[4,1,5,-1,'cover'],[-3,3,-4,2,'cover'],[1,6,5,6,'lookout']]],
 ['ashpit',0,'Charcoal Ring','Burners turned highwaymen guard a charred crib and a hound on the south pine ridge.','Charcoal pay','ore','mauler bandit archer bandit',
  [['char',4,-4,6,.48,2.4],['cart',-4,4,2,1,1],['logs',4,3,3,.66,.78],['kennel',-4,-4,1.8,2,1.2]],[[4,1,5,-1],[-2,6,4,6,'torch'],[5,5,7,4]]],
 ['hemlock',0,'Hemlock Blind','Three woodsmen watch the southern cut from a brush blind with long guns.','Ranger’s purse','furs','archer musketeer outrider',
  [['cover',4,3,1.8,1,1.1],['cover',-4,-3,1.8,1,1.1],['rack',0,-5,3,.7,2]],[[4,1,5,-1,'cover'],[-4,-1,-5,-2,'cover']]],
 ['boulder',1,'Granite Notch','Outlaws fortified a narrow granite saddle with a timber watchtower and twin tents.','Notch strongbox','cloth','vanguard musketeer duelist mauler archer bandit corsair',
  [['tower',6,5,3.4,3.4,4.6],['rock',-7,-5,4,6,2.8],['rock',7,-6,4,5,2.6],['cover',-3,6,1.8,1,1.1],['cover',4,-4,1.8,1,1.1],['tent',-6.8,1.5,0,0,1.57],['tent',5.8,-1.2,0,0,-1.57]],[[0,8,4,8,'lookout'],[-3,4,-4,3,'cover'],[4,-5,2,-6,'cover'],[-4,-6,2,-6,'torch'],[6,1,8,-2]]],
 ['driftwood',1,'Shingle Point','Wreckers haul timber off the east shore behind a half-palisade and loading crane.','Wrecker’s manifest','wood','captain corsair musketeer duelist bandit mauler archer outrider',
  [['pale',-5.5,8,7.5,.45,2.4],['pale',5.5,8,7.5,.45,2.4],['crane',6,-3,1,1,5],['skiff',-6,-5],['ale',4,-6,2,1,1.2],['cover',-3,5,1.8,1,1.1],['cover',5,3,1.8,1,1.1],['tent',-7.4,1.2,0,0,1.57],['tent',6.8,1.8,0,0,-1.57]],[[0,10,4,10,'lookout'],[-3,3,-4,2,'cover'],[5,1,6,-1,'cover'],[-4,-2,2,-2,'torch'],[2,-6,-2,-6],[7,-5,5,-7]]],
 ['trestle',1,'Old Trestle Yard','Logging deserters stacked a fortress of peeled pine around an abandoned saw shed.','Mill payroll','tools','mauler vanguard musketeer duelist bandit outrider archer corsair bandit',
  [['mill',6,-2,4.8,12,2],['logs',-7,-5,6,.66,.78],['logs',-7,1,6,.66,.78],['logs',-7,7,6,.66,.78],['cart',-2,8,2,1,1],['cover',2,7,1.8,1,1.1],['cover',-5,-2,1.8,1,1.1],['tent',-1,-8.2,0,0,0],['tent',-11.2,1.2,0,0,1.57]],[[2,-5,-3,-4],[2,5,3,4,'cover'],[-4,9,4,9,'lookout'],[-6,4,-4,4],[-5,-4,-8,-4,'cover'],[10,-5,10,5],[-8,-8,-2,-8,'torch']]],
 ['flint',1,'Flint Quarry','Rogue blasters stack red kegs beside a rock face in the southern uplands. One good shot settles the yard.','Blaster’s brass box','ore','vanguard musketeer mauler duelist bandit corsair archer outrider musketeer bandit',
  [['powder',4,4,1.8,1,1.15],['crane',6,0,1,1,5],['rock',-8,-1,3,8,2.8],['rock',8,-5,4,6,2.5],['rock',-2,-8,8,3,2.3],['cover',-4,6,1.8,1,1.1],['cover',4,-4,1.8,1,1.1],['awning',-5,-5,3.8,2,1.2],['tent',-1,-3.6,0,0,0],['tent',-8.8,5.8,0,0,1.2]],[[2,2,4,0],[-4,4,-3,3,'cover'],[4,6,5,8,'torch'],[6,3,6,6],[-5,0,-4,-2],[4,-5,2,-6,'cover'],[0,10,-5,10,'lookout'],[-6,3,-6,6]]],
 ['wolfden',1,'Timberwolf Stockade','Twelve hard cases hold a walled bush stockade with a kennel and watchtower.','Brigand’s war chest','gunparts','captain mauler vanguard musketeer duelist bandit corsair archer outrider musketeer bandit mauler',
  [['tower',6,6,3.4,3.4,4.6],['pale',-5.8,9,8.4,.45,2.4],['pale',5.8,9,8.4,.45,2.4],['pale',10,0,.45,18,2.4],['pale',-10,0,.45,18,2.4],['pale',3,-9,14,.45,2.4],['pale',-8.5,-9,3,.45,2.4],['kennel',-6,5,1.8,2,1.2],['cover',-3,6,1.8,1,1.1],['cover',5,-5,1.8,1,1.1],['ale',-6,-5,2,1,1.2],['tent',-6.6,-1.2,0,0,1.57],['tent',6.5,-1.5,0,0,-1.57],['tent',0,-6.2,0,0,0]],[[0,-4,3,-4],[1,7,3,5],[-3,4,-3,3,'cover'],[-6,-6,4,-6,'torch'],[3,11,-4,11,'lookout'],[5,-6,4,-7,'cover'],[-3,1,-4,-1],[4,1,7,1],[0,4,-2,2],[-2,-7,2,-7]]],
 // Three new strongholds (~15 min fights, 2-3 ways in, hazards, heavy captains, chests, home trophies).
 ['mouth',2,'Red Sluice','Smugglers palisaded the Sturgeon River mouth with a watchtower, a jetty and an armed sloop at anchor. Cut the bell rope before the sloop slips her cable, or blast the jetty kegs.','River-mouth contraband','fish','captain vanguard musketeer duelist corsair bandit mauler archer musketeer corsair vanguard outrider bandit duelist musketeer',
  [...fort(1,true),['tower',12,11,3.4,3.4,4.6],['jetty',24,0],['powder',8,7,1.8,1,1.15],['awning',-10,-5,4.6,2.8,1.2],['skiff',11,-7],['cover',6,9,1.8,1,1.1],['cover',-6,7,1.8,1,1.1],['cover',9,-1,1.8,1,1.1],['tent',11.5,3.2,0,0,-1.57],['tent',-11.5,3.8,0,0,1.57],['tent',10.6,-9.5,0,0,-1.57]],
  [[0,-9,0,-6],[-4,-7,-3,-10],[4,-7,2,-6],[-9,4,-6,2,'torch'],[6,6,8,6,'cover'],[-1,4,3,5],[2,11,-3,10],[-6,6,-7,4,'cover'],[9,-2,12,-5,'cover'],[-4,17,4,17,'lookout'],[11,5,11,2],[5,-1,2,-2]]],
 ['depot',2,'High Skidway','Deserters dug a brass field gun into an old hilltop lumber depot covering the road. Flank the gun to spike it, or trip the stacked log chute to crush the gate squad.','Depot strongbox','tools','captain mauler vanguard musketeer duelist bandit outrider archer musketeer mauler corsair bandit vanguard duelist musketeer bandit',
  [...fort(-1),['fieldgun',-1.3,12.5,2.2,2.4,1.5],['chute',-9,9,3.4,4.4,1.9],['mill',11,3,4.8,12,2],['logs',-10,-5,5,.66,.78],['cart',-10,1,2,1,1],['cover',-6,-3,1.8,1,1.1],['cover',6,6,1.8,1,1.1],['cover',5,11,1.8,1,1.1],['tent',-11.4,-10.4,0,0,1.57],['tent',.4,8.6,0,0,Math.PI],['tent',7.2,-11.4,0,0,-.4]],
  [[0,-9,0,-7],[3,-10,3,-7],[-3,-8,-4,-10],[0,-4,4,-4],[-7,-4,-8,-2,'cover'],[-6,1,-4,3,'torch'],[-11,5,-9,2],[2,5,6,3],[6,5,5,4,'cover'],[3,12,2,8],[5,10,3,9,'cover'],[-4,17,4,17,'lookout'],[-7,6,-5,8]]],
 ['wreck',2,'The Iron Grounding','Pirates turned a stranded dwarven forge ship into an iron fort on the eastern shore. Climb the gangplank, slip the port breach, or shoot the pressurized boiler and oil drums inside.','Purser’s strongbox','gunparts','captain musketeer corsair vanguard duelist mauler bandit archer musketeer corsair outrider bandit mauler duelist musketeer',
  [...fort(1),['forgeHull',11.5,1.5],['boiler',6,3.5,2.4,1.8,1.8],['awning',-10,-4,4.6,2.8,1.2],['ale',-10,2,2,1,1.2],['cover',-6,7,1.8,1,1.1],['cover',6,8,1.8,1,1.1],['cover',-3,2,1.8,1,1.1],['tent',-11.4,6.4,0,0,1.57],['tent',-11.2,-9.5,0,0,1.57],['tent',8.5,-10.5,0,0,-.6]],
  [[0,-9,0,-6],[-4,-7,-3,-10],[4,-7,2,-6],[-9,4,-6,2,'torch'],[5,6,7,6,'cover'],[-1,4,3,5],[2,11,-3,10],[-6,6,-7,4,'cover'],[8,-2,10,-5,'cover'],[-4,17,4,17,'lookout'],[-3,-2,-1,-3],[4,1,2,0]]]
]
const campDogs={
 refuge:[3,4,-3,6],
 farm:[2,5,-1,6],
 stakes:[-2,2,3,2],
 mill:[1,4,-2,3],
 gate:[3,9,-2,9],
 keep:[2,10,-2,10],
 marsh:[2.4,3.6,-2.2,3.4],
 ashpit:[-2.8,3.2,2.2,3.2],
 boulder:[2.6,4.2,-2.4,4.2],
 trestle:[3.0,5.2,-2.0,5.2],
 wolfden:[2.2,4.2,-1.8,4.2],
 mouth:[3,9,-2,9],
 depot:[3.6,8.5,3.6,5.5],
 wreck:[-2,9,2,9]
}
const campPrisoners={
 blind:[-2.6,-2.6,'Trapper','Good timing. My wrists were numb.'],
 farm:[-5.2,2.2,'Miller’s lad','They took my flour sack and tied me to the fence post!'],
 stakes:[2.2,-5.8,'Survey clerk','My ledger’s still in their chest. Much obliged!'],
 mine:[-3.2,4.2,'Assayer','They wanted the vein map. Didn’t get it.'],
 mill:[1.8,-3.2,'Timber scaler','Thought they’d keep me till freeze-up. Thank you!'],
 post:[4.5,-2.6,'Factor’s runner','Half the shelf stock is still stacked by the hearth.'],
 crag:[-4.2,-4.6,'Mail carrier','Thank heavens. I hate heights and I hate rope.'],
 gate:[-7.5,-2.5,'Pay courier','They ambushed the mail boat two nights back.'],
 keep:[-5.5,-7.2,'Mine clerk','Watch the vault captain, he carries a pistol!'],
 cedar:[-2.4,-2.4,'Fur runner','Thought I was staying tied to that pine till spring!'],
 birch:[-2.6,2.8,'Pack drover','They took my mules and dealt themselves my tobacco.'],
 boulder:[-3.2,-3.2,'Timber cruiser','Much obliged. Watch the sniper on that tower!'],
 driftwood:[-2.8,-4.2,'Deckhand','Pulled me off a timber raft three nights ago.'],
 trestle:[1.8,-3.4,'Rail surveyor','My transit is in their chest. Thank you kindly!'],
 wolfden:[2.4,-5.4,'Post courier','Twelve of them in one stockade. Glad it was you who found me!'],
 mouth:[-7.5,-2.5,'River pilot','They chained me up while they rigged the sloop at the jetty!'],
 depot:[7.2,-2.8,'Mill foreman','Cut that log chute loose if you want to clear the hill!'],
 wreck:[-7.2,-2.5,'Forge stoker','That old boiler’s still under pressure. One ball through the oil drums will lift the deck!']
}
const campTrophies={
 mouth:'wheel',
 depot:'foundry',
 wreck:'signalHorn'
}
export const strongholdRumours={
 gate:'Deserters put double gates across the east cut at The Iron Toll. Watch the side gap by the stores, and keep clear of their captain’s shield.',
 keep:'Grubb’s men locked their payroll under the roof at The Company Vault. Slip past the wagons on the left before the captain draws his pistol.',
 mouth:'Smugglers palisaded the Sturgeon River mouth at Red Sluice with a jetty and an armed sloop. Cut their bell rope before she slips her cable, or blast the red kegs.',
 depot:'Deserters dragged a brass field gun onto the hill at High Skidway overlooking the Lungehold road. Flank it to spike the vent, or trip the stacked log chute above their gate.',
 wreck:'Pirates turned a stranded dwarven forge ship into a fort at The Iron Grounding on the east beach. Her old boiler’s still under pressure beside the oil drums.'
}
const names=['Kit Glover','Hester Bale','Seth Crow','Bea Scriven','Abel Flint','Nell Pike','Miles Tasker','Beth March','Walt Kerr','Jem Vane','Will Crimp','May Lowe','Isaac Penn','Tom Leek','Hugh Fenn','Molly Locke','Nate Dow','Elsie Bray','Gus Hart','Bess Cray','Alfred King','Mara Stubbs','Albin Carr','Rory Vance','Cora Whelm','Jude Cramp','Tessa Ward','Owen Rigg','Mabel Thorn','Gideon Pike','Ruth Finch','Paddy Moss','Lydia Croft','Silas Reed','Hannah Drake','Caleb Sloat','Nora Bent','Jonas Weir','Tamsin Holt','Ezra Rook','Fletcher Ward','Orla Vance','Hector Pike','Mina Crow','Bram Rook']
export const leader=(c,round=0)=>!round&&factions[c.faction]?.seat===c.id?factions[c.faction].leader:names[(c.number+round*7)%names.length]
import {captainRole} from './heavy.js'
export function takings(c,round=0){
 const i=c.seed+round,n=c.size+1
 const goods={...c.reward,ammo:Math.max(n+1+i%3,3*n+i%4)}
 const extra=['gunparts','dressing','oil','smokepot'][i%4]
 goods[extra]=(goods[extra]||0)+n
 if(c.kind==='lantern')goods.cloth=5
 const rare=i%4===2||c.size===2
 return {goods,marks:9+(captainRole(c)?35:0)+(c.size===2?50:0)+4*c.rank+5*c.size+i%5,weapon:rare?['knife','maul','boardingaxe','steel','spear'][(i+c.number)%5]:null,trophy:c.trophy||null}
}
export function campSite(row,at,ports){
 const [kind,size,name,story,prize,trade,party,objects,posts]=row
 const [x,z,facing,radius]=at,d=p=>Math.hypot(p.x-x,p.z-z)
 const port=ports.reduce((a,b)=>d(a)<d(b)?a:b)
 const rank=Math.min(3,Math.floor(d(ports[0])/14500)+size)
 const seed=[...kind].reduce((s,k)=>s*31%10007+k.charCodeAt(0),7)
 const members=party.split(' '),bell=[-4.2,2.4],reserve=Math.min(kind==='mine'||kind==='quarry'?5:size+1,members.length-2)
 const open=size>0||['cards','farm','still','river','toll','lantern','marsh','birch'].includes(kind)
 const dog=campDogs[kind]||null
 const prisoner=campPrisoners[kind]||null
 const bellCaptive=kind==='quarry'?[-3.2,4.2]:null
 const trophy=campTrophies[kind]||null
 const chest=size===2?[0,-11.5]:null
 const sloop=kind==='mouth'?{x:x+Math.cos(facing)*52,z:z-Math.sin(facing)*52,yaw:facing+Math.PI/2}:null
 const number=Math.max(0,outlawPlaces.indexOf(row))
 return {number,chest,dog,prisoner,bellCaptive,trophy,sloop,open,id:'den-'+kind,kind,size,name,story,prize,port,rank,seed,members,bell,reserve,objects,posts,
  x,z,facing,radius,effect:'Recovered goods sell at the harbour',reward:{[trade]:3+rank+size}}
}
export function blockedBy(c,u,v,y,shot,state){
 for(const [kind,x,z,w,d,h] of c.objects){
  if((kind==='powder'||kind==='boiler')&&state?.blown)continue
  if(kind==='chute'&&state?.chuteTripped)continue
  if(kind==='tent'){
   const rot=h||0,ca=Math.cos(rot),sa=Math.sin(rot),dx=u-x,dz=v-z
   const lu=dx*ca-dz*sa,lv=dx*sa+dz*ca
   if(shot){
    if(Math.abs(lu)<1.44&&lv<-.48&&lv>-2.64&&y<2.18*(1-Math.abs(lu)/1.44))return 'tent'
   }else if(Math.abs(lu)<1.65&&lv<-.34&&lv>-2.88&&(Math.abs(lu)>1.05||lv<-2.42)&&y<2.3){
    return 'tent'
   }
   continue
  }
  if(!w)continue
  const pad=shot?0:.28
  if(Math.abs(x-u)<w/2+pad&&Math.abs(z-v)<d/2+pad&&y<h+(shot?0:.08))return kind
 }
}
// Only the roster changes on the next occupation. No building pops
// through a tree or through a traveller who was there yesterday.
export function duty(c,index,round){
 const at=c.posts[c.size===2?index===0?0:1+(index-1+round)%(c.posts.length-1):(index+round)%c.posts.length]
 return {x:at[0],z:at[1],toX:at[2]??at[0],toZ:at[3]??at[1],task:at[4]}
}

export const bridgeRise=t=>Math.max(0,Math.abs(t)<5?2.22+.019*t*t:(11.24-Math.abs(t))*.432)
export function bridgeFloor(chart,c,x,z,y){
 if(!c||Math.abs(x-c.x)>15||Math.abs(z-c.z)>15)return -Infinity
 const dx=x-c.x,dz=z-c.z,a=Math.cos(c.facing),b=Math.sin(c.facing)
 if(Math.abs(dx*a-dz*b-6)>1.02)return -Infinity
 const t=dx*b+dz*a
 if(Math.abs(t)>11.24)return -Infinity
 const h=chart.height(c.x+6*a,c.z-6*b)+bridgeRise(t)
 return h<=y+.62?h:-Infinity
}
