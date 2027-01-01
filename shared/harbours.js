import {berthOf,jettyEnd} from './works.js'
import {landOf} from './holds.js'
import {specs,beamOf,maxDock,offset} from './navy.js'
import {district} from './streets.js'
import {waysOut} from './hullDeck.js'
// A town of one's own with a ship pier is a port like any other: somewhere to tie
// up, to be refitted and to sail from. It is not in the atlas, because the atlas
// was drawn before anybody lived there.
export const ownId=b=>'own.'+b.id
export const isOwn=id=>typeof id==='string'&&id.startsWith('own.')
const made=new WeakMap()
export function harbourOf(v,b){
 const h=landOf(v,b);if(!h)return null
 let o=made.get(b);if(o&&o.name===h.name)return o
 const q=berthOf(b);o={id:ownId(b),name:h.name,x:q.x,z:q.z,yaw:q.yaw,sx:q.sx,sz:q.sz,landX:b.x,landZ:b.z,kind:'own',own:b,hold:h.id}
 made.set(b,o);return o
}
export function harbours(v){
 const list=[];if(v?.holds?.length)for(const b of v.builds)if(b.kind==='harbour'&&b.done){const o=harbourOf(v,b);if(o)list.push(o)}
 return list
}
export const harbour=(v,id)=>{if(!isOwn(id))return null;const b=v?.builds?.find(b=>b.kind==='harbour'&&b.done&&ownId(b)===id);return b?harbourOf(v,b):null}
// At a town she lies along the big pier, on the side where the skiff is not: bow
// to the shore, so that her bowsprit is over the shallows and the packet and the
// galleys have the head to themselves. A ship too long for the pier, or too
// broad for the water beside it, stays out in the roads.
export function pierside(chart,port,ship){
 const D=district(chart.source||chart,port),h=specs(ship)
 // Still Water has a second launch on the outside of its narrower pier.
 const aux=ship.second&&port.id==='west'&&D.piers.find(p=>p.x>0)
 const centre=aux?aux.x:0,rim=aux?centre+aux.w/2:3.8,walk=aux?centre+.65:2.25
 const x=rim+.7+beamOf(h)/2;let z=(aux?aux.front+3:D.tip-2+(ship.hull==='crown'?20:0))-h.L/2;const bow=z-h.L/2,wide=x+beamOf(h)/2+.5
 if(bow<10.6)return null
 for(const b of D.boats)if(!b.front&&b.x>rim&&b.x-1.1<wide&&b.z+4>bow)return null
 for(const p of D.piers)if(p.x>rim&&p.x-p.w/2<wide&&p.front>bow)return null
 if(D.height(x,bow+1)>-1.2)return null
 // Where the plank comes down: as near her own way out as nobody has put a crate.
 // If there is none, she is warped a little further in and looked at again.
 let foot=null;const first=z
 for(let back=0;back<4&&foot===null;back++){
  z=first-back*.8;if(back&&(z-h.L/2<10.6||D.height(x,z-h.L/2+1)>-1.2))break
  for(const way of ship.hull?waysOut(ship.hull):[0]){const u=z+way;let free=true;for(let a=walk-.55;a<=rim-.05&&free;a+=.4)for(const c of [-.45,0,.45]){const w=D.world(a,u+c);if(D.blocked(w.x,w.z)){free=false;break}}if(free){foot=u;break}}
 }
 if(foot===null)z=first
 const at=D.world(x,z)
 const g=D.world(rim-.9,foot??z)
 return {x:at.x,z:at.z,yaw:D.yaw,D,h,centre,rim,walk,lx:x,lz:z,foot:foot??z,gate:{x:g.x,z:g.z,y:D.level(rim-.9,foot??z)},clear:foot!==null}
}
// Alongside, with her fenders against the planks however broad she is.
// A finger starts at the crosswalk. Leave clearance behind the rudder
// even on the longest hull and carry the plank forward with the waist.
export const leadAt=(b,h)=>b.finger?Math.max(0,h.L*.56+2.5-13):0
export const mooring=(port,ship,chart)=>{
 if(!port.own)return chart?.source&&pierside(chart,port,ship)||port
 const h=specs(ship),q=berthOf(port.own,beamOf(h)+.9)
 return {...offset(q,0,-leadAt(port.own,h)),yaw:q.yaw}
}
// Where whoever comes down the gangplank is standing.
export function planks(port){const b=port.own,e=jettyEnd(b,1.2,1.7);return {x:e.x,z:e.z,y:b.y,yaw:Math.atan2(b.x-e.x,e.z-b.z)}}
// Who ties up, and what it costs them.
export const traders=['Fat Goose','Sunday Best','Sorry Business','Hired Help','No Hurry','Wet Boots','Cheaper by Water','Little Consequence','Borrowed Oars','Second Opinion','Good Riddance']
export const duesOf=(grade,folk)=>1+grade+Math.floor(folk/6)

// The chart marks the deep-water approach. A short hull may lie much
// farther in. Honour either end and report distance to the actual berth.
export function dockTarget(chart,s,ports){
 let best
 for(const port of ports){
  const d=Math.hypot(port.x-s.x,port.z-s.z)
  if(d>400||!Number.isFinite(d))continue
  const at=chart.source&&s.hull?mooring(port,s,chart):port
  const distance=Math.hypot(at.x-s.x,at.z-s.z),off=Math.min(distance,d)
  if(!best||off<best.off)best={port,at,distance,off,near:off<=maxDock}
 }
 return best
}
