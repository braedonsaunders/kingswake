import {give as credit} from './goods.js'
import {racers,marbleRanks,topSpeed} from '../shared/youngsters.js'
import {townAt} from '../shared/lakeside.js'
import {tell} from './places.js'

// The race itself is between two pairs of legs and is run where they are. Here
// it is only settled whether anybody can really have run it.
export function marbleAction(world,p,a){
 const {w}=world,q=p.travel
 world.dashes??=new Map()
 if(!q||q.swim||p.flight||p.hp<=0)return
 const town=townAt(world.atlas,q.x,q.z),id=town?.port.id
 if(!Object.hasOwn(racers,id))return
 if(a.op==='start'){world.dashes.set(p.id,{id,at:w.time,x:q.x,z:q.z});return}
 const run=world.dashes.get(p.id);if(a.op!=='won'||run?.id!==id)return
 world.dashes.delete(p.id)
 const end=town.world(0,town.tip),far=Math.hypot(end.x-run.x,end.z-run.z)
 if(Math.hypot(q.x-end.x,q.z-end.z)>8||far<14||w.time-run.at<far/topSpeed-.6)return
 if(p.marbles.includes(id)){
  // A crown for beating them again, once a day: they do not get much pocket money.
  const paid=world.pockets??=new Map(),key=p.id+id,day=Math.floor(w.time/2400),gold=paid.get(key)===day?0:1
  paid.set(key,day);credit(p,{gold})
  return world.emit({type:'marble',only:p.id,id,again:true,gold})
 }
 p.marbles.push(id)
 const n=p.marbles.length,rank=marbleRanks.find(r=>r.n===n),gold=3+(rank?.gold||0)
 credit(p,{gold})
 if(rank)p.honor=rank.title
 tell(world,p)
 world.emit({type:'marble',only:p.id,id,n,gold,rank:rank?.title})
}
