import {amountOf,copper,exactCoin} from '../shared/purse.js'

// A snapshot has one denomination for all balances and outstanding bills.
// Keep the goods version unchanged. Older goods versions are *archived*.
// Copy only changed branches. Never put disk units into a running world.
const charges=new Set(['gold','fine','pay','price','fee','gross','bounty','wage','assessed'])
function project(record,convert){
 const seen=new WeakMap()
 function visit(o,field,parent){
  if(!o||typeof o!=='object'||ArrayBuffer.isView(o))return o
  if(seen.has(o))return seen.get(o)
  let out=o
  for(const k of Object.keys(o)){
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
export function coinSave(record){
 if(record.currency==='copper')return record
 const saved=project(record,n=>{
  // A sum such as .1+.2 rounds to its copper. It must never stop a save.
  if(!Number.isSafeInteger(copper(n)))throw Error('Invalid coin amount')
  return copper(n)
 })
 saved.currency='copper'
 return saved
}
export function readCoins(saved){
 if(!saved?.w)return saved
 const legacy=saved.currency===undefined
 if(!legacy&&saved.currency!=='copper')throw Error('Unknown currency')
 const live=project(saved,n=>{
  if(!Number.isSafeInteger(n))throw Error('Invalid saved coin amount')
  const value=legacy?n:amountOf(n)
  if(!exactCoin(value)||!legacy&&copper(value)!==n)throw Error('Coin amount out of range')
  return value
 })
 delete live.currency
 if(legacy)for(const p of Object.values(live.people||{}))p.newCoin=true
 return live
}
