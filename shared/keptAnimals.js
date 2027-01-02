import {frozenFields} from './season.js'
import {ANIMAL_KINDS} from './animals.js'
import {district} from './streets.js'
import {gate} from './pens.js'
import {rigOf} from './iceFleet.js'
import {form} from './hullDeck.js'
import {holdAt} from './stores.js'
import {reserveAt} from './reserves.js'

// On the road the head count has names and feet. The same bodies live in
// pens and in town, and the keeper's save carries them between homes.
export function keptAnimal(id,p,kind,coat,q){
 const {x,y,z,yaw}=q
 return {id,owner:p.id,kind,coat,x,y,z,yaw,v:0,hp:ANIMAL_KINDS[kind].hp}
}
export const litter=[
 {name:'Bracken',mark:'red socks',coat:'#bc5926',white:'#f7dbb5',chest:1,face:.6,tip:.9,socks:0,collar:'#287663',size:.82,seed:3},
 {name:'Soot',mark:'white blaze',coat:'#211c1b',white:'#f6eee1',chest:1,face:1,tip:1,socks:.86,ears:'up',collar:'#de4525',size:.87,seed:5},
 {name:'Pip',mark:'golden ears',coat:'#ebc982',points:'#8b4c25',white:'#fff5db',saddle:.38,chest:1,socks:.8,face:1,tip:.6,collar:'#295396',size:.76,seed:7}
]
export function byFold(chart,side,d){
 const land=chart.source||chart,port=land.ports.find(o=>o.id==='bell')
 const b=district(land,port).pens.find(o=>o.id==='bell.sheepfold')
 const q=gate(b,d),x=q.x+side*Math.cos(q.a),z=q.z-side*Math.sin(q.a)
 return {x,z,y:chart.height(x,z),yaw:-q.a}
}
export function puppy(chart,i){
 const q=byFold(chart,(i-1)*1.25,7.6+(i===1 ? .3 : 0))
 q.yaw+=Math.PI+(i-1)*.22
 return q
}
export function looseEarth(chart,v,d){
 return d.y>.18&&Math.abs(chart.height(d.x,d.z)-d.y)<.14&&!reserveAt(d.x,d.z)&&!holdAt(v,d.x,d.z)&&
  !v.builds.some(o=>Math.hypot(o.x-d.x,o.z-d.z)<8)
}
// Local to the moving model, so the dog leans with the runners and rolls
// with the boat. Nobody gives up a passenger seat to make room.
export function dogPlace(p,land){
 const q=p.travel
 if(q?.row)return {row:q.row,x:0,y:.17,z:q.seat ? .17 : -1.12}
 if(q?.ride){
  const rig=rigOf(land.vehicles?.[q.ride])
  if(rig)return {ride:q.ride,x:q.passenger?-.32:.32,y:rig.seat-.15,z:q.passenger ? .51 : -.52}
 }
 if((!q||q.aboard)&&p.ship?.active){
  const h=form(p.ship.hull)
  return {ship:p.ship.id,x:(p.mate?-1:1)*h.beam*.47,y:h.sheer(-.32),z:-h.half*.32}
 }
}

// A cold spell never takes health, training or a favourite animal away.
export function dogMood(w,d){
 if(!frozenFields(w))return ''
 if(!(d.supper>w.time))return 'Hungry'
 return d.warm>w.time?'Content':'Cold paws'
}
