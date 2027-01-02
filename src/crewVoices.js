import {crewPeople} from '../shared/watchPeople.js'
import {readings,warmSpeech} from '../shared/strangers.js'
import {lineKey} from './soundbank.js'
import {crewCalls,crewCast,crewKey,muster} from '../shared/crewCalls.js'
import {hulls} from '../shared/navy.js'
import {lineOf,turnOf} from './sameEar.js'

const watches=new Set(['bosun','gunner','topman'])
const talk=new Set(['chat','spoon','murmur','dry','rich'])
const {min,floor,hypot,cos,sin}=Math

// A pair takes one place in the speaking order. Don't let a late download
// answer a question that's been interrupted by a broadside or a story.
export class CrewVoices{
 constructor(sound){
  this.sound=sound
  this.heard=new Map()
  this.spots=crewCast.map(()=>({away:true}))
 }
 deck(s,watch,o,folk){
  if(this.ship?.id!==s.id)return
  const c=cos(s.yaw),r=sin(s.yaw)
  for(let i=0;i<this.spots.length;i++){
   const p=this.spots[i],q=watch[i]
   p.away=!q||q.hidden||q.job==='sleep'||q.job==='nap'
   p.speak=p.away?null:folk?.[i]?.speak
   if(!q)continue
   p.x=s.x+q.x*c-q.z*r;p.z=s.z+q.z*c+q.x*r;p.y=q.y+1.45
  }
  if(o.fight||o.won||o.swimmer!=null)this.hush()
 }
 hush(){
  this.busy=true
  if(this.response?.chat)this.response=null
  if(this.item?.chat&&!this.item.over)this.sound.stop(this.item)
 }
 watch(g){
  const p=g?.p,q=p?.ship,was=this.last,t=g?.w?.time
  const near=q&&p.travel&&hypot(p.travel.x-q.x,p.travel.z-q.z)<(hulls[q.hull]?.L||12)*.7+4
  const swim=near&&p.travel.swim,aboard=q&&(q.active&&!p.travel||near&&p.travel.aboard)
  const same=q&&was?.id===q.id
  // The money may have changed hands ashore. Compare against what the
  // captain carried off the ship, even after a long walk through town.
  if(!aboard&&same&&was.aboard)this.purse={id:q.id,gold:was.gold}
  if(!aboard){
   if(same&&was.aboard&&(q.lost||swim)){
    this.play(q.lost?'lost':'overboard',{rank:3})
   }else if(this.ship&&(!same||!near&&!q.lost))this.leave()
   if(same)was.aboard=false
   if(!p)this.purse=null
   return
  }
  if(!same&&this.ship)this.leave()
  const s=this.sound,events=g.w.fleet?.events,enemies=g.w.fleet?.enemies
  this.ship=q
  this.time=t
  this.storm=g.weather?.storm||0
  this.busy=false
  const battle=q.fire||q.flood||q.board||q.lock||q.order==='gun'||t-q.hitAt<9||this.storm>.55||
   enemies?.some(e=>!e.merchant&&e.hp>0&&hypot(e.x-q.x,e.z-q.z)<700)
  if(battle||g.opening?.quiet||g.parley?.on||s.talking)this.hush()
  if(this.response&&performance.now()>=this.response.when){
   const {text,rank,until,chat,spot}=this.response
   this.response=null
   if(!s.talking&&!g.parley?.on&&performance.now()<until&&(!chat||!this.busy&&!spot.away))s.written(text,{rank})
  }
  const turn=turnOf('chatter'+q.id,t,95),night=g.day<.3
  const left=g.players?.some(a=>a.id!==p.id&&a.ship?.id===q.id&&a.travel&&!a.travel.aboard&&
   !a.travel.deck&&hypot(a.travel.x-q.x,a.travel.z-q.z)>18)
  const n=this.last={id:q.id,aboard,turn,left,crew:q.crew,fire:q.fire,flood:q.flood,order:q.order,sail:q.sail,
   lost:q.lost||q.hp<=0,mast:q.mastAt,seq:events?.at(-1)?.n||0,gold:p.gold}
  if(this.purse?.id===q.id&&p.gold>=this.purse.gold+30||same&&p.gold>=was.gold+30)this.rich=true
  this.purse=null
  if(this.rich&&q.anchor&&!this.busy&&this.spots.some(p=>!p.away&&p.x!=null)){this.rich=false;this.play('rich')}
  if(!same||was.lost||!was.aboard)return
  if(n.lost){this.play('lost',{rank:4});return}
  if(n.mast!=null&&was.mast==null)this.play('mast',{rank:3})
  if(n.fire&&!was.fire&&!g.helm)this.play('fire',{rank:3})
  if(!n.fire&&was.fire)this.play('fireout')
  if(n.flood&&!was.flood)this.play('below',{rank:3})
  if(n.crew<was.crew&&t-q.hitAt<3)this.play('wound')
  if(n.order==='pump'&&was.order!=='pump'&&(q.flood||q.fire))this.play('pump')
  if(left&&!was.left&&!q.anchor)this.play('behind',{rank:3})
  if(n.seq>was.seq&&events.some(e=>e.n>was.seq&&e.id===q.id&&e.kind==='impact'&&e.material==='pier'&&e.hard>2))this.play('pier')
  if(n.sail!==was.sail&&!q.anchor){
   // The bell covers changes of speed. "Ahead" is only for starting.
   if(hulls[q.hull]?.steam){
    if(!n.sail||!was.sail)this.play(n.sail?'steam':'stop')
   }
   else if(!hulls[q.hull]?.oared&&n.sail===1&&!was.sail)this.play('make')
  }
  if(!q.winterCamp&&n.turn!==was.turn&&!this.busy)this.play(night?'murmur':'chat',{turn})
 }
 leave(){
  if(this.item)this.sound.stop(this.item)
  this.response=this.item=this.ship=this.last=null
  this.rich=false
  // A fading voice still has a live panner for a quarter second.
  // Leave it at its last position, even if we board another ship.
  this.spots=crewCast.map(()=>({away:true}))
 }
 aboard(kind){return !!this.ship&&watches.has(kind)}
 // Old voice banks still have the single calls at the wheel.
 redirect(kind,event,opts){
  if(!this.aboard(kind)||opts.single)return false
  const people=crewPeople(this.ship)
  if(event===crewKey('enemy',0)&&muster(people))event='enemy'
  if(kind==='topman'&&muster(people)&&people!=='orc'&&(event==='fog'||event==='lights')){
   this.play(event,opts)
   return true
  }
  if(!Object.hasOwn(crewCalls,event))return false
  this.play(event,opts,()=>this.sound.bark(kind,event,{...opts,single:true}))
  return true
 }
 // The lookout still has single recordings for fog and the northern
 // lights. A repeated crossing of the fog bank is not a new audience.
 single(item){
  const c=item.clips[0],p=this.spots[crewCast.indexOf(c.who)]
  c.at=p&&!p.away?p:item.at||this.ship
  return this.offer(item,c.file)
 }
 offer(item,key){
  if(this.heard.get(key)>performance.now()-1200000)return false
  item.crew=true
  item.done=()=>{if(this.item===item)this.item=null}
  if(!this.sound.offer(this.sound.street,item))return false
  this.item=item
  this.heard.set(key,performance.now())
  return true
 }
 remark(line){
  const day=floor(this.time/2400)%4,spoon=crewCalls.spoon[day]
  if(!this.ship||!this.sound.master||!spoon)return false
  const dry=crewCalls.dry[0][1].endsWith(line)
  if(dry||spoon[1].endsWith(line))this.play(dry?'dry':'spoon',{take:day})
  return !!muster(crewPeople(this.ship))||!!this.sound.voiceList?.barks?.bosun?.[crewKey('spoon',0)]
 }
 async play(event,opts={},fallback){
  const s=this.sound,q=this.ship,chat=talk.has(event),rank=opts.rank??(chat?1:2)
  const people=crewPeople(q),roster=muster(people)
  if(!q||!s.master&&!roster||s.talking||chat&&this.busy||s.game?.opening?.quiet)return
  const lookout=event==='fog'||event==='lights'
  const pairs=crewCalls[event],asked=performance.now(),turn=opts.turn??floor(this.time),quiet=event==='murmur'
  // One exchange per signal on the newer watches. Use the same
  // cooldown key for every day of the spoon rotation.
  const single=roster&&people!=='orc'
  const start=lookout?opts.take??0:single?0:event==='spoon'?opts.take:lineOf(q.id,event,turn,pairs.length)
  let roles,key
  for(let j=0;j<(single||event==='spoon'?1:pairs.length);j++){
   const i=lookout?start:(start+j)%pairs.length
   const slots=lookout?[q.crew>=4?3:0]:[...pairs[i][0]].map(Number)
   if(slots.some(k=>k>=min(q.crew,hulls[q.hull]?.hands||0)))continue
   if(chat&&slots.some(k=>this.spots[k].away))continue
   if(chat&&slots.some(k=>{
    const p=this.spots[k],ear=s.ear
    return ear&&hypot(p.x-ear.x,p.z-ear.z)>(quiet?9:15)
   }))continue
   key=crewKey(event,i)
   if(this.heard.get(key)>asked-1200000)continue
   roles=slots
   break
  }
  if(!roles)return
  const at=k=>this.spots[k].x!=null&&!this.spots[k].away?this.spots[k]:opts.at||q
  if(roster&&!readings[roster[0]])await warmSpeech(people)
  if(roster&&!readings[roster[0]])return
  if(roster&&!readings[roster[roles[0]]]?.[key])return
  const words=roster&&roles.map(k=>readings[roster[k]][key][0].text)
  const clips=await Promise.all(roles.map(async (k,i)=>{
   if(!s.master)return
   const who=roster?roster[k]:crewCast[k],line=roster?
    (await s.ensureVoiceLines(words[i],who))?.lines[lineKey(words[i],who)]?.[0]:
    (await s.ensureBarkSpeaker(who))?.[key]?.[0]
   if(!line)return
   const [file,seconds,text]=line
   return {who,file,seconds,text:roster?words[i]:text,first:true,at:at(k)}
  }))
  if(q.id!==this.ship?.id||s.talking||chat&&this.busy||performance.now()-asked>1800)return
  if(clips.some(c=>!c)){
   if(!roster){fallback?.();return}
   if(this.heard.get(key)>asked-1200000||this.response?.rank>=rank)return
   const secs=1.2+words[0].length/14
   if(!s.written(words[0],{rank,secs}))return
   const when=performance.now()+secs*1000
   if(words.length>1)this.response={chat,rank,when,until:when+800,text:words[1],spot:this.spots[roles[1]]}
   this.heard.set(key,asked)
   return true
  }
  const item={chat,clips,asked,rank,delay:opts.delay,cry:true,keep:true,subtitle:true,wait:0,
   v:chat?quiet?.69:.86:1.12+.28*this.storm,r:chat?quiet?30:42:115}
  return this.offer(item,key)
 }
}
