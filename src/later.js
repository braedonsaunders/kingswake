// Whatever the first picture can do without comes after it. Until a part has
// arrived it is at rest: what it is asked has no answer, what it is told is let
// go, and only a wish to open it waits. From then on everything goes straight
// through to it, so that nobody has to keep a list of what it can do.
//   values  what is read and not called: on, body, shown
//   waits   calls that mean "open it", and are made when it is there
//   rest    answers to give in the meantime, where none is not good enough
export function later(load,{values=[],waits=[],rest={}}={}){
 let real,coming
 const flat=new Set(values),wait=new Set(waits)
 // A line that drops is tried again the next time somebody asks.
 const fetch=()=>coming??=load().then(r=>real=r,e=>{coming=null;throw e})
 return new Proxy({},{
  get(_,k){
   if(k==='fetch')return fetch
   if(k==='ready')return !!real
   if(real)return real[k]
   if(typeof k==='symbol'||k==='then')return undefined
   if(flat.has(k))return rest[k]
   if(wait.has(k))return (...a)=>fetch().then(r=>r[k](...a))
   return rest[k]||(()=>undefined)
  },
  set(_,k,v){if(!real)return false;real[k]=v;return true}
 })
}
