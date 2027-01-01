import {crowns} from '../shared/purse.js'
import * as T from 'three'
import {haulHere,offerAt,endAt,endById,amount,freight} from '../shared/haulage.js'
import {trunks} from '../shared/trunks.js'
import {ours} from '../shared/clans.js'
import {single} from './props.js'
// Loads for the road: what is said at a door, and what is seen on the cart.
export function haulage(g,{send,note}){
 let asked=0,look=0;const told=new Map()
 // What to do at this door with the cart that stands before it.
 function offer(q){
  if(asked>g.clock)return null
  const o=haulHere(g.shore,g.w,g.p,q);if(!o)return null
  const {k,n,pay,to}=o.haul,go=()=>{asked=g.clock+2;send('haul',{op:o.op})}
  return {at:o.end,go,text:o.op==='unload'?'Unload '+amount(k,n)+' <span class="hint">'+crowns(pay)+'</span>'
   :'Load '+amount(k,n)+' for '+endById.get(to).name+' <span class="hint">'+crowns(pay)+(o.instead?'  ·  puts back your other load':'')+'</span>'}
 }
 // Said once to whoever drives in, for nobody looks for work at a door they pass.
 function update(){
  if(g.clock<look)return;look=g.clock+1
  const q=g.walker;if(!q?.ride)return
  const v=g.w.province.vehicles?.[q.ride];if(!v||!trunks[v.kind]||!ours(v.owner,g.p))return
  const e=endAt(q,34);if(!e||(told.get(e.id)??-1e9)>g.clock-600)return
  const mine=g.p.haul?.to===e.id&&g.p.haul.ride===v.id,o=mine?g.p.haul:!g.p.haul&&offerAt(g.shore,g.w.time,g.p,e.id,v.kind)
  if(!o)return
  told.set(e.id,g.clock)
  note(mine?'Stop here and unload at the door of '+e.name:'A load for '+endById.get(o.to).name+' waits at the door. '+crowns(o.pay))
 }
 return {offer,update}
}
// Where things stand on each of them: across, up, behind the middle, turn.
const beds={
 horse:[[-.42,.86,.42,1.57],[.42,.86,.42,-1.57]],
 buggy:[[-.27,.98,1.12,.2],[.27,.98,1.16,-.3],[0,1.38,1.14,.9]],
 carriage:[[-.33,1.3,1.74,.1],[.33,1.3,1.74,-.2],[0,1.84,1.72,.5]],
 wagon:[[-.27,1.2,1.42,.15],[.27,1.2,1.42,-.25]]
}
export function showLoad(m,v){
 const k=v.load?.k||'';if(m.loadOf===k)return
 m.loadOf=k;m.load?.removeFromParent();m.load?.release?.();m.load=null
 if(!k||!freight[k]||!beds[v.kind])return
 m.load=new T.Group();m.load.name='Load'
 for(const [x,y,z,a] of beds[v.kind]){const o=single(freight[k].prop);o.position.set(x,y,z);o.rotation.y=a;o.scale.setScalar(v.kind==='buggy'?.72:.6);m.load.add(o)}
 m.root.add(m.load)
}
