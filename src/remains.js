import {newGround} from './newGround.js'
import {lastPose,strideAtHit} from './humanImpact.js'
import {outfit} from './wardrobe.js'
import * as T from 'three'
import {seeded} from '../shared/rules.js'
import {watches} from '../shared/justice.js'
import {guardFigure} from './officer.js'
import {roadFighter} from './road.js'
import {mountArmour} from './webgpu/armour.js'
import {makeBeast} from './beasts.js'
import {makePerson} from './people.js'
import {wearHat} from './hats.js'
import {wear,nearness,ready} from './figures.js'
import {ragdoll} from './ragdoll.js'
import {flight} from '../shared/fling.js'
import {admirer} from '../shared/admirer.js'
import {nearbyGround} from '../shared/lakeside.js'
import {camps} from '../shared/marches.js'
import {campPoint,campReach} from '../shared/combat.js'
import {hullPlan,shipOfDeck} from '../shared/hullDeck.js'
import {tables,Y1} from '../shared/galleyDeck.js'
import {deckSurfaceY,isOverboard} from '../shared/deckFall.js'
import {deckStand} from './deckPeople.js'
import {shipRoom} from '../shared/shipRooms.js'
import {anyFurniture,extents,furniture,storeysOf} from '../shared/workshop.js'

const {sin,cos,min,max,hypot,abs}=Math
const W=new T.Vector3()
// The solver asks about every knee, heel and elbow seven times per
// substep. Sample each patch once. Keep the sharp edges of tables.
export function restingFloor(b,g){
 const deck=b.deck,land=g.w.province,chart=g.shore
 if(b.boat||b.wet||!deck&&!chart)return ()=>0
 const base=deck||b,plan=deck?.hull&&hullPlan(deck.hull)
 const tops=[]
 function furnish(room){
  if(!room||abs(room.y-base.y)>.65)return
  for(const f of room.furniture||[]){
   const h=furniture[f.kind]?.h
   if(!h||h>1.35)continue
   const [w,d]=extents(f)
   tops.push([f.x,f.z,w,d,(room.surface?.(f.z)??room.y)+h+(f.rise||0)-base.y])
  }
 }
 if(plan){
  const ship=shipOfDeck(g.w.fleet,deck.id)||g.players?.find(p=>'p:'+p.ship?.id===deck.id)?.ship
  furnish(shipRoom(ship||deck,deck))
 }else if(deck&&!deck.site){
  if(abs(deck.y-Y1)<.4)for(const [x,a,z] of tables)tops.push([x,(a+z)/2,.46,(z-a)/2,Y1+.79-deck.y])
 }else if(!deck)for(const build of land.builds){
  if(abs(build.x-b.x)>6||abs(build.z-b.z)>6||!build.done||!anyFurniture(build))continue
  for(const room of storeysOf(build))furnish(room)
 }
 // The low cover and the card table can take the weight of a fall.
 // The awning is open underneath and the powder may already have gone.
 if(!deck)for(const c of camps){
  const reach=campReach(c)+3
  if(abs(c.x-b.x)>reach||abs(c.z-b.z)>reach)continue
  const state=land.encounters?.[c.id]
  if(state?.retired)continue
  const ca=cos(c.facing),sa=sin(c.facing)
  const support=(u,v,w,d,h,y)=>{
   const {x,z}=campPoint(c,u,v)
   if(abs(x-b.x)>3+w/2||abs(z-b.z)>3+d/2)return
   y??=chart.height(x,z)
   if(y>.15&&abs(y-b.y)<.65)tops.push([x,z,w/2,d/2,y+h-b.y,ca,sa])
  }
  if(!c.chest&&!c.fort)support(-.94,.28,1.04,.66,.73,chart.height(c.x,c.z))
  for(const [kind,u,v,w,d,h] of c.objects||[]){
   if(!w||h>1.35||kind==='awning'||kind==='powder'&&state?.blown)continue
   if(kind==='cards')support(u,v,1.65,1.04,1.071)
   else support(u,v,w,d,h)
  }
 }
 const cache=new Map()
 function sample(i,j){
  const key=i*65536+j
  let y=cache.get(key)
  if(y!==undefined)return y
  if(deck){
   y=deckSurfaceY(deck,base,i/6,j/6)
  }else{
   const x=base.x+i/6,z=base.z+j/6
   y=nearbyGround(chart,base,x,z,land)
   y=Number.isFinite(y)?max(-1.6,min(1,y-base.y)):0
  }
  cache.set(key,y)
  return y
 }
 return (x,z)=>{
  const i=Math.floor(x*6),j=Math.floor(z*6),u=x*6-i,v=z*6-j
  const a=sample(i,j)*(1-u)+sample(i+1,j)*u,c=sample(i,j+1)*(1-u)+sample(i+1,j+1)*u
  let y=a*(1-v)+c*v
  for(const [X,Z,w,d,h,c=1,s=0] of tops){
   const dx=base.x+x-X,dz=base.z+z-Z
   if(abs(dx*c-dz*s)<w&&abs(dx*s+dz*c)<d)y=max(y,h)
  }
  return y
 }
}
// A light round gives time for a stumbling step. A close charge opens
// both shoulders at once. On a leg hit only the other knee can hold.
// How somebody looked when they fell. A page that is opened again, or a walk
// round the bay, must not put another person in their place.
const SHELF='kingswake-fallen'
let kept
function recall(b,seen){
 if(!kept){try{kept=new Map(JSON.parse(localStorage.getItem(SHELF)||'[]'))}catch{kept=new Map()}}
 // Not by the hour of death, which the lake moves on while nobody is there.
 const key=b.actor+'/'+b.id
 if(seen?.as&&seen.look){
  kept.delete(key);kept.set(key,{as:seen.as,look:seen.look,hatted:seen.hatted,size:seen.size})
  while(kept.size>50)kept.delete(kept.keys().next().value)
  try{localStorage.setItem(SHELF,JSON.stringify([...kept]))}catch{}
 }
 return kept.get(key)||(String(b.actor).startsWith('fan.')?{as:admirer.as,look:admirer.dye,size:{girth:admirer.size,height:admirer.size}}:undefined)
}
// The one who fell, made again. An enemy and a man of the watch are built by the
// same hands that dressed them alive, so any page can do it. Everybody else is
// dressed as they were last seen here.
export function fallen(b,was){
 if(b.foe){
  const a=roadFighter(b.foe)
  // Plate that was broken off and a helm that was knocked away stay gone.
  a.armour?.(b.foe,0)
  return a
 }
 if(watches[b.port]&&b.kind==='vanguard')return guardFigure({id:b.actor,port:b.port,as:b.as})
 let look
 if(b.seed!=null){const r=seeded(b.seed%99991+1);r();look=outfit(b.as,r,b.people)}
 const a=wear(makePerson(b.kind,was?.as||b.as),b.actor??b.id,was?.look||look)
 if(was?.look?.plates)mountArmour(a,a.group.children[0].material.userData.look)
 if(was?.hatted&&was.look.hat)a.fallenHat=wearHat(a.group,was.as,was.look.hat)
 if(was?.size)a.group.scale.set(was.size.girth,was.size.height,was.size.girth)
 return a
}
const throws={pistol:[1.15,.25],musket:[1.66,.18],scatter:[2.16,.12]}
function rest(b,age,g,scene,base,noticed){
 const root=new T.Group()
 root.name='Body · '+b.by
 if(b.beast&&['heron','eagle','osprey','cormorant'].includes(b.kind)){
  const bird=makeBeast(b.kind,{scale:b.scale,palette:g.sites.palette})
  root.add(bird.group)
  return {root,dispose:()=>bird.dispose(),advance(t,dt,d){
   bird.update(t,dt,0,{},d)
   bird.group.rotation.set(0,b.angle,min(1,t/.62)*1.57,'YXZ')
   bird.group.position.y=.13
  }}
 }
 if(b.beast){
  const animal=makeBeast(b.kind,{crowns:g.crowns,scale:b.scale,seed:b.id%17})
  if(!animal)return
  root.add(animal.group)
  animal.group.rotation.y=b.angle
  const duration=b.kind==='longcarry'?2.1:animal.bones?.arm1?(b.kind==='entling'?.55:animal.bones.chain?1.36:3.32):.74
  let landed=age>=duration
  return {root,dispose:()=>animal.dispose(),advance(t,dt,d){
   if(!landed&&t>=duration&&duration>1&&d<50){
    g.sound?.emit('stomp',{at:b,rate:.51,v:1.45})
    g.sound?.emit('fall',{at:b,rate:.67,v:.93,delay:.08})
    g.shake?.(.28*max(0,1-d/40))
   }
   landed=t>=duration
   animal.update(min(t,duration),dt,0,{fall:min(1,t/duration),plates:b.plates,bows:b.bows,side:b.id%2?1:-1},d)
  }}
 }
 // A seated passenger can be well above the floor. Keep those metres
 // in the starting pose and let gravity cover them, even on a moving deck.
 const seen=age<1?noticed||lastPose(scene,b):undefined
 const was=b.actor!=null&&!b.foe?recall(b,seen):seen
 const who=fallen(b,was),hat=who.fallenHat
 const floor=new T.Group()
 root.add(floor);floor.add(who.group)
 who.group.rotation.y=b.angle
 who.update(0,0,0,false,{id:typeof b.actor==='number'?b.actor:b.id},0)
 if(seen){
  seen.put(who,base)
  // Their own height and breadth, not the crowd's picture of them.
  if(was?.size)who.group.scale.set(was.size.girth,was.size.height,was.size.girth)
 }
 delete who.group.shotBones
 // Work in the deck's local frame. Late arrivals use the same seeded
 // impulse but only have the heading and wound to go by.
 const weapon=who.weapon?.geometry?who.weapon:null
 const dir=b.wound,a=b.bearing||0,over=b.overRail
 // Run down: he sets off from where he stood, and comes down where he lies now.
 const o=b.from&&[b.from[0]-b.x,b.from[1]-b.y,b.from[2]-b.z],far=o&&hypot(o[0],o[2])||0,fly=o&&flight(dir.fling)
 if(o&&!seen)who.group.position.set(...o)
 const ground=o?(X,Z)=>o[1]*max(0,min(1,(X*o[0]+Z*o[2])/(far*far||1))):restingFloor(b,g)
 const shot=dir?.ball
 const motion=!b.deck&&!b.boat&&seen?.motion
 const [push,brace]=throws[dir?.gun]||[1.34,.18]
 const support=o||over?0:dir?.part==='leg'?.045:dir?.part==='head'?.08:shot?brace:.14
 const doll=ragdoll({...who,weapon},{
  ...(motion?{vx:motion.vx,vz:motion.vz}:{}),
  ...(o?{vx:dir.x*fly.along,vz:dir.z*fly.along,up:fly.up}:{}),
  ...(over?{vx:over.nx*over.push,vz:over.nz*over.push,up:over.lift}:{}),
  x:dir?dir.x*cos(a)+dir.z*sin(a):-sin(b.angle),z:dir?dir.z*cos(a)-dir.x*sin(a):-cos(b.angle),
  twist:dir?dir.side*(dir.part==='arm'?.89:.46):b.id%2?.35:-.35,
  high:dir?.part==='head'?1.65:dir?.part==='leg'?.48:1.3,
  force:over?max(2.4,shot?.48+shot*push:2.5):shot?.48+shot*push:dir?.hard?2.75:1.32,
  lift:over?over.lift:shot?.06:.7,
  support,knee:dir?.part==='leg'?dir.side:0,random:seeded(b.id)
 },ground)
 if(age>1)for(let i=0;i<min(7,age)*10&&!doll.asleep;i++)doll.update(.1)
 let takeover=!!seen,elapsed=seen?0:1,splashed=age>1.2||!!b.wet
 const hadDeck=!!b.deck
 return {root,floor,doll,hadDeck,detached:false,floatAt:null,dispose:()=>{hat?.release?.();doll.dispose()},advance(t,dt,d,g,cur){
  if(who.figure){
   const mesh=who.group.children[0]
   mesh.geometry=nearness(who.figure.kind,mesh)
   who.bones.hips.visible=ready(mesh)
  }
  if(takeover){takeover=false;return}
  elapsed+=dt
  if(!doll.asleep)doll.update(dt)
  // Anchor the hips near the searched patch as the knees buckle. This also
  // keeps a body in the aisle when the ship turns under it, unless it went
  // over the rail into the water.
  const {x,y,z}=doll.group.position,r=hypot(x,z)
  const keep=o?min(1,max(0,(t-.25)/1.5))**2:min(1,elapsed/.45)**2
  if(!over&&!this.detached&&r>.18&&(o||b.boat||!shot))floor.position.set(-x*(1-.18/r)*keep,0,-z*(1-.18/r)*keep)
  const deck=cur?.deck
  if(!splashed&&deck&&(over||isOverboard(deck,deck,x,z))&&deck.y+y<=.22){
   splashed=true
   deckStand(g,deck,deck.x+x,0,deck.z+z,W)
   g.ripple?.(W.x,W.z,1.45,{wet:1})
   if(d<65)g.sound?.emit?.('splash',{at:{x:W.x,y:.2,z:W.z},v:.85,r:90})
  }
  if(doll.thud&&d<24&&t<2){g.sound?.emit?.('collapse',{at:cur||b,v:.8});doll.thud=0}
  if(doll.clang&&d<24&&t<2){g.sound?.emit?.('sword-drop',{at:cur||b,v:.65});doll.clang=false}
 }}
}
export function remains(scene,g){
 const visible=new Map(),along=new T.Vector3(),across=new T.Vector3(),up=new T.Vector3(),basis=new T.Matrix4()
 const origin=new T.Object3D()
 function locate(b,o,age,entry){
  o.quaternion.identity()
  const k=b.deck
  if(k){
   deckStand(g,k,k.x,k.y,k.z,o.position)
   deckStand(g,k,k.x,k.y,k.z+1,along)
   deckStand(g,k,k.x+1,k.y,k.z,across)
   along.sub(o.position).normalize();across.sub(o.position).normalize()
   up.crossVectors(along,across).normalize()
   o.quaternion.setFromRotationMatrix(basis.makeBasis(across,up,along))
  }else{
   if(entry?.hadDeck&&b.wet&&!entry.detached){
    entry.detached=true
    const p=entry.doll.group.position
    entry.floor.position.set(-p.x,-p.y,-p.z)
    entry.floatAt={x:b.x,z:b.z}
   }
   if(b.boat)o.rotation.y=b.turn||0
   const fly=b.beast&&b.from&&age<.7?1-age/.7:0
   const fx=entry?.floatAt?entry.floatAt.x:b.x+(fly?(b.from[0]-b.x)*fly:0)
   const fz=entry?.floatAt?entry.floatAt.z:b.z+(fly?(b.from[2]-b.z)*fly:0)
   const wave=b.wet?(g.seaWave?.(fx,fz,g.clock)||0):0
   o.position.set(fx,b.y+wave+(fly?(b.from[1]-b.y)*fly+3.2*fly*(1-fly):0)+(b.fall?max(0,b.fall-4.9*age*age):0)+(b.wet?.03*sin(g.clock*2+b.id):0),fz)
  }
 }
 const came=newGround((g.shore?.source||g.shore)?.country,140,500)
 let last=0
 // Called before any renderer gets to work: whoever has just died is still
 // standing in the last picture, exactly as they were.
 const noticed=new Map()
 function notice(){
  for(const [id,n] of noticed)if(g.w.time-n.at>2)noticed.delete(id)
  const q=g.walker||g.p.ship
  for(const b of g.w.province.bodies||[]){
   if(b.actor==null||b.beast||g.w.time-b.at>=1||visible.has(b.id)||hypot(q.x-b.x,q.z-b.z)>205)continue
   if(noticed.has(b.id))continue
   strideAtHit(scene,g.w.time)
   const seen=lastPose(scene,b)
   // Kept at once, in case the page is shut before the body is built.
   if(seen&&!b.foe)recall(b,seen)
   noticed.set(b.id,{at:b.at,seen})
  }
 }
 const draw=()=>{
  strideAtHit(scene,g.w.time)
  const all=g.w.province.bodies
  if(!all?.length&&!visible.size)return
  const q=g.walker||g.p.ship,dt=min(.1,max(0,g.clock-last))
  last=g.clock
  const keep=new Set(),deaths=new Set()
  let built=false
  const under=came()
  for(const b of all||[]){
   const d=hypot(q.x-b.x,q.z-b.z)
   if(d>75&&(d>205||g.w.time-b.at>5))continue
   if(b.actor!=null){
    const death=b.actor+'/'+b.at
    if(deaths.has(death))continue
    deaths.add(death)
   }
   const age=max(0,g.w.time-b.at)
   let a=visible.get(b.id)
   if(a&&under&&!b.deck&&!b.boat&&!b.wet&&under(b.x-4,b.z-4,8)){
    a.root.removeFromParent();a.dispose();visible.delete(b.id);a=null
   }
   if(!a){
    if(built&&age>2)continue
    locate(b,origin,age);origin.updateMatrix()
    a=rest(b,age,g,scene,origin.matrix,noticed.get(b.id)?.seen);if(!a)continue
    built=true;visible.set(b.id,a);scene.add(a.root)
   }
   keep.add(b.id)
   locate(b,a.root,age,a)
   a.advance(age,dt,d,g,b)
  }
  for(const [id,a] of visible)if(!keep.has(id)){
   a.root.removeFromParent();a.dispose();visible.delete(id)
  }
 }
 draw.notice=notice
 return draw
}
