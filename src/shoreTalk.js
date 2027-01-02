// The registry owns who is present and who can be heard. This only keeps
// the place in a conversation while the listener is passing through.
import {windSeconds} from '../shared/greatBeasts.js'
import {introduction,noticed} from '../shared/peopleTalk.js'
import {readings,streetStories,ownLine,warmSpeech,speaks} from '../shared/strangers.js'
import {calendar,dayOfYear} from '../shared/season.js'
import {band} from '../shared/regard.js'
import {armedTool} from '../shared/arms.js'

const {sin,cos,hypot,abs,floor}=Math
const work={
 'water carrier':'cistern',tanner:'hide',trapper:'snare',washer:'laundry','canoe builder':'canoe',fiddler:'song',
 grinder:'forge',smith:'forge',nets:'net',fish:'net',mender:'net',baker:'oven',cook:'oven',stew:'oven',
 miner:'mine',chopper:'wood',cooper:'wood',woodcutter:'wood',joiners:'wood',whittler:'wood',
 docker:'dock',porter:'dock',porters:'dock',boatman:'dock',carter:'dock',angler:'angler',
 'watchman':'guard','stable hand':'bear',merchant:'market',vendor:'market',fruit:'market',flowers:'market'
}
function trade(p){
 if(p.who?.gate)return 'bear'
 if(p.busy&&p.role==='porter')return 'loaded'
 return work[p.scene]||work[p.craft]||work[p.role]||work[p.kind]||'rest'
}
export function topics(g,p,recent){
 const w=g.w,q=g.p,d=dayOfYear(w),season=calendar(w).season
 const occasion=d>=123&&d<128?'firstSnow':d>=40&&d<48?'breakIce':d<24||d>=139?'deepWinter':null
 return {standing:band(q.standing?.[p.people]||0),visitor:q.look?.people||'human',work:trade(p),
  local:p.place,season,occasion,recent,windSeconds:windSeconds(q),gifts:Object.keys(q.gifts||{}).filter(k=>q.gifts[k]),gear:noticed(q,false,false),waking:/^(sleep|doze|nap)$/.test(p.doing)}
}
export function streetVoices(g,each,say,blocked,remember,recent){
 let next=0,look,started=0,scene,lastJobs,news,until=0
 const used=new Map()
 function stop(){
  if(scene)g.sound?.hushGroup?.('overhear')
  scene=look=null
 }
 function update(q,t,last){
  const now=g.clock
  // Only deeds done in this session can be breaking news.
  const done=g.p.jobs?.done
  if(done&&now>=(lastJobs?.next??0)){
   const n=Object.keys(done).length
   if(lastJobs&&n>lastJobs.n){news='recent';until=now+240}
   lastJobs={n,next:now+5}
  }
  if(scene&&q&&hypot(q.x-scene.x,q.z-scene.z)>12){stop();next=now+12;return}
  if(!q||q.deck||q.swim||q.lift||g.mode!=='play'||g.talking||g.parley?.on||g.opening?.active||g.fight||
    g.p.flight||g.p.justice?.level||armedTool(g.p.tool)||g.p.tuneEnd>g.w.time||now-last<6){
   stop();return
  }
  if(now<next)return
  if(g.sound?.talking||g.sound?.captioned||g.sound?.main?.on?.length||g.sound?.street?.on?.length){
   if(scene&&now-next>4)stop()
   return
  }
  next=now+2
  const audience=[]
  let facing,nearest=4
  each(q,12,p=>{
   if(!speaks(p.people)||p.inn||p.contact||p.hold!=null||p.deck!=null||!p.at||p.officer)return
   const a=p.at,dx=a.x-q.x,dz=a.z-q.z,d=hypot(dx,dz)
   if(d>12||abs(a.y-q.y)>1.6||blocked(t,q,p,d))return
   warmSpeech(p.people)
   const c=introduction(p)
   if(!readings[c.voice]||c.child||/^(sleep|nap|doze)$/.test(p.doing))return
   const seat={p,c,d}
   audience.push(seat)
   if(d<nearest&&(d<.8||dx*sin(q.yaw)-dz*cos(q.yaw)>.988*d)){nearest=d;facing=seat}
  })
  if(!audience.length){stop();return}
  function turn({p,c},text){
   const secs=Math.max(2.5,1.1+text.length/15)
   p.turn?.(q,{secs,gesture:'nod',passing:true})
   remember(text,now)
   say(p,text,c,1,secs,undefined,'overhear')
   next=now+secs+({gral:2.4,elf:1,krell:.12}[p.people]??.55)
  }
  if(!scene){
   if(facing&&look!==facing.p.id){look=facing.p.id;started=now;return}
   if(!facing)look=null
   if(facing){
    if(now-started<3.6)return
    const key=nearest<1?'crowd':'stare'
    const text=ownLine(facing.c.voice,key,recent())
    if(text){turn(facing,text);next=now+45;look=null}
    return
   }
   const turnNo=floor(g.w.time/30),group=audience.sort((a,b)=>a.d-b.d)
   const stories=[...new Set(group.map(a=>a.p.people))].flatMap(k=>streetStories[k]||[])
   if(stories?.length&&group.length>1&&turnNo%4!==0){
    // Walk past the quiet fourth turn even when the book divides by four.
    const start=turnNo+(stories.length%4?0:floor(turnNo/stories.length))
    for(let i=0;i<stories.length;i++){
     const story=stories[(i+start)%stories.length]
     if(used.get(story)>now)continue
     const seats=story.parts.map(part=>group.find(a=>a.c.voice===part&&(a.p.scene||a.p.generated)))
     if(seats.some(a=>!a||hypot(a.p.at.x-seats[0].p.at.x,a.p.at.z-seats[0].p.at.z)>3.8))continue
     scene={story,ids:seats.map(a=>a.p.id),i:0,x:seats[0].p.at.x,z:seats[0].p.at.z}
     used.set(story,now+1200)
     break
    }
   }
   if(!scene){
    const a=group[0],key=trade(a.p)
    if(a.d>8)return
    const text=ownLine(a.c.voice,key,recent())
    if(text){turn(a,text);next=now+30+turnNo%19}
    return
   }
  }
  const {ids,story,i}=scene
  const seats=ids.map(id=>audience.find(a=>a.p.id===id))
  if(seats.some((a,j)=>!a||a.c.voice!==story.parts[j]||hypot(a.p.at.x-seats[0].p.at.x,a.p.at.z-seats[0].p.at.z)>4.5)){
   stop();next=now+12;return
  }
  turn(seats[i%ids.length],story.lines[i])
  if(++scene.i===story.lines.length){scene=null;next+=30}
 }
 return {update,stop,news:()=>g.clock<until?news:null}
}
