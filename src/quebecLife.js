// Live Québécois reactive shouts: nearby events within 15 m, at most once per
// person every two minutes, staying silent during talks, real fights, or serious scenes.
import {qcBarkVoice} from '../shared/quebec.js'
import {siteShaken} from '../shared/settle/kit.js'
import {roadThreat} from '../shared/marches.js'
import {Turns} from './soundbank.js'

const {hypot}=Math
const RANGE=15,COOLDOWN=120,BUMP_TAKES=5,CASUALTY_MEMORY=240
const active=new Set()
const spokenAt=new Map()
const rainSpoken=new Set()
const bumpTurns=new Turns()

const SOUND_EVENT={
 'rifle-fire':'shot','musket-fire':'shot','pistol-fire':'shot','scatter-fire':'shot',
 'repeater-fire':'shot','cannon':'shot','cannon-near':'shot',
 'snap':'tool',
 'run-aground':'dock','hull-smash':'dock'
}

export function registerQcSite(entry){
 active.add(entry)
 return ()=>{active.delete(entry);rainSpoken.delete(entry.site.id)}
}

export function qcClearRain(siteId){
 rainSpoken.delete(siteId)
}

function isSerious(g){
 if(!g||!g.sound)return true
 if(g.mode==='dialog'||g.opening?.quiet||g.parley?.on||g.parley?.busy||g.talking||g.p?.down)return true
 if(g.sound.main?.on?.length)return true
 // Somebody means it: no jokes until they are gone.
 if(g.w&&g.walker&&roadThreat(g.w,g.walker))return true
 return false
}

// True when gunfire or an explosion belongs to a real fight (enemies near or somebody hurt).
export function inRealFight(g,site,at){
 const w=g?.w,p=g?.p
 if(g?.fight||p?.down||p?.justice?.pursuit)return true
 if(p?.hp!=null&&p.hp<95)return true
 if(p?.fightAt!=null&&w?.time!=null&&p.fightAt>w.time-10)return true
 if(g?.feedback&&(g.feedback.kind==='hurt'||g.feedback.kind==='crack')&&(g.clock??0)-(g.feedback.time??-99)<10)return true
 if(w&&at){
  if(roadThreat(w,at,45))return true
  for(const list of [w.enemies,w.province?.enemies]){
   if(list?.some(e=>e.hp>0&&!e.calm&&!e.surrendered&&hypot(e.x-at.x,e.z-at.z)<45))return true
  }
  if(w.fleet?.enemies?.some(e=>e.hp>0&&hypot(e.x-at.x,e.z-at.z)<140))return true
  if(w.justice?.guards?.some(e=>e.hp>0&&(e.target||p?.justice?.level>0)&&hypot(e.x-at.x,e.z-at.z)<45))return true
 }
 const book=w?.province?.casualties
 if(book&&site?.id){
  const prefix=site.id+'.',now=w.time??0
  for(const [k,c] of Object.entries(book)){
   if(k.startsWith(prefix)&&((c.alarm||0)>now||(c.back||0)>now||(c.at!=null&&now-c.at<CASUALTY_MEMORY)))return true
  }
 }
 return false
}

function nextBumpTake(g,voice){
 const n=g.sound?.voiceList?.barks?.[voice]?.bump?.length||BUMP_TAKES
 return bumpTurns.next(voice+':bump',n)
}

function fireBark(g,voice,event,person,at,siteId){
 const opts={by:person.name,at,r:28,rank:2,rest:0}
 if(event==='bump')opts.take=nextBumpTake(g,voice)
 const ok=g.sound.bark(voice,event,opts)
 if(ok&&event==='rain'&&siteId)rainSpoken.add(siteId)
 return ok
}

// Fire a reactive Québécois shout from a specific settlement villager if eligible.
export function qcShoutFrom(g,site,kit,q,event,now=performance.now()/1000){
 if(isSerious(g)||!q?.group?.visible||q.o?.indoors)return false
 const person=q.o?.person,voice=qcBarkVoice(person)
 if(!voice)return false
 if(event==='rain'&&rainSpoken.has(site.id))return false
 const wp=kit.toWorld(q.o.x,q.o.z)
 const at={x:wp.x,y:site.y+q.o.y+1.5,z:wp.z}
 if(inRealFight(g,site,at)||(event!=='shot'&&siteShaken(site.id,g.w)))return false
 const key=site.id+'.'+q.o.id
 if(now-(spokenAt.get(key)??-Infinity)<COOLDOWN)return false
 const ok=fireBark(g,voice,event,person,at,site.id)
 if(ok)spokenAt.set(key,now)
 return ok
}

// Trigger a reactive shout from the closest eligible Québécois adult within 15 m of `at`.
export function qcReact(g,event,at,now=performance.now()/1000){
 if(!at||isSerious(g))return false
 let best=null,bestD=RANGE
 for(const entry of active){
  const {site,folk,kit}=entry
  if(event==='rain'&&rainSpoken.has(site.id))continue
  if(inRealFight(g,site,at)||(event!=='shot'&&siteShaken(site.id,g.w)))continue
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
 const ok=fireBark(g,best.voice,event,best.person,best.at,best.site.id)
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
 rainSpoken.clear()
 bumpTurns.left={}
 bumpTurns.last={}
}
