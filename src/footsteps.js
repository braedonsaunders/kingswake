import {onSheet} from '../shared/winter.js'
import {weathering} from './seasonView.js'
import {boatless} from '../shared/start.js'
import {dockStep,besidePier,gangway} from '../shared/gangway.js'
import {stride,townAt} from '../shared/lakeside.js'
import {siteDrawn} from '../shared/sites.js'

// Send the small bends in a walk as well as the end point. A straight
// walk on ordinary ground still costs a single position per update.
export function footsteps(g){
 let last=null,path=[],offset
 function mark(q){
  if(q!==last){path=[];last=q}
  const end=path.at(-1),at=q.airTime?[q.x,q.z,q.depth||0,q.airTime]:[q.x,q.z,q.depth||0]
  if(end&&end[0]===q.x&&end[1]===q.z&&end[2]===at[2])return
  // A quick screen draws many frames to a message. The last place always counts.
  if(path.length<20)path.push(at);else path[19]=at
 }
 function advance(chart,q,dx,dz,dt,v,options){
  const ship=besidePier(chart,v,g.p,q,v.berths),dock=ship===g.p.ship?g.dock():gangway(chart,v,ship),n=Math.max(1,Math.ceil(Math.hypot(dx,dz)*dt/.18))
  // The arrival can reach us a frame before the ship is moored in the
  // snapshot. Settling onto the lake here leaves a swimmer inside the hull.
  if(!dock&&(q.aboard||q.gang)&&ship?.active)return
  const flight=q.aboard&&q.airTime?[dx,dz,q.airTime]:null
  for(let i=0;i<n;i++){
   if(!dockStep(dock,q,q.x+dx*dt/n,q.z+dz*dt/n,boatless(g.p),flight))stride(chart,q,dx,dz,dt/n,v,options)
   if(q.fall)return
   if(i+1<n)mark(q)
  }
 }
 function packet(q){
  // An idle player's repeated pose must be byte-identical for the server's idle check.
  const msg={on:q.aboard?'aboard':q.gang?'gang':'',...(q.airTime?{air:q.airTime}:{})}
  const f=q.fall
  if(f&&(!f.air||f.sent)){
   path=[]
   return {...msg,fell:[f.vx,f.vy,f.vz],...f.landed?{landed:true,swim:!!q.swim}:{}}
  }
  if(f){f.sent=true;msg.offRail=[f.vx,f.vz];msg.air=f.air}
  if(last===q&&path.length>1&&!q.row&&!q.deck){
   path.pop()
   const [x,z]=path[0],dx=q.x-x,dz=q.z-z
   if(q.airTime||path.some(e=>e[3])||q.swim||q.gang||q.aboard||g.townAt?.()||path.some(([u,v,h])=>h||Math.abs((u-x)*dz-(v-z)*dx)>.00001))
    msg.path=path.map(e=>e.map(n=>Math.round(n*1e4)/1e4))
  }
  path=[]
  return msg
 }
 // The feet are where the lake says. The eyes follow in a moment.
 function blend(q,t){
  const x=q.x-t.x,z=q.z-t.z,y=q.y-t.y
  offset=Math.hypot(x,z,y)<=1.5?{x,z,y,start:g.clock}:null
 }
 function correct(m){
  path=[]
  const q=g.walker,t=m.travel
  if(!m.correction){offset=null;return false}
  if(!q||!t||q.row!==t.row||q.deck?.id!==t.deck?.id)return true
  blend(q,t)
  // Keep the live camera direction, jump arc and controls. Only the server
  // chooses a replacement floor and horizontal position.
  const {yaw,pitch,lift}=q
  for(const k of ['gang','aboard','deck','rung','fall'])if(!t[k])delete q[k]
  Object.assign(q,t,{yaw,pitch,lift})
  if(m.boat&&g.skiffs?.boat)Object.assign(g.skiffs.boat,{x:m.boat.x,z:m.boat.z,y:m.boat.y||0,yaw:m.boat.yaw,vx:0,vz:0})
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
 return {advance,mark,packet,correct,blend,ease}
}

// A dry sole can be well below the waterline. Decide on the planks
// before asking about the lake, flooded ground or rock above the walker.
export function footfall(g,q,chart,x,z,vx,vz){
 if(q.gang||q.aboard||q.deck)return g.sound.play('wood',.87)
 // Leaves against the knees as one pushes through them.
 if(siteDrawn(q.x,q.y,q.z)===2)g.sound.emit('cloth',{v:.7})
 const wade=q.wade||0
 if(wade>.1)g.ripple?.(q.x+vx*.05,q.z+vz*.05,.3+.5*Math.min(1,wade),{y:q.y+wade,wet:wade<.7?.8:.3})
 if(!q.cave&&chart.source.height(q.x,q.z)>q.y+2.4)return g.sound.step('stone',.87)
 if(onSheet(chart,q))return g.sound.emit(g.skating?'draw-cut':'hoof-snow',{rate:g.skating?.68:.85,v:g.skating?.32:.75})
 if(weathering.snow>.55&&q.y>0&&!wade&&!townAt(chart,x,z))return g.sound.emit('hoof-snow',{v:.66,rate:.83})
 const pool=chart.still(q.x,q.z)
 const wet=q.y<-.09&&chart.water(q.x,q.z)||pool!==null&&q.y<pool-.04
 g.sound.play(wet?'splash':townAt(chart,x,z)?.reserved(x,z)?'wood':q.y<.6?'gravel':'step',.87)
}
