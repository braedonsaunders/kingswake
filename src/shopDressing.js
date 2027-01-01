import {emblem} from './portsIronwork.js'
import * as T from 'three'
import {sides,oak,soot,honey,brass} from './portsMason.js'
import {lathe} from './timbers.js'
import {rug} from './prints.js'
import {rushes,cookfire,fittings} from './peoples/fittings.js'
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
const DYES=[0x8c2e32,0x2b4866,0x345e45,0xc2933a,0xd8cbb0]

// --- Shared shop furniture & prop builders ---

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
  if(i)b.tube('brass',brass,[[0,y-.10,0],[x*.75,y-.03,z*.75],[x,y-.01,z]],.011,6)
  const sc=min(.96,.38/size(name)[0])
  b.put(name,x,y,z,yaw,sc)
 }
}

// Iron belly in a local stone surround.
function potbellyStove(b,ceiling,tight,stone){
 const hw=tight?.88:1.08
 b.box('stone',stone,0,0,0,hw,.065,hw)
 b.box('stone',0x7e7669,0,.065,0,hw-.1,.025,hw-.1)
 for(const f of sides)for(let i=0;i<6;i++)
  b.box('rock',stone,f*(hw/2-.07),.09+i*.204,-.1,.14,.2,.63+.057*sin(i*2+f))
 b.box('rock',stone,0,.083,-.38,hw,1.22,.12)
 b.box('oak',b.style.rim,0,1.31,-.35,hw+.1,.14,.25)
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

function loom(b){
 for(const f of sides){
  b.box('oak',walnut,f*.42,0,0,.09,1.85,.12)
  b.beam('oak',oak,[f*.42,0,-.3],[f*.42,.8,0],.062)
 }
 for(const y of [.42,1.06,1.72])b.box('oak',honey,0,y,0,1.01,.068,.08)
 for(let i=0;i<15;i++){
  const x=(i-7)*.05
  b.box('oak',0xc5ad7b,x,.22,.054,.013,1.56,.013)
  b.facets('oak',walnut,x,.19,.054,.023,.08,.016,5)
  b.panel('canvas',i%5===1?0xc19863:0x6c3831,x,.96+.024*sin(i),.064,.05,.802)
 }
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
function wallGunRack(root,b,x,z,yaw,gunsList,tier){
 const m=b.at(x,0,z,yaw)
 m.box('oak',soot,0,.98,.055,2.08,1.62,.08)
 m.box('canvas',0x3d5444,0,1.03,.10,1.98,1.52,.02)
 for(const j of sides)m.box('oak',honey,j*.95,.98,.125,.055,1.60,.065)
 const holder=new T.Group()
 holder.position.set(x,0,z);holder.rotation.y=yaw
 for(const [i,k] of gunsList.entries()){
  const y=1.22+i*.36
  const {group}=firearm(k,{far:true,tier}),[lo,hi]=cast[k].box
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
function standingGunRack(root,b,x,z,yaw,gunsList,tier){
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
  const {group}=firearm(k,{far:true,tier}),[lo]=cast[k].box
  group.rotation.set(PI/2,0,0,'YXZ')
  group.position.set(gx,.13-lo[2],.20)
  group.traverse(o=>o.castShadow=false)
  holder.add(group)
 }
 root.add(holder)
}

// Lay a real firearm flat on a baize-draped display table.
function tableGun(root,k,x,y,z,yaw,tier){
 const {group}=firearm(k,{far:true,tier}),[lo,hi]=cast[k].box
 const mid=(hi[2]+lo[2])/2
 const holder=new T.Group()
 holder.position.set(x,y,z);holder.rotation.y=yaw
 group.rotation.set(0,-PI/2,-PI/2,'YXZ')
 group.position.set(mid,hi[0],0)
 group.traverse(o=>o.castShadow=false)
 holder.add(group)
 root.add(holder)
}

// An extra tall shop shelving unit stocked with four rows of goods.
function wallShelf(b,w,look,goods){
 const n=max(3,round(w/.44))
 for(let j=0;j<n;j++)b.box('oak',look.shelf,(j+.5-n/2)*w/n,.04,-.18,w/n-.005,2.54,.08)
 for(const f of sides)b.box('oak',oak,f*(w/2-.04),.04,0,.09,2.57,.45)
 for(const y of [.56,1.04,1.54,2.04,2.61]){
  b.box('oak',honey,0,y-.065,0,w,.065,.46)
  b.box('brass',brass,0,y-.054,.234,w,.012,.012)
 }
 for(const [j,y] of [.56,1.04,1.54,2.04].entries()){
  const k=goods[j],sc=min(.36/size(k)[1],.34/size(k)[0])
  for(const u of [-.28,0,.28])b.put(k,u*w,y,0,u*2,sc)
 }
}

// Wall-mounted oak tool rack holding five hand tools on brass pegs.
function toolBoard(b,tools){
 b.box('oak',soot,0,1.88,0,2.1,.18,.08)
 b.box('oak',oak,0,1.22,0,2.1,.12,.06)
 for(const [j,tk] of tools.entries()){
  const tx=(j-2)*.38
  b.put(tk,tx,tk==='spade'||tk==='pick'?1.06:1.38,.10,0,tk==='saw'?1.0:.92)
  b.round('brass',brass,tx,1.94,.07,.02,.03,.02,6)
 }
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

// --- Shop kinds as data on the shared furniture ---
// Every shop in every town and city inherits this single table; a kind declares
// its traits and fixtures and the shared layout engine seats them to the room.
const ARMOUR_SETS=[
 [{head:'lakeguardHead',body:'lakeguardBody',hands:'lakeguardHands',legs:'lakeguardLegs',feet:'lakeguardFeet'},'heater'],
 [{head:'stoveHead',body:'stoveBody',hands:'stoveHands',legs:'stoveLegs',feet:'stoveFeet'},null],
 [{head:'stormHead',body:'stormBody',hands:'stormHands',legs:'stormLegs',feet:'stormFeet'},null],
 [{head:'helm',body:'coat',hands:'plates',legs:'mailLegs',feet:'greaves'},'targe'],
 [{head:'furHat',body:'furCoat',hands:'furMitts',legs:'furLegs',feet:'furBoots'},null]
]

export const SHOP_KINDS={
 gun:{
  minX:4.4,deepZ:5.4,bayInset:1.45,floorCover:'rug',
  moose:true,
  stove:{deepOnly:true,yawOff:.3},
  gunRacks:{
   outer:['rifle','repeater','scatter','musket'],
   stand:['rifle','musket','repeater','scatter'],
   deepWall:['repeater','rifle','musket','scatter'],
   deepStand:['rifle','scatter','repeater','musket']
  },
  wings:{
   minX:4.8,back:'gunRack',rearZ:1.35,fPiece:'gunsmith',oPiece:'rack',
   props:[
    ['keg','f',.92,0,.92,.3,.9],
    ['crate','o',1.05,0,.92,.15,.95],
    ['helmet','o',1.05,.46,.92,.3,1.1]
   ]
  },
  bays:[
   {kind:'table',side:'o',w:1.50,d:.76,cloth:0x2b5244,gun:['repeater',-.06,.83,-.06],
    top:[['lantern',.18,.82,.48,.2,.88],['hat_fur',.16,.82,-.48,.4,.95],['crate',0,.24,.10,.1,.42]],
    around:[['keg',.55,0,.82,.2,.88],['crate',-.05,0,-.96,.12,.92],['pelt',-.05,.44,-.96,.4,.55]]},
   {kind:'piece',side:'f',inset:1.65,dz:-.35,yawOff:-.28,piece:'rack'},
   {kind:'cluster',side:'f',inset:1.50,dz:.85,barrel:true,
    items:[['quiver',-.18,.86,.02,.4,.85],['backpack',.20,.86,-.04,.3,.88],['keg',.62,.87,.06,.2,.62]]},
   {kind:'standingRack',side:'o',deep:true,z:'front',dx:.25,yawOff:.35},
   {kind:'cluster',side:'f',deep:true,z:'front',wall:1.25,barrel:true,
    items:[['bedroll',-.16,.86,.04,.3,.82],['lantern',.22,.86,-.05,.4,.88],['pelt',.64,.87,.08,.5,.52]],
    around:[['keg',.80,0,.45,.4,.86]]}
  ],
  corners:[
   ['barrel','o',.92,0,.95,.4,.95],
   ['keg','o',1.56,0,.88,.1,.88],
   ['piece:candles','f',1.95,0,.92,0]
  ],
  compact:[
   {put:['crate','o',.72,0,'front',.82,.12,.88]},
   {put:['pelt','o',.72,.42,'front',.82,.4,.52]},
   {minFloor:3.4,put:['barrel','o',.72,0,'mid',1.65,.4,.86]},
   {maxFloor:3.4,put:['keg','o',.72,0,'back',1.05,.2,.82]},
   {minX:3.3,put:['keg','f',.78,0,'front',.82,.3,.82]}
  ],
  counterTop:{edge:[['lantern',.91,.2,.85],['hat_coif',.91,.5,.95]],edgeOff:.38,edgeScale:.35,edgeMin:.55,side:-1}
 },

 general:{
  minX:4.4,deepZ:5.5,bayInset:1.85,floorCover:'rug',
  stove:{yawOff:.35,compactEnd:1.45,compactBias:-.25,cat:{coat:4,stool:true}},
  ladders:{backX:.12,sideOff:.26},
  wings:{
   minX:5.1,back:'shelf',rearZ:1.55,fPiece:'cabinet',oPiece:'chest',
   shelfGoods:[['jar','loaf','cheese','jug'],['jug','jar','bowl','candlestick']]
  },
  bays:[
   {kind:'table',side:'f',w:1.52,d:.78,cloth:0xc9b896,
    top:[['apples',0,.82,-.42,.2,.92],['cheese',.12,.82,.02,.6,.98],['loaf',-.10,.82,.42,.3,.95],
     ['jar',.18,.82,.38,0,.85],['jug',-.14,.82,-.14,.4,.90],['crate',0,.24,.05,.15,.42]],
    around:[['barrel',-.18,0,.98,.3,.95],['sack',.38,0,1.02,-.4,.94],['crate',-.05,0,-.98,.12,.94],['pumpkin',-.05,.44,-.98,.3,.92]]},
   {kind:'cluster',side:'o',wall:.92,z:'prod',barrel:true,
    items:[['apples',-.18,.86,.05,.2,.85],['cheese',.22,.86,-.05,.6,.95],['loaf',.64,.87,.08,.3,.95]],
    around:[['sack',.30,0,-.85,.35,.95],['sack',-.10,0,-.95,-.4,.88]]},
   {kind:'table',side:'o',deep:true,z:'front',w:1.52,d:.78,cloth:0xc9b896,
    top:[['pumpkin',0,.82,-.42,.2,.92],['cabbage',.12,.82,.02,.4,.96],['carrots',-.10,.82,.40,.9,.96],
     ['onions',.15,.82,.35,.3,.92],['candlestick',-.15,.82,-.05,0,1.0]],
    around:[['barrel',.55,0,.92,.4,.95],['sack',-.08,0,.96,-.3,.92]]},
   {kind:'cluster',side:'f',deep:true,z:'front',barrel:true,
    items:[['coil',-.14,.86,.02,.2,.68],['jug',.22,.86,-.04,.3,.95],['apples',.64,.87,.06,.2,.85]],
    around:[['sack',.45,0,-.88,.4,.92]]},
   {kind:'cluster',side:'o',deep:true,wall:1.02,z:'backSide',barrel:true,
    items:[['cabbage',-.16,.86,.04,.3,.92],['carrots',.22,.86,-.04,.7,.92],['jar',.64,.87,.06,.2,.82]]}
  ],
  corners:[
   ['barrel','o',.90,0,.92,.2,.95],
   ['sack','o',1.50,0,.90,.5,.92],
   ['barrel','f',.90,0,.92,.6,.95],
   ['crate','f',1.58,0,.95,-.15,.90],
   ['cabbage','f',1.58,.42,.95,.3,.95]
  ],
  compact:[
   {put:['barrel','f',.78,0,'front',.85,.3,.88]},
   {put:['crate','f',.78,0,'mid',1.65,.1,.86]},
   {put:['apples','f',.78,.42,'mid',1.65,.2,.84]},
   {minX:3.2,put:['sack','f',1.36,0,'front',.85,.5,.86]},
   {minStoveGap:1.55,put:['sack','o',.78,0,'back',1.05,-.3,.86]}
  ],
  counterTop:{byRole:{
   1:[['cheese',1,1.044,.12,.4,.85],['apples',-1,1.044,-.06,.1,.75]],
   0:[['candlestick',1,1.044,-.12,0,.95],['jar',-1,1.044,.08,.3,.72]]
  }}
 },

 cloth:{
  minX:4.5,deepZ:5.4,bayInset:1.15,floorCover:'carpet',
  mannequins:ARMOUR_SETS,
  hatTrees:{
   spacious:[['fur','circlet','coif','straw','nasal'],['fur','kettle','circlet','straw','coif']],
   compact:['fur','kettle','nasal','straw','coif'],
   cat:{coat:2}
  },
  wings:{minX:4.5,cornerRear:['loom','tanner']},
  bays:[
   {kind:'fitting'},
   {kind:'table',side:'o',wall:1.15,z:'bolt',w:1.48,d:.74,cloth:0x2b4866,
    top:[['bolts',0,.82,-.51,0,.60,DYES[0]],['bolts',0,.82,-.17,.25,.60,DYES[1]],
     ['bolts',0,.82,.17,.50,.60,DYES[2]],['bolts',0,.82,.51,.75,.60,DYES[3]],
     ['hat_coif',0,.98,-.18,.3,.95]]}
  ],
  corners:[
   ['piece:chest','f',1.15,0,1.25,'inward'],
   ['bolts','f',1.15,.62,1.47,0,.58,DYES[0]],
   ['bolts','f',1.15,.78,1.25,.2,.58,DYES[1]],
   ['bolts','f',1.15,.94,1.03,.4,.58,DYES[2]],
   ['crate','o',1.05,0,1.25,.15,.92],
   ['bolts','o',1.05,.43,1.25,.4,.62,DYES[3]],
   ['pelt','o',1.05,.64,1.25,-.2,.48],
   ['piece:candles','f',2.05,0,.88,0],
   ['piece:candles','o',2.05,0,.88,0]
  ],
  compact:[
   {loom:true},
   {put:['crate','f',.74,0,'front',.82,.1,.84]},
   {put:['bolts','f',.74,.40,'front',.82,.3,.56,DYES[0]]},
   {put:['bolts','f',.74,.54,'front',.82,-.2,.52,DYES[1]]}
  ],
  counterTop:{edge:[['hat_fur',1.045,.2,.95],['hat_nasal',1.045,-.3,.95]],edgeOff:.38,edgeScale:.35,edgeMin:.55,side:-1}
 },

 hardware:{
  minX:4.4,deepZ:5.5,bayInset:1.85,floorCover:null,
  stove:{yawOff:.3,compactEnd:1.35,compactBias:-.2},
  ladders:{backX:2.55,clampBack:true,sideOff:.28},
  wings:{
   minX:4.8,back:'toolBoard',rearZ:1.45,fPiece:'bench',anvil:true,
   tools:[['axe','saw','hammer','hatchet','spade'],['pick','axe','hammer','saw','spade']],
   props:[
    ['woodpile','o',1.12,0,1.05,.2,.75],
    ['barrel','f',.98,0,1.02,.1,.92]
   ]
  },
  bays:[
   {kind:'piece',side:'f',piece:'table',
    around:[['lantern',.18,.845,.48,.2,.92],['barrel',-.15,0,.98,.3,.95],['coil',-.15,.87,.98,.4,.72],
     ['keg',.42,0,.92,.1,.90],['crate',-.05,0,-.96,.15,.94],['bucket',-.05,.44,-.96,.3,.78]]},
   {kind:'table',side:'o',z:'oTbl',w:1.48,d:.74,
    top:[['hatchet',0,.815,-.38,.6,1.05],['candlestick',.14,.815,.08,.2,.95],['jug',-.14,.815,.44,.4,.95],
     ['coil',0,.815,-.05,.3,.65],['crate',0,.24,.08,.1,.42]],
    around:[['barrel',.48,0,.92,.5,.95],['keg',-.15,0,.94,.2,.90]]},
   {kind:'cluster',side:'f',deep:true,z:'front',barrel:true,
    items:[['coil',-.14,.86,.02,.2,.68],['hammer',.22,.86,-.04,1.2,1.1],['lantern',.64,.87,.05,.3,.92]],
    around:[['woodpile',.55,0,-.92,.2,.76]]},
   {kind:'props',side:'o',deep:true,items:[
    ['ladder',.68,0,'cz+2.5','inward',1.18],
    ['crate',1.05,0,'cz+3.2',.1,.95],
    ['bucket',1.05,.44,'cz+3.2',.4,.82]
   ]}
  ],
  corners:[
   ['keg','o',.86,0,.95,.3,.94],
   ['barrel','o',1.56,0,.95,.5,.95],
   ['coil','o',1.56,.87,.95,.2,.72],
   ['woodpile','f',1.72,0,.92,.1,.72],
   ['bucket','f',1.05,0,.98,.4,.85]
  ],
  compact:[
   {put:['barrel','o',.74,0,'front',.85,.4,.88]},
   {put:['coil','o',.74,.82,'front',.85,.2,.66]},
   {put:['crate','f',.74,0,'front',.85,.1,.86]},
   {put:['bucket','f',.74,.42,'front',.85,.3,.72]}
  ],
  counterTop:{pair:[['lantern',1,1.044,.2,.88],['coil',-1,1.044,.4,.55]],edgeOff:.42,edgeScale:.32,edgeMin:.5}
 }
}

// --- Unified data-driven shop layout interpreter ---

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

// In a narrow street the shop loses the display tables along the aisle.
// Keep the stock on two galleries over the front shutters, above head height.
const gallery={
 general:[['goblet','books','lantern','bottle','vase'],['cabbage','pitcher','pumpkin','keg','mug']],
 gun:[['backpack','helmet','shield','hat_fur','axe'],['hammer','anvil','sabre','warhammer','hatchet']],
 cloth:[['hat_circlet','hat_coif','pelt','hat_kettle','chest'],['bucket','hat_straw','hat_nasal','tub','bolts']],
 hardware:[['plane','saw','hammer','pick','hatchet'],['vice','coil','tub','bucket','lantern']]
}
// The same bays and shutters as the general store. Each counter has one
// large piece of working equipment and a sample on the customer's side.
const workshops={
 fletcher:['quiver','glove','quiver','eagle','torch','hat_felt',0x33412c],
 market:['scale','trout','ham','perch','fishbasket','pike',0x2c655e],
 stable:['horse','glove','hay','bucket','sack','handbasket',0x974b25],
 tanner:['hatchet','pelt','glove','hat_fur','bolts','pelt',0x753825],
 baker:['pie','pan','loaf','cheese','grain','jug',0x993d22],
 chandler:['helm','coil','anchor','shiplamp','deadeye','block',0x274663],
 charts:['compass','books','scrolls','tomes','bottle','binnacle',0x234755],
 jeweller:['scale','chalice','goblet','hat_circlet','beaker','gold',0x742840],
 healer:['herbs','pitcher','flowers','jar','bottle','bowl',0x355336]
}
for(const [kind,[tool,sample,a,c,d,e,cloth]] of Object.entries(workshops)){
 gallery[kind]=[[a,c,d,e],[e,d,c,a]]
 SHOP_KINDS[kind]={
  minX:4.4,deepZ:5.5,bayInset:1.89,floorCover:kind==='jeweller'?'carpet':'rug',
  stove:kind==='baker'?{yawOff:.32,cat:{coat:3}}:null,
  wings:{minX:5.1,back:'shelf',shelfGoods:gallery[kind],rearZ:1.48,fPiece:'chest',oPiece:'cabinet'},
  bays:[{kind:'table',side:'f',w:1.58,d:.8,cloth,top:[[a,0,.82,-.49,.2,.6],[c,0,.82,.04,.2,.62],[d,0,.82,.5,.1,.7]]}],
  corners:[['barrel','o',.87,0,.94,.25,.92],['crate','f',.92,0,.87,0,.9]],
  compact:[{put:['crate','f',.79,0,'front',.79,.12,.8]},{put:[e,'f',.79,.39,'front',.79,.1,.55]}],
  counterTop:{}
 }
}
function samples(b,s){
 const [tool,sample,a,c,d,e,cloth]=workshops[s.kind],{x,z,w}=s.counters[0]
 const apron=b.at(x,0,z),width=min(.85,w*.18)
 for(const f of sides){
  const u=f*w*.245,m=apron.at(u,0,0)
  m.box('canvas',cloth,0,.15,.47,width,.88,.03)
  m.box('canvas',cloth,0,1.04,0,width,.012,.86)
  for(const j of sides){
   m.box('brass',brass,j*(width/2-.043),.17,.489,.018,.85,.008)
   m.box('brass',brass,0,.19+.05*j,.489,width-.07,.014,.008)
  }
  emblem(m.at(0,.64,.49),s.kind)
  const goods=f===1?[a,c,d]:[e,sample,tool]
  for(const [i,k] of goods.entries()){
   const [dx,dy,dz]=size(k),sc=min(.4/dx,.55/dy,.36/dz,1.35)
   m.put(k,(i-1)*w*.088,1.052,i%2?-.16:.13,.12*(i-1),sc)
  }
 }
 for(const f of sides){
  const u=f*(w/2-.28)
  apron.put('candlestick',u,1.044,.05,.2,.95)
 }
}
function shutterStock(b,l,look){
 const {shop,w,d}=l,start=shop.door/2+.27,span=w/2-.53-start
 for(const f of sides){
  const m=b.at(f*(start+span/2),2.26,d/2-.37,PI),stock=gallery[shop.kind][f>0?0:1]
  m.box('oak',look.shelf,0,0,.19,span,.073,.38)
  m.box('brass',brass,0,.017,.383,span,.016,.01)
  for(const j of sides){
   const x=j*(span/2-.075)
   m.beam('oak',look.cap,[x,-.19,0],[x,.01,.34],.073)
   m.box('oak',look.cap,x,-.23,0,.098,.32,.064)
  }
  for(const [i,name] of stock.entries()){
   const [dx,dy,dz]=size(name),scale=min(1,(span/stock.length-.025)/dx,.35/dz,(shop.ceiling-2.56)/dy)
   m.put(name,span*((i+.5)/stock.length-.5),.073,.19,0,scale)
  }
 }
}

function dressFromSpec(root,b,l,look,spec,cats){
 const stockTier=max(8,l.shop.tier)
 const {f,counters,displays,side,ceiling}=l.shop,o=-f,X=l.w/2,Z=l.d/2,cz=counters[0].z,floor=Z-cz
 const spacious=X>=spec.minX&&floor>=4.2,tight=X<3.8,deep=Z>=spec.deepZ
 const sgnOf=s=>s==='f'?f:o
 const rackX=displays.find(d=>!d.flat&&!d.side)?.x??(-f*min(1.45,X*.46))

 if(!spacious)shutterStock(b,l,look)

 // 1. Moose trophy (wide rooms on back wall, compact rooms on opposite wall so antlers stay clear).
 if(spec.moose){
  const benchX=f*min(X-1.36,2.14)
  if(X>=4.2){
   const mooseX=abs(benchX-rackX)>2.5?(rackX+f*1.05+benchX-f*.85)/2+f*.18:f*.45
   mooseTrophy(b.at(mooseX,2.04,-Z+.38,0))
  }else mooseTrophy(b.at(o*(X-.30),2.08,(cz+Z)*.5,-o*PI/2))
 }

 // 2. A hearth on the outer wall, with room for the cat.
 let stoveZ=null
 if(spec.stove){
  const st=spec.stove
  if(!st.deepOnly){
   stoveZ=Z>=5.5?2.55:spacious?max(cz+2.15,.05):max(cz+1.25,min(Z-(st.compactEnd??1.45),(cz+Z)*.5+(st.compactBias??-.25)))
   const stoveX=o*(tight?X-.82:min(X-1.22,4.35))
   const fire=b.at(stoveX,0,stoveZ,-o*PI/2+(tight?0:o*st.yawOff))
   if(l.shop.kind==='general'||look.style.id==='dwarf')potbellyStove(fire,ceiling,tight,look.stoneColour)
   else cookfire(fire,ceiling,tight?.88:1.08,look.stoneColour)
   if(st.cat){
    const catX=tight?o*(X-.82):stoveX-o*.82
    const catZ=tight?min(Z-.82,stoveZ+.95):min(Z-.95,stoveZ+.68)
    layRug(b,catX,catZ,tight?.86:1.18,tight?.96:1.38,tight?0:o*.15)
    addSleepingCat(root,cats,catX,.03,catZ,-o*PI/2+.55,st.cat.coat)
    if(st.cat.stool&&!tight&&stoveZ-cz>=1.55)b.put('stool',catX-o*.15,0,stoveZ-.75,.4,1.05)
   }
  }else if(spacious&&deep){
   stoveZ=2.55
   potbellyStove(b.at(o*(X-1.22),0,stoveZ,-o*PI/2+o*st.yawOff),ceiling,false,look.stoneColour)
  }
 }

 // 3. Tall rolling shop ladders against back wall & side dresser.
 if(spec.ladders){
  const bx=spec.ladders.clampBack?f*min(spec.ladders.backX,X-.95):f*spec.ladders.backX
  shopLadder(b.at(bx,0,-Z+1.02,0),2.56,.42)
  if(side.d>=1.6)shopLadder(b.at(f*(X-.98),0,side.z-side.d*spec.ladders.sideOff,-f*PI/2),2.48,.38)
 }

 // 4. Standing & side-wall gun racks.
 if(spec.gunRacks){
  const standZ=spacious?0:max(cz+1.15,min(Z-1.25,(cz+Z)*.5-.25))
  standingGunRack(root,b,o*(X-.36),standZ,-o*PI/2,spec.gunRacks.stand,stockTier)
  if(deep)wallGunRack(root,b,o*(X-.40),3.35,-o*PI/2,spec.gunRacks.deepWall,stockTier)
 }

 // 5. Armour-set mannequins on oak & brass pedestals.
 let mZ1=0
 if(spec.mannequins){
  const sets=spec.mannequins
  if(X>=4.5){
   const backMx=max(3.0,X-1.55),backMz=min(cz-1.05,-Z+1.85)
   addMannequin(root,b,-backMx,backMz,.32,...sets[0])
   addMannequin(root,b,backMx,backMz,-.32,...sets[1])
  }
  const mX=spacious?min(X-1.35,3.55):X-.74
  mZ1=spacious?max(cz+2.05,min(Z-2.75,(cz+Z)*.5-.45)):max(cz+1.15,min(Z-1.65,(cz+Z)*.5-.25))
  addMannequin(root,b,o*mX,mZ1,-o*.72,...sets[2])
  if(X>=3.8)addMannequin(root,b,f*min(X-1.35,3.55),mZ1,-f*.72,...sets[3])
  else if(floor>=4.4)addMannequin(root,b,o*mX,min(Z-1.25,mZ1+1.55),-o*.78,...sets[3])
  if(spacious&&Z>=4.8){
   const mZ2=min(Z-1.85,mZ1+2.15)
   if(mZ2-mZ1>=1.45)addMannequin(root,b,o*(X-1.18),mZ2,-o*.95,...sets[4])
  }
 }

 // 6. Towering milliner's hat tree(s) + optional sleeping cat on kilim rug.
 if(spec.hatTrees){
  const ht=spec.hatTrees
  const hatX=spacious?min(X-2.65,2.35):o*(X-.74)
  const hatZ=spacious?min(Z-2.05,mZ1+.85):min(Z-.95,mZ1+1.05)
  if(spacious){
   hatTree(b.at(f*hatX,0,hatZ,-f*.4),ht.spacious[0])
   hatTree(b.at(o*hatX,0,hatZ,o*.4),ht.spacious[1])
  }else hatTree(b.at(hatX,0,hatZ,o*.4),ht.compact)
  if(ht.cat){
   const catX=spacious?f*(hatX-.48):o*(X-.78)
   const catZ=spacious?min(Z-1.55,hatZ+.48):max(cz+.95,mZ1-.95)
   layRug(b,catX,catZ,spacious?.98:.82,spacious?1.12:.92,spacious?f*.15:0)
   addSleepingCat(root,cats,catX,.03,catZ,-(spacious?f:o)*PI/2+.35,ht.cat.coat)
  }
 }

 // 7. Wide-room outer rear wings & behind-rail workspaces.
 const w=spec.wings
 if(w&&X>=w.minX){
  if(w.back==='gunRack'){
   const outerRackX=-f*(X-1.45)
   if(abs(outerRackX-rackX)>2.15){
    wallGunRack(root,b,outerRackX,-Z+.38,0,spec.gunRacks.outer,stockTier)
    b.lamp(outerRackX,2.82,-Z+.96,.72,{glow:1.45})
    b.beam('brass',brass,[outerRackX,2.78,-Z+.38],[outerRackX,2.83,-Z+.96],.035)
   }
  }else if(w.back==='shelf'){
   const wingW=min(2.2,X-3.85)
   if(wingW>=1.25)for(const sx of sides){
    wallShelf(b.at(sx*(X-.4-wingW/2),0,-Z+.68,0),wingW,look,w.shelfGoods[sx>0?0:1])
   }
  }else if(w.back==='toolBoard'){
   for(const sx of sides)toolBoard(b.at(sx*(X-1.45),0,-Z+.44,0),w.tools[sx>0?0:1])
  }
  if(w.cornerRear){
   pieceOf(b.at(-X+1.08,0,-Z+1.15,.55),w.cornerRear[0])
   pieceOf(b.at(X-1.15,0,-Z+1.15,-.55),w.cornerRear[1])
  }else{
   const rearZ=min(cz-1.15,-Z+w.rearZ)
   if(w.fPiece)pieceOf(b.at(f*(X-1.25),0,rearZ,-f*PI/2),w.fPiece)
   if(w.oPiece)pieceOf(b.at(o*(X-1.15),0,rearZ,-o*PI/2),w.oPiece)
   if(w.anvil){
    b.round('oak',walnut,o*(X-1.25),0,rearZ,.32,.46,.32,10)
    b.put('anvil',o*(X-1.25),.46,rearZ,.3,.85)
   }
   for(const [k,sd,ins,y,dz,rot,sc] of w.props||[]){
    b.put(k,sgnOf(sd)*(X-ins),y,-Z+dz,rot,sc)
   }
  }
 }

 // 8. Center showroom rug or woven carpet runner (raised safely above boards).
 if(spec.floorCover==='carpet'){
  if(floor>=3.6){
   layCarpet(b,0,floor>=4.4?min(Z-2.05,cz+2.35):(cz+.55+Z-.55)/2)
   if(floor>6.6)layCarpet(b,0,Z-2.35)
  }else layRug(b,0,(cz+.55+Z-.55)/2,min(1.65,X*.55),max(1.2,floor-1.5))
 }else if(spec.floorCover==='rug'){
  const rugW=min(1.75,X*.55),rugD=min(3.1,max(1.25,floor-1.55))
  const rugZ=floor>=4.4?min(Z-1.85,cz+2.35):(cz+.55+Z-.55)/2
  layRug(b,0,rugZ,rugW,rugD)
  if(floor>6.8)layRug(b,0,Z-2.3,1.72,2.5)
 }

 // 9. Customer-hall bays & stock corners (spacious vs compact adaptation).
 if(spacious){
  const bayX=min(X-spec.bayInset,3.55)
  const bayZ=max(cz+2.15,min(Z-2.15,(cz+Z)*.5-.15))
  const zSlots={
   mid:bayZ,front:Z-2.25,
   prod:deep?1.15:min(Z-1.45,1.55),
   backSide:cz+2.3,
   bolt:deep?Z-2.35:cz+1.65,
   oTbl:deep?Z-2.25:min(Z-1.45,(stoveZ??0)+1.65)
  }
  for(const bay of spec.bays){
   if(bay.deep&&!deep)continue
   if(bay.kind==='fitting'){
    const seatZ=min(Z-2.15,max(cz+2.05,side.z-side.d/2-.95))
    if(seatZ>cz+1.4){
     pieceOf(b.at(f*(X-1.05),0,seatZ,-f*PI/2),'settee')
     loom(b.at(f*(X-.92),0,seatZ-1.25,-f*PI/2-.25))
    }else loom(b.at(o*(X-.92),0,max(cz+1.7,mZ1-1.35),-o*PI/2+.3))
    continue
   }
   const s=sgnOf(bay.side),yaw=-s*PI/2
   const bx=bay.wall!=null?X-bay.wall:bay.inset!=null?min(X-bay.inset,3.55):bayX
   const bz=zSlots[bay.z||'mid']+(bay.dz||0)
   if(bay.kind==='table'){
    displayTable(b.at(s*bx,0,bz,yaw),bay.w,bay.d,bay.cloth??null)
    if(bay.gun){const [gk,dx,y,dz]=bay.gun;tableGun(root,gk,s*(bx+dx),y,bz+dz,yaw,stockTier)}
    for(const [k,dx,y,dz,rot,sc,tint] of bay.top||[])b.put(k,s*(bx+dx),y,bz+dz,rot,sc,tint??null)
   }else if(bay.kind==='cluster'){
    crateCluster(b.at(s*bx,0,bz,yaw),bay.items,bay.barrel)
   }else if(bay.kind==='piece'){
    pieceOf(b.at(s*bx,0,bz,yaw+(bay.yawOff?s*bay.yawOff:0)),bay.piece)
   }else if(bay.kind==='standingRack'){
    standingGunRack(root,b,s*(bx+(bay.dx||0)),bz,yaw+s*(bay.yawOff||0),spec.gunRacks.deepStand,stockTier)
   }else if(bay.kind==='props'){
    for(const [k,ins,y,zk,rot,sc] of bay.items){
     const pz=zk==='cz+2.5'?cz+2.5:cz+3.2
     b.put(k,s*(X-ins),y,pz,rot==='inward'?yaw:rot,sc)
    }
   }
   for(const [k,dx,y,dz,rot,sc,tint] of bay.around||[])b.put(k,s*(bx+dx),y,bz+dz,rot,sc,tint??null)
  }
  for(const [k,sd,ins,y,dz,rot,sc,tint] of spec.corners){
   const s=sgnOf(sd),x=s*(X-ins),z=Z-dz
   if(k.startsWith('piece:'))pieceOf(b.at(x,y,z,rot==='inward'?-s*PI/2:rot),k.slice(6))
   else b.put(k,x,y,z,rot,sc,tint??null)
  }
 }else{
  for(const item of spec.compact){
   if(item.minX&&X<item.minX)continue
   if(item.minFloor&&floor<item.minFloor)continue
   if(item.maxFloor&&floor>=item.maxFloor)continue
   if(item.minStoveGap&&((stoveZ??0)-cz)<item.minStoveGap)continue
   if(item.loom){
    if(mZ1-cz>=1.55)loom(b.at(o*(X-.74),0,cz+1.05,-o*PI/2+.25))
    continue
   }
   const [k,sd,ins,y,zMode,dz,rot,sc,tint]=item.put
   const z=zMode==='front'?Z-dz:zMode==='back'?cz+dz:max(cz+1.05,Z-dz)
   b.put(k,sgnOf(sd)*(X-ins),y,z,rot,sc,tint??null)
  }
 }

 // The cloth merchant's winding board, dyed thread and measuring rule.
 if(l.shop.kind==='cloth'){
  const c=counters[0],m=b.at(c.x+f*c.w*.24,1.044,c.z)
  m.box('oak',look.cap,0,0,-.12,.55,.036,.19)
  for(const [i,dye] of DYES.entries()){
   const x=(i-2)*.097
   lathe(m,'oak',honey,x,.036,-.12,[[.043,0],[.043,.013],[.023,.018],[.023,.13],[.043,.135],[.043,.148]],10)
   for(let j=0;j<6;j++)m.facets('canvas',dye,x,.055+j*.019,-.12,.039,.018,.038,10)
  }
  m.box('oak',honey,0,0,.24,.78,.017,.062)
  for(let i=-18;i<=18;i++)m.box('plain',iron,i*.02,.017,.227,.003,.002,i%6?.024:.049)
  m.put('handbasket',f*.47,0,0,.24,.51)
  m.put('ledger',-f*.41,0,.07,.1,.48,null,0,-PI/2)
 }

 // 10. Countertop trade details (clamped cleanly inside counter width).
 const ct=spec.counterTop
 if(ct.byRole){
  for(const c of counters){
   const sgn=Math.sign(c.x)||1,off=min(.35,c.w*.22)
   for(const [k,dir,y,dz,rot,sc] of ct.byRole[c.role===1?1:0]){
    b.put(k,c.x+sgn*dir*off,y,c.z+dz,rot,sc)
   }
  }
 }else if(ct.pair){
  const c=counters[0],edge=min(c.w/2-ct.edgeOff,max(ct.edgeMin,c.w*ct.edgeScale))
  for(const [k,dir,y,rot,sc] of ct.pair)b.put(k,c.x+f*dir*edge,y,c.z,rot,sc)
 }else if(ct.edge){
  const c=counters[0],edge=min(c.w/2-ct.edgeOff,max(ct.edgeMin,c.w*ct.edgeScale))
  const [k0,y0,r0,s0]=ct.edge[0]
  b.put(k0,c.x+ct.side*f*edge,y0,c.z,r0,s0)
  if(ct.edge[1]&&c.w>=2.8){
   const [k1,y1,r1,s1]=ct.edge[1]
   b.put(k1,c.x+ct.side*f*(edge-.62),y1,c.z,r1,s1)
  }
 }
}

export function dressShop(root,b,l,look){
 b.style??=look.style||fittings('human')
 look={cap:b.style.rim,stoneColour:0x80705b,...look,style:b.style}
 addShopLamps(b,l)
 rushes(b,0,.018,l.d/2-.65,l.shop.door,.54,l.seed)
 const cats=[]
 const spec=SHOP_KINDS[l.shop.kind]
 if(workshops[l.shop.kind])samples(b,l.shop)
 if(spec)dressFromSpec(root,b,l,look,spec,cats)
 root.userData.cats=cats
}
