// The lake as it is told to whoever is on it. Everything once, and after that
// only what is new: a lake with three hundred houses on it says no more in a
// tenth of a second than an empty one does.
//
// Nothing has to remember to say that it changed. Each part is held up against
// what it was the last time and is stamped with the count of that telling. So
// somebody who missed a few is told, in one go, all that is newer than the last
// they heard, and there is nothing to get out of step.
const long=3000
// The same as it would be on the other side, where undefined is not there and
// a number that is not one is nothing.
function same(a,b){
 if(a===b)return true
 if(typeof a!=='object'||a===null||typeof b!=='object'||b===null)return b===null&&typeof a==='number'&&!Number.isFinite(a)
 if(Array.isArray(a)){
  if(!Array.isArray(b)||a.length!==b.length)return false
  for(let i=0;i<a.length;i++)if(!same(a[i]===undefined?null:a[i],b[i]))return false
  return true
 }
 if(Array.isArray(b))return false
 let n=0
 for(const k in a){const x=a[k];if(x===undefined)continue;if(!same(x,b[k]))return false;n++}
 for(const k in b)n--
 return n===0
}
const copy=v=>typeof v==='object'&&v!==null?JSON.parse(JSON.stringify(v)):typeof v==='number'&&!Number.isFinite(v)?null:v

// Things by name, each with when it last changed, and what is gone since when.
function shelf(born){
 const kept=new Map(),lost=new Map()
 let seen=0
 return {
  born,
  put(k,v,at){
   const e=kept.get(k)
   if(!e){kept.set(k,{v:copy(v),at,seen});lost.delete(k);return true}
   e.seen=seen
   if(!same(v,e.v)){e.v=copy(v);e.at=at}
   return false
  },
  sweep(at){for(const [k,e] of kept)if(e.seen!==seen){kept.delete(k);lost.set(k,at)}seen++},
  forget(before){for(const [k,at] of lost)if(at<=before)lost.delete(k)},
  // In the order they came, for those that stand in a row.
  since(n,row=false){
   let set,cut
   for(const [k,e] of kept)if(e.at>n)row?(set??=[]).push(e.v):(set??={})[k]=e.v
   for(const [k,at] of lost)if(at>n)(cut??=[]).push(k)
   return set||cut?cut?[set||(row?[]:{}),cut]:[set]:null
  }
 }
}
// These are many, and few of them change. The rest goes by the name it has.
const many=['felled','picked','logs','damage','tracks','taken','vehicles','trunks']
export function tidings(){
 const w=shelf(0),v=shelf(0),builds=shelf(0),heaps=Object.fromEntries(many.map(k=>[k,shelf(0)])),people=new Map()
 let rev=0,from=0,order=[],turned=0,now=null,said=new Map()
 return {
  get rev(){return rev},
  // Look round. What is given is what somebody new would be told.
  look(snap){
   rev++;now=snap;said.clear()
   for(const k in snap.w)if(k!=='province'&&k!=='time'&&snap.w[k]!==undefined)w.put(k,snap.w[k],rev)
   w.sweep(rev)
   const land=snap.w.province
   for(const k in land)if(k!=='builds'&&!heaps[k]&&land[k]!==undefined)v.put(k,land[k],rev)
   v.sweep(rev)
   for(const k of many){const h=heaps[k],all=land[k];for(const id in all)if(all[id]!==undefined)h.put(id,all[id],rev);h.sweep(rev)}
   const ids=land.builds.map(b=>b.id),fresh=new Set()
   for(const b of land.builds)if(builds.put(b.id,b,rev))fresh.add(b.id)
   builds.sweep(rev)
   // New ones go at the end over there. Anything else has to be said.
   if(ids.length!==order.length||ids.some((id,i)=>id!==order[i])){
    const here=new Set(ids),was=order.filter(id=>here.has(id)&&!fresh.has(id)).concat([...fresh])
    if(was.some((id,i)=>id!==ids[i]))turned=rev
    order=ids
   }
   const here=new Set()
   for(const p of snap.players){
    here.add(p.id);let s=people.get(p.id);if(!s)people.set(p.id,s=shelf(rev))
    for(const k in p)if(p[k]!==undefined)s.put(k,p[k],rev)
    s.sweep(rev)
   }
   for(const id of people.keys())if(!here.has(id))people.delete(id)
   if(rev%long===0){from=rev-long;for(const s of [w,v,builds,...Object.values(heaps),...people.values()])s.forget(from)}
  },
  // All that is newer than the last they heard, as it goes over the line.
  since(n){
   let text=said.get(n);if(text)return text
   if(n<from)text=JSON.stringify({type:'state',rev,...now})
   else{
    const m={type:'state',rev,after:n,time:now.w.time},add=(k,x)=>{if(x)m[k]=x}
    add('w',w.since(n));add('v',v.since(n));add('b',builds.since(n,true));if(turned>n)m.order=order
    for(const k of many)add(k,heaps[k].since(n))
    m.p=now.players.map(p=>{const s=people.get(p.id),x=s.since(n);return s.born>n?[p.id,x?.[0]||{},0]:x?[p.id,...x]:[p.id]})
    text=JSON.stringify(m)
   }
   said.set(n,text);return text
  }
 }
}

const patch=(was,x)=>{
 if(!x)return was
 const o={...was,...x[0]};if(x[1])for(const k of x[1])delete o[k]
 return o
}
// The other side of it: what was heard before, and what is said now. Nothing
// that is already there is written into. Null when something in between is
// missing, which should not be, and then it is best to ask for everything.
export function heed(was,m){
 if(!m.p)return {rev:m.rev||0,w:m.w,players:m.players}
 if(!was||m.after>was.rev)return null
 const land=was.w.province
 let {builds}=land
 if(m.b){
  const [set,cut]=m.b,gone=new Set(cut),left=new Map(set.map(b=>[b.id,b]))
  builds=builds.filter(b=>!gone.has(b.id)).map(b=>{const n=left.get(b.id);if(!n)return b;left.delete(b.id);return n}).concat([...left.values()])
 }
 if(m.order){const by=new Map(builds.map(b=>[b.id,b]));builds=m.order.map(id=>by.get(id))}
 const province=m.v||m.b||m.order||many.some(k=>m[k])?{...patch(land,m.v),builds}:land
 for(const k of many)if(m[k])province[k]=patch(land[k],m[k])
 const before=new Map(was.players.map(p=>[p.id,p]))
 return {rev:m.rev,w:{...patch(was.w,m.w),time:m.time,province},players:m.p.map(([id,set,cut])=>patch(cut===0?null:before.get(id),set&&[set,cut||null])||{id})}
}
