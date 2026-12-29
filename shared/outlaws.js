// The local +z axis points at the road or landing. Measurements here
// drive the scenery, the firing lines and the patrols.
export const sizes=['Camp','Hideout','Stronghold']
export const outlawPlaces=[
 ['blind',0,'The Hide Rack','Poachers dry their pelts near the spur. Slip past the lookout at the rack.','Stolen winter pelts','furs','archer bandit bandit',
  [['rack',4,-3,3,.7,2],['cover',-4,-3,1.8,1,1.1],['logs',4,3,3,.66,.78]],[[4,4.5,6,4,'lookout'],[-3,6,5,7]]],
 ['cards',0,'The Last Hand','Two thieves have a stolen cask on the beach. Both watch the cards more closely than the path.','The ferryman’s purse','sugar','bandit corsair',
  [['cards',4,.5,2,1,.85],['ale',-5,-3,2,1,1.2],['skiff',4,-5],['awning',-2,-4,4.2,2,1.2]],[[3,1.8,3,1.8,'cards'],[5,-.75,5,-.75,'cards']]],
 ['farm',0,'Sparrow Farm','Deserters stand watch through a broken window. The barn has lost its back wall.','The quartermaster’s chest','grain','outrider musketeer bandit',
  [['ruin',4,-4,6,.45,2.6],['ruin',-4,-4,4,.45,2.6],['wall',7,-2,.44,4,2],['cover',4,2,1.8,1,1.1],['cover',-3,5,1.8,1,1.1]],[[0,6,-4,7],[4,1,4,-2,'cover'],[-3,4]]],
 ['toll',0,'Split Log Toll','Deserters stop the coach with a pine log. The man at the road is well away from his partners.','Unlawful tolls','tools','vanguard bandit outrider bandit',
  [['awning',0,-4,3.6,2,1.2],['toll',0,19,6,.56,.79],['logs',4,3,3,.66,.78],['ale',-4,-4,2,1,1]],[[1,16,-2,14,'lookout'],[6,0,4,5],[-5,-2,-6,3,'torch']]],
 ['horses',0,'The Cut Reins','Two stolen saddlers are tethered by the rails. Take a horse from behind the pen.','A drover’s pay','leather','duelist bandit archer',
  [['rail',4,-5,6,.28,1.24],['rail',4,1,6,.28,1.24],['cover',-4,-3,1.8,1,1.1]],[[5,3,7,4],[-2,-5,-5,-5]]],
 ['still',0,'Juniper Run','Smugglers boil their liquor under canvas. A heavy hammer guards the boiler.','Contraband spirits','spirit','mauler corsair bandit',
  [['still',4,-4,3,2,2.3],['ale',-4,-4,2,1,1.1],['awning',4,3,3.4,2,1.2]],[[4,-1,-4,-1],[1,6,5,6,'torch']]],
 ['timber',0,'The Vanishing Load','A thief with the pay book runs for the next hideout. Follow his trail to learn where.','Stolen logging tools','tools','outrider bandit bandit bandit',
  [['logs',4,-4,4,.66,.78],['logs',4,3,4,.66,.78],['logs',-4,-4,4,.66,.78],['cart',-4,6,2,1,1]],[[4,1,5,-2],[-4,-1,-5,-2,'coward'],[4,6,6,4]]],
 ['refuge',0,'The Kennel','Deserters keep a dog by the sacks. It can smell someone crawling through the grass.','Guard rations','food','mauler bandit bandit',
  [['kennel',4,2,1.8,2,1.2],['cover',-4,-4,1.8,1,1.1],['rack',4,-4,3,.7,2]],[[2,-4,-2,-5],[6,0,6,-4]]],
 ['lantern',0,'The False Beacon','Thieves have hung a line of lamps to lure people off the road. The gunman moves between the crates.','The lamplighter’s stock','oil','musketeer duelist corsair bandit',
  [['lamps',4,4],['lamps',-4,6],['lamps',2,-4],['cover',4,1,1.8,1,1.1],['cover',-4,-2,1.8,1,1.1]],[[4,-.4,5,-2,'cover'],[-4,-3,-5,-4,'cover'],[2,6,-5,6,'torch']]],
 ['river',0,'The Salt Carriers','Smugglers have an armed escort. They watch the road from both ends of the baggage train.','Confiscated salt fish','fish','vanguard musketeer corsair mauler',
  [['ale',0,-4,2,1,1.2],['cart',4,-3,2,1,1],['awning',-4,-3,3,2,1.2],['cover',5,3,1.8,1,1.1],['cover',-3,6,1.8,1,1.1]],[[0,7,5,6],[5,2,6,-2,'cover'],[-3,5,-2,3,'cover']]]
]
const names=['Kit Glover','Hester Bale','Seth Crow','Bea Scriven','Abel Flint','Nell Pike','Miles Tasker','Beth March','Walt Kerr','Jem Vane','Will Crimp','May Lowe','Isaac Penn','Tom Leek','Hugh Fenn','Molly Locke','Nate Dow','Elsie Bray','Gus Hart','Bess Cray','Alfred King','Mara Stubbs','Albin Carr']
export const leader=(c,round=0)=>names[(c.seed+round*7)%names.length]
export function takings(c,round=0){
 const i=c.seed+round,n=c.size+1
 const goods={...c.reward,powder:n+1+i%3,shot:3*n+i%4}
 goods[['gunparts','dressing','oil','smokepot'][i%4]]=n
 const rare=i%4===2||c.size===2
 return {goods,marks:9+4*c.rank+5*c.size+i%5,weapon:rare?['knife','maul','boardingaxe','steel','spear'][i%5]:null}
}
export function campSite(row,at,ports){
 const [kind,size,name,story,prize,trade,party,objects,posts]=row
 const [x,z,facing,radius]=at,d=p=>Math.hypot(p.x-x,p.z-z)
 const port=ports.reduce((a,b)=>d(a)<d(b)?a:b)
 const rank=Math.min(3,Math.floor(d(ports[0])/14500)+size)
 const seed=[...kind].reduce((s,k)=>s*31%10007+k.charCodeAt(0),7)
 const members=party.split(' '),bell=[-4.2,2.4],reserve=Math.min(size+1,members.length-2)
 const open=size>0||['cards','farm','still','river','toll','lantern'].includes(kind)
 const dog=kind==='refuge'?[3,4,-3,6]:null
 return {dog,open,id:'den-'+kind,kind,size,name,story,prize,port,rank,seed,members,bell,reserve,objects,posts,
  x,z,facing,radius,effect:'Recovered goods sell at the harbour',reward:{[trade]:3+rank+size}}
}
export function blockedBy(c,u,v,y,shot,state){
 for(const [kind,x,z,w,d,h] of c.objects){
  if(kind==='powder'&&state?.blown||!w)continue
  const pad=shot?0:.28
  if(Math.abs(x-u)<w/2+pad&&Math.abs(z-v)<d/2+pad&&y<h+(shot?0:.08))return kind
 }
}
// Only the roster changes on the next occupation. No building pops
// through a tree or through a traveller who was there yesterday.
export function duty(c,index,round){
 const at=c.posts[(index+round)%c.posts.length]
 return {x:at[0],z:at[1],toX:at[2]??at[0],toZ:at[3]??at[1],task:at[4]}
}
