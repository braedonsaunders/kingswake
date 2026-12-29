// Life in a settlement: villagers moving through their day stations,
// swinging doors, occupancy chimney smoke, domestic beasts, and night lamps.
import {settlePeople,personAt,hourOf} from '../../shared/settle/kit.js'
import {seasonAt} from '../../shared/season.js'
import {makeFolk} from '../folk.js'
import {herd} from '../wayside.js'
import {dimmed} from '../wayKit.js'
import {makeDog} from '../dog.js'
import {penBirds} from '../penBirds.js'
import {single,has} from '../props.js'
import {burning} from '../flames.js'

const {sin,cos,PI,hypot,atan2,min,max}=Math
const LIVE_BEASTS=new Set(['horse','ox','cow','sheep','goat','pig'])

export function makeSettleLife(kit,boats=[]){
 const {site:s,ground,lights,root,doors=[],chimneys=[]}=kit
 const dim=dimmed(lights)
 const place=s.settle
 const roster=(place.people||[]).map(p=>{
  const init=settlePeople(s,ground,600).find(o=>o.id===p.id)
  if(init)return init
  const mid=personAt(s,p,1200)
  return {id:p.id,name:p.name,x:mid.x,z:mid.z,y:mid.y||0,a:mid.a||0,as:'rover',turns:true,person:p,far:95,walk:true,saved:true}
 })
 const folk=makeFolk(kit,roster)

 // Per-chimney smoke plumes toggled on only when someone is home/working.
 const plumes=chimneys.map(ch=>{
  const mesh=burning([['smoke',ch.x,ch.y,ch.z,ch.r||.38,0]])
  mesh.visible=false
  root.add(mesh)
  return {...ch,mesh}
 })

 const allBeasts=s.beasts||[]
 const livestock=allBeasts.filter(b=>LIVE_BEASTS.has(b.kind))
 const flocks=herd(kit,livestock)
 const hens=allBeasts.filter(b=>b.kind==='hen').slice(0,10)
 const ducks=allBeasts.filter(b=>b.kind==='duck').slice(0,10)
 const henPen=hens.length?penBirds(root,'hen'):null
 const duckPen=ducks.length?penBirds(root,'goose'):null
 const birds=[...hens,...ducks].map((o,i)=>{
  const pen=o.kind==='hen'?henPen:duckPen,seed=(i*17+s.seed)%97/97
  const q=pen.add(seed,o.kind==='duck'?.72:.92)
  root.add(q.group)
  return {o,q,pen,x:o.x,z:o.z,a:o.a||0,gx:o.x,gz:o.z,wait:2+i%5,seed}
 })
 const dogList=allBeasts.filter(b=>b.kind==='dog').map((o,i)=>{
  const coat=[0x6b4728,0x3a2b20,0x9d7a4c,0x5a4a3a][(i+s.seed)%4]
  const q=makeDog({name:s.id+' dog '+i,coat,collar:[0x9a2f26,0x2f5a6a,0x4a6a3a][i%3],seed:(i*13+s.seed)%97/9.7,size:o.size||.88})
  root.add(q.group)
  return {o,q,x:o.x,z:o.z,a:o.a||0,gx:o.x,gz:o.z,wait:3+i%4}
 })
 const catList=allBeasts.filter(b=>b.kind==='cat').map(o=>{
  const m=has('cat')?single('cat'):null
  if(m){m.position.set(o.x,ground(o.x,o.z),o.z);m.rotation.y=o.a||0;root.add(m)}
  return m
 })

 return {
  update(env){
   const {t,dt,d,g,eye}=env,time=g.w?.time??t,hour=hourOf(time)
   dim(env)
   for(const boat of boats)boat.bob?.(t)

   // Update villagers & track which buildings currently have someone home.
   const occupied=new Set()
   for(const q of folk.all){
    const p=q.o.person
    if(!p)continue
    const at=personAt(s,p,time)
    if(at.building&&(at.indoors||at.hidden))occupied.add(at.building)
    q.o.when=()=>!at.hidden
    if(!at.hidden){
     q.o.x=at.x;q.o.z=at.z;q.o.y=at.y??ground(at.x,at.z);q.o.a=at.a||0;q.o.pose=at.pose
     q.group.position.set(q.o.x,q.o.y,q.o.z)
    }
   }
   folk.update(env)

   // Chimney smoke only when someone is home/working (or cold season in an inhabited place).
   const cold=g.w?seasonAt(g.w).cold>.4:false
   for(const ch of plumes){
    const workFire=ch.always&&hour>=6&&hour<=20
    const homeFire=occupied.has(ch.buildingId)||(cold&&(place.people||[]).some(p=>p.home===ch.buildingId))
    ch.mesh.visible=d<220&&(workFire||homeFire)
   }

   // Swinging doors open smoothly as the player or a villager approaches.
   for(const dr of doors){
    let near=eye&&hypot(eye.x-dr.x,eye.z-dr.z)<2.7
    if(!near){
     for(const q of folk.all){
      if(q.group.visible&&hypot(q.o.x-dr.x,q.o.z-dr.z)<2.0){near=true;break}
     }
    }
    dr.open=max(0,min(1,dr.open+dt*(near?3.4:-2.0)))
    dr.pivot.rotation.y=dr.baseA-dr.dir*dr.open*PI*.52
   }

   flocks.update(env)
   if(d<110){
    let hi=0,di=0
    for(const b of birds){
     b.wait-=dt;let v=0
     if(b.wait<0){
      const dx=b.gx-b.x,dz=b.gz-b.z,L=hypot(dx,dz)
      if(L<.25){
       const ang=(b.seed*19+t*.7)%6.28,rad=(b.o.r||4)*(.25+.75*((t*.17+b.seed)%1))
       b.gx=b.o.x+sin(ang)*rad;b.gz=b.o.z+cos(ang)*rad;b.wait=2.5+4*((b.seed*7+t*.1)%1)
      }else{
       v=.65;const want=atan2(dx,dz),off=atan2(sin(want-b.a),cos(want-b.a))
       b.a+=max(-dt*3,min(dt*3,off));b.x+=sin(b.a)*v*dt;b.z+=cos(b.a)*v*dt
      }
     }
     b.q.group.position.set(b.x,ground(b.x,b.z),b.z);b.q.group.rotation.y=b.a
     b.q.update(t,dt,v,{sit:0,graze:!v&&sin(t*2.4+b.seed*12)>.35?1:0,look:.3*sin(t*.7+b.seed*9)},d,b.o.kind==='hen'?hi++:di++)
    }
    henPen?.show(hi);duckPen?.show(di)
    for(const dg of dogList){
     dg.wait-=dt;let v=0
     if(dg.wait<0){
      const dx=dg.gx-dg.x,dz=dg.gz-dg.z,L=hypot(dx,dz)
      if(L<.4){
       const ang=(t*.31+dg.o.x)%6.28,rad=(dg.o.r||6)*(.3+.7*((t*.11+dg.o.z)%1))
       dg.gx=dg.o.x+sin(ang)*rad;dg.gz=dg.o.z+cos(ang)*rad;dg.wait=4+6*((t*.07)%1)
      }else{
       v=1.2;const want=atan2(-dx,-dz),off=atan2(sin(want-dg.a),cos(want-dg.a))
       dg.a+=max(-dt*2.4,min(dt*2.4,off));dg.x-=sin(dg.a)*v*dt;dg.z-=cos(dg.a)*v*dt
      }
     }
     dg.q.group.position.set(dg.x,ground(dg.x,dg.z),dg.z);dg.q.group.rotation.y=dg.a
     dg.q.update(t,dt,v,{sit:!v&&dg.wait>2?1:0,joy:d<14?.7:0},d)
    }
   }else{
    henPen?.show(0);duckPen?.show(0)
   }
  },
  dispose(){
   folk.dispose();flocks.dispose()
   henPen?.dispose?.();duckPen?.dispose?.()
   for(const dg of dogList){dg.q.dispose();dg.q.group.removeFromParent()}
   for(const c of catList)c?.removeFromParent()
   for(const ch of plumes)ch.mesh.removeFromParent()
  }
 }
}
