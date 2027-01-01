import {eachRig} from './iceFleet.js'
import {ours} from './clans.js'
// What a vehicle has room for besides whoever drives it. at: how far behind its
// middle the lid is. What is in there is kept in province.trunks under the
// vehicle's own number, so that driving about does not send it all again.
export const trunks={
 ...eachRig(r=>({name:r.first===1?'Stern bag':'Stern rack',weight:r.bag,at:r.half-.27})),
 horse:{name:'Saddlebags',weight:250,at:.5},
 buggy:{name:'Buggy trunk',weight:700,at:1.2},
 carriage:{name:'Carriage trunk',weight:1800,at:1.9},
 wagon:{name:'Forge wagon chest',weight:600,at:1.6},
}
export const lidOf=v=>{const d=trunks[v.kind].at;return {x:v.x-Math.sin(v.yaw)*d,z:v.z+Math.cos(v.yaw)*d,y:v.y}}
export const trunkOf=(land,v)=>land.trunks?.[v.id]
// Private until the owner unlocks it. From the seat, or on foot beside it; and
// not from beside one that is driving off.
export function trunkAccess(land,p,v){
 const q=p.travel
 if(!v||v.carrier||v.lifting||!trunks[v.kind]||!q||!ours(v.owner,p)&&trunkOf(land,v)?.locked!==false)return false
 if(q.ride===v.id)return true
 if(q.deck||q.row||Math.abs(v.v)>.6)return false
 const lid=lidOf(v),reach=2.4
 return Math.hypot(lid.x-q.x,lid.z-q.z)<=reach&&Math.abs(q.y-v.y)<2.4
}
// Equipment is kept separately from stacks of goods.
export function loadedTrunk(land,v){
 const t=trunkOf(land,v)
 return !!t&&(Object.values(t.goods||{}).some(n=>n>0)||Object.values(t.rack||{}).some(Boolean))
}
