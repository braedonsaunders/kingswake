// View over the galley crew and passengers held in the one population.
// Preserves the galley ride, hail, talk and crowding interface without
// creating private figures.
const {hypot,abs}=Math
export function makeGalleyFolk(g,throng){
 const state=new Map()
 function of(id){
  if(id==null||!g.population?.live)return null
  let o=state.get(id)
  if(!o)state.set(id,o={id,all:[],seats:new Map(),talk:null})
  o.all.length=0
  o.seats.clear()
  for(const q of g.population.live.values()){
   const s=q.person?.galley
   if(!s||s.id!==id||!q.hand?.shown)continue
   const entry={
    ...(s.m||{}),role:s.role,key:s.passenger?s.key:s.token,id:s.token,
    i:s.i,as:q.person.as,p:s.p,k:s.k,who:q.hand,
    lx:q.lx,ly:q.ly,lz:q.lz,do:q.do,gone:false
   }
   if(s.passenger)o.seats.set(s.i,entry)
   else o.all.push(entry)
  }
  return o.all.length||o.seats.size?o:null
 }
 const everyone=o=>o?[...o.all.filter(e=>!e.gone),...o.seats.values()]:[]
 return {
  update(){},
  of,
  everyone,
  near(x,z,r){
   const out=[]
   for(const q of g.population?.live?.values()||[]){
    if(!q.person?.galley||!q.hand?.shown)continue
    if(hypot(q.hand.x-x,q.hand.z-z)<r){
     out.push({x:q.hand.x,y:q.hand.y,z:q.hand.z,voice:q.hand.voice,who:{speak:v=>throng.actor(q.hand)?.speak?.(v,g.clock),voice:q.hand.voice}})
    }
   }
   return out
  },
  crowding(id,q,r=.52){
   const o=of(id)
   if(!o)return null
   let best=null
   for(const e of everyone(o)){
    if(e.lx===undefined||abs(e.ly-q.y)>1)continue
    const d=hypot(e.lx-q.x,e.lz-q.z)
    if(d<r&&d>.01&&(!best||d<best.d))best={x:e.lx,z:e.lz,d}
   }
   return best
  },
  actor(e){
   const a=throng.actor(e.who)
   if(a)a.still=true
   return a
  }
 }
}
