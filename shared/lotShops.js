import {lotAt,wardAt} from './lots.js'
import {lotCounter,lotLocal,lotBase,lotPlan} from './lotPlan.js'
import {lotKeeper} from './lotKeeper.js'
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

const shopsByLot=new WeakMap()
export function lotShop(lot){
 const known=shopsByLot.get(lot)
 if(known)return known
 const kind=lotTrade(lot)
 if(!kind)return null
 const ward=wardAt(lot.x,lot.z),port=shores[ward?.city]||territory(lot)
 const person=lotKeeper(lot),role=({gun:0,general:1,cloth:3,hardware:4})[kind]??5
 const keeper=householdClerk(person,role,kind)
 const counter={...lotCounter(lot),armed:kind==='gun'||(lot.seed>>>20)%7===0,role,keeper,key:lot.id+'.keeper'}
 const name=person.name.split(' ')[0]+' · '+(lot.kind==='inn'?'Inn':sign[kind])
 const s={lot:lot.id,id:port.id+'.'+lot.id,kind,name,people:lot.people,large:lot.tier===3,
  tier:localTier(port.id),elven:lot.people==='elf',n:ports.indexOf(port),door:lotPlan(lot).door,
  counters:[counter],displays:[]}
 // Load the catalogue on first use. A street full of people needs just
 // the name, shop hours and a place to stand.
 let list
 Object.defineProperty(s,'list',{enumerable:true,get:()=>list??=shopStock(s,port)})
 shopsByLot.set(lot,s)
 return s
}
export function lotShopAt(chart,q,porch=0){
 if(!q)return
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
