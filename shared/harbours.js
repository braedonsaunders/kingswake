import {berthOf,jettyEnd} from './works.js'
import {holdAt} from './holds.js'
import {specs} from './navy.js'
// A town of one's own with a ship pier is a port like any other: somewhere to tie
// up, to be refitted and to sail from. It is not in the atlas, because the atlas
// was drawn before anybody lived there.
export const ownId=b=>'own.'+b.id
export const isOwn=id=>typeof id==='string'&&id.startsWith('own.')
const made=new WeakMap()
export function harbourOf(v,b){
 const h=holdAt(v,b.x,b.z);if(!h)return null
 let o=made.get(b);if(o&&o.name===h.name)return o
 const q=berthOf(b);o={id:ownId(b),name:h.name,x:q.x,z:q.z,yaw:q.yaw,sx:q.sx,sz:q.sz,landX:b.x,landZ:b.z,kind:'own',own:b,hold:h.id}
 made.set(b,o);return o
}
export function harbours(v){
 const list=[];if(v?.holds?.length)for(const b of v.builds)if(b.kind==='harbour'&&b.done){const o=harbourOf(v,b);if(o)list.push(o)}
 return list
}
export const harbour=(v,id)=>{if(!isOwn(id))return null;const b=v?.builds?.find(b=>b.kind==='harbour'&&b.done&&ownId(b)===id);return b?harbourOf(v,b):null}
// Alongside, with her fenders against the planks however broad she is.
export const mooring=(port,ship)=>{if(!port.own)return port;const q=berthOf(port.own,specs(ship).B+.9);return {x:q.x,z:q.z,yaw:q.yaw}}
// Where whoever comes down the gangplank is standing.
export function planks(port){const b=port.own,e=jettyEnd(b,1.2,1.7);return {x:e.x,z:e.z,y:b.y,yaw:Math.atan2(b.x-e.x,e.z-b.z)}}
// Who ties up, and what it costs them.
export const traders=['Fat Goose','Sunday Best','Sorry Business','Hired Help','No Hurry','Wet Boots','Cheaper by Water','Little Consequence','Borrowed Oars','Second Opinion','Good Riddance']
export const duesOf=(grade,folk)=>1+grade+Math.floor(folk/6)
