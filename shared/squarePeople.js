import {rogues,held} from './cutpurse.js'
import {culprits,inBoards} from './pillory.js'
import {absent} from './citizens.js'

export function rogueAt(r){
 const who=rogues[r.who]
 if(!who)return
 return {key:'rogue.'+r.who,as:who.looks,name:who.name,x:r.x,y:r.y,z:r.z,angle:r.angle,
  saved:true,mobile:true,size:r.who==='dunnock'?.9:r.who==='corby'?1.03:.96}
}

// The boards have room for one. A captured thief keeps the same identity
// as on the street, even if their sentence lasts through the night.
export function prisonerAt(d,w,players){
 const b=d?.boards
 if(!b)return
 for(const p of players)if(p.justice?.boards&&p.justice.until>w.time&&p.travel&&Math.hypot(p.travel.x-b.x,p.travel.z-b.z)<3)return
 const id=d.port.id,k=held(w.province.thieves,id,w.time),local=!k&&inBoards(w.time)&&culprits[id]
 if(!k&&!local)return
 const x=b.x+.5*Math.sin(b.yaw),z=b.z-.5*Math.cos(b.yaw),angle=Math.PI-b.yaw
 const p=k?rogueAt({who:k,x,y:b.y,z,angle}):
  {key:'stocks.'+id,name:local.name,as:local.as,x,y:b.y,z,angle,saved:true,mobile:true}
 if(!absent(w,p.key))return {...p,who:k||'local:'+id}
}
