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
 for(const k in a){const x=a[k];if(x===undefined)continue;if(x!==b[k]&&!same(x,b[k]))return false;n++}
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
  value:k=>kept.get(k)?.v,
  put(k,v,at,ready=false){
   const e=kept.get(k)
   if(!e){kept.set(k,{v:ready?v:copy(v),at,seen});lost.delete(k);return true}
   e.seen=seen
   if(ready?!identical(v,e.v):!same(v,e.v)){e.v=ready?v:copy(v);e.at=at}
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
const identical=(a,b)=>a.length===b?.length&&a.every((v,i)=>v===b[i])
const localRows=['enemies','loot','bodies','piles']
const many=['felled','picked','logs','damage','tracks','taken','vehicles','trunks']
// A revision belongs to the lake. Membership belongs to the connection and
// only advances when its socket can take the message. Never diff a second
// lake for somebody on the far shore.
function audience(id,threat,camera){
 let nearby=new Set(),ships=new Set(),previous={},maps={},next=0,contacts=new Map()
 return (now,rev,rows,delta)=>{
  const me=now.players.find(p=>p.id===id),eye=me.soar?me.air||camera?.():me.travel||me.ship
  // Include the 1650 m naval view, a spyglass and time to coast on old news.
  // Older clients in free flight do not report where they are looking.
  const near=q=>!!q&&(!eye||!Number.isFinite(q.x+q.z)||(q.x-eye.x)**2+(q.z-eye.z)**2<=1850**2)
  const full=!delta,second=full||rev>=next
  if(second)next=rev+10
  const here=new Set(),hulls=new Set(),land=now.w.province
  const m=full?{w:{...now.w,province:{...land}},players:[]}:{...delta,p:[]}
  for(const [i,p] of now.players.entries()){
   const old=nearby.has(p.id),change=delta?.p[i]
   // The body on screen trails the latest report by a quarter second. Keep
   // the whole outfit until even a fast flyer has crossed out of sight.
   const passing=p.air&&eye&&p.air.speed>4500&&(p.air.x-eye.x)**2+(p.air.z-eye.z)**2<(300+p.air.speed*.35)**2
   const close=p===me||passing||near(p.air||p.travel||p.ship)||me.ship?.id!=null&&p.ship?.id===me.ship.id||
    me.travel?.deck?.id!=null&&p.travel?.deck?.id===me.travel.deck.id
   if(close){
    here.add(p.id)
    if(full)m.players.push(p)
    else m.p.push(old?change:[p.id,p,0])
   }else{
    const changed=change?.[1],s=p.ship,q=p.travel
    // A friend inland can still have a ship lying alongside us.
    const hull=!!near(s)
    if(hull)hulls.add(p.id)
    if(!second&&!old&&ships.has(p.id)===hull&&change[2]!==0&&!change[2]?.length&&!changed?.ping&&
     !(hull&&changed?.ship)&&!['hp','down','kin','mate','resting','atYard','flight','soar','district','justice'].some(k=>changed&&k in changed)){
     m.p.push(changed?.air?[p.id,{air:p.air}]:[p.id]);continue
    }
    const {id,name,hp,kin,mate,resting,atYard,flight,district,justice,ping,down,lifting,tuneEnd,doing,race,soar}=p
    const travel=q&&{x:q.x,y:q.y,z:q.z,ride:q.ride,deck:q.deck&&{id:q.deck.id,hull:q.deck.hull},swim:q.swim}
    const ship=hull?s:s&&{id:s.id,hull:s.hull,fit:s.fit,second:s.second,name:s.name,x:s.x,z:s.z,yaw:s.yaw,hp:s.hp,active:s.active,port:s.port,anchor:s.anchor,hitAt:s.hitAt,eta:s.eta,destination:s.destination,waiting:s.waiting}
    const brief={id,name,hp,kin,mate,resting,atYard,flight,district,justice,ping,down,lifting,tuneEnd,doing,race,soar,air:p.air,travel,ship,inFight:q&&threat?.(now.w,q),bale:p.bale}
    if(full)m.players.push(brief)
    else m.p.push([id,brief,0])
   }
  }
  nearby=here;ships=hulls
  // The chart needs construction, port ownership, patrols and wrecks. Only
  // local moving rows and exceptions to the animal timetable need cutting.
  function row(key,k,value){
   if(full){(key==='w'?m.w:m.w.province)[k]=value;previous[k]=value;return}
   const base=m[key],set={...base?.[0]}
   if(Array.isArray(value)?identical(value,previous[k]):same(value,previous[k]))delete set[k]
   else{set[k]=value;previous[k]=value}
   if(Object.keys(set).length||base?.[1])m[key]=base?.[1]?[set,base[1]]:[set]
   else delete m[key]
  }
  if(rows.traffic)row('w','traffic',rows.traffic.filter(near))
  if(rows.meetings)row('w','meetings',rows.meetings.filter(near))
  for(const k of localRows)if(rows[k])row('v',k,rows[k].filter(near));else delete previous[k]
  const f=rows.fleet
  if(f){
   const mine=b=>near(b)||b.id===me.ship?.id||b.by===me.ship?.id||b.gunner===me.id
   const chart=new Map()
   const enemies=f.enemies.map(e=>{
    if(near(e)||eye&&Math.hypot(e.x-eye.x,e.z-eye.z)<2500||e.id===me.ship?.board?.enemy||e.lock===me.ship?.id)return e
    const {id,name,hull,fit,post,iced,haven,hunt,fat,hp,x,z,yaw,quiet}=e
    const mark=!second&&contacts.get(id)||copy({id,name,hull,fit,post,iced,haven,hunt,fat,hp,x,z,yaw,quiet})
    chart.set(id,mark);return mark
   })
   contacts=chart
   row('w','fleet',{...f,enemies,shots:f.shots.filter(mine),events:f.events.filter(mine)})
  }
  for(const k of ['tracks','vehicles','logs']){
   const all=land[k];if(!all)continue
   const seen=new Set(),was=maps[k],set={},cut=[]
   for(const key in all){
    const item=all[key]
    if(!near(item)&&!(k==='vehicles'&&(item.owner===me.id||me.kin?.includes(item.owner))))continue
    seen.add(key)
    if(full||!was?.has(key)||delta[k]?.[0]?.[key])set[key]=item
   }
   maps[k]=seen
   if(full){m.w.province[k]=set;continue}
   for(const key of was||[])if(!seen.has(key))cut.push(key)
   if(cut.length)m[k]=[set,cut]
   else if(Object.keys(set).length)m[k]=[set]
   else delete m[k]
  }
  return m
 }
}

// A moving ship changes pose every turn. Leave the stores, crew and
// fittings on board until they change too. Use the same [set,cut] as
// the province, comparing against the last detached shelf copy.
function shipChange(before,ship){
 let set,cut
 for(const k in ship)if(!same(ship[k],before[k]))(set??={})[k]=ship[k]
 for(const k in before)if(!Object.hasOwn(ship,k))(cut??=[]).push(k)
 return cut?[set||{},cut]:set?[set]:null
}
function sailing(m,ships,berths){
 const out={...m,p:m.p.map(row=>{
  const [id,set,cut]=row,old=ships.get(id)
  if(cut===0||old?.id==null||old.id!==set?.ship?.id)return row
  return [id,{...set,ship:shipChange(old,set.ship)},cut]
 })}
 const list=m.v?.[0].berths
 // Changing hulls, launching, docking or reordering needs the full list.
 if(list&&berths?.length===list.length&&list.every((s,i)=>s.id!=null&&s.id===berths[i].id)){
  const set={...m.v[0]};delete set.berths
  out.v=m.v[1]?[set,m.v[1]]:[set]
  out.berths=list.map((s,i)=>shipChange(berths[i],s))
 }
 return out
}

export function tidings(threat){
 // Preserve unchanged row identities even when one cart moves.
 const rows={},tables=new Map(['traffic','meetings',...localRows].map(k=>[k,shelf(0)]))
 function put(store,k,items){
  const table=tables.get(k)
  if(!table)return store.put(k,items,rev)
  const list=items.map((o,i)=>{const key=o.id??'row'+i;table.put(key,o,rev);return table.value(key)})
  table.sweep(rev);table.forget(rev)
  store.put(k,list,rev,true)
 }
 const w=shelf(0),v=shelf(0),builds=shelf(0),heaps=Object.fromEntries(many.map(k=>[k,shelf(0)])),people=new Map()
 const ships=new Map()
 let rev=0,from=0,order=[],turned=0,now=null,said=new Map(),berths
 return {
  get rev(){return rev},
  view:(id,camera)=>audience(id,threat,camera),
  welcome:view=>view(now,rev,rows),
  // Look round. What is given is what somebody new would be told.
  look(snap){
   rev++;now=snap;said.clear();ships.clear();berths=v.value('berths')
   for(const k in snap.w)if(k!=='province'&&k!=='time'&&snap.w[k]!==undefined)put(w,k,snap.w[k])
   w.sweep(rev)
   const land=snap.w.province
   for(const k in land)if(k!=='builds'&&!heaps[k]&&land[k]!==undefined)put(v,k,land[k])
   v.sweep(rev)
   rows.fleet=w.value('fleet')
   rows.traffic=w.value('traffic')
   rows.meetings=w.value('meetings')
   for(const k of localRows)rows[k]=v.value(k)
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
    ships.set(p.id,s.value('ship'))
    for(const k in p)if(p[k]!==undefined)s.put(k,p[k],rev)
    s.sweep(rev)
   }
   for(const id of people.keys())if(!here.has(id))people.delete(id)
   if(rev%long===0){from=rev-long;for(const s of [w,v,builds,...Object.values(heaps),...people.values()])s.forget(from)}
  },
  // All that is newer than the last they heard, as it goes over the line.
  since(n,view,shipChanges=false){
   if(n<from)return JSON.stringify({type:'state',rev,...(view?view(now,rev,rows):now)})
   let shared=said.get(n)
   if(!shared){
    const m={type:'state',rev,after:n,time:now.w.time},add=(k,x)=>{if(x)m[k]=x}
    add('w',w.since(n));add('v',v.since(n));add('b',builds.since(n,true));if(turned>n)m.order=order
    for(const k of many)add(k,heaps[k].since(n))
    m.p=now.players.map(p=>{const s=people.get(p.id),x=s.since(n);return s.born>n?[p.id,x?.[0]||{},0]:x?[p.id,...x]:[p.id]})
    said.set(n,shared={m})
   }
   if(!view)return shared.text??=JSON.stringify(shared.m)
   // Only a listener who has the immediate predecessor can use these.
   // The audience still sends whole ships when crossing the horizon.
   const m=shipChanges&&n===rev-1?(shared.sailing??=sailing(shared.m,ships,berths)):shared.m
   return JSON.stringify(view(now,rev,rows,m))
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
 const province=m.v||m.berths||m.b||m.order||many.some(k=>m[k])?{...patch(land,m.v),builds}:land
 if(m.berths)province.berths=land.berths.map((s,i)=>patch(s,m.berths[i]))
 for(const k of many)if(m[k])province[k]=patch(land[k],m[k])
 const before=new Map(was.players.map(p=>[p.id,p]))
 return {rev:m.rev,w:{...patch(was.w,m.w),time:m.time,province},players:m.p.map(([id,set,cut])=>{
  const old=cut===0?null:before.get(id),p=patch(old,set&&[set,cut||null])||{id}
  if(Array.isArray(set?.ship))p.ship=patch(old.ship,set.ship)
  return p
 })}
}
