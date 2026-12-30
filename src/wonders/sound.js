import {companies,companyAt} from '../../shared/wayfarers.js'
import {sites,toWorld} from '../../shared/sites.js'
import {oddThings,available} from '../../shared/wonders.js'
import {rate} from './voices.js'

const {hypot,min,max,ceil}=Math
const places=sites.filter(s=>oddThings.has(s.id)).map(s=>({
 s,prop:s.settle?.props?.find(p=>p.custom),dance:s.marks.find(o=>o.doing?.do==='dance')?.doing
}))
const carry=new Set(['steeple','fog','steam','organ','band','solo','circus','camp','house','race','post','moose'])
// Count the metres of crown between the instrument and the listener.
// Across a bay the same bell carries much further.
export function cover(chart,a,b,d){
 if(!chart?.country||d<18)return 0
 const n=min(10,ceil(d/35))
 let wood=0
 for(let i=0;i<n;i++){
  const u=(i+.5)/n,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u
  const h=chart.fast(x,z)
  if(h<=0)continue
  const {shut,tall}=chart.country.forest(x,z)
  if(h+tall>a.y+(b.y-a.y)*u)wood+=shut
 }
 return min(1,wood/n*d/155)
}

// Enter a roll where it has got to on the lake clock. A sailor coming
// round the point hears the same bar as somebody already on the pier.
export function playRoll(sound,voice,at,r,time,pcm){
 const c=sound.ctx,buffer=c.createBuffer(1,pcm.length,rate)
 buffer.copyToChannel(pcm,0)
 const player=c.createBufferSource(),level=c.createGain()
 player.buffer=buffer
 player.loop=true
 player.connect(level)
 level.gain.value=0
 const place=sound.place(level,at,{r,air:.13,near:false})
 player.onended=()=>{player.disconnect();place.drop()}
 player.start(c.currentTime,((time%buffer.duration)+buffer.duration)%buffer.duration)
 return {
  voice,
  move(p,wood){
   place.at=p
   place.shut=18000/(1+15*wood)
   place.gain=-1
   sound.follow(place)
   level.gain.setTargetAtTime(1-.55*wood,c.currentTime,.085)
  },
  close(){
   level.gain.setTargetAtTime(0,c.currentTime,.04)
   player.stop(c.currentTime+.22)
  }
 }
}

export function wonderSounds(g){
 // Keep the arithmetic off the frame that brings the fair into view.
 const live=new Map(),ready=new Map(),pending=new Set()
 let next=0,worker
 function prepare(voice){
  if(pending.has(voice))return
  if(!worker){
   worker=new Worker(new URL('./roll.worker.js',import.meta.url),{type:'module'})
   worker.onmessage=({data:{voice,pcm}})=>{
    pending.delete(voice)
    ready.set(voice,pcm)
    if(ready.size>4)ready.delete(ready.keys().next().value)
    if(!pending.size){worker.terminate();worker=null}
   }
  }
  pending.add(voice)
  worker.postMessage(voice)
 }
 return ()=>{
  const sound=g.sound,c=sound?.ctx,ear=sound?.ear
  if(!ear||!sound.master||c.state!=='running'||c.currentTime<next)return
  next=c.currentTime+.26
  const w=g.w,near=[]
  function add(id,at,voice,view=390){
   // Give the sound a head start on the silhouette. A few large
   // islands have a second, very distant outline on the horizon.
   const r=max(carry.has(voice)?1100:760,min(3000,view*1.9)),d=hypot(at.x-ear.x,at.z-ear.z)
   if(d>=r)return
   const phase=voice==='solo'?at.age:w.time
   near.push({id,voice,r,d,phase,at:{x:at.x,y:(at.y||0)+1.6,z:at.z}})
  }
  if(!sound.options.mute&&!g.walker?.cave){
   for(const {s,prop,dance} of places){
    if(s.gone)continue
    let {voice}=oddThings.get(s.id)
    if(voice==='goose'&&w.time-w.province?.sites?.state?.[s.id+'.bar']<15)continue
    if(s.id==='pine-ballroom'&&(!dance||!available(dance,s,w)))voice='wind'
    const at=s.drift?s.drift(w.time,w):prop?{...toWorld(s,prop.x,prop.z),y:voice==='steeple'?6:s.y}:s
    add(s.id,at,voice,s.view)
   }
   for(const id of companies){
    const o=companyAt(id,w)
    if(o.packet)continue
    let {voice}=oddThings.get('road.'+id)
    if(id==='band')voice=o.solo?'solo':o.playing?'band':'water'
    if(id==='circus'&&o.rig)voice='camp'
    add('road.'+id,o,voice)
   }
  }
  near.sort((a,b)=>a.d/min(1100,a.r)-b.d/min(1100,b.r))
  const heard=near.slice(0,2)
  for(const [id,player] of live)if(!heard.some(v=>v.id===id&&v.voice===player.voice)){
   player.close()
   live.delete(id)
  }
  for(const {id,voice,at,r,d,phase} of heard){
   if(!live.has(id)){
    if(!ready.has(voice)){prepare(voice);continue}
    live.set(id,playRoll(sound,voice,at,r,phase,ready.get(voice)))
   }
   live.get(id).move(at,cover(g.shore,ear,at,d))
  }
 }
}
