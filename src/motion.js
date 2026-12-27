import {swimSpeed,swimDepth,leaveWater} from './swimming.js'
import {campObstacle} from '../shared/combat.js'
import {dodgeStep} from './combat.js'
import {floorAt,approachFloor} from '../shared/foundation.js'
import {structureCollision,landingHeight,navigable,distance,heading} from '../shared/rules.js'
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export function walk(game,input,dt){
 const {p,t,w,nodes}=game
 const fwd=heading(p.yaw)
 const swimming=!p.boat&&p.y<=-.56&&t.water(p.x,p.z)
 const swim=swimming&&game.mode==='play'?swimSpeed(game,p,input,dt):0
 const sprint=input.run&&game.breath>0&&!p.guard
 const slow=p.guard?.48:1
 const speed=swimming?swim:(p.boat?(w.guild==='boatwright'?8.4:6.5):sprint?8:4.6)*(p.boat&&p.perks.sailor?1.45:1)*slow*(p.boat&&w.found?.ship?1.2:1)
 const len=Math.max(1,Math.hypot(input.fwd,input.right))
 let dx=(fwd.x*input.fwd-fwd.z*input.right)*speed/len,dz=(fwd.z*input.fwd+fwd.x*input.right)*speed/len
 if(game.mode!=='play'){dx=0;dz=0}
 ;[dx,dz]=dodgeStep(game,dx,dz)
 const blend=1-Math.exp(-dt*(p.boat?5:swimming?6.4:22))
 game.vx+=(dx-game.vx)*blend;game.vz+=(dz-game.vz)*blend
 if(game.mode!=='play')game.vx=game.vz=0
 game.pace=Math.min(1,Math.hypot(game.vx,game.vz)/5)
 game.breath=clamp(game.breath+dt*(sprint&&game.pace>.5&&!swimming&&!p.boat&&!(p.fed>w.time)?-10:6),0,100)
 if(input.jump&&!swimming&&!p.boat&&game.grounded&&game.mode==='play'){game.vy=6.6;game.grounded=false}
 // The surface nets can have multiple floors under one XZ coordinate.
 // Only step onto a deck within reach of this particular floor.
 const climb=swimming?1.08:.53
 function ground(x,z){
  let y=t.floor(x,p.y,z)
  const dock=landingHeight(x,z)
  if(dock<=p.y+climb)y=Math.max(y,dock)
  for(const b of w.builds){
   if(!b.done)continue
   const deck=Math.max(floorAt(b,x,z,p.y),approachFloor(b,x,z))
   if(deck<=p.y+climb)y=Math.max(y,deck)
  }
  return y
 }
 function attempt(x,z){
  if(Math.abs(x)>67.7||Math.abs(z)>67.7)return false
  if(p.boat)return navigable(w,t,x,z)
  const floor=ground(x,z)
  if(floor>p.y+climb)return false
  // The head has to fit where the feet are going. Somebody who is in the rock
  // already may go any way that is no worse.
  const q={x,z,y:Math.max(floor,p.y)},tight=(x,y,z)=>t.solid(x,y+1.48,z)+t.solid(x,y+.65,z)
  if(tight(x,q.y,z)>tight(p.x,p.y,p.z))return false
  if(campObstacle(w,q,t)&&!campObstacle(w,p,t))return false
  const blocked=b=>structureCollision(b,q,.15)&&!structureCollision(b,p,.15)
  if(w.builds.some(b=>b.done&&blocked(b))||game.blocks?.some(blocked))return false
  if(nodes.some(n=>n.type!=='berry'&&!w.felled[n.id]&&Math.abs(n.x-x)<1.1&&Math.abs(n.y-p.y)<.9&&distance(q,n)<(n.type==='rock'?.76:.33)*n.s&&distance(p,n)>distance(q,n)))return false
  return true
 }
 if(attempt(p.x+game.vx*dt,p.z))p.x+=game.vx*dt
 if(attempt(p.x,p.z+game.vz*dt))p.z+=game.vz*dt
 const floor=ground(p.x,p.z)
 if(p.boat){p.y=0;game.vy=0}
 else{
  const foot=t.water(p.x,p.z)?Math.max(-.59-(p.depth||0),floor):floor
  game.vy-=17.5*dt
  p.y+=game.vy*dt
  if(p.y<=foot+.003){p.y=foot;game.grounded=true;game.vy=0}
  else game.grounded=false
  if(game.vy>0&&t.solid(p.x,p.y+1.62,p.z))game.vy=-1
 }
 if(!p.boat&&p.y<=-.56&&floor<-.59&&t.water(p.x,p.z)){
  if(!game.swimmer?.active)swimSpeed(game,p,input,dt)
  if(game.mode==='play')swimDepth(game,p,input,dt,floor)
  game.swim=p.swim=true;game.grounded=false;game.vy=0
 }else leaveWater(game,p)
 game.steps+=game.pace*dt
 if(game.steps>game.lastStep+.42&&game.grounded&&!p.boat){
  game.lastStep=game.steps
  const deck=Number.isFinite(landingHeight(p.x,p.z))||w.builds.some(b=>b.done&&
   Math.abs(p.y-Math.max(floorAt(b,p.x,p.z,p.y),approachFloor(b,p.x,p.z)))<.12)
  const stone=Math.abs(p.x)<1.75||p.y>6||t.height(p.x,p.z)>p.y+1
  game.sound.play(p.y<-.09&&t.water(p.x,p.z)?'splash':deck?'wood':stone?'gravel':'step',1)
 }
}
