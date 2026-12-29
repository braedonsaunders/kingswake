import {isGun} from './arms.js'
// A town's watch has its own badge, call and patience. The court can
// honour another port's warrant, but never charges a whole crew for it.
function watch(name,colour,patience,warning,alarm){
 return {name,colour,patience,warning,alarm}
}
export const watches={
 west:watch('Oar Watch',0x167482,11,'Stow that. These planks pitch when a ferry comes in.','Clear the landing! Get the wounded aboard!'),
 oak:watch('Stump Reeves',0x507344,12,'Easy. Leave the cutting to the sawyers.','Bar the mill! Take the little ones up the bank!'),
 veil:watch('Rush Wardens',0x457566,12,'Quiet hands here. You’ll scare off the pilots.','Down in the reeds! Send for Bess!'),
 thorn:watch('Chain Guard',0xb13e39,8,'Weapons away before you cross my chain.','Drummer! Sound the gate alarm!'),
 cairn:watch('Stone Bench',0x9a6041,10,'Put it away. You’re costing these folk their trade.','Under the tables! Guard the scales!'),
 elm:watch('Elm Bailiffs',0x56613a,8,'I write the road warrants. Shall I fetch my pen?','Close the assize! Seal the road!'),
 lamp:watch('Wick Watch',0x9c6526,10,'We’re standing over a hold of lamp oil. Stow that.','Cap the oil! Out with the lamps!'),
 saint:watch('Hospitallers',0x388379,13,'Peace, friend. Let the sick sleep.','Stretchers to the quay! Clear a path!'),
 salt:watch('Salt Scales',0x4277a0,9,'Hands clear. I’ve had tax men try less.','Drop the sacks! Get behind the pans!'),
 kiln:watch('Cinder Patrol',0xab4a2d,9,'Mind the powder carts. Put that away.','Shut the powder shed! Make room!'),
 rook:watch('Black Spurs',0x503257,8,'Only sworn riders bear arms inside the fort.','To the walls! Hold the stair!'),
 white:watch('Cloister Guard',0x637389,13,'Even a king must lay down his arms here.','Into the cloister! Close the screens!'),
 crown:watch('Crown Ward',0x713671,8,'Steel sleeps in the royal precinct. That goes for you too.','Shut the palace gates! Guard both ends of the bridge!'),
 bell:watch('Bell Ringers',0x32778c,10,'See those windows? I’d hate to send you the bill.','Ring three! Clear the glassworks!'),
 pine:watch('Pine Rangers',0x276246,12,'Keep that for the wolf track. Empty hands here.','Fall back to the lodge! I’ll cover you!'),
 tarn:watch('Net Keepers',0x346074,12,'Nobody wants another hole in the nets. Stow it.','Cut the lines! Push the boats off!'),
 drift:watch('Raft Ward',0x987138,11,'You’ll have the ferrymen over the side. Put it away.','Get below! Cast off the raft!'),
 ash:watch('Iron Tongs',0x933c26,9,'You can test an edge at the forge. Put it away here.','Shut the foundry! Fetch the burn cloths!')
}
// A tool is a tool until somebody has been hit with it.
export const heft={axe:26,pick:24,hammer:18,shovel:15,drill:14,lantern:6}
export const armed=p=>isGun(p.tool)&&!!p.gear?.[p.tool]||p.tool==='sword'||p.tool==='bow'&&!!p.gear?.bow||p.justice?.level>1&&p.tool in heft
export const recoveryTime=18
export const decisionTime=9
export const sentence=level=>8+level*2
export const charges={piracy:'Attacking a vessel',sinking:'Sinking a vessel',killing:'Killing a civilian',vandalism:'Property damage',brandish:'Brandishing',threat:'Armed threat',assault:'Assault',resist:'Striking the watch',steamer:'Trouble aboard a steamer'}
export const reach={relief:13,wary:11,afraid:17,panic:26}
const weight={relief:1,wary:2,afraid:3,panic:4}

// Pick the most urgent visible disturbance, then the nearer offender.
// Returning the original alert keeps the crowd pass allocation-free.
export function reaction(province,portId,x,z,now){
 const alerts=province?.justice?.alerts
 if(!alerts)return null
 let best=null,score=0
 for(const a of alerts){
  if(a.port!==portId||a.end<=now)continue
  const r=reach[a.state],d=(a.x-x)**2+(a.z-z)**2
  if(d>r*r)continue
  const value=weight[a.state]-d/(r*r)
  if(value>score){best=a;score=value}
 }
 return best
}
