import {maxHealth} from './growth.js'
import {keepsakes,trophyKey} from './huntTrophies.js'
import {patterns,planLock} from './iceFleet.js'
import {greatFish,mountKey} from './greatFish.js'
import {guns,isGun,loadText,powderLesson} from './arms.js'
import {refined} from './refining.js'
import {suppliesAt} from './stores.js'
import {furnishingClear,houseCollision,floors,lift} from './joinery.js'
import {at,local} from './foundation.js'
import {fittings} from './homes.js'
import {recipes as armourRecipes,armour,makes,isArmour,armourTier,heavyPiece,BEST} from './armour.js'
import {recipes as mealRecipes} from './meals.js'
import {recipes as medicineRecipes} from './medicine.js'
import {recipes as findRecipes} from './materials.js'
import {recipes as weaponRecipes,isWeapon,weaponTier} from './weapons.js'

// Tiers run left to right in the book. Every link is a prerequisite.
// Research is shared. Materials come from a pack or a town store.
export const materials={...Object.fromEntries(Object.entries(refined).map(([k,v])=>[k,v.name])),cloth:'Linen'}
export const tech={
 roots:{name:'Handcraft',icon:'hammer',col:0,row:1,parents:[],cost:{}},
 fire:{name:'Smelting',icon:'ore',col:1,row:0,parents:['roots'],cost:{stone:2,peg:1}},
 join:{name:'Joinery',icon:'axe',col:1,row:1,parents:['roots'],cost:{peg:2}},
 salt:{name:'Preserving',icon:'food',col:1,row:2,parents:['roots'],cost:{food:2,peg:1}},
 hides:{name:'Tanning',icon:'furs',col:1,row:3,parents:['roots'],cost:{furs:1,peg:2}},
 forge:{name:'Smithing',icon:'sword',col:2,row:0,parents:['fire','join'],cost:{bar:1,peg:2}},
 fibre:{name:'Weaving',icon:'people',col:2,row:1,parents:['join'],cost:{peg:2,food:1}},
 herb:{name:'Distilling',icon:'lantern',col:2,row:2,parents:['salt'],cost:{stone:2,food:2}},
 traps:{name:'Trapping',icon:'bow',col:2,row:3,parents:['hides'],cost:{leather:2,peg:3}},
 arms:{name:'Armoury',icon:'bow',col:3,row:0,parents:['forge','fibre'],cost:{bar:2,cloth:1}},
 letters:{name:'Scholarship',icon:'compass',col:3,row:1,parents:['fibre','herb'],cost:{cloth:1,spirit:1}},
 tonic:{name:'Physic',icon:'hp',col:3,row:2,parents:['herb'],cost:{spirit:2,food:2}},
 feasts:{name:'Cookery',icon:'food',col:3,row:3,parents:['salt','traps'],cost:{sugar:2,grain:2}},
 locks:{name:'Gunsmithing',icon:'musket',col:4,row:0,parents:['arms'],cost:{bar:2,peg:2}},
 master:{name:'Mastery',icon:'gold',col:4,row:1,parents:['arms','letters','tonic'],cost:{ink:2,bar:2,spirit:1}}
}
export const learned=(ws,id)=>id==='roots'||ws?.known[id]===true
export const prerequisites=(ws,id)=>tech[id].parents.filter(k=>!learned(ws,k))
export const count=(w,p,id)=>suppliesAt(w,p)[id]||0
export const missing=(w,p,cost)=>Object.keys(cost).filter(k=>count(w,p,k)<cost[k])

// Width across the front, depth, collision height. Front faces world +Z at r=0.
export const lockers={chest:80,cabinet:50,rack:40}
export const seats=['stool','seat','settee','throne']
export const roomKeys=['furniture','lowerFurniture','deckFurniture','quarterFurniture']
const catalog=[
 ['table','Crafting table','Stations','roots',1.5,.8,1.15,0,4,{wood:2,stone:1},'Pin, bind and shape timber. Start here to learn new trades.'],
 ['kiln','Bellows furnace','Stations','fire',1.1,1,1.72,0,6,{stone:3,wood:1},'Smelt iron into steel billets for the weapons bench.'],
 ['bench','Weapons bench','Stations','forge',1.6,.8,1.53,1,8,{wood:2,bar:1,peg:1},'Hone blades and tune bows. Forge personal arms and armour.'],
 ['gunsmith','Gunsmith’s bench','Stations','locks',1.65,.8,1.48,1,12,{wood:3,bar:1,peg:1},'Make ammunition, gun parts and firearms. '+powderLesson],
 ['pot','Copper range','Stations','salt',1,.8,1.37,1,5,{stone:2,peg:1},'Cook provisions for the road or serve a hot meal here.'],
 ['loom','Birch loom','Stations','fibre',1.2,.6,1.68,1,5,{wood:2,peg:1},'Weave flax linen for fine furnishings, bandages and armour.'],
 ['tanner','Tanner’s frame','Stations','hides',1.5,.8,1.75,1,6,{wood:3,peg:2},'Turn furs into leather. Sew leather and fur armour here.'],
 ['still','Apothecary still','Stations','herb',1.3,.7,1.5,1,7,{ore:1,stone:2,peg:1},'Distil extracts for tonics and strong lamp oil.'],
 ['desk','Scribe’s desk','Stations','letters',1.4,.7,1.28,2,8,{wood:2,cloth:1,peg:1},'Grind ink and write valuable commissions for the guild.'],
 ['stool','Carver’s stool','Living','roots',.5,.5,.5,1,2,{wood:1},'A compass rose inlaid in a thick, worn seat.'],
 ['seat','Rush chair','Living','join',.6,.6,1.05,1,3,{wood:1,peg:1},'A high back, pegged together without a nail.'],
 ['supper','Harvest table','Living','salt',1.7,.8,.93,2,5,{wood:2,food:1},'An oak board set with earthenware and fresh bread.'],
 ['settee','Lakewood settle','Living','fibre',1.6,.7,1.04,3,6,{wood:2,cloth:1},'Deep cushions in the blue of the Narrows.'],
 ['throne','Regent’s throne','Living','master',.9,.9,1.8,5,16,{bar:1,cloth:2,gold:2},'Gilded walnut upholstered in court crimson.'],
 ['cot','Wool cot','Rest','roots',1,2,.83,1,4,{wood:2,food:1},'Sleep until morning, rest to recover health, or give to a resident.'],
 ['bed','Canopy bed','Rest','fibre',1.4,2,2.15,4,10,{wood:3,cloth:2},'Sleep until morning, rest to recover health, or give to a resident.'],
 ['bath','Cedar soaking tub','Rest','tonic',1.7,.9,.78,3,7,{wood:2,spirit:1},'Take a restorative bath with juniper and lake salts.'],
 ['chest','Bound coffer','Storage','roots',1,.6,.62,1,3,{wood:2},'Aboard, holds 80 kg apart from the cargo hold. Ashore, opens your stores.'],
 ['cabinet','Glass cupboard','Storage','join',1.1,.5,1.86,2,6,{wood:2,peg:2},'A painted dresser lined with cups and glazes. Opens stores.'],
 ['books','Folio library','Storage','letters',1.3,.5,2,3,8,{wood:3,ink:1},'Read the crew’s collected discoveries. Opens the tech tree.'],
 ['rack','Blade stand','Storage','arms',1.1,.5,1.7,2,7,{bar:1,wood:1},'Keep spare blades close. Hone your weapons here.'],
 ['lamp','Brass lantern','Lighting','roots',.4,.4,1.46,1,2,{wood:1,stone:1},'Warm light in a hammered brass cage.'],
 ['candles','Votive stand','Lighting','salt',.6,.5,1.24,2,4,{stone:1,food:1},'A clutch of beeswax candles on a carved pedestal.'],
 ['brazen','Ember bowl','Lighting','fire',.7,.7,.95,2,5,{stone:2,bar:1},'Forged iron cradles a bed of red-hot coals.'],
 ['pine','Potted fir','Decor','roots',.6,.6,1.28,1,2,{wood:1,food:1},'A young fir in a terracotta pot.'],
 ['bloom','Wildflower urn','Decor','herb',.6,.6,1.05,2,3,{stone:1,food:1},'Lavender and gold blooms from the marshes.'],
 ['banner','Guild colours','Decor','arms',1,.5,2.15,3,7,{cloth:2,peg:1},'Carry the gold star of the guilds into your hall.'],
 ['globe','Celestial globe','Decor','letters',.8,.8,1.38,3,9,{ink:1,bar:1},'A brass meridian around a painted map of the heavens.'],
 ['mat','Hatch mat','Decor','roots',.55,.65,0,1,2,{cloth:1},'A small woven mat for wet boots.'],
 ['runner','Hearth runner','Decor','fibre',.9,2,0,2,4,{cloth:1},'A ruby flatweave. Lay it under furniture.'],
 ['carpet','Crown carpet','Decor','master',2,2,0,4,9,{cloth:2,ink:1},'An indigo medallion woven in gold. Fits beneath furniture.'],
 ['chart','Chart table','Living','letters',1.7,.94,1,2,9,{wood:2,ink:1},'Spread out the lake chart.'],
 ['horn','Brass horn','Living','join',.82,.55,1.16,1,6,{bar:1,wood:1},'Sound a call across the water.'],
 ['wheel','Sloop’s Brass Wheel','Decor','roots',.8,.5,1.35,4,0,{},'Taken from Red Sluice. A polished brass and oak helm wheel mounted on a stand.',true],
 ['foundry','Depot Brass Bell','Decor','roots',.7,.7,1.45,4,0,{},'Taken from High Skidway. A cast-bronze lumber yard bell hung in an oak yoke.',true],
 ['signalHorn','Bronze Signal Horn','Decor','roots',.6,.6,1.32,4,0,{},'Taken from The Iron Grounding. A bronze signal horn salvaged from the wreck.',true]
]
// An oak back against a wall or on its own feet in a cabin. A replica
// is earned at the net and moves through stores like any other trophy.
for(const [id,f] of Object.entries(greatFish)){
 const length=f.cm/100
 catalog.push([mountKey(id),f.name+' · '+f.cm+' cm','Decor','roots',length+.17,.34,1.24+length*.21,3,0,{},f.mark+'. Look at a solid wall to hang this carving or down to stand it on the floor.',true])
}
export const furniture=Object.fromEntries(catalog.map(([id,name,group,need,w,d,h,comfort,price,cost,desc,trophy])=>
 [id,{id,name,group,need,w,d,h,comfort,price,cost,desc,trophy:!!trophy}]))

for(const [gift,[name,desc]] of Object.entries(keepsakes)){
 const id=trophyKey(gift)
 furniture[id]={id,name,group:'Decor',need:'roots',w:1,d:.38,h:1.83,comfort:3,price:0,cost:{},trophy:true,gift,
  desc:desc+' Aim at a solid wall to hang it, or set it on its feet.'}
}

// A fitting occupies the same footprint whether it is hung or standing.
// Re-evaluate the cleat if the wall behind it ever comes down.
export function cleat(b,f,level=0){
 if(!b||!furniture[f.kind]?.gift||f.rise)return 0
 const side=(f.r+6-b.r)%4
 const [across,depth]=local({...b,r:f.r},f)
 if(-depth<limit(b)-.26)return 0
 if(b.kind==='cottage'&&(side!==0||Math.abs(across)>1.36))return 2.14+depth
 if(b.kind==='deck'&&b.joinery?.['e'+level+side]?.kind==='wall')return 1.44+depth
 return 0
}

// Recipes produce one typed effect, resolved on the server. Stations are
// physical instances, so revisiting the same bench always exposes new work.
export const recipes={
 ...patterns(),

 pins:['table','Carve wooden pins','roots',{wood:1},'peg',3,'Joints and fasteners for furniture and research.'],
 bandage:['table','Field dressing','roots',{wood:1,food:1},'dressing',2,'Pack two dressings. Each heals 35 health.'],
 haft:['table','Hardwood axe','join',{wood:2,peg:1},'axe',1,'Permanent double cutting power.'],
 sharpen:['table','Hone axe & pick','join',{stone:1},'tools',180,'Add one strike of cutting and mining power.'],
 wedges:['table','Splitting wedges','fire',{ore:1,peg:1},'wedge',4,'Pack four wedges. Each doubles three pick strikes.'],
 cast:['kiln','Pour billets','fire',{ore:1,wood:1},'bar',2,'Carbon steel for tools and weapons.'],
 recast:['kiln','Reclaim iron','forge',{stone:4,wood:1},'bar',1,'Smelt traces of iron from spare stone.'],
 borer:['kiln','Crank borer','arms',{bar:2,peg:2,stone:2},'drill',1,'Excavate channels with a hand drill.'],
 edge:['bench','Hone weapons','forge',{stone:1},'edge',240,'Increase bow and sword damage by 20%.'],
 elfbow:['bench','Elven bow','arms',{heartwood:3,resin:2,peg:2},'bow',1,'Bend heartwood or string the Weaver’s stave for a tier 7 bow.'],
 ribs:['table','Ship ribs','join',{heartwood:2,bark:3,peg:4},'ribs',1,'Carry in the hold. Mend half the hull when the last repair kit is gone.'],
 bow:['bench','Bow','forge',{wood:2,peg:2},'bow',1,'Permanent long-range weapon.'],
 sword:['bench','Cutlass','arms',{bar:3,peg:1},'steel',1,'Refit your cutlass. The new blade strikes for 46 before tier bonuses.'],
 arsenal:['bench','Master temper','master',{bar:1},'both',720,'Hone both tools and weapons together.'],
 parts:['gunsmith','Gun parts','locks',{bar:1,peg:1},'gunparts',3,'Trade them or use them here to make a gun.'],
 ammo:['gunsmith','Ammo','locks',{gold:2,ore:1},'ammo',10,'Ten rounds for any firearm.'],
 ...Object.fromEntries([['musket','locks',{gunparts:2,wood:2}],['pistol','locks',{gunparts:3,wood:1}],['scatter','locks',{gunparts:3,bar:1,wood:1}]].map(([k,tech,cost])=>[k,['gunsmith',guns[k].name,tech,cost,k,1,guns[k].desc+' '+(guns[k].holds>1?guns[k].holds+' rounds, ':'')+guns[k].range+' m range, '+loadText(k)+'.']])),
 bayonet:['gunsmith','Socket bayonet','master',{bar:1,gunparts:1},'bayonet',1,'Adds a thrust to your musket, even when empty.'],
 serve:['pot','Serve chowder','salt',{food:1},'meal',1,'Restore 60 health and fill your hunger.'],
 preserve:['pot','Hunter’s stew','salt',{food:2},'stew',2,'Pack two stews for hunger and endurance.'],
 feast:['pot','Guild banquet','master',{food:3,spirit:1},'stew',6,'Pack six stews for the expedition.'],
 mat:['loom','Weave rushes','fibre',{food:1,wood:1},'cloth1',3,'Twist cattail and hemp into tier 1 cloth.'],
 spin:['loom','Weave linen','fibre',{food:1,wood:1},'cloth',2,'Spin flax for furniture and medicines.'],
 wraps:['loom','Linen wraps','fibre',{cloth:1},'dressing',4,'Cut four dressings for the road.'],
 extract:['still','Distil herbs','herb',{food:1,stone:1},'spirit',2,'Concentrate herbs into a fragrant extract.'],
 fuel:['still','Beacon oil','herb',{spirit:1},'oil',3,'Pack three oils to brighten your lantern.'],
 elixir:['still','Endurance tonic','tonic',{spirit:1},'fed',420,'For seven minutes you heal faster and get your breath back sooner in a fight.'],
 ink:['desk','Grind ink','letters',{spirit:1,wood:1},'ink',2,'Blend charcoal and extract for commissions.'],
 maps:['desk','Sell lake charts','letters',{ink:1,cloth:1},'gold',3,'Trade a set of hand-drawn charts for coin.'],
 treaty:['desk','Royal commission','master',{ink:1,bar:1,cloth:1},'gold',7,'Sell an illuminated charter with a steel seal.'],
 tan:['tanner','Tan leather','hides',{furs:1,wood:1},'leather',2,'Bark, water and patience. Two hides’ worth of leather for armour.'],
 rest:['cot','Take a rest','roots',{},'rest',90,'Heal 30 health plus 5 per comfort. Heal faster for a while afterwards. Rest again in 60s.'],
 oilstone:['rack','Hone weapons','arms',{stone:1},'edge',240,'Increase bow and sword damage by 20%.'],
 ...armourRecipes,...mealRecipes,...medicineRecipes,...findRecipes,...weaponRecipes
}
// The working part sets the tier. A binding, shaft or lining can come
// from either neighbour. Never spend better stock without being asked.
export const tiered=k=>isArmour(k)||isWeapon(k)||isGun(k)
export const ownedTier=(p,id)=>{const k=recipes[id][4];return isArmour(k)?armourTier(p,k):tiered(k)?weaponTier(p,k):0}
// Light gear can be stiffened with splints or cut with a wood binding.
// Both patterns improve the same piece, keeping its set and warmth.
export const splintable=k=>isArmour(k)&&!!armour[k].make&&!heavyPiece(k)
export function partsOf(k,splints=false){
 if(splints===true&&splintable(k))return ['metal','cloth']
 if(k==='targe'||['bow','staff','wand','crossbow'].includes(k))return ['wood',k==='targe'||k==='bow'?'cloth':'metal']
 if(isArmour(k))return k==='heater'?['metal','wood']:heavyPiece(k)?['metal','cloth']:['cloth',k==='cloak'?'metal':'wood']
 return ['metal','wood']
}
export const nextTier=(p,id)=>id==='elfbow'?7:Math.min(BEST,Math.max(isGun(id)?8:1,ownedTier(p,id)+1))
export function costOf(p,id,t=nextTier(p,id),binding=t,splints=false){
 const [,,,cost,k]=recipes[id]
 if(id==='elfbow'&&p.goods?.stave)return {stave:1,peg:2}
 if(!tiered(k)||id==='elfbow')return cost
 const [a,b]=partsOf(k,splints)
 return {[a+t]:armour[k]?.at==='body'||isGun(k)?2:1,[b+binding]:1,...isGun(k)&&{gunparts:cost.gunparts}}
}
export const needOf=(p,id,t=nextTier(p,id))=>t>=11&&!isGun(id)?'master':recipes[id][2]
// The guide and town ledgers read the same minimum cost as the bench.
for(const [id,r] of Object.entries(recipes))if(tiered(r[4]))r[3]=costOf({gear:{}},id)
const stationKind=k=>['bath','bed'].includes(k)?'cot':k
export const atStation=k=>Object.keys(recipes).filter(id=>recipes[id][0]===stationKind(k))
export const comfort=b=>Math.min(12,[...new Set(b?.furniture?.map(f=>f.kind))].reduce((n,k)=>n+furniture[k].comfort,0))
export const timed=k=>['rest','edge','both','tools','fed'].includes(k)
export const duration=(b,seconds)=>seconds+comfort(b)*15
export function useError(w,p,b,id,t=nextTier(p,id),binding=t,splints=false){
 const lock=planLock(p,id)
 if(lock)return lock
 if(id==='hawkfeather'&&!p.gifts?.windcall)return 'Win the Gale-Breaker’s feathers'
 const [,,,,key,n]=recipes[id],need=needOf(p,id,t),cost=costOf(p,id,t,binding,splints)
 if(splints!==false&&(splints!==true||!splintable(key)))return 'Choose a light armour piece'
 if(isArmour(key)&&makes[armour[key].make]?.issued&&!armourTier(p,key))return makes[armour[key].make].source
 if(ownedTier(p,id)>=BEST||id==='elfbow'&&ownedTier(p,id)>=7)return 'This is as good as it gets'
 if(!Number.isInteger(t)||!Number.isInteger(binding)||t<nextTier(p,id)||t>BEST||binding<1||binding>BEST||Math.abs(t-binding)>1||id==='elfbow'&&t!==7)return 'Choose neighbouring tiers'
 if(isGun(key)&&!w.workshop.blackPowder)return powderLesson
 if(!learned(w.workshop,need))return 'Study '+tech[need].name
 if(['axe','drill','bayonet'].includes(key)&&p.gear[key])return 'Already equipped'
 if(key==='rest'&&p.workshop?.rest>w.time)return 'Rest again in '+Math.ceil(p.workshop.rest-w.time)+'s'
 if(key==='meal'&&p.hp>=maxHealth(p)&&p.food>=100)return 'Already full'
 const until=w.time+duration(b,n)-5
 const buffs=key==='both'?['tools','edge']:[key]
 if(timed(key)&&key!=='rest'&&buffs.every(k=>(k==='fed'?p.fed:p.workshop?.[k])>until))return 'Already active'
 return missing(w,p,cost).length?'More materials needed':''
}

// Every storey of a bay is a floor of its own to whoever furnishes it, with what
// stands on it kept apart. It goes by the number of the bay and a quarter for each
// storey up, and to the rules below it looks like any other floor on the ground.
const storeyId=(id,l=0)=>id+l/4
export const baseOf=id=>Number.isFinite(id)?[Math.floor(id),Math.round(id%1*4)]:[id,0]
export function storeyOf(b,l){
 if(!l||b?.kind!=='deck')return l?undefined:b
 const j=b.joinery,floor=j?.[floors[l-1]];if(!floor)return
 const joinery={floor:{kind:'pine'}}
 for(const k in j)if(k[0]==='e'&&+k[1]>=l)joinery['e'+(k[1]-l)+k[2]]=j[k]
 for(let i=l;i<3;i++)if(j[floors[i]])joinery[floors[i-l]]=j[floors[i]]
 if(floor.kind==='stairs')joinery.well=floor
 return {...b,id:storeyId(b.id,l),y:b.y+lift*l,level:l,joinery,fit:undefined,block:undefined,posts:undefined,furniture:b.upper?.[l]||[]}
}
export const storeysOf=b=>[b,...b.joinery?[1,2,3].map(l=>storeyOf(b,l)).filter(Boolean):[]]
const isBase=b=>b?.done&&(b.kind==='iceHut'||b.kind==='deck'||b.kind==='cottage'||b.kind==='cabin')
export const reach=(b,q)=>isBase(b)&&Math.abs(q.y-b.y)<2.1&&Math.hypot(q.x-b.x,q.z-b.z)<=(b.weather?b.span+1:b.runBelow?b.runBelow+1:5)
// Putting a piece down is done by looking, from anywhere in the same room or so.
export const within=(b,q)=>isBase(b)&&Math.abs(q.y-b.y)<3.4&&Math.hypot(q.x-b.x,q.z-b.z)<=(b.weather?b.span+1:b.runBelow?b.runBelow+1:8.5)
export function usable(b,f,q){
 if(!reach(b,q)||Math.abs(q.y-b.y)>1.25||Math.hypot(f.x-q.x,f.z-q.z)>2.45)return false
 if(b.runBelow&&b.screens.some(z=>(f.z-z)*(q.z-z)<0&&Math.abs(q.x+(f.x-q.x)*(z-q.z)/(f.z-q.z))>.78))return false
 if(b.kind==='cottage')return Math.max(Math.abs(q.x-b.x),Math.abs(q.z-b.z))<=2.15
 // A bench can sit within arm's reach on the far side of a shut door.
 if(b.joinery)for(let i=0;i<16;i++){
  const t=i/16
  if(houseCollision(b,q.x+(f.x-q.x)*t,b.y,q.z+(f.z-q.z)*t))return false
 }
 return true
}
export function extents(f){
 const {w,d}=furniture[f.kind]
 return f.r%2?[d/2,w/2]:[w/2,d/2]
}
function intersects(f,x,z,w,d){
 const [u,v]=extents(f)
 return Math.abs(f.x-x)<u+w-.0001&&Math.abs(f.z-z)<v+d-.0001
}
export function furnitureCollision(b,x,y,z,pad=0){
 const hit=(list,base)=>!!list?.length&&y+1.72>base&&list.some(f=>{
  const h=furniture[f.kind].h
  return h>0&&y-base<h+(f.rise||0)&&intersects(f,x,z,pad,pad)
 })
 if(hit(b.furniture,b.y))return true
 if(b.upper)for(const l in b.upper)if(hit(b.upper[l],b.y+lift*l))return true
 return false
}
export const anyFurniture=b=>!!b.furniture?.length||!!b.upper&&Object.values(b.upper).some(l=>l.length)
export const limit=b=>b.span??(b.kind==='deck'?1.18:2.07)
export const snap=v=>Math.round(v*20)/20
// Cabin walls can lie between grid lines. Round inwards at either wall.
export const snapInside=(n,lo,hi)=>Math.max(Math.ceil(lo*20-.001),Math.min(Math.floor(hi*20+.001),Math.round(n*20)))/20
// A fish uses the ordinary room inventory. The ghost and the server must
// agree on a particular wall, not just a position near a floor boundary.
export function fishPeg(b,kind,side,along){
 if(!kind.startsWith('replica-')||!furniture[kind]||!['deck','cottage'].includes(b.kind))return
 const edge=(side-b.r+4)%4,cottage=b.kind==='cottage'
 if(!cottage&&b.joinery?.['e0'+edge]?.kind!=='wall')return
 const half=furniture[kind].w/2,max=(cottage?2.06:1.22)-half
 if(Math.abs(along)>max+.06)return
 const u=snapInside(along,-max,max)
 // Leave the door and the deep window reveals clear.
 if(cottage&&Math.abs(u-(edge===1?-.89:0))<half+(edge===0?1:.8))return
 const pos=at({...b,r:side},u,cottage?1.89:1.2)
 return {x:snap(pos.x),z:snap(pos.z),r:(side+2)%4,hung:true}
}
export function placementError(b,f,people=[]){
 const [u,v]=extents(f),solid=furniture[f.kind].h>0
 const fault=b.check?.(f,u,v)
 if(fault)return fault
 if(f.hung){
  const side=(f.r+2)%4,[u]=local({...b,r:side},f)
  const peg=fishPeg(b,f.kind,side,u)
  if(!peg||f.x!==peg.x||f.z!==peg.z||f.rise)return 'Aim at a solid wall'
 }
 if(f.rise&&(!solid||![.05,.1,.15,.2].includes(f.rise)))return 'Keep the feet on the floor.'
 if(!f.hung&&(Math.abs(f.x-b.x)+u>limit(b)+.0001||Math.abs(f.z-b.z)+v>(b.kind==='iceHut'?(b.hz||1.8)-.09:b.runBelow??limit(b))+.0001))return 'Keep inside the brass border'
 if(b.kind==='iceHut'){
  if(b.rig==='dread'&&Math.abs(Math.abs(f.x-b.x)-1.5)<u+.32)return 'Leave the doors between modules clear.'
  if(furniture[f.kind].h>1.85||['kiln','still','pot'].includes(f.kind))return 'Keep the canvas clear of heat.'
  const x=f.x-b.x,z=f.z-b.z
  if(Math.abs(x-.12)<u+.53&&Math.abs(z+.53)<v+.53)return 'Leave the fishing hatch open.'
  if(solid&&Math.abs(x)<u+.38&&z+v>-.1)return 'Leave a path to the flap.'
 }
 if(b.kind==='cabin'&&!b.weather){
  if(!b.span)return 'There is no spare floor here.'
  if(furniture[f.kind].h+(f.rise||0)>b.height)return 'That is too tall for this cabin.'
  if(b.runBelow){
   if(!b.bays.some(([l,r,a,d])=>f.x-u>=l-.0001&&f.x+u<=r+.0001&&f.z-v>=a-.0001&&f.z+v<=d+.0001))return 'Leave the passage and berths clear.'
  }else if(solid){
   if(f.x+u>b.door-.65&&f.z-v<b.z-b.span+b.run+.33)return 'Leave the cabin steps clear.'
   if(Math.abs(f.x)<u+.38)return 'Keep a passage through the cabin.'
   if(f.x-u<b.bed+.62&&f.z+v>b.end-2.15)return 'Leave the bunk clear.'
  }
 }
 if(b.kind==='cottage'){
  const [x,z]=local(b,f),[w,d]=b.r%2?[v,u]:[u,v]
  const [cx,cz,width,depth]=fittings.cottage.hearth
  if(Math.abs(x-cx)<width/2+w+.04&&Math.abs(z-cz)<depth/2+d+.04)return 'Keep the fireplace clear'
  if(solid&&Math.abs(x)<.78+w&&z+d>.95)return 'Leave the doorway clear'
 }
 const low=o=>furniture[o.kind].h+(o.rise||0)<1.06
 if(b.furniture?.some(o=>o.id!==f.id&&!(f.hung&&low(o)||o.hung&&low(f))&&(furniture[o.kind].h>0)===solid&&intersects(o,f.x,f.z,u+.025,v+.025)))return 'Another piece is in the way'
 if(!solid)return ''
 if(!furnishingClear(b,f.x,f.z,u,v,f.hung))return 'Leave the stairs clear'
 if(people.some(q=>q&&q.y-b.y<furniture[f.kind].h&&q.y+1.72>b.y&&intersects(f,q.x,q.z,.26,.26)))return 'Leave space for the crew'
 return ''
}
export function firstSpace(b,kind,people){
 const f={kind,x:b.x,z:b.z,r:b.r}
 for(let r=0;r<2;r++){
  f.r=(b.r+r)%4
  const [u,v]=extents(f),[a,c]=b.r%2?[v,u]:[u,v]
  if(b.runBelow){
   for(const [l,r,start,end] of b.bays){
    for(let x=Math.ceil((l+u-.0001)*20);x<=(r-u+.0001)*20;x+=2)for(let z=Math.ceil((start+v-.0001)*20);z<=(end-v+.0001)*20;z+=2){
     f.x=x/20;f.z=z/20
     if(!placementError(b,f,people)){
      // Face the passage when a long bench has to stand along the hull.
      if(f.r===1&&f.x>0)f.r=3
      return f
     }
    }
   }
   continue
  }
  const x=snap(a-limit(b)+.025),z=snap(c-limit(b)+.025)
  for(let j=0;j<=-2*z+.001;j+=.1)for(let i=0;i<=-2*x+.001;i+=.1){
   const p=at(b,snap(x+i),snap(z+j))
   f.x=snapInside(p.x,b.x-limit(b)+u,b.x+limit(b)-u)
   f.z=snapInside(p.z,b.z-limit(b)+v,b.z+limit(b)-v)
   if(!placementError(b,f,people))return f
  }
 }
 return {kind,x:b.x,z:b.z,r:b.r}
}
