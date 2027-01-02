import {distance} from '../shared/rules.js'
import {quarry} from '../shared/hunt.js'
import {roam} from '../shared/wildlife.js'
import {leaveLoot} from './loot.js'

// Search distance, distance to break cover, food. Never use a player
// target, a settlement actor or the quest kill path for a wild hunt.
const diets={
 wolf:[53,16,'deer hare grouse'],bear:[27,8,'hare raccoon'],fox:[34,6,'hare chipmunk squirrel grouse frog'],
 coyote:[44,12,'hare chipmunk grouse raccoon'],lynx:[39,6,'hare squirrel grouse'],
 wolverine:[28,9,'hare grouse porcupine'],fisher:[33,7,'porcupine squirrel hare chipmunk'],
 marten:[22,4,'chipmunk squirrel'],mink:[19,6,'frog chipmunk'],raccoon:[13,4,'frog'],
 rattlesnake:[1.14,1.14,'frog chipmunk'],skunk:[8,3,'frog'],
 owl:[21,5,'hare chipmunk frog'],peregrine:[27,6,'grouse chickadee woodpecker']
}
for(const d of Object.values(diets))d[2]=new Set(d[2].split(' '))
const {atan2,min,max,hypot}=Math
const chase=new WeakMap(),next=new WeakMap(),danger=new WeakMap()
const heading=(e,p)=>atan2(p.x-e.x,e.z-p.z)
function free(game,e){
 return e&&game.hunt.animals[e.id]===e&&e.hp===quarry[e.kind]?.hp&&!e.target&&!e.wind&&!e.den&&!e.placeAnimal&&!e.jobSpawn&&!e.testing&&!e.young&&!e.submerged&&!e.flush&&!e.passage&&!game.hunt.herds.get(e.id)?.local
}
export function pursuer(e,now){
 const a=danger.get(e)
 return a&&a.until>now&&a.hunter.hp>0?a.hunter:null
}
function finish(e,now,wait){
 chase.delete(e);next.set(e,now+wait)
 delete e.stalk;delete e.pounce
}
function take(game,e,p,now){
 p.hp=0;p.fell=now;p.speed=0
 game.w.tracks[p.id]=p
 game.w.taken[p.id]=now+2400
 // The animal eats. There is a body to find, but no bag or quest credit.
 leaveLoot(game.world,p,null)
 finish(e,now,105)
 e.feeding=now+8
}
function scare(game,e,p,now,bolt){
 if(pursuer(p,now))return
 for(const o of Object.values(game.hunt.animals)){
  if(o.group!==p.group||o.hp<=0||o.target||o.placeAnimal||o.jobSpawn)continue
  danger.set(o,{hunter:e,until:now+4.5})
  bolt(o,e,now)
  game.w.tracks[o.id]=o
 }
}
function choose(game,e,pack,diet,refs,now){
 let radius=diet[0],prey
 for(const p of pack){
  if(!diet[2].has(p.kind)||!free(game,p)||p.flee>now||p.listen>now||pursuer(p,now))continue
  const gap=distance(e,p)
  if(gap<radius&&Math.abs(p.y-e.y)<(e.phase==='fly'?23:6)){
   radius=gap;prey=p
  }
 }
 if(!prey||!refs.visible(game,e,prey))return
 const hunt={prey,end:now+15,start:now,from:{x:e.x,y:e.y,z:e.z},mark:{x:prey.x,y:prey.y,z:prey.z}}
 chase.set(e,hunt)
 return hunt
}
// A stoop commits to a point. Once the prey moves the bird can miss.
// Join the regular arc at its future position without a jump.
function stoop(game,e,h,a,now,bolt){
 const span=e.kind==='owl'?1.55:1.22
 // Break off from the actual height of a spoiled dive.
 if(!a.struck&&e.flee>now){
  a.mark={x:e.x,y:e.y,z:e.z}
  a.start=now-span-.01;a.struck=true
 }
 const t=now-a.start,up=t>span
 const u=up?min(1,(t-span)/3.6):t/span
 const dest=roam(game.t,h,e.index,now),from=up?a.mark:a.from,to=up?dest:a.mark
 const old={x:e.x,y:e.y,z:e.z},f=u*u*(3-2*u)
 e.x=from.x+(to.x-from.x)*f;e.z=from.z+(to.z-from.z)*f
 e.y=max(game.t.height(e.x,e.z)+.22,from.y+(to.y-from.y)*f+.25)
 e.yaw=heading(old,e);e.speed=distance(old,e)*10;e.bank=0
 e.pitch=atan2(e.y-old.y,max(.2,e.speed*.1));e.tuck=up?0:.83;e.beat=up?.97:0
 const p=a.prey
 if(free(game,p)&&t>span-.33&&!up)scare(game,e,p,now,bolt)
 if(!a.struck&&t>=span){
  a.struck=true
  if(free(game,p)&&hypot(e.x-p.x,e.y-p.y,e.z-p.z)<.86)take(game,e,p,now)
  chase.set(e,a)
 }
 e.stalk=true
 if(up&&u>=1){Object.assign(e,dest);finish(e,now,38);delete game.w.tracks[e.id]}
 return true
}
export function forage(game,e,h,pack,players,refs,stride,bolt){
 const diet=diets[e.kind]
 if(!diet||!refs.visible)return false
 const now=game.w.time
 let a=chase.get(e)
 if(h.sky&&a)return stoop(game,e,h,a,now,bolt)
 if(!free(game,e)||h.local){
  if(a)finish(e,now,8)
  return false
 }
 if(e.flee>now||e.listen>now||players.some(p=>distance(p,e)<(quarry[e.kind].warn||8)+5)){
  if(a)finish(e,now,5)
  delete e.feeding
  return false
 }
 if(e.feeding>now&&!h.sky){e.rest=1;e.forage=1;return true}
 if(e.feeding)delete e.feeding
 if(!a){
  if(next.get(e)>now)return false
  next.set(e,now+1.2+h.seed)
  a=choose(game,e,pack,diet,refs,now)
  if(!a)return false
  if(h.sky)return stoop(game,e,h,a,now,bolt)
 }
 const p=a.prey,d=distance(e,p),spec=quarry[e.kind]
 if(!free(game,p)||now>a.end||distance(e,h)>83||d>diet[0]+8||p.y>e.y+1.6){
  finish(e,now,12);return false
 }
 e.stalk=true;e.yaw=heading(e,p)
 const snake=e.kind==='rattlesnake',reach=snake?.97:spec.body[1]+quarry[p.kind].body[1]+.55
 if(now-a.start<.45)return true
 if(d<reach&&Math.abs(p.y-e.y)<1.1&&refs.visible(game,e,p)){
  if(!a.bite){a.bite=now+.14;e.pounce=now;return true}
  if(now>=a.bite)take(game,e,p,now)
  return true
 }
 if(snake){finish(e,now,4);return false}
 const close=d<diet[1]||p.flee>now
 if(close){
  if(!a.charging){a.charging=true;e.pounce=now}
  scare(game,e,p,now,bolt)
 }
 // Wolves run the flank, bounding cats wait until they can spring.
 const side=e.kind==='wolf'&&e.index&&d>5?(e.index%2?1:-1)*.45:0
 const speed=close?spec.run:Math.min(2.7,spec.run*.41)
 if(!stride(game,e,e.yaw+side,min(speed*.1,d*.42))){
  if((a.stuck=(a.stuck||0)+1)>7)finish(e,now,8)
 }else a.stuck=0
 return true
}
