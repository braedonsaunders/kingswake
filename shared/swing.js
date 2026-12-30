// Wall time survives a paused lake, a night skipped and a late join.
let offset=0
export function syncDoors(server){offset=server?server-Date.now():0}
export const doorTime=()=>Date.now()+offset
export const duration=640
export function swing(open,motion,now=doorTime()){
 const end=open?1:0
 if(!motion)return end
 const k=Math.max(0,Math.min(1,(now-motion.at)/motion.ms))
 return motion.from+(end-motion.from)*k*k*(3-2*k)
}
export function moving(open,motion,now=doorTime()){
 return !!motion&&now<motion.at+motion.ms&&Math.abs(swing(open,motion,now)-(open?1:0))>.001
}
export function reverse(open,motion,at=doorTime()){
 const from=swing(open,motion,at)
 return {at,from,ms:Math.max(120,duration*(open?from:1-from))}
}
export const angle=1.55
// Clearance between the tips of two leaves, less the walker's radius.
export const gap=(width,k)=>width*(1-Math.cos(angle*k))*.5-.17

// A gate opened by the story stays open across visits.
export function gatePosition(book,key){
 if(!book?.open?.[key])return 0
 return swing(true,book.motion?.[key])
}
// A village store is locked while it is shut, until somebody breaks the door in.
// The server keeps the hours; both sides read them from the same book.
export const lockedDoor=(book,site,id)=>!!book?.shut&&!book.forced?.[site+'.'+id]
