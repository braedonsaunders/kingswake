import {duelRules as rules,strikeZone} from './duel.js'
import {blockedFort} from './islandFort.js'
import {blockedBy} from './outlaws.js'

// Angles on opponents are Three.js rotations (zero faces north). Players'
// existing yaw convention is clockwise. Distances are metres, times seconds.
// guard: how often a blade on a line they were not watching is met. The line
// struck at last time is always met. coat: the share of a hand blow that gets
// through dress and training, and glance: how much less of it when it is not
// into an opening. tell: how long the blow they
// answer a block with can be seen coming.
export const fighters = {
  duelist:  {name:'Duelist',dress:'lord',body:'outrider',hp:69,speed:3.8,damage:17,reach:2.43,guard:.75,coat:.28,tell:.4},
  mauler:   {name:'Breaker',dress:'smith',body:'captain',hp:129,speed:2.34,damage:21,reach:2.36,guard:.3,coat:.4,tell:.7},
  musketeer:{name:'Musketeer',dress:'guard',body:'outrider',gun:'musket',hp:56,speed:2.58,damage:12,reach:2.35,guard:.4,coat:.4,tell:.5},
  corsair:  {name:'Corsair',dress:'deckhand',body:'bandit',gun:'pistol',hp:72,speed:3.35,damage:17,reach:2.12,guard:.55,coat:.29,tell:.48},
  bandit:   {name:'Cutthroat', hp:62, speed:3.15, damage:18, wind:.7, reach:2.25, recovery:1.25,guard:.5,coat:.22,glance:.5,tell:.5},
  captain:  {name:'Bandit captain', hp:148, speed:2.6, damage:24, wind:.85, reach:2.55, recovery:1.1,guard:.7,coat:.27,tell:.44},
  archer:   {name:'Archer', hp:52, speed:2.8, damage:14, wind:1.35, reach:15, recovery:1.95,guard:.25,coat:.45,tell:.5},
  vanguard: {name:'House knight', hp:120, speed:2.65, damage:22, wind:.8, reach:2.5, recovery:1.25,guard:.72,coat:.3,glance:.5,tell:.4},
  outrider: {name:'Man-at-arms', hp:79, speed:3.25, damage:20, wind:.75, reach:2.35, recovery:1.35,guard:.65,coat:.28,tell:.42}
}
export const costs=rules
export const parryWindow=rules.perfect
export const replyWindow=rules.reply
export const chainWindow=rules.chain
export const focusTime = .62
export const gravity = 9.81
export const arrowSpeed = 41
export const bowRange = 30
export function bowVelocity(yaw,pitch,speed=arrowSpeed) {
  // Sighted at 14 metres. The difference between the ray and the arc is
  // less than a handspan in a skirmish, with noticeable drop at long range.
  const elevation = pitch + .041 * Math.cos(pitch)
  const flat = speed*Math.cos(elevation)
  return {x:flat*Math.sin(yaw), y:speed*Math.sin(elevation), z:-flat*Math.cos(yaw)}
}
// Long pinions hold a flatter line. A gale catching a shaft squarely
// on the nose can actually turn it back. The bow sight uses the same arc.
export function looseArrow(p,arrow,gust){
 const long=arrow==='hawkfeather',speed=(p.tool==='crossbow'?64:p.keeps?.includes('gilt')?48:arrowSpeed)*(long?1.39:1)
 const v=bowVelocity(p.yaw,p.pitch,speed)
 if(gust){
  const along=(v.x*gust.x+v.z*gust.z)/speed
  const push=speed*(.48+.84*Math.max(0,-along))
  v.x+=push*gust.x;v.z+=push*gust.z
 }
 return {speed,v}
}
export function arc(pos,v,t) {
  return {x:pos.x+v.x*t, y:pos.y+v.y*t-gravity*t*t*.5, z:pos.z+v.z*t}
}
export function campPoint(camp,across,forward) {
  const c=Math.cos(camp.facing), s=Math.sin(camp.facing)
  return {x:camp.x+c*across+s*forward,z:camp.z-s*across+c*forward}
}
// Nobody fights within the light of a hearth hall.
export function shelter(w,p) {
  return w.builds.some(b=>b.kind==='cottage' && b.done && Math.hypot(b.x-p.x,b.z-p.z)<8)
}

// Props use the same coordinates as the authored tent, cache and fire.
// Standing actors have a shoulder radius. Arrows can skim over a chest
// or the fire, but not through the pitched canvas or its closed back.
export const campReach=c=>c.kind==='toll'?24:c.radius?c.radius*1.45:c.objects?.length?14:4
// The survey includes space for patrols. Most sight samples through
// that space are outside all the props. Only sample the ground under
// a possible hit. Rotation cannot increase this enclosing radius.
const propRadii=new WeakMap()
function propRadius2(objects){
 let radius=propRadii.get(objects)
 if(radius!==undefined)return radius
 let far=0
 for(const [kind,x,z,w,d] of objects){
  const reach=kind==='tent'?Math.hypot(x,z)+3.33:Math.hypot(Math.abs(x)+w/2+.28,Math.abs(z)+d/2+.28)
  if(reach>far)far=reach
 }
 radius=far*far;propRadii.set(objects,radius)
 return radius
}
export function campObstacle(w,p,terrain,projectile=false,camps=terrain.camps){
  if(blockedFort(p.x,p.z,w)&&(!projectile||p.y<5))return true
  for(const c of camps){
    const r=campReach(c)
    if(Math.abs(p.x-c.x)>r||Math.abs(p.z-c.z)>r||w.encounters?.[c.id]?.retired)continue
    const dx=p.x-c.x,dz=p.z-c.z
    const u=dx*Math.cos(c.facing)-dz*Math.sin(c.facing)
    const v=dx*Math.sin(c.facing)+dz*Math.cos(c.facing)
    if(c.objects?.length&&dx*dx+dz*dz<=propRadius2(c.objects)&&blockedBy(c,u,v,p.y-terrain.height(p.x,p.z),projectile,w.encounters?.[c.id]))return true
    if(Math.abs(u)>4||Math.abs(v)>4)continue
    const base=terrain.height(c.x,c.z)
    if(base<=.15||p.y<base-1.8||p.y>base+3)continue
    if(projectile){
      if(!c.open&&!c.fort&&Math.abs(u)<1.44&&v<-.48&&v> -2.64&&p.y<base+2.18*(1-Math.abs(u)/1.44))return true
      if(!c.chest&&!c.fort&&Math.abs(u+.94)<.52&&Math.abs(v-.28)<.33&&p.y<base+.73)return true
      continue
    }
    // Tent side walls and closed back block walking; the open doorway and floor ticks stay walkable for sleepers.
    const inTent=!c.open&&!c.fort&&Math.abs(u)<1.65&&v<-.34&&v>-2.88&&(Math.abs(u)>1.05||v<-2.42)
    if(inTent||
      !c.chest&&!c.fort&&Math.abs(u+.94)<.69&&Math.abs(v-.28)<.53||
      Math.hypot(u-(c.fort?2.4:.45),v-(c.fort?1.2:.84))<.84)return true
  }
  return false
}

// Wind-up, time to recover, last moment to turn, and sound at commitment.
// The defender can read the final line of the blade before contact.
export const blows={
 cut:[.7,1.12,.3,'draw-cut','Cut'],
 crush:[1.2,1.55,.46,'draw-heavy','Overhead'],
 thrust:[.75,1.06,.45,'draw-point','Thrust'],
 feint:[1.16,1.26,.38,'draw-false','Feint'],
 shove:[.65,1.05,.31,'draw-shove','Shove'],
 pair:[.77,.54,.31,'draw-pair','Double cut'],
 return:[.53,1.45,.32,'draw-cut','Return cut'],
 knife:[.51,1.16,.31,'draw-cut','Knife'],
 arrow:[1.35,1.95,.55,'','Arrow'],
 shot:[1.55,1.4,.49,'lock-cock','Shot']
}
const patterns={
 duelist:['feint','thrust','pair','thrust','cut','feint'],
 mauler:['shove','crush','crush','cut','shove','pair'],
 musketeer:['shove','thrust','thrust','cut','feint'],
 corsair:['pair','knife','shove','feint','pair'],
 bandit:['cut','thrust','feint','shove','pair'],
 captain:['crush','shove','cut','feint','crush','pair','thrust'],
 outrider:['thrust','cut','pair','feint','shove','crush'],
 vanguard:['cut','crush','shove','thrust','pair','feint'],
 archer:['knife','thrust','feint','pair','shove'],
 watch:['cut','thrust','crush','shove','feint','pair']
}
export const choice=(e,kind=e.kind)=>patterns[kind][(e.beat||0)%patterns[kind].length]
export function windUp(e,move,now){
 e.beat=(e.beat||0)+1;e.move=move
 e.zone=move==='cut'&&e.beat%2===0?'left':strikeZone(move)
 delete e.fromZone;delete e.feintAt
 e.duration=blows[move][0]+(e.kind==='captain'&&move!=='crush'?.1:0)
 e.wind=now+e.duration
}

// A projectile and the sight use the same swept volume.
export function cylinder(a,b,target,width,length,low,high,yaw){
  const {sin,cos,abs,hypot,min,max}=Math
  const c0=cos(yaw),s0=sin(yaw),x=b.x-a.x,z=b.z-a.z,dy=b.y-a.y
  const dx=(x*c0+z*s0)/width,dz=(z*c0-x*s0)/length
  const u=target.x-a.x,v=target.z-a.z
  const rx=(u*c0+v*s0)/width,rz=(v*c0-u*s0)/length,rr=1
  const c=dx*dx+dz*dz,projection=rx*dx+rz*dz
  const h=projection*projection-c*(rx*rx+rz*rz-rr*rr)
  if(h<0)return null
  let lo=0,hi=1
  if(c>.00001){
    lo=max(lo,(projection-Math.sqrt(h))/c)
    hi=min(hi,(projection+Math.sqrt(h))/c)
  }else if(hypot(rx,rz)>rr)return null
  const bottom=target.y+low-a.y,top=target.y+high-a.y
  if(abs(dy)>.00001){
    lo=max(lo,(dy>0?bottom:top)/dy)
    hi=min(hi,(dy>0?top:bottom)/dy)
  }else if(bottom>0||top<0)return null
  if(hi<lo)return null
  return {u:lo,x:a.x+x*lo,y:a.y+dy*lo,z:a.z+z*lo}
}
