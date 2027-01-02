import {hutAt} from '../shared/iceRig.js'
// Furniture is put down where one is looking, on foot, like anything else that is
// built. Ashore it stands on the floors within reach, and aboard on the cabin sole.
import * as T from 'three'
import {shipRoom} from '../shared/shipRooms.js'
import {ours} from '../shared/clans.js'
import {shipLocal} from '../shared/cabins.js'
import {localPlayer} from './cabinUse.js'
import {seesPiece} from './fixtureSight.js'
import {suppliesAt} from '../shared/goods.js'
import {mayBuild} from '../shared/stores.js'
import {local} from '../shared/foundation.js'
import {fishPeg,tech,learned,missing,furniture,extents,limit,snap,snapInside,firstSpace,placementError,within,storeysOf} from '../shared/workshop.js'

const {abs,max,min,hypot}=Math
const ray=new T.Raycaster(),hit=new T.Vector3(),inverse=new T.Matrix4()
export const ways={stores:'From stores',make:'Make',buy:'Buy'}
export function roomBuilder(g,{send,pose}){
 const aboard=()=>g.mode==='nav'||!!g.walker?.aboard
 const me=()=>!aboard()?g.walker:g.mode==='nav'?g.deckPos?.()||g.p.deckhand:shipLocal(g.p.ship,g.walker)
 const at=()=>g.mode==='survey'||g.fit?.on?g.survey?.room:null
 // Aboard, everything in the cabin is where it is in the ship. This is where she is.
 const frame=new T.Object3D()
 function hull(){
  if(!aboard())return null
  const s=g.p.ship,root=g.mode==='nav'?g.hullRoot?.(s.id):null;if(root)return root
  frame.position.set(s.x,0,s.z);frame.rotation.y=-s.yaw;frame.updateMatrixWorld();return frame
 }
 const floors=()=>{
  const q=me();if(!q)return []
  if(aboard()){
   const base=shipRoom(g.p.ship,q)
   return base?.span?[base]:[]
  }
  const hut=hutAt(g.w.province,q)
  if(hut)return [hut]
  return g.w.province.builds.flatMap(b=>abs(b.x-q.x)<9&&abs(b.z-q.z)<9?storeysOf(b):[]).filter(b=>within(b,q)).sort((a,b)=>hypot(a.x-q.x,a.z-q.z)-hypot(b.x-q.x,b.z-q.z))
 }
 const crew=()=>[me(),...(g.players||[]).filter(p=>p.id!==g.p.id&&(!aboard()||p.ship?.id===g.p.ship.id)).map(p=>aboard()?localPlayer(p):p.travel).filter(Boolean)]
 // Where the next one of a kind can come from, and where it does unless one asks otherwise.
 const sources=k=>[...(g.p.stores?.[k]>0?['stores']:[]),...(furniture[k].trophy?[]:['make','buy'])]
 const source=o=>{const list=sources(o.kind);return o.from==='move'?'move':list.includes(o.from)?o.from:list[0]||'stores'}
 const cost=o=>({make:furniture[o.kind].cost,buy:{gold:furniture[o.kind].price}})[source(o)]||{}
 function fault(b,o){
  const f=furniture[o.kind],from=source(o)
  if(from!=='move'&&!learned(g.w.workshop,f.need))return 'Study '+tech[f.need].name+' in the workshop first'
  if(from==='stores'&&!(g.p.stores?.[o.kind]>0)){
   // The sight stays on the wall after the last copy leaves stores.
   if(f.trophy&&b.furniture?.some(piece=>piece.kind===o.kind))return 'Already fitted'
   return f.gift?'Earn this from the hunt first.':f.id.startsWith('replica-')?'Release this fish first':f.trophy?'Won from a stronghold’s strongroom':'None left in stores'
  }
  if(aboard()?!ours(g.p.ship.id,g.p):!mayBuild(g.w.province,g.p,b))return aboard()?'Only the captain and clan can furnish this ship':'This building is not shared with you'
  if(aboard()&&from==='move'&&g.p.id!==g.p.ship.id&&b.furniture.find(f=>f.id===o.id)?.maker!==g.p.id)return 'Ask the captain to move that piece.'
  if(from==='move'&&o.home!==b.id)return 'Pack this away before changing floors.'
  const error=placementError(b,o,crew())
  // The sight stays on the piece after it lands, even across a room
  // where it is too far away to pick up again.
  if(error==='Another piece is in the way'&&from!=='move'&&b.furniture.some(f=>f.kind===o.kind&&f.r===o.r&&f.x===o.x&&f.z===o.z))return 'Already fitted'
  if(error)return error
  if(from==='make'&&missing(g.w,g.p,f.cost).length)return 'More materials needed'
  if(from==='buy'&&suppliesAt(g.w,g.p).gold<f.price)return 'Not enough coin'
  return ''
 }
 // Follow the sight to the nearest floor it meets, and keep the whole piece on it.
 function aim(camera){
  const o=at();if(!o)return null
  o.r??=0
  const list=floors(),q=me();o.base=null
  if(!list.length){o.error=aboard()?'Stand on a clear floor aboard':'Stand on a finished floor';return o}
  ray.setFromCamera({x:0,y:0},camera)
  const ship=hull();if(ship)ray.ray.applyMatrix4(inverse.copy(ship.matrixWorld).invert())
  const {origin:e,direction:d}=ray.ray;let to=null,best=11
  if(abs(d.y)>.001)for(const b of list){
   const t=(b.y-e.y)/d.y;if(t<=.15||t>=best)continue
   ray.ray.at(t,hit);const span=(b.span??(b.kind==='deck'?1.5:2.5))+.35
   if(abs(hit.x-b.x)<=span&&abs(hit.z-b.z)<=(b.runBelow??span)){best=t;to={b,x:hit.x,z:hit.z}}
  }
  o.hung=false
  if(o.kind.startsWith('replica-')){
   // Only snap a level look at a solid panel. Looking down keeps the stand.
   for(const b of list)for(let side=0;side<4;side++){
    const wall={...b,r:side},[x,z]=local(wall,e),[u,v]=local({x:0,z:0,r:side},d)
    if(v<=.01)continue
    const t=((b.kind==='cottage'?2.16:1.4)-z)/v,h=e.y+t*d.y-b.y
    if(t<=.1||t>=best||h<.87||h>2.32||Math.abs(z)>2.2)continue
    const peg=fishPeg(b,o.kind,side,x+t*u)
    if(peg){best=t;to={b,peg}}
   }
   if(to?.peg){
    const {b,peg}=to
    Object.assign(o,peg,{baseId:b.id,base:b,y:b.y,rise:0})
    o.error=fault(b,o)
    return o
   }
  }
  const b=to?.b||list.find(b=>b.id===o.baseId)||list[0]
  if(b.runBelow&&o.fitted!==o.kind&&!o.from){
   o.fitted=o.kind
   if(!o.r)o.r=firstSpace(b,o.kind,[]).r
  }
  // Past the wall, or straight ahead: as far along the floor as one is looking.
  const flat=hypot(d.x,d.z)||1,far=min(3.4,abs(d.y)>.02&&d.y*(b.y-e.y)>0?(b.y-e.y)/d.y*flat:3.4)
  const x=to?to.x:e.x+d.x/flat*far,z=to?to.z:e.z+d.z/flat*far
  if(furniture[o.kind].gift&&!o.rise&&(b.kind==='cottage'||b.kind==='deck')){
   // Looking at a wall turns the face back into the room.
   const dx=x-b.x,dz=z-b.z
   if(max(abs(dx),abs(dz))>=limit(b)-.26){
    const r=abs(dx)>abs(dz)?dx>0?3:1:dz>0?2:0
    if(b.kind==='cottage'||b.joinery?.['e0'+((r+6-b.r)%4)]?.kind==='wall')o.r=r
   }
  }
  const [u,v]=extents(o)
  if(b.runBelow){
   // A narrow frame may only have a single legal five-centimetre snap.
   // Guide the piece into the bay in sight, never past a partition.
   let best=Infinity
   o.bay=null
   for(const bay of b.bays){
    const [l,r,a,d]=bay
    const X=snapInside(x,l+u,r-u),Z=snapInside(z,a+v,d-v)
    if(X+u>r+.0001||Z+v>d+.0001)continue
    const gap=hypot(X-x,Z-z)
    if(gap<best){best=gap;o.bay=bay;o.x=X;o.z=Z}
   }
   if(best>1.45){
    o.x=snap(x);o.z=snap(z)
    o.error=o.bay?'Aim beside the passage':'Turn the piece or choose a smaller one'
    return o
   }
  }else{
   const mx=max(0,limit(b)-u),mz=max(0,(b.kind==='iceHut'?(b.hz||1.8)-.09:limit(b))-v)
   o.x=snapInside(x,b.x-mx,b.x+mx);o.z=snapInside(z,b.z-mz,b.z+mz)
  }
  if(b.weather){o.x=snap(x);o.z=snap(z);b.y=b.surface(o.z)}
  o.baseId=b.id;o.base=b;o.y=b.y;o.error=fault(b,o)
  return o
 }
 // The piece one is looking at, which can be taken up again or packed away.
 function look(){
  const q=me(),o=at();if(!q||!o||o.from==='move')return null
  let found=null,near=9
  for(const b of floors())for(const f of b.furniture||[]){
   if(f.fixed||f.id<0||!seesPiece(q,f,b.surface?.(f.z)??b.y,b.bays))continue
   const d=hypot(f.x-q.x,f.z-q.z)-(furniture[f.kind].h?0:-1.2);if(d<near){near=d;found={b,f}}
  }
  return found&&{id:found.f.id,rev:found.f.rev,slot:'room',done:true,first:true,piece:found.f,base:found.b.id,name:furniture[found.f.kind].name,refund:{}}
 }
 function place(){
  const o=at();if(!o?.base||o.error)return false
  if(g.mode!=='nav')pose()
  const from=source(o)
  send('workshop',{op:from==='move'?'move':'place',base:o.base.id,kind:o.kind,x:o.x,z:o.z,r:o.r,hung:o.hung,rise:o.rise||0,source:from,...from==='move'?{id:o.id,rev:o.rev}:{}})
  g.sound?.play('page',.5)
  // Whatever was carried to a new place is out of one's hands again.
  if(from==='move'){delete o.from;delete o.home;delete o.id;delete o.rev}
  return true
 }
 const store=item=>send('workshop',{op:'store',base:item.base,id:item.id,rev:item.rev})
 const lift=item=>({kind:item.piece.kind,from:'move',home:item.base,id:item.id,rev:item.rev,rise:item.piece.rise,r:item.piece.r})
 return {aim,look,place,store,lift,sources,source,cost,floors,at,aboard,hull}
}
