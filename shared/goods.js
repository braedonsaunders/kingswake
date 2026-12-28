// Read-only views for prices, recipes and the inventory. Only the server moves goods.
import {townHere,manages,stockOf,roomFor,storesOf} from './stores.js'
export {manages,townHere,stockOf,purse,carried,suppliesAt} from './stores.js'
import {specs} from './navy.js'

export const crateSize=100
export const cargoNames={wood:'timber',stone:'stone',ore:'iron',food:'rations',fish:'fish',furs:'furs',sugar:'maple sugar',grain:'grain',cloth:'cloth',tools:'tools'}
export const cargoKeys=Object.keys(cargoNames)
export const loadOf=goods=>cargoKeys.reduce((sum,k)=>sum+(goods?.[k]||0),0)
export const weights={wood:2,stone:3,ore:3,food:.5,fish:.5,grain:1,sugar:1,cloth:1.5,furs:1.5,tools:2}
export function burden(p){
 const weight=cargoKeys.reduce((n,k)=>n+weights[k]*(p.goods?.[k]||0),0)
 const free=200,most=400
 return {weight,free,most,slow:Math.min(1,Math.max(0,(weight-free)/(most-free)))}
}
export function fits(p,k){
 if(!Object.hasOwn(weights,k))return 0
 const {weight,most}=burden(p)
 return Math.max(0,Math.floor((most-weight)/weights[k]))
}
export const pileDistance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y)
export const holdLimit=s=>Math.max(0,specs(s).cargo-(s.bill?.cargo||0))*crateSize
export function harbourHere(w,p){
 if(!p.travel)return !p.mate&&!p.ship.active?p.ship.port:null
 if(p.travel.deck||p.travel.row||p.travel.swim)return null
 if(p.district)return p.district
 const h=townHere(w,p)
 if(h){
  const b=w.province.builds.find(b=>b.kind==='harbour'&&b.done&&townHere(w,p,b)?.id===h.id)
  if(b)return 'own.'+b.id
 }
 return null
}
export function holdHere(w,p){
 const ship=p.own||p.ship
 return ship&&!ship.active&&ship.port===harbourHere(w,p)?ship:null
}

// The server supplies the actual pier and market positions for this district.
// Never accept a position, a reference to goods or a capacity from the client.
export function nearby(w,p){
 const q=p.travel,v=w.province,here=[]
 if(!(p.hp>0)||p.flight||q?.swim||q?.row||q?.deck)return here
 const add=(at,name,goods,d,info={})=>here.push({at,name,goods,d,mayTake:true,room:()=>Infinity,...info})
 const s=p.ship
 if(s&&!p.mate){
  const distance=q&&p.quay?pileDistance(q,p.quay.pier):0
  if(!q&&(s.active||p.atYard)||holdHere(w,p)&&distance<=12){
   const limit=holdLimit(s)
   add('hold',s.name+' · Hold',s.goods,distance,{limit,room:()=>Math.max(0,limit-loadOf(s.goods))})
  }
 }
 if(!q)return here
 if(p.quay&&loadOf(p.held)&&pileDistance(q,p.quay.market)<=5)
  add('held','Waiting goods',p.held,pileDistance(q,p.quay.market),{room:()=>0})
 const h=townHere(w,p)
 if(h){
  let d=Math.hypot(h.x-q.x,h.z-q.z)
  for(const b of v.builds)if(b.kind==='store'&&b.done&&townHere(w,p,b)?.id===h.id)d=Math.min(d,pileDistance(b,q))
  if(d<=7){
   const goods=stockOf(w,h),capacity=storesOf(v,h)
   add('store',h.name+' · Store',goods,d,{hold:h.id,mayTake:manages(h,p),room:k=>Math.max(0,roomFor(k,capacity)-goods[k])})
  }
 }
 for(const o of v.piles){
  const d=pileDistance(q,o)
  if(d<=3)add('pile','Pile · '+o.by,o.goods,d,{id:o.id})
 }
 return here.sort((a,b)=>a.d-b.d)
}
