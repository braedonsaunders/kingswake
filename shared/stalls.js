import {stallScale} from './pens.js'
import {hulls} from './navy.js'
import {form} from './hullDeck.js'
import {clearDeck} from './shipRooms.js'
import {extents} from './workshop.js'
const {abs}=Math
export function stockShip(s){
 const h=hulls[s?.hull]
 return h&&!h.enemy&&(h.tier>=5||s.hull==='trader')
}
// Search outward along both rails, preserving the ship's usual paths,
// fittings and gun clearances. A berth is built only when it is needed.
export function stallPlaces(s,n,kind){
 const out=[]
 if(!stockShip(s))return out
 const scale=stallScale(kind),f=form(s.hull),bounds=(s.deckFurniture||[]).map(o=>[o,...extents(o)])
 for(let i=0;i<11*f.half;i++)for(const side of [-1,1]){
  const z=(i%2?-1:1)*((s.hull==='longbarge'?1.66:1.1)+Math.floor(i/2)*.16)
  if(z>f.half*.58||z< -f.half*.89)continue
  for(let u=.42+.42*scale;u<f.width(z/f.half)-.74*scale;u+=.1){
   const x=side*u
   if(out.some(o=>abs(x-o.x)<.96*scale&&abs(z-o.z)<1.59*scale))continue
   if(bounds.some(([o,w,d])=>abs(x-o.x)<w+.52*scale&&abs(z-o.z)<d+.86*scale))continue
   if(clearDeck(s,0,{x,z,kind:'table'},.42*scale,.72*scale))continue
   out.push({x,y:f.sheer(z/f.half)+.05,z})
   if(out.length===n)return out
  }
 }
 return out
}
