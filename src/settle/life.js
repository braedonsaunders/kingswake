// Life in a settlement: villagers walking along paths between day stations,
// hand work and held tools, sheltering in storms/night, greetings, villager
// chats, gunfire reaction and memory, swinging doors, chimney smoke, domestic
// animals (via the shared placeAnimals base), night lamps, and ambient village sounds.
import {roleOf,hourOf,siteShaken,folkOf,passingLine} from '../../shared/settle/kit.js'
import {lockedDoor} from '../../shared/swing.js'
import {seasonAt} from '../../shared/season.js'
import {weatherAt} from '../../shared/skies.js'
import {women} from '../../shared/citizens.js'
import {mannerOf} from '../greetings.js'
import {turnOf} from '../sameEar.js'
import {makePlaceAnimals} from '../placeAnimals.js'
import {dimmed} from '../wayKit.js'
import {burning} from '../flames.js'
import {registerQcSite,qcShoutFrom,qcReact,qcClearRain} from '../quebecLife.js'

const {sin,cos,PI,hypot,min,max}=Math
const WORK_SOUND={chop:'axe',hammer:'hammer',saw:'saw'}
// The day on which each of them last called out, also when the village has been put away in between.
const hailed=new Map()

export function* makeSettleLife(kit,boats=[]){
 const {site:s,ground,lights,root,doors=[],chimneys=[]}=kit
 const dim=dimmed(lights)
 const place=s.settle
 // Keep sound and doorway triggers tied to the people actually on screen.
 const folk={all:folkOf(place).map((person,i)=>{
  const as=roleOf(person)
  return {key:s.id+'.'+person.id,o:{as,id:person.id,person},group:{visible:false},
   voice:(women.has(as)?3:0)+i%3,greetAt:4+(i*3)%11}
 })}

 // Batch settlement chimney smoke plumes into one draw call, toggled by occupancy.
 const plumeMesh=chimneys.length?burning(chimneys.map(ch=>['smoke',ch.x,ch.y,ch.z,ch.r||.38,ch.stoked?.06:0])):null
 if(plumeMesh){plumeMesh.visible=false;root.add(plumeMesh)}
 yield

 const animals=makePlaceAnimals(kit)
 if(animals.all.length)yield

 const dropQc=registerQcSite({site:s,folk,kit})
 let lastServerShot=-1,wasWet=null,prevEye=null,lastTool=null
 let nextGreetSound=0,chatTurn=null,chatting=0,nextWorkSound=4

 function triggerAlarm(t,fx,fz,g){
  let best=null,bd=48
  for(const q of folk.all){
   if(!q.group.visible)continue
   const dist=hypot(q.o.x-fx,q.o.z-fz)
   if(dist<bd){bd=dist;best=q}
  }
  const hit=kit.toWorld(fx,fz)
  const qcSpoke=qcReact(g,'shot',g.walker||{x:hit.x,y:s.y,z:hit.z})
  if(best&&!qcSpoke){
   const wp=kit.toWorld(best.o.x,best.o.z)
   g.sound?.bark('folk','drawn',{id:best.voice,at:{x:wp.x,y:s.y+best.o.y+1.5,z:wp.z},rank:2,rest:6})
  }
  animals.alarm(t,g)
 }

 return {
  update(env){
   const {t,dt,d,g,eye}=env,time=g.w?.time??t,hour=hourOf(time)
   const weather=weatherAt(time,s.x,s.z)
   const wet=(weather.rain||0)>.45||(weather.storm||0)>.55
   const dry=(weather.rain||0)<.2&&(weather.storm||0)<.25
   const eyeW=eye?kit.toWorld(eye.x,eye.z):null
   if(wasWet===false&&wet&&eyeW)qcReact(g,'rain',{x:eyeW.x,y:s.y+(eye.y||0),z:eyeW.z})
   if(wasWet&&dry){qcClearRain(s.id);wasWet=false}
   else if(wasWet===null)wasWet=wet
   else if(wet)wasWet=true
   const moved=!!(eye&&prevEye&&hypot(eye.x-prevEye.x,eye.z-prevEye.z)>.03)
   prevEye=eye?{x:eye.x,z:eye.z}:null
   const tk=g.p?.tool,tc=tk?g.p?.condition?.[tk]:undefined
   if(eyeW&&lastTool&&lastTool.k===tk&&lastTool.v>0&&tc!=null&&tc<=0)qcReact(g,'tool',{x:eyeW.x,y:s.y+(eye.y||0),z:eyeW.z})
   lastTool=tk&&tc!=null?{k:tk,v:tc}:null
   dim(env)
   // Who hears a chat does not decide when it is said.
   const turn=turnOf(s.id+'chat',time,24);if(turn!==chatTurn){chatting=chatTurn===null?0:t+2;chatTurn=turn}
   for(const boat of boats)boat.bob?.(t)

   const siteState=g.w?.province?.sites?.state
   const shot=siteState?.[s.id+'.shot']??-Infinity
   const alarmOn=time-shot<26,wary=siteShaken(s.id,g.w)
   if(shot>lastServerShot&&alarmOn){lastServerShot=shot;triggerAlarm(t,0,0,g)}

   const occupied=new Set()
   let bestWorker=null,bestWorkDist=42
   for(const [i,q] of folk.all.entries()){
    const live=g.population?.live.get(q.key)
    q.group.visible=!!live
    if(!live)continue
    const at=live.at,{held,panic,chat,first,moving,x:tx,z:tz}=at
    const pose=live.clip
    if(at.indoors&&at.building)occupied.add(at.building)
    if(g.talking===q.key&&g.mode==='dialog')g.population.hold(q.key,g.walker)
    if(chat&&first&&eye&&t<chatting&&g.mode!=='dialog'&&hypot(tx-eye.x,tz-eye.z)<11){
     chatting=0
     const wp=kit.toWorld(tx,tz)
     g.sound?.bark('folk','talk',{id:q.voice,at:{x:wp.x,y:s.y+(at.y??ground(tx,tz))+1.5,z:wp.z},rank:1,chance:.55,rest:20,turn:chatTurn})
    }

    q.o.x=tx;q.o.z=tz;q.o.y=live.y-s.y;q.o.indoors=at.indoors
    const pd=eye?hypot(q.o.x-eye.x,q.o.z-eye.z):99
    if(eye&&pd<1.15&&!q.bumped&&moved){q.bumped=true;qcShoutFrom(g,s,kit,q,'bump')}
    else if(pd>1.45)q.bumped=false
    if(g.w.province?.casualties?.[q.key]?.alarm>time)continue
    // Greet approaching player when calm (wave/hat-touch/nod + occasional voice bark).
    if(eye&&!q.o.person.quiet&&!wary&&!moving&&!panic&&!held&&!chat&&g.mode!=='dialog'){
     if(pd<8&&pd>1.6&&t>q.greetAt){
      q.greetAt=t+42+(i*5)%17
      live.hand.greet({secs:2.4,manner:mannerOf({as:q.o.as}),off:pd})
      if(pd<5.5&&t>nextGreetSound){
       nextGreetSound=t+16
       const wp=kit.toWorld(q.o.x,q.o.z)
       const from={x:wp.x,y:s.y+q.o.y+1.5,z:wp.z},bid=()=>g.sound?.bark('folk','greet',{id:q.voice,at:from,rank:1,chance:.65,rest:18})
       // What this one calls out to whoever walks by, in their own voice. Once a day is enough.
       const own=s.id==='shanty-bay'&&!s.settle.ruin?null:passingLine(q.o.person),day=Math.floor(time/2400),who=s.id+'.'+q.o.id
       if(own&&hailed.get(who)!==day&&g.sound?.say){
        hailed.set(who,day);nextGreetSound=t+24
        g.sound.say(own,{exact:!!place.roadside,voice:q.o.person.name,at:from,rank:1,wait:0,by:q.o.person.name}).then(ok=>{if(!ok&&!place.roadside){hailed.delete(who);bid()}})
       }else bid()
      }
     }
    }

    if(eye&&WORK_SOUND[pose]&&!moving&&!panic&&pd<bestWorkDist){
     bestWorkDist=pd;bestWorker={q,sound:WORK_SOUND[pose]}
    }
   }

   if(bestWorker&&t>nextWorkSound&&g.mode!=='dialog'){
    nextWorkSound=t+3.8+((s.seed+Math.floor(t))%24)*.1
    const wp=kit.toWorld(bestWorker.q.o.x,bestWorker.q.o.z)
    g.sound?.emit(bestWorker.sound,{at:{x:wp.x,y:s.y+bestWorker.q.o.y+1.1,z:wp.z},v:.65})
   }

   // Chimney smoke active when someone is home/working (or cold season in an inhabited place).
   if(plumeMesh){
    const cold=g.w?seasonAt(g.w).cold>.4:false
    const anyLit=chimneys.some(ch=>ch.stoked||(ch.always&&hour>=6&&hour<=20)||occupied.has(ch.buildingId)||(cold&&folkOf(place).some(p=>p.home===ch.buildingId)))
    plumeMesh.visible=d<220&&anyLit
   }

   // Swinging doors open smoothly as the player or a villager approaches.
   const book=g.w?.province?.sites
   for(const dr of doors){
    const key=s.id+'.'+dr.buildingId,shut=lockedDoor(book,s.id,dr.buildingId)
    // Once broken in, a door hangs open until the store opens again.
    let by=eye&&!shut&&hypot(eye.x-dr.x,eye.z-dr.z)<2.7&&eye,near=!!by||book?.shut&&book.forced?.[key]-g.w.time>40
    if(!near){
     for(const q of folk.all){
      if(q.group.visible&&hypot(q.o.x-dr.x,q.o.z-dr.z)<2.0){near=true;by=q.o;break}
     }
    }
    // It swings away from whoever comes to it, and keeps to that side until it has shut.
    if(!dr.open)dr.way=by&&(by.x-dr.x)*sin(dr.baseA)+(by.z-dr.z)*cos(dr.baseA)<0?-1:1
    dr.open=max(0,min(1,dr.open+dt*(near?3.4:-2.0)))
    dr.pivot.rotation.y=dr.baseA+dr.way*dr.dir*dr.open*PI*.52
   }

   animals.update(env)
  },
  dispose(){
   dropQc()
   animals.dispose()
   plumeMesh?.removeFromParent()
  }
 }
}
