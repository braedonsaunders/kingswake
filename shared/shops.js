import {banks} from './banking.js'
import {fitTrade,trades,tradeNames,benches,packs,uses} from './trades.js'
import {localTrade} from './refining.js'
import {portFinds} from './dives.js'
import {markets,localTier,tiers} from './ladder.js'
import {lookOf,tidyLook,wardrobe,hats,hatNames,slotOf} from './looks.js'
import {armour,isArmour,piecePower,makes} from './armour.js'
import {medicines,herbs} from './medicine.js'
import {dishes,benefits} from './meals.js'
import {finds} from './materials.js'
import {deepFinds} from './resources.js'
import {clerk} from './shopTalk.js'
import {guns,gunGoodsDesc} from './arms.js'
import {hulls} from './navy.js'
import {arms,expendables} from './weapons.js'

// Left and right from the lake. Zero is the outer house on the quay.
const rows={
 west:['R1','L1','L2'],oak:['L1','R0','R2','L2'],veil:['L1','R1','L2'],thorn:['L1','R1','R2'],
 cairn:['R0','L0','R2'],elm:['L0','R0','L2'],lamp:['R0','L0','L1'],saint:['R1','L1','R2'],
 salt:['L1','R0','L2'],kiln:['L1','R1','R2'],rook:['R0','L0','L1'],white:['L0','R0','R1'],
 crown:['R0','L0','R2','R3'],bell:['R1','L1','L2'],pine:['R1','L2','R2'],tarn:['R1','R0','R2'],
 drift:['L1','R1','R2'],ash:['R1','L1','R2'],
 powder:['L0','R1','R2','L3']
}
export const shopTowns=Object.keys(rows)
export const shopRow=(port,row)=>rows[port.id]?.includes(row)||trades[port.id]?.some(t=>t[0]===row)
const kinds=['gun','general','cloth','hardware'],{sin,cos,min,max,abs}=Math
export const sign={...tradeNames,gun:'Gunsmith',general:'General store',cloth:'Outfitter',hardware:'Hardware'}
// A forge takes orders from a captain who has already fitted out a great ship.
export const forgePrice=760
export const takesOrders=s=>s.id==='lamp.general'||s.id==='cairn.general'
export const greatCaptain=p=>!p.shipless&&[p.ship,p.own,...p.ships||[]].some(s=>hulls[s?.hull]?.tier>=6)
export const hours='7 AM to 9 PM'
export const shopHours=time=>time%2400>=80&&time%2400<1480
export const openShop=(w,s)=>shopHours(w.time)&&!(w.shops?.[s.id]?.until>w.time)
export const shopPoint=(l,x,z)=>({x:l.x+cos(l.a)*x+sin(l.a)*z,z:l.z-sin(l.a)*x+cos(l.a)*z})
export function inShop(l,p){
 const x=p.x-l.x,z=p.z-l.z
 return {x:x*cos(l.a)-z*sin(l.a),z:x*sin(l.a)+z*cos(l.a)}
}
export function shopAt(town,q,porch=0){
 if(!town||!q)return
 const p=town.local(q.x,q.z)
 for(const l of town.shops){
  if(l.plot?.gone||abs(l.x-p.x)>14||abs(l.z-p.z)>14||abs(q.y-l.y)>2)continue
  const {x,z}=inShop(l,p)
  if(abs(x)<l.w/2&&z> -l.d/2&&z<l.d/2+porch)return {l,s:l.shop,x,z}
 }
}
// Walking takes a province. Keep its clock with it without copying the books.
const clocks=new WeakMap()
export const shopClock=w=>clocks.set(w.province,w)
export function locked(town,p,x,z,land){
 const w=clocks.get(land)||land&&clocks.get(Object.getPrototypeOf(land))
 if(!w||!town?.shops?.length)return false
 const pt=town.local(x,z)
 for(const l of town.shops){
  if(l.plot?.gone||abs(l.x-pt.x)>10||abs(l.z-pt.z)>10||openShop(w,l.shop))continue
  const b=inShop(l,pt)
  if(abs(b.x)<l.shop.door/2&&b.z<l.d/2+.28&&b.z>l.d/2-.65&&inShop(l,town.local(p.x,p.z)).z>=l.d/2+.28)return true
 }
 return false
}
const prices={musket:18,pistol:26,scatter:32,shortsword:9,longsword:15,greatsword:21,waraxe:18,crossbow:17,wand:10,staff:15,bayonet:8,ammo:4,gunparts:6,bow:9,sword:6,steel:13,axe:10,boardingaxe:14,spear:10,knife:6,maul:16,throwknife:4,firepot:4,smokepot:3,grenade:12,snare:3,deadfall:7,spikes:4,tripbell:5,broadhead:5,bodkin:7,hemlockarrow:9,firearrow:7}
const notes={...gunGoodsDesc,bayonet:'Fit it to a musket for a close thrust.',bow:'Shoot plain arrows without limit or use special arrows.',sword:'Parry and chain three cuts.',steel:'Refit the cutlass with a stronger blade.',axe:'Cut timber with a hardwood axe.'}
const extras=['scatter','maul','hemlockarrow','grenade','deadfall','firepot','tripbell','bodkin','smokepot','firearrow','spikes']
export const upgrade=(p,o)=>o.tier&&(p.gear[o.k]||0)<o.tier
function armoury(s){
 const list=[]
 for(const [k,base] of Object.entries(prices)){
  if(k==='bow'&&s.elven){
   list.push({k,name:'Elven bow',tier:Math.max(7,s.tier),base:46+s.tier,desc:'A bow of living heartwood.'})
   continue
  }
  const i=extras.indexOf(k)
  if(!s.large&&i>=0&&(i+s.n*3)%extras.length>4)continue
  const o=guns[k]||arms[k]||expendables[k]
  const tier=guns[k]?max(8,s.tier):arms[k]||['bow','steel'].includes(k)?s.tier:0
  list.push({k,tier,base:base+tier*2,desc:notes[k]||o.desc||o.use[1],qty:k==='ammo'?6:expendables[k]?.n||1})
 }
 return list
}
const provisions={
 food:[2,'Restore 32 food.'],bannock:[2],stew:[4,'Restore 65 food and recover faster for two minutes.'],
 dressing:[3,'Stop bleeding and restore 35 health.'],wedge:[3,'Double the next three pick strokes on a seam.'],
 oil:[3,'Extend your lantern’s beam for three minutes.'],lantern:[8,'Light the way at night.'],glass:[10,'Extend your lantern’s reach by half.'],
 rope:[7,'Rig stronger cordage for 10% more drag when reeling in fish.'],spoon:[9,'Fish for pike and muskie with a copper spoon.'],
 tools:[3,'Supply a building crew or a workshop.'],hammer:[6,'Build and repair structures.'],shovel:[5,'Cut or fill the ground.'],pick:[6,'Break stone and iron.'],
 cloth:[2,'Make clothing and dressings.'],grain:[2,'Bake a loaf at a copper range.'],sugar:[2,'Sweeten meals and cordials.']
}
const drugPrices={poultice:5,tonic:5,cordial:7,charcoal:6,laudanum:9,salve:5,willowtea:6,grease:4,nightdrops:8,surgeon:14}
const herbUses={yarrow:'Make a poultice to stop bleeding.',willow:'Brew tea to reduce pain.',juniper:'Distil a warming cordial.',gum:'Make a salve to prevent bleeding.',hemlock:'Poison arrows at a bench.'}
const bought={fish:1,meat:1,furs:1,hide:1,pelt:2,berries:1,...Object.fromEntries(Object.entries({...finds,...deepFinds}).map(([k,o])=>[k,max(1,Math.floor(o.base/155))]))}
const extraMeals=Object.keys(dishes).filter(k=>k!=='bannock')
function groceries(s){
 const list=[]
 for(const t of markets[s.id.split('.')[0]]||[])for(const kind of ['wood','metal','cloth']){
  const m=tiers[t][kind]
  list.push({k:m.key,base:2+t,role:1,name:m.name,desc:'Tier '+t+' · '+m.region})
 }
 for(const [k,[base,note]] of Object.entries({...provisions,...Object.fromEntries(extraMeals.filter((k,j)=>s.large||j===s.n%extraMeals.length).map(k=>[k,[5]]))})){
  const d=dishes[k],desc=note||benefits[d.effect][1]+' for '+d.seconds/60+' minutes and restore '+d.fill+' food.'
  list.push({k,base,desc,role:1,tackle:k==='rope'||k==='spoon',name:({rope:'Braided hemp rope',spoon:'Copper spoon',bannock:'Bannock bread'})[k]})
 }
 if(s.elven)list.push({k:'thornward',base:10,desc:medicines.thornward.desc,role:2},
  {k:'ribs',base:28,desc:'Load in the hold for repairs at sea.',role:1})
 for(const [k,base] of Object.entries(drugPrices))list.push({k,base,desc:medicines[k].desc,role:2})
 for(const k of Object.keys(herbs))list.push({k,base:3,qty:3,desc:herbUses[k],role:2,sell:1})
 for(const [k,sell] of Object.entries(bought))list.push({k,sell,qty:k==='fish'||k==='berries'?3:k==='meat'?2:1,role:1,onlySell:true,desc:'The store buys these from travellers.'})
 return list
}
function hardware(s){
 const list=[
  ['wood',5,10,'Build walls and floors or feed the fire.'],
  ['peg',2,8,'Join timbers and fit handles.'],
  ['bar',4,3,'Forge armour and tools from steel.'],
  ['stone',4,6,'Build a hearth or a stone wall.'],
  ['drill',14,1,'Bore a passage through rock.'],
  ['wedge',3],['hammer',6],['pick',6],['shovel',5],['tools',3],['oil',3],['lantern',8]
 ]
 if(s.large)list.push(['nsteel',9,1,'Temper two tier 8 edges at a furnace.'])
 return list.map(([k,base,qty,desc])=>({k,base,qty,desc:desc||provisions[k][1]}))
}
const dyes=[0x385668,0x516038,0x286759,0x893934,0x4a4e69,0x37483c,0x9d642e,0x485268,0x416379,0x974931,0x323237,0xaba08e,0x682e49,0x365659,0x2f5348,0x725442,0x764636,0x54454b,0x21626b]
// The old pilots' linings have their original dyes and wardrobe receipts.
const pilots={
 elm:[['deux',11,'North bank'],['vieux',2,'South bank']],
 saint:[['glasshouse',12,'Ferry']],crown:[['bellows',1,'Mail cutter']]
}
function clothes(s,port){
 const list=[[port.id,s.n,port.name],...pilots[port.id]||[]].map(([id,n,name])=>({
  k:'lined.'+id,name:name+' lined cloak',wear:'cloak',tint:dyes[n],base:14,desc:'A wool lining adds 24 warmth in the cold.'
 }))
 for(const [wear,w] of Object.entries(wardrobe)){
  if(w.arms)continue
  const at=slotOf(wear)
  if(!s.large&&['gown','cloak','robe'].includes(wear)&&(s.n+wear.length)%3)continue
  const desc=at==='feet'?'Wear these in place of your boots.':at==='whole'?'Wear this instead of a shirt and trousers.':at==='over'?'Wear this over your clothes.':'Change your '+(at==='legs'?'trousers.':'shirt.')
  list.push({k:'wear.'+wear,wear,name:w.label,base:({feet:6,over:8,whole:10})[at]||4,desc})
 }
 for(const [i,hat] of hats.entries())list.push({k:'hat.'+hat,hat,name:hatNames[hat],base:3+(i%4),desc:'Wear it in place of your hat.'})
 for(const [k,a] of Object.entries(armour)){
  const set=makes[a.make]
  if(set?.source&&set.port!==port.id)continue
  if(a.free||k==='scalebuckler'||!s.large&&(a.make==='mail'||k==='heater'))continue
  const {guard,shot,warm,breath}=piecePower(k,s.tier)
  const desc=k==='cloak'?a.desc:a.at==='shield'?'Spend '+Math.round(100-100*breath)+'% less stamina to block.':'Stop '+guard+'% of cuts and '+shot+'% of shots and add '+warm+' warmth.'
  list.push({k,tier:s.tier,base:s.tier*2+((set?.price||({quilt:7,hide:10,fur:13,mail:19})[a.make])*(a.at==='body'?2:1)||(k==='targe'?14:25)),desc:set?.source?a.desc+' '+desc:desc})
 }
 // Welt cuts cloth for the mill crews. Wardrobe purchases stay in the closet.
 if(port.id==='powder'){
  const [base,desc]=provisions.cloth
  list.push({k:'cloth',base,desc,section:'Cloth by the yard'})
 }
 return list
}
export const clothesOf=p=>lookOf(p,true)
export function ownsClothes(p,o){
 const l=clothesOf(p)
 return !!p.closet?.[o.k]||(!o.tint&&(o.hat?l.hat?.name===o.hat:l.wear.includes(o.wear)))
}
// Tailoring and the glass use the same fit. Nothing underneath is thrown away.
export function tryOn(p,o){
 const l=clothesOf(p),worn={...p.worn}
 if(isArmour(o.k)){
  worn[armour[o.k].at]=o.k
  return {look:l,worn}
 }
 if(o.hat){
  const look=tidyLook({...l,hat:l.hat?.name===o.hat?l.hat:{name:o.hat}})
  if(!look?.hat)return
  delete worn.head
  return {look,worn}
 }
 const slot=slotOf(o.wear),wear=l.wear.filter(k=>slotOf(k)!==slot&&(slotOf(k)!=='whole'||slot==='feet'||slot==='over'))
 const look=tidyLook({...l,wear:[o.wear,...wear],...(o.tint?{second:o.tint}:{})})
 if(!look?.wear.includes(o.wear))return
 if(slot==='feet')delete worn.feet
 else if(slot!=='legs')delete worn.body
 if(slot==='legs'||slot==='whole')delete worn.legs
 return {look,worn}
}
export function cost(s,item){
 return max(1,Math.round(item.base*(1+((s.n*5+item.k.length)%9-4)*.02)))
}
function workbench(s,port){
 const items=benches[s.kind]
 const list=items.map(([k,prop,price,qty=1])=>{
  const [source,demand]=localTrade[k]||[[],[]],trade=source.includes(port.id)?1:demand.includes(port.id)?-1:0
  const food=dishes[k],desc=food?benefits[food.effect][1]+' for '+food.seconds/60+' minutes. '+food.fill+' food.':
   expendables[k]?.use[1]||uses[k]||medicines[k]?.desc||herbUses[k]||provisions[k]?.[1]
  return {k,prop,desc,qty,base:price*(1-.2*trade),lots:(s.large?7:4)+trade*2,section:sign[s.kind]}
 })
 const people=s.people,[name,goods,base]=packs[people]
 list.push({k:'kit.'+people,name,goods,base,lots:2,section:'Local work'})
 if(s.id==='crown.healer')list.push({k:'bath',heal:25,name:'Hot bath',base:2,lots:8,section:'Washhouse',desc:'Restore 25 health once the cooper’s tub holds water.'})
 if(s.kind==='stable')list.push({k:'horse',horse:true,name:'Saddle horse',base:22,lots:2,section:'Mounts',desc:'Saddled at the gate. Marks your map.'})
 if(s.kind==='charts')for(const q of portFinds)
  list.push({k:'chart.'+q.id,name:q.label,base:3,chart:q,lots:4,section:'Soundings',desc:'Mark '+q.find+' on your map. Replaces your waypoint.'})
 return list
}
export function shopPlan(port,l,row,address){
 const slot=trades[port.id]?.findIndex(t=>t[0]===row)??-1
 const trade=trades[port.id]?.[slot],i=trade?4+slot:address?.i??rows[port.id]?.indexOf(row)
 if(!(i>=0))return
 const kind=trade?.[1]||kinds[i],n=address?.n??Object.keys(rows).indexOf(port.id),large=['capital','market','fort'].includes(port.kind)
 const X=l.w/2,Z=l.d/2,f=(n+i)%2?1:-1,grocery=i===1
 const door=2.72,z=-Z+2.52+min(.9,(l.d-6)*.25)+(n%3)*.13
 const solid=[],counters=[],width=min(grocery?7.8:5.6,l.w-1.25)
 for(const role of grocery?[1,2]:[i?i+1:0]){
  const keeper=clerk(port.id,role,n),w=grocery?width/2-.09:width,x=grocery?(role===1?f:-f)*width/4:f*min(.82,(l.w-1.25-width)*.46)
  // Keep the original Narrow Port voices and faces as the two new
  // mill hands change the order in which the town dresses for work.
  if(port.id==='elm')keeper.people??=['gral','dwarf','orc','krell',null,'dwarf','human','elf','vesk'][role]
  counters.push({x,z,w,d:.86,reach:.79,armed:(n+role*2)%5===0,keeper,role})
 }
 const name=trade?counters[0].keeper.name.split(' ')[1]+' '+sign[kind]:counters[0].keeper.name.split(' ')[1]+[' Arms',' & Co.',' Clothiers',' Hardware'][i]
 const s={tier:localTier(port.id),id:port.id+'.'+kind,elven:port.people?.[0]==='elf',kind,name,n,large,door,ceiling:3.22,solid,counters,f,displays:[]}
 if(kind==='bank'){
  s.bank=banks[port.id].people
  s.name=banks[port.id].name
  s.list=[]
  const c=counters[0]
  Object.assign(c,{x:-.35,z:Math.min(.1,-Z+3.65),w:min(4.5,l.w-2.1),armed:false})
  solid.push({x:0,z:(c.z+.43-Z)/2,w:l.w,d:c.z+.43+Z})
  s.guard={x:X-1.12,z:c.z+1.29}
  return s
 }
 if(!trade)s.list=i===0?armoury(s):grocery?groceries(s):i===3?hardware(s):clothes(s,port)
 // A rail across each end keeps the space behind the till private.
 solid.push({x:0,z:(z+.43-Z)/2,w:l.w,d:z+.43+Z})
 const side=s.side={x:f*(X-.72),z:(z+Z)/2+.14,w:.6,d:min(3.2,Z-z-1.18)}
 solid.push(side)
 if(trade){
  s.people=trade[4]||port.people[0]
  s.list=workbench(s,port)
  fitTrade(s,l)
  s.keeps=slot===0
 }
 // Keep walkers clear of the opposite-wall showcase, stove and corner stock when wide enough.
 const floorDepth=Z-z
 if(!trade&&l.w>=8.2&&floorDepth>=3.2){
  solid.push({x:-f*(X-.85),z:(z+Z)/2+.25,w:1.05,d:max(1.8,floorDepth-2.1)})
 }
 if(grocery){
  for(const c of counters){
   const drug=c.role===2,goods=drug?['cordial','tonic','laudanum','charcoal']:['bannock','stew','oil','rope']
   for(const [j,k] of goods.entries())for(const h of [-1,0,1])s.displays.push({k,x:c.x+h*c.w*.28,y:[.7,1.18,1.68,2.18][j],z:-Z+.72,shelf:true,j})
   s.displays.push({k:drug?'tonic':'bannock',x:c.x+Math.sign(c.x)*c.w*.26,y:1.18,z:c.z})
  }
  for(const [i,k] of ['rope','bannock','oil','cordial'].entries())for(const j of [-1,0,1])s.displays.push({k,x:side.x,y:.7+i*.5,z:side.z+f*j*side.d*.23,side:true})
 }
 if(i===3){
  for(const [j,k] of ['oil','hammer','peg','lantern'].entries())for(const h of [-1,0,1]){
   s.displays.push({x:side.x,y:[.56,1.04,1.54,2.04][j]+.15,z:side.z+f*h*side.d*.28,k,side:true})
  }
  for(const [j,k] of ['pick','shovel','pick','shovel'].entries())s.displays.push({x:(j-1.5)*.73,y:1.61,z:-Z+.62,k,rack:true})
  s.displays.push({x:counters[0].x-f*1.17,y:1.17,z,k:'oil'})
 }
 if(i===2){
  for(const [j,k] of [s.list[0].k,'wear.tunic','furCoat'].entries()){
   const x=(j-1)*min(1.55,X*.58)
   s.displays.push({x,y:1.29,z:-Z+.95,k,stand:true})
  }
  for(const [j,k] of ['felt','coif','nasal','straw'].entries())for(const h of [-1,0,1]){
   s.displays.push({x:side.x,y:[.56,1.04,1.54,2.04][j]+.09,z:side.z+f*h*side.d*.28,k:'hat.'+k,side:true})
  }
  s.displays.push({x:counters[0].x+f*1.15,y:1.14,z,k:'hat.fur'})
 }
 if(!i){
  const long=s.list.filter(o=>['musket','scatter'].includes(o.k))
  for(const [j,o] of long.entries())s.displays.push({k:o.k,x:-f*min(1.45,X*.46),y:1.26+j*.37,z:-Z+.61})
  for(const [i,y] of [.56,1.04,1.54,2.04].entries())for(const j of [-1,0,1]){
   s.displays.push({k:i%2?'broadhead':'ammo',x:side.x,y:y+.18,z:side.z+f*j*side.d*.23,side:true})
  }
  s.displays.push({k:'pistol',x:counters[0].x+f*.65,y:.93,z,flat:true},{k:'musket',x:counters[0].x-f*.75,y:.93,z,flat:true})
 }
 return s
}

export const shopDay=time=>Math.floor((time-80)/2400)
const lots=(n,k)=>14+(n+k.length)%3
const shelfCount=(s,o)=>o.lots??(o.k==='ammo'?max(lots(s.n,'powder'),lots(s.n,'shot')):(o.qty>1?14:s.large?6:3)+(s.n+o.k.length)%3)
// Shops store what was sold, not what remains. Keep the fuller shelf
// even when this port used to receive more of one than the other.
export function restoreShelves(w){
 for(const [n,id] of Object.keys(rows).entries()){
  const sold=w.shops?.[id+'.gun']?.sold
  if(!sold||sold.powder==null&&sold.shot==null)continue
  const left=k=>lots(n,k)-(sold[k]||0),full=shelfCount({n},{k:'ammo'})
  sold.ammo=min(sold.ammo??full,full-max(left('powder'),left('shot')))
  delete sold.shot;delete sold.powder
 }
}
export function remaining(w,s,o){
 const a=w.shops?.[s.id]
 return shelfCount(s,o)-(a?.day===shopDay(w.time)?a.sold[o.k]||0:0)
}
export const buyingPrice=(s,o)=>o.sell??max(1,Math.floor(cost(s,o)*.48))
// The barrel must be pointing over the counter at the keeper.
export function threatened(here,town,q){
 if(!here)return
 const {s,l,x,z}=here,yaw=q.yaw-town.yaw+l.a
 return s.counters.find(c=>{
  const dx=c.x-x,dz=c.z-c.reach-z,r=dx*sin(yaw)-dz*cos(yaw)
  return z>c.z+.53&&r>.75&&r<4.2&&abs(dx*cos(yaw)+dz*sin(yaw))<.42&&abs(1.61+Math.tan(q.pitch)*r-1.42)<.4
 })
}
export function counterAt(s,x,z){
 return s.counters.find(c=>abs(c.x-x)<=c.w/2+.06&&z>=c.z&&z-c.z<3.2)
}
