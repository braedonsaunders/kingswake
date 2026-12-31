import {yearOf,trackGap,cutsFor} from './ice.js'
import {lakeDay,yearDays} from './season.js'

// Sailing craft do not go in winter. Whoever is still under way when the frosts
// begin finishes the passage, is worked into a berth off that town and lies there,
// frozen in, until the lake is clear. In spring she waits for the hour at which her
// own timetable has her leave from there, and goes on as if nothing had happened.
// All of it follows from the date, like everything else about the traffic.
const {floor,hypot,sin,cos,min,PI}=Math
const shut=130,clear=188.5
// The closed season that this moment belongs to, or the one before it.
export function closed(chart,time){
 const year=yearOf(chart);if(year===undefined)return null
 const all=yearDays*lakeDay,base=year+shut*lakeDay,from=base+floor((time-base)/all)*all
 return {from,until:from+(clear-shut)*lakeDay}
}
export const laidUp=(chart,time)=>{const w=closed(chart,time);return !!w&&time<w.until}
// The people's own barges stay on their moorings as long, and what was to go with
// them goes over the ice by sleigh, as fast as ever.
export const bySleigh=(chart,line,time)=>{const at=line.at||time,w=chart&&closed(chart,at);return !!w&&at<w.until}
// Berths off a town, side by side in rows with their heads one way: deep enough,
// clear of the pier and out of the way of the steamers.
const berths=new WeakMap()
export function winterBerths(chart,port){
 let m=berths.get(chart);if(!m)berths.set(chart,m=new Map())
 if(m.has(port.id))return m.get(port.id)
 const list=[],ice={bins:cutsFor(chart)},c=cos(port.yaw),s=sin(port.yaw)
 const at=(u,v)=>({x:port.x+u*c-v*s,z:port.z+u*s+v*c})
 for(let v=-10;v<=10;v++)for(let u=-24;u<=24;u++){
  const q=at(u*9.5,v*27),far=hypot(q.x-port.x,q.z-port.z)
  if(far<62||far>300)continue
  let free=true
  for(const [a,b] of [[0,0],[0,11],[0,-11],[4,0],[-4,0]]){
   const p=at(u*9.5+a,v*27+b)
   if(!chart.water(p.x,p.z)||chart.height(p.x,p.z)>-1.9||trackGap(ice,p.x,p.z)<9){free=false;break}
  }
  if(!free)continue
  const k=Math.abs(sin(u*12.9898+v*78.233)*43758.5453)%1
  list.push({...at(u*9.5+(k-.5)*1.6,v*27+(k*7%1-.5)*5),yaw:port.yaw+(k*13%1-.5)*.12+(k>.72?PI:0),far:far+k*30})
 }
 list.sort((a,b)=>a.far-b.far)
 m.set(port.id,list);return list
}
const plans=new WeakMap()
// Where each of them spends that winter, and from when until when.
export function plan(chart,boats,from,until,pose){
 let m=plans.get(boats);if(!m)plans.set(boats,m=new Map())
 const key=Math.round(from);let p=m.get(key);if(p)return p
 if(m.size>6)m.clear()
 m.set(key,p=new Map())
 const taken={}
 for(const o of boats){
  const half=o.P/2,q=(((from+o.start)%o.P)+o.P)%o.P,back=q>=half,t=back?q-half:q
  // At the first town she comes to, or the one she is lying at.
  const port=back?o.a:o.b,arrive=t<o.run?from+o.run-t:from,leave=(t<o.run?arrive:from-(t-o.run))+o.stay
  const out=back?0:half,again=((until+o.start-out)%o.P+o.P)%o.P,depart=until+(again?o.P-again:0)
  const base=chart.ports.find(k=>k.id===port)||chart.ports.find(k=>k.id===(port==='deux'?'thorn':'crown'))
  const n=taken[base.id]??=0,spot=winterBerths(chart,base)[n];taken[base.id]++
  const rest={port,arrive,leave,depart,spot}
  if(spot){
   rest.first=pose(o,leave-.01,{});rest.last=pose(o,depart,{})
   rest.in=30+hypot(rest.first.x-spot.x,rest.first.z-spot.z)/1.1
   rest.out=30+hypot(rest.last.x-spot.x,rest.last.z-spot.z)/1.1
  }
  p.set(o,rest)
 }
 return p
}
const soft=k=>k*k*(3-2*k)
export function lying(rest,time,out){
 const {spot}=rest,warp=(a,b,k,way)=>{
  const s=soft(min(1,k));let d=b.yaw-a.yaw;d-=2*PI*Math.round(d/(2*PI))
  out.x=a.x+(b.x-a.x)*s;out.z=a.z+(b.z-a.z)*s;out.yaw=a.yaw+d*s;out.way=.25*sin(PI*min(1,k));out.speed=1.1*sin(PI*min(1,k));return way
 }
 if(time<rest.leave+rest.in)warp(rest.first,spot,(time-rest.leave)/rest.in)
 else if(time>rest.depart-rest.out)warp(spot,rest.last,1-(rest.depart-time)/rest.out)
 else{out.x=spot.x;out.z=spot.z;out.yaw=spot.yaw;out.way=out.speed=0}
 out.head=null;out.pier=null;out.stop=out.berth=out.laid=true;out.at=0;out.to=rest.port;return out
}
