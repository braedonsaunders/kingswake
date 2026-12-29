import {leaveLoot} from './loot.js'
import {quiet as quietClothes} from '../shared/armour.js'
import {creatures,herds,awake,habitat,roam,roomForAnimal} from '../shared/wildlife.js'
import {attacks,quarry,beastScale,butcher} from '../shared/hunt.js'
import {distance} from '../shared/rules.js'
import {shelter} from '../shared/combat.js'
import {isNight} from '../shared/talk.js'
import {DAY} from '../shared/holds.js'

const {abs,min,max,cos,sin,atan2,hypot}=Math
const heading=(e,p)=>atan2(p.x-e.x,e.z-p.z)
const calm=e=>{e.wind=e.launch=e.running=e.target=e.warn=e.alert=0}
const living=p=>p.hp>0&&!p.down&&!p.swim&&!p.row&&!p.deck&&!p.aboard
export function initHunt(game){
 // A trail position and a half-finished attack expire with the session.
 // Only the time before each animal returns has to survive a restart.
 game.w.tracks={}
 game.w.taken??={}
 game.hunt={animals:{},herds:new Map(),feet:new Map(),next:0}
}
export function leaveHunt(game,id){
 game.hunt.feet.delete(id)
 if(!game.active.size){game.w.tracks={};game.hunt.animals={};game.hunt.herds.clear();return}
 for(const e of Object.values(game.hunt.animals))if(e.target===id)calm(e)
}
function miss(game,e){
 game.emit({type:'combat',kind:'miss',enemy:e.id,beast:true,at:{x:e.x,y:e.y+.8,z:e.z}})
}
export function bolt(e,p,now){
 calm(e)
 e.flee=now+4.5
 e.awayX=p.x;e.awayZ=p.z
}
// A shot startles even a herd that it missed. An arrow only scatters
// the herd it hits, so a patient bow hunter can stay quiet.
export function scatter(game,p,radius){
 for(const e of Object.values(game.hunt.animals)){
  if(e.hp>0&&!quarry[e.kind].warn&&distance(e,p)<radius)bolt(e,p,game.w.time)
 }
}
export function hitAnimal(game,e,p,n,knife=false){
 const {w}=game,now=w.time,s=quarry[e.kind]
 if(e.hp<=0||w.taken[e.id]>now)return
 e.flash=now+.26;e.hp=max(0,e.hp-n)
 if(!e.hp){
  calm(e);e.fell=now
  w.taken[e.id]=now+DAY
  const bundle=butcher(e.kind,knife)
  leaveLoot(game.world,e,bundle)
  game.msg(e.name+' · Search the body to collect the goods.','success',p.id)
 }
 for(const o of Object.values(game.hunt.animals)){
  if(o.hp<=0||o.group!==e.group)continue
  if(!s.warn||!e.hp&&e.kind==='wolf'){bolt(o,p,now);continue}
  if(!o.wind){
   if(!o.target||o.warn)o.next=now+.52
   o.target=p.id;o.warn=0;o.alert=now+12;o.flee=0
  }
 }
}
// Wake only the ground game within shooting distance. The key matches
// the renderer, right down to which doe in a herd the player aimed at.
export function survey(game,players){
 const {w,t,hunt}=game,now=w.time,night=isNight(now)
 const walking=players.filter(living)
 const reach=p=>p.tool==='rifle'?208:96
 const entered=walking.some(p=>!hunt.feet.has(p.id)||distance(p,hunt.feet.get(p.id))>9)
 if(!entered&&now<hunt.next)return
 hunt.next=now+.5
 for(const id in w.taken)if(w.taken[id]<=now)delete w.taken[id]
 const nearby=new Map()
 for(const p of walking)for(const h of herds(t,p.x,p.z,reach(p)+79)){
  if(quarry[h.kind]&&awake(h.kind,night,game.world?.w))nearby.set(h.id,h)
 }
 for(const [id,e] of Object.entries(hunt.animals)){
  if(e.hp<=0?now>e.fell+1.4:!walking.some(p=>distance(e,p)<reach(p)+16)||!nearby.has(e.group)&&!e.target&&!(e.flee>now)){
   delete hunt.animals[id];delete w.tracks[id];hunt.herds.delete(id)
  }
 }
 for(const h of nearby.values())for(let k=0;k<h.n;k++){
  const id=h.id+'/'+k
  if(hunt.animals[id]||w.taken[id]>now)continue
  const at=roam(t,h,k,now)
  if(!walking.some(p=>distance(p,at)<reach(p))||!habitat(t,h,at.x,at.z)||!roomForAnimal(w.builds,at.x,at.z))continue
  hunt.herds.set(id,h)
  hunt.animals[id]={id,group:h.id,index:k,beast:true,kind:h.kind,name:creatures[h.kind].name,
   hp:quarry[h.kind].hp,scale:beastScale(h,k),...at,y:t.height(at.x,at.z),beat:0,next:0}
 }
}
const clear=(game,h,x,z)=>habitat(game.t,h,x,z)&&roomForAnimal(game.w.builds,x,z)
function stride(game,e,yaw,amount,straight=false){
 const {t,w,nodes}=game,h=game.hunt.herds.get(e.id),r=quarry[e.kind].body[0]*e.scale
 const side=e.index%2?1:-1
 for(const turn of straight?[0]:[0,.55,-.55,1.12,-1.12,1.63,-1.63]){
  const a=yaw+turn*side,x=e.x+sin(a)*amount,z=e.z-cos(a)*amount,y=t.height(x,z)
  if(abs(y-e.y)>.66||!clear(game,h,x,z))continue
  if(nodes.some(o=>!w.felled[o.id]&&abs(o.x-x)<2&&abs(o.z-z)<2&&abs(o.y-y)<1.8&&hypot(o.x-x,o.z-z)<r+(o.type==='pine'?.24:.67)*o.s))continue
  if(!straight&&[...game.active.values()].some(o=>living(o)&&distance(o,{x,z})<r+.63&&distance(o,e)>distance(o,{x,z})))continue
  if(!straight&&Object.values(game.hunt.animals).some(o=>o!==e&&o.hp>0&&distance(o,{x,z})<r+.48&&distance(o,e)>distance(o,{x,z})))continue
  Object.assign(e,{x,y,z,yaw:a,speed:amount*10})
  return true
 }
 return false
}
function trail(game,e,h){
 const at=roam(game.t,h,e.index,game.w.time),d=distance(e,at)
 if(d>.23){
  if(!stride(game,e,heading(e,at),min(.21,d)))e.rest=1
 }else if(clear(game,h,at.x,at.z)){
  Object.assign(e,at,{y:game.t.height(at.x,at.z)})
  if(e.hp===quarry[e.kind].hp)delete game.w.tracks[e.id]
 }
}
function finish(game,e,hit){
 const m=attacks[e.move],now=game.w.time
 e.wind=e.launch=e.running=e.speed=0
 e.swung=now;e.next=now+m.rest
 if(!hit){
  e.open=now+m.rest*.86
  miss(game,e)
 }
}
// A rush commits to a line. It can run past a sidestep or strike a tree.
// The last fraction of a second before contact is always defendable.
function strike(game,e,p,{defend,visible,stance}){
 const now=game.w.time,m=attacks[e.move],d=distance(e,p)
 if(e.launch-now>m.lock)e.yaw=heading(e,p)
 if(now+.0001<e.launch)return
 if(m.speed){
  if(!e.running)e.running=now
  // Stop at paw's length on a hit. Otherwise carry through the gap.
  const across=abs((p.x-e.x)*cos(e.yaw)+(p.z-e.z)*sin(e.yaw))
  const inPath=across<(e.kind==='wolf'?.74:1.04)
  const advance=inPath?min(m.speed*.1,max(0,d-m.reach+.025)):m.speed*.1
  if(advance&&!stride(game,e,e.yaw,advance,true))return finish(game,e,false)
 }
 const dx=p.x-e.x,dz=p.z-e.z,gap=hypot(dx,dz)
 const along=dx*sin(e.yaw)-dz*cos(e.yaw)
 const lined=m.speed?abs(dx*cos(e.yaw)+dz*sin(e.yaw))<(e.kind==='wolf'?.74:1.04)&&along>=0:along>=gap*.23
 if(gap<=m.reach&&lined&&abs(p.y-e.y)<1.65&&visible(game,e,p)){
  finish(game,e,true)
  defend(game,p,e,m.damage,m.heavy?'crush':e.move)
  const s=stance(game,p)
  s.previous=e.id;s.pause=now+.64
 }else if(!m.speed||now>=e.wind+.22)finish(game,e,false)
}
function press(game,e,p,refs,pack){
 const {w}=game,now=w.time,s=quarry[e.kind],wolf=e.kind==='wolf',d=distance(e,p)
 if(e.wind)return strike(game,e,p,refs)
 if(e.swung+.52>now||e.open>now||e.stun>now)return
 const a=heading(e,p),rhythm=refs.stance(game,p)
 const circle=pack.some(o=>o!==e&&o.target===p.id&&o.hp>0&&(o.wind||rhythm.previous===e.id&&o.next<=now&&now<rhythm.pause+1.2&&distance(o,p)<5))
 if(circle||rhythm.pause>now||w.enemies.some(o=>o.target===p.id&&o.wind)){
  const back=d<3?2.22:d>4.7?.36:1.4
  return stride(game,e,a+(e.index%2?back:-back),min(.26,d*.07))
 }
 if(now<e.next){
  if(wolf)stride(game,e,a+(e.index%2?2.3:-2.3),.19)
  return
 }
 const move=wolf?'leap':e.kind==='moose'?'charge':d>3?'rush':e.beat%2?'maul':'swipe'
 const m=attacks[move]
 if(d>(wolf?4.6:e.kind==='moose'?8.7:m.speed?7:m.reach-.16)||!refs.visible(game,e,p)){
  return stride(game,e,a,min(s.run*.1,d*.25))
 }
 e.yaw=a;e.move=move;e.beat++
 e.launch=now+m.wind
 e.duration=m.wind+(m.speed?max(0,d-m.reach)/m.speed:0)
 e.wind=now+e.duration
}
function respond(game,e,players,refs,pack){
 const {hunt,w}=game,now=w.time,s=quarry[e.kind],h=hunt.herds.get(e.id)
 if(!h||e.hp<=0)return
 e.speed=e.rest=0
 if(!clear(game,h,e.x,e.z)){delete hunt.animals[e.id];delete w.tracks[e.id];hunt.herds.delete(e.id);return}
 if(e.stun>now)return
 const wolf=e.kind==='wolf'
 let foe=null,nearest=Infinity
 for(const p of players){
  const d=distance(p,e)
  if(p.id===e.target){foe=p;nearest=d;break}
  if(d<nearest){nearest=d;foe=p}
 }
 if(e.target&&(!foe||foe.id!==e.target||nearest>36||distance(e,h)>99||shelter(w,foe))){
  calm(e);e.next=now+2
  return
 }
 if(!s.warn&&foe){
  const pace=hunt.feet.get(foe.id)?.pace||0
  const quiet=quietClothes(foe)*(foe.keeps?.includes('chord')?.45:1)*(foe.tuneEnd>now&&foe.tune!=='tune-reel'?.4:1)
  if(nearest<creatures[e.kind].shy*quiet*min(1.6,.46+pace*.136)&&nearest<70)bolt(e,foe,now)
 }
 if(e.flee>now){
  const a=nearest<40?heading(foe,e):atan2(e.x-e.awayX,e.awayZ-e.z)
  return stride(game,e,a,s.run*.1)
 }
 if(!s.warn||!foe||!e.target&&(nearest>s.warn*quietClothes(foe)||e.next>now||shelter(w,foe)||!refs.visible(game,e,foe)))return trail(game,e,h)
 if(!e.target){
  e.target=foe.id;e.warn=now+(wolf?1.48+e.index*.21:1.94);e.yaw=heading(e,foe)
 }
 if(e.warn){
  e.yaw=heading(e,foe)
  if(nearest>s.warn+1||nearest>s.stand*quietClothes(foe)&&now>e.warn+4){calm(e);e.next=now+4;return}
  if(now<e.warn||nearest>s.stand*quietClothes(foe))return
  e.warn=0;e.alert=now+8
 }
 if(now>e.alert&&nearest>14){calm(e);e.next=now+4;return}
 if(nearest<9)e.alert=now+6
 press(game,e,foe,refs,pack)
}
export function tickHunt(game,players,refs){
 const {hunt,w}=game
 const walkers=players.filter(p=>living(p)&&!(p.safe>w.time))
 for(const p of walkers){
  const prev=hunt.feet.get(p.id),pace=prev?max((prev.pace||0)*.7,min(9,distance(prev,p)*10)):0
  hunt.feet.set(p.id,{x:p.x,z:p.z,pace})
 }
 // The route, rest and bearing of an undisturbed animal are already
 // known on every client. Send only exceptions until it rejoins the route.
 const pack=Object.values(hunt.animals)
 for(const e of pack){
  respond(game,e,walkers,refs,pack)
  if(hunt.animals[e.id]&&(e.target||e.flee>w.time||e.hp<quarry[e.kind].hp))w.tracks[e.id]=e
 }
}
