import {byRoad,roadsHere,progress,station,travelling,livery} from '../shared/wayfarers.js'
import {machines,wrap} from '../shared/transport.js'
import {overlap} from '../shared/bodies.js'
import {siteBlocked} from '../shared/sites.js'
const {abs,sin,cos,hypot,min,max,sqrt}=Math
const near=(p,q,r)=>abs(p.x-q.x)<r&&abs(p.z-q.z)<r&&(p.x-q.x)**2+(p.z-q.z)**2<r*r
const blocked=(v,others,skip)=>others.some(o=>o!==skip&&o!==v&&near(v,o,10)&&abs(v.y-o.y)<3&&overlap(v,o,.08))
export function start(j,t,delay=0){
 const phase=progress(j,t,delay),v=station(j,phase)
 Object.assign(v,{id:j.id,kind:j.kind,look:livery(j),v:j.speed,turn:0})
 return {j,v,phase,delay,lane:1,pass:0}
}
export const traffic=world=>Array.from(world.traffic?.values()||[],a=>a.v)
export function saveTraffic(world){
 for(const [id,a] of world.traffic||[])remember(world.w,id,a)
}
function remember(w,id,a){
 ;(w.roadTime??={})[id]=a.delay
 if(a.lane!==1)(w.roadSide??={})[id]=[a.lane,w.time]
 else if(w.roadSide)delete w.roadSide[id]
}
function scout(world,eyes,vehicles){
 const live=world.traffic,w=world.w
 const roads=new Set(),hidden=new Set()
 for(const p of eyes)for(const road of roadsHere(p))roads.add(road)
 for(const road of roads)for(const j of byRoad.get(road)){
  if(live.has(j.id))continue
  const delay=w.roadTime?.[j.id]||0
  const a=start(j,w.time,delay),v=a.v
  if(!eyes.some(p=>near(v,p,270)))continue
  const side=w.roadSide?.[j.id]
  if(side){
   a.lane=1+(side[0]-1)*max(0,1-(w.time-side[1])/2)
   station(j,a.phase,a.lane,v)
  }
  // A late change of weather cannot put a new cart under someone's nose.
  if(world.hiddenTraffic?.has(j.id)&&eyes.some(p=>near(v,p,235))||!travelling(j,w.time,v)||blocked(v,vehicles)||siteBlocked(v.x,v.y,v.z,w.province.sites)){
   hidden.add(j.id);continue
  }
  live.set(j.id,a);vehicles.push(v)
 }
 world.hiddenTraffic=hidden
}
const ahead={},next={}
export function advance(a,others,feet,w,dt){
 const {v,j}=a,s=sin(v.yaw),c=cos(v.yaw),spec=machines[v.kind]
 station(j,a.phase+max(9,v.v*1.6),1,ahead)
 let speed=j.speed*min(v.bridge||ahead.bridge?.68:1,.29+v.end*.08,1/(1+1.9*abs(wrap(ahead.yaw-v.yaw))))
 let clear=true,slower=false,room=Infinity,shy=false
 for(const o of others){
  if(o===v||!near(v,o,78)||abs(o.y-v.y)>7)continue
  const dx=o.x-v.x,dz=o.z-v.z,f=dx*s-dz*c,r=dx*c+dz*s
  if(f< -10||abs(r)>5)continue
  if(r< -1.05||cos(o.yaw-v.yaw)<0&&f>0)clear=false
  if(f<0)continue
  if(o.kind==='car'&&f<13&&v.kind==='horse')shy=true
  if(abs(r)>spec.width+(machines[o.kind]?.width||1)+.12)continue
  const gap=f-spec.front-(machines[o.kind]?.back||2)-1
  if(gap<room){
   room=gap;slower=gap<21&&(o.v||0)<speed-.7&&cos(o.yaw-v.yaw)>.72
  }
 }
 if(!v.bridge&&!ahead.bridge&&j.road<47&&clear&&slower&&v.end>45)a.pass=w.time+5
 if(!clear||v.bridge||ahead.bridge)a.pass=0
 let lane=a.pass>w.time?-1:shy?1.28:1
 for(const o of feet){
  if(!near(v,o,28)||abs(o.y-v.y)>3)continue
  const x=o.x-v.x,z=o.z-v.z,f=x*s-z*c
  if(f>0&&abs(x*c+z*s)<spec.width+.53)room=min(room,f-spec.front-1.5)
 }
 speed=min(speed,sqrt(max(0,room)*6))
 const pace=max(0,v.v+min(2*dt,max(-5*dt,speed-v.v)))
 const d=min(pace*dt,max(0,room)),side=a.lane+min(1.35*dt,max(-1.35*dt,lane-a.lane))
 station(j,a.phase+d,side,next)
 next.kind=v.kind
 if(blocked(next,others,v)||siteBlocked(next.x,next.y,next.z,w.province.sites)){
  v.v=0;v.turn=0;a.delay+=dt;return
 }
 v.turn=wrap(next.yaw-v.yaw)/dt;v.steer=max(-.44,min(.44,v.turn*.5))
 Object.assign(v,next);v.v=d/dt
 a.phase+=d;a.delay+=dt-d/j.speed;a.lane=side
}
export function tickTraffic(world){
 const w=world.w,live=world.traffic??=new Map(),eyes=[],feet=[]
 for(const p of world.active.values())if(p.travel){
  eyes.push(p.travel)
  if(!p.travel.ride)feet.push(p.travel)
 }
 if(!live.size&&!eyes.length)return
 const vehicles=Object.values(w.province.vehicles||{})
 for(const [id,a] of live){
  if(!eyes.some(p=>near(a.v,p,300))){
   remember(w,id,a);live.delete(id);continue
  }
  vehicles.push(a.v)
 }
 for(const a of live.values())advance(a,vehicles,feet,w,.1)
 if(world.beats%5===0)scout(world,eyes,vehicles)
}
