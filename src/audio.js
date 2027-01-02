import {ownLine,readings,warmSpeech,speaks} from '../shared/strangers.js'
import {namedPart} from '../shared/voiceParts.js'
import {partKey} from './soundbank.js'
import {stillness} from '../shared/spells.js'
import {lot,lineOf} from './sameEar.js'
import {makeSoundCaptions} from './soundCaptions.js'
import {feel} from './pad.js'
import {seasonAt} from '../shared/season.js'
import {bank,captions,loopEdges,fade,openAir,fierce,lineKey,Lru,patience,plain,sets,speakerOf,Stage,story,title,Turns} from './soundbank.js'
import {Score} from './audioScore.js'
import {CrewVoices} from './crewVoices.js'
import {Director} from './audioDirector.js'
import {asset,checkStale} from './asset.js'
import {beginUrgent,endUrgent,isCurtain} from './streamQueue.js'
import {qcCheckSound} from './quebecLife.js'
import {ambientVoice,defaultVoice,isAmbientVoice,isFrenchFile,isFrenchPerson,isQcVoice,looksFrench,rankSpares,sameAccent} from '../shared/voiceBase.js'

const root='/sound/',clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),pick=(a,b)=>a+Math.random()*(b-a)
// Filled at build time by tools/voicePlugin.mjs with the tiny immutable manifest URL.
const builtVoiceManifest=/*__KW_VOICE_MANIFEST__*/''
// Beds are dull and long. Decoding them at a lower rate keeps them small.
const softRate=32000

// Signal path
//   fx, cries ─┬─ dry ──────────┐
//              ├─ cave, room ───┤
//   air ───────── valley ───────┼─ world ─ waterFilter ─┐
//   beds ─ hush ────────────────┤                       ├─ master ─ compressor
//   music ─ duck ───────────────┘       speech, ui ─────┘
// A line with the time of day in it, or the time of year, and whether it is that time.
export const inSeason=(text,time,w)=>{
 if(time===undefined||!text)return true
 if(w&&/\bsnow\b|half frozen/i.test(text)&&seasonAt(w).cold<.2)return false
 const h=(time/100+6.2)%24,said=/^(?:\[[^\]]*\] *)?(?:Good )?(Morning|Afternoon|Evening)\b/i.exec(text)?.[1]?.toLowerCase()
 if(/before tonight/.test(text))return h>5&&h<20
 return !said||(said==='morning'?h>=4.5&&h<12:said==='afternoon'?h>=12&&h<18:h>=17||h<1)
}

export class Sound{
 constructor(options){
  this.spelled=makeSoundCaptions(this)
  this.options=options;this.loops={};this.live=new Set();this.turns=new Turns();this.store=new Lru(48e6)
  this.main=new Stage(1);this.street=new Stage(2);this.rests={};this.heard=new Map()
  this.voiceManifestUrl=builtVoiceManifest;this.voiceManifest=null;this.voiceHashes={}
  this.voiceBuckets=new Map();this.barkShards=new Map();this.spareShards=new Map()
  this.voiceSpares=null;this.failedVoice=new Set();this.recentVoice=[]
  this.preQueue=[];this.preQueued=new Set();this.preInFlight=0;this.preMax=2
  this.crewVoices=new CrewVoices(this)
  this.score=new Score(this);this.director=new Director(this)
 }
 get talking(){return this.main.on.length>0}
 unlock(){
  if(!globalThis.AudioContext)return
  const ctx=this.ctx??=new AudioContext({latencyHint:'interactive'})
  if(!this.master){
   const gain=(to,v=1)=>{const g=ctx.createGain();g.gain.value=v;if(to)g.connect(to);return g}
   const compressor=ctx.createDynamicsCompressor()
   compressor.threshold.value=-12;compressor.ratio.value=4;compressor.knee.value=12;compressor.attack.value=.004;compressor.release.value=.22
   compressor.connect(ctx.destination)
   this.master=gain(compressor,0)
   this.waterFilter=ctx.createBiquadFilter();this.waterFilter.type='lowpass';this.waterFilter.frequency.value=22000
   this.waterFilter.connect(this.master)
   this.world=gain(this.waterFilter)
   this.fx=gain(this.world);this.cries=gain(this.fx);this.ui=gain(this.master)
   this.hush=gain(this.world);this.beds=gain(this.hush)
   this.duck=gain(this.world);this.music=gain(this.duck)
   this.speech=gain(this.master);this.air=gain(null)
   this.halls={cave:{level:0},room:{level:0},valley:{level:0}}
   this.volume();this.watch()
   // Nothing is fetched until the browser is idle again.
   setTimeout(()=>{this.index('fx').then(()=>this.warm('foot'));this.index('voice')},300)
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }
 volume(){
  if(!this.master)return
  const {volume=80,voice=100,mute}=this.options,t=this.ctx.currentTime
  this.master.gain.setTargetAtTime(mute?0:volume/100,t,.05)
  for(const g of [this.speech,this.cries])g.gain.setTargetAtTime(voice/100,t,.05)
 }

 // ---- Files --------------------------------------------------------------
 voiceBase(){
  const u=this.voiceManifestUrl||''
  const i=u.lastIndexOf('/')
  return i>=0?u.slice(0,i+1):'/assets/voice/'
 }
 voiceUrl(file){
  // Production streams a manifest, development loads the full index. Older banks have no ext.
  const ext=this.voiceManifest?.ext??this.voiceList?.ext??'mp3'
  const h=this.voiceHashes?.[file],p=root+'voice/'+file+'.'+ext
  return h?`/v/${h}${p}`:asset(p)
 }
 index(k){
  if(k==='voice'&&this.voiceManifestUrl){
   return (this.lists??={}).voice??=(beginUrgent(),fetch(this.voiceManifestUrl).then(r=>{
    checkStale(r)
    if(!r.ok)throw Error(r.status)
    return r.json()
   }).then(m=>{
    this.voiceManifest=m
    Object.assign(this.voiceHashes,m.hashes||{})
    const live=this.voiceList??={lines:{},barks:{}}
    Object.assign(live.lines,m.story||{})
    return live
   }).catch(()=>{setTimeout(()=>delete this.lists.voice,20000);return null}).finally(endUrgent))
  }
  return (this.lists??={})[k]??=fetch(asset(root+k+'/index.json')).then(r=>{
   checkStale(r)
   if(!r.ok)throw Error(r.status)
   return r.json()
  }).then(v=>(this[k+'List']=v)).catch(()=>{setTimeout(()=>delete this.lists[k],20000);return null})
 }
 ensureVoiceBucket(b){
  const m=this.voiceManifest,h=m?.buckets?.[b]
  if(!h)return Promise.resolve(this.voiceList)
  let job=this.voiceBuckets.get(b)
  if(job)return job
  beginUrgent()
  job=fetch(this.voiceBase()+`l.${b}.${h}.json`).then(r=>{
   checkStale(r)
   if(!r.ok)throw Error(r.status)
   return r.json()
  }).then(d=>{
   const live=this.voiceList??={lines:{},barks:{}}
   Object.assign(live.lines,d.lines||{})
   Object.assign(this.voiceHashes,d.hashes||{})
   return live
  }).catch(()=>{setTimeout(()=>this.voiceBuckets.delete(b),15000);return this.voiceList}).finally(endUrgent)
  this.voiceBuckets.set(b,job)
  return job
 }
 async ensureVoiceLines(texts,voice=''){
  if(!this.voiceList)await this.index('voice')
  const live=this.voiceList
  if(!live||!this.voiceManifest)return live
  const need=new Set()
  for(const t of [texts].flat()){
   if(!t)continue
   for(const k of voice?[lineKey(t,voice),lineKey(t)]:[lineKey(t)]){
    if(!live.lines[k]){
     const b=k.slice(-1)
     if(this.voiceManifest.buckets?.[b])need.add(b)
    }
   }
  }
  if(need.size)await Promise.all([...need].map(b=>this.ensureVoiceBucket(b)))
  return this.voiceList
 }
 async ensureBarkSpeaker(who){
  if(!this.voiceList)await this.index('voice')
  const live=this.voiceList
  if(!live)return null
  if(live.barks?.[who])return live.barks[who]
  const entry=this.voiceManifest?.barks?.[who]
  if(!entry)return null
  let job=this.barkShards.get(who)
  if(!job){
   const [slug,h]=entry
   beginUrgent()
   job=fetch(this.voiceBase()+`b.${slug}.${h}.json`).then(r=>{
    checkStale(r)
    if(!r.ok)throw Error(r.status)
    return r.json()
   }).then(d=>{
    Object.assign(live.barks,d.barks||{})
    Object.assign(this.voiceHashes,d.hashes||{})
    return live.barks[who]||null
   }).catch(()=>{setTimeout(()=>this.barkShards.delete(who),15000);return null}).finally(endUrgent)
   this.barkShards.set(who,job)
  }
  return job
 }
 rememberVoice(file){
  if(!file)return
  const i=this.recentVoice.indexOf(file)
  if(i>=0)this.recentVoice.splice(i,1)
  this.recentVoice.push(file)
  if(this.recentVoice.length>10)this.recentVoice.shift()
 }
 // Lazily fetch (sharded) or build (dev) verified spare clips for a speaker so a
 // missing line or failed MP3 can recover with another recording of the same person.
 async ensureVoiceSpares(who){
  if(!who)return []
  if(!this.voiceList)await this.index('voice')
  const live=this.voiceList
  if(!live)return []
  if(this.voiceManifest?.spares){
   if(this.voiceSpares?.[who])return this.voiceSpares[who]
   const b=lineKey(who).slice(-1),h=this.voiceManifest.spares[b]
   if(!h)return []
   let job=this.spareShards.get(b)
   if(!job){
    beginUrgent()
    job=fetch(this.voiceBase()+`sp.${b}.${h}.json`).then(r=>{
     checkStale(r)
     if(!r.ok)throw Error(r.status)
     return r.json()
    }).then(d=>{
     this.voiceSpares??={}
     Object.assign(this.voiceSpares,d.spares||{})
     Object.assign(this.voiceHashes,d.hashes||{})
     return this.voiceSpares
    }).catch(()=>{setTimeout(()=>this.spareShards.delete(b),15000);return this.voiceSpares||{}}).finally(endUrgent)
    this.spareShards.set(b,job)
   }
   await job
   return this.voiceSpares?.[who]||[]
  }
  if(!this.voiceSpares){
   const byWho=new Map()
   for(const clips of Object.values(live.lines||{}))for(const c of clips){
    const [f,sec,name]=c
    if(!name||name==='narrator')continue
    let m=byWho.get(name);if(!m){m=new Map();byWho.set(name,m)}
    if(!m.has(f))m.set(f,[f,sec,name])
   }
   for(const [name,events] of Object.entries(live.barks||{})){
    if(byWho.has(name))continue
    for(const list of Object.values(events||{}))for(const c of list){
     let m=byWho.get(name);if(!m){m=new Map();byWho.set(name,m)}
     if(!m.has(c[0]))m.set(c[0],[c[0],c[1],name])
    }
   }
   this.voiceSpares={}
   for(const [name,m] of byWho)this.voiceSpares[name]=rankSpares(m.values())
  }
  return this.voiceSpares[who]||[]
 }
 async spareClip(voice,{fallback='',by='',place='',sex='',kind='',french,exclude=this.failedVoice,text=''}={}){
  // Pending readings keep their own subtitles, even if another part has
  // recorded the same words. say() returns false to the caption handler.
  if(isAmbientVoice(voice))return null
  const fr=french??isFrenchPerson({voice,name:by||voice,place,text})
  const auto=voice||by||fallback?defaultVoice({voice,name:by||voice,place,sex,kind,text}):''
  const order=[...new Set([voice,fallback,auto].filter(Boolean))]
  for(const who of order){
   const all=await this.ensureVoiceSpares(who)
   const avail=all.filter(c=>!exclude?.has(c[0]))
   if(!avail.length)continue
   let pool=isQcVoice(who)
    ?(fr?avail.filter(c=>isFrenchFile(c[0])):fr===false?avail.filter(c=>!isFrenchFile(c[0])):avail)
    :avail.filter(c=>!isFrenchFile(c[0]))
   if(!pool.length)pool=isQcVoice(who)?avail:[]
   if(!pool.length)continue
   const fresh=pool.filter(c=>!this.recentVoice.includes(c[0]))
   let pickClip
   if(fresh.length)pickClip=fresh[this.turns.next('spare:'+who,fresh.length)]
   else{
    let oldest=Infinity
    for(const c of pool){
     const at=this.recentVoice.indexOf(c[0])
     if(at<oldest){oldest=at;pickClip=c}
    }
   }
   if(pickClip)return {file:pickClip[0],seconds:pickClip[1],who:pickClip[2]||who,text:plain(text)||pickClip[0],line:pickClip[0],first:true,spare:true}
  }
  return null
 }
 // Low-priority nearby prefetch: greetings first, capped concurrency, yields while speaking.
 prefetchNearby({speakers=[],lines=[]}={}){
  if(!this.master)return
  if(this.preQueued.size>600)this.preQueued.clear()
  const add=(key,priority,run)=>{
   if(this.preQueued.has(key))return
   this.preQueued.add(key)
   this.preQueue.push({p:priority,run})
  }
  for(const raw of speakers){
   if(!raw)continue
   const who=speakerOf(raw,0)
   add('s:'+who,3,async()=>{
    const barks=await this.ensureBarkSpeaker(who)
    if(!barks)return
    const greet=barks.meet||barks.greet||barks.patrol||barks.again
    if(greet?.length)for(const c of greet.slice(0,2))add('f:'+c[0],3,()=>this.buffer('voice/'+c[0],undefined,false).catch(()=>{}))
    if(barks.again?.length&&barks.again!==greet)add('f:'+barks.again[0][0],1,()=>this.buffer('voice/'+barks.again[0][0],undefined,false).catch(()=>{}))
   })
  }
  for(const entry of lines){
   const text=typeof entry==='string'?entry:entry?.text
   if(!text)continue
   const voice=typeof entry==='string'?'':entry.voice||''
   const priority=typeof entry==='string'?3:entry.priority??3
   const k=lineKey(text,voice)
   add('l:'+k,priority,async()=>{
    const words=await this.ensureVoiceLines(text,voice)
    const clips=this.spoken(words?.lines[k]||words?.lines[lineKey(text)]||[])
    if(clips.length)add('f:'+clips[0][0],priority,()=>this.buffer('voice/'+clips[0][0],undefined,false).catch(()=>{}))
   })
  }
  this.drainPrefetch()
 }
 drainPrefetch(){
  if(!this.master||this.talking||isCurtain()||!this.preQueue.length)return
  while(this.preInFlight<this.preMax&&this.preQueue.length&&!this.talking){
   let best=0
   for(let i=1;i<this.preQueue.length;i++)if(this.preQueue[i].p>this.preQueue[best].p)best=i
   const [task]=this.preQueue.splice(best,1)
   this.preInFlight++
   Promise.resolve().then(task.run).catch(()=>{}).finally(()=>{
    this.preInFlight--
    if(this.preQueue.length&&!this.talking)setTimeout(()=>this.drainPrefetch(),0)
   })
  }
 }
 async decode(file,rate,urgent=true){
  const url=file.startsWith('voice/')?this.voiceUrl(file.slice(6)):asset(root+file+'.mp3')
  const yieldBg=urgent&&file.startsWith('voice/')
  if(yieldBg)beginUrgent()
  try{
   let r=await fetch(url)
   // A plain static host (including Vite) lacks the library's format fallback.
   // Check the release only after trying the original clip.
   if(r.status===404&&file.startsWith('voice/')&&url.endsWith('.webm'))r=await fetch(root+file+'.mp3')
   checkStale(r)
   if(!r.ok)throw Error(r.status)
   const data=await r.arrayBuffer()
   return (rate?new OfflineAudioContext(1,1,rate):this.ctx).decodeAudioData(data)
  }finally{if(yieldBg)endUrgent()}
 }
 buffer(file,rate,urgent=true){
  const old=this.store.get(file)
  if(old)return old
  const job=this.decode(file,rate,urgent)
  this.store.put(file,job)
  job.then(b=>{
   const bytes=(b?.length||0)*(b?.numberOfChannels||1)*4
   this.store.put(file,job,Number.isFinite(bytes)?bytes:0)
  },()=>setTimeout(()=>this.store.drop(file),15000))
  return job
 }
 warm(set){
  if(!this.fxList||(this.warmed??={})[set]>performance.now()-60000)return
  this.warmed[set]=performance.now()
  for(const k of sets[set]||[set])for(const f of bank[k]?.of||[])if(this.fxList[f]?.at)this.buffer('fx/'+f).catch(()=>{})
 }

 // ---- Space --------------------------------------------------------------
 // A room is only computed when somebody stands in it.
 hall(k,level){
  const h=this.halls[k],t=this.ctx.currentTime
  if(level===h.level)return
  h.level=level
  if(!h.gain){
   const ctx=this.ctx,[seconds,early,dark]={cave:[2.1,.021,1500],room:[.42,.006,3400],valley:[1.5,.09,1500]}[k]
   const n=Math.floor(seconds*ctx.sampleRate),b=ctx.createBuffer(2,n,ctx.sampleRate),step=1-Math.exp(-6.28*dark/ctx.sampleRate)
   for(let c=0;c<2;c++){
    const d=b.getChannelData(c)
    let low=0
    for(let i=Math.floor(early*ctx.sampleRate*(1+c*.27));i<n;i++){
     const u=i/n
     low+=(Math.random()*2-1-low)*step*(1-.7*u)
     d[i]=low*Math.exp(-6.2*u)
    }
    for(const [at,v] of {cave:[[.071,.5],[.145,.34],[.214,.24]],room:[[.011,.6],[.019,.4]],valley:[[.24,.22],[.52,.1]]}[k])
     d[Math.floor((at+c*.0037)*ctx.sampleRate)]+=v*.4
   }
   const echo=ctx.createConvolver();echo.buffer=b
   h.gain=ctx.createGain();h.gain.gain.value=0
   ;(k==='valley'?this.air:this.fx).connect(echo).connect(h.gain).connect(this.world)
  }
  h.gain.gain.setTargetAtTime(level,t,.2)
 }
 // Runs with the screen, so a sound stays where it is while the head turns.
 watch(){
  requestAnimationFrame(()=>this.watch())
  const g=this.game
  if(!g||this.ctx.state!=='running')return
  const p=g.walker||g.helm,l=this.ctx.listener
  if(!p||!Number.isFinite(p.x+p.z))return
  const yaw=g.walker?p.yaw||0:this.ocean?.state?.()?.viewYaw??p.yaw??0
  const ear=this.ear={x:p.x,y:(p.y||0)+1.65,z:p.z,yaw}
  const set=(k,v)=>{l[k].value=v}
  if(l.positionX){
   set('positionX',ear.x);set('positionY',ear.y);set('positionZ',ear.z)
   set('forwardX',Math.sin(yaw));set('forwardY',0);set('forwardZ',-Math.cos(yaw))
  }else{l.setPosition(ear.x,ear.y,ear.z);l.setOrientation(Math.sin(yaw),0,-Math.cos(yaw),0,1,0)}
  for(const q of this.live)this.follow(q)
 }
 follow(q,now=false){
  const {at,pan,r}=q,ear=this.ear||at,y=at.y??ear.y,t=this.ctx.currentTime
  const far=Math.hypot(at.x-ear.x,(y-ear.y)*.5,at.z-ear.z),{gain,tone}=fade(far,r)
  if(pan.positionX){pan.positionX.value=at.x;pan.positionY.value=y;pan.positionZ.value=at.z}else pan.setPosition(at.x,y,at.z)
  const set=(p,v)=>now?p.value=v:p.setTargetAtTime(v,t,.06)
  if(now||Math.abs(gain-q.gain)>.004){q.gain=gain;set(q.level.gain,gain*q.v);set(q.tone.frequency,q.shut?Math.min(tone,q.shut):tone);if(q.send)set(q.send.gain,q.air*openAir(far,r))}
 }
 // at may be any moving thing that has x and z.
 place(node,at,{r=23,v=1,air=.12,to=this.fx,near=true,shut=0}={}){
  const c=this.ctx,pan=c.createPanner(),tone=c.createBiquadFilter(),level=c.createGain()
  pan.panningModel=near?'HRTF':'equalpower';pan.distanceModel='linear';pan.rolloffFactor=0
  tone.type='lowpass';tone.Q.value=.3
  node.connect(tone).connect(level).connect(pan).connect(to)
  const q={at,pan,tone,level,r,v,gain:-1,shut}
  if(air&&this.outdoors){const send=c.createGain();level.connect(send).connect(this.air);q.send=send;q.air=air}
  this.follow(q,true);this.live.add(q)
  q.drop=()=>{this.live.delete(q);for(const n of [node,tone,level,pan,q.send])n?.disconnect()}
  return q
 }

 // ---- Effects ------------------------------------------------------------
 async emit(k,{v=1,pan=0,delay=0,at,rate=1,r,tune}={}){
  const s=bank[k];if(s)this.spelled.once(k,{v,at})
  if(this.game)qcCheckSound(this.game,k,at)
  if(!s||!this.master||this.ctx.state!=='running')return
  const asked=performance.now()
  try{
   const list=this.fxList||await this.index('fx')
   const takes=s.of.flatMap(f=>(list?.[f]?.at||[]).map(spot=>[f,...spot]))
   if(!takes.length)return
   const [file,start,length]=takes[this.turns.next(k,takes.length)],b=await this.buffer('fx/'+file)
   const late=(performance.now()-asked)/1000
   if(late>.35&&!s.late)return
   const ctx=this.ctx,source=ctx.createBufferSource(),gain=ctx.createGain()
   source.buffer=b;source.playbackRate.value=rate*(tune?1:s.late?pick(.97,1.03):pick(.93,1.07))
   gain.gain.value=v*s.v*pick(.86,1.12)
   source.connect(gain)
   let q
   if(at)q=this.place(gain,at,{r:r||s.r,air:s.air??.12,near:(r||s.r)<130})
   else if(pan){const stereo=ctx.createStereoPanner();stereo.pan.value=clamp(pan,-1,1);gain.connect(stereo).connect(this.fx)}
   else gain.connect(this.fx)
   source.onended=()=>q?q.drop():gain.disconnect()
   source.start(ctx.currentTime+Math.max(0,delay-late),start,length)
   return source
  }catch{}
 }
 pouch(k,gift,at){
  if(at&&(!this.ear||Math.hypot(at.x-this.ear.x,at.z-this.ear.z)>=16))return
  const heavy=k==='captainPouch',small=k==='coinPouch',v=this.talking?.46:1
  this.emit('cloth',{at,v:v*.7,rate:heavy?.8:small?1.28:1})
  if(heavy)this.emit('thud',{at,v:v*.24,delay:.09,rate:.78,r:16})
  // The recording already contains a handful of falling coins. Let its
  // weight and the cloth around an intact seal change a single take.
  this.emit('coin',{at,delay:heavy?.22:.12,rate:small?1.31:heavy?.8:1.04,
   v:v*(gift?.38:small?.55:heavy?.86:.73)})
 }
 play(k,amount=1,pan=0,delay=0){
  if(k==='victory'||k==='st-victory'){this.score.sting('st-victory',amount);return}
  if(!k)return
  if(story[k])return this.tell(k)
  feel(k,amount)
  k=this.director.key(k,amount)
  return k&&this.emit(k,{v:amount,pan,delay})
 }
 near(k,q,p,vol=1){
  if(story[k])return this.tell(k)
  const d=Math.hypot(q.x-p.x,q.z-p.z)
  if(d<(bank[k]?.r||23))return this.emit(k,{v:vol,at:{x:q.x,y:q.y,z:q.z},delay:d/340})
 }
 // Shots and hits of the fleet. The same gun is a crack nearby and a rumble far off.
 sea(k,e,gain=1){this.director.shot(k,e,gain)}
 // Blows and arrows. Returns true when it was dealt with.
 clash(m){return this.director.blow(m)}
 step(surface,amount=1,at){return this.emit('step-'+surface,{v:amount,at})}

 // ---- Beds ---------------------------------------------------------------
 bed(k){
  if(this.loops[k])return this.loops[k]
  const ctx=this.ctx,gain=ctx.createGain(),l=this.loops[k]={gain,v:0,sources:[],at:null}
  gain.gain.value=0
  this.index('fx').then(async list=>{
   const loop=list?.[k]?.loop
   if(!loop)return
   const b=await this.buffer('fx/'+k,softRate)
   if(this.loops[k]!==l)return
   const [a,z]=loopEdges(b,loop)
   const run=offset=>{
    const s=ctx.createBufferSource()
    s.buffer=b;s.loop=true;s.loopStart=a;s.loopEnd=z;s.start(ctx.currentTime+.02,a+offset)
    l.sources.push(s)
    return s
   }
   if(l.at){run(Math.random()*(z-a)).connect(gain);l.spot=this.place(gain,l.at,{r:l.r,air:0,near:false,to:this.beds,shut:l.shut})}
   else{
    // The same bed twice, half a turn apart, is wide without a stereo file.
    const from=Math.random()*.4*(z-a)
    for(const side of [0,1]){
     const pan=ctx.createStereoPanner(),half=ctx.createGain()
     pan.pan.value=side?.72:-.72;half.gain.value=.78
     run(from+side*.5*(z-a)).connect(half).connect(pan).connect(gain)
    }
    gain.connect(this.beds)
   }
  }).catch(()=>{l.dead=true})
  return l
 }
 // Called a few times a second with the game, or null in the menu, and the lake if it is open.
 mix(game,ocean){
  if(!this.master||this.ctx.state!=='running')return
  this.game=game;this.ocean=ocean
  this.crewVoices.watch(game)
  const ctx=this.ctx,now=ctx.currentTime,{plan,spots,mood,level=1,cave=0,room=0,outdoors=!!game,submerged,band}=this.director.look(game,ocean)
  this.outdoors=outdoors;this.spelled.beds(plan,spots)
  // Muted players still get the captions, voices and their timing.
  // Don't download music or create background loops they cannot hear.
  const silent=this.options.mute||this.options.volume===0,music=silent?0:this.options.music/100
  if(!silent){this.hall('cave',cave);this.hall('room',room);this.hall('valley',outdoors?.3:0)}
  const hush=stillness(game?.p,game?.w?.time)
  this.world.gain.setTargetAtTime(1-.94*hush,now,.21)
  this.waterFilter.frequency.setTargetAtTime(submerged?620:22000-21100*hush,now,submerged?.055:.12)
  const loud=this.street.on.some(q=>q.rank>1)||this.captioned?.group==='witness'
  this.duck.gain.setTargetAtTime(this.talking?.3:loud?.62:1,now,this.talking||loud?.1:.5)
  this.hush.gain.setTargetAtTime(game?.p?.hushed?.inside?.095:this.talking?.62:loud?.6:fierce(mood)?.8:1,now,loud?.08:.3)
  this.score.tick(mood,music*level,now);this.score.play(band,music,now)
  for(const k of new Set([...Object.keys(plan),...Object.keys(this.loops)])){
   const v=!silent&&plan[k]>.008?plan[k]:0
   if(!this.loops[k]&&!v)continue
   if(!this.loops[k]){const l=this.bed(k);l.at=spots[k]||null;l.r=spots[k]?.r;l.shut=spots[k]?.shut}
   const l=this.loops[k]
   if(l.spot&&spots[k]){l.spot.at=spots[k];l.spot.r=spots[k].r;l.spot.shut=spots[k].shut}
   if(Math.abs(v-l.v)>.002){l.gain.gain.setTargetAtTime(v,now,v?.4:.7);l.v=v}
   if(v)l.idle=now
   else if(now-(l.idle||now-9)>5||l.dead){
    for(const s of l.sources)s.stop()
    l.spot?.drop();l.gain.disconnect();delete this.loops[k]
   }
  }
  this.turn(now)
  const page=this.page
  if(page&&(!page.root.isConnected||!page.root.getClientRects().length)){this.stop(page.item);this.page=null;this.partner=null}
 }

 // The plain-text bucket already holds any newly cut performance.
 // A borrowed voice is only an identity when there is no named speaker.
 performance(words,t,by,voice,exact=false){
  if(!words||isAmbientVoice(voice))return
  const name=by?.split?.(', ')[0]
  const part=namedPart(name,voice)
  if(part&&words.lines[partKey(t,part)])return words.lines[partKey(t,part)]
  if(exact)return
  const original=words.lines[lineKey(t)]
  if(!original)return
  const actor=original.find(c=>c[2]!=='narrator')?.[2]
  const own=namedPart(actor)
  if(own)return words.lines[partKey(t,own)]
 }

 // ---- Speech -------------------------------------------------------------
 // Speaks written text as it stands in the game. Resolves to false when it was never recorded.
 async say(text,{exact=false,voice='',fallback='',caption,r,place='',sex='',kind='',at,rank=3,wait=4,subtitle=true,group,done,v=1,by='',keep=false}={}){
  if(!this.master)return false
  const asked=performance.now()
  const words=await this.ensureVoiceLines(text,voice)
  const clips=[text].flat().flatMap(t=>{
   const fr=isFrenchPerson({voice,name:by||voice,place,text:t})
   const raw=this.performance(words,t,by,voice,exact)||words?.lines[lineKey(t,voice)]||!exact&&words?.lines[lineKey(t)]?.filter(c=>sameAccent(voice,c[2],fr))||[]
   return this.spoken(raw).filter(c=>!this.failedVoice.has(c[0]))
    .map(([file,seconds,who,part],i)=>({file,seconds,who,text:caption||part||plain(t),line:t,first:!i}))
  })
  if(!exact&&!clips.length&&(voice||by||fallback)){
   const first=[text].flat().find(Boolean)||''
   const spare=await this.spareClip(voice,{fallback,by,place,sex,kind,text:first})
   if(spare)clips.push(spare)
  }
  if(!clips.length)return false
  return this.offer(this.main,{clips,at,r,rank,wait,subtitle,group,done,v,by,keep,asked,exact,voice,fallback,place,sex,kind})
 }
 // What somebody does while they talk is there to be read. Nobody else says it for
 // them, and with a face in front of you there is no other voice at all.
 spoken(list,face=false){const own=list.filter(c=>c[2]!=='narrator');return own.length||face?own:list}
 tell(k){
  const [who,text]=story[k]
  if(k==='victory')this.score.sting('st-victory')
  return this.say(text,{rank:4,voice:who})
 }
 // Reads the voiced text of an open page once. Call it after every repaint.
 async read(root,selector,who,at,voice='',meta={}){
  if(this.listening){this.listening=null;this.hushGroup('witness')}
  const {exact=false,reading=false,scripted=false,fallback='',by='',place='',sex='',kind=''}=typeof meta==='string'?{fallback:meta}:(meta||{})
  const asked=performance.now()
  const list=[...root.querySelectorAll(selector)].map(e=>e.dataset.line||e.textContent)
  if(!this.master)return
  const words=await this.ensureVoiceLines(list.map(plain),voice)
  if(!words||!root.isConnected)return
  // Two keepers can give the same answer. Remember the recording we heard.
  const takes=new Map()
  for(const t of list.map(plain)){
   const fr=isFrenchPerson({voice,name:by||voice,place,text:t})
   // A written clue can quote a character cast from a town voice.
   // For a face, only that speaker can use the borrowed voice.
   const part=!voice&&by&&namedPart(by)
   const raw=this.performance(words,t,by,voice,exact)||voice&&words.lines[lineKey(t,voice)]||
    !exact&&words.lines[lineKey(t)]?.filter(c=>reading||c[2]===part||sameAccent(voice,c[2],fr))||[]
   const clips=this.spoken(raw,!reading&&this.game?.parley?.on).filter(c=>!this.failedVoice.has(c[0]))
   if(clips.length)takes.set(t,clips)
  }
  const recording=t=>takes.get(t)[0][0],found=[...takes.keys()]
  const sign=found.length?found.map(recording).join('\n'):'spare:'+list.map(plain).join('\n')
  this.partner=who||null
  if(this.page?.root===root&&this.page.sign===sign)return
  const old=this.page?.item,speaking=old&&this.main.on.includes(old)&&found.some(t=>t===plain(old.now)&&recording(t)===old.recording)
  if(old&&!speaking)this.stop(old)
  this.page={root,sign,item:speaking?old:null}
  if(speaking)return
  if(!found.length){
   // A story may have a named or a shared recording. If neither has
   // arrived yet, keep the text without playing a generic greeting.
   if(scripted||exact||!voice&&!by&&!fallback)return
   const spare=await this.spareClip(voice,{fallback,by,place,sex,kind,text:list.join(' ')})
   if(!spare||!root.isConnected||this.page?.root!==root||this.page.sign!==sign)return
   const item={clips:[spare],at:null,rank:3,wait:0,group:'page',v:1,asked,exact,voice,fallback,by,place,sex,kind}
   this.page.item=item
   this.offer(this.main,item)
   return
  }
  const now=performance.now(),fresh=found.filter(t=>!(this.heard.get(recording(t))>now-300000)).slice(0,3)
  if(!fresh.length){if(who&&found.length)this.bark(who,'again',{at,rank:2});return}
  const item={clips:fresh.flatMap(t=>takes.get(t).map(([file,seconds,name,part],i)=>({file,seconds,who:name,text:part||t,line:t,recording:recording(t),first:!i}))),at:null,rank:3,wait:0,group:'page',v:1,asked,exact,voice,fallback,by,place,sex,kind}
  this.page.item=item
  this.offer(this.main,item)
 }
 // The partner stays free to walk, keep watch or start a conversation.
 // The same takes and rests as the close view, heard from the speaker.
 async listen({name,text,at}){
  const token=this.listening={}
  this.hushGroup('witness')
  const words=this.master&&await this.ensureVoiceLines(text,'')
  if(this.listening!==token||this.game?.mode!=='play')return
  const t=plain(text),raw=this.performance(words,t,name,'')||words?.lines?.[lineKey(t)]||[]
  const clips=this.spoken(raw,true).filter(c=>!this.failedVoice.has(c[0]))
    .map(([file,seconds,who,part])=>({file,seconds,who,text:part||t,line:t}))
  const item={clips,at,by:name,group:'witness',rank:2,r:12,wait:0,subtitle:true,v:.95,exact:true}
  if(clips.length&&this.offer(this.main,item))return
  // No borrowed greeting if a take is still to come.
  const said=t.match(/“[^”]+”/g)?.join(' ')||t,seconds=1+said.length/16
  this.caption({text:said,seconds},item)
  setTimeout(()=>this.caption(null,item),seconds*1000)
 }
 // A short cry from the street, the deck or the other ship.
 // kind: a person of cast.json, or bandit, captain, folk, watch, bosun, topman, gunner
 // Local reactions share the resident's greeting part and the normal
 // rest clocks. A pending take still gets a caption within earshot.
 reaction(kind,event,o){
  const {person:p,at,id=0,rank=1,turn,chance=1,by}=o,ear=this.ear||this.game?.walker
  const r=o.r??(kind==='folk'?12:32),now=performance.now()/1000
  if(!at||!ear||Math.hypot(at.x-ear.x,at.z-ear.z)>r||this.talking||this.captioned||this.game?.parley?.on)return false
  const voice=ambientVoice({people:o.people,id:p?.key??at.id??id,kind:p?.q?.as||p?.as||at.as,sex:p?.profile?.sex,age:p?.profile?.age})
  const key=({win:'victory',drawn:'steel',greet:'common',talk:'rest',morning:'dawn',boat:'dock',deck:'board',deckflee:'fear',flee:'fear'})[event]||event
  const every=kind+'/'+key,own=voice+'#'+(p?.key??at.id??id)
  if(now<this.rests[every]||now<this.rests[own])return false
  if(!readings[voice]){
   if(o.loaded)return false
   warmSpeech(o.people)?.then(()=>this.bark(kind,event,{...o,loaded:true}))
   return false
  }
  const draw=k=>turn==null?Math.random():lot(voice,key,turn,k)
  if(draw('chance')>chance)return false
  const said=this.localCalls??=new Map()
  for(const [line,t] of said)if(now>=t)said.delete(line)
  const text=ownLine(voice,key,new Set(said.keys()),draw('line'))
  if(!text||said.has(text))return false
  said.set(text,now+90)
  this.rests[every]=now+(o.rest??patience[event]??9)
  this.rests[own]=now+2.4+text.length/14
  return this.words(text,{voice,at,by,rank,r,wait:o.wait})
 }
 bark(kind,event,opts={}){
  const {by,at,id=0,rank=1,wait=rank>1?1.6:0,delay=0,chance=1,subtitle,r,v=1,rest,take,turn,_replayed}=opts,shared=turn!==undefined
  if(this.game?.opening?.quiet&&rank<3)return false
  const p=opts.person
  const people=opts.people||p?.q?.look?.people||p?.profile?.people||p?.o?.people||at?.people
  if(speaks(people)||at?.handler)return this.reaction(kind,event,{...opts,people:speaks(people)?people:'orc'})
  if(this.crewVoices?.redirect(kind,event,opts))return true
  if(!this.master)return false
  const asked=opts._asked??performance.now()
  if(!this.voiceList){
   this.index('voice').then(got=>{if(got&&rank>=2&&!_replayed&&performance.now()-asked<1500)this.bark(kind,event,{...opts,_asked:asked,_replayed:true})})
   return false
  }
  const who=speakerOf(kind,id)
  if(!this.voiceList.barks?.[who]&&this.voiceManifest?.barks?.[who]){
   this.ensureBarkSpeaker(who).then(got=>{
    if(got&&rank>=2&&!_replayed&&performance.now()-asked<1500)this.bark(kind,event,{...opts,_asked:asked,_replayed:true})
   })
   return false
  }
  const set=this.voiceList.barks?.[who]?.[event],now=performance.now()/1000
  if(!set||(shared?lot(who,event,turn,'chance'):Math.random())>chance)return false
  const every=kind+'/'+event,own=who+'#'+id
  if(now<(this.rests[every]||0)||now<(this.rests[own]||0)||this.talking&&rank<3)return false
  let line=set[take===undefined?shared?lineOf(who,event,turn,set.length):this.turns.next(who+event,set.length):take%set.length]
  // Nobody says good afternoon by lantern light.
  if(!inSeason(line[2],this.game?.w?.time,this.game?.w)){const rest=set.filter(l=>inSeason(l[2],this.game?.w?.time,this.game?.w));if(!rest.length)return false;line=rest[shared?lineOf(who,event,turn,rest.length):this.turns.next(who+event+'?',rest.length)]}
  let [file,seconds,text]=line
  if(namedPart(who)){
   const words=this.voiceList.lines,part=namedPart(who),key=partKey(text,part)
   const cut=words?.[key]?.[0]
   if(cut)[file,seconds]=cut
   else if(this.voiceManifest)this.ensureVoiceBucket(key.slice(-1))
  }
  // Nobody asks after a fight you have not had.
  if(/real fight/.test(text)&&!this.game?.p?.ship?.victories)return false
  const item={by,clips:[{file:file,seconds,who,text,first:true}],at,rank,wait,delay,r:r||(kind==='captain'?320:kind==='bandit'||kind==='watch'?60:kind==='folk'?34:70),v,
   subtitle:subtitle??(rank>1||!at||Math.hypot(at.x-(this.ear?.x??at.x),at.z-(this.ear?.z??at.z))<9),cry:true,keep:true,asked}
  if(this.crewVoices.aboard(kind)){
   if(!this.crewVoices.single(item))return false
  }else if(!this.offer(this.street,item))return false
  this.rests[every]=now+(rest??patience[event]??9)*(shared?.8:pick(.8,1.35));this.rests[own]=now+seconds+1.2
  return true
 }
 offer(stage,item){
  // A conversation on deck owns both street seats until its answer.
  // A story can always take the floor, even between the two recordings.
  if(stage===this.street&&item.crew){
   if(this.talking||stage.on.some(q=>q.rank>=item.rank))return false
   for(const q of stage.on)this.stop(q)
  }else for(const q of this.street.on)if(q.crew){
   if(stage===this.street&&item.rank<=q.rank)return false
   this.stop(q)
  }
  item.stage=stage
  const out=stage.ask(item,performance.now()/1000)
  if(!out)return item.wait>0
  for(const q of out)this.cut(q)
  this.perform(item)
  return true
 }
 cut(item){
  if(!item)return
  item.over=true
  const t=this.ctx.currentTime
  item.level?.gain.setTargetAtTime(0,t,.05)
  try{item.source?.stop(t+.25)}catch{}
  item.wake?.()
 }
 stop(item){if(item){item.stage?.leave(item);this.cut(item)}}
 quiet(){for(const q of [...this.main.on,...this.street.on])this.stop(q)}
 hushGroup(name){
  for(const q of this.main?.on||[])if(q.group===name)this.stop(q)
  if(this.captioned?.group===name){
   clearTimeout(this.subTimer)
   this.captioned=null
   const sub=globalThis.document?.getElementById('subtitle')
   if(sub)sub.hidden=true
  }
 }
 turn(){
  const now=performance.now()/1000
  for(const stage of [this.main,this.street]){
   if(stage===this.street&&stage.on.some(q=>q.crew))continue
   const item=stage.next(now)
   if(item)this.perform(item)
  }
  if(!this.talking&&this.preQueue.length)this.drainPrefetch()
 }
 async perform(item){
  const {clips}=item,load=c=>this.buffer('voice/'+c.file)
  try{
   if(item.delay)await new Promise(go=>{item.wake=go;setTimeout(go,item.delay*1000)})
   for(let i=0;i<clips.length&&!item.over;i++){
    let c=clips[i],job=load(c)
    if(clips[i+1])load(clips[i+1]).catch(()=>{})
    let b=await job.catch(()=>null)
    // When a recording is missing at run time, play another recorded line of the same person.
    if(!b&&!item.over){
     this.failedVoice.add(c.file)
     for(let tries=0;!item.exact&&tries<4&&!b&&!item.over;tries++){
      const alt=await this.spareClip(c.who||item.voice,{fallback:item.fallback,by:item.by,place:item.place,sex:item.sex,kind:item.kind,french:isFrenchFile(c.file)||looksFrench(c.line||c.text),text:c.text})
      if(!alt)break
      b=await load(alt).catch(()=>null)
      if(b)c=alt
      else this.failedVoice.add(alt.file)
     }
    }
    if(!b||item.over)continue
    if(item.crew)item.at=c.at
    this.rememberVoice(c.file)
    item.now=c.line;item.recording=c.recording;await this.utter(c,b,item)
    if(c.line&&item.group!=='witness')this.heard.set(c.recording||c.file,performance.now())
   }
  }catch{}
  item.stage.leave(item);this.caption(null,item);item.done?.();this.turn()
 }
 utter(c,b,item){
  const ctx=this.ctx,source=ctx.createBufferSource(),level=ctx.createGain()
  source.buffer=b;source.connect(level);level.gain.value=item.v*(item.cry?1.05:.95)
  if(item.cry)source.playbackRate.value=pick(.985,1.02)
  item.source=source;item.level=level
  // Something for a mouth to follow.
  const meter=item.meter=ctx.createAnalyser();meter.fftSize=1024;source.connect(meter);item.clip=c;item.since=ctx.currentTime+.01
  const q=item.at?this.place(level,item.at,{r:item.r||60,air:.1,to:item.cry?this.cries:this.speech}):null
  if(!q)level.connect(item.cry?this.cries:this.speech)
  if(item.subtitle)this.caption(c,item)
  return new Promise(done=>{
   // A browser that will not play sound yet must not leave the words standing.
   const end=()=>{clearTimeout(late);if(!source.onended)return;source.onended=null;q?q.drop():level.disconnect();item.wake=null;done()},late=setTimeout(end,(b.duration+2.5)*1000)
   item.wake=()=>setTimeout(end,260)
   // Leave a beat for the answering hand to take in the question.
   const reply=item.crew&&item.clips.length>1&&c===item.clips[0]
   source.onended=()=>setTimeout(end,item.over?0:reply?item.chat?280:115:item.cry?0:breath(item,c))
   source.start(ctx.currentTime+.01)
   if(item.asked!=null&&c.first){this.lastStartMs=performance.now()-item.asked;item.asked=null}
  })
 }
 // Something said. Out loud if anybody has recorded it, or else only the words,
 // for as long as it takes to read them.
 words(text,o={}){
  if(!this.master)return this.written(text,o)
  const lines=this.voiceList?.lines
  const has=lines&&(lines[lineKey(text,o.voice)]||lines[lineKey(text)])
  if(!has&&!this.voiceManifest&&!o.voice&&!o.fallback)return this.written(text,o)
  this.say(text,{voice:o.voice,fallback:o.fallback,at:o.at,rank:o.rank??2,r:o.r,wait:o.wait??1,by:o.by||undefined}).then(ok=>{if(!ok)this.written(text,o)})
  return true
 }
 written(text,{by='',secs=1.2+text.length/14,rank=2,group}={}){
  const sub=globalThis.document?.getElementById('subtitle');if(!sub||this.options.subtitles===false||this.captioned&&this.captioned.rank>rank)return false
  clearTimeout(this.subTimer);const item=this.captioned={rank,group};sub.textContent=(by&&!plain(text).startsWith(by)?by+': ':'')+plain(text);sub.hidden=false
  this.subTimer=setTimeout(()=>{if(this.captioned===item){this.captioned=null;sub.hidden=true}},secs*1000)
  return true
 }
 // Who is making a sound with their mouth just now, where, and how wide.
 mouths(){
  const list=[];if(!this.master)return list
  for(const stage of [this.main,this.street])for(const q of stage.on){
   if(!q.meter||q.over||!q.wake)continue
   const d=this.wave??=new Float32Array(1024);q.meter.getFloatTimeDomainData(d);let s=0;for(let i=0;i<1024;i++)s+=d[i]*d[i]
   const v=q.clip.who==='narrator'?0:clamp((Math.sqrt(s/1024)-.012)*6.5)
   // At a crowded pier the closest mouth could belong to somebody ashore.
   if(q.crew){q.at.speak?.(v);continue}
   list.push({at:q.at,witness:q.group==='witness',page:q.group==='page',text:q.clip.text,done:clamp((this.ctx.currentTime-q.since)/q.clip.seconds),v})
  }
  return list
 }
 get canSpeak(){return this.ctx?.state==='running'&&!!this.voiceList}
 caption(c,item){
  const sub=globalThis.document?.getElementById('subtitle')
  if(!sub)return
  if(!c){
   if(this.captioned===item){clearTimeout(this.subTimer);this.captioned=null;this.subTimer=setTimeout(()=>{sub.hidden=true},280)}
   return
  }
  // Whatever is called in the street stays out of a book that is being read.
  if(item.rank<3&&globalThis.document?.querySelector('#dialog:not([hidden]):not(.parley)'))return
  // A cry never writes over somebody who is telling something.
  if(this.captioned&&this.captioned!==item&&this.captioned.rank>item.rank)return
  clearTimeout(this.subTimer);this.captioned=item
  const name=item.by||title(c.who),rows=captions(c.text,c.seconds),started=performance.now()
  const show=i=>{
   if(this.captioned!==item)return
   sub.textContent=(name&&!rows[0].text.startsWith(name)?name+': ':'')+rows[i].text;sub.hidden=this.options.subtitles===false
   if(rows[i+1])this.subTimer=setTimeout(()=>show(i+1),rows[i+1].at*1000-(performance.now()-started))
  }
  show(0)
 }
}
// A new text deserves a longer breath than the next part of the same one.
export function breath(item,c){
 const next=item.clips[item.clips.indexOf(c)+1]
 if(!next)return 140
 // The narrator is silent in a close-up. Leave the actor time for the
 // business written between the two takes before starting the next one.
 if(c.line===next.line&&c.line?.includes('”')){
  const end=c.line.indexOf(c.text)
  const beat=end<0?'':c.line.slice(end+c.text.length).split('“')[0]
  if(/mitten|holds up the hand|closes your fingers|wick laid|tears a page/.test(beat))return 1030
  if(/talks to the floor|points with it|leans past|kept the piece/.test(beat))return 690
 }
 return next.first?330:140
}
