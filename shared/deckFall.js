import {hulls,clamp} from './navy.js'
import {form,hullPlan} from './hullDeck.js'
import {standing as galleyStanding} from './galleyDeck.js'
import {siteById} from './sites.js'
import {cabinOf,inCabin} from './cabins.js'

const {sin,cos,abs,min,max,hypot}=Math

export const shipDeckId=s=>(s.id<0?'e:':'p:')+s.id

export function deckBounds(deck,site){
 if(!deck)return null
 if(deck.hull&&hulls[deck.hull]){
  const f=form(deck.hull),plan=hullPlan(deck.hull)
  return {
   halfZ:f.half,
   halfX:z=>f.width(clamp(z/f.half,-1,1)),
   railY:z=>{const t=clamp(z/f.half,-1,1);return f.sheer(t)+f.wall(t)},
   deckY:z=>f.sheer(clamp(z/f.half,-1,1)),
   standing:(x,z,y)=>plan.standing(x,z,y,0),
   indoor:p=>p.y<f.sheer(clamp(p.z/f.half,-1,1))-.35||inCabin(cabinOf(deck.hull),p)
  }
 }
 if(deck.site||String(deck.id||'').startsWith('site:')){
  const s=site||siteById.get(deck.site||String(deck.id).slice(5))
  const d=s?.settle?.deck,hw=d?.w?d.w*.5:(s?.r||8)*.42,hd=d?.d?d.d*.5:(s?.r||8)*.42
  return {
   halfZ:hd,
   halfX:()=>hw,
   railY:()=>(deck.y||0)+.85,
   deckY:()=>deck.y||0,
   standing:(x,z,y)=>abs(x)<=hw+.15&&abs(z)<=hd+.15?[y]:null,
   indoor:()=>false
  }
 }
 return {
  halfZ:22.8,
  halfX:z=>abs(z)<16?5.95:5.95*max(.25,1-((abs(z)-16)/7.5)**2),
  railY:()=>(deck.y||0)+.95,
  deckY:()=>deck.y||0,
  standing:(x,z,y)=>galleyStanding(x,z,y,0),
  indoor:()=>false
 }
}

// Standing by a rail when shot, struck or caught in a broadside sends the body
// outboard over the bulwark into the water instead of catching on the deck edge.
export function overRailCheck(deck,wound,bearing=0,site){
 if(!deck)return null
 const b=deckBounds(deck,site)
 if(!b||b.indoor(deck))return null
 const hw=b.halfX(deck.z),hd=b.halfZ
 const distX=hw-abs(deck.x),distZ=hd-abs(deck.z)
 const edgeDist=min(distX,distZ)
 const reach=wound?.blast?2.1:1.35
 if(edgeDist>reach)return null
 let nx=0,nz=0
 if(distX<=distZ)nx=deck.x>=0?1:-1
 else nz=deck.z>=0?1:-1
 let lx=nx,lz=nz
 if(wound&&Number.isFinite(wound.x)&&Number.isFinite(wound.z)){
  const wx=wound.x*cos(bearing)+wound.z*sin(bearing),wz=wound.z*cos(bearing)-wound.x*sin(bearing)
  const l=hypot(wx,wz)
  if(l>.001){lx=wx/l;lz=wz/l}
 }
 const outDot=lx*nx+lz*nz
 if(!wound?.blast&&edgeDist>.78&&outDot<.18)return null
 if(!wound?.blast&&outDot<-.22)return null
 const clear=max(.35,b.railY(deck.z)-deck.y)
 const push=wound?.blast?4.4:wound?.ball?2.6+wound.ball*1.45:2.9
 const dx=nx*(max(.5,edgeDist)+1.15)+lx*.45,dz=nz*(max(.5,edgeDist)+1.15)+lz*.45
 return {nx,nz,lx,lz,edgeDist:+edgeDist.toFixed(2),lift:+min(2.6,max(1.25,clear+.65)).toFixed(2),push:+push.toFixed(2),dx:+dx.toFixed(2),dz:+dz.toFixed(2)}
}

// Floor height relative to the body's deck origin. Outside the rail there is no
// planking, only the water surface below.
export function deckSurfaceY(deck,base,x,z,site){
 const b=deckBounds(deck,site)
 const hit=b?.standing(base.x+x,base.z+z,base.y)
 if(hit&&Number.isFinite(hit[0]))return max(-1.6,min(1,hit[0]-base.y))
 return -(base.y||0)-.35
}

export function isOverboard(deck,base,x,z,site){
 const b=deckBounds(deck,site)
 return !!b&&!b.standing(base.x+x,base.z+z,base.y)
}
