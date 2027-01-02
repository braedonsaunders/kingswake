import {family} from './fieldcraft.js'
import {skyKinds,skySites,onWing,flightLine} from './frostFlights.js'
import {forgetNests,fishingSites,fishingPosition,eaglePosition} from './fishingBirds.js'
import {isNight} from './talk.js'
import {southForWinter,frozenFields,dayOfYear} from './season.js'
import {siteCleared} from './sites.js'
import banks from './pastures.js'
import {deep,wide,lotEdge,frontageGap} from './farmland.js'
import {homeAt,yardAt} from './farms.js'
import {reserved,field,nearbyGrove} from './grove.js'
import {roadAt} from './roads.js'
import {inside} from './rules.js'
import {overBoards} from './works.js'
import {marches,camps} from './marches.js'

// Where the animals are. Everything here is worked out from the ground and the
// clock, so two crews watching the same bay see the same moose, and the server
// can check that somebody really did see one.
const {sin,cos,PI,hypot,floor,atan2,abs,min,max}=Math,tau=2*PI
export const creatures={
 ...skyKinds,
 swan:{name:'Trumpeter swan',n:[2,2],shy:26,wet:true,note:'Two white sails in the shallow bay. The nearer one stretches out its neck and both take off together.'},
 rattlesnake:{name:'Massasauga rattlesnake',n:[1,1],shy:4,note:'A dry buzz where the marsh meets warm rock. Back away and it settles. A charcoal draught clears the venom.'},
 marten:{name:'Pine marten',n:[1,1],shy:15,note:'A yellow bib flashes against a mossy log. At first light in winter a double row of little prints leads straight to breakfast.'},
 fisher:{name:'Fisher',n:[1,1],shy:19,note:'A silver head in the last light under the firs. This one follows porcupines, for all that name suggests.'},
 mink:{name:'American mink',n:[1,1],shy:14,note:'A white chin just above the stones. Follows the bank from dusk till the frogs fall quiet.'},
 muskrat:{name:'Muskrat',n:[1,2],shy:11,wet:true,note:'A narrow wake forks the reeds at dusk. Look for a thin tail between the ripples before you call it a beaver.'},
 elk:{name:'Elk',n:[1,1],shy:33,note:'A bull rakes his antlers against the young trees in autumn. Look along the open ridges just before sunset.'},
 coyote:{name:'Coyote',n:[1,2],shy:24,note:'A pair can sound like a dozen. They use the cart tracks at night, especially when the snow is deep.'},
 lynx:{name:'Canada lynx',n:[1,1],shy:32,note:'Look for round prints without claw marks where the hare turns back into cover. Best seen at dawn on snow.'},
 wolverine:{name:'Wolverine',n:[1,1],shy:9,note:'High in the winter woods, a single set of broad tracks ends at a meat cache. Leave him room to defend it.'},
 moose:{name:'Moose',n:[1,2],shy:13,note:'Taller than the door of the inn, and he knows it. Do not get between him and the water lilies.'},
 bear:{name:'Black bear',n:[1,1],shy:11,note:'Eats berries, fish, boots and, on one well remembered morning, the seat of a perfectly good wagon.'},
 deer:{name:'White-tailed deer',n:[2,4],shy:30,note:'You will see the tail first and the deer not at all.'},
 fox:{name:'Red fox',n:[1,1],shy:17,note:'Has been watching you for some time.'},
 wolf:{name:'Timber wolf',n:[2,3],shy:26,night:true,note:'They sing across the ice in winter. In summer you only get the eyes.'},
 skunk:{name:'Striped skunk',n:[3,3],shy:4,note:'Always three of them, always in single file, always at the worst time. Give way.'},
 beaver:{name:'Beaver',n:[1,2],shy:15,wet:true,note:'The only builder on the lake who never asks for more timber.'},
 loon:{name:'Common loon',n:[2,2],shy:20,wet:true,note:'The voice of the whole lake at dusk. Nobody who has heard it needs it described, and nobody who has not would believe you.'},
 heron:{name:'Great blue heron',n:[1,1],shy:19,wet:true,note:'Has been standing there since breakfast, pretending to be a post. The fish believe it every time.'},
 eagle:{name:'Bald eagle',n:[1,1],shy:0,note:'Watches you fish all morning, takes one the size of your leg on her first try, and does not look back.'},
 otter:{name:'River otter',n:[2,3],shy:14,wet:true,note:'The only creature on the lake that is plainly having a better day than you are.'},
 turtle:{name:'Painted turtle',n:[2,4],shy:5,wet:true,note:'Will sit in the sun until you are close enough to say hello. Then there is only the ring on the water.'},
 hare:{name:'Snowshoe hare',n:[1,2],shy:9,note:'Holds perfectly still and trusts that you are stupid. It works more often than it should.'},
 raccoon:{name:'Raccoon',n:[1,2],shy:7,night:true,note:'Washes everything it steals. Has been seen to wash soap.'},
 porcupine:{name:'Porcupine',n:[1,1],shy:3,note:'Walks as if it had never once needed to hurry. It never once has.'},
 mallard:{name:'Mallard',n:[2,4],shy:17,wet:true,note:'The flash of blue at the back of each wing is easiest to see as they go.'},
 merganser:{name:'Common merganser',n:[2,4],shy:22,wet:true,note:'A narrow red bill with teeth along the edges. A poor day to be a minnow.'},
 squirrel:{name:'Red squirrel',n:[1,1],shy:9,note:'A pile of scales under a spruce marks the spot where it opens its cones.'},
 chipmunk:{name:'Eastern chipmunk',n:[1,1],shy:6,note:'The stripes go right across the eyes. The cheeks are full of next winter.'},
 grouse:{name:'Ruffed grouse',n:[1,2],shy:10,note:'A whole storm in the leaves, and one bird going away.'},
 chickadee:{name:'Black-capped chickadee',n:[2,4],shy:7,note:'A little black cap, even on the coldest morning.'},
 woodpecker:{name:'Downy woodpecker',n:[1,1],shy:9,note:'White along the spine. Listen for the little roll of the drum.'},
 frog:{name:'Green frog',n:[1,3],shy:4,note:'Two eyes above the water at the foot of the reeds.'},
 cormorant:{name:'Double-crested cormorant',n:[1,1],shy:0,wet:true,note:'Hangs the wings out to dry on the last post of the pier.'},
 osprey:{name:'Osprey',n:[1,1],shy:0,note:'A pause above the water, then both feet forward and down.'},
 sheep:{name:'Sheep',n:[5,8],shy:4,note:'They were on that hill yesterday too. They are of the opinion that you are the one who keeps turning up.'}
}
const cell=560,caches=new WeakMap()
// A perch, a basking log and the field signs of a herd are all part of
// the same survey. Include the bank on the other side of a cell boundary.
export function forgetHerds(chart,under,signs){
 chart=chart.source||chart
 forgetNests(chart,under)
 for(const map of [caches.get(chart),signs])if(map)for(const key of map.keys()){
  const [i,j]=key.split(',')
  if(under(i*cell-120,j*cell-120,cell+240))map.delete(key)
 }
}
const roll=(i,j,k)=>{let h=Math.imul(i*73856093^j*19349663^k*83492791,2654435761);h^=h>>>15;h=Math.imul(h,2246822519);return ((h^h>>>13)>>>0)/4294967296}
// Ground each of them will stand on.
const fits={
 swan:h=>h<-.42,rattlesnake:h=>h>.05&&h<2.4,
 marten:h=>h>.6,fisher:h=>h>1.2,mink:h=>h>.025&&h<2.8,muskrat:h=>h<-.24,
 elk:h=>h>1.3,coyote:h=>h>.7,lynx:h=>h>1,wolverine:h=>h>3,
 mallard:h=>h<-.1,merganser:h=>h<-.1,squirrel:h=>h>.6,chipmunk:h=>h>.6,grouse:h=>h>.6,chickadee:h=>h>.4,woodpecker:h=>h>.4,frog:h=>h>-.3&&h<1,
 moose:h=>h>-.95,bear:h=>h>.7,deer:h=>h>1.2,fox:h=>h>.8,wolf:h=>h>1.6,skunk:h=>h>.55&&h<9,beaver:h=>h<-.55,loon:h=>h<-1.6,
 heron:h=>h>-.4&&h<-.08,eagle:h=>h>1,otter:h=>h<-.5,turtle:h=>h>.02&&h<.81,hare:h=>h>.9,raccoon:h=>h>.12,porcupine:h=>h>.9,sheep:h=>h>.52
}
const starts={
 moose:(h,near)=>h>-.5&&h<1.4&&near.wet&&near.dry,bear:(h,near)=>h>1.2&&near.wet,deer:(h,near)=>h>1.2&&near.wet,fox:(h,near)=>h>1&&near.wet,wolf:h=>h>4,skunk:(h,near)=>h>.8&&h<5&&near.wet,
 beaver:(h,near)=>h<-.7&&h>-3.4&&near.dry,loon:h=>h<-2.6,
 heron:(h,near)=>h>-.32&&h<-.14&&near.dry,eagle:(h,near)=>h>1.2&&h<9&&near.wet,otter:(h,near)=>h<-.7&&h>-3&&near.dry,turtle:(h,near)=>h>.06&&h<.4&&near.wet,hare:h=>h>1.4,raccoon:(h,near)=>h>.2&&h<2.5&&near.wet,porcupine:h=>h>1.6
}
const share=[['loon',.17],['moose',.2],['bear',.08],['deer',.13],['fox',.15],['beaver',.14],['skunk',.08],['wolf',.05]]
// The smaller company, and the birds. Two more to every stretch of the shore.
const small=[['heron',.24],['turtle',.18],['hare',.14],['otter',.13],['eagle',.1],['raccoon',.11],['porcupine',.1]]
const reach={moose:16,bear:60,deer:60,heron:14,turtle:7,eagle:48,otter:34,raccoon:26},anywhere=new Set(['loon','wolf','hare','porcupine'])
// The four original draws in a square are never re-rolled. Settled
// country has a separate set of addresses and its own shorter walks.
const local=new Map()
export const pools={}
for(const [port,list] of Object.entries(banks)){
 for(const [kind,x,z] of list){
  if(kind==='ducks')pools[port]={x,z}
  const key=floor(x/cell)+','+floor(z/cell)
  if(!local.has(key))local.set(key,[])
  local.get(key).push({kind:kind==='ducks'?'mallard':kind,x,z,label:port+'.'+kind+'.'+(x*100|0)})
 }
}
function neighbours(chart,i,j,out){
 const key=i+','+j
 function add(kind,x,z,label){
  const seed=roll(Math.round(x*100),Math.round(z*100),91)
  const [lo,hi]=creatures[kind].n
  out.push({id:i+'.'+j+'.'+label,kind,x,z,n:lo+floor((hi-lo+1)*seed),seed,local:true})
 }
 for(const h of local.get(key)||[])add(h.kind,h.x,h.z,h.label)
 // Farm yards are 33 m from a concession road. Keep the flock by the
 // rail on the barn side, clear of the road and the farmer's yard.
 if(!chart.country)return
 for(let u=floor(i*cell/wide)-1;u<=floor((i+1)*cell/wide)+1;u++)for(let v=floor(j*cell/deep);v<=floor((j+1)*cell/deep);v++){
  if(roll(u,v,229)>.34)continue
  const home=homeAt(chart,u,v)
  if(!home)continue
  const {x,z}=home.at(43*home.m,-8)
  if(floor(x/cell)!==i||floor(z/cell)!==j||lotEdge(x,z)<12||siteCleared(x,z,18))continue
  if([[0,0],[-12,0],[12,0],[0,-12],[0,12]].every(([a,b])=>chart.height(x+a,z+b)>1))add('sheep',x,z,'farm.'+u+'.'+v)
 }
}
export const roomForAnimal=(builds,x,z)=>!builds?.some(b=>{
 if(abs(x-b.x)>14+(b.jetty||0)+(b.stage?40:0)||abs(z-b.z)>14+(b.jetty||0)+(b.stage?40:0))return false
 return inside(b,{x,z},.98)||overBoards(b,x,z)
})
export function habitat(chart,h,x,z){
 if(h.sky||h.fishing||h.kind==='eagle'||h.trunk)return true
 if(!fits[h.kind](chart.height(x,z)))return false
 const c=chart.source||chart
 if(reserved(c,x,z,.65)||yardAt(c,x,z,1))return false
 if(h.kind==='sheep'&&h.id.includes('.farm.')&&(frontageGap(z)<8||lotEdge(x,z)<3))return false
 return true
}
// Four short survey lines across each old square. The old addresses
// stay fixed, including the flocks and the hunter's saved kills.
function woods(chart,i,j,out){
 const N=4
 for(let k=0;k<N*N;k++){
  const pick=n=>roll(i,j,6001+17*k+n)
  const x=(i+(k%N+.1+.8*pick(0))/N)*cell,z=(j+(floor(k/N)+.1+.8*pick(1))/N)*cell
  const y=chart.height(x,z),seed=pick(2),u=pick(3)
  if(y<-.6&&y>-12&&u<.29){
   if(chart.ports.some(p=>hypot(p.x-x,p.z-z)<140)||reserved(chart,x,z,5))continue
   const kind=seed<.5?'mallard':'merganser'
   out.push({id:i+'.'+j+'.water'+k,kind,n:2+floor(pick(5)*3),seed,x,z})
   continue
  }
  if(y<.12||siteCleared(x,z,18)||reserved(chart,x,z,4)||yardAt(chart,x,z,5)||chart.ports.some(p=>hypot(p.landX-x,p.landZ-z)<135)||camps.some(c=>hypot(c.x-x,c.z-z)<58))continue
  const bank=y<5&&[[31,0],[-31,0],[0,31],[0,-31]].some(([a,b])=>chart.height(x+a,z+b)<0)
  const add=(kind,slot)=>{
   const [lo,hi]=creatures[kind].n
   out.push({id:i+'.'+j+'.'+slot+k,kind,n:lo+floor(pick(4)*(hi-lo+1)),x,z,seed,woods:true,bank,activity:pick(6)})
  }
  if(bank&&y<.8){
   add(u<.58?'frog':'turtle','bank')
   const h=out.at(-1)
   if(h.kind==='turtle'){
    for(let j=0;j<8;j++){
     const yaw=h.seed*PI+j*PI/8,dx=1.22*cos(yaw),dz=1.22*sin(yaw)
     if(abs(y-chart.height(x+dx,z+dz))<.11&&abs(y-chart.height(x-dx,z-dz))<.11){h.log={yaw,y};break}
    }
   }
   continue
  }
  if(y<1.6||!bank&&pick(8)>.78)continue
  const group=u<.09?'deer':u<.145?'fox':u<.205?'porcupine':u<.238?'moose':u<.54?'hare':u<.67?'squirrel':u<.76?'chipmunk':u<.85?'grouse':u<.94?'chickadee':'woodpecker'
  add(group==='moose'&&hypot(x+19638,z+774)<1400?'deer':group,'wood')
  if(u>=.54)add(pick(7)<.5?'hare':'raccoon','dark')
 }
}
// Open-sightline forest placements: glades, edges, ponds, trails, ridges and
// log ends where animals can be recognised by eye before the book logs them.
function flatLog(chart,x,z,y,seed,span=1.25){
 for(let a=0;a<8;a++){
  const yaw=seed*PI+a*PI/8,dx=span*cos(yaw),dz=span*sin(yaw)
  if(abs(y-chart.height(x+dx,z+dz))<.24&&abs(y-chart.height(x-dx,z-dz))<.24)return yaw
 }
 return null
}
function bestClearing(chart,i,j,N,k,baseSalt,trials){
 const c=chart.country
 let best=null
 for(let t=0;t<trials;t++){
  const x=(i+(k%N+.1+.8*roll(i,j,baseSalt+t*2))/N)*cell
  const z=(j+(floor(k/N)+.1+.8*roll(i,j,baseSalt+t*2+1))/N)*cell
  const y=chart.height(x,z)
  if(y<1.1||c&&c.still(x,z)!==null)continue
  if(siteCleared(x,z,18)||reserved(chart,x,z,3.5)||yardAt(chart,x,z,5))continue
  if(chart.ports.some(p=>hypot(p.landX-x,p.landZ-z)<135)||camps.some(o=>hypot(o.x-x,o.z-z)<58)||marches.some(o=>hypot(o.x-x,o.z-z)<70))continue
  const cover=.52*field(x*.012,z*.012)+.48*field(x*.049,z*.049)
  const shut=c?c.forest(x,z).shut:.58
  const nearW=c?c.nearWater(x,z):99
  const road=roadAt(x,z,24),trail=!!(road&&road.edge>3.2&&road.edge<18)
  const ridge=y-.25*(chart.height(x+22,z)+chart.height(x-22,z)+chart.height(x,z+22)+chart.height(x,z-22))
  const lk=c?c.kind(x,z):0,openLand=lk===6||lk===8||lk===10||lk===7
  const patch=field(x*.49,z*.47),damp=field(x*.129-z*.084,z*.119+x*.058)
  const possible=(1-cover)*1.9+(1-patch)*1.35+(1-damp)*.45+(1-shut)*1.15+(nearW<26?1.35:0)+(trail?1.2:0)+max(0,min(1.4,ridge*.55))+(openLand?1.1:0)
  // Trees only lower the score. Avoid growing a grove for a losing site.
  if(best&&possible<=best.score)continue
  let crowd=0
  for(const n of nearbyGrove(chart,x,z,6.5))if(n.type==='tree')crowd++
  const score=possible-crowd*.36
  if(!best||score>best.score)best={x,z,y,score,cover,nearW,trail,ridge,openLand}
 }
 return best
}
function nearCover(chart,x,z,seed){
 let best=null,bestScore=-1
 for(let a=0;a<8;a++){
  const ang=seed*tau+a*tau/8,d=13+(a%2)*4
  const cx=x+sin(ang)*d,cz=z-cos(ang)*d
  if(chart.height(cx,cz)<1.1||reserved(chart,cx,cz,2)||yardAt(chart,cx,cz,3))continue
  const sc=.52*field(cx*.012,cz*.012)+.48*field(cx*.049,cz*.049)
  if(sc>bestScore){bestScore=sc;best={x:cx,z:cz}}
 }
 return best
}
function* openings(chart,i,j,out){
 // 1. Big game in clear habitats (rarer): glades, pond edges, trails, ridges.
 const B=4
 for(let k=0;k<B*B;k++){
  const salt=12007+29*k,pick=n=>roll(i,j,salt+n)
  if(pick(22)>.48)continue
  const best=bestClearing(chart,i,j,B,k,salt,5)
  if(!best||best.score<.72)continue
  const {x,z,y,nearW,trail,ridge}=best
  const seed=pick(15),u=pick(16),safe=hypot(x+19638,z+774)<1400
  let kind
  if(nearW<26)kind=u<.42?'moose':u<.76?'deer':'fox'
  else kind=u<.46?'deer':u<.72?'fox':u<.87?'bear':'wolf'
  if(safe&&(kind==='bear'||kind==='wolf'||kind==='moose'))kind=kind==='wolf'?'fox':'deer'
  if(!fits[kind](y))continue
  const [lo,hi]=creatures[kind].n
  const n=kind==='deer'?1+floor(pick(17)*2):lo+floor(pick(17)*(hi-lo+1))
  const h={id:i+'.'+j+'.glade'+k,kind,n,x,z,seed,woods:true,open:true,
   site:nearW<26?'water':trail?'trail':ridge>1.1?'ridge':'glade',activity:pick(18)}
  if(kind==='fox'&&pick(19)<.55)h.prey=true
  else if(kind==='bear'){
   const yaw=flatLog(chart,x,z,y,seed,1.5)
   if(yaw!==null){
    const lx=x+sin(yaw)*1.55,lz=z-cos(yaw)*1.55,ly=chart.height(lx,lz)
    if(abs(ly-y)<.45)h.log={yaw,y:ly,kind:'rotten',lx,lz}
   }
  }
  out.push(h)
 }
 // 2. Small woodland creatures (more frequent): squirrels on trunks, chickadees
 // in branches, grouse on edges, hares breaking across clearings, chipmunks on logs.
 const S=10
 for(let k=0;k<S*S;k++){
  if(k%5===0)yield
  const salt=18013+23*k,pick=n=>roll(i,j,salt+n)
  if(pick(20)>.84)continue
  const best=bestClearing(chart,i,j,S,k,salt,5)
  if(!best||best.score<.55)continue
  const {x,z,y,nearW,trail,ridge}=best
  const seed=pick(15),u=pick(16)
  let kind=u<.26?'squirrel':u<.48?'chickadee':u<.68?'hare':u<.85?'grouse':'chipmunk'
  if(!fits[kind](y))kind='chickadee'
  const [lo,hi]=creatures[kind].n
  const n=kind==='chickadee'?3+floor(pick(17)*2):1
  const h={id:i+'.'+j+'.small'+k,kind,n,x,z,seed,woods:true,open:true,
   site:nearW<26?'water':trail?'trail':ridge>1.1?'ridge':'glade',activity:pick(18)}
  if(kind==='squirrel'){
   let tree=null,bestD=12
   for(const tr of nearbyGrove(chart,x,z,11)){
    if(tr.type!=='tree'||tr.radius<.14||tr.height<7||reserved(chart,tr.x,tr.z,2))continue
    const d=hypot(tr.x-x,tr.z-z)
    if(d<bestD){bestD=d;tree=tr}
   }
   if(tree){
    // Face the trunk side toward the clearing where the squirrel was picked.
    const face=atan2(x-tree.x,z-tree.z)
    h.x=tree.x;h.z=tree.z
    h.trunk={x:tree.x,y:tree.y,z:tree.z,r:tree.radius,top:min(tree.height*.5,5.8),face,id:tree.id}
   }else{h.kind='hare';h.cover=nearCover(chart,x,z,seed)}
  }else if(kind==='chipmunk'){
   const yaw=flatLog(chart,x,z,y,seed,1.2)
   if(yaw!==null)h.log={yaw,y,kind:'moss'}
   else{h.kind='hare';h.cover=nearCover(chart,x,z,seed)}
  }else if(kind==='chickadee'){
   h.perch=1.45+.65*pick(19)
  }else if(kind==='hare'){
   h.cover=nearCover(chart,x,z,seed)
  }
  out.push(h)
 }
}
// A separate survey stream keeps trail ids stable as animals roam.
// Follow the upland contours and the verges of the same openings we surveyed.
function gameTrails(chart,i,j,out){
 for(let k=0;k<6;k++){
  const salt=26001+k*13,s=roll(i,j,salt)
  const x=(i+roll(i,j,salt+1))*cell,z=(j+roll(i,j,salt+2))*cell
  const y=chart.height(x,z)
  if(y<1.4||siteCleared(x,z,24)||chart.country?.still(x,z)!=null||reserved(chart,x,z,4)||yardAt(chart,x,z,5))continue
  const road=roadAt(x,z,42)
  if(road&&road.edge<6||chart.ports.some(p=>hypot(p.landX-x,p.landZ-z)<220)||out.some(h=>hypot(x-h.x,z-h.z)<18))continue
  const shade=chart.country?.forest(x,z).shut??.48
  const kind=road?'coyote':shade<.48?'elk':y>6&&s<.13&&hypot(x+19638,z+774)>1700?'wolverine':'lynx'
  if(kind==='lynx'&&s>.63||kind==='elk'&&s>.65)continue
  const seed=roll(i,j,salt+3)
  out.push({id:i+'.'+j+'.trail'+k,x,z,kind,n:kind==='coyote'&&seed<.35?2:1,seed,woods:true,open:true,site:road?'trail':'ridge',activity:roll(i,j,salt+4)})
 }
}
// Look along a real wet margin or just inside cover, starting at the last survey point.
function furRuns(chart,i,j,out){
 const used=new Set()
 for(let k=out.length-1;k>=0;k--){
  const a=out[k]
  if(a.local||a.fishing)continue
  const seed=roll(i,j,k+30003)
  let kind
  if(a.bank||a.kind==='beaver'||a.kind==='otter'||a.kind==='heron')kind=seed<.5?'mink':'muskrat'
  else if(a.kind==='porcupine'||a.kind==='squirrel')kind=a.kind==='squirrel'?'marten':'fisher'
  if(!kind||used.has(kind))continue
  for(let l=0;l<5;l++){
   const yaw=seed*tau+l*2.4,x=a.x+16*sin(yaw),z=a.z-16*cos(yaw),y=chart.height(x,z)
   if(floor(x/cell)!==i||floor(z/cell)!==j||!fits[kind](y)||y< -1.55||chart.country?.still(x,z)!=null)continue
   if(siteCleared(x,z,18)||reserved(chart,x,z,2)||yardAt(chart,x,z,3)||roadAt(x,z,3))continue
   if(kind==='mink'&&chart.country&&chart.country.nearWater(x,z)>18&&chart.height(a.x,a.z)>0&&chart.height(x+14*sin(yaw),z-14*cos(yaw))>0)continue
   if(kind==='muskrat'&&chart.height(x+18*sin(yaw),z-18*cos(yaw))<0&&chart.height(a.x,a.z)<0)continue
   const h={id:i+'.'+j+'.'+kind,x,z,kind,n:1,seed,woods:true,activity:roll(i,j,k+32027)}
   if(kind==='marten'){
    const axis=flatLog(chart,x,z,y,seed)
    if(axis==null)continue
    h.log={yaw:axis,y,kind:'moss'}
   }
   out.push(h);used.add(kind);break
  }
 }
}
function reedBanks(chart,i,j,out){
 let snake=false,swans=false
 for(const h of out){
  if(!h.bank&&h.kind!=='otter'&&h.kind!=='beaver')continue
  const seed=roll(i,j,Math.floor(h.seed*900)+41025)
  for(let n=0;n<4;n++){
   const a=seed*tau+n*1.6,x=h.x+24*sin(a),z=h.z-24*cos(a)
   if(floor(x/cell)!==i||floor(z/cell)!==j)continue
   const y=chart.height(x,z),wet=y<0
   if(wet?swans||seed>.44||y< -2.8||y>-.68:snake||seed>.16||y<.14||y>1.12||hypot(x+19638,z+774)<1700)continue
   if(siteCleared(x,z,42)||reserved(chart,x,z,3)||yardAt(chart,x,z,5)||roadAt(x,z,12)||chart.country?.still(x,z)!=null)continue
   if(chart.ports.some(p=>hypot(x-p.landX,z-p.landZ)<290))continue
   if(wet){
    if([0,1,2,3].some(k=>chart.height(x+6*cos(k*PI/2),z+6*sin(k*PI/2))>-.43))continue
    swans=true
   }else{
    if(chart.height(h.x,h.z)>.8||flatLog(chart,x,z,a,.6)===null)continue
    snake=true
   }
   const kind=wet?'swan':'rattlesnake'
   out.push({kind,id:i+'.'+j+'.'+kind,x,z,n:wet?2:1,seed})
  }
  if(swans&&snake)return
 }
}
const shore={wet:true,dry:true}
function* settle(chart,i,j){
 const out=[]
 for(let slot=0;slot<4;slot++){
  let u=roll(i,j,slot*31+1),kind
  for(const [k,p] of slot<2?share:small){if(u<p){kind=k;break}u-=p}
  if(!kind||!creatures[kind])continue
  for(let t=0;t<(anywhere.has(kind)?8:slot<2?34:90);t++){
   const x=(i+roll(i,j,slot*31+t*7+3))*cell,z=(j+roll(i,j,slot*31+t*7+4))*cell,h=chart.height(x,z)
   // Reject the wrong elevation before taking eight more soundings.
   // Every shore species needs wet, dry, or both, never their absence.
   if(!starts[kind](h,shore))continue
   const near={wet:false,dry:false}
   const R=reach[kind]||40
   if(!anywhere.has(kind))for(let a=0;a<8;a++){const q=chart.height(x+R*sin(a*tau/8),z+R*cos(a*tau/8));if(q<-.2)near.wet=true;if(q>.2)near.dry=true;if(starts[kind](h,near))break}
   if((kind==='bear'||kind==='wolf')&&hypot(x+19638,z+774)<1400||!starts[kind](h,near)||siteCleared(x,z,24)||chart.ports.some(p=>hypot(p.x-x,p.z-z)<(kind==='turtle'||kind==='heron'?230:330))||marches.some(c=>hypot(c.x-x,c.z-z)<70))continue
   const [lo,hi]=creatures[kind].n,n=lo+floor(roll(i,j,slot*31+5)*(hi-lo+1))
   out.push({id:i+'.'+j+'.'+slot,kind,n,x,z,seed:roll(i,j,slot*31+6)});break
  }
 }
 woods(chart,i,j,out)
 yield* openings(chart,i,j,out)
 fishingSites(chart,i,j,cell,out)
 neighbours(chart,i,j,out)
 gameTrails(chart,i,j,out)
 furRuns(chart,i,j,out)
 reedBanks(chart,i,j,out)
 skySites(out,i,j,roll)
 for(const h of out){const f=family(h);if(f)h.brood=f}
 return out
}
// A travelling camera may ask for just the finished cells and queue
// the rest. Never publish a half-filled cell, even to a second reader.
export function herds(chart,x,z,radius,defer){
 chart=chart.source||chart
 let cache=caches.get(chart)
 if(!cache)caches.set(chart,cache=new Map())
 const list=[]
 for(let i=floor((x-radius)/cell);i<=floor((x+radius)/cell);i++)for(let j=floor((z-radius)/cell);j<=floor((z+radius)/cell);j++){
  const key=i+','+j
  let a=cache.get(key)
  if(!a){
   const job=settle(chart,i,j)
   const finish=until=>{
    if(cache.has(key))return true
    do{
     const step=job.next()
     if(step.done){
      if(cache.size>=900)cache.delete(cache.keys().next().value)
      cache.set(key,step.value)
      return true
     }
    }while(until===Infinity||performance.now()<until)
    return false
   }
   if(defer){defer(key,finish,(i+.5)*cell,(j+.5)*cell);continue}
   finish(Infinity);a=cache.get(key)
  }
  for(const h of a)if(hypot(h.x-x,h.z-z)<radius)list.push(h)
 }
 return list
}
export function herdById(chart,id){
 const [i,j]=String(id).split('.').map(Number)
 if(!Number.isInteger(i)||!Number.isInteger(j)||abs(i)>200||abs(j)>200)return
 return herds(chart,(i+.5)*cell,(j+.5)*cell,cell*.71).find(h=>h.id===id)
}
export function herdSize(h,w){
 if(!h.brood)return h.n
 const d=dayOfYear(w)-h.seed*4
 return h.n+Number(d>=h.brood[0]&&d<h.brood[1])
}
// Some of them like to stay where they are.
const patient={mink:.44,fisher:.65,muskrat:.8,lynx:1.5,coyote:.49,elk:1.29,wolverine:.77,heron:3.4,turtle:9,sheep:1.8,otter:.5,hare:1.3,bear:1.5,deer:1.25}
// A round of a few stops, walked over and over with a rest at each.
const pace={swan:.84,rattlesnake:.26,mink:.81,fisher:1.07,muskrat:.53,elk:1.34,coyote:1.47,lynx:.91,wolverine:1.14,moose:1.2,bear:.95,deer:1.1,fox:1.1,wolf:1.5,skunk:.46,beaver:.8,loon:.55,heron:.28,eagle:1,otter:1.1,turtle:.09,hare:1.3,raccoon:.7,porcupine:.36,sheep:.5},range={swan:31,rattlesnake:6,mink:15,fisher:38,muskrat:18,elk:54,coyote:62,lynx:31,wolverine:44,moose:34,bear:46,deer:42,fox:40,wolf:70,skunk:22,beaver:40,loon:60,heron:13,eagle:20,otter:34,turtle:3,hare:26,raccoon:24,porcupine:22,sheep:20}
Object.assign(pace,{squirrel:1.3,chipmunk:1.16,grouse:.58,chickadee:1.65,woodpecker:.46,frog:.38,mallard:.68,merganser:.79})
Object.assign(range,{squirrel:9,chipmunk:7,grouse:12,chickadee:9,woodpecker:4,frog:2,mallard:22,merganser:29})
const short={mallard:3,otter:8,beaver:5,sheep:6,hare:8,deer:10,fox:14,heron:5,turtle:2,loon:8,raccoon:9}
function round(chart,h){
 if(h.route)return h.route
 const stops=[[h.x,h.z]],r=h.local?short[h.kind]:range[h.kind],gap=min(5,r*.3)
 const clear=(a,b)=>{for(let k=1;k<=8;k++){const x=a[0]+(b[0]-a[0])*k/8,z=a[1]+(b[1]-a[1])*k/8;if(!habitat(chart,h,x,z))return false}return true}
 for(let k=1,t=0;k<7&&t<48;t++){
  const a=(h.seed*7+t*.618+k*.21)*tau,d=r*(.35+.65*((h.seed*97+t*.317)%1)),p=[h.x+d*sin(a),h.z+d*cos(a)]
  // Glade-sited herds prefer stops in open light and along cover edges.
  if(h.open&&t<28&&k<5&&.52*field(p[0]*.012,p[1]*.012)+.48*field(p[0]*.049,p[1]*.049)>.56)continue
  if(clear(stops.at(-1),p)&&hypot(p[0]-stops.at(-1)[0],p[1]-stops.at(-1)[1])>gap){stops.push(p);k++}
 }
 // Home again only if the way is clear; otherwise back along the same trail.
 const loop=stops.length>2&&clear(stops.at(-1),stops[0])?stops:[...stops,...stops.slice(1,-1).reverse()]
 const legs=[];let t=0
 for(let k=0;k<loop.length;k++){
  const a=loop[k],b=loop[(k+1)%loop.length],d=hypot(b[0]-a[0],b[1]-a[1]),rest=(6+16*((h.seed*31+k*.37)%1))*(patient[h.kind]||1),go=d/pace[h.kind]
  legs.push({a,b,t,rest,go,yaw:atan2(b[0]-a[0],a[1]-b[1]),k});t+=rest+go
 }
 // Keep the formation on the bank, even on a narrow spit. Calculate
 // an offset once per animal, not again each time somebody sees it.
 const offsets=[[0,0]]
 for(let k=1;k<h.n+(h.brood?1:0);k++){
  const radius=k===h.n?(h.kind==='bear'||h.kind==='deer'?1.55:.85):(apart[h.kind]||2.6)*(1+.4*k)
  let offset=[0,0],space=0
  for(let t=0;t<18;t++){
   const a=k*2.4+h.seed*6+t*2.39996,d=radius*(1-.048*t),dx=d*sin(a),dz=d*cos(a)
   const gap=min(...offsets.map(([x,z])=>hypot(x-dx,z-dz)))
   if(gap<=space||!legs.every(({a,b})=>clear([a[0]+dx,a[1]+dz],[b[0]+dx,b[1]+dz])))continue
   offset=[dx,dz];space=gap
   if(space>=min(radius,1.6))break
  }
  offsets.push(offset)
 }
 return h.route={legs,total:t||1,offsets}
}
const apart={deer:3.6,turtle:.62,otter:1.5,hare:2,raccoon:1.1,sheep:1.9,wolf:2.4,chickadee:1.2}
export function perchHeight(chart,h,x,z){
 const y=chart.height(x,z)
 if(h.trunk)return h.trunk.y+1.4
 if(h.perch)return y+h.perch
 if(!h.log||h.log.kind==='rotten')return y
 const {yaw}=h.log,dx=x-h.x,dz=z-h.z
 const side=abs(dx*sin(yaw)-dz*cos(yaw)),end=abs(dx*cos(yaw)+dz*sin(yaw))
 const lift=h.log.kind==='moss'?.36:.11
 return max(y,h.log.y+lift-max(0,side-.06,end-1.18)*.92)
}
// Member k of a herd at a time: where it is, which way it faces, how fast it goes.
export function roam(chart,h,k,time){
 if(h.sky)return flightLine(chart.source||chart,h,k,time)
 if(h.trunk){
  const tr=h.trunk,cyc=24+10*h.seed,t=((time+h.seed*400)%cyc+cyc)%cyc,u=t/cyc
  const base=tr.face??h.seed*tau
  // Pause alertly at eye level on the open side, scamper up, spiral around, descend.
  let up,ang,speed=0,climb=0
  if(u<.3){up=1.4+.45*h.seed;ang=base}
  else if(u<.48){const f=(u-.3)/.18;up=1.4+.45*h.seed+f*1.7;ang=base+f*1.4;speed=1.3;climb=1}
  else if(u<.74){up=3.1+.45*h.seed;ang=base+1.4}
  else{const f=(u-.74)/.26;up=3.1+.45*h.seed-f*1.7;ang=base+1.4-f*1.4;speed=1.1;climb=-1}
  const r=tr.r+.04,x=tr.x+sin(ang)*r,z=tr.z+cos(ang)*r
  return {x,z,y:tr.y+up,yaw:climb<0?PI-ang:-ang,speed,rest:speed?0:1,climb}
 }
 if(h.log&&h.log.kind==='moss'){
  const {yaw}=h.log,cyc=16+8*h.seed,t=((time+h.seed*300)%cyc+cyc)%cyc,u=t/cyc
  let pos,dir=1,speed=0
  if(u<.34){pos=-.82}
  else if(u<.52){const f=(u-.34)/.18;pos=-.82+1.64*(f*f*(3-2*f));speed=1.05;dir=1}
  else if(u<.84){pos=.82;dir=-1}
  else{const f=(u-.84)/.16;pos=.82-1.64*(f*f*(3-2*f));speed=1.15;dir=-1}
  const x=h.x+pos*cos(yaw),z=h.z+pos*sin(yaw)
  return {x,z,y:h.log.y+.36,yaw:atan2(dir*cos(yaw),-dir*sin(yaw)),speed,rest:speed?0:1}
 }
 if(h.log&&!h.log.kind){
  const {yaw}=h.log,r=(k-(h.n-1)*.5)*.49
  const x=h.x+r*cos(yaw),z=h.z+r*sin(yaw)
  return {x,z,y:perchHeight(chart,h,x,z),yaw:yaw+.36*sin(k*3+h.seed),speed:0,rest:1}
 }
 if(h.fishing)return fishingPosition(h,time)
 if(h.kind==='eagle')return eaglePosition(chart.source||chart,h,time)
 const {legs,total,offsets}=round(chart.source||chart,h),file=h.kind==='skunk'
 const t=((time+h.seed*900-(k===h.n?.78:k*(file?1.25:2.6)))%total+total)%total
 let leg=legs[0];for(const l of legs)if(l.t<=t)leg=l
 const u=t-leg.t-leg.rest,going=u>0&&leg.go>0,f=going?min(1,u/leg.go):0,s=f*f*(3-2*f)*.35+f*.65
 let x=leg.a[0]+(leg.b[0]-leg.a[0])*s,z=leg.a[1]+(leg.b[1]-leg.a[1])*s
 const prev=legs[(leg.k+legs.length-1)%legs.length],turn=going?1:min(1,max(0,(t-leg.t-leg.rest*.7)/(leg.rest*.3||1)))
 let yaw=prev.yaw+atan2(sin(leg.yaw-prev.yaw),cos(leg.yaw-prev.yaw))*turn*turn*(3-2*turn)
 if(k&&file){
  // Leave room nose to tail during a stop as well as on the move.
  const back=.83*k
  x-=sin(yaw)*back;z+=cos(yaw)*back
 }else if(k){x+=offsets[k][0];z+=offsets[k][1];yaw+=.5*sin(k*5+h.seed*9)*(going?.2:1)}
 const rest=going?0:min(1,(t-leg.t)/3)*min(1,(leg.rest-(t-leg.t))/2)
 const out={x,z,yaw,speed:going?pace[h.kind]*(.65+2.1*f*(1-f)):0,rest}
 if(h.perch){
  out.y=(chart.source||chart).height(x,z)+h.perch+.38*sin(time*1.3+k*2.1+h.seed*7)+(going?.35*sin(PI*f):0)
  if(going)out.beat=.85
 }
 if(h.log?.kind==='rotten'&&!going&&leg.k===0){
  out.yaw=atan2(h.log.lx-x,z-h.log.lz)
  out.forage=rest
 }
 return out
}
const late=new Set(['wolf','raccoon']),always=new Set(['loon','beaver','skunk','moose','fox','otter','heron','eagle'])
const away=new Set(['swan','rattlesnake','loon','heron','turtle','chipmunk','frog','mallard','merganser','osprey','cormorant'])
export function awake(kind,night,w){
 if(w&&southForWinter(w)&&(away.has(kind)||kind==='bear'))return false
 return late.has(kind)?night:always.has(kind)||!night||['hare','deer','porcupine','frog','mallard','merganser'].includes(kind)
}
const venison=new Set(['deer','moose','hare','grouse','turkey','beaver','porcupine'])
export function activeHerd(h,w){
 // The same families shelter in cover all winter. Keep the fixed herds
 // at landmarks, domestic flocks and the dangers along the trails.
 if(h.kind==='frog'&&isNight(w.time)&&!southForWinter(w))return h.bank&&dayOfYear(w)<102
 if((h.woods||h.open)&&venison.has(h.kind)&&h.activity>=.36&&frozenFields(w))return false
 const night=isNight(w.time),t=(w.time%2400+2400)%2400,edge=t<180||t>1150&&t<1530||t>2180
 const cold=frozenFields(w)
 if(h.sky)return onWing(h,w,night,edge,t)
 if(h.kind==='rattlesnake')return !night&&!southForWinter(w)&&t>=250&&t<1110
 if(h.kind==='swan')return !southForWinter(w)&&(!night||edge)
 if(h.kind==='marten')return edge||!night&&h.activity<(cold?.93:.52)
 if(h.kind==='fisher')return edge||night&&h.activity<(cold?.53:.78)
 if(h.kind==='mink')return edge||night&&!cold
 if(h.kind==='muskrat')return !cold&&(edge||!night&&h.activity<.48)
 if(h.kind==='elk')return edge||!night&&h.activity<(cold?.26:.61)
 if(h.kind==='coyote')return night||edge||cold&&h.activity<.36
 if(h.kind==='lynx')return edge||night&&h.activity<(cold?.96:.3)||cold&&h.activity<.28
 if(h.kind==='wolverine')return cold||night&&h.activity<.33
 // Wolves also move along ridges and timber openings at dusk, dawn and winter mornings.
 if(h.open&&h.kind==='wolf'){
  if(!night&&!edge&&!(w&&southForWinter(w)))return false
  return h.activity<(edge||w&&southForWinter(w)?.95:.8)
 }
 if(!awake(h.kind,night,w))return false
 if(h.open)return h.activity<(edge||w&&southForWinter(w)?1:.88)
 if(!h.woods)return true
 if(!night&&h.id.includes('.dark'))return false
 return h.bank||h.activity<(edge?1:night?.65:.75)
}
