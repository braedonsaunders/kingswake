import {ports} from '../shared/harbors.js'
import {district} from '../shared/streets.js'
import {mooring} from '../shared/harbours.js'
import {charted} from '../shared/barges.js'
import {park} from './flotilla.js'
// A town can be given a better place to stand between one day and the next. The
// lake remembers where the towns stood when it was last saved. Whoever was in
// one that has moved is in it still, and so is whatever was tied up there.
const {hypot}=Math
// Where these eight stood while most of each was on stilts, before the lake
// began to write it down.
const first={
 west:[-21132.38,380.13],
 thorn:[-28316.76,3532.32],
 cairn:[-19964.32,-3825.59],
 kiln:[5540.86,1824.18],
 crown:[33076.1,-8333.52],
 bell:[39100.5,3414.01],
 pine:[25119.07,9331.12],
 drift:[-5610.28,1050.15]
}
const places=()=>Object.fromEntries(ports.map(p=>[p.id,[p.landX,p.landZ]]))
export function resettle(world,saved){
 const {atlas,people}=world,v=world.w.province,was=saved?saved.towns||first:{}
 world.towns=places()
 const moved=atlas.ports.filter(p=>was[p.id]&&hypot(p.landX-was[p.id][0],p.landZ-was[p.id][1])>1)
 for(const port of moved){
  const [x,z]=was[port.id],reach=port.kind==='capital'?430:290,here=q=>q&&hypot(q.x-x,q.z-z)<reach
  const town=district(atlas.source,port),road='road-'+port.id
  for(const p of Object.values(people)){
   const s=p.own||p.ship,lies=o=>!o.active&&!o.eta&&o.port===port.id&&here(o)
   if(here(p.travel)&&!p.travel.deck&&!(p.travel.aboard&&s?.active)){
    p.travel={...town.spawn,pitch:0,steps:0};p.district=port.id;p.atYard=false
   }
   if(here(p.waypoint))Object.assign(p.waypoint,{x:port.landX,z:port.landZ})
   // The ship at the pier, and the ones that have to lie outside.
   if(s&&lies(s)){const {x,z,yaw}=mooring(port,s,atlas);Object.assign(s,{x,z,yaw});delete s.waiting}
   for(const o of p.ships||[])if(lies(o))park(world,p,o,port)
  }
  for(const [id,s] of Object.entries(v.skiffs||{}))if(here(s))delete v.skiffs[id]
  // The camp on its road goes with it, and is found all over again.
  if(v.enemies)v.enemies=v.enemies.filter(e=>e.group!==road&&!here(e))
  if(v.encounters?.[road])v.encounters[road]={}
  // The barges are told the new way.
  for(const [id,d] of Object.entries(v.hearths||{}))for(const [b,l] of Object.entries(d.lines||{})){
   const from=l.to===port.id&&!l.dock&&v.builds.find(o=>o.id===+b),way=from&&charted(atlas.source,from,port)
   if(way)Object.assign(l,way);else if(from&&!l.at)delete d.lines[b]
  }
 }
 return moved.map(p=>p.id)
}
