import {sites,toLocal,toWorld} from '../shared/sites.js'
import {nearbyGround} from '../shared/lakeside.js'
import {revision} from '../shared/wards.js'
import {fitsOnLand,travelSeat} from '../shared/transport.js'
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
const places=()=>Object.fromEntries(ports.map(p=>[p.id,revision(p.id)?[p.landX,p.landZ,revision(p.id)]:[p.landX,p.landZ]]))
export function resettle(world,saved){
 const {atlas,people}=world,v=world.w.province,was=saved?saved.towns||first:{}
 world.towns=places()
 moveHouses(world,saved)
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
 if(saved)for(const p of atlas.ports){
  if(revision(p.id)>(was[p.id]?.[2]||0))clearStreets(world,district(atlas,p))
 }
 return moved.map(p=>p.id)
}
// Only the footprints between the quay and the top stair changed. Keep
// positions in open ground exactly, including facing and carried goods.
function clearStreets(world,d){
 const land=world.w.province,vehicles=Object.values(land.vehicles)
 const parked=new Set()
 function move(o,ride=false){
  if(!o||!Number.isFinite(o.x)||!Number.isFinite(o.z)||o.boat||o.deck||o.aboard||o.row||o.swim||o.rung||o.gang)return
  const a=d.local(o.x,o.z)
  if(Math.abs(a.x)>Math.max(d.q,d.r)+2||a.z>6||a.z<(d.port.id==='crown'?d.high-9:d.back-2))return
  const fit=q=>!d.blocked(q.x,q.z)&&(!ride||fitsOnLand(world.atlas,land,q,{...q},true))
  if(fit(o))return
  // Search in increasing half-metre rings. A cart needs room for the team
  // as well as the wheels. Keep it out of doorways and off other vehicles.
  for(let r=.5;r<50;r+=.5){
   const n=Math.ceil(2*Math.PI*r/.55)
   for(let j=0;j<n;j++){
    const x=a.x+r*Math.sin(j*2*Math.PI/n),z=a.z+r*Math.cos(j*2*Math.PI/n)
    if(!d.paved(x,z)||ride&&z>4)continue
    const q={...o,...d.world(x,z),y:d.level(x,z)}
    if(!fit(q)||ride&&vehicles.some(v=>v!==o&&hypot(q.x-v.x,q.z-v.z)<4.8))continue
    Object.assign(o,{x:q.x,z:q.z})
    if('y' in o)o.y=q.y
    if(ride){o.v=0;o.turn=0;parked.add(o.id)}
    return
   }
  }
 }
 for(const v of vehicles)move(v,true)
 for(const p of Object.values(world.people)){
  const q=p.travel
  if(q?.ride){
   if(parked.has(q.ride))Object.assign(q,travelSeat(land.vehicles[q.ride],q.passenger))
  }else if(!p.flight&&!p.soar)move(q)
  // Chart pins store a shop's name and centre. Follow a moved counter
  // only when the pin is still on its old lot, leaving custom marks alone.
  const pin=p.waypoint
  if(pin&&!pin.track&&(d.port.id==='salt'||d.port.id==='tarn')){
   const to=d.shops.find(l=>l.shop.name===pin.name&&(l.row==='L0'||l.row==='L1'))
   if(to){
    const from=d.lots.find(l=>l.row===(to.row==='L0'?'L1':'L0'))
    const at=d.local(pin.x,pin.z)
    if(hypot(at.x-from.x,at.z-from.z)<1){
     Object.assign(pin,d.world(to.x,to.z))
     continue
    }
   }
  }
  move(pin)
 }
 for(const list of [land.piles,land.loot,land.bodies,land.enemies,land.thieves])for(const o of Object.values(list||{}))move(o)
}

// Keep the same bunk, doorstep or landing, including which way the reader
// was facing. The first lake after a move needs the old survey once. Later
// saves remember each house independently, as the towns do above.
function moveHouses(world,saved){
 const poses=world.orderHouses={}
 for(const site of sites){
  if(!site.settle?.previous)continue
  const {x,z,y,yaw,id}=site
  poses[id]={x,z,y,yaw}
  if(!saved)continue
  const from=saved.orderHouses?.[id]||site.settle.previous
  if(from.x===x&&from.z===z&&from.yaw===yaw)continue
  const old={...from,c:Math.cos(from.yaw),n:Math.sin(from.yaw)}
  const here=q=>q&&hypot(q.x-old.x,q.z-old.z)<site.r
  function across(q){
   const a=toLocal(old,q.x,q.z)
   Object.assign(q,toWorld(site,a.x,a.z))
  }
  for(const p of Object.values(world.people)){
   if(here(p.waypoint))across(p.waypoint)
   const q=p.travel
   if(!here(q)||q.deck||q.aboard||q.row||q.ride||q.gang||q.swim||q.rideSite||p.flight)continue
   across(q)
   q.yaw+=old.yaw-yaw
   q.y+=y-old.y
   q.y=nearbyGround(world.atlas,q,q.x,q.z,world.w.province)
  }
 }
}
