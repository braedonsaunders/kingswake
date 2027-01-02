// A short cargo boom stepped on the weather deck. The sling and its
// four cases are the same load as the one under the shore crane.
import * as T from 'three'
import {vessel} from '../shared/navy.js'
import {form,hullPlan} from '../shared/hullDeck.js'
import {Mason,brass,iron,sides} from './portsMason.js'
import {slingSound} from './quaySound.js'
import {sling} from './portsQuay.js'
import {buildShip,cream,honey,oiled,tether,yard} from './shipwright.js'
import {founder} from '../shared/marine.js'
const {sin,cos,abs,hypot,PI}=Math
const {smoothstep,lerp}=T.MathUtils

function cargo(root,q,crew){
 const {hull,ring,yaw}=q,k=form(hull),palette=yard()
 const dx=ring.x-q.x,dz=ring.z-q.z
 const rx=dx*cos(yaw)+dz*sin(yaw),rz=dz*cos(yaw)-dx*sin(yaw),sign=rx>0?1:-1
 const x=sign*(k.width(-.32)-.27),z=-k.half*.32,y=k.sheer(-.32)
 const base=new Mason(),post=base.at(x,y,z)
 post.tube('oak',oiled,[[0,-.13,0],[0,4.34,0]],.116,10)
 for(const e of sides){
  post.beam('oak',honey,[0,.02,e*.74],[0,1.35,0],.13)
  post.cord([[0,3.96,0],[0,.18,e*1.6]],.023,cream)
 }
 for(const h of [.12,.82,1.6,3.73,4.23])post.tube('brass',brass,[[0,h,0],[0,h+.095,0]],.144,10)
 const boom=new Mason(),reach=Math.min(2.44,abs(x)+.28)
 boom.beam('oak',honey,[0,1.6,0],[0,3.55,reach],.16,.18)
 boom.beam('oak',oiled,[0,.82,0],[0,2.98,reach*.72],.10,.13)
 boom.cord([[0,4.2,0],[0,3.62,reach]],.028,cream)
 boom.put('block',0,3.23,reach,0,1.14)
 const arm=boom.finish(palette)
 arm.position.set(x,y,z)
 const {load,rope}=sling(palette)
 load.name='Cargo sling'
 arm.add(load)
 load.scale.setScalar(.59)
 load.position.z=reach
 const bitts=[],postAt=new T.Vector3(ring.x,ring.y+.12,ring.z)
 // Lead the nearer end ashore and secure the other to the lake bed.
 for(const side of sides){
  const u=side*.73,ax=sign*(k.width(u)-.08),az=k.half*u,ay=k.sheer(u)+k.wall(u)
  const post=base.at(ax,ay,az)
  post.box('brass',iron,0,0,0,.25,.1,.3)
  post.tube('brass',brass,[[0,0,0],[0,.31,0]],.074,9)
  post.tube('brass',brass,[[0,.24,0],[0,.32,0]],.114,9)
  bitts.push({tie:tether(root,.045),start:new T.Vector3(ax,ay+.17,az),
   shore:side*rz>0,end:new T.Vector3(ax+sign*1.2,-2,az+side*3)})
 }
 const spots=hullPlan(hull).spots,chosen=[]
 function hand(as,u,v,upper,clip,a){
  let best=Infinity,at
  for(const p of spots){
   if(!!p.l!==upper||chosen.some(t=>hypot(t.x-p.x,t.z-p.z)<.94))continue
   const d=hypot(p.x-u,p.z-v)
   if(d<best){best=d;at=p}
  }
  if(!at)return
  chosen.push(at)
  crew.push({as,x:at.x,y:at.y,z:at.z,a,go:clip,stop:clip})
 }
 hand('docker',x*.62,z+.94,false,'lift',-sign*.8)
 hand('sailor',x*.57,z-1.19,false,'mend',-sign*2.24)
 hand('captain',-sign*.89,k.half*.68,true,'tally',0)
 const goods=base.finish(palette)
 root.add(goods,arm)
 const strike=slingSound(16,[[.32,'rope',.68],[3.5,'rope',.48],[8.5,'cargo',.56],[9.8,'rope',.62],[12,'rope',.42],[15.93,'splash',.35]])
 const place=()=>load.getWorldPosition(new T.Vector3())
 return (time,working,sound)=>{
  const u=working?time%16:9
  const raised=smoothstep(u,0,3.4),swing=smoothstep(u,3.4,6.3)-smoothstep(u,11.7,14.5)
  const toDeck=smoothstep(u,6.3,8.5)-smoothstep(u,9.5,11.7)
  arm.rotation.y=sign*lerp(PI*.51,-PI*.36,swing)
  const high=1.73
  load.position.y=lerp(high,.42-y,1-raised+smoothstep(u,14.5,16))-(high-.1)*toDeck
  load.rotation.y=.08*sin(time*1.7)
  rope.position.y=(3.29-load.position.y)/.59
  rope.scale.y=rope.position.y-2.43
  strike(sound,working?time:null,place)
  for(const {tie,start,end,shore} of bitts)tie(start,shore?root.worldToLocal(end.copy(postAt)):end)
 }
}

export function workingShip(l,root,lamps){
 const {quay:q,id,seed}=l.o,s=vessel(id,{...q,id:l.o.a},q.hull)
 const crew=[]
 s.name=q.name;s.active=true
 let work
 const model=buildShip(s,false,lamps,()=>{work=cargo(model.root,q,crew)})
 root.add(model.root)
 model.root.name='Loading · '+q.name
 return {root:model.root,proto:{crew},dispose:model.dispose,update(t,time,dt,wave,day,sound){
  model.update(s,t,dt,wave,null,false,day,time)
  if(!work)return false
  const m=model.root
  if(l.damage){
   const lost=founder(l.damage,time,q.L*.49)
   m.position.y-=lost.drop;m.rotation.z+=lost.roll
  }
  work(time+seed*3.1,day>.25&&l.damage?.sunk==null,sound)
  m.updateMatrixWorld(true)
  return true
 }}
}
