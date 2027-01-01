import {localTrade} from './refining.js'
import {minedOnly,wares,wareKeys,sells,pays,costs,afford} from './market.js'
import {keepOf} from './townLife.js'
import {shores} from './harbors.js'
// What a town sends out on its barges and what comes back, what its own market
// asks and pays, and what its workshops can be told to make. The rules only:
// server/routes.js carries them out and the town book reads the same ones.
const {floor,ceil,round,min,max}=Math
// One market crate to a barge, wheeled out twenty at a time.
export const load=100,barrow=20
// A specialist order can leave with one small parcel. A full barrow
// still carries twenty, even on a route collecting five at a time.
export const parcel=k=>wares[k]?.pattern||Object.hasOwn(localTrade,k)&&wares[k].base>=40?5:barrow
export const packed=(k,n)=>Math.floor(Math.min(load,n)/parcel(k))*parcel(k)
// Every landing has its own barge and its own two people.
export {berths} from './works.js'
import {roomFor,storesOf} from './stores.js'
// ---- Where to, and what for ---------------------------------------------------
export const townId=h=>'town.'+h.id
export const isTown=to=>typeof to==='string'&&to.startsWith('town.')
export const townOf=(v,to)=>isTown(to)&&v.holds?.find(h=>townId(h)===to)||null
export const sendable=['best','none',...wareKeys]
const cargo=wareKeys.filter(k=>!minedOnly(k))
const bringable=['gold','folk',...cargo]
// Crowns stay behind for wages and wishes. Nobody spends the last of them on cloth.
export const purseLeft=20
export const spare=(d,k,folk=0)=>max(0,floor((d.stock[k]||0)-max(d.kept?.[k]||0,keepOf(d,k)+(k==='food'?folk*3:0))))
// A harbour of the lake sells only what it makes. A town sells what stands on its board.
export const fetchable=to=>isTown(to)?cargo:cargo.filter(k=>sells(to,k))
export function routeError(v,h,line,mine=()=>true){
 const {to,send,bring}=line
 if(!sendable.includes(send)||!bringable.includes(bring))return 'Choose what she carries'
 if(isTown(to)){
  const t=townOf(v,to)
  if(!t||t===h)return 'Choose another town'
  if(!v.builds.some(b=>b.done&&(b.kind==='wharf'||b.kind==='harbour')&&Math.hypot(b.x-t.x,b.z-t.z)<120))return t.name+' has no landing for her to tie up at'
  if(bring==='folk')return 'New people come from the harbours'
  if(!mine(t)&&!v.builds.some(b=>b.done&&b.kind==='market'&&Math.hypot(b.x-t.x,b.z-t.z)<120))return t.name+' has no market'
  return ''
 }
 if(typeof to!=='string'||!Object.hasOwn(shores,to))return 'Choose a harbour'
 if(wares[bring]&&!sells(to,bring))return 'They do not sell that there'
 return ''
}
// What would fetch the most there today, out of what can be spared.
export function bestLoad(w,d,to,folk=0){
 let best=null,most=0
 for(const k of wareKeys){const n=packed(k,spare(d,k,folk));if(!n)continue;const got=pays(w,to,k,n)||0;if(got>most){most=got;best=k}}
 return best
}
export function loadOf(w,d,line,folk=0){
 if(line.send==='none')return null
 if(line.send!=='best')return line.send
 if(!isTown(line.to))return bestLoad(w,d,line.to,folk)
 const v=w.province,t=townOf(v,line.to),other=t&&v.hearths?.[t.id]
 if(!other)return null
 const yards=storesOf(v,t)
 let best=null,most=0
 for(const k of wareKeys){
  const room=roomFor(k,yards)-other.stock[k],want=line.free?room:wantedNow(other,k,room)
  const n=packed(k,min(want,spare(d,k,folk)))
  const worth=line.free?n:givesFor(other,k,n)
  if(worth>most){best=k;most=worth}
 }
 return best
}
// What a round trip to a harbour would come to at today's prices.
export function reckon(w,d,line,folk=0){
 const k=loadOf(w,d,line,folk),n=k?packed(k,spare(d,k,folk)):0,got=n&&!isTown(line.to)?pays(w,line.to,k,n)||0:0
 if(!wares[line.bring])return {k,n,got,back:0,cost:0,gold:got}
 const purse=got+(d.kept?0:max(0,floor((d.stock.gold||0)-purseLeft))),back=isTown(line.to)?0:min(load,afford(w,line.to,line.bring,purse)),cost=back?costs(w,line.to,line.bring,back):0
 return {k,n,got,back,cost,gold:got-cost}
}
// ---- A market of one's own ----------------------------------------------------
// {sell,buy,to}: crowns for a hundred, and how many the town would like to have.
// Nought is not traded. Nothing below the line of what is kept is ever sold.
export const bounds=k=>[ceil(wares[k].base*.3),wares[k].base*4]
export const priceOf=(d,k)=>{
 const price=d.board?.[k]||{sell:wares[k].base,buy:0,to:0}
 return minedOnly(k)?{...price,sell:0}:price
}
// A town that paid more than it asked would be emptied by the first clever visitor.
export function setPrice(d,k,{sell,buy,to}){
 if(typeof k!=='string'||!Object.hasOwn(wares,k)||minedOnly(k)&&sell>0)return false
 const was=priceOf(d,k),[low,high]=bounds(k),tidy=(n,old)=>n===undefined?old:Number.isFinite(n)?n<=0?0:max(low,min(high,round(n))):old
 const o={sell:tidy(sell,was.sell),buy:tidy(buy,was.buy),to:to===undefined?was.to:Number.isFinite(to)?max(0,min(5000,round(to))):was.to}
 if(o.sell&&o.buy>=o.sell)return false
 ;(d.board??={})[k]=o;return true
}
export const asksFor=(d,k,n)=>{const {sell}=priceOf(d,k);return sell&&Number.isInteger(n)&&n>0?max(1,ceil(sell*n/100)):null}
export const givesFor=(d,k,n)=>{const {buy}=priceOf(d,k);return buy&&Number.isInteger(n)&&n>0?floor(buy*n/100):null}
// How many could change hands: out of the store, or into it.
export const forSale=(d,k,folk=0)=>priceOf(d,k).sell?spare(d,k,folk):0
export function wantedNow(d,k,room=Infinity){
 const {buy,to}=priceOf(d,k);if(!buy)return 0
 return max(0,min(floor(to-(d.stock[k]||0)),floor(room),floor(max(0,(d.stock.gold||0)-max(purseLeft,d.kept?.gold||0))*100/buy)))
}
// Boats that happen to pass will not pay more than a thing is worth.
export const passing=(d,k,folk=0)=>priceOf(d,k).sell<=wares[k].base?min(40,forSale(d,k,folk)):0
// ---- What the place can make --------------------------------------------------
// The first is what they do unless they are told otherwise.
export const makes={sawpit:['peg','maplepins'],smokeShed:['whitefish'],woodyard:['wood','sugar','maple','gum','peg','maplepins'],mine:['rich','ore','nickel','garnet','soapstone','goldOre','silverOre','cart'],smelter:['bar','mould','nsteel','ammo','gunparts'],fishery:['food','fish'],garden:['food','grain'],smithy:['','tools']}
// ground: what shared/holds.js layOfLand says, with the maples counted.
export function makeError(kind,k,ground){
 if(!makes[kind]?.includes(k))return 'Nobody makes that here'
 if(k==='sugar'&&!(ground.maples>=6))return 'It takes six sugar maples close by'
 if(k==='fish'&&!(ground.deep>=2.5))return 'The water is too shallow for a catch worth salting'
 if(k==='grain'&&!(ground.soil?.yield>=.9))return 'The soil is too poor for grain'
 return ''
}
export const madeAt=b=>b.makes??makes[b.kind]?.[0]??''
