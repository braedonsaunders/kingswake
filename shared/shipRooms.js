import {stallScale} from './pens.js'
import {iceBerth,acrossSkids} from './iceBerth.js'
// A ship supplies floors to the house planner. Coordinates never leave
// the hull, including the check made again when a placement arrives.
import {hulls} from './navy.js'
import {hullPlan,lowerDeck,waysOut,plankFoot} from './hullDeck.js'
import {crewDeck} from './crewDeck.js'
import {cabinBase,cabinOf,inRoom,inCabin} from './cabins.js'
import {furniture,lockers,roomKeys} from './workshop.js'
const {abs}=Math

// Allow for full lockers from the outset so adding an axe cannot make
// the hold overfull, even when a freight contract claims its last crate.
function fittingWeight(kind){
 const {w,d,h}=furniture[kind]
 return (lockers[kind]||0)+(kind==='kiln'?160:Math.ceil(w*d*(h?12+h*8:2)))
}
export function allowance(s){
 const t=hulls[s.hull].tier
 let count=0,weight=0
 for(const key of roomKeys)for(const f of s[key]||[])if(f.id>=0&&furniture[f.kind]){
  count++;weight+=fittingWeight(f.kind)
 }
 return {count,weight,limit:[0,1,3,8,18,32,54,80][t],kg:[0,8,36,180,380,730,1200,2000][t]}
}
export function clearDeck(s,l,f,u,v){
 const d=hullPlan(s.hull),h=hulls[s.hull],c=cabinOf(s.hull),a=lowerDeck(s.hull)
 if(!l&&s.stalls){
  const scale=stallScale(s.stalls.heads[0].kind)
  if(s.stalls.places.some(o=>abs(f.x-o.x)<u+.51*scale&&abs(f.z-o.z)<v+.85*scale))return 'Leave room for the animals.'
 }
 if(!l&&s.iceLoad&&acrossSkids(iceBerth(s.hull,s.iceLoad.kind,s.iceLoad.side),f,u,v))return 'Leave the ice skids clear.'
 const near=(x,z,w,r=w)=>abs(f.x-x)<u+w&&abs(f.z-z)<v+r
 for(const x of [f.x-u,f.x+u])for(const z of [f.z-v,f.z+v]){
  if(!d.floors(x,z,0).some(q=>q[1]===l))return 'Keep all four corners on this deck.'
 }
 if(!l&&a&&near(a.x,(a.top+a.foot)/2,.79,a.run/2+.8))return 'Leave the hatch and ladder clear.'
 if(!h.oared){
  if(near(c.x,c.z,c.w+.23,1.08))return 'Leave the cabin door clear.'
  const {stairs,half,quarter,run}=c.f
  if(stairs.some(o=>near(o.x,half*quarter-run/2,o.w+.21,run/2+.7)))return 'Leave the stairs clear.'
 }
 if(d.solid[l].some(([x,X,z,Z])=>near((x+X)/2,(z+Z)/2,(X-x)/2+.14,(Z-z)/2+.14)))return 'Keep clear of the rig, guns and machinery.'
 const gang=d.gangways??=[d.way(-1),d.way(1)]
 if(!l&&gang.some(p=>p&&near(p.x,p.z,.48)))return 'Leave room to board.'
 if(!l&&!h.oared&&furniture[f.kind].h&&waysOut(s.hull).some(z=>abs(z-f.z)<v+.31&&abs(f.x)+u>plankFoot(d,z)-.32))return 'Keep the plank landing clear.'
 if(h.oared&&(h.hands===2?[-.36]:[-1.32,.54]).some(z=>near(0,z,.42)))return 'Leave room for the rowers.'
 const deck=crewDeck(s.hull)
 if(deck.start.l===l&&near(deck.start.x,deck.start.z,.38))return 'Keep the landing clear.'
 for(const {job,at,x,z} of deck.posts){
  if(at.l!==l)continue
  const gun=['left','right','deck'].includes(job)
  if(near(at.x,at.z,gun?.53:.34)||near(x,z,gun?.61:.32))return gun?'Leave room for gun recoil.':job==='wheel'?'Leave the helm clear.':'Leave room for the watch.'
 }
 if(!h.oared&&abs(f.x)<u+.42&&furniture[f.kind].h)return 'Keep a passage along the deck.'
 if(s.hull==='barge'&&abs(f.x)+u>1.85&&abs(f.z)<6.7+v)return 'Leave room for the oars.'
 return ''
}
export function shipRoom(s,q){
 if(!s||!q||q.gang||q.swim||q.deck||q.airTime||!hulls[s.hull])return
 let b
 if(inRoom(s,q)){
  b=cabinBase(s,q)
  b.key=b.runBelow?'lowerFurniture':'furniture'
 }else{
  if(inCabin(cabinOf(s.hull),q))return
  const d=hullPlan(s.hull),at=d.standing(q.x,q.z,q.y,0)
  if(!at||at[1]%1)return
  const l=at[1],key=l?'quarterFurniture':'deckFurniture'
  b={kind:'cabin',done:true,id:'cabin:'+(s.uid??s.id)+':'+key,owner:s.id,ship:s.name,r:0,
   x:0,y:at[0],z:0,span:d.half,height:Infinity,weather:true,key,furniture:s[key]||[],
   surface:z=>l?d.floorY+.03:cabinOf(s.hull).f.sheer(z/d.half)+.05}
 }
 Object.defineProperty(b,'load',{get:()=>allowance(s)})
 b.weigh=fittingWeight
 b.check=(f,u,v)=>{
  const {count,weight,limit,kg}=b.load
  if(f.id==null&&(count>=limit||weight+fittingWeight(f.kind)>kg))return 'No room left · '+count+'/'+limit+' pieces · '+weight+'/'+kg+' kg'
  if(f.kind==='kiln'&&(!b.weather||!hulls[s.hull].plant||hulls[s.hull].airship))return 'A furnace needs an open iron deck away from the envelope.'
  if(b.weather)return clearDeck(s,Number(b.key==='quarterFurniture'),f,u,v)
  return ''
 }
 return b
}
