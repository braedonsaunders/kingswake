// Live Québécois reactive shouts: nearby events within 15 m, at most once per
// person every two minutes, staying silent during sad or frightened story scenes.
import {qcBarkVoice} from '../shared/quebec.js'
import {siteShaken} from '../shared/settle/kit.js'
import {roadThreat} from '../shared/marches.js'

const {hypot}=Math
const RANGE=15,COOLDOWN=120
const active=new Set()
const spokenAt=new Map()

const SOUND_EVENT={
 'rifle-fire':'shot','musket-fire':'shot','pistol-fire':'shot','scatter-fire':'shot',
 'repeater-fire':'shot','cannon':'shot','cannon-near':'shot',
 'snap':'tool',
 'run-aground':'dock','hull-smash':'dock'
}

export function registerQcSite(entry){
 active.add(entry)
 return ()=>active.delete(entry)
}

function isSerious(g){
 if(!g||!g.sound)return true
 if(g.mode==='dialog'||g.opening?.quiet||g.parley?.on||g.p?.down)return true
 if(g.sound.main?.on?.length)return true
 // Somebody means it: no jokes until they are gone.
 if(g.w&&g.walker&&roadThreat(g.w,g.walker))return true
 return false
}

// Fire a reactive Québécois shout from a specific settlement villager if eligible.
export function qcShoutFrom(g,site,kit,q,event,now=performance.now()/1000){
 if(isSerious(g)||!q?.group?.visible||q.o?.indoors)return false
 const person=q.o?.person,voice=qcBarkVoice(person)
 if(!voice)return false
 if(event!=='shot'&&siteShaken(site.id,g.w))return false
 const key=site.id+'.'+q.o.id
 if(now-(spokenAt.get(key)??-Infinity)<COOLDOWN)return false
 const wp=kit.toWorld(q.o.x,q.o.z)
 const at={x:wp.x,y:site.y+q.o.y+1.5,z:wp.z}
 const ok=g.sound.bark(voice,event,{by:person.name,at,r:28,rank:2,rest:0})
 if(ok)spokenAt.set(key,now)
 return ok
}

// Trigger a reactive shout from the closest eligible Québécois adult within 15 m of `at`.
export function qcReact(g,event,at,now=performance.now()/1000){
 if(!at||isSerious(g))return false
 let best=null,bestD=RANGE
 for(const entry of active){
  const {site,folk,kit}=entry
  if(event!=='shot'&&siteShaken(site.id,g.w))continue
  for(const q of folk.all){
   if(!q.group?.visible||q.o?.indoors)continue
   const person=q.o?.person,voice=qcBarkVoice(person)
   if(!voice)continue
   const key=site.id+'.'+q.o.id
   if(now-(spokenAt.get(key)??-Infinity)<COOLDOWN)continue
   const wp=kit.toWorld(q.o.x,q.o.z)
   const d=hypot(wp.x-at.x,wp.z-at.z)
   if(d<bestD){bestD=d;best={site,kit,q,voice,person,key,at:{x:wp.x,y:site.y+q.o.y+1.5,z:wp.z}}}
  }
 }
 if(!best)return false
 const ok=g.sound.bark(best.voice,event,{by:best.person.name,at:best.at,r:28,rank:2,rest:0})
 if(ok)spokenAt.set(best.key,now)
 return ok
}

export function qcCheckSound(g,key,at,now){
 const ev=SOUND_EVENT[key]
 if(!ev||!g)return false
 return qcReact(g,ev,at||g.walker||g.sound?.ear,now)
}

export function resetQcLife(){
 active.clear()
 spokenAt.clear()
}
