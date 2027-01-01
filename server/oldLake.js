import {plusCoin} from '../shared/purse.js'
import {emptyJobs,jobById,readJob} from '../shared/jobs.js'
import {standings,earn} from '../shared/regard.js'
import {isPort,shores} from '../shared/harbors.js'
import {founders} from '../shared/peoples.js'

function refund(p,letter){
 // 1 and 2 marked free outward and return copies. Only a receipt has a price.
 const paid=typeof letter==='number'?letter>2?letter:0:letter?.cost??letter?.price??letter?.paid
 const bill=typeof paid==='number'?{gold:paid}:paid
 for(const [k,n] of Object.entries(bill||{})){
  if(!Number.isSafeInteger(n)||n<=0)continue
  if(k==='gold')p.gold=plusCoin(p.gold||0,n)
  else if(Object.hasOwn(p.goods||{},k))p.goods[k]+=n
 }
}
export function restoreStanding({w,people}){
 const lake=w.realm
 if(lake?.store)w.parcels={...lake.store,...w.parcels}
 for(const p of Object.values(people)){
  p.standing=standings(p.standing)
  const old=p.realm
  if(old?.bale)p.bale??=old.bale
  for(const letter of Object.values(old?.letters||{}))refund(p,letter)
  const done=new Set(old?.friends||[])
  for(const [id,t] of Object.entries(lake?.tales||{}))if(t?.closed)done.add(id)
  for(const id of done)if(isPort(id))earn(p,{[founders(shores[id])]:5})
  restorePages(p)
  // A court letter was shared by the lake. Keep an answer already chosen
  // and resume at the sender, without another payment for a closed letter.
  for(const [key,t] of Object.entries(lake?.tales||{})){
   const id='letter-'+key
   if(!t||!jobById(id))continue
   const book=p.jobs??=emptyJobs()
   if(book.done[id]||book.open[id])continue
   const b=[0,1,2].includes(t.choice)?[t.choice]:[]
   if(t.closed)book.done[id]={b}
   else{
    book.open[id]={s:b.length?2:0,n:0,b}
    if(old?.track===key&&!book.track)book.track=id
   }
  }
  restoreCounters(w,p)
  restoreShelves(w,p)
  delete p.realm;delete p.quests;delete p.rumour
  if(p.justice){
   delete p.justice.renown;delete p.justice.heal
   for(const entry of Object.values(p.justice.towns||{}))delete entry.standing
  }
 }
 delete w.realm
}

// The old journal counted the first reply. Jobs count it as acceptance when
// it was the only reply. Every subsequent choice is still in printed order.
const forks=new Set(['toll','oak','elm','rook','crown','hook','ache','snow','charcoal'])
function restorePages(p){
 const old=p.quests
 if(!old)return
 const book=p.jobs??=emptyJobs()
 for(const group of ['done','open'])for(const [key,record] of Object.entries(old[group]||{})){
  const id=['crown','cairn'].includes(key)?key:'town-'+key
  if(!jobById(id)||book.done[id]||book.open[id])continue
  const path=group==='open'?record.path:record
  if(!Array.isArray(path))continue
  const b=path.slice(forks.has(key)?0:1)
  if(group==='done')book.done[id]={b}
  else{
   book.open[id]={s:b.length,n:0,b,base:record.base||{}}
   if(old.track===key&&!book.track)book.track=id
  }
 }
 if(old.stays?.length)book.stays=[...new Set([...(book.stays||[]),...old.stays])]
}

// Before the joint journal the market stalls stamped the traveller’s tales.
// A receipt closes the page without a second payment. The old ballot recorded
// that a vote was cast but never which candidate, so keep its sealed count.
function restoreCounters(w,p){
 if(!p.tales?.length)return
 const stamps=new Set(p.tales),book=p.jobs??=emptyJobs()
 const has=k=>stamps.has(k)
 function restore(id,paid,...steps){
  if(book.done[id]||book.open[id]||!jobById(id))return
  if(paid){book.done[id]={b:paid};return}
  for(const [flag,s,b=[]] of steps)if(has(flag)){
   book.open[id]={s,b,n:0}
   break
  }
 }
 restore('crown-scale',has('crown-paid')&&[1,0,0],['crown-short',2,[1,0]],['crown-scale',1,[1]])
 restore('deux-boot',has('deux-shod')&&[1],['deux-boot',1])
 restore('deux-letter',has('deux/37-7/first/1')&&[0],['deux-delivered',2],['deux-school',1],['deux-letter',0])
 restore('deux-iron',w.province?.sites?.open?.['deux.cloche']&&has('deux-iron')&&[0,1,0],
  ['deux-iron',4,[0,1]],['deux-sling',3,[0]],['deux-north',has('deux-south')?2:1],['deux-south',0],['deux-quiet',0])
 restore('deux-early',has('deux-early')&&[0],['deux-late',1])
 restore('deux-pocket',has('deux-pocket')&&[1])
 restore('deux-votes',has('deux-counted')&&[0,1],['deux-votes',1,[0]],['deux-minutes',0])
 restore('fork-free',has('fork-paid')&&[0],['fork-free',1],['fork-list',0])
 for(const [i,mark,id] of [[2,'hotel','drift-bell'],[3,'cafe','saint-sun'],[4,'shop','rook-boots']]){
  restore(id,has('glasshouse/'+mark+'/first/1')&&[0],['glasshouse/parcels/first/'+i,mark==='shop'?0:1])
 }
}

// Saved stories from before the shops acquired their top shelves.
function restoreShelves(w,p){
 for(const id of Object.keys(p.jobs?.done||{})){
  if(w.province?.jobs?.changes?.[id])continue
  const e=readJob(id,p.jobs)
  if(!e?.changes?.keep||!isPort(e.job._place))continue
  const province=w.province??={},jobs=province.jobs??={},changes=jobs.changes??={}
  changes[id]={...e.changes,place:e.job._place,by:p.name,end:e.end}
 }
}
