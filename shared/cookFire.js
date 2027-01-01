import {sitesNear,toWorld} from './sites.js'
// Query the same built hearths, stoves, fireplaces and campfires on both sides of the socket.
import {at} from './foundation.js'
import {fittings} from './homes.js'
import {townAt} from './lakeside.js'
import {marches} from './marches.js'
import {campPoint} from './combat.js'
import {usable,storeysOf} from './workshop.js'
import {worldPoint,frameCoords,houseCollision,lift} from './joinery.js'
import {rooms} from './rooms.js'
import {chestSize,chestOwner,townHere,manages} from './goods.js'

// Fireplaces built from hearth panels on any storey of a deck bay.
export function panelHearths(b){
 if(!b?.done||b.kind!=='deck'||!b.joinery)return []
 const out=[]
 for(let l=0;l<4;l++)for(let r=0;r<4;r++){
  const slot='e'+l+r,part=b.joinery[slot]
  if(part?.kind!=='hearth')continue
  const flip=!!b.fit?.g?.[slot],back=flip?-1:1
  const [x,z]=worldPoint(b,0,1.5-back*.45,r)
  out.push({x,y:b.y+lift*l,z,b,l,r,slot,back})
 }
 return out
}
// Copper ranges and ember bowls on ground or upper storeys.
export function fireFurniture(b){
 if(!b?.done)return []
 const out=[]
 for(const s of storeysOf(b))for(const f of s.furniture||[]){
  if(f.kind==='pot'||f.kind==='brazen')out.push({x:f.x,y:s.y,z:f.z,f,base:s,b})
 }
 return out
}
export function cookFire(chart,v,q){
 if(!q||q.swim||q.deck||q.row||q.aboard)return null
 const near=(o,y=o.y)=>Math.hypot(q.x-o.x,q.z-o.z)<=2.85&&Math.abs(q.y-y)<1.9
 let best=null,bestD=Infinity
 const offer=(o,d=Math.hypot(q.x-o.x,q.z-o.z))=>{if(d<bestD){bestD=d;best=o}}
 for(const b of v.builds){
  if(!b.done||Math.abs(q.x-b.x)>12||Math.abs(q.z-b.z)>12)continue
  if(b.kind==='camp'&&!(b.doused>v.time)&&near(b))offer({...b,kind:'camp',label:'Campfire',build:b})
  if(b.kind==='kitchen'){
   const o=at(b,-1.45,-.5)
   if(near(o,b.y))offer({...o,y:b.y+.85,kind:'kitchen',label:'Cookhouse stove',build:b})
  }
  if(fittings[b.kind]?.hearth){
   const [x,z]=fittings[b.kind].hearth,o=at(b,x,z)
   if(near(o,b.y)&&(b.kind==='cottage'?usable(b,o,q):Math.hypot(q.x-b.x,q.z-b.z)<5))offer({...o,y:b.y,kind:'hearth',label:'Hearth',build:b})
  }
  for(const {f,base} of fireFurniture(b)){
   if(usable(base,f,q))offer({...f,y:base.y+.88,label:f.kind==='pot'?'Copper range':'Ember bowl',base,build:b})
  }
  for(const h of panelHearths(b)){
   if(!near(h,h.y))continue
   // Must stand on the firebox side of the hearth, not outside against the chimney.
   const [,qv]=frameCoords(b,q.x,q.z,h.r)
   if((qv-1.5)*h.back>.15)continue
   const [fx,fz]=worldPoint(b,0,1.5-h.back*.85,h.r)
   let blocked=false
   for(let i=1;i<=10;i++){
    const t=i/10
    if(houseCollision(b,q.x+(fx-q.x)*t,h.y,q.z+(fz-q.z)*t)){blocked=true;break}
   }
   if(!blocked)offer({x:h.x,y:h.y+.45,z:h.z,kind:'hearth',label:'Fireplace',build:b,level:h.l,slot:h.slot})
  }
 }
 for(const s of sitesNear(q.x,q.z))if(s.settle?.hearth){
  const o=toWorld(s,...s.settle.hearth),y=chart.height(o.x,o.z)
  if(near(o,y))offer({...o,y,kind:'camp',label:s.name+' fire'})
 }
 const d=townAt(chart,q.x,q.z)
 if(d)for(const lot of d.lots){
  // The baskets of fire along the street are for light. Cooking is done at the
  // inn, by whoever is in it, and not through its wall.
  const h=lot.room?.hearth;if(!h)continue
  const p=d.local(q.x,q.z);if(Math.abs(p.x-lot.x)>lot.w/2||Math.abs(p.z-lot.z)>lot.d/2)continue
  const o=d.world(lot.x+h.x,lot.z+h.z)
  const y=lot.y??d.level(lot.x,lot.z)
  if(near(o,y))offer({...o,y,kind:'hearth',label:'Inn hearth'})
 }
 for(const c of marches)if(Math.abs(q.x-c.x)<5&&Math.abs(q.z-c.z)<5){
  const o=campPoint(c,.45,.84)
  const y=chart.height(o.x,o.z)
  if(near(o,y))offer({...o,y,kind:'camp',label:'Campfire'})
 }
 return best
}
// Warmth from campfires, kitchens, cottages, panel fireplaces, ranges and ember bowls.
export function nearWarmFire(v,q){
 if(!v?.builds||!q)return false
 if(v.fields?.some(f=>f.hearth&&f.until>v.time&&Math.hypot(q.x-f.x,q.z-f.z)<5&&Math.abs(q.y-f.y)<3.5))return true
 if(v.floes?.some(f=>f.camp&&Math.hypot(q.x-f.camp.x,q.z-f.camp.z)<4))return true
 const close=(x,y,z)=>Math.hypot(x-q.x,z-q.z)<7&&Math.abs(y-q.y)<3.5
 for(const b of v.builds){
  if(!b.done||Math.abs(b.x-q.x)>12||Math.abs(b.z-q.z)>12)continue
  if(b.kind==='camp'&&!(b.doused>v.time)&&close(b.x,b.y,b.z))return true
  if(b.kind==='kitchen'&&close(b.x,b.y,b.z))return true
  if(fittings[b.kind]?.hearth){const [hx,hz]=fittings[b.kind].hearth,o=at(b,hx,hz);if(close(o.x,b.y,o.z))return true}
  for(const h of panelHearths(b))if(close(h.x,h.y,h.z))return true
  for(const f of fireFurniture(b))if(close(f.x,f.y,f.z))return true
 }
 return false
}
// Accessible chests belonging to the house (or camp) around this fire.
export function houseChests(w,p,fire){
 const v=w?.province;if(!v?.builds||!fire)return []
 const allowed=c=>{
  if(!c?.done||!chestSize(c)||!c.goods)return false
  if(chestOwner(c,p))return true
  if(c.locked)return false
  const town=townHere(w,p,c)
  return !town||manages(town,p)
 }
 const b=fire.build
 let bays=null
 if(b?.kind==='deck'){
  const room=rooms(v.builds).find(o=>o.bays.some(q=>q.id===b.id))
  if(room)bays=room.bays
 }
 const ref=b||fire,out=[]
 for(const c of v.builds){
  if(!allowed(c))continue
  const inRoom=bays&&Math.abs(c.y-b.y)<12&&bays.some(q=>Math.abs(c.x-q.x)<=2.2&&Math.abs(c.z-q.z)<=2.2)
  const nearFire=Math.hypot(c.x-ref.x,c.z-ref.z)<=6&&Math.abs(c.y-(fire.y??ref.y))<3.2
  if(inRoom||nearFire)out.push(c)
 }
 return out.sort((a,b)=>a.id-b.id)
}
// Combined ingredients from what you carry and the accessible chests of that house.
export function cookPantry(w,p,fire){
 const goods={...p?.goods},chests=houseChests(w,p,fire)
 for(const c of chests)for(const k in c.goods)if(c.goods[k]>0)goods[k]=(goods[k]||0)+c.goods[k]
 const fromChest=cost=>Object.entries(cost).some(([k,n])=>(p?.goods?.[k]||0)<n)
 return {goods,chests,fromChest}
}
