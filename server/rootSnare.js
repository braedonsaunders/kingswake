import {nearbyGround} from '../shared/lakeside.js'
import {cover,coverAt} from '../shared/realWoods.js'
import {dens} from '../shared/greatBeasts.js'
import {eyes} from '../shared/posture.js'
import {distance} from '../shared/rules.js'
import {refuge} from '../shared/encounters.js'
import {bodyHeight} from '../shared/hunt.js'

const {sin,cos,abs}=Math
function soil(game,x,z,y){
 const {t,w}=game,c=t.country,h=t.height(x,z)
 if(h<=.08||t.water(x,z)||abs(y-h)>.45||refuge(game.world,{x,z}))return false
 if(Math.abs(nearbyGround(t,{x,z,y:h},x,z,w)-h)>.075)return false
 const tile=c.woodsAt?.(x,z)
 if(tile?coverAt(tile,x,z)===cover.rock:c.soil(x,z)==='rock'||c.mix(x,z)[8]>.62)return false
 return !game.nodes.some(n=>n.type==='rock'&&!w.felled[n.id]&&distance(n,{x,z})<n.radius+.15)
}

// Aim against a body or the first patch of earth the gaze crosses.
// A challenge binds only the two people who agreed to spar.
export function snare(world,p,until){
 const game=world.marches,{w,t}=game,q=p.travel
 if(!q||q.swim||q.row||q.aboard||q.deck||q.rung)return false
 const rival=game.active.get(p.spar)
 const targets=[...w.enemies,...Object.values(game.hunt.animals)]
 if(rival?.spar===p.id)targets.push(rival)
 const dx=sin(q.yaw),dz=-cos(q.yaw),y0=q.y+eyes(q),slope=Math.tan(q.pitch)
 let far=24,at
 for(const e of targets){
  if(!e.hp||e.deck||e.contact||e.surrendered||e.down)continue
  const x=e.x-q.x,z=e.z-q.z,d=x*dx+z*dz,h=y0+d*slope-e.y
  if(d<0||d>=far||abs(x*dz-z*dx)>(e.den?1.2:.62)||h<-.1||h>bodyHeight(e))continue
  at=e;far=d
 }
 for(let d=.2;d<far;d+=.2){
  const x=q.x+d*dx,z=q.z+d*dz,y=t.height(x,z)
  if(y0+d*slope<=y){at={x,y,z};break}
 }
 if(!at||!soil(game,at.x,at.z,at.y))return false
 const root=p.roots={x:at.x,y:t.height(at.x,at.z),z:at.z,until}
 for(const e of targets){
  if(!e.hp||e.down||e.deck||e.contact||e.surrendered||distance(e,root)>5||!soil(game,e.x,e.z,e.y))continue
  if(dens[e.den]?.gift){e.snared=until;continue}
  if(e===rival){e.bound=until;continue}
  e.rooted=e.stun=until;e.wind=e.speed=e.walk=0
  if(e.beast)w.tracks[e.id]=e
 }
 world.emit({type:'shoreHit',sound:'fall',at:root})
 return true
}
