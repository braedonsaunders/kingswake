function denParts(e){
 const t=({vesksnapper:6,marshdrake:6,rushes:7,galebreaker:7,sedgemaw:12,hollowking:15,underice:9,ironjaw:9,quarrywarden:13,icewight:14,drowned:14,frostking:15})[e.den]
 return t?bundle(t):{}
}
import {escort,hurtTeam,blocked} from './warAnimals.js'
import {teams} from '../shared/warAnimals.js'
import {takeCover} from './bankCover.js'
import {forage,pursuer} from './forage.js'
import {listen,standStill} from './animalSenses.js'
import {seasonAt} from '../shared/season.js'
import {huntParts} from '../shared/materials.js'
import {bundle} from '../shared/ladder.js'
import {bearingIce,iceHeight} from '../shared/ice.js'
import {refuge} from '../shared/encounters.js'
import {decoy} from './borrowedStep.js'
import {breakTimber,surveyDens,keepGround,bloodKill} from './greatBeasts.js'
import {granite,dens,timber,awake} from '../shared/greatBeasts.js'
import {flies,floats,flight,flush,passage,passing} from '../shared/flush.js'
import {leaveLoot} from './loot.js'
import {beside,hitBy,wounded} from './together.js'
import {quiet as quietClothes} from '../shared/armour.js'
import {creatures,herds,herdSize,activeHerd,habitat,roam,perchHeight,roomForAnimal} from '../shared/wildlife.js'
import {snapperReach,attacks,quarry,animalSpec,beastScale,butcher} from '../shared/hunt.js'
import {placeAnimalId,placeAnimalTraits,placeAnimalPose} from '../shared/animals.js'
import {sitesNear,toWorld,siteBlocked} from '../shared/sites.js'
import {distance} from '../shared/rules.js'
import {shelter} from '../shared/combat.js'
import {DAY} from '../shared/holds.js'
import {onJobHuntKill} from './jobs.js'
import {windAt} from '../shared/navy.js'
import {posture} from '../shared/posture.js'
import {isNight} from '../shared/talk.js'

const {abs,min,max,cos,sin,atan2,hypot,PI}=Math
const heading=(e,p)=>atan2(p.x-e.x,e.z-p.z)
const calm=e=>{e.wind=e.launch=e.running=e.target=e.warn=e.alert=0}
const waterside=k=>floats(k)||k==='heron'||k==='canadaGoose'||k==='peregrine'
const living=p=>p.hp>0&&!p.down&&!p.swim&&!p.row&&!p.deck&&!p.aboard
const duskOrDark=now=>{const t=(now%2400+2400)%2400;return isNight(now)||t<180||t>1150}
const siteBookOf=game=>game.w.sites||game.world?.w?.province?.sites
const activePlayersOf=game=>game.world?.active?[...game.world.active.values()]:[]
const placeMeta=new WeakMap()
import {tameAnimal} from './taming.js'
import {fieldcraft} from '../shared/fieldcraft.js'
export function initHunt(game){
 // A trail position and a half-finished attack expire with the session.
 // Only the time before each animal returns has to survive a restart.
 game.w.tracks={}
 game.w.taken??={}
 game.hunt={animals:{},herds:new Map(),feet:new Map(),next:0,scatter:(p,r)=>scatter(game,p,r)}
}
export function leaveHunt(game,id){
 game.hunt.feet.delete(id)
 if(!game.active.size&&!game.world.active.size){game.w.tracks={};game.hunt.animals={};game.hunt.herds.clear();return}
 for(const e of Object.values(game.hunt.animals))if(e.target===id)calm(e)
}
function miss(game,e){
 game.emit({type:'combat',kind:'miss',enemy:e.id,beast:true,at:{x:e.x,y:e.y+.8,z:e.z}})
}
export function bolt(e,p,now){
 if(e.team||e.den&&!e.index)return
 calm(e)
 e.flee=now+(e.hurt>now?7.5:e.placeAnimal?6.5:4.5)
 e.awayX=p.x;e.awayZ=p.z
 delete e.coverStop
}
// Away from everybody at once. Turning from whoever is nearest leaves an animal
// between two hunters turning on the spot. It keeps to the way it has chosen
// unless another is a good deal better.
const lame=25
function escape(e,players,running){
 const near=players.filter(p=>distance(p,e)<60)
 if(!near.length)return atan2(e.x-e.awayX,e.awayZ-e.z)
 let best=-Infinity,yaw=0
 for(let i=0;i<16;i++){
  const a=i*PI/8,to={x:e.x+14*sin(a),z:e.z-14*cos(a)},half={x:e.x+5*sin(a),z:e.z-5*cos(a)}
  let room=Infinity;for(const p of near)room=min(room,distance(p,to),distance(p,half)*1.6)
  if(running)room+=2.6*cos(a-e.yaw)
  if(room>best){best=room;yaw=a}
 }
 return yaw
}
function placeWorldAt(game,s,b,index,now){
 const siteState=siteBookOf(game)?.state
 const pose=placeAnimalPose(s,b,index,now,siteState,activePlayersOf(game))
 const wp=toWorld(s,pose.x,pose.z)
 const base=s._ground?s.y+s._ground(pose.x,pose.z):game.t.height(wp.x,wp.z)
 return {x:wp.x,y:base+(pose.y||0),z:wp.z,yaw:-(s.yaw+(pose.a||0)),speed:pose.v||0,pose}
}
function sitesWithin(p,radius){
 const seen=new Map()
 for(let dx=-256;dx<=256;dx+=256)for(let dz=-256;dz<=256;dz+=256){
  for(const s of sitesNear(p.x+dx,p.z+dz)){
   if(seen.has(s.id)||!s.beasts?.length||s.settle?.floating)continue
   if(distance(s,p)<=radius+(s.r||35))seen.set(s.id,s)
  }
 }
 return seen
}
function wakePlaceSites(game,sources,reachFn){
 const {w,hunt}=game,now=w.time,nearbySites=new Map()
 for(const p of sources){
  const r=typeof reachFn==='function'?reachFn(p):reachFn
  for(const [id,s] of sitesWithin(p,r))nearbySites.set(id,s)
 }
 for(const s of nearbySites.values()){
  for(let i=0;i<s.beasts.length;i++){
   const b=s.beasts[i],id=placeAnimalId(s.id,b,i)
   if(hunt.animals[id]||w.taken[id]>now)continue
   const traits=placeAnimalTraits(b)
   if(!animalSpec(traits.kind))continue
   const at=placeWorldAt(game,s,b,i,now)
   const beast={
    id,group:'site:'+s.id,index:i,beast:true,placeAnimal:true,
    kind:traits.kind,name:traits.name,hp:traits.hp,maxHp:traits.hp,scale:traits.size,
    x:at.x,y:at.y,z:at.z,yaw:at.yaw,speed:at.speed,beat:0,next:0,returnAfter:traits.returnAfter
   }
   placeMeta.set(beast,{site:s,spec:b,traits})
   hunt.animals[id]=beast
  }
 }
 return nearbySites
}
// A shot, falling tree or loud blow startles nearby game and place animals.
export function scatter(game,p,radius){
 wakePlaceSites(game,[p],radius+12)
 for(const e of Object.values(game.hunt.animals)){
  if(e.hp>0&&(e.young||!animalSpec(e.kind)?.warn)&&distance(e,p)<radius)bolt(e,p,game.w.time)
 }
}
export function hitAnimal(game,e,p,n,knife=false){
 const {w}=game,now=w.time,s=animalSpec(e.kind)
 if(e.submerged||e.hp<=0||w.taken[e.id]>now)return
 e.flash=now+.26;e.hp=max(0,e.hp-n);wounded(e,p.id)
 if(e.team)hurtTeam(game,e,p)
 if(e.hp&&!s.warn)e.hurt=now+lame
 if(dens[e.den]?.mark){
  e.angry=now+45;e.enemy=p.id
  if(!e.hp){
   for(const o of Object.values(game.hunt.animals))if(o.kind==='entling'&&distance(e,o)<52)o.mourn={x:e.x,z:e.z,until:now+45}
   for(const id of hitBy(e))game.msg('The little ones are trying to stand the tree back up.','fall',id)
  }
 }
 if(!e.hp){
  calm(e);e.fell=now
  if(e.testing)return
  if(!e.meeting){
   const delay=e.index&&dens[e.den]?.pack?600:dens[e.den]?.gift?12:e.returnAfter??DAY
   w.taken[e.id]=now+delay
  }
  if(e.den&&!e.index)bloodKill(game,e,p)
  const bundle={...butcher(e.kind,knife),...huntParts(e),...denParts(e)}
  if(Object.keys(bundle).length){
   const air=e.phase==='fly'||e.phase==='land'||e.kind==='borrower'||e.kind==='eagle'||e.kind==='osprey'||e.kind==='cormorant'
   const bag=leaveLoot(game.world,air?{...e,y:game.t.height(e.x,e.z)}:e,bundle)
   if(air&&bag)game.w.bodies.at(-1).fall=max(0,e.y-bag.y)
   if(e.kind==='longcarry'&&bag){
    const body=game.w.bodies.find(b=>b.id===bag.id)
    if(body)body.bows=(e.loose?1:0)|(e.secondBow?2:0)
   }
   if(e.kind==='quarrywarden'){
    const body=game.w.bodies.find(b=>b.id===bag.id)
    Object.assign(body,{plates:e.plates,carryAt:w.taken[e.id]})
   }
   const who=game.world.active.get(p.id)
   for(const id of new Set([p.id,...hitBy(e),...who?beside(game.world,who,45,e).map(o=>o.id):[]]))game.msg(e.name+' · Search the body to collect the goods.','success',id)
  }
  onJobHuntKill(game.world,p,e)
 }
 if(e.team)return
 if(e.den){
  if(e.kind==='pineweaver'&&!e.hp){
   e.y=game.t.height(e.x,e.z)
   for(const q of game.active.values())if(distance(q,e)<70)q.bound=q.hung=0
  }
  if(e.hp&&!e.index&&dens[e.den].gift){
   const hurt=(w.denWounds??={})[e.id]={hp:e.hp,maxHp:e.maxHp,stage:e.stage,plates:e.plates,dry:e.dry,heart:e.heart,pinned:e.pinned}
   if(e.kind==='longcarry')Object.assign(hurt,{x:e.x,y:e.y,z:e.z,yaw:e.yaw,crossing:e.crossing,slope:e.slope,castAt:e.castAt,loose:e.loose,secondBow:e.secondBow})
   // Keep credit through a retreat without putting hunter ids on the wire.
   for(const id of hitBy(e))wounded(hurt,id)
  }
  if(e.hp&&!e.target&&e.kind!=='entling'){
   if(!dens[e.den].wood)e.target=p.id
   e.next=now+.5
  }
  return
 }
 for(const o of Object.values(game.hunt.animals)){
  if(o.hp<=0||o.group!==e.group)continue
  // A wild pack keeps at it until one is left on its own.
  if(o.young||!s.warn||!e.hp&&e.kind==='wolf'&&(e.den||Object.values(game.hunt.animals).filter(q=>q.group===e.group&&q.hp>0).length<2)){bolt(o,p,now);continue}
  if(!o.wind){
   if(!o.target||o.warn)o.next=now+.52
   o.target=p.id;o.warn=0;o.alert=now+12;o.flee=0
  }
 }
}
// Wake only the ground game and place animals within shooting distance. The key matches
// the renderer, right down to which doe in a herd or which gander in a yard the player aimed at.
export function survey(game,players){
 const {w,t,hunt}=game,now=w.time
 const walking=players.filter(living),reach=112
 const boats=[]
 for(const p of game.world.active.values())if(!p.travel&&p.ship?.active)boats.push(p.ship)
 hunt.boats=[...boats,...players.filter(p=>!living(p)&&p.hp>0)]
 const watching=walking.concat(hunt.boats)
 const entered=walking.some(p=>!hunt.feet.has(p.id)||distance(p,hunt.feet.get(p.id))>9)
 if(!entered&&now<hunt.next)return
 hunt.next=now+.5
 for(const id in w.taken)if(w.taken[id]+46<=now)delete w.taken[id]
 const nearby=new Map(),crossing=passing(game.world.w,w.taken)
 for(const p of watching)for(const h of herds(t,p.x,p.z,reach+(crossing?930:380),game.world.scout?.defer)){
  if(!h.sky&&h.kind!=='eagle'&&!(crossing&&flies(h.kind)&&floats(h.kind))&&distance(h,p)>reach+79)continue
  if(quarry[h.kind]&&(waterside(h.kind)||walking.includes(p))&&activeHerd(h,game.world.w))nearby.set(h.id,h)
 }
 surveyDens(game,players)
 const nearbySites=wakePlaceSites(game,walking,()=>reach+30)
 for(const [id,e] of Object.entries(hunt.animals)){
  if(e.team||e.den||e.jobSpawn||e.testing&&e.hp>0&&walking.some(p=>distance(p,e)<115))continue
  if(e.placeAnimal){
   if(e.hp<=0?now>e.fell+1.4:!walking.some(p=>distance(p,e)<reach+(e.hurt>now?90:48))||!nearbySites.has(placeMeta.get(e)?.site.id)&&!(e.flee>now)&&!(e.hurt>now)){
    delete hunt.animals[id];delete w.tracks[id]
   }
   continue
  }
  if(e.young&&e.index>=herdSize(hunt.herds.get(id),game.world.w)){
   delete hunt.animals[id];delete w.tracks[id];hunt.herds.delete(id);continue
  }
  const eyes=waterside(e.kind)?watching:walking
  if(e.hp>0&&(e.flush||waterside(e.kind)&&w.tracks[id])&&eyes.some(p=>distance(e,p)<850||e.flush&&distance(e.flush.start,p)<850))continue
  if(e.hp<=0?now>e.fell+1.4:!eyes.some(p=>distance(e,p)<reach+(e.hurt>now?90:18))||!nearby.has(e.group)&&!e.target&&!(e.flee>now)&&!(e.hurt>now)){
   delete hunt.animals[id];delete w.tracks[id];hunt.herds.delete(id)
  }
 }
 for(const h of nearby.values())for(let k=0;k<herdSize(h,game.world.w);k++){
  const id=h.id+'/'+k
  if(hunt.animals[id]||w.taken[id]>now)continue
  const home=roam(t,h,k,now),at=crossing&&passage(t,h,k,home,game.world.w,w.taken[id])||home
  if(!(waterside(h.kind)?watching:walking).some(p=>distance(p,at)<reach)||!at.passage&&!habitat(t,h,at.x,at.z)||!h.fishing&&!roomForAnimal(game.buildsAt?.(at.x,at.z)||w.builds,at.x,at.z))continue
  hunt.herds.set(id,h)
  hunt.animals[id]={id,group:h.id,index:k,beast:true,kind:h.kind,name:creatures[h.kind].name,
   ...(k===h.n?{young:true}:{}),hp:quarry[h.kind].hp,scale:beastScale(h,k),...at,y:at.y??(floats(h.kind)?0:t.height(at.x,at.z)),beat:at.beat||0,next:0}
 }
}
const clear=(game,h,x,z,job)=>job?(h.kind==='longcarry'?game.t.height(x,z)>-1.9:floats(h.kind)?game.t.height(x,z)<-.15:game.t.height(x,z)>.15):habitat(game.t,h,x,z)&&roomForAnimal(game.buildsAt?.(x,z)||game.w.builds,x,z)
function stride(game,e,yaw,amount,straight=false){
 if(e.slow>game.w.time)amount*=.41
 if(e.snared>game.w.time)amount*=.36
 const {t,w,nodes}=game,h=game.hunt.herds.get(e.id),r=animalSpec(e.kind).body[0]*e.scale
 const side=e.index%2?1:-1
 for(const turn of straight?[0]:[0,.55,-.55,1.12,-1.12,1.63,-1.63]){
  const a=yaw+turn*side,x=e.x+sin(a)*amount,z=e.z-cos(a)*amount,y=h.ice?iceHeight:h.water?-.44:perchHeight(t,h,x,z)
  if(e.team&&blocked(game,h,{x,y,z}))continue
  if(h.hollow&&distance({x,z},h)>h.r)continue
  if(h.ice?!bearingIce(t,x,z):h.water?t.height(x,z)>(e.den==='sedgemaw'&&e.stage===2?.17:-.65)||refuge(game.world,{x,z},true):abs(y-e.y)>.66&&!(e.move==='pendulum'&&straight)||!clear(game,h,x,z,e.team||e.den||e.jobSpawn||e.testing))continue
  if((e.team||e.den)&&(granite(w,x,z,r,y)||timber(w,x,z,r)||!roomForAnimal(game.buildsAt?.(x,z)||w.builds,x,z)))continue
  if(nodes.some(o=>!(e.kind==='longcarry'&&o.type==='rock'&&o.height<.55)&&!w.felled[o.id]&&abs(o.x-x)<2&&abs(o.z-z)<2&&abs(o.y-y)<1.8&&hypot(o.x-x,o.z-z)<r+(o.type==='pine'?.24:.67)*o.s))continue
  if(!straight&&[...game.active.values()].some(o=>living(o)&&distance(o,{x,z})<r+.63&&distance(o,e)>distance(o,{x,z})))continue
  if(!straight&&Object.values(game.hunt.animals).some(o=>o!==e&&o.hp>0&&distance(o,{x,z})<r+.48&&distance(o,e)>distance(o,{x,z})))continue
  Object.assign(e,{x,y,z,yaw:a,speed:amount*10})
  return true
 }
 return false
}
// A wolf that is not committed to a pounce is gone before the blade arrives.
export function spring(game,e,p){
 const yaw=e.yaw
 const moved=stride(game,e,Math.atan2(e.x-p.x,p.z-e.z),1.15)
 e.yaw=yaw
 return moved
}
function stridePlace(game,e,yaw,amount){
 const {t}=game,meta=placeMeta.get(e),s=meta?.site,book=siteBookOf(game)
 if(!s)return false
 const r=animalSpec(e.kind).body[0]*e.scale,limit=(s.r||35)+52
 const side=e.index%2?1:-1
 for(const turn of [0,.55,-.55,1.12,-1.12,1.63,-1.63]){
  const a=yaw+turn*side,x=e.x+sin(a)*amount,z=e.z-cos(a)*amount,y=t.height(x,z)
  if(y<=.15||abs(y-e.y)>.72||distance(s,{x,z})>limit)continue
  if(siteBlocked(x,y,z,book))continue
  if([...game.active.values()].some(o=>living(o)&&distance(o,{x,z})<r+.58&&distance(o,e)>distance(o,{x,z})))continue
  Object.assign(e,{x,y,z,yaw:a,speed:amount*10})
  return true
 }
 return false
}
function respondPlace(game,e,players){
 const {w}=game,now=w.time,meta=placeMeta.get(e)
 if(!meta)return
 const {site,spec,traits}=meta
 if(e.hp<=0)return
 const ran=e.speed>1
 e.speed=e.rest=e.beat=0
 if(e.stun>now)return
 let foe=null,nearest=Infinity
 for(const p of players){
  const d=distance(p,e)
  if(d<nearest){nearest=d;foe=p}
 }
 if(foe&&traits.shy>0&&nearest<traits.shy&&!(e.flee>now))bolt(e,foe,now)
 if(e.flee>now){
  e.placeAway=true;e.stuck=0
  e.beat=traits.bird?1:0
  stridePlace(game,e,escape(e,players,ran),traits.run*.1)
  return
 }
 if(e.hurt>now){
  e.placeAway=true
  e.listen=now+.85
  return
 }
 const at=placeWorldAt(game,site,spec,e.index,now),d=distance(e,at)
 if(e.placeAway&&d>.35){
  if(stridePlace(game,e,heading(e,at),min(traits.walk*.14,d))){e.stuck=0;return}
  e.stuck=(e.stuck||0)+1
  if(e.stuck<20)return
 }
 Object.assign(e,{x:at.x,y:at.y,z:at.z,yaw:at.yaw,speed:at.speed,beat:0})
 e.placeAway=false;e.stuck=0
 if(e.hp===e.maxHp)delete w.tracks[e.id]
}
function trail(game,e,h){
 const at=roam(game.t,h,e.index,game.w.time),d=distance(e,at)
 if(h.trunk||h.log?.kind==='moss'&&d<.4){
  Object.assign(e,at,{y:at.y??game.t.height(at.x,at.z)})
  if(e.hp===animalSpec(e.kind).hp)delete game.w.tracks[e.id]
  return
 }
 if(d>.23){
  if(!stride(game,e,heading(e,at),min(.21,d)))e.rest=1
 }else if(clear(game,h,at.x,at.z,e.jobSpawn||e.testing)){
  Object.assign(e,at,{y:at.y??game.t.height(at.x,at.z)})
  if(e.hp===animalSpec(e.kind).hp)delete game.w.tracks[e.id]
 }
}
function finish(game,e,hit){
 const m=attacks[e.move],now=game.w.time
 e.wind=e.launch=e.running=e.speed=0
 e.swung=now;e.next=now+m.rest*(e.burn?.53:1)
 if(!hit){
  e.open=now+(e.kind==='redthroat'?2:m.rest*.86)
  miss(game,e)
 }
}
// A rush commits to a line. It can run past a sidestep or strike a tree.
// The last fraction of a second before contact is always defendable.
function strike(game,e,p,{defend,visible,stance}){
 const now=game.w.time,m=attacks[e.move],d=distance(e,p)
 // The head reaches the gunwale. The centre of a four metre animal
 // must stay outside the canoe, including on a head-on charge.
 const snapper=p.row&&e.kind==='vesksnapper'
 const reach=snapper?snapperReach:p.row&&dens[e.den]?.water?m.reach+1.68:m.reach
 if(e.launch-now>m.lock){
  const shade=m.speed&&decoy(game,e,14)
  e.yaw=heading(e,shade&&visible(game,e,shade)?shade:p)
 }
 if(now+.0001<e.launch)return
 if(m.speed){
  if(e.snared>now){e.wind+=.064;e.duration+=.064}
  if(!e.running)e.running=now
  // Stop at paw's length on a hit. Otherwise carry through the gap.
  const across=abs((p.x-e.x)*cos(e.yaw)+(p.z-e.z)*sin(e.yaw))
  const inPath=across<(e.kind==='wolf'?.74:1.04)
  const advance=inPath?min(m.speed*.1,max(0,d-reach+.025)):m.speed*.1
  if((e.move==='gore'||e.move==='breach')&&advance&&breakTimber(game,e)){
   finish(game,e,false)
   e.next=e.open=e.caught
   return
  }
  if(e.move==='breach'&&advance){
   const o=timber(game.w,e.x+sin(e.yaw)*advance,e.z-cos(e.yaw)*advance,1.06)
   if(o)game.w.felled[o.id]=now+600
  }
  if(advance&&!stride(game,e,e.yaw,advance,true))return finish(game,e,false)
 }
 const dx=p.x-e.x,dz=p.z-e.z,gap=hypot(dx,dz)
 const along=dx*sin(e.yaw)-dz*cos(e.yaw)
 const lined=m.speed?abs(dx*cos(e.yaw)+dz*sin(e.yaw))<(e.kind==='wolf'?.74:1.04)&&along>=0:along>=gap*(m.arc??.23)
 if(gap<=reach&&lined&&abs(p.y-e.y)<1.65&&visible(game,e,p)){
  if(snapper&&!p.guard&&along>gap*.25){
   // Catching the punt is still a blow. A passive rower used to
   // cancel every bite, even with no guard up.
   if(e.punt||e.meeting)defend(game,p,e,m.damage,e.move)
   e.tow=p.row;e.pull=now+4.5;e.swung=now;e.wind=e.launch=e.running=0
   e.yaw=heading(e,game.hunt.herds.get(e.id))
   return
  }
  if(e.move==='upwell'&&p.row&&game.w.skiffs?.[p.row])game.w.skiffs[p.row].heaveAt=now
  finish(game,e,true)
  if(e.move==='tines'&&gap<2.46){e.open=now+1.5;return}
  const answer=defend(game,p,e,m.damage,m.heavy?'crush':e.move)
  if(e.kind==='redthroat'&&answer)e.open=now+(answer==='block'?1.35:2)
  const s=stance(game,p)
  s.previous=e.id;s.pause=now+.64
 }else if(!m.speed||now>=e.wind+(e.move==='gore'?.87:.22))finish(game,e,false)
}
function press(game,e,p,refs,pack){
 const {w}=game,now=w.time,s=animalSpec(e.kind),wolf=e.kind==='wolf'||e.kind==='wolverine',d=distance(e,p)
 if(e.wind)return strike(game,e,p,refs)
 if(e.swung+.52>now||e.open>now||e.stun>now)return
 const a=heading(e,p),rhythm=refs.stance(game,p)
 const circle=pack.some(o=>o!==e&&o.target===p.id&&o.hp>0&&(o.wind||rhythm.previous===e.id&&o.next<=now&&now<rhythm.pause+1.2&&distance(o,p)<5))
 if(circle||rhythm.pause>now||w.enemies.some(o=>o.target===p.id&&o.wind)){
  if(e.kind==='rattlesnake')return
  const back=d<3?2.22:d>4.7?.36:1.4
  return stride(game,e,a+(e.index%2?back:-back),min(.26,d*.07))
 }
 // The first wolf commits. Its two littermates run opposite flanks
 // and take turns as each animal recovers from a leap.
 if(e.team==='pack'&&e.index&&d>4.5&&d<12&&pack.some(o=>o.group===e.group&&o.hp>0&&o.index<e.index&&o.next<=now)){
  return stride(game,e,a+(e.index===1?1:-1),.5)
 }
 if(now<e.next){
  if(wolf)stride(game,e,a+(e.index%2?2.3:-2.3),.19)
  return
 }
 const move=teams[e.team]?.move??(e.kind==='rattlesnake'?'fang':wolf?'leap':e.kind==='moose'?'charge':d>3?'rush':e.beat%2?'maul':'swipe')
 const m=attacks[move]
 if(d>(e.team&&m.pose==='leap'?3.7:wolf?4.6:e.kind==='moose'?8.7:m.speed?7:m.reach-.16)||!refs.visible(game,e,p)){
  if(e.kind==='rattlesnake')return
  return stride(game,e,a,min(s.run*.1,d*.25))
 }
 e.yaw=a;e.move=move;e.beat++
 e.launch=now+m.wind
 e.duration=m.wind+(m.speed?max(0,d-m.reach)/m.speed:0)
 e.wind=now+e.duration
}
function startled(game,e,h,players,refs){
 const {w,t,hunt}=game,now=w.time,wet=floats(e.kind)
 const at=roam(t,h,e.index,now)
 const crossing=passage(t,h,e.index,at,game.world.w,w.taken[e.id])
 if(!e.flush&&crossing){Object.assign(e,crossing);return}
 if(e.passage){delete e.passage;e.phase='rest';e.beat=0}
 const focus=!e.flush&&listen(game,e,players,refs,waterside(e.kind)&&hunt.boats)
 if(!e.flush&&!(e.settle>now)&&(focus?.score>=1||e.flee>now)){
  const foe=pursuer(e,now)||focus?.foe||{x:e.awayX,z:e.awayZ}
  const f=e.flush=flush(t,e,foe,now,(h.seed*11+e.index*.23+now*.017)%1)
  // While a drake draws attention away, the hen stays on the water
  // with the brood. Both follow the same safe escape line.
  if(wet&&flies(e.kind)&&h.brood&&(e.young||e.index===1&&hunt.animals[e.group+'/'+h.n]?.hp>0)){
   f.paddle=true;f.span=5
   const hen=hunt.animals[e.group+'/1']?.flush
   if(e.young&&hen?.paddle){
    const wetLine=Array.from({length:11},(_,j)=>j+1).every(d=>t.height(e.x+sin(hen.yaw)*d,e.z-cos(hen.yaw)*d)<-.13)
    if(wetLine)f.yaw=hen.yaw
   }
  }
  const end=roam(t,h,e.index,now+f.span)
  f.home={x:end.x,y:end.y??(wet?0:t.height(end.x,end.z)),z:end.z}
  e.flee=0
 }
 const f=e.flush
 if(f&&now<=f.at+f.span){
  const q=flight(t,f,now,f.home)
  e.speed=distance(q,e)*10
  if(e.speed>.05)e.yaw=heading(e,q)
  Object.assign(e,q)
  return
 }
 if(f){e.settle=now+3;e.phase='rest';e.beat=0;delete e.flush}
 if(wet&&distance(at,e)>.11){
  const a=heading(e,at)
  for(const turn of [0,.6,-.6,1.2,-1.2,1.6,-1.6]){
   const u=e.x+.086*sin(a+turn),v=e.z-.086*cos(a+turn)
   if(t.height(u,v)<-.13&&roomForAnimal(game.buildsAt?.(u,v)||w.builds,u,v)){e.x=u;e.z=v;e.speed=.86;e.yaw=a+turn;break}
  }
  e.y=0;w.tracks[e.id]=e
 }else{
  Object.assign(e,at,{y:at.y??(wet?0:t.height(at.x,at.z))})
  if(e.hp===animalSpec(e.kind).hp)delete w.tracks[e.id]
 }
}
// Squirrel climbs straight up its trunk into canopy cover when startled.
function fleeTrunk(e,h,foe,now){
 const tr=h.trunk,top=tr.y+tr.top
 const away=foe?atan2(tr.x-foe.x,tr.z-foe.z):tr.face+PI
 const curA=atan2(e.x-tr.x,e.z-tr.z),diff=atan2(sin(away-curA),cos(away-curA))
 const ang=curA+max(-.28,min(.28,diff))
 const r=tr.r+.04
 e.x=tr.x+sin(ang)*r;e.z=tr.z+cos(ang)*r
 if(e.y<top-.15){e.y=min(top,e.y+.34);e.speed=3.4;e.climb=1}
 else{e.speed=0;e.climb=0;e.rest=1}
 e.yaw=-ang
}
// Chipmunk darts to the far end of its mossy log and freezes there.
function fleeLog(e,h,foe){
 const {yaw}=h.log,side=((foe.x-h.x)*cos(yaw)+(foe.z-h.z)*sin(yaw))>=0?-1:1
 const tx=h.x+side*1.08*cos(yaw),tz=h.z+side*1.08*sin(yaw)
 const dx=tx-e.x,dz=tz-e.z,d=hypot(dx,dz)
 if(d>.14){
  const step=min(d,.34)
  e.x+=dx/d*step;e.z+=dz/d*step;e.y=h.log.y+.36
  e.yaw=atan2(dx,-dz);e.speed=step*10
 }else{
  e.y=h.log.y+.36;e.yaw=heading(e,foe);e.speed=0;e.rest=1
 }
}
function respond(game,e,players,refs,pack,leaders){
 if(e.rooted>game.w.time){e.speed=0;calm(e);return}
 if(e.team)return escort(game,e,players,refs,pack,{stride,press,strike,calm})
 if(e.den)return keepGround(game,e,players,refs,pack,{stride,strike,calm,finish})
 if(e.placeAnimal)return respondPlace(game,e,players)
 const {hunt,w}=game,now=w.time,s=animalSpec(e.kind),h=hunt.herds.get(e.id)
 if(!h||e.hp<=0)return
 const ran=e.speed>1
 if(e.stalk)delete e.stalk
 e.speed=e.rest=0;e.climb=0;e.forage=0
 if(e.dip&&takeCover(game,e,h))return
 if(h.sky){
  if(!(e.flee>now||e.settle>now)){
   const focus=listen(game,e,players,refs)
   if(focus?.score>=1)bolt(e,focus.foe,now)
  }
  if(forage(game,e,h,pack,players,refs,stride,bolt))return
  Object.assign(e,roam(game.t,h,e.index,now))
  // Follow the same line across the survey boundary, but pull up out
  // of reach. A second shot holds them high rather than resetting height.
  if(e.flee>now){
   e.lift??=now
   const u=min(1,(now-e.lift)/1.6,(e.flee-now)/2.5),f=u*u*(3-2*u)
   e.y+=f*(e.kind==='owl'?6:9)
   e.beat+=f*(1-e.beat);e.tuck=(e.tuck||0)*(1-f)
   e.pitch=(e.pitch||0)*(1-f)+4*u*(1-u)*(now-e.lift<1.6?.43:-.22)
  }else if(e.lift!=null){
   delete e.lift;e.settle=now+4
   if(e.hp===s.hp)delete w.tracks[e.id]
  }
  return
 }
 if(h.fishing||h.kind==='eagle'){Object.assign(e,roam(game.t,h,e.index,now));return}
 if(floats(e.kind)||flies(e.kind))return startled(game,e,h,players,refs)
 if(!clear(game,h,e.x,e.z,e.jobSpawn||e.testing)){delete hunt.animals[e.id];delete w.tracks[e.id];hunt.herds.delete(e.id);return}
 if(e.stun>now)return
 if(tameAnimal(game,e,players,pack,refs,stride,s.hp))return
 // A wild predator gives an occupied den a wide berth. Don't start
 // a second fight in the middle of the great animal's warning.
 if(s.warn&&!e.wind&&e.hp===s.hp&&leaders.some(o=>distance(e,o)<36)){
  if(e.target)calm(e)
  return trail(game,e,h)
 }
 if(s.warn&&!e.wind){
  const shade=decoy(game,e,s.warn)
  if(shade&&distance(shade,h)<85&&refs.visible(game,e,shade)){
   e.yaw=heading(e,shade)
   if(!shade.row&&distance(e,shade)>1.7)stride(game,e,e.yaw,s.run*.1)
   return
  }
 }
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
 // The parent warns a hunter standing between it and its young.
 const child=!e.index&&h.brood&&hunt.animals[e.group+'/'+h.n]
 const guard=child?.hp>0&&foe&&distance(foe,child)<s.warn&&nearest<s.warn+4
 let hidden=false
 if(!e.target&&!e.wind&&!(e.flee>now)){
  const focus=listen(game,e,players,refs)
  if(s.warn&&!guard&&foe&&posture(foe)&&fieldcraft[e.kind]){
   if(focus?.score>=1){foe=focus.foe;nearest=focus.d}
   else hidden=true
  }
  if((e.young||!s.warn)&&focus){
   foe=focus.foe;nearest=focus.d
   if(standStill(e,focus,now))return
   if(focus.score>=1)bolt(e,foe,now)
   else{e.listen=now+.65;e.yaw=heading(e,foe);return}
  }else if(s.warn&&!guard&&focus&&nearest>s.warn){
   e.listen=now+.65;e.yaw=heading(e,focus.foe);return
  }
 }
 if(e.young){
  const parent=hunt.animals[e.group+'/0']
  if(parent?.hp>0){
   const d=distance(e,parent)
   if((parent.flee>now||e.flee>now||d>3.5)&&d>1.35&&(!foe||distance(parent,foe)>nearest*.78)){
    e.listen=now+.4
    return stride(game,e,heading(e,parent),min(s.run*.105,(d-.9)*.47))
   }
  }
 }
 if(e.flee>now){
  if((e.kind==='turtle'||e.kind==='frog')&&takeCover(game,e,h))return
  const hunter=pursuer(e,now)
  if(hunter){foe=hunter;nearest=distance(e,hunter)}
  if(h.trunk)return fleeTrunk(e,h,foe,now)
  if(h.log?.kind==='moss'&&foe&&distance(e,h)<1.55)return fleeLog(e,h,foe)
  // Snowshoe hare breaks across the clearing toward cover, then stops at the edge.
  if(h.kind==='hare'&&h.cover&&foe&&nearest>6.5){
   const dc=distance(e,h.cover)
   if(dc<2.4){e.flee=0;e.listen=now+2.2;e.yaw=heading(e,foe);e.coverStop=now+4;return}
   const toCover=heading(e,h.cover),toFoe=heading(e,foe)
   if(cos(toCover-toFoe)<.35)return stride(game,e,toCover,s.run*.1)
  }
  return stride(game,e,escape(e,hunter?[hunter,...players]:players,ran),s.run*.1)
 }
 if(forage(game,e,h,pack,players,refs,stride,bolt))return
 // A wounded animal stands and listens where it got to. It does not walk home.
 if(!s.warn&&e.hurt>now&&!h.trunk&&!h.log){e.listen=now+.85;return}
 if(e.coverStop>now&&foe&&nearest<18){e.listen=now+.8;e.yaw=heading(e,foe);return}
 // Lanterns make wolves and bears keep a slightly wider margin unless pushed close.
 const lampWary=foe&&foe.tool==='lantern'&&duskOrDark(now)&&!e.target&&(e.kind==='wolf'||e.kind==='bear')
 if(hidden||e.young||!s.warn||!foe||refuge(game.world,foe)||!e.target&&(!guard&&nearest>(lampWary?s.stand*1.35:s.warn)*quietClothes(foe)||e.next>now||shelter(w,foe)||!refs.visible(game,e,foe)))return trail(game,e,h)
 if(!e.target){
  e.target=foe.id;e.warn=now+(wolf?1.48+e.index*.21:1.94);e.yaw=heading(e,foe)
 }
 if(e.warn){
  e.yaw=heading(e,foe)
  if(!guard&&(nearest>s.warn+1||nearest>s.stand*quietClothes(foe)&&now>e.warn+4)){calm(e);e.next=now+4;return}
  if(now<e.warn||nearest>s.stand*quietClothes(foe)&&!(guard&&distance(foe,child)<s.stand*.85))return
  e.warn=0;e.alert=now+8
 }
 // The snake holds its patch of sun. One step back ends the threat.
 if(e.kind==='rattlesnake'&&nearest>s.stand){calm(e);e.next=now+2;return}
 if(now>e.alert&&nearest>14){calm(e);e.next=now+4;return}
 if(nearest<9)e.alert=now+6
 press(game,e,foe,refs,pack)
}
export function tickHunt(game,players,refs){
 const {hunt,w}=game
 hunt.wind=windAt(w.time);hunt.dim=duskOrDark(w.time);hunt.dark=isNight(w.time)
 hunt.snow=seasonAt(game.world.w).snow
 const walkers=players.filter(p=>living(p)&&!(p.safe>w.time))
 for(const p of walkers){
  const prev=hunt.feet.get(p.id),pace=prev?max((prev.pace||0)*.7,min(9,distance(prev,p)*10)):0
  hunt.feet.set(p.id,{x:p.x,z:p.z,pace:game.world.active.get(p.id)?.hushed?.inside?0:pace})
 }
 // The route, rest and bearing of an undisturbed animal are already
 // known on every client. Send only exceptions until it rejoins the route.
 const unwatched=players.filter(p=>!(p.guards?.beasts>0)&&!awake(game.world.active.get(p.id),'beastward',w.time))
 const unwarded=unwatched.length===players.length?walkers:unwatched.filter(p=>living(p)&&!(p.safe>w.time))
 const pack=Object.values(hunt.animals)
 const leaders=pack.filter(o=>o.den&&!o.index&&o.target&&o.hp>0&&dens[o.den]?.gift)
 for(const e of pack){
  const home=dens[e.den]
  const eyes=home===dens.longcarry&&e.target?players.filter(p=>p.hp>0&&!p.down&&!p.row&&!p.deck&&!p.aboard&&!(p.safe>w.time)):home?.water?unwatched.filter(p=>(!e.meeting||e.crew.includes(p.id))&&p.hp>0&&!p.down&&!p.deck&&!p.aboard&&!(p.safe>w.time)):
   home?.gift||home?.mark||e.team||e.placeAnimal?walkers:waterside(e.kind)?unwatched:unwarded
  respond(game,e,eyes,refs,pack,leaders)
  const full=e.maxHp||animalSpec(e.kind)?.hp||1
  if(hunt.animals[e.id]&&(e.dip||e.stalk||e.feeding>w.time||e.jobSpawn||e.testing||e.target||e.flush||e.placeAway||e.listen>w.time||e.flee>w.time||e.hp<full))w.tracks[e.id]=e
 }
}
