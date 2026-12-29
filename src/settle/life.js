// Life in a settlement: villagers walking along paths between day stations,
// hand work and held tools, sheltering in storms/night, greetings, villager
// chats, gunfire reaction and memory, swinging doors, chimney smoke, domestic
// animals, night lamps, and ambient village sounds.
import {settlePeople,personAt,hourOf,buildingSpec,siteShaken} from '../../shared/settle/kit.js'
import {reactionAt} from '../../shared/citizens.js'
import {seasonAt} from '../../shared/season.js'
import {weatherAt} from '../../shared/skies.js'
import {from} from '../../shared/plan.js'
import {makeFolk} from '../folk.js'
import {given} from '../throng.js'
import {mannerOf} from '../greetings.js'
import {herd} from '../wayside.js'
import {dimmed} from '../wayKit.js'
import {makeDog} from '../dog.js'
import {penBirds} from '../penBirds.js'
import {single,has} from '../props.js'
import {burning} from '../flames.js'

const {sin,cos,PI,hypot,atan2,min,max,exp}=Math
const LIVE_BEASTS=new Set(['horse','ox','cow','sheep','goat','pig'])
const BUSY_WORK=new Set(['chop','hammer','saw','dig','reap','fiddle','lute','sing','angle'])
const WORK_SOUND={chop:'axe',hammer:'hammer',saw:'saw'}
const BEAST_SOUND={horse:'horse',cow:'moo',ox:'moo',sheep:'baa',goat:'goat',pig:'pig'}
const wrap=a=>atan2(sin(a),cos(a))

function homeDoorOf(place,person){
 if(!person?.home)return null
 const b=(place.buildings||[]).find(o=>o.id===person.home)
 if(!b)return null
 const sp=buildingSpec(b),a=b.a||0
 const door=from({x:b.x,z:b.z,a},0,sp.d/2+sp.porch+1.05)
 return {x:door.x,z:door.z,open:!!sp.open,id:b.id}
}

export function* makeSettleLife(kit,boats=[]){
 const {site:s,ground,lights,root,doors=[],chimneys=[]}=kit
 const dim=dimmed(lights)
 const place=s.settle
 const roster=(place.people||[]).map(p=>{
  const init=settlePeople(s,ground,600).find(o=>o.id===p.id)
  if(init)return {...init,tool:null}
  const mid=personAt(s,p,1200)
  return {id:p.id,name:p.name,x:mid.x,z:mid.z,y:mid.y||0,a:mid.a||0,as:'rover',turns:true,person:p,far:95,walk:true,saved:true,tool:null}
 })
 // Build villagers incrementally (one per yield) to keep approach frames smooth.
 const folkUnits=[],allFolk=[]
 for(const entry of roster){
  const u=makeFolk(kit,[entry])
  folkUnits.push(u)
  allFolk.push(...u.all)
  yield
 }
 const folk={
  all:allFolk,
  update(env){for(const u of folkUnits)u.update(env)},
  dispose(){for(const u of folkUnits)u.dispose()}
 }
 for(const [i,q] of folk.all.entries()){
  q.voice=(q.voice>=3?3:0)+i%3
  q.tools=new Map()
  q.toolNow=null
  q.lag=0
  q.greetAt=4+(i*3)%11
  q.chatWith=null
  q.chatUntil=0
  q.chatCool=10+(i*7)%17
  q.flee=null
  q.homeDoor=homeDoorOf(place,q.o.person)
 }

 // Swap held tool meshes lazily on a villager without reallocating per frame.
 function setTool(q,name){
  const want=name||null
  if(q.toolNow===want)return
  if(q.toolNow&&q.tools.has(q.toolNow))q.tools.get(q.toolNow).visible=false
  q.toolNow=want
  q.o.tool=want
  if(!want)return
  let m=q.tools.get(want)
  if(!m){
   m=given(q.group,want)
   if(m)q.tools.set(want,m)
  }
  if(m)m.visible=true
 }

 // Batch settlement chimney smoke plumes into one draw call, toggled by occupancy.
 const plumeMesh=chimneys.length?burning(chimneys.map(ch=>['smoke',ch.x,ch.y,ch.z,ch.r||.38,0])):null
 if(plumeMesh){plumeMesh.visible=false;root.add(plumeMesh)}
 yield

 const allBeasts=s.beasts||[]
 const livestock=allBeasts.filter(b=>LIVE_BEASTS.has(b.kind))
 const flockUnits=[],allFlocks=[]
 for(const bs of livestock){
  const u=herd(kit,[bs])
  flockUnits.push(u)
  allFlocks.push(...u.all)
  yield
 }
 const flocks={
  all:allFlocks,
  update(env){for(const u of flockUnits)u.update(env)},
  dispose(){for(const u of flockUnits)u.dispose()}
 }
 const hens=allBeasts.filter(b=>b.kind==='hen').slice(0,10)
 const ducks=allBeasts.filter(b=>b.kind==='duck').slice(0,10)
 const henPen=hens.length?penBirds(root,'hen'):null
 const duckPen=ducks.length?penBirds(root,'goose'):null
 const birds=[...hens,...ducks].map((o,i)=>{
  const pen=o.kind==='hen'?henPen:duckPen,seed=(i*17+s.seed)%97/97
  const q=pen.add(seed,o.kind==='duck'?.72:.92)
  root.add(q.group)
  return {o,q,pen,x:o.x,z:o.z,a:o.a||0,gx:o.x,gz:o.z,wait:2+i%5,seed}
 })
 if(birds.length)yield
 const dogList=[]
 for(const [i,o] of allBeasts.filter(b=>b.kind==='dog').entries()){
  const coat=[0x6b4728,0x3a2b20,0x9d7a4c,0x5a4a3a][(i+s.seed)%4]
  const q=makeDog({name:s.id+' dog '+i,coat,collar:[0x9a2f26,0x2f5a6a,0x4a6a3a][i%3],seed:(i*13+s.seed)%97/9.7,size:o.size||.88})
  root.add(q.group)
  dogList.push({o,q,x:o.x,z:o.z,a:o.a||0,gx:o.x,gz:o.z,wait:3+i%4,barkAt:0})
  yield
 }
 const catList=allBeasts.filter(b=>b.kind==='cat').map(o=>{
  const m=has('cat')?single('cat'):null
  if(m){m.position.set(o.x,ground(o.x,o.z),o.z);m.rotation.y=o.a||0;root.add(m)}
  return m
 })

 let lastShots=-1,lastServerShot=-1,alarm=null
 let nextGreetSound=0,nextChatCheck=3,nextChatBark=6,nextWorkSound=4,nextBirdSound=9,nextBeastSound=15

 function triggerAlarm(t,fx,fz,g){
  const fresh=!alarm||t-alarm.at>3.5
  alarm={at:t,x:fx,z:fz,until:t+26,memUntil:t+360}
  if(!fresh)return
  let best=null,bd=48
  for(const q of folk.all){
   q.chatWith=null;q.chatUntil=0
   if(!q.group.visible)continue
   const dist=hypot(q.o.x-fx,q.o.z-fz)
   if(dist<bd){bd=dist;best=q}
   q.flee={x:q.o.x,z:q.o.z,hid:false}
  }
  if(best){
   const wp=kit.toWorld(best.o.x,best.o.z)
   g.sound?.bark('folk','drawn',{id:best.voice,at:{x:wp.x,y:s.y+best.o.y+1.5,z:wp.z},rank:2,rest:6})
  }
  for(const dg of dogList){
   dg.barkAt=t+14
   const wp=kit.toWorld(dg.x,dg.z)
   g.sound?.emit('dog-bark',{at:{x:wp.x,y:s.y+ground(dg.x,dg.z)+.6,z:wp.z}})
  }
  if(birds.length){
   const b0=birds[0],wp=kit.toWorld(b0.x,b0.z)
   g.sound?.emit('squawk',{at:{x:wp.x,y:s.y+ground(b0.x,b0.z)+.4,z:wp.z}})
   for(const b of birds){
    const ang=atan2(b.x-fx,b.z-fz)+(b.seed-.5)*1.2
    b.gx=b.o.x+sin(ang)*(b.o.r||4.5);b.gz=b.o.z+cos(ang)*(b.o.r||4.5);b.wait=-1
   }
  }
 }

 return {
  update(env){
   const {t,dt,d,g,eye}=env,time=g.w?.time??t,hour=hourOf(time)
   const night=hour>=21||hour<5.5
   const weather=g.weather??weatherAt(time,s.x,s.z)
   const wet=(weather.rain||0)>.45||(weather.storm||0)>.55
   dim(env)
   for(const boat of boats)boat.bob?.(t)

   // Detect gunfire (local gun shot, server settlement shot state, or direct strike).
   const shots=g.gun?.shots??0
   if(lastShots<0)lastShots=shots
   if(shots>lastShots){
    lastShots=shots
    if(d<(s.r||45)+55&&eye)triggerAlarm(t,eye.x,eye.z,g)
   }
   const srvShot=g.w?.province?.sites?.state?.[s.id+'.shot']??-1
   if(lastServerShot<0)lastServerShot=srvShot
   if(srvShot>lastServerShot){
    lastServerShot=srvShot
    if(time-srvShot<30&&eye)triggerAlarm(t,eye.x,eye.z,g)
   }
   const alarmOn=!!(alarm&&t<alarm.until)
   const wary=!!(alarm&&t<alarm.memUntil)||siteShaken(s.id,g.w)

   // Pair up calm outdoor villagers for short neighbourly chats.
   if(!alarmOn&&!wet&&!night&&t>nextChatCheck&&d<75){
    nextChatCheck=t+2.6
    for(let i=0;i<folk.all.length;i++){
     const a=folk.all[i]
     if(!a.group.visible||a.o.speed>.1||a.o.indoors||a.chatWith||t<a.chatCool||g.talking===a.key||BUSY_WORK.has(a.o.pose))continue
     for(let j=i+1;j<folk.all.length;j++){
      const b=folk.all[j]
      if(!b.group.visible||b.o.speed>.1||b.o.indoors||b.chatWith||t<b.chatCool||g.talking===b.key||BUSY_WORK.has(b.o.pose))continue
      const gap=hypot(a.o.x-b.o.x,a.o.z-b.o.z)
      if(gap>1.1&&gap<4.4){
       const dur=13+((i*5+j*3)%6)
       a.chatWith=b;a.chatUntil=t+dur;a.chatFirst=true
       b.chatWith=a;b.chatUntil=t+dur;b.chatFirst=false
       break
      }
     }
    }
   }

   // Update villagers: schedule walk, hand work, chats, greetings, gunfire reactions.
   const occupied=new Set()
   let bestWorker=null,bestWorkDist=42
   for(const [i,q] of folk.all.entries()){
    const p=q.o.person
    if(!p)continue
    if(q.hit>t-1.4&&(!alarm||t-alarm.at>2)&&eye)triggerAlarm(t,eye.x,eye.z,g)
    const held=g.talking===q.key&&g.mode==='dialog'
    q.lag=held?q.lag+dt:max(0,q.lag-dt*.45)
    const at=personAt(s,p,time-q.lag,weather)
    if(at.building&&(at.indoors||at.hidden))occupied.add(at.building)
    const panic=g.w?reactionAt(g.w,q.key):null

    // Break active villager chat if time is up, moving, talking to player, or alarmed.
    if(q.chatWith&&(t>q.chatUntil||at.moving||at.hidden||held||alarmOn||wet)){
     const mate=q.chatWith
     q.chatWith=null;q.chatCool=t+32+(i*7)%19
     if(mate&&mate.chatWith===q){mate.chatWith=null;mate.chatCool=t+32+(i*5)%17}
    }

    // Gunfire reaction overrides schedule temporarily.
    if(alarmOn&&!at.hidden){
     const age=t-alarm.at
     const f=q.flee??={x:at.x,z:at.z,hid:false}
     const fdist=hypot(f.x-alarm.x,f.z-alarm.z)
     if(fdist<52||f.hid){
      if(age<.85){
       q.o.when=()=>true
       q.o.x=f.x;q.o.z=f.z;q.o.y=ground(f.x,f.z)
       q.o.a=atan2(alarm.x-f.x,alarm.z-f.z);q.o.speed=0;q.o.turns=false
       q.o.pose='gaze';q.o.first=false;setTool(q,null)
       q.group.position.set(q.o.x,q.o.y,q.o.z)
       continue
      }
      if(age<14){
       if(q.homeDoor&&!q.homeDoor.open&&!at.indoors){
        if(f.hid){
         occupied.add(q.homeDoor.id)
         q.o.when=()=>false;q.o.speed=0;setTool(q,null)
         continue
        }
        const dx=q.homeDoor.x-f.x,dz=q.homeDoor.z-f.z,L=hypot(dx,dz)
        if(L<.9){
         f.hid=true;occupied.add(q.homeDoor.id)
         q.o.when=()=>false;q.o.speed=0;setTool(q,null)
         continue
        }
        const step=min(L,3.1*dt)
        f.x+=dx/L*step;f.z+=dz/L*step
        q.o.when=()=>true
        q.o.x=f.x;q.o.z=f.z;q.o.y=ground(f.x,f.z)
        q.o.a=atan2(dx,dz);q.o.speed=1.4;q.o.turns=false
        q.o.pose=undefined;q.o.first=false;setTool(q,null)
        q.group.position.set(q.o.x,q.o.y,q.o.z)
        continue
       }
       q.o.when=()=>true
       q.o.x=f.x;q.o.z=f.z;q.o.y=at.elevated?(at.y??ground(f.x,f.z)):ground(f.x,f.z)
       q.o.a=atan2(alarm.x-f.x,alarm.z-f.z);q.o.speed=0;q.o.turns=false
       q.o.pose=i%2?'crouch':'surrender';q.o.first=false;setTool(q,null)
       q.group.position.set(q.o.x,q.o.y,q.o.z)
       continue
      }
      f.hid=false
      q.o.when=()=>true
      q.o.x=f.x;q.o.z=f.z;q.o.y=at.elevated?(at.y??ground(f.x,f.z)):ground(f.x,f.z)
      q.o.a=atan2(alarm.x-f.x,alarm.z-f.z);q.o.speed=0;q.o.turns=true
      q.o.pose='watch';q.o.first=false;setTool(q,null)
      q.group.position.set(q.o.x,q.o.y,q.o.z)
      continue
     }
    }else if(q.flee){
     q.flee=null
    }

    q.o.when=()=>!at.hidden
    if(at.hidden){
     q.o.speed=0;setTool(q,null)
     continue
    }

    let tx=at.x+(panic?.x||0),tz=at.z+(panic?.z||0)
    let ta=panic?.a??(at.a||0)
    let moving=!held&&!panic&&!!at.moving
    let pose=panic?.clip||(held?undefined:moving?undefined:at.pose)
    let tool=panic||held?null:at.tool
    let speed=panic?(panic.clip==='run'?1.4:panic.clip==='walk'?.74:0):(moving?.74:0)
    let first=false

    if(q.chatWith&&!held&&!panic&&!moving){
     ta=atan2(q.chatWith.o.x-tx,q.chatWith.o.z-tz)
     pose='chat';tool=null;first=q.chatFirst
     if(eye&&q.chatFirst&&t>nextChatBark&&g.mode!=='dialog'&&hypot(tx-eye.x,tz-eye.z)<11){
      nextChatBark=t+18
      const wp=kit.toWorld(tx,tz)
      g.sound?.bark('folk','talk',{id:q.voice,at:{x:wp.x,y:s.y+(at.y??ground(tx,tz))+1.5,z:wp.z},rank:1,chance:.55,rest:20})
     }
    }

    const ty=at.elevated?(at.y??ground(tx,tz)):ground(tx,tz)
    const jump=hypot(tx-q.o.x,tz-q.o.z)
    if(jump>.02&&jump<8&&!at.moving&&!panic){
     const k=1-exp(-dt*7)
     q.o.x+=(tx-q.o.x)*k;q.o.z+=(tz-q.o.z)*k;q.o.y+=(ty-q.o.y)*k
    }else{
     q.o.x=tx;q.o.z=tz;q.o.y=ty
    }
    q.o.a=ta;q.o.pose=pose;q.o.speed=speed;q.o.first=first;q.o.indoors=at.indoors
    q.o.turns=!moving&&!panic&&!q.chatWith
    const pd=eye?hypot(q.o.x-eye.x,q.o.z-eye.z):99
    setTool(q,pd<34?tool:null)
    q.free=tool||pose==='fiddle'||pose==='lute'?0:pose?1:2
    q.group.position.set(q.o.x,q.o.y,q.o.z)

    // Greet approaching player when calm (wave/hat-touch/nod + occasional voice bark).
    if(eye&&!wary&&!moving&&!panic&&!held&&!q.chatWith&&g.mode!=='dialog'){
     if(pd<8&&pd>1.6&&t>q.greetAt){
      q.greetAt=t+42+(i*5)%17
      q.hail(2.4,eye,{manner:mannerOf({as:q.o.as}),off:pd})
      if(pd<5.5&&t>nextGreetSound){
       nextGreetSound=t+16
       const wp=kit.toWorld(q.o.x,q.o.z)
       g.sound?.bark('folk','greet',{id:q.voice,at:{x:wp.x,y:s.y+q.o.y+1.5,z:wp.z},rank:1,chance:.65,rest:18})
      }
     }
    }

    if(eye&&WORK_SOUND[pose]&&!moving&&!panic&&pd<bestWorkDist){
     bestWorkDist=pd;bestWorker={q,sound:WORK_SOUND[pose]}
    }
   }
   folk.update(env)

   if(bestWorker&&t>nextWorkSound&&g.mode!=='dialog'){
    nextWorkSound=t+3.8+((s.seed+Math.floor(t))%24)*.1
    const wp=kit.toWorld(bestWorker.q.o.x,bestWorker.q.o.z)
    g.sound?.emit(bestWorker.sound,{at:{x:wp.x,y:s.y+bestWorker.q.o.y+1.1,z:wp.z},v:.65})
   }

   // Chimney smoke active when someone is home/working (or cold season in an inhabited place).
   if(plumeMesh){
    const cold=g.w?seasonAt(g.w).cold>.4:false
    const anyLit=chimneys.some(ch=>(ch.always&&hour>=6&&hour<=20)||occupied.has(ch.buildingId)||(cold&&(place.people||[]).some(p=>p.home===ch.buildingId)))
    plumeMesh.visible=d<220&&anyLit
   }

   // Swinging doors open smoothly as the player or a villager approaches.
   for(const dr of doors){
    let near=eye&&hypot(eye.x-dr.x,eye.z-dr.z)<2.7
    if(!near){
     for(const q of folk.all){
      if(q.group.visible&&hypot(q.o.x-dr.x,q.o.z-dr.z)<2.0){near=true;break}
     }
    }
    dr.open=max(0,min(1,dr.open+dt*(near?3.4:-2.0)))
    dr.pivot.rotation.y=dr.baseA-dr.dir*dr.open*PI*.52
   }

   flocks.update(env)
   if(livestock.length&&d<42&&!night&&!alarmOn&&t>nextBeastSound&&g.mode!=='dialog'){
    nextBeastSound=t+24+((s.seed+Math.floor(t))%15)
    const b=flocks.all[Math.floor(t)%flocks.all.length]
    const snd=b&&BEAST_SOUND[b.o.kind]
    if(snd){
     const wp=kit.toWorld(b.x,b.z)
     g.sound?.emit(snd,{at:{x:wp.x,y:s.y+ground(b.x,b.z)+1,z:wp.z},v:.55})
    }
   }

   if(d<110){
    const roost=night||wet
    let hi=0,di=0
    for(const b of birds){
     b.wait-=dt;let v=0
     if(!roost&&b.wait<0){
      const dx=b.gx-b.x,dz=b.gz-b.z,L=hypot(dx,dz)
      if(L<.25){
       const ang=(b.seed*19+t*.7)%6.28,rad=(b.o.r||4)*(.25+.75*((t*.17+b.seed)%1))
       b.gx=b.o.x+sin(ang)*rad;b.gz=b.o.z+cos(ang)*rad;b.wait=2.5+4*((b.seed*7+t*.1)%1)
      }else{
       v=alarmOn?1.3:.65;const want=atan2(dx,dz),off=wrap(want-b.a)
       b.a+=max(-dt*3.5,min(dt*3.5,off));b.x+=sin(b.a)*v*dt;b.z+=cos(b.a)*v*dt
      }
     }
     b.q.group.position.set(b.x,ground(b.x,b.z),b.z);b.q.group.rotation.y=b.a
     b.q.update(t,dt,v,{sit:roost?1:0,graze:!roost&&!v&&sin(t*2.4+b.seed*12)>.35?1:0,look:.3*sin(t*.7+b.seed*9)},d,b.o.kind==='hen'?hi++:di++)
    }
    henPen?.show(hi);duckPen?.show(di)
    if(birds.length&&!roost&&!alarmOn&&d<36&&t>nextBirdSound&&g.mode!=='dialog'){
     nextBirdSound=t+14+((s.seed+Math.floor(t))%11)
     const b=birds[Math.floor(t)%birds.length],wp=kit.toWorld(b.x,b.z)
     g.sound?.emit(b.o.kind==='duck'?'duck':'cluck',{at:{x:wp.x,y:s.y+ground(b.x,b.z)+.35,z:wp.z},v:.5})
    }

    for(const dg of dogList){
     dg.wait-=dt;let v=0
     const pd=eye?hypot(dg.x-eye.x,dg.z-eye.z):99
     if(alarmOn){
      const want=atan2(dg.x-alarm.x,dg.z-alarm.z)
      dg.a+=max(-dt*4,min(dt*4,wrap(want-dg.a)))
     }else if(!roost&&dg.wait<0){
      const dx=dg.gx-dg.x,dz=dg.gz-dg.z,L=hypot(dx,dz)
      if(L<.4){
       const ang=(t*.31+dg.o.x)%6.28,rad=(dg.o.r||6)*(.3+.7*((t*.11+dg.o.z)%1))
       dg.gx=dg.o.x+sin(ang)*rad;dg.gz=dg.o.z+cos(ang)*rad;dg.wait=4+6*((t*.07)%1)
      }else{
       v=1.2;const want=atan2(-dx,-dz),off=wrap(want-dg.a)
       dg.a+=max(-dt*2.4,min(dt*2.4,off));dg.x-=sin(dg.a)*v*dt;dg.z-=cos(dg.a)*v*dt
      }
     }
     if(!alarmOn&&!roost&&pd<9&&t>dg.barkAt&&g.mode!=='dialog'){
      dg.barkAt=t+24
      const wp=kit.toWorld(dg.x,dg.z)
      g.sound?.emit('dog-bark',{at:{x:wp.x,y:s.y+ground(dg.x,dg.z)+.6,z:wp.z},v:.6})
     }
     dg.q.group.position.set(dg.x,ground(dg.x,dg.z),dg.z);dg.q.group.rotation.y=dg.a
     dg.q.update(t,dt,v,{sit:(roost||!v&&dg.wait>2)&&!alarmOn?1:0,joy:!wary&&pd<14?.85:0},d)
    }
   }else{
    henPen?.show(0);duckPen?.show(0)
   }
  },
  dispose(){
   for(const q of folk.all){
    if(q.tools)for(const m of q.tools.values())m.removeFromParent()
   }
   folk.dispose();flocks.dispose()
   henPen?.dispose?.();duckPen?.dispose?.()
   for(const dg of dogList){dg.q.dispose();dg.q.group.removeFromParent()}
   for(const c of catList)c?.removeFromParent()
   plumeMesh?.removeFromParent()
  }
 }
}
