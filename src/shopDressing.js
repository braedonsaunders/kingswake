import * as T from 'three'
import {sides,oak,soot,honey,brass,granite} from './portsMason.js'
import {lathe} from './timbers.js'
import {rug} from './prints.js'
import {furnish as pieceOf} from './furnishings.js'
import {firearm} from './firearms.js'
import cast from './gunCast.js'
import {armourSet} from './garment.js'
import {armour} from '../shared/armour.js'
import {makeCat} from './cat.js'
import {size} from './props.js'

const {PI,sin,min,max,round,abs}=Math
const walnut=0x563723,iron=0x2c292b,bone=0xdccba8,boneDark=0xbba37b
const furDark=0x382518,furMid=0x4d3423,furBell=0x2b1b12

// A stuffed bull moose head on a carved oak shield plaque, with wide palmate
// antlers and the overhanging muzzle and throat bell that set a moose apart.
function mooseTrophy(b){
 b.box('oak',walnut,0,-.34,.025,.48,.66,.05)
 b.box('oak',walnut,0,-.22,.025,.60,.44,.05)
 b.box('oak',honey,0,-.30,.056,.40,.58,.025)
 b.box('oak',honey,0,-.19,.056,.52,.38,.025)
 b.box('brass',brass,0,-.30,.076,.22,.055,.012)
 b.tube('canvas',furDark,[[0,-.05,.05],[0,.03,.22],[0,.11,.39]],t=>.215-.055*t,12)
 b.tube('canvas',furBell,[[0,.15,.08],[0,.22,.24],[0,.23,.37]],t=>.08-.025*t,8)
 b.tube('canvas',furBell,[[0,-.06,.30],[0,-.18,.35],[0,-.28,.37]],t=>.062*(1-.58*t),8)
 b.tube('canvas',furMid,[[0,.13,.35],[0,.10,.52],[0,.03,.68],[0,-.02,.80]],t=>.138-.026*t+.02*sin(t*PI),12)
 b.round('canvas',furBell,0,-.065,.785,.092,.095,.072,10)
 for(const s of sides){
  b.round('plain',0x15100d,s*.104,.138,.47,.022,.028,.022,8)
  b.round('plain',0x1c1411,s*.042,-.018,.835,.016,.02,.012,6)
  b.tube('canvas',furMid,[[s*.10,.21,.34],[s*.20,.30,.30],[s*.27,.37,.27]],t=>.048*(1-.55*t),7)
  b.tube('canvas',0x7a5c46,[[s*.12,.22,.36],[s*.23,.33,.31]],t=>.022*(1-.5*t),6)
  const ped=[s*.075,.23,.37],mid=[s*.28,.28,.35],palm=[s*.52,.38,.39],outer=[s*.73,.52,.43]
  b.tube('oak',boneDark,[ped,mid,palm,outer],t=>.044-.016*t,8)
  const ribs=[
   [[s*.26,.30,.36],[s*.40,.44,.43],[s*.48,.52,.47]],
   [[s*.34,.33,.36],[s*.50,.48,.43],[s*.60,.56,.45]],
   [[s*.44,.36,.37],[s*.62,.50,.42],[s*.73,.57,.42]],
   [[s*.52,.39,.38],[s*.70,.47,.39],[s*.82,.50,.36]]
  ]
  for(const pts of ribs)b.tube('oak',bone,pts,t=>.048-.018*t,7)
  const tines=[
   [[s*.26,.28,.38],[s*.28,.40,.52],[s*.26,.50,.58]],
   [[s*.38,.42,.44],[s*.38,.56,.54],[s*.35,.66,.57]],
   [[s*.49,.49,.46],[s*.50,.63,.54],[s*.48,.73,.55]],
   [[s*.60,.53,.45],[s*.63,.67,.51],[s*.62,.76,.50]],
   [[s*.71,.55,.43],[s*.77,.67,.46],[s*.79,.74,.44]],
   [[s*.80,.50,.37],[s*.88,.59,.36],[s*.92,.64,.33]]
  ]
  for(const pts of tines)b.tube('oak',bone,pts,t=>.022*(1-.78*t),6)
 }
}

// A cast-iron 1900s potbelly stove on a stone hearth, with glowing firebox,
// simmering kettle, stovepipe running up to the ceiling, and firewood beside it.
function potbellyStove(b,ceiling,tight=false){
 const hw=tight?.88:1.08
 b.box('stone',granite,0,0,0,hw,.065,hw)
 b.box('stone',0x7e7669,0,.065,0,hw-.1,.025,hw-.1)
 for(const fx of sides)for(const fz of sides){
  b.tube('brass',iron,[[fx*.25,.09,fz*.25],[fx*.22,.16,fz*.22],[fx*.19,.24,fz*.19]],.026,7)
 }
 lathe(b,'brass',iron,0,.22,0,[
  [.001,0],[.27,.01],[.28,.06],[.23,.12],[.26,.24],[.315,.40],
  [.32,.52],[.26,.68],[.235,.82],[.285,.91],[.29,.96],[.001,.96]
 ],20)
 for(const [y,r] of [[.28,.285],[.68,.322],[.98,.242],[1.14,.296]]){
  lathe(b,'brass',brass,0,y,0,[[r,0],[r+.012,.01],[r+.012,.024],[r,.032]],18)
 }
 b.box('brass',iron,0,.44,.285,.28,.32,.04)
 b.box('plain',0x120704,0,.47,.296,.21,.24,.02)
 for(let i=-2;i<=2;i++)b.box('brass',iron,i*.042,.47,.314,.012,.23,.014)
 b.put('embers',0,.46,.25,0,.38)
 b.fire(0,.55,.29,.20,.20,{n:4,sparks:false,halo:3.4})
 b.put('pot',-.04,1.18,.04,.35,.46)
 b.tube('brass',0x252325,[[0,1.16,-.09],[0,ceiling-.05,-.09]],.074,12)
 lathe(b,'brass',brass,0,1.58,-.09,[[.078,0],[.092,.015],[.078,.03]],12)
 lathe(b,'brass',iron,0,ceiling-.15,-.09,[[.078,0],[.14,.04],[.14,.08]],14)
 if(!tight){
  b.put('woodpile',-.72,0,-.12,.3,.62)
  b.put('bucket',.64,0,.18,.4,.64)
 }else{
  b.put('bucket',.52,0,.04,.4,.56)
 }
}

// Tall rolling oak shop ladder leaning against high shelves, with brass top hooks.
function shopLadder(b,h=2.55,lean=.44){
 const w=.46,rungs=8
 for(const s of sides){
  b.tube('oak',walnut,[[s*w/2,0,lean],[s*w/2,h,0]],.026,8)
  b.tube('brass',brass,[[s*w/2,h,0],[s*w/2,h+.08,-.05],[s*w/2,h+.01,-.11]],.016,7)
 }
 for(let i=1;i<=rungs;i++){
  const t=i/(rungs+1),y=t*h,z=lean*(1-t)
  b.box('oak',honey,0,y-.018,z,w-.02,.036,.08)
 }
}

// Milliner's wooden hat tree holding five varied hats at staggered heights.
function hatTree(b,hats){
 lathe(b,'oak',walnut,0,0,0,[[.24,0],[.24,.035],[.18,.07],[.07,.13],[.045,.20]],16)
 b.tube('oak',oak,[[0,.16,0],[0,1.66,0]],t=>.038-.014*t,10)
 lathe(b,'oak',honey,0,1.64,0,[[.03,0],[.045,.04],[.025,.08],[.001,.10]],10)
 const slots=[
  [0,1.72,0,0],
  [.21,1.46,.08,.3],[-.21,1.44,-.06,-.4],
  [.14,1.18,-.18,1.2],[-.16,1.16,.17,-1.1]
 ]
 for(let i=0;i<min(hats.length,slots.length);i++){
  const [x,y,z,yaw]=slots[i],name='hat_'+hats[i]
  if(i){
   b.tube('brass',brass,[[0,y-.10,0],[x*.75,y-.03,z*.75],[x,y-.01,z]],.011,6)
  }
  const sc=min(.96,.38/size(name)[0])
  b.put(name,x,y,z,yaw,sc)
 }
}

// Standing 1900s oak-framed cheval dressing mirror for the outfitter.
function chevalMirror(b){
 for(const s of sides){
  b.box('oak',walnut,s*.40,0,0,.07,.08,.56)
  b.tube('oak',oak,[[s*.40,.06,0],[s*.40,1.58,0]],.028,8)
  lathe(b,'brass',brass,s*.43,1.58,0,[[.018,0],[.032,.03],[.001,.06]],8)
  b.round('brass',brass,s*.42,.92,0,.028,.028,.028,8)
 }
 b.box('oak',walnut,0,.18,0,.80,.05,.06)
 b.box('oak',walnut,0,.28,-.02,.72,1.38,.05)
 b.box('oak',honey,0,.32,.005,.64,1.30,.025)
 b.panel('clearPane',0xd2e4e8,0,.35,.022,.58,1.24)
 b.panel('plain',0x546268,0,.35,.018,.58,1.24)
}

// Sturdy oak shop display table with lower shelf and optional baize/linen top cloth (top at y=.81).
function displayTable(b,w=1.46,d=.76,cloth=null){
 const lx=w/2-.09,lz=d/2-.09
 for(const sx of sides)for(const sz of sides)b.box('oak',walnut,sx*lx,0,sz*lz,.075,.76,.075)
 for(const sz of sides)b.box('oak',walnut,0,.66,sz*lz,w-.16,.09,.045)
 for(const sx of sides)b.box('oak',walnut,sx*lx,.66,0,.045,.09,d-.16)
 b.box('oak',oak,0,.20,0,w-.18,.04,d-.18)
 b.box('oak',honey,0,.755,0,w,.055,d)
 if(cloth!=null){
  b.box('canvas',cloth,0,.808,0,w-.06,.016,d-.06)
  for(const sz of sides)b.box('canvas',cloth,0,.66,sz*(d/2-.02),w-.08,.15,.014)
 }
}

// Green-baize wall gun rack loaded with real firearm models on brass pegs.
function wallGunRack(root,b,x,z,yaw,gunsList){
 const m=b.at(x,0,z,yaw)
 m.box('oak',soot,0,.98,.055,2.08,1.62,.08)
 m.box('canvas',0x3d5444,0,1.03,.10,1.98,1.52,.02)
 for(const j of sides)m.box('oak',honey,j*.95,.98,.125,.055,1.60,.065)
 const holder=new T.Group()
 holder.position.set(x,0,z);holder.rotation.y=yaw
 for(const [i,k] of gunsList.entries()){
  const y=1.22+i*.36
  const {group}=firearm(k,{far:true}),[lo,hi]=cast[k].box
  const mid=(hi[2]+lo[2])/2
  group.rotation.set(0,-PI/2,0,'YXZ')
  group.position.set(mid,y,.18)
  group.traverse(o=>o.castShadow=false)
  holder.add(group)
  for(const j of sides)m.round('brass',brass,j*.32,y-.038,.18,.024,.024,.024,8)
 }
 root.add(holder)
}

// Vertical rack of long guns standing butt-down against a wall or flanking the aisle.
function standingGunRack(root,b,x,z,yaw,gunsList){
 const m=b.at(x,0,z,yaw),w=1.08
 m.box('oak',walnut,0,.02,.20,w,.10,.36)
 m.box('oak',oak,0,.12,.06,w,1.18,.06)
 m.box('oak',honey,0,.98,.18,w,.06,.24)
 for(const j of sides)m.box('oak',walnut,j*(w/2-.035),.10,.18,.07,1.20,.30)
 const holder=new T.Group()
 holder.position.set(x,0,z);holder.rotation.y=yaw
 const n=gunsList.length
 for(let i=0;i<n;i++){
  const k=gunsList[i],gx=(i-(n-1)/2)*.24
  const {group}=firearm(k,{far:true}),[lo]=cast[k].box
  group.rotation.set(PI/2,0,0,'YXZ')
  group.position.set(gx,.13-lo[2],.20)
  group.traverse(o=>o.castShadow=false)
  holder.add(group)
 }
 root.add(holder)
}

// Lay a real firearm flat on a baize-draped display table.
function tableGun(root,k,x,y,z,yaw){
 const {group}=firearm(k,{far:true}),[lo,hi]=cast[k].box
 const mid=(hi[2]+lo[2])/2
 const holder=new T.Group()
 holder.position.set(x,y,z);holder.rotation.y=yaw
 group.rotation.set(0,-PI/2,-PI/2,'YXZ')
 group.position.set(mid,hi[0],0)
 group.traverse(o=>o.castShadow=false)
 holder.add(group)
 root.add(holder)
}

// An extra tall shop shelving unit with stocked goods (same mould as shopRooms dresser).
function wallShelf(b,w,look,stockFn){
 const n=max(3,round(w/.44))
 for(let j=0;j<n;j++)b.box('oak',look.shelf,(j+.5-n/2)*w/n,.04,-.18,w/n-.005,2.54,.08)
 for(const f of sides)b.box('oak',oak,f*(w/2-.04),.04,0,.09,2.57,.45)
 for(const y of [.56,1.04,1.54,2.04,2.61]){
  b.box('oak',honey,0,y-.065,0,w,.065,.46)
  b.box('brass',brass,0,y-.054,.234,w,.012,.012)
 }
 if(stockFn)stockFn(b,w)
}

// Place a full armour-set mannequin on an octagonal oak & brass showroom plinth.
// Dressed figures face -Z locally, so yaw+PI faces the requested direction (+Z toward door).
function addMannequin(root,b,x,z,yaw,worn,shield){
 b.round('oak',walnut,x,0,z,.42,.08,.42,8)
 b.round('oak',honey,x,.08,z,.36,.06,.36,8)
 b.round('brass',brass,x,.13,z,.37,.014,.37,8)
 b.round('brass',brass,x,.14,z,.026,1.42,.026,10)
 b.round('oak',honey,x,1.54,z,.082,.20,.076,10)
 // Non-forged armour headgear (kettle helm, fur hat, leather cap) sits directly on the head finial.
 const head=worn.head&&armour[worn.head]?.show
 if(head&&!head.shell&&head.hat){
  b.put('hat_'+head.hat,x,1.72,z,yaw,1.08,head.tint??null)
 }
 const suit=armourSet(worn,shield,'m',2)
 suit.ready.then(()=>{
  if(root.userData.gone){
   suit.userData.shown?.geometry.dispose()
   suit.release?.()
   return
  }
  suit.position.set(x,.14,z)
  suit.rotation.y=yaw+PI
  root.add(suit)
 })
}

// Place a real curled-up sleeping cat (makeCat posed in loaf) and register it for gentle breathing.
function addSleepingCat(root,cats,x,y,z,yaw,coatId){
 const cat=makeCat(coatId)
 cat.group.position.set(x,y,z)
 cat.group.rotation.y=yaw
 cat.pose(0,.8,0,{loaf:true},2)
 // Cat body, head and eyes share cached geometries; cat.dispose() owns the tail.
 cat.group.traverse(o=>{if(o.isMesh){o.castShadow=false;if(o.geometry)o.geometry.userData.shared=true}})
 cat.group.release=()=>cat.dispose()
 root.add(cat.group)
 cats.push({cat,phase:coatId*1.3})
}

export function tickShopDressing(room,dt,t){
 const cats=room?.userData?.cats
 if(!cats?.length)return
 for(const o of cats){
  o.cat.pose(t+o.phase,dt,0,{loaf:true},2)
  if(o.cat.mesh.geometry)o.cat.mesh.geometry.userData.shared=true
 }
}

// Lay a woven kilim rug safely above the y=.012 shop floor boards so it never z-fights.
const layRug=(b,x,z,w,d,a=0)=>rug(b,'kilim',x,.026,z,w,d,a)
const layCarpet=(b,x,z,a=0)=>pieceOf(b.at(x,.016,z,a),'carpet')

// A natural cluster of wooden crates, barrels, kegs or sacks topped with trade goods.
function crateCluster(b,items,withBarrel=true){
 b.put('crate',0,0,0,.08,1)
 b.put('crate',-.04,.46,.04,-.12,.84)
 if(withBarrel)b.put('barrel',.64,0,.08,.4,.94)
 else b.put('keg',.60,0,.06,.2,.92)
 for(const [i,[k,dx,dy,dz,rot,sc,tint]] of items.entries()){
  b.put(k,dx,dy,dz,rot??i*.5,sc??1,tint??null)
 }
}

// Warm layered brass ceiling lamps for wide/deep shop halls.
function addShopLamps(b,l){
 const {counters,ceiling}=l.shop,cz=counters[0].z,X=l.w/2,Z=l.d/2,floor=Z-cz
 if(X<4.2||floor<4.0)return
 const spanX=min(2.75,X*.46),midZ=cz+min(2.45,floor*.40)
 for(const sx of sides){
  b.round('brass',brass,sx*spanX,2.58,midZ,.014,ceiling-2.58,.014,7)
  b.lamp(sx*spanX,2.61,midZ,1.08,{glow:1.7})
 }
 if(floor>6.2){
  const frontZ=Z-2.45,frontX=min(2.45,X*.44)
  for(const sx of sides){
   b.round('brass',brass,sx*frontX,2.58,frontZ,.014,ceiling-2.58,.014,7)
   b.lamp(sx*frontX,2.61,frontZ,1.04,{glow:1.6})
  }
 }
}

// --- Per-kind 1900s shop dressing (one shared base for every town & city shop) ---

function dressGun(root,b,l,look){
 const {f,counters,displays,ceiling}=l.shop,o=-f,X=l.w/2,Z=l.d/2,cz=counters[0].z,floor=Z-cz
 const spacious=X>=4.4&&floor>=4.2
 // 1. Stuffed bull moose mounted on the back wall (wide rooms) or high on the opposite side wall
 //    (compact town rooms so its 1.8m antlers never clip the back gun rack or swords).
 const rackX=displays.find(d=>!d.flat&&!d.side)?.x??(-f*min(1.45,X*.46))
 const benchX=f*min(X-1.36,2.14)
 if(X>=4.2){
  const mooseX=abs(benchX-rackX)>2.5?(rackX+f*1.05+benchX-f*.85)/2+f*.18:f*.45
  mooseTrophy(b.at(mooseX,2.04,-Z+.38,0))
 }else{
  mooseTrophy(b.at(o*(X-.30),2.08,(cz+Z)*.5,-o*PI/2))
 }
 // 2. Extra gun racks: outer rear wall bay (with sconce) + vertical standing gun rack.
 if(X>=4.8){
  const outerRackX=-f*(X-1.45)
  if(abs(outerRackX-rackX)>2.15){
   wallGunRack(root,b,outerRackX,-Z+.38,0,['rifle','repeater','scatter','musket'])
   b.lamp(outerRackX,2.82,-Z+.96,.72,{glow:1.45})
   b.beam('brass',brass,[outerRackX,2.78,-Z+.38],[outerRackX,2.83,-Z+.96],.035)
  }
 }
 const standZ=spacious?0:max(cz+1.15,min(Z-1.25,(cz+Z)*.5-.25))
 standingGunRack(root,b,o*(X-.36),standZ,-o*PI/2,['rifle','musket','repeater','scatter'])
 if(Z>=5.4){
  wallGunRack(root,b,o*(X-.40),3.35,-o*PI/2,['repeater','rifle','musket','scatter'])
 }
 // 3. Behind-rail outer rear corners: second gunsmith bench, weapon rack, ammo crates & kegs.
 const rearZ=min(cz-1.15,-Z+1.35)
 if(X>=4.8){
  pieceOf(b.at(f*(X-1.25),0,rearZ,-f*PI/2),'gunsmith')
  pieceOf(b.at(o*(X-1.15),0,rearZ,-o*PI/2),'rack')
  b.put('keg',f*(X-.92),0,-Z+.92,.3,.9)
  b.put('crate',o*(X-1.05),0,-Z+.92,.15,.95)
  b.put('helmet',o*(X-1.05),.46,-Z+.92,.3,1.1)
 }
 // 4. Center kilim rug + customer-hall sporting goods, crates & powder barrels.
 const rugW=min(1.75,X*.55),rugD=min(3.1,max(1.25,floor-1.55))
 const rugZ=floor>=4.4?min(Z-1.85,cz+2.35):(cz+.55+Z-.55)/2
 layRug(b,0,rugZ,rugW,rugD)
 if(floor>6.8)layRug(b,0,Z-2.3,1.72,2.5)
 if(spacious){
  const bayX=min(X-1.45,3.55),bayZ=max(cz+2.05,min(Z-2.25,(cz+Z)*.5-.15))
  // Left/o midground bay: green-baize sporting display table with rifle, lantern & fur hat.
  displayTable(b.at(o*bayX,0,bayZ,-o*PI/2),1.50,.76,0x2b5244)
  tableGun(root,'repeater',o*bayX-.06*o,.83,bayZ-.06,-o*PI/2)
  b.put('lantern',o*bayX+.18*o,.82,bayZ+.48,.2,.88)
  b.put('hat_fur',o*bayX+.16*o,.82,bayZ-.48,.4,.95)
  b.put('crate',o*bayX,.24,bayZ+.10,.1,.42)
  b.put('keg',o*(bayX+.55),0,bayZ+.82,.2,.88)
  b.put('crate',o*(bayX-.05),0,bayZ-.96,.12,.92)
  b.put('pelt',o*(bayX-.05),.44,bayZ-.96,.4,.55)
  // Right/f midground bay: standing blade/shield rack + ammo crates & powder barrels.
  const fBayX=min(X-1.65,3.55)
  pieceOf(b.at(f*fBayX,0,bayZ-.35,-f*PI/2-f*.28),'rack')
  crateCluster(b.at(f*(fBayX+.15),0,bayZ+.85,-f*PI/2),[
   ['quiver',-.18,.86,.02,.4,.85],['backpack',.20,.86,-.04,.3,.88],['keg',.62,.87,.06,.2,.62]
  ],true)
  // Deep railway-town gunsmiths: second front flanking bay + cast-iron stove so the hall feels packed!
  if(Z>=5.4){
   const frontZ=Z-2.25
   potbellyStove(b.at(o*(X-1.22),0,2.55,-o*PI/2+o*.3),ceiling)
   standingGunRack(root,b,o*(bayX+.25),frontZ,-o*PI/2+o*.35,['rifle','scatter','repeater','musket'])
   crateCluster(b.at(f*(X-1.25),0,frontZ,-f*PI/2),[
    ['bedroll',-.16,.86,.04,.3,.82],['lantern',.22,.86,-.05,.4,.88],['pelt',.64,.87,.08,.5,.52]
   ],true)
   b.put('keg',f*(X-2.05),0,frontZ+.45,.4,.86)
  }
  b.put('barrel',o*(X-.92),0,Z-.95,.4,.95)
  b.put('keg',o*(X-1.56),0,Z-.88,.1,.88)
  pieceOf(b.at(f*(X-1.95),0,Z-.92,0),'lamp')
 }else{
  // Compact harbour-town gunsmith: tidy ammo crates, pelt & powder barrel along opposite wall.
  const cx=o*(X-.72)
  b.put('crate',cx,0,Z-.82,.12,.88)
  b.put('pelt',cx,.42,Z-.82,.4,.52)
  if(floor>=3.4)b.put('barrel',cx,0,max(cz+1.05,Z-1.65),.4,.86)
  else b.put('keg',cx,0,cz+1.05,.2,.82)
  if(X>=3.3)b.put('keg',f*(X-.78),0,Z-.82,.3,.82)
 }
 // Countertop trade details (clamped cleanly inside counter width).
 const c=counters[0],edge=min(c.w/2-.38,max(.55,c.w*.35))
 b.put('lantern',c.x-f*edge,.91,c.z,.2,.85)
 if(c.w>=2.8)b.put('hat_felt',c.x-f*(edge-.62),.91,c.z,.5,.95)
}

function dressGeneral(root,b,l,look,cats){
 const {f,counters,side,ceiling}=l.shop,o=-f,X=l.w/2,Z=l.d/2,cz=counters[0].z,floor=Z-cz
 const spacious=X>=4.4&&floor>=4.2,tight=X<3.8
 // 1. Cast-iron potbelly stove with glowing fire + sleeping ginger cat curled on a warm rug!
 const stoveZ=Z>=5.5?2.55:spacious?max(cz+2.15,.05):max(cz+1.25,min(Z-1.45,(cz+Z)*.5-.25))
 const stoveX=o*(tight?X-.82:min(X-1.22,4.35))
 potbellyStove(b.at(stoveX,0,stoveZ,-o*PI/2+(tight?0:o*.35)),ceiling,tight)
 const catX=tight?o*(X-.82):stoveX-o*.82
 const catZ=tight?min(Z-.82,stoveZ+.95):min(Z-.95,stoveZ+.68)
 layRug(b,catX,catZ,tight?.86:1.18,tight?.96:1.38,tight?0:o*.15)
 addSleepingCat(root,cats,catX,.03,catZ,-o*PI/2+.55,4)
 if(!tight&&stoveZ-cz>=1.55)b.put('stool',catX-o*.15,0,stoveZ-.75,.4,1.05)
 // 2. Tall rolling shop ladders against the rear shelves and side dresser.
 shopLadder(b.at(f*.12,0,-Z+1.02,0),2.56,.42)
 if(side.d>=1.6)shopLadder(b.at(f*(X-.98),0,side.z-side.d*.26,-f*PI/2),2.48,.38)
 // 3. Outer back-wall shelving + painted crockery cabinet & apothecary copper still.
 if(X>=5.1){
  const wingW=min(2.2,X-3.85)
  if(wingW>=1.25){
   for(const sx of sides){
    wallShelf(b.at(sx*(X-.4-wingW/2),0,-Z+.68,0),wingW,look,(m,w)=>{
     const goods=sx>0?['jar','loaf','cheese','jug']:['bottle','jar','bowl','lantern']
     for(const [j,y] of [.56,1.04,1.54,2.04].entries()){
      const k=goods[j],sc=min(.36/size(k)[1],.34/size(k)[0])
      for(const u of [-.28,0,.28])m.put(k,u*w,y,0,u*2,sc)
     }
    })
   }
  }
  const rearZ=min(cz-1.1,-Z+1.55)
  pieceOf(b.at(f*(X-1.15),0,rearZ,-f*PI/2),'cabinet')
  pieceOf(b.at(o*(X-1.15),0,rearZ,-o*PI/2),'still')
 }
 // 4. Center kilim runner + brimming 1900s country-store produce tables, barrels & flour sacks!
 const rugW=min(1.75,X*.55),rugD=min(3.1,max(1.25,floor-1.55))
 const rugZ=floor>=4.4?min(Z-1.85,cz+2.35):(cz+.55+Z-.55)/2
 layRug(b,0,rugZ,rugW,rugD)
 if(floor>6.8)layRug(b,0,Z-2.3,1.72,2.5)
 if(spacious){
  const bayX=min(X-1.85,3.55),bayZ=max(cz+2.15,min(Z-2.1,(cz+Z)*.5-.15))
  displayTable(b.at(f*bayX,0,bayZ,-f*PI/2),1.52,.78,0xc9b896)
  b.put('apples',f*bayX,.82,bayZ-.42,.2,.92)
  b.put('cheese',f*bayX+.12*f,.82,bayZ+.02,.6,.98)
  b.put('loaf',f*bayX-.10*f,.82,bayZ+.42,.3,.95)
  b.put('jar',f*bayX+.18*f,.82,bayZ+.38,0,.85)
  b.put('jug',f*bayX-.14*f,.82,bayZ-.14,.4,.90)
  b.put('crate',f*bayX,.24,bayZ+.05,.15,.42)
  b.put('barrel',f*(bayX-.18),0,bayZ+.98,.3,.95)
  b.put('sack',f*(bayX+.38),0,bayZ+1.02,-.4,.94)
  b.put('crate',f*(bayX-.05),0,bayZ-.98,.12,.94)
  b.put('pumpkin',f*(bayX-.05),.44,bayZ-.98,.3,.92)
  const prodZ=Z>=5.5?1.15:min(Z-1.45,1.55)
  crateCluster(b.at(o*(X-.92),0,prodZ,-o*PI/2),[
   ['apples',-.18,.86,.05,.2,.85],['cheese',.22,.86,-.05,.6,.95],['loaf',.64,.87,.08,.3,.95]
  ],true)
  b.put('sack',o*(X-1.22),0,prodZ-.85,.35,.95)
  b.put('sack',o*(X-.82),0,prodZ-.95,-.4,.88)
  if(Z>=5.5){
   const frontZ=Z-2.25
   displayTable(b.at(o*bayX,0,frontZ,-o*PI/2),1.52,.78,0xc9b896)
   b.put('pumpkin',o*bayX,.82,frontZ-.42,.2,.92)
   b.put('cabbage',o*bayX+.12*o,.82,frontZ+.02,.4,.96)
   b.put('carrots',o*bayX-.10*o,.82,frontZ+.40,.9,.96)
   b.put('onions',o*bayX+.15*o,.82,frontZ+.35,.3,.92)
   b.put('candlestick',o*bayX-.15*o,.82,frontZ-.05,0,1.0)
   b.put('barrel',o*(bayX+.55),0,frontZ+.92,.4,.95)
   b.put('sack',o*(bayX-.08),0,frontZ+.96,-.3,.92)
   crateCluster(b.at(f*bayX,0,frontZ,-f*PI/2),[
    ['coil',-.14,.86,.02,.2,.68],['jug',.22,.86,-.04,.3,.95],['apples',.64,.87,.06,.2,.85]
   ],true)
   b.put('sack',f*(bayX+.45),0,frontZ-.88,.4,.92)
   const backSideZ=cz+2.3
   crateCluster(b.at(o*(X-1.02),0,backSideZ,-o*PI/2),[
    ['cabbage',-.16,.86,.04,.3,.92],['carrots',.22,.86,-.04,.7,.92],['jar',.64,.87,.06,.2,.82]
   ],true)
  }
  b.put('barrel',o*(X-.90),0,Z-.92,.2,.95)
  b.put('sack',o*(X-1.50),0,Z-.90,.5,.92)
  b.put('barrel',f*(X-.90),0,Z-.92,.6,.95)
  b.put('crate',f*(X-1.58),0,Z-.95,-.15,.90)
  b.put('cabbage',f*(X-1.58),.42,Z-.95,.3,.95)
 }else{
  // Compact town general store: produce crates, flour sacks & barrel cleanly tucked in corners.
  const fx=f*(X-.78)
  b.put('barrel',fx,0,Z-.85,.3,.88)
  b.put('crate',fx,0,max(cz+1.05,Z-1.65),.1,.86)
  b.put('apples',fx,.42,max(cz+1.05,Z-1.65),.2,.84)
  if(X>=3.2)b.put('sack',f*(X-1.36),0,Z-.85,.5,.86)
  if(stoveZ-cz>=1.55)b.put('sack',o*(X-.78),0,cz+1.05,-.3,.86)
 }
 for(const c of counters){
  const sgn=Math.sign(c.x)||1,off=min(.35,c.w*.22)
  if(c.role===1){
   b.put('cheese',c.x+sgn*off,1.044,c.z+.12,.4,.85)
   b.put('apples',c.x-sgn*off,1.044,c.z-.06,.1,.75)
  }else{
   b.put('candlestick',c.x+sgn*off,1.044,c.z-.12,0,.95)
   b.put('jar',c.x-sgn*off,1.044,c.z+.08,.3,.72)
  }
 }
}

const ARMOUR_SETS=[
 [{head:'lakeguardHead',body:'lakeguardBody',hands:'lakeguardHands',legs:'lakeguardLegs',feet:'lakeguardFeet'},'heater'],
 [{head:'stoveHead',body:'stoveBody',hands:'stoveHands',legs:'stoveLegs',feet:'stoveFeet'},null],
 [{head:'stormHead',body:'stormBody',hands:'stormHands',legs:'stormLegs',feet:'stormFeet'},null],
 [{head:'helm',body:'coat',hands:'plates',legs:'mailLegs',feet:'greaves'},'targe'],
 [{head:'furHat',body:'furCoat',hands:'furMitts',legs:'furLegs',feet:'furBoots'},null]
]

function dressCloth(root,b,l,look,cats){
 const {f,counters,side}=l.shop,o=-f,X=l.w/2,Z=l.d/2,cz=counters[0].z,floor=Z-cz
 const spacious=X>=4.5&&floor>=4.2
 // 1. Full armour-set mannequins on oak & brass showroom pedestals, all facing the customer!
 if(X>=4.5){
  const backMx=max(3.0,X-1.55),backMz=min(cz-1.05,-Z+1.85)
  addMannequin(root,b,-backMx,backMz,.32,...ARMOUR_SETS[0])
  addMannequin(root,b,backMx,backMz,-.32,...ARMOUR_SETS[1])
 }
 const mX=spacious?min(X-1.35,3.55):X-.74
 const mZ1=spacious?max(cz+2.05,min(Z-2.75,(cz+Z)*.5-.45)):max(cz+1.15,min(Z-1.65,(cz+Z)*.5-.25))
 addMannequin(root,b,o*mX,mZ1,-o*.72,...ARMOUR_SETS[2])
 if(X>=3.8){
  addMannequin(root,b,f*min(X-1.35,3.55),mZ1,-f*.72,...ARMOUR_SETS[3])
 }else if(floor>=4.4){
  addMannequin(root,b,o*mX,min(Z-1.25,mZ1+1.55),-o*.78,...ARMOUR_SETS[3])
 }
 if(spacious&&Z>=4.8){
  const mZ2=min(Z-1.85,mZ1+2.15)
  if(mZ2-mZ1>=1.45)addMannequin(root,b,o*(X-1.18),mZ2,-o*.95,...ARMOUR_SETS[4])
 }
 // 2. Towering milliner's hat tree(s) loaded with distinct hats, framed squarely from the door!
 const hatX=spacious?min(X-2.65,2.35):o*(X-.74)
 const hatZ=spacious?min(Z-2.05,mZ1+.85):min(Z-.95,mZ1+1.05)
 if(spacious){
  hatTree(b.at(f*hatX,0,hatZ,-f*.4),['topper','felt','tricorne','straw','tuque'])
  hatTree(b.at(o*hatX,0,hatZ,o*.4),['fur','kettle','peaked','souwester','bonnet'])
 }else{
  hatTree(b.at(hatX,0,hatZ,o*.4),['topper','felt','tricorne','straw','bonnet'])
 }
 const c=counters[0],edge=min(c.w/2-.38,max(.55,c.w*.35))
 b.put('hat_topper',c.x-f*edge,1.045,c.z,.2,.95)
 if(c.w>=2.8)b.put('hat_tricorne',c.x-f*(edge-.62),1.045,c.z,-.3,.95)
 // 3. Weaving loom & leather tanner frame in the far rear corners behind the rails.
 if(X>=4.5){
  pieceOf(b.at(-X+1.08,0,-Z+1.15,.55),'loom')
  pieceOf(b.at(X-1.15,0,-Z+1.15,-.55),'tanner')
 }
 // 4. Raised woven showroom carpets (zero floor z-fighting!), draped cloth tables, cheval mirror & settee.
 if(floor>=3.6){
  layCarpet(b,0,floor>=4.4?min(Z-2.05,cz+2.35):(cz+.55+Z-.55)/2)
  if(floor>6.6)layCarpet(b,0,Z-2.35)
 }else{
  layRug(b,0,(cz+.55+Z-.55)/2,min(1.65,X*.55),max(1.2,floor-1.5))
 }
 const dyes=[0x8c2e32,0x2b4866,0x345e45,0xc2933a,0xd8cbb0]
 if(spacious){
  const seatZ=min(Z-2.15,max(cz+2.05,side.z-side.d/2-.95))
  if(seatZ>cz+1.4){
   pieceOf(b.at(f*(X-1.05),0,seatZ,-f*PI/2),'settee')
   chevalMirror(b.at(f*(X-.92),0,seatZ-1.25,-f*PI/2-.25))
  }else{
   chevalMirror(b.at(o*(X-.92),0,max(cz+1.7,mZ1-1.35),-o*PI/2+.3))
  }
  const boltTableZ=Z>=5.4?Z-2.35:cz+1.65
  displayTable(b.at(o*(X-1.15),0,boltTableZ,-o*PI/2),1.48,.74,0x2b4866)
  for(let i=0;i<4;i++)b.put('bolts',o*(X-1.15),.82,boltTableZ+(i-1.5)*.34,.25*i,.60,dyes[i%5])
  b.put('hat_bonnet',o*(X-1.15),.98,boltTableZ-.18,.3,.95)
  pieceOf(b.at(f*(X-1.15),0,Z-1.25,-f*PI/2),'chest')
  for(let i=0;i<3;i++)b.put('bolts',f*(X-1.15),.62+i*.16,Z-1.25+(i-1)*.22,.2*i,.58,dyes[i])
  b.put('crate',o*(X-1.05),0,Z-1.25,.15,.92)
  b.put('bolts',o*(X-1.05),.43,Z-1.25,.4,.62,dyes[3])
  b.put('pelt',o*(X-1.05),.64,Z-1.25,-.2,.48)
  pieceOf(b.at(f*(X-2.05),0,Z-.88,0),'lamp')
  pieceOf(b.at(o*(X-2.05),0,Z-.88,0),'candles')
 }else{
  // Compact outfitter: cheval mirror & folded dyed cloth bolts neatly tucked along the wall.
  if(mZ1-cz>=1.55)chevalMirror(b.at(o*(X-.74),0,cz+1.05,-o*PI/2+.25))
  const bx=f*(X-.74)
  b.put('crate',bx,0,Z-.82,.1,.84)
  b.put('bolts',bx,.40,Z-.82,.3,.56,dyes[0])
  b.put('bolts',bx,.54,Z-.82,-.2,.52,dyes[1])
 }
 // Cozy calico cat curled up sleeping on a kilim rug right beside the hat tree!
 const catX=spacious?f*(hatX-.48):o*(X-.78)
 const catZ=spacious?min(Z-1.55,hatZ+.48):max(cz+.95,mZ1-.95)
 layRug(b,catX,catZ,spacious?.98:.82,spacious?1.12:.92,spacious?f*.15:0)
 addSleepingCat(root,cats,catX,.03,catZ,-(spacious?f:o)*PI/2+.35,2)
}

function dressHardware(root,b,l,look){
 const {f,counters,side,ceiling}=l.shop,o=-f,X=l.w/2,Z=l.d/2,cz=counters[0].z,floor=Z-cz
 const spacious=X>=4.4&&floor>=4.2,tight=X<3.8
 // 1. Cast-iron workshop stove with glowing fire & stovepipe (clear of windows).
 const stoveZ=Z>=5.5?2.55:spacious?max(cz+2.15,.05):max(cz+1.25,min(Z-1.35,(cz+Z)*.5-.2))
 const stoveX=o*(tight?X-.82:min(X-1.22,4.35))
 potbellyStove(b.at(stoveX,0,stoveZ,-o*PI/2+(tight?0:o*.3)),ceiling,tight)
 // 2. Tall leaning shop ladders against back tool wall & side shelving.
 shopLadder(b.at(f*min(2.55,X-.95),0,-Z+1.02,0),2.56,.42)
 if(side.d>=1.6)shopLadder(b.at(f*(X-.98),0,side.z-side.d*.28,-f*PI/2),2.48,.38)
 // 3. Packed back-wall tool boards on both outer wings + toolmaker's bench & anvil behind rails.
 if(X>=4.8){
  for(const sx of sides){
   const wx=sx*(X-1.45)
   b.box('oak',soot,wx,1.88,-Z+.44,2.1,.18,.08)
   b.box('oak',oak,wx,1.22,-Z+.44,2.1,.12,.06)
   const tools=sx>0?['axe','saw','hammer','hatchet','spade']:['pick','axe','hammer','saw','spade']
   for(const [j,tk] of tools.entries()){
    const tx=wx+(j-2)*.38
    b.put(tk,tx,tk==='spade'||tk==='pick'?1.06:1.38,-Z+.54,0,tk==='saw'?1.0:.92)
    b.round('brass',brass,tx,1.94,-Z+.51,.02,.03,.02,6)
   }
  }
  const rearZ=min(cz-1.15,-Z+1.45)
  pieceOf(b.at(f*(X-1.25),0,rearZ,-f*PI/2),'bench')
  b.round('oak',walnut,o*(X-1.25),0,rearZ,.32,.46,.32,10)
  b.put('anvil',o*(X-1.25),.46,rearZ,.3,.85)
  b.put('woodpile',o*(X-1.12),0,-Z+1.05,.2,.75)
  b.put('barrel',f*(X-.98),0,-Z+1.02,.1,.92)
 }
 // 4. Midground & foreground hardware workbenches, nail kegs, tar barrels, rope coils & crates!
 if(spacious){
  const bayX=min(X-1.85,3.55),bayZ=max(cz+2.15,min(Z-2.15,(cz+Z)*.5-.15))
  pieceOf(b.at(f*bayX,0,bayZ,-f*PI/2),'table')
  b.put('lantern',f*bayX+.18*f,.845,bayZ+.48,.2,.92)
  b.put('barrel',f*(bayX-.15),0,bayZ+.98,.3,.95)
  b.put('coil',f*(bayX-.15),.87,bayZ+.98,.4,.72)
  b.put('keg',f*(bayX+.42),0,bayZ+.92,.1,.90)
  b.put('crate',f*(bayX-.05),0,bayZ-.96,.15,.94)
  b.put('bucket',f*(bayX-.05),.44,bayZ-.96,.3,.78)
  const oTblZ=Z>=5.5?Z-2.25:min(Z-1.45,stoveZ+1.65)
  displayTable(b.at(o*bayX,0,oTblZ,-o*PI/2),1.48,.74)
  b.put('hatchet',o*bayX,.815,oTblZ-.38,.6,1.05)
  b.put('shiplamp',o*bayX+.14*o,.815,oTblZ+.08,.2,.95)
  b.put('jug',o*bayX-.14*o,.815,oTblZ+.44,.4,.95)
  b.put('coil',o*bayX,.815,oTblZ-.05,.3,.65)
  b.put('crate',o*bayX,.24,oTblZ+.08,.1,.42)
  b.put('barrel',o*(bayX+.48),0,oTblZ+.92,.5,.95)
  b.put('keg',o*(bayX-.15),0,oTblZ+.94,.2,.90)
  if(Z>=5.5){
   const frontZ=Z-2.25
   crateCluster(b.at(f*bayX,0,frontZ,-f*PI/2),[
    ['coil',-.14,.86,.02,.2,.68],['hammer',.22,.86,-.04,1.2,1.1],['lantern',.64,.87,.05,.3,.92]
   ],true)
   b.put('woodpile',f*(bayX+.55),0,frontZ-.92,.2,.76)
   b.put('ladder',o*(X-.68),0,cz+2.5,-o*PI/2,1.18)
   b.put('crate',o*(X-1.05),0,cz+3.2,.1,.95)
   b.put('bucket',o*(X-1.05),.44,cz+3.2,.4,.82)
  }
  b.put('keg',o*(X-.86),0,Z-.95,.3,.94)
  b.put('barrel',o*(X-1.56),0,Z-.95,.5,.95)
  b.put('coil',o*(X-1.56),.87,Z-.95,.2,.72)
  b.put('woodpile',f*(X-1.72),0,Z-.92,.1,.72)
  b.put('bucket',f*(X-1.05),0,Z-.98,.4,.85)
 }else{
  // Compact town hardware: barrel, rope coil, nail keg & tool crate along corners.
  b.put('barrel',o*(X-.74),0,Z-.85,.4,.88)
  b.put('coil',o*(X-.74),.82,Z-.85,.2,.66)
  b.put('crate',f*(X-.74),0,Z-.85,.1,.86)
  b.put('bucket',f*(X-.74),.42,Z-.85,.3,.72)
 }
 const c=counters[0],edge=min(c.w/2-.42,max(.5,c.w*.32))
 b.put('lantern',c.x+f*edge,1.044,c.z,.2,.88)
 b.put('coil',c.x-f*edge,1.044,c.z,.4,.55)
}

export function dressShop(root,b,l,look){
 const cats=[]
 addShopLamps(b,l)
 const kind=l.shop.kind
 if(kind==='gun')dressGun(root,b,l,look)
 else if(kind==='general')dressGeneral(root,b,l,look,cats)
 else if(kind==='cloth')dressCloth(root,b,l,look,cats)
 else if(kind==='hardware')dressHardware(root,b,l,look)
 root.userData.cats=cats
}
