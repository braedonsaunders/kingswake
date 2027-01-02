import {give as credit} from './goods.js'
import {echoById,awake,reach,listeners,throughVeil,echoCount} from '../shared/echoes.js'
import {tell} from './places.js'

// Somebody put a hand on the stone. Whoever is standing near sees what they see,
// and it goes in every book there.
const where=p=>p.travel||(p.ship?.active?p.ship:null)
export function echoAction(world,p,a){
 const {w}=world,e=typeof a.id==='string'?echoById.get(a.id):null,q=where(p)
 if(!e||e.kept||!q||p.hp<=0||Math.hypot(q.x-e.sx,q.z-e.sz)>reach(e,p,w.time)+(throughVeil(p,w.time)?0:e.stand==='water'?12:2))return
 if(p.echoed>w.time-2)return
 p.echoed=w.time
 for(const o of world.active.values()){
  const s=where(o),near=s&&Math.hypot(s.x-e.sx,s.z-e.sz)<reach(e)+40
  if(o!==p&&!near)continue
  // Nobody listens properly from a ship that is still going somewhere.
  if(o===p&&!p.travel&&!p.ship.passage){p.ship.sail=p.ship.oars=0;p.ship.pilot=false}
  const first=!o.echoes.includes(e.id)
  let rank=null
  if(first){
   o.echoes.push(e.id)
   rank=listeners.find(r=>r.n===o.echoes.length)||null
   credit(o,{gold:7+(rank?.gold||0)+(rank?.marks||0)})
   tell(world,o)
  }
  world.emit({type:'echo',only:o.id,id:e.id,by:o===p?0:p.id,first,n:echoCount(o),of:awake.length,...(rank?{rank:rank.title,gold:rank.gold+rank.marks}:{})})
 }
}
