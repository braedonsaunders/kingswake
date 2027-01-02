import {cargoKeys} from '../shared/goods.js'
import {amountOf,copper,exactCoin} from '../shared/purse.js'

// A snapshot has one denomination for all balances and outstanding bills.
// Keep the goods version unchanged. Older goods versions are *archived*.
// Copy only changed branches. Never put disk units into a running world.
const charges=new Set(['gold','fine','pay','price','fee','gross','bounty','wage','assessed'])
// The province has one entry per harvested resource, sometimes many
// thousands. These are respawn times and hit counts, never balances.
const resources=new Set(['felled','picked','damage','taken'])
function project(record,convert){
 const seen=new WeakMap()
 function visit(o,field,parent){
  if(!o||typeof o!=='object'||ArrayBuffer.isView(o))return o
  if(seen.has(o))return seen.get(o)
  const keys=Object.keys(o)
  // Every hull carries the full catalogue, including zero counts. Only
  // skip exact flat cargo lists. Loot, town tills and older mixed bags
  // can have actual money among the goods.
  if((field==='goods'||field==='held')&&keys.length===cargoKeys.length&&
   keys.every((k,i)=>k===cargoKeys[i]&&typeof o[k]==='number'))return o
  let out=o
  for(const k of keys){
   if(field==='province'&&o===record.w?.province&&resources.has(k))continue
   const v=o[k]
   // Routes keep their spending apart from cargo quantities. On the town
   // board buy and sell are prices per crate, to is a stock target.
   const price=typeof v==='number'&&(charges.has(k)||
    k==='1'&&Array.isArray(o)&&o[0]==='gold'||
    (k==='buy'||k==='sell')&&'to' in o||
    (k==='spent'||k==='made')&&parent==='lines'||
    k==='net'&&field==='receipt'||k==='settle'&&'price' in o||
    (k==='last'||k==='took')&&field==='line'&&'jobs' in o||
    (k==='reward'||k==='marks')&&parent==='open'||
    k==='cost'&&('owner' in o||parent==='open'||'reward' in o))
   if(!price&&(!v||typeof v!=='object'))continue
   const next=price?convert(v):visit(v,k,field)
   if(next===v)continue
   if(out===o)out=Array.isArray(o)?o.slice():{...o}
   out[k]=next
  }
  seen.set(o,out)
  return out
 }
 // No currency in the terrain, course ghosts or chat history.
 return {...record,w:visit(record.w),people:visit(record.people),deliveries:visit(record.deliveries)}
}
// Never abandon the rest of the lake for one broken calculation. Round
// legacy fractions too. The largest safe integer itself loses one copper
// when projected through the live balance, so use the round-trip limit.
const limit=copper(amountOf(Number.MAX_SAFE_INTEGER))
function diskCoin(n){
 const value=copper(n)
 if(Number.isSafeInteger(value))return value
 console.warn('Invalid coin amount in lake. Kept the other balances.')
 return Number.isFinite(n)?Math.sign(n)*limit:0
}
export function coinSave(record){
 if(record.currency==='copper')return record
 const saved=project(record,diskCoin)
 saved.currency='copper'
 return saved
}
export function readCoins(saved){
 if(!saved?.w)return saved
 const legacy=saved.currency===undefined
 if(!legacy&&saved.currency!=='copper')throw Error('Unknown currency')
 const live=project(saved,n=>{
  if(legacy)return amountOf(diskCoin(n))
  if(!Number.isSafeInteger(n))throw Error('Invalid saved coin amount')
  const value=amountOf(n)
  if(!exactCoin(value)||copper(value)!==n)throw Error('Coin amount out of range')
  return value
 })
 delete live.currency
 if(legacy)for(const p of Object.values(live.people||{}))p.newCoin=true
 return live
}
