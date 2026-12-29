import {dockStep,besidePier,gangway} from '../shared/gangway.js'
import {stride} from '../shared/lakeside.js'

// Send the small bends in a walk as well as the end point. A straight
// walk on ordinary ground still costs a single position per update.
export function footsteps(g){
 let last=null,path=[],seq=0,ack=0,offset,wasX,wasZ,wasY
 function mark(q){
  if(q!==last){path=[];last=q}
  const end=path.at(-1),at=q.airTime?[q.x,q.z,q.depth||0,q.airTime]:[q.x,q.z,q.depth||0]
  if(end&&end[0]===q.x&&end[1]===q.z&&end[2]===at[2])return
  // A quick screen draws many frames to a message. The last place always counts.
  if(path.length<20)path.push(at);else path[19]=at
 }
 function advance(chart,q,dx,dz,dt,v,options){
  const ship=besidePier(chart,v,g.p,q,v.berths),dock=ship===g.p.ship?g.dock():gangway(chart,v,ship),n=Math.max(1,Math.ceil(Math.hypot(dx,dz)*dt/.18))
  for(let i=0;i<n;i++){
   if(!dockStep(dock,q,q.x+dx*dt/n,q.z+dz*dt/n,g.first.locked))stride(chart,q,dx,dz,dt/n,v,options)
   if(i+1<n)mark(q)
  }
 }
 function packet(q){
  // An idle player's repeated pose must be byte-identical for the server's idle check.
  if(q.x!==wasX||q.z!==wasZ||q.y!==wasY){seq++;wasX=q.x;wasZ=q.z;wasY=q.y}
  const msg={seq,...(q.airTime?{air:q.airTime}:{}),...(ack?{ack}:{})}
  if(last===q&&path.length>1&&!q.row&&!q.deck){
   path.pop()
   const [x,z]=path[0],dx=q.x-x,dz=q.z-z
   if(q.airTime||path.some(e=>e[3])||q.swim||q.gang||q.aboard||g.townAt?.()||path.some(([u,v,h])=>h||Math.abs((u-x)*dz-(v-z)*dx)>.00001))
    msg.path=path
  }
  path=[]
  return msg
 }
 function correct(m){
  path=[]
  const q=g.walker,t=m.travel
  if(!m.correction){
   // Transfer to the new floor supersedes any reply already on its way.
   ack=seq;wasX=undefined;offset=null
   return false
  }
  if(m.seq&&m.seq<=ack)return true
  if(m.seq)ack=m.seq
  if(!q||!t||q.row!==t.row||q.deck?.id!==t.deck?.id)return true
  const x=q.x-t.x,z=q.z-t.z,y=t.y-q.y
  if(Math.hypot(x,z,y)<=1.5)offset={x,z,y:-y,start:g.clock}
  else offset=null
  // Keep the live camera direction, jump arc and controls. Only the server
  // chooses a replacement floor and horizontal position.
  const {yaw,pitch,lift}=q
  for(const k of ['gang','aboard','deck','rung'])if(!t[k])delete q[k]
  Object.assign(q,t,{yaw,pitch,lift})
  if(m.boat&&g.skiffs?.boat)Object.assign(g.skiffs.boat,{x:m.boat.x,z:m.boat.z,yaw:m.boat.yaw,vx:0,vz:0})
  if(g.swimmer&&t.swim)g.swimmer.depth=t.depth||0
  g.p.district=m.district
  return true
 }
 function ease(camera){
  if(!offset)return
  const t=Math.min(1,(g.clock-offset.start)/.18),s=1-t*t*(3-2*t)
  camera.position.x+=offset.x*s;camera.position.y+=offset.y*s;camera.position.z+=offset.z*s
  if(t>=1)offset=null
 }
 return {advance,mark,packet,correct,ease}
}
