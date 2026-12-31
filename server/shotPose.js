import {actorDelay} from '../shared/citizens.js'
import {eyes} from '../shared/posture.js'
import {planeAt,outline} from './airmail.js'
import {shape} from '../shared/shot.js'
const {hypot,abs,min,max}=Math
const gap=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const windowSize=.55
// History belongs to combat, never to the save. Contacts generated only for
// the moment of a shot are matched to the watch's stable person, not a temporary id.
export function remember(game){
 const {w,combat}=game,frames=combat.frames??=[]
 const points=new Map(game.world?.watch?.poses),note=e=>points.set(e.id,{x:e.x,y:e.y,z:e.z})
 for(const e of w.enemies)if(!e.contact)note(e)
 for(const e of Object.values(game.hunt?.animals||{}))note(e)
 for(const e of game.active.values())note(e)
 frames.push({time:w.time,points})
 if(frames.length>8)frames.shift()
}
export function cameraRay(p,s,now){
 const {eye,yaw,pitch,time,poses}=s||{}
 const onDeck=!!p.deck,maxGap=onDeck?2.6:.85,maxY=onDeck?1.15:.65
 if(!eye||![eye.x,eye.y,eye.z,yaw,pitch,time].every(Number.isFinite)||time>now+.11||time<now-windowSize||
  hypot(eye.x-p.x,eye.z-p.z)>maxGap||abs(eye.y-p.y-eyes(p))>maxY||
  Math.cos(yaw-p.yaw)<.91||abs(pitch-p.pitch)>.4||abs(pitch)>1.58)return
 const seen=max(now-.25,min(now,time))
 const actorTime=Number.isFinite(s.actorTime)?min(time,s.actorTime):time-actorDelay
 return {origin:eye,yaw,pitch,smooth:s.smooth===1,seen:time,time:seen,actorTime,poses:Array.isArray(poses)?poses.slice(0,8):[]}
}
function rewind(frames,id,time,e,oldest){
 let a,b
 for(const f of frames||[]){
  if(!f.points.has(id))continue
  if(f.time<=time)a=f
  if(f.time>=time){b=f;break}
 }
 if(!b&&a?.time<oldest)return e
 if(!a||!b||a===b)return (a||b)?.points.get(id)||e
 const u=(time-a.time)/(b.time-a.time),v=a.points.get(id),w=b.points.get(id)
 if(gap(v,w)>3)return w
 return {x:v.x+(w.x-v.x)*u,y:v.y+(w.y-v.y)*u,z:v.z+(w.z-v.z)*u}
}
export function targetsAt(game,targets,shot){
 const rows=shot.poses||[],used=new Set()
 return targets.map(e=>{
  // A plane goes by the clock, so she was exactly where they saw her.
  if(e.wings){const at=shot.seen??shot.time,o=planeAt(game.world,e.id,at==null?game.w.time:min(game.w.time+.25,max(game.w.time-.25,at)));return o&&{e,bones:outline(o),at:e}}
  const t=e.contact&&game.world?.watch?.contacts.get(e.id)?.t,id=t?t.key??t.id:e.id
  // New sights timestamp the lake, including scheduled contacts on a
  // moving deck. Only snapshot-interpolated actors use the older pose.
  const buffered=shot.smooth&&!t?.key&&!e.roadParty&&(!e.beast||game.w.tracks?.[id])
  const drawn=buffered?shot.actorTime??shot.time-actorDelay:shot.seen??shot.time,oldest=game.w.time-.25
  const at=shot.time==null?e:rewind(game.combat.frames,id,min(game.w.time,max(oldest,drawn)),e,oldest)
  let best,near=0
  const street=typeof id==='string'&&id.startsWith('street.')
  const moving=!!(e.deck||t?.deck||t?.boat)
  for(const a of rows){
   if(used.has(a)||!Array.isArray(a)||a.length!==50||!!a[1]!==!!e.beast||a[0]!=null&&a[0]!==id||!a.slice(2,5).every(Number.isFinite))continue
   if(street&&a[0]!==id)continue
   const d=hypot(a[2]-at.x,a[3]-at.y,a[4]-at.z)
   const limit=(t?.key ? .75+min(.25,max(0,game.w.time-shot.time))*3:.92)+(moving?1.85:0)
   if(d<=limit&&(!best||a[0]===id&&best[0]!==id||a[0]===best[0]&&d<near)){best=a;near=d}
  }
  // Keep the pose, but do not let its root carry a late shot farther
  // into the past than the oldest position allowed by the server.
  const bones=best&&shape(drawn<oldest?[id,best[1],at.x,at.y,at.z,...best.slice(5)]:best,e)
  if(bones)used.add(best)
  // A reduced crowd omits walkers that still exist in the street plan.
  // They must not catch stray buckshot and appear for the first time as bodies.
  if(street&&shot.poses&&!best)return null
  return {e,bones,at:at===e?e:{...e,...at}}
 }).filter(Boolean)
}
