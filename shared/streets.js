import {track} from './roads.js'
import {quayLanes} from './quayLanes.js'
import {movedYards,gardenTrim} from './movedYards.js'
import {powderWork,proofWharf} from './powderWork.js'
import {gameScope} from './gameScope.js'
import {backRows} from './trades.js'
import {banks} from './banking.js'
import {shopPlan,shopPoint,shopRow,inShop} from './shops.js'
import {founders,quarter} from './peoples.js'
import {taproom} from './taproom.js'
import {ward} from './wards.js'
import {powderWharves} from './settle/powder.js'
import {anchorYards,openHomes} from './anchorYards.js'
// Harbour plans, in metres. The same survey drives the meshes, the server's
// footsteps, forest clearance and the three people a visitor can speak to.
// The origin is the landing rock. +Z looks out to the lake, +X along the quay.
import yards from './stockyards.js'
import {waterfront} from './fronts.js'
import {plan as hallPlan} from './quayRooms.js'
import {greatHall} from './greatHalls.js'
const {sin,cos,min,max,abs,floor,hypot,PI}=Math
const cache=new WeakMap()
export function streetRandom(seed){
 return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}
// What a cottage off the paving has round it. Whoever draws the yard, whoever
// works in it and whatever grows round it all read this.
export {yardPlan as plot}
function yardPlan(p){
 const rng=streetRandom(p.seed^90913),D=p.d/2,W=p.w/2
 const hood=rng()<.55,shed=rng()<.5?(rng()<.5?-1:1):0,style=rng()<.55?'rail':'pale',tint=rng()
 const [back,l,r]=gardenTrim.get(p.seed)||[0,0,0]
 const deep=4.5+rng()*4-back,left=1+rng()*3.2-l,right=1+rng()*3.2-r,z0=-D+1.2,z1=-D-deep
 const wash=rng()<.55,crops=rng()<.7,wood=rng()<.6,f=rng()<.5?-1:1,bench=rng()<.55,hens=rng()<.35
 return {rng,D,W,hood,shed,style,tint,deep,left,right,z0,z1,X0:-W-left,X1:W+right,wash,crops,wood,f,bench,hens}
}
// Bearing correction for each promontory, quay & upper ward half-widths,
// depth of the trading court, civic monument, watch side, height of shops.
const surveys={
 west: [0,22,18,22,'light',-1,1],
 oak: [0,26,24,25,'mill',1,1],
 veil: [.24,24,22,22,'reed',-1,1],
 thorn:[0,27,28,34,'barbican',1,2],
 cairn:[0,30,28,29,'exchange',-1,3],
 elm: [0,34,36,29,'ward',-1,2],
 lamp: [0,29,29,28,'lantern',1,2],
 saint:[0,24,25,25,'basilica',1,2],
 salt: [.24,37,35,32,'steps',1,3],
 kiln: [0,22,22,22,'ovens',-1,2],
 rook: [0,32,42,34,'citadel',-1,2],
 white:[.18,35,34,32,'cloister',-1,2],
 crown:[0,37,59,41,'palace',1,3],
 bell: [0,26,27,24,'chimes',-1,2],
 pine: [0,20,19,21,'lodge',-1,1],
 tarn: [-.23,26,26,27,'weir',1,1],
 powder:[0,36,40,36,'exchange',1,3],
 drift:[0,35,37,34,'shipwright',1,3],
 ash: [0,23,21,24,'foundry',1,2]
}

// How far along each side of a pier mooring posts stand. The corner where it
// meets the quay stays clear, because that is where people walk.
export const moorings=p=>{const n=Math.ceil(p.d/3.4),list=[];for(let j=0;j<n;j++){const t=.26+j*p.d/n;if(p.back>9||p.front-t>10.8)list.push(t)}return list}
export function district(chart,port){
 chart=chart.source||chart
 let towns=cache.get(chart)
 if(!towns)cache.set(chart,towns=new WeakMap())
 let plan=towns.get(port)
 if(!plan){
  plan=survey(chart,port)
  towns.set(port,plan)
 }
 // Only the people move with the clock and respond to local law.
 const local=gameScope()?.towns
 if(!local)return plan
 if(!local.has(plan))local.set(plan,{...plan,surveyPlan:plan,npc:plan.npc.map(n=>({...n}))})
 return local.get(plan)
}

export function survey(chart,port,bare=false){
 const {id,kind,landX,landZ}=port
 let seed=1709
 for(const c of id)seed=Math.imul(seed^c.charCodeAt(0),16777619)
 const random=streetRandom(seed)
 const [angle,q,r,length,landmark,side,stories]=surveys[id]||surveys.west
 const yaw=Math.atan2(landX-port.x,port.z-landZ)+angle,c=cos(yaw),s=sin(yaw)
 const world=(x,z)=>({x:landX+c*x-s*z,z:landZ+s*x+c*z})
 const local=(x,z)=>({x:(x-landX)*c+(z-landZ)*s,z:(z-landZ)*c-(x-landX)*s})
 const lie=chart.raw||chart.height,height=(x,z)=>lie(landX+c*x-s*z,landZ+s*x+c*z)
 // A town's terraces, and which cottages it has, were settled on the older
 // survey: the streets people know stay at their heights, and a deed is good
 // for the same house. One knoll the laser found does not lift a whole ward.
 const before=chart.rawBeforeLaser||lie,stood=(x,z)=>before(landX+c*x-s*z,landZ+s*x+c*z)
 const capital=kind==='capital',fort=kind==='fort',rustic=kind==='wood'||kind==='marsh'
 const lots=[],decks=[],piers=[],boats=[],paths=[],npc=[],cells=new Map()
 // Sparse spatial index. Many more vegetation tests than buildings, and no
 // need to search the length of High-Anchor on every character's footstep.
 const key=(x,z)=>floor(x/8)+floor(z/8)*4096
 // over: a floor laid on another floor, which is the one that is walked on.
 function plot(x,z,w,d,solid=false,deck=null,angle=0,round=false,over=false){
  const ca=cos(angle),sa=sin(angle),u=w/2,v=d/2
  const a=abs(ca)*u+abs(sa)*v+4,b=abs(ca)*v+abs(sa)*u+4
  const p={x,z,u,v,ca,sa,solid,deck,round}
  for(let i=floor((x-a)/8);i<=floor((x+a)/8);i++)
   for(let j=floor((z-b)/8);j<=floor((z+b)/8);j++){
    const k=i+j*4096
    if(!cells.has(k))cells.set(k,[])
    over?cells.get(k).unshift(p):cells.get(k).push(p)
   }
  return p
 }
 function inside(p,x,z,pad){
  const dx=x-p.x,dz=z-p.z
  if(p.round)return dx*dx+dz*dz<(p.u+pad)**2
  return abs(dx*p.ca-dz*p.sa)<=p.u+pad&&abs(dx*p.sa+dz*p.ca)<=p.v+pad
 }
 function test(X,Z,solid,pad=.31){
  const x=(X-landX)*c+(Z-landZ)*s,z=(Z-landZ)*c-(X-landX)*s
  const list=cells.get(key(x,z))
  if(list)for(const p of list)if((!solid||p.solid)&&inside(p,x,z,solid?pad:3.25))return true
  return false
 }
 function level(x,z){
  const list=cells.get(key(x,z))
  if(list)for(const p of list)if(p.deck&&inside(p,x,z,.001)){
   const {front,d,w,y,end,cross}=p.deck
   const t=cross?.5+cross*(x-p.x)/w:(front-z)/d
   return y+(end-y)*min(1,max(0,t))
  }
  return height(x,z)
 }
 const ground=(X,Z)=>level((X-landX)*c+(Z-landZ)*s,(Z-landZ)*c-(X-landX)*s)
 function bed(x,z,w,d,of=height){
  let hi=-100,lo=100
  const m=Math.ceil(w/4),n=Math.ceil(d/4)
  for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
   const h=of(x+w*(i/m-.5),z+d*(j/n-.5))
   hi=max(h,hi);lo=min(h,lo)
  }
  return {hi,lo}
 }
 function deck(type,x,w,front,back,y,end=y){
  const z=(front+back)/2,d=front-back
  const {lo}=bed(x,z,w,d)
  const p={type,x,z,w,d,front,back,y,end,bottom:lo-1.4}
  decks.push(p)
  plot(x,z,w,d,false,p)
  if(type==='bridge')for(const f of [-1,1])plot(x+f*(w-.71)*.5,z,.71,d,true)
  if(type==='slip')for(const f of [-1,1])plot(x,z+f*(d-.19)*.5,w,.19,true)
  if(type==='pier'){
   piers.push(p)
   // Mooring posts flank the walk. Leave the heads of the piers open.
   for(const t of moorings(p))for(const f of [-1,1])plot(x+f*(w/2-.23),front-t,.41,.41,true,null,0,true)
  }
  return p
 }
 // Any other floor over the water: turned, round, or sloping one way or the other.
 const walks=[]
 function walk(x,z,w,d,y,o={}){
  const p={type:'walk',x,z,w,d,front:z+d/2,back:z-d/2,y,end:y,bottom:bed(x,z,w,d).lo-1.4,...o}
  decks.push(p);walks.push(p);plot(x,z,w,d,false,p,o.a||0,!!o.round)
  return p
 }
 const shops=[],addresses=[],homes=[],moves=new Map()
 function lot(type,x,z,y,w,d,a=0,options={},collision=true){
  const item={type,x,z,y,w,d,a,seed:floor(random()*4294967296),...options}
  if(type==='house'&&options.use==='inn'&&!a&&z>-5){
   const room=item.room=taproom(id,w,3.22+.44*streetRandom(item.seed)(),quarter(port,x,z))
   const {door,bar,shelf,table,hearth,screen}=room,X=w/2,Z=d/2,wing=X-door/2
   plot(x,z,w,d)
   plot(x,z-Z+.173,w,.346,true)
   for(const f of [-1,1]){
    plot(x+f*(X-.17),z,.34,d,true)
    plot(x+f*(X-wing/2),z+Z-.173,wing+.14,.46,true)
    if(room.barrels.includes(f))plot(x+f*(X-1.068),z+1.91,.89,.89,true,null,0,true)
   }
   plot(x+bar.x,z+bar.z,bar.w+.04,.81,true,null,bar.a)
   plot(x+table.x,z+table.z,table.w,2.13,true)
   if(!room.pit)plot(x+hearth.x,z+hearth.z,2.02,1.04,true,null,hearth.a)
   plot(x+shelf.x,z+shelf.z,bar.w,.44,true,null,shelf.a)
   if(room.settle){const s=room.settle;plot(x+s.x,z+s.z,s.w,s.d,true)}
   if(screen)plot(x+screen.x,z+screen.z,screen.w,screen.d,true)
  }else if(type==='house'&&options.use==='warehouse'&&!a){
   // Across from the inn: the room where the town makes what it is proud of.
   const X=w/2,Z=d/2,hall=item.hall=hallPlan(port.id,w,d),wing=X-hall.door/2
   hall.ceiling=3.22+.44*streetRandom(item.seed)()
   plot(x,z,w,d);plot(x,z-Z+.173,w,.346,true)
   for(const f of [-1,1]){plot(x+f*(X-.17),z,.34,d,true);plot(x+f*(X-wing/2),z+Z-.173,wing+.14,.46,true)}
   for(const q of hall.solid)plot(x+q.x,z+q.z,q.w,q.d,true,null,0,!!q.round)
  }else if(options.dwelling){
   // Reserve the whole footprint until the survey has placed the gardens.
   homes.push({item,block:plot(x,z,w,d,true,null,a)})
  }else if(collision){
   // The flared roots of a watch tree reach beyond the stone footing.
   const foot=type==='tower'?(founders(port)==='elf'?1.27:1.15):1
   const block=plot(x,z,w*foot,d*foot,true,null,a,type==='tower'||type==='well'||type==='fire'||type==='elder')
   if(options.use==='outskirts'){
    item.row=backRows[id]?.[item.seed]
    if(movedYards.has(item.seed))moves.set(block,item)
   }
   if(banks[id]?.seed===item.seed)item.row='B'
   if(item.row)addresses.push({item,block})
  }
  item.inside=item.room||item.hall||null
  lots.push(item)
  return item
 }
 const house=(x,z,y,w,d,a,floors,use='house',extra)=>lot('house',x,z,y,w,d,a,{floors,use,...extra})
 const tower=(x,z,y,rad,h,cap)=>lot('tower',x,z,y,rad*2,rad*2,0,{rad,h,cap})
 const fishMarket=id==='saint',toll=id==='elm',open=id!=='salt'&&id!=='powder'
 const fire=(x,z,y)=>id==='powder'?lot('lamp',x,z,y,.29,.29):lot('fire',x,z,y,.72,.72)
 const cargo=(x,z,y,a=0)=>lot('cargo',x,z,y,2.8,1.42,a)
 function gate(x,z,y,w,h,style){
  const opening=style==='timber'?5.4:6.4
  if(open){
   // Clear the gate towers. The stair deck is laid after this call.
   if(capital){x=1;z=street-5;y=court}
   if(id==='kiln'){x=1.8;z=-2.1}
   if(id==='lamp'){x=1.11;z=-.39}
   lot('notice',x,z,y,w,3.4,0,{opening},false)
   plot(x+(opening+w)/4,z+2.17,1.79,.19,true)
   return
  }
  lot('gate',x,z,y,w,3.4,0,{opening,h,style},false)
  for(const f of [-1,1])plot(x+f*(opening+w)/4,z,(w-opening)/2,3.4,true)
  plot(x-(opening+w)/4,z+2.04,1.67,.68,true)
  plot(x+(opening+w)/4,z+2.17,1.79,.19,true)
 }
 const path=(kind,...points)=>paths.push({kind,points})
 function contact(role,x,z,look){
  const site={role,...world(x,z),y:level(x,z),yaw:yaw+look}
  npc.push(site)
  return site
 }

 // On isolated landing rocks a causeway continues to the nearest solid
 // shelf along the processional way. Re-evaluate when the atlas is rebaked.
 let bridge=0
 if(capital||id==='rook'||id==='bell'){
  for(let t=22;t<=(capital?230:86);t+=4){
   if(height(0,-t)>1.25&&height(0,-t-9)>1)break
   bridge=t-18
  }
 }
 const street=-23-bridge,back=street-length
 const wardPlan=ward(id,street,back,r,side)
 const rise=capital?23:fort?14:kind==='abbey'?16:9
 const high=back-rise,depth=capital?51:fort?32:kind==='abbey'?28:23
 const width=capital?41:fort?24:kind==='abbey'?21:kind==='glass'||kind==='forge'?20:kind==='market'?19:17
 // Terraces clear the highest corner. Propagate steep gradients down the
 // flight so neither a ridge nor a high DEM cell breaks through the steps.
 let quay=max(1.7,bed(0,1.5,2*q,13,stood).hi+.26)
 let court=max(quay+.55,bed(0,(street+back)/2,2*r,length,stood).hi+.26)
 let top=max(court+(capital?8:fort?4.4:kind==='abbey'?3:1.05),bed(0,high-depth/2,2*width,depth,stood).hi+.3)
 court=max(court,top-.395*rise)
 for(let j=1;j<rise;j+=2)
  court=max(court,bed(0,back-j,width*2,2,stood).hi+.22-.37*j)
 for(let j=1;j<18+bridge;j+=2){
  const need=bed(0,-5-j,j<12&&bridge?24:bridge?11:2*min(q,r),2,stood).hi+.22
  const u=j/(18+bridge)
  if(need>quay+(court-quay)*u)quay+=(need-quay-(court-quay)*u)/(1-u)
 }
 court=max(court,quay)
 // Fixed treads meet the surveyed brow of a narrow ridge. The hall
 // backs straight onto the north water, above the stockyard cribs.
 if(id==='powder'){quay=2.8;court=7.9;top=8.95}
 // The big pier is long enough for the longest hull on the lake to lie along it and
 // leave the head to the packet and the galleys: everybody can dock everywhere.
 // The small boats and the second piers stay in where the water is quiet.
 const inner=rustic?32:id==='crown'?48:40,tip=port.pierTip??(id==='saint'?44:54) // Saint Jude has an island in front: a galley could not come about off a longer one.
 const timber=rustic||id==='drift'
 const pierY=1.29
 deck(timber?'boards':'quay',0,q*2,8,-5,quay)
 function pier(x,w,reach,near=reach,was=x){
  const ramp=min(reach-6,max(15,8+(quay-pierY)*4))
  deck('pier',x,w,reach,ramp,pierY)
  deck('pier',x,w,ramp,8,pierY,quay)
  // A landing in each corner where the walk leaves the quay. People cut corners.
  for(const f of [-1,1]){
   const u=x+f*(w/2+1.29)
   // At the very end of a quay the return needs boards under it too.
   if(abs(u)+1.3>q)deck('knee',u,2.6,8,5,quay)
   deck('knee',u,2.6,10.5,7.99,quay-(quay-pierY)*2.5/(ramp-8),quay)
  }
  for(const a of [-1,1])for(let j=0;j<2;j++){
   const o=a*(w/2+1.33),bx=x+o,bz=near-4.6-8.2*j
   if(bz<16||height(was+o,bz)>-.8||height(was+o,bz-3)>-.5||random()<(x===0?.08:.26))continue
   const rig=j===1&&a!==side,phase=random()*6.28
   // No small boat is left in the water where a ship comes to lie.
   if((bx<4||bx>18.5)&&(x===was||height(bx,bz)<-.8&&height(bx,bz-3)<-.5))boats.push({x:bx,z:bz,side:a,rig,phase})
  }
 }
 pier(0,7.6,tip,inner)
 // Bathing steps go down beside it, near the shore and between two of the posts:
 // the packet and the galleys want the head to themselves. The bottom tread stays
 // below the waterline, so that a swimmer can step up from any depth. They are on
 // the skiff's side: on the other one ships lie alongside.
 {
  const up=piers.find(p=>!p.x&&p.end>p.y),[a,b]=moorings(up).slice(-2).map(t=>up.front-t),z=(a+b)/2,s=-1
  deck('slip',s*(up.w/2+1.5),3,z+(a-b)/2-.03,z-(a-b)/2+.03,-.12,level(0,z)).cross=-s
 }
 for(const f of [-1,1]){
  const x=f*(q-6)
  const reach=inner-(f===side?6:11)+random()*4
  // In a narrow harbour the second pier stands at the very end of the quay, or on
  // the other side of it, so that the broadest hull has room between the two.
  if((id!=='powder'||f<0)&&height(x,reach)<-.7&&(q>24||f!==side))pier(q>24?x:(q<21?-1:f)*(q-2.1),4.1,reach,reach,x)
  // Keep the survey draws for the old bales and pots. House seeds are deeds.
  random()
  fire(f*3.1,tip-1.5,pierY)
  random()
 }
 // Stacked along the edge, so that two people with a barrow can pass, and mostly
 // on the skiff's side: a ship's plank comes down on the other.
 cargo(-2.86,tip-7.7,pierY,PI/2)
 cargo(2.86,tip-13,pierY,PI/2)
 lot('nets',-2.56,tip-15.4,pierY,3.84,1.55,PI/2)
 lot('rack',side*(q-4.33),5.93,quay,5.3,2,0,{goods:kind})
 lot('charter',fishMarket?-17.6:id==='powder'?-7.65:-side*10.45,6.16,quay,4.48,1.66,0,{id})
 if(!['salt','elm','crown','ash','drift','powder'].includes(id))random()
 else lot('crane',-side*(q-3.8),4,quay,3.5,3.6,0,{side:-side})
 lot('lamp',3.27,tip-5.6,pierY,.21,.21)
 lot('lamp',-3.26,tip-11.1,pierY,.21,.21)
 const emissary=contact('market',1.64,tip-7,PI+.58)
 const spawn={...world(0,tip-3.5),y:pierY,yaw}

 const style=fort||capital?'castle':rustic||kind==='haven'?'timber':kind==='abbey'?'chapel':'guild'
 const gateW=style==='castle'?15:style==='timber'?9:11
 const entry=wardPlan?.gate
 gate(entry?.[0]||0,entry?.[1]??-1,entry?court:quay,gateW,style==='castle'?11:style==='timber'?6:8,style)
 for(const f of [-1,1]){
  const start=gateW/2+1.2,space=q-start-1.1
  const n=space>19?2:1
  for(let j=0;j<n;j++){
   const w=space/n-1.25,x=f*(start+(j+.5)*space/n)
   const use=j?'house':f===side?'inn':'warehouse'
   house(x,-1.15+random()*.4,quay,w,6.3,0,use==='house'?stories:max(2,stories),use,j?{row:f>0?'R0':'L0'}:{})
  }
 }
 // Arcaded spans have real openings down to the water. Houses sit on
 // buttressed side terraces, leaving a broad continuous way through.
 if(bridge){
  deck('bridge',0,11,-5,street,quay,court)
  if(capital){
   for(let i=1;i<=3;i++){
    const t=i/4,z=-5-(18+bridge)*t,y=quay+(court-quay)*t
    for(const f of [-1,1]){
     tower(8.5*f,z,y,3.5,i===2?19:11,i===2?'spire':'teeth')
     if(i===2)fire(f*4,z,y)
    }
   }
  }
 }else{
  const edge=min(q,r)-2
  const climb=deck('stairs',0,edge*2,-5,street,quay,court)
  if(open)climb.road=true
  // The ice house path meets the side of Lungehold's long stair.
  // Cross the drop between the shipwright and the corner of the inn.
  if(id==='drift'){
   const run=7,z=-16.6
   // Keep the surveyed drop even when the town loads before the relief.
   const foot=level(edge,z)-2.205
   deck('trail',edge+run/2,run,z+1.6,z-1.6,level(edge,z),foot).cross=1
  }
  for(const f of [-1,1]){
   const w=edge-6
   if(f===side&&!fort){
    const bend=wardPlan?.bend
    tower(bend?-f*.9:f*(6+w/2),bend?-15:-14,court,bend?3.55:min(w*.46,4.4),id==='powder'?18:rustic?10:14+random()*4,kind==='glass'?'lantern':kind==='abbey'?'spire':rustic?'watch':'teeth')
   }else{
    const wide=wardPlan?.strand||wardPlan?.close
    house(f*(wide?edge-4.6:6+w/2),-14,court,wide?10.7:12.5,wide?7.8:min(w,10),-f*PI/2,stories,fort?'barracks':'hall',{base:quay})
   }
  }
 }
 const paving=deck(timber?'boards':'court',0,2*r,street,back,court)
 if(wardPlan)paving.square=wardPlan
 deck('stairs',0,width*2,back,high,court,top)
 // The path from the grove reaches the back of Sylhaven's market.
 // The rock falls away beside the garden, so carry the inner treads
 // a little farther down the slope. Leave the old tree clear.
 if(id==='oak'){
  const edge=back-3,foot=edge-1.5,w=r-width
  // Measured from the court. Sampling the coarse ground here before
  // the relief arrives leaves the bottom tread 42 cm too high.
  const sill=court-.935,low=court-1.26,lowerWidth=2.7
  deck('stairs',width+w/2,w,back,edge,court,sill)
  deck('stairs',width+lowerWidth/2,lowerWidth,edge,foot,sill,low)
 }
 // The Stone Keel road crosses the brow diagonally. Set the Long Wick
 // and its towers back together, leaving their full processional landing.
 const recess=id==='lamp'?13:0
 deck('dais',0,2*width,high,high-depth-recess,top)
 if(bridge)gate(0,street-2.1,court,15,capital?16:10,'castle')
 const center=(street+back)*.5
 const square=capital?18:id==='powder'?10:kind==='market'?13:rustic?8.5:10
 const curb=capital?6:4.6
 for(const f of [-1,1]){
  const n=capital?4:floor(length/9)
  for(let i=0;i<n;i++){
   const stride=(length-2)/n,d=min(11,r-square-1)-random()*.65
   const x=f*(square+d*.5+random()*.6),z=street-1-stride*(i+.5)
   // Keep the draw order. A house seed is also the address in a deed.
   const h=wardPlan?.row(f,i,n)||{x,z,w:stride-1.31,d,a:-f*PI/2}
   house(h.x,h.z,court,h.w,h.d,h.a,stories+(random()<.38?1:0),i===0?'shop':i===1?'inn':'house',{row:(f>0?'R':'L')+(i+1)})
   if((i===0&&f===side||i===n-1&&f!==side||kind==='market'||capital)&&!(bridge&&i===0&&square<14)){
    const t=wardPlan?.stall(f,i,n)||{x:f*(square-2.15),z,a:-f*PI/2}
    lot('stall',t.x,t.z,court,3.84,2.12,t.a,{local:i===0&&f===side,trader:i+(f===side?0:n)+Math.abs(seed)%8})
   }
  }
  if(fort||capital){
   const wallX=r-1.6
   lot('wall',f*wallX,center,court,length,2.3,PI/2,{h:capital?12:6})
   for(const z of [street-3.8,back+3.8])
    tower(f*(r-4),z,court,4.2,capital?23:12+random()*4,f===side?'teeth':'spire')
   const span=r-square-12.7
   if(span>3&&!capital)for(let j=0;j<2;j++){
    const stride=(length-4)/2
    if(wardPlan?.close||wardPlan?.bend){
     const bay=(length-18)/2
     house(f*(r-5.8),street-9-(j+.5)*bay,court,bay-.64,min(span-1,5.2),-f*PI/2,stories,'barracks')
    }else house(f*(square+12+span*.47),street-2-(j+.5)*stride,court,stride-2,min(span-1,12),f*PI/2,stories,'barracks')
   }
  }
  if(capital){
   for(const x of [37,50]){
    for(const j of [0,1,2]){
     house(f*x,street-6.8-13*j,court,10.8,10.1,0,3+floor(random()*3),'house',id==='crown'&&x===37&&j?{dwelling:true}:null)
    }
   }
  }
  if(square>12){
   const at=wardPlan?.strand?f*(r-3.5):wardPlan?.bend?wardPlan.centre+(f===wardPlan.f?4.45:3.66)*f:f*8.1
   const cartZ=wardPlan?.strand?street-6:wardPlan?.bend?(f===wardPlan.f?back+3.05:street-4):back+5.5
   const potX=wardPlan?.bend?wardPlan.centre+f*3.7:wardPlan?at:f*8.85
   const potZ=wardPlan?.strand?center+2.4:street-(wardPlan?9.95:9)
   lot('cart',at,id==='salt'?-43:cartZ,court,2.13,4.23,.17*f)
   lot('planter',id==='salt'?f*27.4:potX,id==='salt'?-40.3:potZ,court,2.23,2.23)
  }
  lot('planter',f*(width-4.35),high-2.61-(recess?16:0),top,2.85,2.85)
  fire(f*curb,wardPlan?.strand?back+5:back+1.15,court)
  fire(f*curb,high-1.15-recess,top)
 }
 const [wx,wz]=wardPlan?.well||[side*(square-4.52),center-1.7]
 const axis=wardPlan?.centre||0
 lot('lamp',wardPlan?axis+side*(wardPlan.green?1.9:4.85):-side*(square-2.39),id==='salt'?-41.4:center+1.26,court,.21,.21)
 lot('well',wx,wz,court,3.05,3.05,0,{fountain:capital||kind==='abbey'||kind==='market'})
 // The crosswalk is supported by the first pair of gables. At Ash it
 // links the two ends of the fish market, over the rear arch.
 const garland=lot('garland',axis,id==='ash'?back+5.3:center+length*.24,court,
  wardPlan?.close?21.8:wardPlan?.bend?22:wardPlan?16:square*2+.8,0,0,{},false)
 if(wardPlan?.pennants)for(const f of [-1,1])for(const z of wardPlan.pennants)plot(f*13.4,z,.32,.32,true)
 if(wardPlan?.green)for(const f of [-1,1])plot(axis+f*(garland.w/2+.34),garland.z,.32,.32,true)
 const civicX=width-(capital?3:1)
 const baseZ=high-depth/2-2.5-recess
 // Describe the actual wings, including inset front doors and round towers.
 // The processional terrace doubles as a way into the surrounding woods.
 lot('monument',0,baseZ,top,civicX*2,depth-7,0,{landmark},false)
 // The hall itself is open: four walls, whatever stands about in it, and a
 // raised floor at the far end for whoever is being asked.
 const great=greatHall(id,kind,landmark)
 {
  const {w,d,X,Z,t,door}=great,part=(x,z,w,d,round)=>plot(great.x+x,baseZ+z,w,d,true,null,0,!!round)
  part(0,-d/2+t/2,w,t)
  for(const f of [-1,1]){part(f*(X+w/2)/2,0,w/2-X,d);part(f*(door+w)/4,d/2-t/2,(w-door)/2,t)}
  for(const q of great.solid)part(q.x,q.z,q.w,q.d,q.round)
  for(const q of [...great.steps].reverse())plot(great.x+q.x,baseZ+q.z,q.w,q.d,false,{type:'step',w:q.w,d:q.d,front:baseZ+q.z+q.d/2,y:top+q.y,end:top+(q.end??q.y)},0,false,true)
  if(capital)for(const f of [-1,1])plot(f*23,baseZ-1,18,25,true)
  for(const [x,z,r] of great.towers)plot(x,baseZ+z,r*2.28,r*2.28,true,null,0,true)
 }
 // On larger shores an exit stair follows a surveyed strip from the side
 // of the hall down to a real trailhead. The last riser meets the bedrock.
 if(id!=='lamp')for(const f of [-1,1]){
  const run=capital?22:id==='cairn'?32:id==='salt'&&f<0?9:16
  const x=(width-1.94)*f,from=high-depth,to=from-run
  const land=height(x,to),end=max(land+.19,bed(x,to,3.55,.2).hi+.093)
  if(land<.7||end-land>.59||abs(end-top)>run*.42)continue
  let clear=true
  for(let i=1;i<run;i++){
   const y=top+(end-top)*i/run
   if(bed(x,from-i,3.55,.9).hi>y-.04)clear=false
  }
  if(clear)deck(id==='cairn'?'bridge':'trail',x,3.55,from,to,top,end)
 }
 if(id!=='lamp'&&!decks.some(p=>p.type==='trail'||p.type==='bridge'&&p.back<high)){
  // On a narrow spit the only dry approach may run sideways. Expose
  // true X/Z bounds to water reflections and the shared walk index.
  for(const f of [-1,1]){
   const z=high-5.06
   for(const run of [16,12,9,7,5]){
    const x=(width+run)*f
    const landing=bed(x,z,.4,3.38),end=landing.hi+.19
    if(landing.lo<.48||end-landing.lo>.53||abs(top-end)>run*.41)continue
    let clear=true
    for(let i=0;i<run;i++)if(bed((width+i)*f,z,.84,3.38).hi>top+(end-top)*i/run-.035)clear=false
    if(!clear)continue
    deck('trail',f*(width+run*.5),run,z+1.69,z-1.69,top,end).cross=f
    break
   }
  }
 }
 // Protect the exposed edges of small landing rocks with granite and
 // timber cribs. Leave every stair, dry trail and mooring apron open.
 const surf=streetRandom(seed^0x2c4278)
 for(const p of decks){
  if(!['court','boards','dais','quay'].includes(p.type))continue
  const edge=(x,z,a,span)=>{
   const n=Math.ceil(span/4.2),w=span/n,c=cos(a),s=sin(a)
   for(let i=0;i<n;i++){
    const u=w*(i+.5-n/2),X=x+c*u,Z=z-s*u
    let open=true
    for(const k of [-.52,0,.52]){
     if(level(X+c*w*k+s*.48,Z-s*w*k+c*.48)>-.07)open=false
    }
    if(!open)continue
    const d=1.64+surf()*1.95
    const rock=plot(X+s*(d-.21)/2,Z+c*(d-.21)/2,w-.18,d+.21,true,null,a)
    ;(p.breakwater??=[]).push({x:X-p.x,z:Z-p.z,w,d,a,seed:floor(surf()*4294967296),timber,rock})
   }
  }
  // The oak landing continues the quay on the yard side.
  for(const f of [-1,1])if(id!=='powder'||p.type!=='quay'||f>0)edge(p.x+p.w*f*.5,p.z,f*PI/2,p.d)
  if(p.front<=street){
   edge(p.x,p.back,PI,p.w)
   edge(p.x,p.front,0,p.w)
  }
 }
 contact('court',great.x+great.post[0],baseZ+great.post[1],PI-Math.sign(great.post[0])*.12)
 const localX=wardPlan?.strand?-side*8:axis-side*4.35
 contact('local',localX,street-7,side*PI*.46)
 path('settler',[.66,tip-9],[.66,5],[1.9,4])
 if(wardPlan)path('guard',[-2.1,3.48],[0,3.48],...wardPlan.through.slice(0,-2))
 else path('guard',[-2.1,3.48],[2.1,3.48],[2.1,street-5])
 path('smith',[-q+7,3.6],[q-7,3.6])
 if(wardPlan){
  path('merchant',...wardPlan.walk(1))
  path('settler',...wardPlan.walk(-1))
 }else{
  path('merchant',[1.25,street-8],[1.25,back+2.5],[-1.7,back+2.5],[-1.7,center])
  path('settler',[-side*4.22,back+3.51],[-side*4.22,street-9])
 }
 path('guard',[-2.2,back+1],[-2.2,high-2.9])
 if(bridge)path('merchant',[-1.1,-5],[-1.1,street])
 path('settler',[-1.35,tip-16],[-1.35,2.9],[side*8.9,3.17])
 path('merchant',[side*(q-8),4.47],[side*8.21,4.39])
 if(wardPlan){
  path('smith',...wardPlan.walk(side).reverse())
  path('settler',...wardPlan.walk(-side).reverse())
  path('merchant',...wardPlan.through.slice(0,-3).reverse(),[0,3.3])
 }else{
  path('smith',[side*3.24,center+3.55],[side*2.91,street-5.8])
  path('settler',[-side*3.23,back+4.6],[-side*3.23,center],[-side*2.91,street-7])
  path('merchant',[-side*1.3,street-3],[-side*1.38,3.3])
 }
 if(capital){
  for(let j=0;j<3;j++){
   path('guard',[3,-11-j*53],[3,-59-j*53])
   path('settler',[-3,-51-j*53],[-3,-16-j*53])
  }
  for(const f of [-1,1]){
   path('smith',[f*11.1,back+7],[f*11.1,street-8])
   path('merchant',[f*6.55,center],[f*6.55,back+9])
  }
 }
 for(const p of piers)if(p.x&&p.end===p.y)path('settler',[p.x,7.5],[p.x,p.front-1.7])

 if(id==='powder')powderWharves({deck,house,lot,level,path,court,quay})
 // Grow irregular satellite lanes only on real, reasonably level land.
 // Each lot has a buried stone foot, never a floating downhill corner.
 const extra=id==='powder'?0:capital?126:fort?44:kind==='market'?35:rustic?23:19
 let count=0
 for(let j=0;j<extra*8&&count<extra;j++){
  const f=random()<.5?-1:1
  const z=street+14-floor(random()*(capital?12:7))*14+random()*2
  const x=f*((z>back?r:width)+9+floor(random()*(capital?7:4))*14+random()*1.8)
  if(z>-6&&abs(x)<q+8||stood(x,z)<1.2)continue
  const w=6+random()*4,d=6+random()*3,a=(random()-.5)*.44+(random()<.45?-f*PI/2:0)
  const found=bed(x,z,11,11,stood)
  if(found.lo<.22||found.hi-found.lo>3.8)continue
  const list=cells.get(key(x,z))
  if(list?.some(p=>inside(p,x,z,7)))continue
  const land=bed(x,z,11,11)
  // The floor is level with the doorstep where it can be, and cut into the
  // hill behind. What is left is a flight of steps.
  const sill=height(x+sin(a)*(d/2+1.2),z+cos(a)*(d/2+1.2))
  // The town gets lower as it runs out: storeys by the walls, cottages last.
  const far=abs(x)-(z>back?r:width)-9
  house(x,z,min(land.hi+.04,max(sill+.17,land.hi-.95)),w,d,a,max(1,min(3,stories)+floor(random()*2)-floor((far+6)/13)),'outskirts',{base:land.lo-1,sill})
  count++
 }
 // Finish the entire seeded survey before shifting the houses on cart
 // roads. Otherwise releasing one plot would change all the later draws.
 if(moves.size){
  for(const [k,list] of cells)cells.set(k,list.filter(p=>!moves.has(p)))
  for(const l of moves.values()){
   const [x,z,a]=movedYards.get(l.seed),land=bed(x,z,11,11)
   const sill=height(x+sin(a)*(l.d/2+1.2),z+cos(a)*(l.d/2+1.2))
   Object.assign(l,{x,z,a,sill,base:land.lo-1,y:min(land.hi+.04,max(sill+.17,land.hi-.95))})
   plot(x,z,l.w,l.d,true,null,a)
  }
 }
 // Fit the approaches after the house survey. The old rear stairs at
 // Stone Keel turn outwards to meet the two ends of the same road.
 if(id==='lamp'){
  for(const f of [-1,1]){
   const z=f<0?-75.6:-60.2,run=16
   deck('trail',f*(width+run/2),run,z+5,z-5,top,height(f*(width+run),z)+.04).cross=f
  }
 }
 if(id==='salt'){
  // Two low aprons ease the drop from the market edge to the cart ruts.
  for(const f of [-1,1]){
   deck('trail',f*37.25,4.5,back+6,back,court)
   deck('trail',f*32.25,14.5,back,back-2.7,court,height(f*32,back-2.7)+.05)
  }
 }
 // Sylhaven is named after somebody, and it was not a person.
 if(id==='oak')lot('elder',25,-54.5,height(25,-54.5)-.04,3.9,3.9)
 lot('great',great.x,baseZ,top,great.w,great.d,0,{great},false).inside=great
 // Beds on either side of the way up, walled against the slope. What was one
 // great bare flight is a stair with a garden to the left and another to the right.
 {
  const way=curb+(capital?2:1.35),room=width-2.4-way,columns=room>24?3:room>11.5?2:1,w=(room-(columns-1)*2.2)/columns,d=rise-1.8,rows=rise<10?2:rise<15?3:rise<17?4:5
  for(const f of [-1,1])for(let c=0;c<columns;c++){
   const x=f*(way+w/2+c*(w+2.2)),beds=Array.from({length:rows},(_,i)=>{const z0=back-.9-i*d/rows,z1=z0-d/rows,up=z=>(top-court)*(back-z)/rise;return {z0:z0-(back-rise/2),z1:z1-(back-rise/2),y:up(z1)+.42,foot:up(z0)}})
   // The wall is the right height to sit on where the steps come up to it.
   const perches=c?[]:beds.map(q=>({x:x-f*(w/2-.17),z:back-rise/2+q.z1+.85,y:court+q.y,a:-f*PI/2}))
   lot('terrace',x,back-rise/2,court,w,d,0,{f,column:c,beds,perches,id})
  }
 }
 const lanes=footpaths()
 // Where people walk from those doors: each to the nearest neighbour's that
 // can be seen from it, and so in the end to the paving.
 function footpaths(){
  const homes=lots.filter(l=>l.use==='outskirts');if(!homes.length)return []
  const shut=(x,z,pad)=>(cells.get(key(x,z))||[]).some(p=>p.solid&&inside(p,x,z,pad)),paved=(x,z)=>(cells.get(key(x,z))||[]).some(p=>p.deck&&inside(p,x,z,.001))
  // The lanes are surveyed before the pens go in. Leave room for
  // the width of the path on both sides of its centre line.
  const pens=yards[id]||[]
  const clear=(a,b)=>{
   const n=Math.ceil(hypot(b.x-a.x,b.z-a.z)/.9)
   for(let i=1;i<n;i++){
    const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
    if(shut(x,z,.75)||height(x,z)<.3||pens.some(([,u,v])=>abs(x-u)<8.4&&abs(z-v)<7.4))return false
   }
   return true
  }
  const tree=[],list=[]
  for(const p of decks){
   if(p.type==='pier'||p.type==='bridge'||p.type==='slip')continue
   const rim=[];for(let t=2;t<p.d;t+=5)for(const f of [-1,1])rim.push([p.x+f*(p.w/2+.9),p.front-t]);for(let t=2;t<p.w;t+=5)rim.push([p.x-p.w/2+t,p.back-.9])
   for(const [x,z] of rim){const h=height(x,z),at=p.y+(p.end-p.y)*min(1,max(0,(p.front-z)/p.d));if(h>.4&&abs(h-at)<1.2&&!paved(x,z)&&!shut(x,z,.5))tree.push({x,z})}
  }
  const left=homes.map(l=>({x:l.x+sin(l.a)*(l.d/2+1.5),z:l.z+cos(l.a)*(l.d/2+1.5),far:62,by:null})).filter(q=>!shut(q.x,q.z,.2))
  if(!tree.length){left.sort((a,b)=>hypot(a.x,a.z-street)-hypot(b.x,b.z-street));tree.push(left.shift())}
  const join=q=>{for(const n of left){const d=hypot(n.x-q.x,n.z-q.z);if(d<n.far&&clear(q,n)){n.far=d;n.by=q}}}
  tree.forEach(join)
  while(left.length){
   let k=-1;left.forEach((n,i)=>{if(n.by&&(k<0||n.far<left[k].far))k=i})
   if(k<0){k=0}
   const [n]=left.splice(k,1);if(n.by)list.push([n.by.x,n.by.z,n.x,n.z]);join(n)
  }
  return list
 }
 // Light the open spans. The lights on High-Anchor's causeway alternate
 // with the guard towers. Keep the full cartway free beneath the flags.
 for(const span of decks){
  if(span.type!=='bridge'||span.w<8)continue
  const n=capital?8:max(1,Math.round(span.d/21))
  for(let j=0;j<n;j++){
   const t=(j+.5)/n,z=span.front-t*span.d
   for(const f of [-1,1]){
    lot('lamp',f*4.46,z,span.y+(span.end-span.y)*t,.59,.74,0,
     {standard:true,flag:capital&&(j%2===0)===(f>0),shade:j%2})
   }
  }
 }
 // The centrepiece occupies the old well site. Place the working
 // well beside a walk, off the routes between doors and stalls.
 let spring
 // Two boards and a post, where everybody has to walk past them. They stand
 // clear of doors, stalls and every line that anybody takes across the square.
 const boards=(()=>{
  const routes=wardPlan?[...paths,{points:wardPlan.through}]:paths
  const away=(x,z)=>{
   if(id==='salt'){
    const at=world(x,z)
    if(track(at.x,at.z,1.55))return 0
   }
   let d=9;for(const {points} of routes)for(let i=1;i<points.length;i++){
   const [ax,az]=points[i-1],[bx,bz]=points[i],l=(bx-ax)**2+(bz-az)**2,t=l?min(1,max(0,((x-ax)*(bx-ax)+(z-az)*(bz-az))/l)):0
   d=min(d,hypot(ax+(bx-ax)*t-x,az+(bz-az)*t-z))
  }return d}
  let best=null
  for(let z=street-2.6;z>back+2.4;z-=.7)for(let x=axis-square+2.6;x<axis+square-2.5;x+=.7){
   if(abs(x)<2.7||away(x,z)<1.7)continue
   const list=cells.get(key(x,z))
   if(list?.some(p=>p.solid&&inside(p,x,z,1.95)))continue
   if(npc.some(n=>{const q=local(n.x,n.z);return hypot(q.x-x,q.z-z)<3.4}))continue
   const score=hypot(x-axis-side*3.6,(z-center-4)*.7)
   if(!best||score<best.score)best={x,z,score}
  }
  let merit=-Infinity
  for(let z=street-1.4;z>back+1.5;z-=.75)for(let x=axis-square+1.5;x<axis+square-1.4;x+=.75){
   if(abs(x)<2.5||best&&hypot(x-best.x,z-best.z)<3.3||level(x,z)!==court)continue
   const a=away(x,z)
   if(a<1.5||cells.get(key(x,z))?.some(p=>p.solid&&inside(p,x,z,1.81)))continue
   if(npc.some(n=>{const q=local(n.x,n.z);return hypot(q.x-x,q.z-z)<3.5}))continue
   const value=min(a,3)-.2*abs(z-center)-.3*abs(abs(x-axis)-square+3)
   if(value>merit){merit=value;spring={type:'spring',w:1.6,d:1.6,x,z,y:court,a:x>0?-PI/2:PI/2}}
  }
  if(spring)plot(spring.x,spring.z,1.6,1.6,true,null,0,true)
  if(!best)return null
  const {x,z}=best
  // Room for whoever stands in them as well.
  plot(x,z,1.5,1.5,true)
  return {...world(x,z),y:level(x,z),yaw,u:x,v:z}
 })()
 // A finger post on the quay, between everybody and the inn. The door is round
 // the front, facing the water, and from the square nobody would ever know.
 const inn=lots.find(p=>p.room)
 const finger=(()=>{
  if(!inn)return null
  const f=Math.sign(inn.x)||1,front=inn.z+inn.d/2,tx=f*2.75,tz=front+.85;let best=null
  for(let z=inn.z-inn.d/2-2;z<front+6;z+=.35)for(let x=f*2.6;abs(x)<abs(inn.x)-inn.w/2+2.4;x+=f*.35){
   const deck=cells.get(key(x,z))?.filter(p=>inside(p,x,z,.5))||[]
   if(deck.some(p=>p.solid)||!cells.get(key(x,z))?.some(p=>p.deck&&p.deck.type!=='pier'&&inside(p,x,z,-.4)))continue
   if(npc.some(n=>{const q=local(n.x,n.z);return hypot(q.x-x,q.z-z)<1.6}))continue
   let near=9;for(const {points} of paths)for(let i=1;i<points.length;i++){const [ax,az]=points[i-1],[bx,bz]=points[i],l=(bx-ax)**2+(bz-az)**2,t=l?min(1,max(0,((x-ax)*(bx-ax)+(z-az)*(bz-az))/l)):0;near=min(near,hypot(ax+(bx-ax)*t-x,az+(bz-az)*t-z))}
   if(near<.8)continue
   const score=hypot(x-tx,z-tz);if(!best||score<best.score)best={x,z,score}
  }
  if(!best)return null
  plot(best.x,best.z,.34,.34,true)
  return {type:'finger',x:best.x,z:best.z,y:level(best.x,best.z),a:0,w:.34,d:.34,seed:seed^77,to:f}
 })()
 // What this harbour has beside its quay, put in last so that nothing else has
 // to move for it. The rocks under the quay make way.
 if(capital){
  for(const f of [-1,1]){
   plot(5.92*f,-10,4.18,21,true)
   plot(6*f,-1.97,5.72,5.72,true,null,0,true)
  }
  lots.push({type:'throat',x:0,y:quay,z:0,a:0,w:19,d:40})
 }
 // Each stand is also a footprint in the walking survey. The first
 // two coordinates are on the landing, followed by size and turn.
 const stands={
  west:[[-3.6,-1,1.8,3.4,0],[3.6,-1,1.8,3.4,PI]],
  oak:[[-4.31,-1.8,2.68,5.49,.13],[-4.37,-8.21,2.68,5.49,0],[5.24,-15,2.68,5.49,.07]],
  rook:[[-5,-1.61,2.8,2.8,0]],
  thorn:[[-5,-1,2.3,2.3,0],[5,-1,2.3,2.3,0],[-4.33,-13,2.3,2.3,0],[4.33,-13,2.3,2.3,0]],
  bell:[[-4.19,-2,1.29,3.17,.31],[7.92,-6.67,1.29,3.17,-.54],[10.44,-13.35,1.29,3.17,-.2]],
  cairn:[[4.68,-3.17,4.2,4.2,-.39]],
  ash:[[5.32,-2.23,2.4,2.22,0],[4.9,-6.2,2.4,2.22,0],[4.48,-10.2,2.4,2.22,0],[4.06,-14.2,2.4,2.22,0]],
  drift:[[-6.22,-1.2,2.38,1.12,0],[-4.83,-8.41,2.38,1.12,.61],[-5.7,-15,2.38,1.12,.92]]
 }[id]
 if(stands){
  for(const [x,z,w,d,a] of stands)plot(x,z,w,d,true,null,a)
  lots.push({type:'trade',x:0,y:quay,z:0,a:0,w:30,d:46,id,stands,levels:stands.map(([x,z])=>level(x,z))})
 }
 if(id==='white'){
  // The last three anchors recovered from the bell ships.
  for(const [x,z,a,scale] of [[-4.83,-2,.38,4.2],[4.87,-4.32,-.45,3.55],[-10.72,-12.5,.98,3.21]]){
   plot(x,z,1.44*scale,1.68,true,null,a)
   lots.push({type:'anchor',x,y:level(x,z),z,a,w:1.44*scale,d:1.68,scale})
  }
 }
 if(id==='veil'||id==='tarn'){
  const altar=id==='veil',poles=[]
  for(const f of [-1,1])for(let j=0;j<(altar?3:5);j++){
   const z=altar?-3-8.1*j:-3-j*4.5,x=f*(altar?5.1-j*.98:4.4+.9*sin(1.3*j))+(altar?0:-2.1*j/4)
   const r=altar?1.25:.62,h=altar?5.1+(f>0?j:2-j)*1.76:3.75+.76*sin(j*1.72)
   plot(x,z,2*r,2*r,true,null,0,true)
   poles.push({x,z,y:level(x,z),h,r,altar})
  }
  lots.push({type:'marsh',x:0,y:quay,z:0,a:0,w:16,d:45,poles,seed})
 }
 if(id==='kiln'){
  // Paired stakes guard the first turn. The inner line ends where
  // the foot of the watch takes over.
  const stakes=[]
  for(const f of [-1,1])for(let j=0;j<(f<0?15:8);j++){
   const z=2.08-1.52*j,x=f*(3.61+.13*sin(12*j))-min(6.4,max(0,1.34*(-z-3.93)))
   plot(x,z,.82,.82,true,null,0,true)
   if(j){
    const a=stakes.at(-1),dx=a.x-x,dz=a.z-z
    plot(x+dx/2,z+dz/2,.34,hypot(dx,dz),true,null,Math.atan2(dx,dz))
   }
   stakes.push({x,z,y:level(x,z),h:3.14+.99*cos(j*2.42+f)+(j%4===0?1.94:0),f,j})
  }
  lots.push({type:'stakes',x:0,y:quay,z:0,a:0,w:24,d:42,stakes})
 }
 if(id==='lamp'){
  for(const f of [-1,1])plot(f*5.46,.2,2.84,2.84,true,null,0,true)
  lots.push({type:'sheers',x:0,y:quay,z:0,a:0,w:16,d:35})
 }
 if(id==='pine'){
  plot(-1.9,-14,4.98,4.98,true,null,0,true)
  lots.push({type:'heartTree',x:0,y:quay,z:0,a:0,w:22,d:46})
 }
 if(id==='salt'){
  const standards=[]
  for(const f of [-1,1])for(let j=0;j<4;j++){
   const x=f*(5.58+j*1.46),z=-3-j*6.28
   plot(x,z,1.68,1.68,true,null,0,true)
   standards.push({x,z,y:level(x,z),h:17-j*1.75})
  }
  lots.push({type:'procession',x:0,y:quay,z:0,a:0,w:26,d:46,standards})
 }
 if(toll){
  for(const f of [-1,1]){
   plot(f*6.35,0,2.5,4,true)
   for(let j=0;j<4;j++)plot(f*(7-j),-7-j*4,2.96,2.15,true)
  }
  lots.push({type:'customs',x:0,y:quay,z:0,w:19,d:6,a:0})
 }
 if(fishMarket){
  for(const f of [-1,1])for(const z of [-1,-7,-13,-19]){
   const x=4.72*f
   plot(x,z,2.12,3.84,true)
   lots.push({type:'fishbench',x,y:level(x,z),z,w:3.84,d:2.12,a:-f*PI/2,seed:seed+z+f,trader:f<0?2:4})
  }
  lots.push({type:'bones',x:0,y:quay,z:0,w:14,d:44,a:0})
 }
 const front=waterfront({id,q,quay,seed:seed^0x5a17,walk,plot,boat:(x,z,s)=>boats.push({x,z,side:s,rig:false,phase:(x*7+z)%6.28,front:true})})
 if(front)for(const p of decks)if(p.breakwater)p.breakwater=p.breakwater.filter(({rock:r})=>{
  let clear=true
  for(const i of [-1,-.5,0,.5,1])for(const j of [-1,0,1]){const x=r.x+r.ca*r.u*i+r.sa*r.v*j,z=r.z-r.sa*r.u*i+r.ca*r.v*j;if(walks.some(w=>abs(w.x-x)<w.w+w.d&&inside({x:w.x,z:w.z,u:w.w/2,v:w.d/2,ca:cos(w.a||0),sa:sin(w.a||0),round:w.round},x,z,.35)))clear=false}
  if(!clear)for(const list of cells.values()){const i=list.indexOf(r);if(i>=0)list.splice(i,1)}
  return clear
 })
 const paved=(x,z)=>(cells.get(key(x,z))||[]).some(p=>p.deck&&inside(p,x,z,.001))
 // Nobody leaves a boulder in the cabbages, or a windfall across the path.
 let tended
 const yard=(X,Z)=>{
  if(!tended){
   tended=new Map()
   const mark=(x0,x1,z0,z1,q)=>{for(let i=floor(x0/16);i<=floor(x1/16);i++)for(let j=floor(z0/16);j<=floor(z1/16);j++){const k=i+j*4096;tended.has(k)?tended.get(k).push(q):tended.set(k,[q])}}
   for(const l of lots)if(l.use==='outskirts'){
    const y=yardPlan(l),r=hypot(max(-y.X0,y.X1),max(-y.z1,l.d/2+3))+2
    mark(l.x-r,l.x+r,l.z-r,l.z+r,(x,z)=>{const dx=x-l.x,dz=z-l.z,u=dx*cos(l.a)-dz*sin(l.a),v=dx*sin(l.a)+dz*cos(l.a);return u>y.X0-1.6&&u<y.X1+1.6&&v>y.z1-1.6&&v<l.d/2+3.4})
   }
   for(const l of lots)if(l.type==='elder')mark(l.x-7,l.x+7,l.z-7,l.z+7,(x,z)=>hypot(x-l.x,z-l.z)<6.4)
   for(const [ax,az,bx,bz] of lanes){const u=bx-ax,v=bz-az,q=u*u+v*v||1
    mark(min(ax,bx)-2,max(ax,bx)+2,min(az,bz)-2,max(az,bz)+2,(x,z)=>{const t=max(0,min(1,((x-ax)*u+(z-az)*v)/q));return hypot(ax+u*t-x,az+v*t-z)<1.9})}
  }
  const {x,z}=local(X,Z);return !!tended.get(floor(x/16)+floor(z/16)*4096)?.some(f=>f(x,z))
 }
 // The outermost place at the big pier is kept for the town's own skiff.
 const slip=boats.filter(b=>abs(b.x)<5.5&&b.z>tip-7&&!b.front).sort((a,b)=>a.side-b.side)[0]||null
 if(slip)boats.splice(boats.indexOf(slip),1)
 // And the whole of its other side for ships. See pierside in shared/harbours.js.
 for(let i=boats.length;i--;){const b=boats[i];if(!b.front&&b.side===1&&(abs(b.x-5.13)<.3||id==='west'&&piers.some(p=>p.x>0&&abs(b.x-p.x-p.w/2-1.33)<.3)))boats.splice(i,1)}
 // Add the fences last so neither the survey seed nor existing addresses move.
 const pens=[]
 if(!bare)for(const [kind,x,z,platform] of yards[id]||[]){
  if(platform!==undefined){
   // The crib now extends back under the yard. No breakwater between it
   // and the old paving, including the invisible part of a boulder.
   for(const l of decks)if(l.type==='dais'&&l.breakwater)l.breakwater=l.breakwater.filter(({rock:r})=>{
    if(abs(r.x-x)>9.7||r.z<z+4||r.z>z+9.1)return true
    for(const list of cells.values()){const k=list.indexOf(r);if(k>=0)list.splice(k,1)}
    return false
   })
   const deck={front:z+9,d:15,y:platform,end:platform}
   plot(x,z+1.5,15,15,false,deck)
  }
  plot(x,z,11.9,9.8,true)
  pens.push({kind,id:id+'.'+kind,...world(x,z),y:level(x,z+5.72),a:-yaw,platform})
 }
 // Lookout benches on the open flanks of the civic terrace. Leave
 // the path to the woods and the doors round the back of the hall free.
 const watches=[],dais=decks.find(p=>p.type==='dais')
 if(dais)for(const f of [-1,1]){
  const x=f*(dais.w/2-2.15)
  for(let z=baseZ-1;z>dais.back+2;z-=.75){
   if(level(x,z)!==top||cells.get(key(x,z))?.some(p=>p.solid&&inside(p,x,z,2.05)))continue
   if(decks.some(p=>p.type==='trail'&&abs(p.x-x)<p.w/2+1&&abs(p.z-z)<p.d/2+2))continue
   watches.push({type:'lookout',x,z,y:top,w:3.8,d:4,a:f*PI/2,f})
   plot(x-f*.22,z,2.6,.43,true,null,f*PI/2)
   plot(x+f*.72,z-f*1.47,.64,.73,true)
   break
  }
 }
 // Open the shops after the survey. The rest of the town keeps its addresses.
 // The fishmongers took the quay houses. Survey the two left doors in
 // their former order so witness keys still refer to the same keepers.
 if(id==='salt'||id==='tarn'){
  const outer=addresses.findIndex(a=>a.item.row==='L0'),inner=addresses.findIndex(a=>a.item.row==='L1')
  const fish=addresses[outer]
  fish.item.use='shop'
  if(id==='tarn')addresses[inner].item.use='house'
  addresses[outer]=addresses[inner]
  addresses[inner]=fish
 }
 for(const {item:l,block} of addresses.sort((a,b)=>Number(a.item.row==='B')-Number(b.item.row==='B'))){
  if(!shopRow(port,l.row))continue
  const porch=shopPoint(l,0,l.d/2+1.65)
  const front=world(porch.x,porch.z)
  if(test(front.x,front.z,true)){
   const cut=min(1.65,l.d-5.6)
   Object.assign(l,shopPoint(l,0,-cut/2))
   l.d-=cut
  }
  // Leave a full walking lane behind the angled market stall.
  if(id==='pine'&&l.row==='L1')Object.assign(l,shopPoint(l,0,-.6))
  const s=l.shop=l.inside=shopPlan(port,l,l.row),X=l.w/2,Z=l.d/2,wing=X-s.door/2
  if(l.use==='outskirts'){
   // The stone quay stands above these five yards. Run a plank walk
   // from the level porch to the paved edge, clear of the neighbours.
   // A closed house can sit in a hillside. An open room needs its
   // entire floor above the ground, including the far corners.
   for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
    const t=shopPoint(l,i*X/3,j*Z/3)
    l.y=max(l.y,height(t.x,t.z)+.12)
   }
   // The uphill corner of the porch can be higher than the entire room.
   // Carry the same clear level through the doorway and onto the ramp.
   const {x,z}=porch
   l.y=max(l.y,bed(x,z,3.4,3.4).hi+.28)
   const h=l.y
   const across=(u,v,z,y,end)=>walk((u+v)/2,z,abs(v-u),2.7,y,{end,cross:Math.sign(v-u)})
   walk(x,z,3.4,3.4,h)
   if(id==='saint'&&l.row!=='L3'){
    const edge=l.row==='L4'?-25:21
    across(x+Math.sign(edge-x)*1.7,edge,z,h,level(edge,z))
   }else{
    // Turn the corner round the backs of the existing houses.
    const [turn,edge,street,landing]=id==='pine'?[22,19,-24,3.8]:
     id==='kiln'?[x,-22,-44.5,h]:[-27,-24,-24,2.75]
    if(turn!==x){
     const f=Math.sign(turn-x)
     across(x+f*1.7,turn-f*1.35,z,h,landing)
     walk(turn,z,2.7,2.7,landing)
    }
    const start=turn===x?z-1.7:z-1.35,end=level(edge,street)
    walk(turn,(start+street+1.35)/2,2.7,start-street-1.35,landing,{end})
    across(turn-Math.sign(edge-turn)*1.35,edge,street,end,end)
   }
   l.use='shop'
   plot(l.x,l.z,l.w,l.d,false,{y:l.y,end:l.y,front:l.z,d:l.d},l.a,false,true)
  }
  block.solid=false
  const wall=(x,z,w,d)=>{
   const q=shopPoint(l,x,z)
   plot(q.x,q.z,w,d,true,null,l.a)
  }
  wall(0,-Z+.173,l.w,.346)
  for(const f of [-1,1]){
   wall(f*(X-.17),0,.34,l.d)
   wall(f*(X-wing/2),Z-.173,wing+.14,.46)
  }
  for(const q of s.solid)wall(q.x,q.z,q.w,q.d)
  for(const c of s.counters)Object.assign(c,{a:l.a,y:l.y,at:shopPoint(l,c.x,c.z)})
  shops.push(l)
 }
 if(id==='elm')proofWharf({deck,lot,plot,contact,quay})
 if(id==='powder'){
  powderWork({walk,lot,plot,contact,level})
  openHomes(plot,homes,p=>quarter(port,p.x,p.z)==='elf')
  for(const l of lots)if(l.type==='lamp')l.waterGlass=true
 }
 if(id==='crown')anchorYards(lots,plot,level,homes)
 const bench=quayLanes[id]?.yard
 if(bench)plot(...bench,true)
 function lensBlocked(X,Z){
  // The open shutters project almost 60 cm over the quay at eye height.
  // Leave the doorway and the path under them open to walkers.
  if(inn){
   const z=(Z-landZ)*c-(X-landX)*s-inn.z-inn.d/2
   if(z>0&&z<.67){
    const x=abs((X-landX)*c+(Z-landZ)*s-inn.x)
    if(x>inn.room.door/2&&x<inn.w/2)return true
   }
  }
  return test(X,Z,true,.08)
 }
 return {shops,watches,spring,square:wardPlan,pens,slip,yard,port,great,seed,yaw,world,local,level,height,spawn,npc,emissary,ground,boards,finger,front,walks,paved,
  blocked:(x,z)=>test(x,z,true),runner:(x,z)=>test(x,z,true,.45),reserved:(x,z)=>test(x,z,false),
  // A lens can fit between the table and the mantel where shoulders cannot.
  lensBlocked,
  lots,decks,piers,boats,paths,lanes,side,q,r,street,back,high,watchBack:high-20-recess,tip,quay,court,top,landmark}
}

// The quay rooms and the street shops all open on local +z. Lead a
// visitor round the corner before pointing through the opening. Keep
// to the stair side of the quay rooms, clear of the drop at the ends.
export function roomDoor(town,q,target){
 if(!town||!q||!target)return
 const a=town.local(q.x,q.z),b=town.local(target.x,target.z)
 for(const l of town.lots){
  if(!l.inside||l.plot?.gone)continue
  const X=l.w/2,Z=l.d/2,here=inShop(l,a),there=inShop(l,b)
  const inside=p=>Math.abs(p.x)<X&&Math.abs(p.z)<Z
  const leaving=inside(here)
  if(leaving===inside(there))continue
  const forward=here.z>Z-.65&&Math.abs(here.x)<l.inside.door/2
  if(forward&&!leaving)return
  const side=!leaving&&here.z<Z-.3
  const behind=here.z< -Z&&Math.abs(here.x)<X+.5
  const sign=behind&&(l.room||l.hall)?-Math.sign(l.x):Math.sign(here.x)||1
  // The back of Still Water's inn meets the raised stair. Get onto
  // the level strip against the wall before crossing its lower end.
  const strip=behind&&l.room&&town.port.id==='west'&&here.z< -Z-1.35&&here.x*sign<0
  const point=shopPoint(l,strip?Math.min(here.x,2-X):side?sign*(X+1):0,side&&behind? -Z-1:Z+.85)
  return {...town.world(point.x,point.z),name:side?'Corner':'Door',y:l.y}
 }
}
