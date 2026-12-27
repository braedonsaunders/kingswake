// Angles on opponents are Three.js rotations (zero faces north). Players'
// existing yaw convention is clockwise. Distances are metres, times seconds.
export const encounters = [
  {id:'cinder', name:'Cinder Hollow', x:-26.5, z:50, facing:1.82,
    prize:'Cinder clasp', effect:'Perfect dodges restore 12 stamina',
    members:['captain','bandit','archer'], reward:{ore:4,food:3,gold:5}},
  {id:'rook', name:'Rook Ridge', x:26, z:-43, facing:-.86,
    prize:'Rook broadhead', effect:'Steady shots mark a foe for the next sword hit',
    members:['captain','archer','bandit','bandit'], reward:{gold:9,ore:5,wood:6}},
  {id:'alder', name:'Lord Alder’s patrol', x:30.5, z:36,
    members:['vanguard','outrider'], route:[[30.5,36],[28,30],[26,24],[25,20],[28,27],[32,32],[34,38],[30,42]]},
  {id:'thorn', name:'Lord Thorn’s patrol', x:-25, z:-41.5,
    members:['vanguard','outrider','outrider'], route:[[-25,-41.5],[-28,-49],[-25,-54],[-21,-51],[-24,-46],[-26,-42],[-29,-37],[-28.4,-39.4]]}
]
export const fighters = {
  bandit:   {name:'Cutthroat', hp:62, speed:3.15, damage:13, wind:.7, reach:2.25, recovery:1.25},
  captain:  {name:'Bandit captain', hp:148, speed:2.6, damage:20, wind:.85, reach:2.55, recovery:1.1},
  archer:   {name:'Bowman', hp:52, speed:2.8, damage:14, wind:1.35, reach:15, recovery:1.95},
  vanguard: {name:'House knight', hp:120, speed:2.65, damage:17, wind:.8, reach:2.5, recovery:1.25},
  outrider: {name:'Man-at-arms', hp:79, speed:3.25, damage:15, wind:.75, reach:2.35, recovery:1.35}
}
export const costs={dodge:28,bash:32,block:18,crush:34}
export const mastery = [
  {rank:2, name:'Buckler', effect:'Attack while guarding to bash and stagger'},
  {rank:3, name:'Long measure', effect:'The third cut can hit two foes'},
  {rank:6, name:'Keen eye', effect:'Steady shots pierce helmets'},
  {rank:10, name:'Swordmaster', effect:'Parry counters strike twice as hard'}
]
export const parryWindow = .32
export const chainWindow = .97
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
export function arc(pos,v,t) {
  return {x:pos.x+v.x*t, y:pos.y+v.y*t-gravity*t*t*.5, z:pos.z+v.z*t}
}
export function campPoint(camp,across,forward) {
  const c=Math.cos(camp.facing), s=Math.sin(camp.facing)
  return {x:camp.x+c*across+s*forward,z:camp.z-s*across+c*forward}
}
export function shelter(w,p) {
  // Both buildable meadows, the landing, merchant and player-built halls.
  return p.z>9 && Math.abs(p.x)<20 && p.z<47 ||
    p.z< -17 && Math.abs(p.x)<17 && p.z> -54 ||
    w.builds.some(b=>b.kind==='cottage' && b.done && Math.hypot(b.x-p.x,b.z-p.z)<8)
}


// Props use the same coordinates as the authored tent, cache and fire.
// Standing actors have a shoulder radius. Arrows can skim over a chest
// or the fire, but not through the pitched canvas or its closed back.
export function campObstacle(w,p,terrain,projectile=false){
  for(const c of terrain?.camps||encounters){
    if(!c.reward||Math.abs(p.x-c.x)>4||Math.abs(p.z-c.z)>4||w.encounters?.[c.id]?.retired)continue
    const dx=p.x-c.x,dz=p.z-c.z
    const u=dx*Math.cos(c.facing)-dz*Math.sin(c.facing)
    const v=dx*Math.sin(c.facing)+dz*Math.cos(c.facing)
    if(terrain){
      const base=terrain.height(c.x,c.z)
      if(base<=.15||p.y<base-1.8||p.y>base+3)continue
      if(projectile){
        if(Math.abs(u)<1.44&&v<-.48&&v> -2.64&&p.y<base+2.18*(1-Math.abs(u)/1.44))return true
        if(Math.abs(u+.94)<.52&&Math.abs(v-.28)<.33&&p.y<base+.73)return true
        continue
      }
    }
    if(Math.abs(u)<1.65&&v<-.24&&v> -2.88||
      Math.abs(u+.94)<.69&&Math.abs(v-.28)<.53||
      Math.hypot(u-.45,v-.84)<.84)return true
  }
  return false
}
