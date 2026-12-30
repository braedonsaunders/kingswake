// Life in a settlement: villagers walking along paths between day stations,
// hand work and held tools, sheltering in storms/night, greetings, villager
// chats, gunfire reaction and memory, swinging doors, chimney smoke, domestic
// animals, night lamps, a running village child, and ambient village sounds.
import {settlePeople,roleOf,personAt,hourOf,siteShaken} from '../../shared/settle/kit.js'
import {toLocal,toWorld,siteFloor} from '../../shared/sites.js'
import {waltzPose} from '../wonders/motion.js'
import {cecilTubPos,handcarRiderLocal,sawRiderLocal,diveRiderLocal} from '../../shared/pair.js'
import {lockedDoor} from '../../shared/swing.js'
import {villagePoses,villageChildSpec,villageChildAt} from '../../shared/villager.js'
import {grazeAt} from '../../shared/paddock.js'
import {seasonAt} from '../../shared/season.js'
import {weatherAt} from '../../shared/skies.js'
import {makeFolk} from '../folk.js'
import {given} from '../throng.js'
import {mannerOf} from '../greetings.js'
import {turnOf} from '../sameEar.js'
import {herd} from '../wayside.js'
import {dimmed} from '../wayKit.js'
import {makeDog} from '../dog.js'
import {penBirds} from '../penBirds.js'
import {single,has} from '../props.js'
import {burning} from '../flames.js'
import {registerQcSite,qcShoutFrom,qcReact,qcClearRain} from '../quebecLife.js'

const {sin,PI,hypot,min,max}=Math
const LIVE_BEASTS=new Set(['horse','ox','cow','sheep','goat','pig'])
const WORK_SOUND={chop:'axe',hammer:'hammer',saw:'saw'}
const BEAST_SOUND={horse:'horse',cow:'moo',ox:'moo',sheep:'baa',goat:'goat',pig:'pig'}
// The day on which each of them last called out, also when the village has been put away in between.
const hailed=new Map()

export function* makeSettleLife(kit,boats=[]){
 const {site:s,ground,lights,root,doors=[],chimneys=[]}=kit
 const dim=dimmed(lights)
 const place=s.settle
 const day=settlePeople(s,ground,600)
 const roster=(place.people||[]).map(p=>{
  const init=day.find(o=>o.id===p.id)
  if(init)return {...init,tool:null}
  const mid=personAt(s,p,1200)
  return {id:p.id,name:p.name,x:mid.x,z:mid.z,y:mid.y||0,a:mid.a||0,as:roleOf(p),turns:true,person:p,far:95,walk:true,saved:true,tool:null}
 })
 // Build villagers incrementally (one per yield) to keep approach frames smooth.
 const folkUnits=[],allFolk=[]
 for(const entry of roster){
  const u=makeFolk(kit,[entry])
  folkUnits.push(u)
  allFolk.push(...u.all)
  yield
 }
 // Add one playful village child driven purely by lake time in shared/villager.js.
 const kidSpec=villageChildSpec(s)
 let child=null,childUnit=null
 if(kidSpec){
  const init=villageChildAt(s,{time:600})
  const childEntry={
   id:kidSpec.id,name:kidSpec.name,kid:true,
   x:init.x,z:init.z,y:ground(init.x,init.z),a:init.a,
   as:kidSpec.as,size:kidSpec.size,dye:kidSpec.dye,
   turns:false,far:90,walk:true
  }
  childUnit=makeFolk(kit,[childEntry])
  child={spec:kidSpec,q:childUnit.all[0]}
  yield
 }
 const folk={
  all:allFolk,
  update(env){for(const u of folkUnits)u.update(env);childUnit?.update(env)},
  dispose(){for(const u of folkUnits)u.dispose();childUnit?.dispose()}
 }
 for(const [i,q] of folk.all.entries()){
  q.voice=(q.voice>=3?3:0)+i%3
  q.tools=new Map()
  q.toolNow=null
  q.greetAt=4+(i*3)%11
 }

 // Swap held tool meshes lazily on a villager without reallocating per frame.
 function setTool(q,name){
  const want=name||null
  if(q.toolNow===want)return
  if(q.toolNow&&q.tools.has(q.toolNow))q.tools.get(q.toolNow).visible=false
  if(q.bow)q.bow.visible=want==='fiddle'
  if(want==='fiddle'&&!q.bow)q.bow=given(q.group,'fiddlebow')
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
 const plumeMesh=chimneys.length?burning(chimneys.map(ch=>['smoke',ch.x,ch.y,ch.z,ch.r||.38,ch.stoked?.06:0])):null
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
  return {o,q,pen,x:o.x,z:o.z,a:o.a||0,seed}
 })
 if(birds.length)yield
 const dogList=[]
 for(const [i,o] of allBeasts.filter(b=>b.kind==='dog').entries()){
  const coat=[0x6b4728,0x3a2b20,0x9d7a4c,0x5a4a3a][(i+s.seed)%4]
  const q=makeDog({name:s.id+' dog '+i,coat,collar:[0x9a2f26,0x2f5a6a,0x4a6a3a][i%3],seed:(i*13+s.seed)%97/9.7,size:o.size||.88})
  root.add(q.group)
  dogList.push({o,q,x:o.x,z:o.z,a:o.a||0,seed:o.x+i*7,barkAt:0})
  yield
 }
 const catList=allBeasts.filter(b=>b.kind==='cat').map(o=>{
  const m=has('cat')?single('cat'):null
  if(m){m.position.set(o.x,ground(o.x,o.z),o.z);m.rotation.y=o.a||0;root.add(m)}
  return m
 })

 const dropQc=registerQcSite({site:s,folk,kit})
 let lastServerShot=-1,wasWet=null,prevEye=null,lastTool=null
 let nextGreetSound=0,chatTurn=null,chatting=0,nextWorkSound=4,nextBirdSound=9,nextBeastSound=15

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
  for(const dg of dogList){
   dg.barkAt=t+14
   const wp=kit.toWorld(dg.x,dg.z)
   g.sound?.emit('dog-bark',{at:{x:wp.x,y:s.y+ground(dg.x,dg.z)+.6,z:wp.z}})
  }
  if(birds.length){
   const b0=birds[0],wp=kit.toWorld(b0.x,b0.z)
   g.sound?.emit('squawk',{at:{x:wp.x,y:s.y+ground(b0.x,b0.z)+.4,z:wp.z}})
  }
 }

 return {
  update(env){
   const {t,dt,d,g,eye}=env,time=g.w?.time??t,hour=hourOf(time)
   const night=hour>=21||hour<5.5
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

   const poses=villagePoses(s,g.w||{time})
   const everyone=[g.p,...(g.players||[])]
   const soloTrack=everyone.find(pl=>pl?.doing?.track?.site===s.id&&pl.doing.track.solo)?.doing.track
   const soloMark=soloTrack&&s.marks.find(m=>m.id===soloTrack.mark)
   const regattaHeat=s.id==='bathtub-regatta'?siteState?.['bathtub-regatta.heat']:null
   const regattaWait=s.id==='bathtub-regatta'&&everyone.some(pl=>pl?.pair?.s===s.id&&pl.pair.u>time)
   const regattaTo=s.id==='bathtub-regatta'?s.marks.find(m=>m.doing?.do==='race')?.doing?.to:null
   const tubPos=s.id==='bathtub-regatta'?cecilTubPos(regattaHeat,time,regattaTo):null
   const heatAge=regattaHeat?time-regattaHeat.start:-1
   const cecilRacing=!!tubPos?.racing
   const winnieStarting=regattaWait||(heatAge>=0&&heatAge<5)
   const occupied=new Set()
   let bestWorker=null,bestWorkDist=42
   for(const [i,q] of folk.all.entries()){
    const p=q.o.person
    if(!p)continue
    if(g.talking===q.key&&g.mode==='dialog'&&!(q.called>time)){
     g.report('justice',{op:'greet',key:q.key});q.called=time+3.5
    }
    const at=poses.get(p.id),{held,panic,chat,first}=at
    if(at.building&&(at.indoors||at.hidden))occupied.add(at.building)
    const dancing=soloTrack?.solo===p.id&&soloMark?.doing?.do==='dance'?soloMark.doing:null
    const witnessing=soloTrack?.solo===p.id&&soloMark?.doing?.pair?.kind==='witness'
    const duetting=soloTrack?.solo===p.id&&soloMark?.doing?.pair?.kind==='duet'
    const signalling=soloTrack?.solo===p.id&&soloMark?.doing?.pair?.kind==='signal'
    const handcarRide=soloTrack?.solo===p.id&&soloMark?.doing?.pair?.kind==='handcar'
    const sawing=soloTrack?.solo===p.id&&soloMark?.doing?.pair?.kind==='saw'
    const diving=soloTrack?.solo===p.id&&soloMark?.doing?.pair?.kind==='dive'
    const paceBoat=(cecilRacing||regattaWait)&&p.id==='cecil'
    const wavingStart=winnieStarting&&p.id==='winnie'
    q.o.when=()=>dancing||witnessing||duetting||signalling||handcarRide||sawing||diving||paceBoat||wavingStart||!at.hidden
    if(dancing){
     const w=waltzPose(s,dancing,soloTrack,time,1),loc=toLocal(s,w.x,w.z)
     const baseX=at.hidden?loc.x:at.x,baseZ=at.hidden?loc.z:at.z,baseY=at.hidden?w.y-s.y:(at.elevated?(at.y??ground(at.x,at.z)):ground(at.x,at.z))
     const k=w.k
     q.o.x=baseX+(loc.x-baseX)*k;q.o.z=baseZ+(loc.z-baseZ)*k;q.o.y=baseY+((w.y-s.y)-baseY)*k
     q.o.a=PI-w.yaw-(s.yaw||0);q.o.pose='waltz';q.o.role=1;q.o.time=time;q.o.speed=0;q.o.first=false;q.o.indoors=false;q.o.turns=false
     setTool(q,null);q.free=1;q.group.position.set(q.o.x,q.o.y,q.o.z)
     continue
    }
    if(witnessing){
     q.o.x=-2.2;q.o.z=2.1;q.o.y=ground(-2.2,2.1)
     q.o.a=Math.atan2(2.2,-1.3);q.o.pose='witness';q.o.role=1;q.o.speed=0;q.o.first=false;q.o.indoors=false;q.o.turns=false
     setTool(q,null);q.free=1;q.group.position.set(q.o.x,q.o.y,q.o.z)
     continue
    }
    if(duetting){
     q.o.x=4.2;q.o.z=2.0;q.o.y=ground(4.2,2.0)
     q.o.a=Math.atan2(-4.2,-1.4);q.o.pose='duet';q.o.role=1;q.o.speed=0;q.o.first=false;q.o.indoors=false;q.o.turns=false
     setTool(q,null);q.free=1;q.group.position.set(q.o.x,q.o.y,q.o.z)
     continue
    }
    if(signalling){
     q.o.x=3.4;q.o.z=6.2;q.o.y=ground(3.4,6.2)
     q.o.a=Math.atan2(0,1);q.o.pose='signal';q.o.role=1;q.o.speed=0;q.o.first=false;q.o.indoors=false;q.o.turns=false
     setTool(q,null);q.free=1;q.group.position.set(q.o.x,q.o.y,q.o.z)
     continue
    }
    if(handcarRide){
     const hc=handcarRiderLocal(siteState?.[s.id+'.car'],time,1)
     q.o.x=hc.x;q.o.z=hc.z;q.o.y=ground(0,0)+hc.y
     q.o.a=PI;q.o.pose='handcar';q.o.role=1;q.o.beam=hc.beam;q.o.brake=hc.brake;q.o.speed=0;q.o.first=false;q.o.indoors=false;q.o.turns=false
     setTool(q,null);q.free=1;q.group.position.set(q.o.x,q.o.y,q.o.z)
     continue
    }
    if(sawing){
     const sw=sawRiderLocal(siteState?.[s.id+'.saw'],time,1)
     q.o.x=sw.x;q.o.z=sw.z;q.o.y=ground(sw.x,sw.z)
     q.o.a=-PI/2;q.o.pose='saw';q.o.role=1;q.o.sawX=sw.sawX;q.o.cut=sw.cut;q.o.speed=0;q.o.first=false;q.o.indoors=false;q.o.turns=false
     setTool(q,null);q.free=1;q.group.position.set(q.o.x,q.o.y,q.o.z)
     continue
    }
    if(diving){
     const dv=diveRiderLocal(siteState?.[s.id+'.dive'],time,1)
     q.o.x=dv.x;q.o.z=dv.z;q.o.y=ground(dv.x,dv.z)
     q.o.a=PI;q.o.pose='work';q.o.speed=0;q.o.first=false;q.o.indoors=false;q.o.turns=false
     setTool(q,null);q.free=1;q.group.position.set(q.o.x,q.o.y,q.o.z)
     continue
    }
    if(paceBoat){
     q.o.x=tubPos.x;q.o.z=tubPos.z;q.o.y=-s.y-.14+.05*sin(time*2.4)
     // Oarsmen sit facing the stern so the rower sees Cecil’s face, cap, and bailer.
     q.o.a=tubPos.yaw+PI;q.o.pose=cecilRacing?'bail':'sit';q.o.sits=.44;q.o.bailing=tubPos.bailing;q.o.speed=0;q.o.first=false;q.o.indoors=false;q.o.turns=false
     setTool(q,null);q.free=1;q.group.position.set(q.o.x,q.o.y,q.o.z)
     continue
    }
    if(wavingStart){
     const wj=toWorld(s,0,21.2),wy=siteFloor(wj.x,wj.z,s.y+6)
     q.o.x=0;q.o.z=21.2;q.o.y=wy>-1e8?wy-s.y:ground(0,21.2)
     q.o.a=.65;q.o.pose='cheer';q.o.speed=0;q.o.first=false;q.o.indoors=false;q.o.turns=false
     setTool(q,null);q.free=1;q.group.position.set(q.o.x,q.o.y,q.o.z)
     continue
    }
    if(at.hidden){
     q.o.speed=0;setTool(q,null)
     continue
    }

    const tx=at.x,tz=at.z,moving=at.moving
    const ta=at.a||0,pose=moving?undefined:at.pose,tool=at.tool
    const speed=moving?panic?1.4:.74:0

    if(chat&&first&&eye&&t<chatting&&g.mode!=='dialog'&&hypot(tx-eye.x,tz-eye.z)<11){
     chatting=0
     const wp=kit.toWorld(tx,tz)
     g.sound?.bark('folk','talk',{id:q.voice,at:{x:wp.x,y:s.y+(at.y??ground(tx,tz))+1.5,z:wp.z},rank:1,chance:.55,rest:20,turn:chatTurn})
    }

    const ty=at.elevated?(at.y??ground(tx,tz)):ground(tx,tz)
    q.o.x=tx;q.o.z=tz;q.o.y=ty
    q.o.a=ta;q.o.pose=pose;q.o.act=moving||panic||chat||held?null:at.act||null;q.o.speed=speed;q.o.first=!!first;q.o.indoors=at.indoors
    q.o.sits=at.seated?.5:0
    q.o.turns=!moving&&!panic&&!chat
    const pd=eye?hypot(q.o.x-eye.x,q.o.z-eye.z):99
    if(eye&&pd<1.15&&!q.bumped&&moved){q.bumped=true;qcShoutFrom(g,s,kit,q,'bump')}
    else if(pd>1.45)q.bumped=false
    setTool(q,pd<34?tool:null)
    q.free=tool||pose==='fiddle'||pose==='lute'||pose==='accordion'?0:pose?1:2
    q.group.position.set(q.o.x,q.o.y,q.o.z)

    // Greet approaching player when calm (wave/hat-touch/nod + occasional voice bark).
    if(eye&&!wary&&!moving&&!panic&&!held&&!chat&&g.mode!=='dialog'){
     if(pd<8&&pd>1.6&&t>q.greetAt){
      q.greetAt=t+42+(i*5)%17
      q.hail(2.4,eye,{manner:mannerOf({as:q.o.as}),off:pd})
      if(pd<5.5&&t>nextGreetSound){
       nextGreetSound=t+16
       const wp=kit.toWorld(q.o.x,q.o.z)
       const from={x:wp.x,y:s.y+q.o.y+1.5,z:wp.z},bid=()=>g.sound?.bark('folk','greet',{id:q.voice,at:from,rank:1,chance:.65,rest:18})
       // What this one calls out to whoever walks by, in their own voice. Once a day is enough.
       const own=q.o.person.lines?.hello?.[1],day=Math.floor(time/2400),who=s.id+'.'+q.o.id
       if(own&&hailed.get(who)!==day&&g.sound?.say){
        hailed.set(who,day);nextGreetSound=t+24
        g.sound.say(own,{voice:q.o.person.name,at:from,rank:1,wait:0,by:q.o.person.name}).then(ok=>{if(!ok){hailed.delete(who);bid()}})
       }else bid()
      }
     }
    }

    if(eye&&WORK_SOUND[pose]&&!moving&&!panic&&pd<bestWorkDist){
     bestWorkDist=pd;bestWorker={q,sound:WORK_SOUND[pose]}
    }
   }

   // Running village child from shared/villager.js (pure lake time + shared shot state).
   if(child){
    const ca=villageChildAt(s,g.w||{time})
    const cq=child.q
    cq.o.when=()=>!!ca&&!ca.hidden
    if(ca&&!ca.hidden){
     cq.o.x=ca.x;cq.o.z=ca.z;cq.o.y=ground(ca.x,ca.z)
     cq.o.a=ca.a;cq.o.speed=ca.speed;cq.o.pose=ca.pose;cq.o.turns=false
     cq.group.position.set(cq.o.x,cq.o.y,cq.o.z)
    }
    if(ca?.building&&ca.hidden)occupied.add(ca.building)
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
    const anyLit=chimneys.some(ch=>ch.stoked||(ch.always&&hour>=6&&hour<=20)||occupied.has(ch.buildingId)||(cold&&(place.people||[]).some(p=>p.home===ch.buildingId)))
    plumeMesh.visible=d<220&&anyLit
   }

   // Swinging doors open smoothly as the player or a villager approaches.
   const book=g.w?.province?.sites
   for(const dr of doors){
    const key=s.id+'.'+dr.buildingId,shut=lockedDoor(book,s.id,dr.buildingId)
    // Once broken in, a door hangs open until the store opens again.
    let near=eye&&!shut&&hypot(eye.x-dr.x,eye.z-dr.z)<2.7||book?.shut&&book.forced?.[key]-g.w.time>40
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
     Object.assign(b,grazeAt(b.o,b.seed,time,.65,b.o.r||4,5))
     const v=b.v
     b.q.group.position.set(b.x,ground(b.x,b.z),b.z);b.q.group.rotation.y=b.a+PI
     b.q.update(time,dt,v,{sit:roost&&!v?1:0,graze:!roost&&!v&&sin(time*2.4+b.seed*12)>.35?1:0,look:.3*sin(time*.7+b.seed*9)},d,b.o.kind==='hen'?hi++:di++)
    }
    henPen?.show(hi);duckPen?.show(di)
    if(birds.length&&!roost&&!alarmOn&&d<36&&t>nextBirdSound&&g.mode!=='dialog'){
     nextBirdSound=t+14+((s.seed+Math.floor(t))%11)
     const b=birds[Math.floor(t)%birds.length],wp=kit.toWorld(b.x,b.z)
     g.sound?.emit(b.o.kind==='duck'?'duck':'cluck',{at:{x:wp.x,y:s.y+ground(b.x,b.z)+.35,z:wp.z},v:.5})
    }

    for(const dg of dogList){
     Object.assign(dg,grazeAt(dg.o,dg.seed,time,1.2,dg.o.r||6,6))
     const v=dg.v,pd=eye?hypot(dg.x-eye.x,dg.z-eye.z):99
     if(!alarmOn&&!roost&&pd<9&&t>dg.barkAt&&g.mode!=='dialog'){
      dg.barkAt=t+24
      const wp=kit.toWorld(dg.x,dg.z)
      g.sound?.emit('dog-bark',{at:{x:wp.x,y:s.y+ground(dg.x,dg.z)+.6,z:wp.z},v:.6})
     }
     dg.q.group.position.set(dg.x,ground(dg.x,dg.z),dg.z);dg.q.group.rotation.y=dg.a
     dg.q.update(time,dt,v,{sit:(!v)&&!alarmOn?1:0,joy:!wary&&pd<14?.85:0},d)
    }
   }else{
    henPen?.show(0);duckPen?.show(0)
   }
  },
  dispose(){
   dropQc()
   for(const q of folk.all){
    q.bow?.removeFromParent()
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
