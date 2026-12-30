import {reportCrime} from './reputation.js'
import {leaveLoot} from './loot.js'
import {flights,flightOf,flightAt,falling,mended,ahead} from '../shared/flights.js'
// Who has shot at the mail, and what came of it. Where a plane is needs no
// writing down (shared/flights.js). Only the holes in it do.
const {max,min,hypot,sin,cos,sign,round,abs}=Math
const whole=150,range=420
// Her body and wings, and whoever sits in her, as things that stop a ball.
export function outline(o){
 const s=sin(o.yaw),c=cos(o.yaw),tip=sin(o.pitch||0),b=-(o.bank||0)
 const at=(x,y,z)=>({x:o.x+c*x-s*z,y:o.y+y-z*tip+x*sin(b),z:o.z+s*x+c*z})
 const head=at(0,2.55,1.58),nose=at(0,1.75,-2.2),tail=at(0,2.05,3.6)
 return [[head,head,.17,'head'],[at(0,1.95,1.58),at(0,2.3,1.58),.2,'chest'],[nose,tail,.46,'hull'],[at(-4.7,2.95,-.2),at(4.7,2.95,-.2),.3,'wing'],[at(-4.7,1.35,-.2),at(4.7,1.35,-.2),.22,'wing'],[at(-1.16,.3,-2),at(-1.16,.3,2),.24,'float'],[at(1.16,.3,-2),at(1.16,.3,2),.24,'float']]
}
export const planeAt=(world,id,time)=>flightAt(world.atlas,flightOf.get(id),time,world.w.province.flights,{})
export function airTargets(world,p){
 const out=[],state=world?.w.province.flights
 if(!world?.atlas)return out
 for(const f of flights){
  const o=flightAt(world.atlas,f,world.w.time,state,{})
  if(!o||o.down||abs(o.x-p.x)>range||abs(o.z-p.z)>range)continue
  const seat=ahead(o,-1.58)
  out.push({id:f.id,wings:true,hp:state?.[f.id]?.hp??whole,kind:'settler',x:seat.x,y:o.y+1.1,z:seat.z,angle:-o.yaw})
 }
 return out
}
// Where she comes down from here, and how long that takes her.
function fall(chart,o,time,hand){
 const v=o.air?max(20,o.v):0,d={at:time,x:o.x,y:o.y,z:o.z,yaw:o.yaw,v,spin:hand*(o.air?.2:.01),for:o.air?max(1.2,o.y/11):.6,end:0,wet:true}
 for(let i=0;i<4;i++){
  const q=falling(d,time+d.for-1e-6,{}),h=chart.height(q.x,q.z);d.end=max(0,h);d.wet=h<-.2;d.for=o.air?max(1.2,(o.y-d.end)/11):.6
 }
 // And no farther than the first hill.
 for(let t=.4;t<d.for;t+=.2){const q=falling(d,time+t,{}),h=chart.height(q.x,q.z);if(h>q.y){d.end=h;d.wet=h<-.2;d.for=t;break}}
 for(const k of ['x','y','z','yaw','v','for','end'])d[k]=round(d[k]*1e3)/1e3
 return d
}
export function hitPlane(world,e,source,n,hit,wound){
 const p=world.active.get(source.id),w=world.w,f=flightOf.get(e.id),all=w.province.flights??={},b=all[e.id]??={hp:whole},part=hit?.part
 if(!f||b.down||!(n>0))return
 e.hp=b.hp=part==='head'?0:max(0,round(b.hp-n*(part==='chest'?1.35:part==='hull'?.7:.45)));b.hit=w.time;b.by=p?.id
 const o=flightAt(world.atlas,f,w.time,{},{})
 if(p)reportCrime(world,p,o,b.hp?'assault':'killing',b.hp?12:32,b.hp?2:3)
 if(b.hp)return
 b.down=fall(world.atlas,o,w.time,sign(o.bank||.01));b.wound=wound&&{...wound,fling:undefined}
 if(p)world.msg(f.name+' is going down.','',p.id)
}
export function tickAir(world){
 const w=world.w,all=w.province.flights
 if(!all||world.beats%5)return
 for(const id in all){
  const b=all[id],f=flightOf.get(id)
  if(!f){delete all[id];continue}
  if(!b.down){if(w.time-b.hit>240)delete all[id];continue}
  const s=w.time-b.down.at-b.down.for
  if(s>=0&&!b.left){
   b.left=true
   const q=falling(b.down,w.time,{}),at=ahead(q,b.down.wet?-3.4:-4.2)
   const mail=f.line==='mail'
   leaveLoot(world,{id,x:at.x,y:b.down.wet?-.2:max(b.down.end,world.atlas.height(at.x,at.z)),z:at.z,angle:-q.yaw,name:f.pilot,civilian:true,seed:f.pilot.length*7,as:f.face[0]==='w'?'goodwife':'docker',wound:b.wound},mail?{gold:26,cloth:2,wood:1}:{gold:9,wood:1})
  }
  // Another one goes up in her place, where nobody is looking.
  if(s>mended){const o=flightAt(world.atlas,f,w.time,{},{});if(![...world.active.values()].some(p=>{const q=p.travel||p.ship;return q&&hypot(q.x-o.x,q.z-o.z)<2400}))delete all[id]}
 }
}
