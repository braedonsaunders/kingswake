import {emptyJobs,jobById} from '../shared/jobs.js'
import {standings,earn} from '../shared/regard.js'
import {isPort,shores} from '../shared/harbors.js'
import {founders} from '../shared/peoples.js'

function refund(p,letter){
 // 1 and 2 marked free outward and return copies. Only a receipt has a price.
 const paid=typeof letter==='number'?letter>2?letter:0:letter?.cost??letter?.price??letter?.paid
 const bill=typeof paid==='number'?{gold:paid}:paid
 for(const [k,n] of Object.entries(bill||{})){
  if(!Number.isSafeInteger(n)||n<=0)continue
  if(k==='gold')p.gold=(p.gold||0)+n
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
