// The timetable still owns the route. Only boats steering around an obstruction
// have a position of their own. A boarding pair presents a single obstruction.
import {craft,around,localBoats,whereAt,boatById,quaysNear} from '../shared/traffic.js'
import {specs,channel} from '../shared/navy.js'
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
// Look down the intended course, not down the moving bow. A helmsman
// must keep the same side of the other vessel until her stern is clear.
const passing=new WeakMap()
export function pilotCourse(chart,s,h,course,traffic,need){
 const dx=sin(course),dz=-cos(course),speed=max(4,s.speed),old=passing.get(s)
 let boat,side,along,across,radius,first=9
 for(const b of traffic){
  const x=b.x-s.x,z=b.z-s.z
  if(abs(x)>300||abs(z)>300)continue
  const a=x*dx+z*dz,c=z*dx-x*dz,r=.5*(h.L+b.L)+5
  if(a<0||abs(c)>r+abs(b.speed)*9+10)continue
  const vx=b.speed*sin(b.yaw),vz=-b.speed*cos(b.yaw)
  const closing=speed-vx*dx-vz*dz,drift=vz*dx-vx*dz
  if(closing<.25)continue
  const t=a/closing,keep=old?.key===b.key
  if(t>first||abs(c+drift*t)>r+(keep?7:0))continue
  // Meet port to port. Cross astern. When overtaking a slower
  // boat leave her on the side she is already on.
  const cross=c+drift*t
  side=keep?old.side:abs(drift)>1.3?-Math.sign(drift):cross>r*.35?-1:1
  boat=b;first=t;along=speed*t;across=cross;radius=r
 }
 if(!boat){if(old)passing.delete(s);return}
 const target=max(h.L,along),room=radius+3
 function clear(d){
  const end={x:s.x+dx*target-dz*d,z:s.z+dz*target+dx*d}
  return channel(chart,s,end,need,4)
 }
 if(!clear(across+side*room)){
  if(clear(across-side*room))side=-side
  else return {turn:0,limit:max(0,(along-radius)*.35)}
 }
 if(old?.key!==boat.key||old.side!==side)passing.set(s,{key:boat.key,side})
 const turn=atan2(side*max(0,room+side*across),target)
 return {turn,limit:first<3?max(3,(along-radius)*.55):Infinity}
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
  let x=b.x-p.x,z=b.z-p.z
  const r=b.r+pad,ship=b.ship,reach=r+max(14,speed*8),look=reach+max(0,ship?.speed||0)*7
  if(abs(x)>look||abs(z)>look)continue
  // Aim for the stern the skipper will see in a few seconds. A fast
  // ship crossing the bow can cover the old lookout distance in one.
  if(ship?.speed>1&&!ship.anchor){
   const vx=sin(ship.yaw)*ship.speed,vz=-cos(ship.yaw)*ship.speed
   const u=fx*speed-vx,v=fz*speed-vz,t=(x*u+z*v)/(u*u+v*v||1)
   if(t>0&&t<7&&hypot(x-u*t,z-v*t)<r+2){
    const lead=min(t,max(0,(hypot(x,z)-r)/ship.speed))
    x+=vx*lead;z+=vz*lead
    if(!side)side=vz*fx-vx*fz>1?-1:1
   }
  }
  const d=hypot(x,z)
  if(d>reach)continue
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

// A harbour query covers nine 900 m squares. Reject whole circuits
// that cannot reach a hull before interpolating today's positions.
// Local boats follow straight segments between points, with lateral
// offsets for canoe parties and racing crews.
const bounds=new WeakMap()
function withinReach(o,blocks){
 let box=bounds.get(o.loop)
 if(!box){
  let west=Infinity,east=-Infinity,north=Infinity,south=-Infinity
  for(const [x,z] of o.loop.p){
   west=min(west,x);east=max(east,x);north=min(north,z);south=max(south,z)
  }
  box={west,east,north,south}
  bounds.set(o.loop,box)
 }
 const side=abs(o.side)+(o.k==='racer'?2.2:0)
 for(const b of blocks){
  const r=b.reach+side
  if(b.x>=box.west-r&&b.x<=box.east+r&&b.z>=box.north-r&&b.z<=box.south+r)return true
 }
 return false
}
export function steerTraffic(world,ships,dt){
 const {atlas,w}=world,v=w.province
 if(!v||!atlas?.ports)return
 // A patrol two kilometres from shore is already on its timetable.
 // Only start detours where someone could see or shoot the local traffic.
 const eyes=Array.from(world.active.values(),p=>p.travel||p.ship)
 const obstacles=new Set(ships.filter(s=>s.id>0||!s.hunt&&!s.haven||s.lock||eyes.some(q=>q&&range(s,q)<1150)))
 for(const p of world.active.values())if(p.ship?.active&&p.ship.anchor)obstacles.add(p.ship)
 const moving=groups(obstacles),seen=new Set(),old=v.yielding
 // The charted lanes already clear these berths. Local craft need
 // room to round them. Query the whole waterfront once per port.
 const berths=new Set(),ports=new Map()
 let blocks=moving
 for(const eye of eyes){
  if(!eye)continue
  for(const o of quaysNear(atlas,eye.x,eye.z,480)){
   if(berths.has(o.id)||v.damageAtSea?.['t'+o.id]?.sunk!=null)continue
   const {x,z,L,B}=o.quay
   if(blocks===moving)blocks=moving.slice()
   blocks.push({x,z,r:L/2,beam:B})
   berths.add(o.id);ports.set(o.a,o.quay)
  }
 }
 for(const b of blocks)b.reach=b.r+max(95,(b.ship?.speed||0)*7+38)
 let next
 function visit(o){
  if(!o||o.quay||seen.has(o.id))return
  seen.add(o.id)
  const was=old?.[o.id],d=v.damageAtSea?.['t'+o.id]
  if(d?.seized||d?.plundered||d?.sunk!=null)return
  if(!was&&o.cell!=null&&!withinReach(o,blocks))return
  const s=whereAt(o,escapeTime(d,w.time))
  if(s.laid&&!s.speed)return
  const avoid=o.lane?moving:blocks
  if(!was&&!avoid.some(b=>range(s,b)<b.reach))return
  if(s.pier&&!was)return
  const q=giveWay(atlas,craft[o.k],s,was,avoid,dt)
  if(q)(next??={})[o.id]=q
 }
 for(const id in old)visit(boatById(atlas,+id))
 for(const q of ports.values())for(const o of localBoats(atlas,w.time,q.x,q.z,260))visit(o)
 for(const b of moving)for(const o of around(atlas,w.time,b.x,b.z,max(100,(b.ship?.speed||0)*7+42)+b.r))visit(o)
 if(next)v.yielding=next
 else if(old)delete v.yielding
}
