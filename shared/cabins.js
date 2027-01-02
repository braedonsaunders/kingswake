import {stallScale} from './pens.js'
import {jollyId} from './shipTrades.js'
import {angle,swing,gap} from './swing.js'
import {roomKeys,lockers,extents,furnitureCollision,furniture,atStation,placementError,usable} from './workshop.js'
import {hulls,offset} from './navy.js'
import {form,hullPlan,companion,lowerDeck} from './hullDeck.js'
const {min,max,hypot,abs,sin,cos}=Math
const cabins=new Map()
const galleries={
 dreadnought:{trophy:'blockade',table:[0,5.9,3.21,4.6],paint:0x241d25,cloth:0x901e19,lining:0xe7dac5,strake:0xaf7429,panes:13,double:true,lights:[.647,.72,.74,.823,.847,.945]},
 twodeck:{trophy:'banquet',table:[0,5.24,2.52,5.16],paint:0x233b50,cloth:0x75352c,lining:0xeee1c4,strake:0xdab87f,panes:11,double:true,lights:[.658,.745,.775,.86,.89,.962]},
 tug:{trophy:'logging',paint:0x89392b,cloth:0x434f4d,lining:0xf2dcb3,strake:0xd9a742,panes:3,steel:true,lights:[.683,.803]},
 gunscow:{trophy:'ordnance',paint:0x383e41,cloth:0x783632,lining:0xe4d8bb,strake:0xad633e,panes:3,lights:[.74,.843]},
 longbarge:{trophy:'lumber',paint:0x793622,cloth:0x475549,lining:0xeec18b,strake:0xb98957,panes:6,double:true,table:[1.26,2.61,1.81,1.31],lights:[.683,.784,.841,.94]},
 barge:{trophy:'freight',paint:0x435c3e,cloth:0x9d6543,lining:0xefe1c3,strake:0xc2976b,panes:4,lights:[.659,.742,.82,.915]},
 trader:{trophy:'merchant',paint:0x39544c,cloth:0xa5452f,lining:0xffebca,strake:0xb99253,panes:5,double:true,table:[-.39,1.67,1.46,.88],lights:[.711,.841,.869,.95]},
 scow:{trophy:'market',paint:0x884d2d,cloth:0x6f8155,lining:0xf4e5b7,strake:0xd2b770,panes:4,lights:[.69,.81]},
 heron:{trophy:'dispatch',paint:0x214161,cloth:0x785846,lining:0xe6ece9,strake:0xdab890,panes:3,lights:[.722,.845]},
 mackinaw:{trophy:'catch',paint:0x466453,cloth:0x9f5c40,lining:0xf3d6ac,strake:0xc1aa76,panes:2},
 packet:{trophy:'mail',paint:0x384562,cloth:0xb08534,lining:0xfeedd1,strake:0xfff0c6,panes:6,steel:true,table:[1.29,2.73,1.71,.76],lights:[.69,.762,.79,.861,.89,.959]},
 schooner:{trophy:'regatta',paint:0x1d383b,cloth:0x297c74,lining:0xe2eee0,strake:0xc9a868,panes:4,table:[.793,2.07,.807,1.72],lights:[.704,.829,.869,.94]},
 liner:{steel:true,trophy:'dance',paint:0x245848,cloth:0x8c3939,lining:0xffedd5,strake:0xfff2d3,panes:8,lights:[.658,.73,.749,.826,.841,.93]},
 brig:{trophy:'sabre',paint:0x813129,cloth:0x234855,lining:0xe7dcb8,strake:0xe7cea0,panes:5,double:true,table:[1.121,1.613,1.36,1.62],lights:[.684,.78,.812,.923]},
 sovereign:{arch:true,trophy:'goose',paint:0x163b38,cloth:0x387565,lining:0xdef1db,strake:0xc9d6b4,panes:9,table:[0,1.65,1.76,1.76],lights:[.646,.729,.76,.837,.869,.956]},
 crown:{arch:true,trophy:'goose',paint:0x594064,cloth:0x376754,lining:0xe4e8c9,strake:0xd9ab5c,panes:9,table:[0,1.65,1.76,1.76],lights:[.646,.729,.76,.837,.869,.956]},
 swift:{paint:0x375e61,cloth:0x476c74,panes:3},
 frigate:{trophy:'pike',paint:0x243d58,cloth:0x9f4136,lining:0xe9f0d5,strake:0xe6c481,panes:7,double:true,table:[0,3.19,1.61,2.54],lights:[.67,.78,.85,.946]}
}
// The stern narrows towards the counter. Small ships need a raised companion
// over the stair. Large ones have room for an ordinary door in the bulkhead.
export function cabinOf(hull){
 if(cabins.has(hull))return cabins.get(hull)
 const {f,x,w,z,sill,top,floor,run,end,low}=companion(hull)
 const ceiling=f.floorY-.1,wide=f.width(1)-.18
 const bed={x:-wide+.46,z:end-1.05},box={x:wide-.51,z:end-.37}
 const span=Math.floor(20*min(wide-.28,(end-z-1.21)*.5,2.5))/20
 const centre=z+.27+span
 const workshop=!['crown','sovereign','liner','packet','dreadnought','twodeck'].includes(hull)
 const fitted=workshop&&span>=1.4?[{kind:'pot',x:-span+.61,z:centre-span+.54,r:0,id:-1,rev:0}]:[]
 if(workshop&&span>=1.94)fitted.push({kind:hull==='frigate'?'cabinet':'bench',x:-span+.49,z:centre-span+1.97,r:3,id:-2,rev:0})
 const sliding=f.beam<2.65
 const glass=galleries[hull]
 const lights=[]
 for(let i=0;i<glass?.lights?.length;i+=2){
  const a=f.half*glass.lights[i],b=f.half*glass.lights[i+1]
  lights.push({a,b,y:Math.max(f.sheer(b/f.half)+.15,floor+1.07),head:ceiling-.2})
 }
 const counter=min(f.sheer(1),floor+.91)
 const plan={oared:hulls[hull].oared,glass,counter,lights,sliding,top,span,centre,fitted,f,z,x,w,floor,sill,run,end,bed,box,low,ceiling,wide,
  height:Z=>sill+(floor-sill)*max(0,min(1,(Z-z)/run))}
 cabins.set(hull,plan)
 return plan
}
export function inCabin(c,q){
 return !c.oared&&q.z>c.z-.31&&q.y<c.sill+.16&&
  (q.z>c.z+.24||abs(q.x-c.x)<c.w+.1)
}
export function shipLocal(s,q){
 if(!q?.aboard)return
 const dx=q.x-s.x,dz=q.z-s.z,a=cos(s.yaw),b=sin(s.yaw)
 return {x:a*dx+b*dz,z:a*dz-b*dx,y:q.y,yaw:q.yaw-s.yaw}
}
// Pivots are in deck metres. When a workbench displaces the captain’s
// table, the little model travels to a shelf at the stern.
// The two retired working boats kept their draught through the first
// migration. It also identifies their keepsakes in already converted saves.
export function workCabin(s){
 const c=cabinOf(s.hull)
 if(s.hull!=='tug')return c
 const old=s.oldDraft===.65?{trophy:'tea',paint:0x1a5057,cloth:0x9e6b32,lining:0xf8e7ba,strake:0xdac49a}:
  s.oldDraft===.7?{trophy:'winch',paint:0x343f45,cloth:0x874734,lining:0xe8ce9f,strake:0xd18d4d}:null
 return old?{...c,glass:{...c.glass,...old}}:c
}
export function keepsake(s){
 const c=cabinOf(s.hull),{box,end,floor}=c,list=s.furniture||c.fitted
 const at=(text,x,y,z,r=.18,h=.32)=>({text,x,y:floor+y,z,r,h})
 const chest=(text,r)=>at(text,box.x,.622,box.z,r)
 const table=(text,x,y,z,r)=>{
  const t=chartTable(c,list)
  return t?at(text,t.x+x,y,t.z+z,r):{...at(text,0,.94,end-.246,r),shelf:true}
 }
 switch(s.hull){
  case 'swift':return at('Scratch the cat',box.x,.73,end-.29,.227,.25)
  case 'mackinaw':return at('Lift the net',-c.f.width((end-.745)/c.f.half)+.605,1.012,end-.745,.19,.235)
  case 'heron':return at('Open the letter',box.x-.273,.626,box.z-.055,.124,.197)
  case 'schooner':return at('Hoist the pennant',.318,.907,end-.162,.195,.37)
  case 'scow':return at('Water the flowers',.32,.85,end-.239,.214,.41)
  case 'trader':return table('Weigh a coin',-.326,.932,.048,.231)
  case 'barge':return chest('Feed the turtle',.216)
  case 'longbarge':return table('Turn the sweep',-.48,.969,.326,.251)
  case 'gunscow':return at('Run out the gun',-.11,.633,end-.216,.323)
  case 'brig':return chest('Call the owl',.194)
  case 'sovereign':return {...at('Turn the compass',1.009,1.017+stateStep(c,list,end),end-.246,.175,.392),shelf:true}
  case 'crown':return {...at('Open the gilt egg',1.009,1.017+stateStep(c,list,end),end-.246,.175,.392),shelf:true}
  case 'frigate':return at('Tip the hat',-.39,1.002,end-.254,.219,.24)
  case 'tug':{
   const {trophy}=workCabin(s).glass
   if(trophy==='tea')return chest('Pour the tea',.157)
   if(trophy==='winch')return at('Crank the winch',.077,.606,end-.434,.203,.344)
   return chest('Split a log',.208)
  }
  case 'liner':return list.length?{...at('Wind the dancers',0,.94,end-.246),shelf:true}:at('Wind the dancers',.435,1.49,end-.72,.207,.294)
  case 'packet':return table('Stamp the parcel',0,.969,-.144,.183)
  case 'twodeck':return table('Lift the cover',0,.864,-.947,.246)
  case 'dreadnought':return table('Advance the ship',.9,.921,1.126,.251,.419)
 }
}
export function nearKeepsake(s,q){
 const c=cabinOf(s.hull)
 if(!q||!inCabin(c,q)||q.z<c.z+.3||abs(q.y-c.floor)>.4)return
 const a=keepsake(s),x=a.x-q.x,z=a.z-q.z,d=hypot(x,z)
 if(d<2.35&&x*sin(q.yaw)-z*cos(q.yaw)>.68*d)return a
}
export function cabinUse(s,q){
 if(hulls[s.hull].oared)return
 if(!q)return
 if(below(s,q))return cabinPiece(s,q)?'piece':undefined
 const c=cabinOf(s.hull),inside=inCabin(c,q)&&q.z>c.z
 if(q.y>=c.sill+.16)return
 const near=(p,r)=>hypot(p.x-q.x,p.z-q.z)<r&&
  ((p.x-q.x)*sin(q.yaw)-(p.z-q.z)*cos(q.yaw)>0||hypot(p.x-q.x,p.z-q.z)<.45)
 if(inside&&q.z>c.z+.31){
  const piece=cabinPiece(s,q)
  if(piece)return 'piece'
  const hold=near(c.box,1.54),bunk=near(c.bed,1.53)
  if(hold&&bunk){
   const aim=p=>((p.x-q.x)*sin(q.yaw)-(p.z-q.z)*cos(q.yaw))/(hypot(p.x-q.x,p.z-q.z)||1)
   return aim(c.bed)>aim(c.box)?'bunk':'hold'
  }
  if(hold)return 'hold'
  if(bunk)return 'bunk'
 }
 if(near(c,1.83))return s.cabinOpen?'close':'open'
}
// From outside the opening is a coaming. The open end takes you below as
// soon as you step between its cheeks. Reconstruct the level from height
// as the moored walk stores world coordinates, without a deck number.
function descend(a,q,X,Z,ship){
 const {top,foot,x,dir,lip,y,height,fore,aft,lane}=a
 const shaft=(u,v)=>abs(u-x)<.36&&(v-top)*dir>=-.34&&(v-foot)*dir<=0
 const stairs=shaft(q.x,q.z)&&abs(q.y-height(q.z))<.35
 const below=abs(q.y-y)<.23&&q.z>=fore-.22&&q.z<=aft+.22
 // A shoulder against the jamb slides along it. Spend the stride
 // moving sideways only when walking into the open end of the stair.
 const forward=(Z-q.z)*dir,off=abs(q.x-x)
 if(!stairs&&off>=.36&&off<.525&&abs(X-q.x)*1.5<abs(forward)){
  const down=forward>0&&abs(q.y-lip)<.22&&(q.z-top)*dir<=-.22&&(Z-top)*dir>=-.27
  const up=forward<0&&below&&(Z-foot)*dir<0&&(q.z-foot)*dir>=0
  const u=q.x+Math.sign(x-q.x)*min(off-.29,abs(forward))
  if(down||up&&clearBelow(a,ship,u,q.z)){q.x=u;return true}
 }
 if(!stairs&&!below&&!(shaft(X,Z)&&(q.z-top)*dir<=-.22&&abs(q.y-lip)<.22))return false
 for(const [u,v] of [[X,Z],[q.x,Z],[X,q.z]]){
  if(u===q.x&&v===q.z)continue
  if(stairs&&(v-top)*dir<-.34){
   Object.assign(q,{x:u,y:lip,z:v,level:0})
   break
  }
  if(shaft(u,v)&&abs(q.y-height(v))<.4){
   Object.assign(q,{x:u,y:height(v),z:v,level:2.5})
   break
  }
  if(!clearBelow(a,ship,u,v,q))continue
  if((v-foot)*dir>=0&&abs(q.y-y)<.4&&v>=fore-.22&&v<=aft+.22&&
   (abs(u)<lane||abs(u-x)<.36&&abs(v-foot)<.75)){
   Object.assign(q,{x:u,y,z:v,level:3})
   break
  }
 }
 return true
}

// The chart table unships whenever an owner uses its floor for a fitting.
export function chartTable(c,list){
 if(!c.glass?.table)return
 const [x,back,w,d]=c.glass.table,z=c.end-back,chairs=c.glass.trophy==='pike'?.31:0
 if(list.some(f=>{
  if(!furniture[f.kind]?.h)return false
  const [u,v]=extents(f)
  return abs(f.x-x)<w*.5+u+.025+chairs&&abs(f.z-z)<d*.5+v+.025
 }))return
 return {x,z,w,d,chairs}
}
// The removable platform is taken up for an owner's fittings.
export function stateStep(c,list,z){
 if(list.length)return 0
 if(c.glass?.trophy==='dance')return z>c.end-2.48?.295:z>c.end-2.83?.15:0
 return c.glass?.arch&&z>c.end-3?.18:0
}
// The captain can have the loose chairs and signal lockers taken ashore
// to make room for his own gear. The centre aisle still leads to the chest.
export const plottingRoom=[-1,1].flatMap(e=>[
 {x:e*5.32,z:24.64,w:.86,d:4.04,kind:e>0?'glass':'signals'},
 ...[-1,1].map(f=>({x:e*1.89,z:23.84+f*1.58,w:.62,d:.59,kind:'chair'}))
])
// Two map cabinets and four seats in the space forward of the
// flag cabin's curtains. The owner's first fitting takes their place.
export const flagStudy=plottingRoom.map(p=>({...p,x:Math.sign(p.x)*(p.kind==='chair'?1.68:3.68),z:p.z-5.94}))
function occupied(c,ship,x,z){
 if(abs(x-c.bed.x)<.53&&abs(z-c.bed.z)<1.1||abs(x-c.box.x)<.56&&abs(z-c.box.z)<.4)return true
 if(c.glass&&z>c.end-(ship?.hull==='swift'?.64:.53))return true
 if(!ship)return false
 if(c.glass?.arch&&!ship.furniture?.length&&abs(abs(x)-1.766)<.272&&abs(z-c.end+3.147)<.274)return true
 const study=ship.hull==='dreadnought'?plottingRoom:ship.hull==='crown'?flagStudy:null
 if(study&&!ship.furniture?.length&&study.some(p=>abs(p.x-x)<p.w/2+.16&&abs(p.z-z)<p.d/2+.16))return true
 if(ship.hull==='liner'&&!ship.furniture?.length){
  if(abs(x-.435)<1.01&&abs(z-c.end+.872)<.531||abs(x-.435)<.404&&abs(z-c.end+1.545)<.39)return true
  if(abs(abs(x)-2.609)<.554&&abs(z-c.z-2.88)<1.58)return true
  if(abs(abs(x)-2.087)<.257&&[1.007,4.22].some(v=>abs(z-c.z-v)<.257))return true
 }
 if(ship.hull==='frigate'&&abs(x-c.box.x+.788)<.51&&abs(z-c.end+.912)<.46)return true
 const base=cabinBase(ship),t=chartTable(c,base.furniture)
 return t&&abs(x-t.x)<t.w/2+.16+(abs(z-t.z+.23)<.49?t.chairs:0)&&abs(z-t.z)<t.d/2+.16||furnitureCollision(base,x,c.floor,z,.19)
}
const onFitting=(ship,x,z,y,l)=>!l&&ship.stalls?.places.some(o=>abs(x-o.x)<.56*stallScale(ship.stalls.heads[0].kind)&&abs(z-o.z)<.92*stallScale(ship.stalls.heads[0].kind))||l%1===0&&furnitureCollision({y,furniture:l?ship.quarterFurniture:ship.deckFurniture},x,y,z,.19)
export function paceCabin(hull,q,dx,dz,open=false,ship){
 const c=cabinOf(hull),d=hullPlan(hull,ship),a=lowerDeck(hull)
 const occupiedDeck=ship&&(ship.stalls||ship.deckFurniture?.length||ship.quarterFurniture?.length)?
  (x,z,[y,l])=>onFitting(ship,x,z,y,l):undefined
 if(c.oared)return d.pacing(q,dx,dz,occupiedDeck)
 const k=swing(open,ship?.cabinMotion),tip=c.x-c.w+2*c.w*(c.sliding?1-k:cos(angle*k))
 const clear=x=>c.glass?.double?abs(x-c.x)<gap(2*c.w,k):k>.99||x>tip+.13
 const steps=Math.max(1,Math.ceil(hypot(dx,dz)/.15))
 for(let i=0;i<steps;i++){
  const X=q.x+dx/steps,Z=q.z+dz/steps
  if(a&&descend(a,q,X,Z,ship))continue
  const below=inCabin(c,q),door=q.y<c.sill+.16&&abs(X-c.x)<c.w-.13
  if(!below&&(!door||!clear(X)||Z<c.z-.32||q.z>c.z)){
   // No walking through the companion hood from above.
   if(c.low&&q.y>c.f.floorY-.14&&Z>c.z&&Z<c.z+c.run+.26&&abs(X-c.x)<c.w+.18)continue
   d.pacing(q,dx/steps,dz/steps,occupiedDeck);continue
  }
  if(Z<c.z-.31){
   if((clear(X)&&door)||q.z<c.z){q.z=Z;q.x=X;q.y=c.sill;q.level=0}
   continue
  }
  for(const [x,z] of [[X,Z],[q.x,Z],[X,q.z]]){
   if(x===q.x&&z===q.z||z>c.end-.16)continue
   const shaft=abs(x-c.x)<c.w-.13
   if(z<c.z+.23&&(!shaft||!clear(x)))continue
   if(z<c.z+c.run-.18&&!shaft&&c.low&&abs(x-c.x)<c.w+.12)continue
   const y=(shaft?c.height(z):c.floor)+stateStep(c,ship?.furniture||c.fitted,z)
   if(abs(q.y-y)>.45||abs(x)>c.f.width(z/c.f.half)-.38)continue
   if(shaft&&z<c.z+c.run-.15&&q.z>c.z+c.run-.15&&abs(q.x-c.x)>c.w)continue
   if(occupied(c,ship,x,z))continue
   Object.assign(q,{x,z,y,level:2});break
  }
 }
}

// Lashings and dividing boards lift out together to make room for the
// owner's workshop. Leave enough space to approach a new station too.
export function penFits(p,pieces){
 return !pieces?.some(f=>{
  const [u,v]=extents(f)
  return abs(f.x-p.x)<u+p.depth/2+.31&&abs(f.z-p.z)<v+p.length/2+.31
 })
}
function clearBelow(a,s,x,z,from){
 const pieces=s?.lowerFurniture
 if(!a.clear(x,z,p=>{
  // A mate might pack up the bench while we are still beside it.
  return from&&abs(from.x-p.x)<p.depth/2+.16&&abs(from.z-p.z)<p.length/2+.16||!penFits(p,pieces)
 }))return false
 return !pieces?.length||!furnitureCollision({y:a.y,furniture:pieces},x,a.y,z,.19)
}
export function below(s,q){
 const a=q&&s&&lowerDeck(s.hull)
 return !!a&&abs(q.y-a.y)<.1&&q.z>=a.fore-.22&&q.z<=a.aft+.22&&abs(q.x)<a.w
}
// The hands sit beside a table and stand in front of a stove. Aim at
// the object, but reserve the crew place that goes with it.
export function belowActivities(s,q){
 if(!s.active||!below(s,q))return []
 const a=lowerDeck(s.hull),offers=[]
 for(const p of a.places){
  if(p.kind==='stand')continue
  const bed=p.kind==='sleep',cook=p.place==='galley'
  const table=p.place==='mess'?(a.mess||{x:p.x,z:p.z+.581}):p.place.startsWith('watch')?a.slings.find(o=>o.x*p.x>0):null
  const x=cook?-a.w+.31:table?.x??p.x
  const z=table?.z??(p.place.startsWith('saloon')?a.fore+10.94:p.z)
  const dx=x-q.x,dz=z-q.z,d=hypot(dx,dz)
  if(d>2.16||dx*sin(q.yaw)-dz*cos(q.yaw)<d*.29)continue
  if(a.screens.some(v=>(z-v)*(q.z-v)<0&&abs(q.x+dx*(v-q.z)/dz)>.72))continue
  if(!bed&&!cook&&!s.crew)continue
  offers.push({x,z,y:cook?a.y+.1:bed?p.y-.18:a.y+.36,d,place:p.place,
   op:bed?'sleep':cook?'stew':'deal',text:bed?'Sleep until morning':cook?'Cook stew · 3 rations':'Play cards',r:bed?.36:.44,h:cook?.94:.65,depth:bed?.95:.49})
 }
 return offers.sort((a,b)=>a.d-b.d)
}
export function lowerBase(s){
 const a=lowerDeck(s.hull)
 if(!a)return
 return {kind:'cabin',done:true,id:'cabin:'+(s.uid??s.id)+':lower',owner:s.id,ship:s.name,r:0,
  x:0,y:a.y,z:(a.fore+a.aft)/2,span:a.w,runBelow:(a.aft-a.fore)/2,bays:a.bays,screens:a.screens,
  height:hulls[s.hull].H-.18-a.y,furniture:s.lowerFurniture||[]}
}
export function cabinBase(s,q){
 if(below(s,q))return lowerBase(s)
 const c=cabinOf(s.hull),span=Math.max(c.span,Math.min(c.wide-.11,(c.end-c.z-1.21)/2))
 return {kind:'cabin',done:true,id:'cabin:'+(s.uid??s.id),owner:s.id,ship:s.name,r:0,
  x:0,y:c.floor,z:c.centre+span-c.span,door:c.x,run:c.run,end:c.end,bed:c.bed.x,span:c.oared?0:span,
  height:c.ceiling-c.floor,furniture:s.furniture||c.fitted}
}
export function cabinPiece(s,q,b=cabinBase(s,q)){
 let best,score=Infinity
 for(const f of b.furniture){
  if((b.weather||b.runBelow)&&!usable(b,f,q))continue
  const dx=f.x-q.x,dz=f.z-q.z,d=hypot(dx,dz)
  if(d>2.35||!atStation(f.kind).length&&!['Storage','Living','Rest'].includes(furniture[f.kind].group))continue
  const look=(dx*sin(q.yaw)-dz*cos(q.yaw))/(d||1)
  if(look>.6&&d-look<score){score=d-look;best=f}
 }
 return best
}
export function inEngine(s,q){
 const h=hulls[s?.hull]
 if(!h?.plant||!q)return false
 return abs(q.x)<h.B*h.house.w&&abs(q.z-h.house.at*h.L)<h.house.d*h.L
}
export function inRoom(s,q){
 if(!s||!q)return false
 const c=cabinOf(s.hull)
 return below(s,q)||inCabin(c,q)&&q.z>c.z+.18&&q.z<=c.end
}
// A ship that has struck at sea can still have armed hands on deck.
// The deck belongs to the boarders only after the last hand yields.
export const prizeOpen=(s,e)=>!!s?.board?.clear&&s.board.enemy===e.id
export function pacePrize(s,e,d,dx,dz){
 if(prizeOpen(s,e))paceCabin(e.hull,d,dx,dz,true,e)
 else hullPlan(e.hull,e).pacing(d,dx,dz)
}
export function prizeChest(e,d){
 const c=cabinOf(e.hull)
 if(inCabin(c,d)&&d.z>c.z+.3&&Math.abs(d.y-c.floor)<.45)return c.box
 if(d.y>=c.f.floorY-.09)return hullPlan(e.hull).chest
}

// A swimmer can climb a line on either side, including aft of amidships.
export function ladderSide(s,q){
 if(!s?.active||!(q?.swim||s.anchor&&q?.row&&q.row===jollyId(s))||s.lost||s.pilotage||s.board||Math.abs(s.speed)>2.6)return 0
 const local=shipLocal(s,{...q,aboard:true}),f=form(s.hull)
 if(abs(local.z)>f.half+2.8||abs(local.x)>f.width(max(-1,min(1,local.z/f.half)))+3.4)return 0
 return local.x<0?-1:1
}

// Old fittings use absolute ship coordinates. Leave everything that still
// fits alone, including its id, contents, ownership and revision.
export function refitCabin(ship){
 if(!ship||!hulls[ship.hull])return ship
 for(const key of roomKeys)for(const f of ship[key]||[])if(lockers[f.kind]&&f.id>=0)f.goods??={}
 if(!ship.furniture?.length)return ship
 const b=cabinBase(ship),fixed=[],loose=[]
 for(const f of b.furniture){
  if(!furniture[f.kind]||!placementError({...b,furniture:fixed},f))fixed.push(f)
  else loose.push(f)
 }
 if(!loose.length)return ship
 b.furniture=fixed
 const moved=new Map()
 for(const f of loose){
  let best=null,score=Infinity
  for(const r of [f.r,(f.r+1)%4]){
   const q={...f,r}
   for(let i=-Math.round(b.span*20);i<=Math.round(b.span*20);i++){
    q.x=i/20
    if(abs(q.x-f.x)>score)continue
    for(let j=Math.ceil((b.z-b.span)*20);j<=(b.z+b.span)*20;j++){
     q.z=j/20
     const d=hypot(q.x-f.x,q.z-f.z)
     if(d>=score||placementError(b,q))continue
     best={...q};score=d
    }
   }
  }
  // A full room may have nowhere to turn a large piece. It must still
  // belong to its owner and be available to put back into stores.
  fixed.push(best||f)
  if(best)moved.set(f,best)
 }
 return {...ship,furniture:ship.furniture.map(f=>moved.get(f)||f)}
}

// Work in ship coordinates even for a moored ship saved in lake metres.
export function safeAboard(s,q){
 if(!q||!hulls[s?.hull])return q
 const d=hullPlan(s.hull),c=cabinOf(s.hull),a=lowerDeck(s.hull)
 if(a&&abs(q.y-a.y)<.1&&q.z>a.fore-.22&&q.z<a.aft+.22){
  const x=max(-a.lane,min(a.lane,q.x))
  if(!clearBelow(a,s,x,q.z)){
   const choices=[]
   const radius=max(1.5,a.lane)
   for(let dz=-radius;dz<=radius;dz+=.05)for(let dx=-radius;dx<=radius;dx+=.05){
    if(abs(x+dx)<a.lane&&q.z+dz>=a.fore&&q.z+dz<=a.aft&&clearBelow(a,s,x+dx,q.z+dz))choices.push({x:x+dx,z:q.z+dz,d:hypot(dx,dz)})
   }
   const at=choices.sort((a,b)=>a.d-b.d)[0]
   return {...q,x:at?.x??0,z:at?.z??q.z}
  }
  return q.x===x?q:{...q,x}
 }
 if(a&&abs(q.x-a.x)<.36&&q.z>=a.z-a.run&&q.z<=a.z&&abs(q.y-a.height(q.z))<.2)return q
 let nearest,score=Infinity
 const consider=(x,y,z)=>{
  const dist=hypot(x-q.x,y-q.y,z-q.z)
  if(dist<score){score=dist;nearest={...q,x,y,z}}
 }
 if(inCabin(c,q)&&q.z>c.z){
  const inside=(x,z)=>{
   if(abs(x)>c.f.width(z/d.half)-.38||z<c.z+.23||z>c.end-.16)return
   const shaft=abs(x-c.x)<c.w-.13
   if(z<c.z+c.run-.18&&!shaft&&abs(x-c.x)<c.w+.12)return
   const y=(shaft?c.height(z):c.floor)+stateStep(c,s.furniture||c.fitted,z)
   if(!occupied(c,s,x,z))consider(x,y,z)
  }
  inside(q.x,q.z)
  if(!nearest)for(let z=c.z+.24;z<c.end-.15;z+=.05)for(let x=-d.B/2;x<d.B/2;x+=.05)inside(x,z)
 }else{
  const f=d.free(q.x,q.z,q.y)
  if(f&&!onFitting(s,q.x,q.z,...f))consider(q.x,f[0],q.z)
 }
 if(!nearest)for(const o of d.spots)if(!onFitting(s,o.x,o.z,o.y,o.l))consider(o.x,o.y,o.z)
 return score<.001?q:nearest||q
}
export function restoreCabins(p){
 for(const key of ['ship','own'])if(p[key])p[key]=refitCabin(p[key])
 if(p.ships)p.ships=p.ships.map(refitCabin)
 const s=p.ship,q=p.travel
 if(!s||!q?.aboard||q.gang||q.swim||q.deck||q.fall)return
 const local=shipLocal(s,q),at=safeAboard(s,local)
 if(local!==at)Object.assign(q,offset(s,at.x,at.z),{y:at.y})
}
