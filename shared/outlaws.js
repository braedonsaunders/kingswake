// The local +z axis points at the road or landing. Measurements here
// drive the scenery, the firing lines and the patrols.
export const sizes=['Camp','Hideout','Stronghold']
// A broad entrance, a breach on one flank and a second gate into the
// strongroom. The gate and the breach change sides between forts.
function fort(side){
 return [
  ['gate',side===1?0:-2,14],['gate',0,-5],['hall',0,-9],
  ['pale',side===1?-9:-10,14,side===1?13:11,.45,3],['pale',side===1?9:8,14,side===1?13:15,.45,3],['pale',0,-15,31,.45,3],
  ['pale',15.5*side,0,.45,29,3],['pale',-15.5*side,7,.45,14,3],['pale',-15.5*side,-9.5,.45,11,3],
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
 ['mine',1,'The Second Shaft','Smugglers use an abandoned mine. Cut through the back shaft or take the yard from the cart track.','A smuggler’s assay box','tools','mauler musketeer bandit duelist bandit corsair archer',
  [['adit',0,-8],['rock',-5,-8,6,8,4],['rock',5,-8,6,8,4],['cart',5,1,2,1,1],['cover',4,6,1.8,1,1.1],['cover',-7,2,1.8,1,1.1],['tent',-9.6,5.2,0,0,1.2],['tent',9.2,3.8,0,0,-1.4]],[[0,-6,0,-11,'torch'],[4,5,6,4,'cover'],[-5,7,4,8],[7,-2,4,-2],[-7,1,-6,-2,'cover']]],
 ['mill',1,'The Night Shift','Smugglers hide guns under the boards. Take the long shed or work along the log piles.','Unmarked gun locks','gunparts','duelist musketeer bandit mauler archer outrider corsair bandit',
  [['mill',6,-2,4.8,12,2],['logs',-7,-6,7,.66,.78],['logs',-7,0,7,.66,.78],['logs',-7,6,7,.66,.78],['cover',2,8,1.8,1,1.1],['cover',-6,-3,1.8,1,1.1],['cart',-3,7,2,1,1],['tent',-.5,-7.8,0,0,0],['tent',-11.4,-.5,0,0,1.57]],[[2,-5,-4,-4],[2,7,3,6,'cover'],[-9,9,3,10,'torch'],[-7,3,-4,3],[-6,-4,-9,-4,'cover'],[10,-6,10,6]]],
 ['post',1,'Cinder House','Thieves stripped the trading post after the fire. The shop door and a breach in the rear lead into the ruins.','Silver from the till','furs','vanguard musketeer duelist bandit corsair archer mauler outrider',
  [['char',-6,7,8,.54,2.8],['char',6,7,8,.54,2.8],['char',-10,0,.48,14,2.6],['char',10,0,.48,14,2.8],['char',-4,-7,12,.48,2.6],['char',8,-7,4,.48,2.3],['chimney',-7,-4,2,2,5],['cover',3,4,1.8,1,1.1],['cover',-5,4,1.8,1,1.1],['ale',6,-4,2,1,1],['tent',-1.2,-.5,0,0,0],['tent',6.8,-.2,0,0,-1.57]],[[4,-5,4,1],[3,3,6,4,'cover'],[0,9,5,10],[-6,1,-7,4,'torch'],[-5,3,-4,1,'cover'],[-1,-5,3,-4]]],
 ['crag',1,'The Rope Walk','Poachers string a footbridge over the rocks. Cross above their heads or circle the foot of the ridge.','Illicit hides','leather','outrider archer musketeer mauler duelist bandit bandit corsair',
  [['bridge',6,0],['rock',3.6,0,2,8,2.2],['rock',8.5,0,2,8,2.2],['awning',-7,-4,4,3,1.2],['cover',-5,5,1.8,1,1.1],['cover',6,-7,1.8,1,1.1],['rack',-9,1,3,.7,2],['tent',-9.8,-1.8,0,0,1.4],['tent',-1.2,7.6,0,0,3]],[[6,8,6,11,'lookout'],[3,-7,1,-5,'cover'],[-5,4,-6,3,'cover'],[-3,-4,-4,-1],[-8,6,-9,4],[1,-8,-5,-8,'torch']]],
 ['quarry',1,'The Red Kegs','Grubb & Company keep blasting powder by the crane. Shoot a red keg from clear of the pit.','Quarry wages','tools','vanguard musketeer bandit mauler duelist musketeer outrider bandit corsair',
  [['powder',4,4,1.8,1,1.15],['crane',6,1,1,1,5],['rock',-8,0,3,9,3],['rock',8,-5,4,6,2.6],['rock',-2,-8,8,3,2.3],['cart',-4,-4,2,1,1],['cover',-4,6,1.8,1,1.1],['cover',5,-4,1.8,1,1.1],['tent',-.4,-3.5,0,0,0],['tent',-8.8,6.2,0,0,1.2]],[[3,2,4,0],[-4,5,-3,3,'cover'],[4,6,5,8,'torch'],[6,4,6,7],[-5,0,-4,-2],[5,-5,3,-6,'cover'],[0,10,-6,10,'lookout']]],
 ['gate',2,'The Iron Toll','A deserter captain guards the silver behind two gates. Cut through the gap by the stores or challenge the gate patrol. Watch for his shove and overhead blow.','The stolen pay chest','gunparts','captain duelist mauler bandit musketeer outrider vanguard archer musketeer corsair bandit mauler outrider',
  [...fort(1),['tower',12,11,3.4,3.4,4.6],['tower',-12,11,3.4,3.4,4.6],['awning',-10,-5,5,3,1.2],['cart',-10,-1,2,1,1],['cover',6,7,1.8,1,1.1],['cover',-6,7,1.8,1,1.1],['cover',9,-1,1.8,1,1.1],['tent',11.5,3.2,0,0,-1.57],['tent',-11.5,3.8,0,0,1.57],['tent',10.8,-9.5,0,0,-1.57]],
  [[0,-9,0,-6],[-4,-7,-3,-10],[4,-7,2,-6],[-9,4,-6,2,'torch'],[6,6,8,6,'cover'],[-1,4,3,5],[2,11,-3,10],[-6,6,-7,4,'cover'],[9,-2,12,-5,'cover'],[-4,17,4,17,'lookout']]],
 ['keep',2,'The Company Vault','Grubb & Company lock their profits under the high roof. Slip past the wagons and enter from the left. The captain fires a pistol and lunges with his sword.','The company payroll','cloth','captain mauler vanguard duelist musketeer bandit corsair outrider musketeer mauler archer duelist musketeer vanguard bandit',
  [...fort(-1),['tower',-11,10,3.4,3.4,4.6],['mill',11,3,4.8,12,2],['cart',-10,-6,2,1,1],['cart',-11,1,2,1,1],['awning',-8,5,4,2,1.2],['cover',-7,-3,1.8,1,1.1],['cover',6,6,1.8,1,1.1],['cover',-5,11,1.8,1,1.1],['ale',8,-8,2,1,1],['tent',-11.5,-10.5,0,0,1.57],['tent',.2,8.8,0,0,Math.PI],['tent',7.2,-11.5,0,0,-.4]],
  [[0,-9,0,-7],[3,-10,3,-7],[-3,-8,-4,-10],[0,-4,4,-4],[-7,-4,-8,-2,'cover'],[-6,1,-4,3,'torch'],[-11,6,-9,3],[2,5,6,3],[6,5,5,4,'cover'],[3,12,2,8],[-5,10,-3,9,'cover'],[-4,18,5,17,'lookout']]]
]
const campDogs={
 refuge:[3,4,-3,6],
 farm:[2,5,-1,6],
 stakes:[-2,2,3,2],
 mill:[1,4,-2,3],
 gate:[3,9,-2,9],
 keep:[2,10,-2,10]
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
 keep:[-5.5,-7.2,'Mine clerk','Watch the vault captain, he carries a pistol!']
}
const names=['Kit Glover','Hester Bale','Seth Crow','Bea Scriven','Abel Flint','Nell Pike','Miles Tasker','Beth March','Walt Kerr','Jem Vane','Will Crimp','May Lowe','Isaac Penn','Tom Leek','Hugh Fenn','Molly Locke','Nate Dow','Elsie Bray','Gus Hart','Bess Cray','Alfred King','Mara Stubbs','Albin Carr','Rory Vance','Cora Whelm','Jude Cramp','Tessa Ward','Owen Rigg','Mabel Thorn','Gideon Pike','Ruth Finch','Paddy Moss','Lydia Croft','Silas Reed','Hannah Drake','Caleb Sloat','Nora Bent','Jonas Weir','Tamsin Holt','Ezra Rook']
export const leader=(c,round=0)=>names[(c.number+round*7)%names.length]
import {captainRole} from './heavy.js'
export function takings(c,round=0){
 const i=c.seed+round,n=c.size+1
 const goods={...c.reward,powder:n+1+i%3,shot:3*n+i%4}
 const extra=['gunparts','dressing','oil','smokepot'][i%4]
 goods[extra]=(goods[extra]||0)+n
 if(c.kind==='lantern')goods.cloth=5
 const rare=i%4===2||c.size===2
 return {goods,marks:9+(captainRole(c)?35:0)+4*c.rank+5*c.size+i%5,weapon:rare?['knife','maul','boardingaxe','steel','spear'][(i+c.number)%5]:null}
}
export function campSite(row,at,ports){
 const [kind,size,name,story,prize,trade,party,objects,posts]=row
 const [x,z,facing,radius]=at,d=p=>Math.hypot(p.x-x,p.z-z)
 const port=ports.reduce((a,b)=>d(a)<d(b)?a:b)
 const rank=Math.min(3,Math.floor(d(ports[0])/14500)+size)
 const seed=[...kind].reduce((s,k)=>s*31%10007+k.charCodeAt(0),7)
 const members=party.split(' '),bell=[-4.2,2.4],reserve=Math.min(size+1,members.length-2)
 const open=size>0||['cards','farm','still','river','toll','lantern'].includes(kind)
 const dog=campDogs[kind]||null
 const prisoner=campPrisoners[kind]||null
 const chest=size===2?[0,-11.5]:null
 const number=Math.max(0,outlawPlaces.indexOf(row))
 return {number,chest,dog,prisoner,open,id:'den-'+kind,kind,size,name,story,prize,port,rank,seed,members,bell,reserve,objects,posts,
  x,z,facing,radius,effect:'Recovered goods sell at the harbour',reward:{[trade]:3+rank+size}}
}
export function blockedBy(c,u,v,y,shot,state){
 for(const [kind,x,z,w,d,h] of c.objects){
  if(kind==='powder'&&state?.blown)continue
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
