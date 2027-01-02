import {lotAt,wardAt,lotExcluded} from './lots.js'
import {lotCounter,lotLocal,lotBase,lotPlan} from './lotPlan.js'
import {otherCivic} from './otherWards.js'
import {anchorCivic} from './anchorWards.js'
import {lotKeeper,stallKeeper} from './lotKeeper.js'
import {householdClerk} from './shopTalk.js'
import {sign,shopStock} from './shops.js'
import {territory} from './justice.js'
import {localTier} from './ladder.js'
import {shores,ports} from './harbors.js'

// Use different bits from the survey's choice of building. A tannery
// street still needs somebody to sell bread and mend a coat.
const shops=['general','cloth','general','healer','baker','charts','hardware','general']
const crafts=['tanner','jeweller','chandler','fletcher','cloth','hardware']
const district={
 'The Wool Green':'cloth','Goldsmiths’ Rise':'jeweller','The High Steps':'healer',
 'The Carters':'hardware','The Dye Vats':'cloth','The North Watch':'fletcher',
 'Tanners’ Bank':'tanner','Ragged Hem':'baker','Anchor Market':'general','Belfry Hill':'charts'
}
export function lotTrade(lot){
 const n=lot.seed>>>8
 if(!lotCounter(lot))return null
 if(lot.trade&&lot.trade!=='bank'&&Object.hasOwn(sign,lot.trade))return lot.trade
 if(lot.kind==='smithy')return n%3?'gun':'hardware'
 if(lot.kind==='inn')return 'baker'
 if(lot.kind==='market')return ['market','general','baker','market','healer'][n%5]
 const ward=wardAt(lot.x,lot.z)
 if((n>>>7)%3===0&&district[ward?.name])return district[ward.name]
 if(lot.kind==='workshop'){
  if(ward?.trade==='workshop'&&(n>>>7)%3===0)return {dwarf:'jeweller',elf:'fletcher',orc:'tanner',vesk:'chandler'}[lot.people]||'hardware'
  return crafts[n%crafts.length]
 }
 return shops[n%shops.length]
}

// Same cycle as the market frames. Match the food on the slab and the
// goods in the baskets. At night the traders take their change home.
const squares=new Map(),cell=n=>Math.floor(n/32),block=(i,j)=>i+j*4096
for(const o of [...anchorCivic,...otherCivic])if(o.kind==='stall'){
 for(let i=cell(o.x-4);i<=cell(o.x+4);i++)for(let j=cell(o.z-4);j<=cell(o.z+4);j++){
  const key=block(i,j)
  if(!squares.has(key))squares.set(key,[])
  squares.get(key).push(o)
 }
}
const goods=['general','baker','market','healer','cloth','chandler','market','general']
const shopsByLot=new WeakMap()
function shelves(s,port){
 const list=shopStock(s,port)
 if(s.stall&&s.trader%8===0){
  return [{k:'berries',qty:3,base:2,sell:1,desc:'A punnet of berries.'},...list.filter(o=>o.k!=='berries')]
 }
 return list
}
export function lotShop(lot){
 const known=shopsByLot.get(lot)
 if(known)return known
 const stall=lot.kind==='stall',kind=stall?goods[lot.trader%8]:lotTrade(lot)
 if(!kind)return null
 const ward=wardAt(lot.x,lot.z),port=shores[lot.city||ward?.city]||territory(lot)
 const person=stall?stallKeeper(lot):lotKeeper(lot),id=stall?person.key:lot.id,role=({gun:0,general:1,cloth:3,hardware:4})[kind]??5
 const keeper=householdClerk(person,role,kind)
 const bench=stall?{x:0,z:.71,w:2.92,d:.63,reach:1.16}:lotCounter(lot)
 const counter={...bench,armed:kind==='gun'||(person.seed>>>20)%7===0,role,keeper,key:person.key??id+'.keeper'}
 const name=person.name.split(' ')[0]+' · '+(lot.kind==='inn'?'Inn':sign[kind])
 const s={lot:id,id:port.id+'.'+id,kind,name,people:person.people,large:lot.tier===3,
  stall,trader:lot.trader,inn:lot.kind==='inn',
  tier:localTier(port.id),elven:person.people==='elf',n:ports.indexOf(port),door:stall?0:lotPlan(lot).door,
  counters:[counter],displays:[]}
 // Load the catalogue on first use. A street full of people needs just
 // the name, shop hours and a place to stand.
 let list
 Object.defineProperty(s,'list',{enumerable:true,get:()=>list??=shelves(s,port)})
 shopsByLot.set(lot,s)
 return s
}
export function lotShopAt(chart,q,porch=0){
 if(!q)return
 const booths=squares.get(block(cell(q.x),cell(q.z)))
 if(booths){
  let best=Infinity,here
  for(const o of booths){
   const {x,z}=lotLocal(o,q.x,q.z)
   if(Math.abs(x)>1.51||z<1.06||z>3.45||lotExcluded(o.x,o.z,o.w/2))continue
   const y=chart.height(o.x,o.z)
   if(Math.abs(q.y-y)>.8)continue
   // At a corner two booths share a customer. Prefer the one ahead.
   const score=x*x+z*z-8*Math.cos((q.yaw||0)+o.yaw)
   if(score>=best)continue
   best=score
   const s=lotShop(o)
   here={s,x,z,l:{x:o.x,z:o.z,a:o.yaw,w:o.w,d:7,y,shop:s}}
  }
  if(here)return here
 }
 const lot=lotAt(q.x,q.z)||porch&&lotAt(q.x,q.z,porch)
 if(!lot)return
 const {x,z}=lotLocal(lot,q.x,q.z),{w,d}=lot
 if(Math.abs(x)>=w/2||z<=-d/2||z>=d/2+porch)return
 const s=lotShop(lot)
 if(!s)return
 const y=lotBase(chart,lot)
 if(Math.abs(q.y-y)>(porch?1.6:.8))return
 return {s,x,z,l:{x:lot.x,z:lot.z,a:lot.yaw,w,d,y,shop:s}}
}
