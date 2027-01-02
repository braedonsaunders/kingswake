import {tradeGoods} from './tradeGoods.js'
import {attr,base,per} from './growth.js'
import {shipRoom} from './shipRooms.js'
import {shipLocal} from './cabins.js'
import {usable,furniture,lockers} from './workshop.js'
import {refinedNames,refinedWeights} from './refining.js'
import {unwalled} from './galleyDeck.js'
import {mealNames,mealWeights,benefit} from './meals.js'
import {gearNames,gearWeights} from './weapons.js'
import {gunGoods} from './arms.js'
import {medicineNames,medicineWeights} from './medicine.js'
import {findNames,findWeights} from './materials.js'
// Read-only views for prices, recipes and the inventory. Only the server moves goods.
import {ours} from './clans.js'
import {reach,townHere,manages,stockOf,roomFor,storesOf} from './stores.js'
export {manages,townHere,stockOf,purse,carried,suppliesAt} from './stores.js'
import {carriedWeight,gearWeight,racked} from './equipment.js'
import {works,jettyEnd} from './works.js'
import {specs} from './navy.js'
import {trunks,trunkOf,trunkAccess,lidOf} from './trunks.js'

export const crateSize=100
// These travel as cargo until a seal is broken or metal changes hands.
// Silver is the face value of a pouch or the bank rate for a bar or an old coin.
export const valuables={
 coinPouch:{name:'deckhand’s pouch',weight:.1,silver:5,trust:1},
 pursePouch:{name:'trader’s purse',weight:.5,silver:25,trust:3},
 captainPouch:{name:'captain’s pay bag',weight:2.4,silver:120,trust:7},
 silverPiece:{name:'old silver coin',weight:.04,silver:1},
 goldPiece:{name:'old gold coin',weight:.06,silver:10},
 silverBar:{name:'silver bar',weight:4,silver:100},
 goldBar:{name:'gold bar',weight:6,silver:1000}
}
export const pouch=k=>typeof k==='string'&&Object.hasOwn(valuables,k)&&valuables[k].trust?valuables[k]:null
const byField=field=>Object.fromEntries(Object.entries({...valuables,...tradeGoods}).map(([k,v])=>[k,v[field]]))
export const cargoNames={...mealNames,...medicineNames,...findNames,...gearNames,wood:'timber',stone:'stone',ore:'iron',food:'rations',fish:'fish',furs:'furs',sugar:'maple sugar',grain:'grain',cloth:'cloth',tools:'tools',dressing:'linen dressing',trailbread:'trail bread',stew:'stew',wedge:'splitting wedge',oil:'beacon oil',...Object.fromEntries(Object.entries(gunGoods).map(([k,v])=>[k,v.toLowerCase()])),...refinedNames,stave:'heartwood bow stave',...byField('name'),forgeCoal:'sledge charcoal'}
export const cargoKeys=Object.keys(cargoNames)
export const loadOf=goods=>cargoKeys.reduce((sum,k)=>sum+(goods?.[k]||0),0)
export const weights={...byField('weight'),stave:1,...refinedWeights,...mealWeights,...medicineWeights,...findWeights,...gearWeights,wood:2,stone:3,ore:3,food:.5,fish:.5,grain:1,sugar:1,cloth:1.5,furs:1.5,tools:2,dressing:1,trailbread:.5,stew:1,wedge:1,oil:1,ammo:.03,gunparts:1.5,forgeCoal:1}
export function burden(p){
 // Whatever somebody has on their back is carried as well.
 const weight=cargoKeys.reduce((n,k)=>n+weights[k]*(p.goods?.[k]||0),carriedWeight(p))
 // A strong back carries more before it slows.
 const free=(benefit(p,'carry')?250:200)+per.carry*(attr(p,'strength')-base),most=400
 return {weight,free,most,slow:Math.min(1,Math.max(0,(weight-free)/(most-free)))}
}
export function fits(p,k,limit=400){
 const unit=Object.hasOwn(weights,k)?weights[k]:gearWeight(k)
 if(!(unit>0))return 0
 const {weight}=burden(p)
 return Math.max(0,Math.floor((limit-weight+1e-9)/unit))
}
export const pileDistance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y)
export const shipLoad=s=>(s.pocket?.n||0)+loadOf(s.goods)+racked(s).length
export const holdLimit=s=>Math.max(0,specs(s).cargo-(s.bill?.cargo||0))*crateSize
function harbourHere(w,p){
 if(!p.travel)return !p.mate&&!p.ship.active?p.ship.port:null
 if(p.travel.deck||p.travel.row||p.travel.swim)return null
 if(p.district)return p.district
 const h=townHere(w,p)
 if(h){
  // Out on the land one has to be standing by the pier itself.
  const far=Math.hypot(h.x-p.travel.x,h.z-p.travel.z)>=reach
  const b=w.province.builds.find(b=>b.kind==='harbour'&&b.done&&townHere(w,p,b)?.id===h.id&&(!far||Math.hypot(b.x-p.travel.x,b.z-p.travel.z)<reach))
  if(b)return 'own.'+b.id
 }
 return null
}
export function holdHere(w,p){
 const ship=p.own||p.ship
 return ship&&!ship.active&&!ship.waiting&&!ship.eta&&ship.port===harbourHere(w,p)?ship:null
}

// The server supplies the actual pier and market positions for this district.
// Never accept a position, a reference to goods or a capacity from the client.
export const chestSize=b=>works[b.kind]?.capacity||0
// Locked means closed to strangers. The clan has a key.
export const chestOwner=(b,p)=>ours(b.owner,p)
export function chestAccess(w,p,b){
 if(!b?.done||!chestSize(b)||!p.travel||!(pileDistance(b,p.travel)<=3))return false
 if(chestOwner(b,p))return true
 if(b.locked)return false
 const town=townHere(w,p,b)
 return !town||manages(town,p)
}
export function lootNear(w,q){
 if(!q)return []
 const here=[]
 for(const b of w.province.loot||[]){
  if(b.deck?.id!==q.deck?.id)continue
  const d=pileDistance(q.deck||q,b.deck||b)
  if(d>2.65||q.deck&&!q.deck.hull&&!unwalled(q.deck,b.deck))continue
  here.push({at:'loot',id:b.id,name:(b.beast?'Dress · ':b.body?'Search · ':'Loot · ')+b.by,d,goods:b.goods,weapon:b.weapon,lay:b.lay,room:()=>0,mayTake:true,bag:b})
 }
 return here.sort((a,b)=>a.d-b.d)
}
export function nearby(w,p,hand=p.deckhand){
 const q=p.travel,v=w.province
 if(!(p.hp>0)||p.flight||p.soar)return []
 const here=lootNear(w,q)
 const add=(at,name,goods,d,info={})=>here.push({at,name,goods,d,mayTake:true,room:()=>Infinity,...info})
 // A trunk is a chest that goes about.
 for(const b of Object.values(v.vehicles||{}))if(trunkAccess(v,p,b)){
  const t=trunkOf(v,b)||{goods:{},lay:[]},{name,weight}=trunks[b.kind]
  add('chest',name,t.goods,q.ride===b.id?0:Math.hypot(lidOf(b).x-q.x,lidOf(b).z-q.z),{id:b.id,vehicle:true,lay:t.lay,rack:t.rack,mine:chestOwner(b,p),locked:t.locked!==false,weight,room:k=>fits(t,k,weight)})
 }
 if(q?.swim||q?.row||q?.deck)return here.sort((a,b)=>a.d-b.d)
 const {ship:s,goodsQuay:quay}=p
 if(s&&ours(s.id,p)&&!s.board&&!s.lost){
  const at=q?shipLocal(s,q):hand,b=at&&shipRoom(s,at)
  for(const f of b?.furniture||[]){
   const weight=lockers[f.kind]
   if(!weight||!f.goods||!usable(b,f,at))continue
   add('chest',s.name+' · '+furniture[f.kind].name,f.goods,Math.hypot(f.x-at.x,f.z-at.z),
    {id:f.id,fitting:f,lay:f.lay,rack:f.rack,weight,room:k=>fits(f,k,weight)})
  }
 }
 if(s&&(!s.waiting||q?.aboard)&&!s.eta&&!p.mate){
  const own=q&&!quay&&s.port?.startsWith('own.')&&v.builds.find(b=>'own.'+b.id===s.port)
  const pier=own?{...jettyEnd(own,1.2,1.7),y:own.y}:quay?.pier
  const distance=!q||q.aboard?0:pier?pileDistance(q,pier):Infinity
  if(!q||q.aboard||holdHere(w,p)&&distance<=12){
   const limit=holdLimit(s)
   add('hold',s.name+' · Hold',s.goods,distance,{lay:s.lay,rack:s.rack,limit,room:()=>Math.max(0,limit-shipLoad(s))})
  }
 }
 if(!q)return here
 if(quay&&loadOf(p.held)&&pileDistance(q,quay.market)<=5)
  add('held','Waiting goods',p.held,pileDistance(q,quay.market),{lay:p.heldLay,room:()=>0})
 const h=townHere(w,p)
 if(h){
  const fire=v.builds.find(b=>b.kind==='camp'&&b.id===h.id)
  let d=fire?pileDistance(q,fire):Infinity
  for(const b of v.builds)if(b.kind==='store'&&b.done&&townHere(w,p,b)?.id===h.id)d=Math.min(d,pileDistance(b,q))
  if(d<=7){
   const {gold,...goods}=stockOf(w,h),capacity=storesOf(v,h)
   const lay=v.hearths?.[h.id]?.lay||h.lay
   add('store',h.name+' · Store',goods,d,{hold:h.id,lay,rack:v.hearths?.[h.id]?.rack||h.rack,crowns:gold||0,mayTake:manages(h,p),each:roomFor('wood',capacity),room:k=>Math.max(0,roomFor(k,capacity)-(goods[k]||0))})
  }
 }
 for(const b of v.builds){
  if(Math.abs(b.x-q.x)>3||Math.abs(b.z-q.z)>3||!chestAccess(w,p,b))continue
  const weight=chestSize(b)
  add('chest',b.label||works[b.kind].name,b.goods,pileDistance(q,b),{
   id:b.id,lay:b.lay,rack:b.rack,mine:chestOwner(b,p),locked:!!b.locked,weight,room:k=>fits(b,k,weight)})
 }
 for(const o of v.piles){
  const d=pileDistance(q,o)
  if(d<=3)add('pile','Pile · '+o.by,o.goods,d,{id:o.id,lay:o.lay,rack:o.rack})
 }
 return here.sort((a,b)=>a.d-b.d)
}
