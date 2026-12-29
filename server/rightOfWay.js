// The timetable still owns the route. Only boats steering around an obstruction
// have a position of their own. A boarding pair presents a single obstruction.
import {craft,around,whereAt,boatById} from '../shared/traffic.js'
import {specs} from '../shared/navy.js'
import {escapeTime} from '../shared/marine.js'

const {hypot,sin,cos,abs,min,max,atan2}=Math
const range=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export function groups(ships){
 const blocks=[]
 for(const s of ships){
  if(!s.active&&s.id>0||s.hp<=0)continue
  const {L,B}=specs(s)
  let q={x:s.x,z:s.z,r:L*.5,beam:B,ship:s}
  for(let i=blocks.length-1;i>=0;i--){
   const b=blocks[i],d=range(q,b)
   if(d>q.r+b.r+8)continue
   const r=max(q.r,b.r,(d+q.r+b.r)/2),u=(r-q.r)/(d||1)
   q={x:q.x+(b.x-q.x)*u,z:q.z+(b.z-q.z)*u,r}
   blocks.splice(i,1)
   i=blocks.length
  }
  blocks.push(q)
 }
 return blocks
}
// Choose the tangent on the first approach. Keep that side until we clear
// the stern, even as the ship swings at anchor. In shoal water wait.
export function giveWay(chart,c,s,prev,blocks,dt){
 const p=prev||s,dx=s.x-p.x,dz=s.z-p.z,gap=hypot(dx,dz)
 const behind=dx*sin(s.yaw)-dz*cos(s.yaw)
 const speed=max(0,min(c.v*1.5,(s.speed||0)+min((behind-(s.speed||0)*dt)*.48,c.v*.48)))
 if(!speed)return prev&&gap>.35?{...prev,speed:0}:undefined
 const lead=max(5,speed*3),u=dx+sin(s.yaw)*lead,v=dz-cos(s.yaw)*lead
 const norm=hypot(u,v)||1
 let fx=u/norm,fz=v/norm,side=prev?.side,hit=false
 const pad=c.L*.5+1.7
 for(const b of blocks){
  const x=b.x-p.x,z=b.z-p.z,d=hypot(x,z),r=b.r+pad
  if(d>r+max(14,speed*8))continue
  const along=x*fx+z*fz,cross=z*fx-x*fz
  if(along<0&&d>r||abs(cross)>r+1||along<=0&&d<r&&along<-.3*d)continue
  hit=true
  side||=cross<0?1:-1
  const h=min(1,(r+1)/max(.01,d)),f=d<r?-.45:Math.sqrt(1-h*h)
  fx=(x*f-z*h*side)/(d||1);fz=(z*f+x*h*side)/(d||1)
 }
 if(!hit&&!prev)return
 if(!hit&&gap<speed*dt+.19)return
 const yaw=atan2(fx,-fz),step=speed*dt
 const x=p.x+sin(yaw)*step,z=p.z-cos(yaw)*step
 const wait=()=>({x:p.x,z:p.z,speed:0,yaw:p.yaw,side})
 if(!chart.water(x,z)||chart.height(x,z)>-c.deep*.64)return wait()
 for(const b of blocks)if(hypot(b.x-x,b.z-z)<min(b.r+pad,range(b,p))-.001)return wait()
 return {x,z,yaw,speed,side:hit?side:0}
}

export function steerTraffic(world,ships,dt){
 const {atlas,w}=world,v=w.province
 if(!v||!atlas?.ports)return
 // A patrol two kilometres from shore is already on its timetable.
 // Only start detours where someone could see or shoot the local traffic.
 const eyes=Array.from(world.active.values(),p=>p.travel||p.ship)
 const obstacles=new Set(ships.filter(s=>s.id>0||!s.hunt&&!s.haven||s.lock||eyes.some(q=>q&&range(s,q)<1150)))
 for(const p of world.active.values())if(p.ship?.active&&p.ship.anchor)obstacles.add(p.ship)
 const blocks=groups(obstacles),seen=new Set(),old=v.yielding
 let next
 function visit(o){
  if(!o||seen.has(o.id))return
  seen.add(o.id)
  const was=old?.[o.id],d=v.damageAtSea?.['t'+o.id]
  if(d?.seized||d?.plundered||d?.sunk!=null)return
  const s=whereAt(o,escapeTime(d,w.time))
  if(!was&&!blocks.some(b=>range(s,b)<b.r+95))return
  if(s.pier&&!was)return
  const q=giveWay(atlas,craft[o.k],s,was,blocks,dt)
  if(q)(next??={})[o.id]=q
 }
 for(const id in old)visit(boatById(atlas,+id))
 for(const b of blocks)for(const o of around(atlas,w.time,b.x,b.z,100+b.r))visit(o)
 if(next)v.yielding=next
 else if(old)delete v.yielding
}
