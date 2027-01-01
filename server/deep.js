import {distance} from '../shared/rules.js'
import {reserveAt} from '../shared/reserves.js'
import {bearingIce} from '../shared/ice.js'
import {fogAt} from '../shared/fog.js'
import {isNight} from '../shared/talk.js'
import {powerAt,tierOf} from '../shared/ladder.js'
import {gravity} from '../shared/combat.js'
import {bell,dens,hurtStage,companyHealth,ringFloor,greatBlows,remembered} from '../shared/greatBeasts.js'
import {awake} from './watch.js'
import {wounded} from './together.js'
import {keelHit} from './navy.js'

const {abs,sin,cos,min,max,atan2,hypot}=Math
const bearing=(e,p)=>atan2(p.x-e.x,e.z-p.z)
// Buildings are appended or removed in place. Reuse the short list of
// homes between checks, including when two vessels share a tick.
const homes=new WeakMap()
function dwellings(v){
 const all=v.builds
 if(!all?.length)return []
 const old=homes.get(all)
 if(old?.size===all.length&&old.end===all.at(-1))return old.list
 const list=all.filter(b=>['cottage','cabin','house','hearth'].includes(b.kind))
 homes.set(all,{size:all.length,end:all.at(-1),list})
 return list
}
export function openLake(world,q,pad=0){
 const {atlas,w:{province:v}}=world
 return !reserveAt(q.x,q.z)&&!bearingIce(atlas,q.x,q.z)&&
  !atlas.ports.some(o=>distance(q,o)<max(420,o.r||0)+pad)&&
  !v.holds?.some(o=>distance(q,o)<=400+pad)&&
  !dwellings(v).some(o=>distance(q,o)<=400+pad)
}
function vessel(world,p){
 if(!p||!awake(world,p)||p.race||world.helms?.get(p.id)?.paused)return
 const q=p.travel,s=p.ship
 if(q?.row&&!q.cave)return world.w.province.skiffs[q.row]
 if(!q&&s?.active&&awake(world,world.active.get(s.id))&&!world.helms?.get(s.id)?.paused&&!s.board&&!s.yard&&!s.pilotage&&!s.passage&&s.hp>0)return s
}
function company(world,a){
 const party=[]
 for(const p of world.active.values()){
  const q=a.bell?visitor(world,p):vessel(world,p)
  if(q&&distance(q,a)<a.r&&openLake(world,q,9))party.push({p,q})
 }
 return party
}

export function deepWatch(game,a,kind,e){
 const {world}=game
 if(a.bell&&!e)return false
 const visitors=company(world,a)
 return visitors.some(({p})=>!remembered(p,kind))&&openLake(world,e||a,9)
}
function glide(game,e,to,step){
 const yaw=bearing(e,to),d=distance(e,to)
 if(d<.08)return
 const len=min(step,d),x=e.x+sin(yaw)*len,z=e.z-cos(yaw)*len
 if(game.t.height(x,z)>-.65||!openLake(game.world,{x,z},9))return
 const turn=yaw-e.yaw
 e.yaw+=max(-.29,min(.29,atan2(sin(turn),cos(turn))))
 e.x=x;e.z=z;e.speed=len*10
}
function rise(e,y){
 e.y+=max(-.35,min(.53,y-e.y))
}
function breakSurface(game,e,now,caught){
 e.wind=e.launch=0;e.swung=now
 e.open=now+(caught?4:1.18)
 if(caught)e.caught=e.open
 e.next=now+(caught?7.5:greatBlows[e.move].rest)+(e.den==='drowned'?3.6:1.7)
 game.world.emit({type:'shoreHit',sound:'splash',at:{x:e.x,y:0,z:e.z}})
}
// Commit to the patch of water, even when the boat turns away.
export function keepDeep(game,e,home,refs,calm){
 const {world,w}=game,now=w.time
 e.speed=0
 const party=company(world,home)
 const foe=party.find(o=>o.p.id===e.target)||party[0]
 if(!foe||!openLake(world,e,9)){calm(e);return}
 const {p,q}=foe
 const full=companyHealth(home.quarry.hp,party.length)
 if(full>e.maxHp){e.hp=Math.round(full*e.hp/e.maxHp);e.maxHp=full}
 if(!e.wind&&!(e.open>now)){
  const stage=hurtStage(e)
  if(stage>e.stage){
   e.stage=stage
   world.emit({type:'shoreHit',sound:home.bell?'bell-ship':'plunge',at:{x:e.x,y:0,z:e.z}})
  }
 }
 if(home.bell)return trial(game,e,party,refs)
 if(e.target!==p.id){
  calm(e);e.target=p.id;e.next=now+3.2
  for(const o of party)world.msg(home.hint,'slap',o.p.id)
 }
 if(e.open>now){
  rise(e,e.caught>now?.36:.05)
  if(!(e.caught>now))glide(game,e,e.runTo,e.move==='rakeOars'?.47:.34)
  return
 }
 if(!e.wind){
  rise(e,-1.72)
  if(now<e.next||distance(e,q)>17){
   // Peel off the keel and cross the wake. On the last passes
   // she doubles back and takes the opposite beam.
   if(e.next-now>1.6&&e.runTo){
    const side=e.beat%2?1:-1,r=e.stage===2&&e.next-now<3?-9:e.stage?13:6
    const to={x:e.runTo.x+side*r*cos(q.yaw),z:e.runTo.z+side*r*sin(q.yaw)}
    glide(game,e,to,.84)
   }else glide(game,e,q,min(1.12,distance(e,q)*.16))
   return
  }
  e.move=e.stage===2?['upstrike','rakeOars','upstrike'][e.beat++%3]:home.moves[e.beat++%2]
  const m=greatBlows[e.move],side=e.beat%4?1:-1
  e.launch=e.wind=now+m.wind;e.duration=m.wind
  const x=cos(q.yaw),z=sin(q.yaw)
  const point=u=>({x:q.x+side*2.3*x-u*z,z:q.z+side*2.3*z+u*x})
  e.mark=e.move==='rakeOars'?point(-2):{x:q.x,z:q.z}
  e.runTo=e.move==='rakeOars'?point(14):{x:q.x+8*side*x,z:q.z+8*side*z}
  for(const o of party){
   wounded(e,o.p.id)
   world.msg(m.label,'slap',o.p.id)
  }
 }
 const left=e.wind-now,m=greatBlows[e.move]
 glide(game,e,e.mark,max(.27,distance(e,e.mark)/max(1,left*10+1)))
 const caught=game.t.height(e.x,e.z)>-2.65
 rise(e,left<.46||caught?.18:-1.48)
 if(!caught&&left>0)return
 breakSurface(game,e,now,caught)
 if(caught){
  for(const o of party)world.msg('Stranded!  ·  Press the apostrophe to throw.','thud',o.p.id)
  return
 }
 for(const o of party)world.msg("She shows!  ·  '  Throw harpoon",'',o.p.id)
 if(distance(q,e.mark)>m.reach||distance(e,e.mark)>1)return
 const rake=e.move==='rakeOars'
 if(q===p.ship){
  if(q.brace>7)return world.msg('The timbers hold.','knock',p.id)
  keelHit(world,q,e,m.damage)
 }else{
  if(p.travel&&refs.defend){
   const result=refs.defend(game,p.travel,e,m.damage,'crush')
   if(result==='evade'||result==='parry'||result==='block')return
  }
  q.bilge=min(100,(q.bilge||0)+(rake?14:36))
 }
 q.heaveAt=now
 if(rake)q.lostOars=now+3
}

// A short throwing line. Use the ordinary spear's flight and contact clock.
// The line comes back to the hand, even on a miss.
export function harpoon(world,p){
 const {marches:game,w}=world,now=w.time,q=vessel(world,p)||visitor(world,p)
 if(!q||world.cool.get(p.id)>now)return
 const maw=game.hunt.animals['den:sedgemaw/0']
 const close=maw?.hp>0&&distance(q,maw)<29
 const e=close?maw:game.hunt.animals[q===p.travel?'den:drowned/0':'den:ironjaw/0']
 if(e?.den==='drowned'&&!inPlace(e,q))return
 if(!e?.hp||!(e.open>now)||!close&&!openLake(world,q)||distance(q,e)>29)return
 const fields=game.w.fields??=[]
 if(fields.length>=260)return
 const from={x:q.x,z:q.z,y:q===p.ship?2.8:(q.y||0)+1.12},span=max(.23,distance(q,e)/34)
 const y=e.y+.35,v={x:(e.x-q.x)/span,z:(e.z-q.z)/span,y:(y-from.y)/span+gravity*span*.5}
 fields.push({x:e.x,y,z:e.z,k:'spear',harpoon:true,id:++game.w.serial,by:p.id,from,v,start:now,land:now+span,target:e.id})
 world.cool.set(p.id,now+1.17)
 game.emit({type:'field',kind:'throw',id:p.id,k:'spear',at:from})
}
export function lineHit(game,e,f){
 const p=game.world.active.get(f.by),q=e?.den==='sedgemaw'&&p?.travel?p.travel:e?.den==='drowned'?visitor(game.world,p):vessel(game.world,p)
 if(!e?.hp||!q||distance(e,f)>4.7||distance(q,e)>40)return
 const base=e.den==='sedgemaw'?22:e.den==='drowned'?34:25
 const n=Math.round(base*powerAt(tierOf(p,'spear'))*(p.gifts?.bloodcurrent?1.46:1))
 game.hit(e,{...q,id:p.id,tool:'spear'},n,'pierce',f)
}
export function shoalShot(world,b){
 const game=world.marches,e=game?.hunt?.animals['den:ironjaw/0']
 if(!e?.hp||e.open<=game.w.time||!e.open||b.alt>e.y+1.2||distance(e,b)>6)return false
 const u=e.x-b.x,v=e.z-b.z,c=cos(e.yaw),s=sin(e.yaw)
 if(hypot((u*c+v*s)/1.45,(u*s-v*c)/6)>1)return false
 const p=world.active.get(b.gunner)||world.active.get(b.id)
 if(!p||vessel(world,p)!==p.ship||p.ship?.id!==b.id)return false
 game.hit(e,{...p.ship,id:p.id},max(46,b.dmg*2),'pierce',{x:b.x,y:b.alt,z:b.z})
 return true
}

function visitor(world,p){
 const q=p?.travel
 if(q&&!q.row&&!q.deck&&!q.aboard&&!q.ride&&!q.cave&&awake(world,p))return q
}
export const inPlace=(e,q)=>e.flooded?q.swim&&q.depth>.32:!q.swim&&Number.isFinite(ringFloor(q.x,q.z))
export function answerBell(world,p,wake){
 const {marches:game,w}=world,home=dens.drowned,id='den:drowned/0'
 const q=visitor(world,p)
 if(!q||!q.swim||q.depth<.72||distance(q,bell)>3||abs(q.y+1-bell.y)>1.8||!openLake(world,home,36))return
 if(game.hunt.animals[id]||game.w.taken[id]>w.time||p.bellAt>w.time)return
 p.bellAt=w.time+4
 world.emit({type:'shoreHit',sound:'bell-ship',at:bell})
 // Mist & Mire brings a real bank of fog. A smoke pot does not.
 const mist=game.w.fields?.some(f=>f.mist&&f.land<=w.time&&w.time<f.until&&distance(f,bell)<f.mist)
 if(!isNight(w.time)||!mist&&fogAt(w.time,home.x,home.z).inside<.42)return world.msg('Only an echo. Try a foggy night.','',p.id)
 if(!company(world,home).some(o=>!remembered(o.p,'drowned')))return world.msg('A quiet answer. He knows you.','',p.id)
 const e=wake(game,'drowned',0)
 e.next=w.time+7
 for(const o of company(world,home))world.msg(home.hint,'plunge',o.p.id)
}

// The keeper offers a test, then yields. He stays in the central well. The
// bell marks the ebb, and the following flood lifts swimmers over the steps.
function trial(game,e,party,refs){
 const {world,w:{time:now}}=game
 const chosen=party.find(o=>o.p.id===e.target)||party[0]
 const {q,p}=chosen
 e.yaw=bearing(e,q)
 if(e.open>now){
  rise(e,e.flooded?-4.2:-1.55)
  return
 }
 if(!e.wind){
  const wet=e.beat%2===1
  e.tide=(e.tide||0)+max(-.096,min(.096,(wet?1.91:0)-(e.tide||0)))
  rise(e,e.tide-2.1)
  e.target=p.id
  if(now<e.next){
   // Circle inside the well as the next stones rise. In the final
   // flood the keeper comes up on the swimmer's side of the ring.
   if(e.stage){
    const a=bearing(dens.drowned,q)+(e.beat%2?1:-1)*min(2.7,(e.next-now)*.66)
    const r=e.stage===1?2.6:4.4
    glide(game,e,{x:dens.drowned.x+sin(a)*r,z:dens.drowned.z-cos(a)*r},.38)
   }
   return
  }
  e.flooded=wet;e.beat++
  e.move=wet?'undertow':'sound'
  const m=greatBlows[e.move]
  e.launch=e.wind=now+m.wind;e.duration=m.wind
  e.mark={x:q.x,z:q.z}
  for(const o of party){
   wounded(e,o.p.id)
   world.msg(m.label,m.sound,o.p.id)
  }
 }
 if(now<e.wind){rise(e,e.tide-.45);return}
 const m=greatBlows[e.move]
 breakSurface(game,e,now,false)
 for(const o of party){
  if(distance(o.q,e.mark)<m.reach&&!(o.q.depth>1.85)&&!(o.q.safe>now)){
   refs.defend(game,o.q,e,m.damage,'crush')
  }
  world.msg(e.flooded?"Dive.  ·  '  Throw harpoon":"Stand on stone.  ·  '  Throw harpoon",'',o.p.id)
 }
}
