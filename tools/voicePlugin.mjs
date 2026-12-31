// Splits public/sound/voice/index.json (634 KB) into a tiny startup manifest
// (~4.9 KB raw) plus immutable content-hashed line buckets (36), per-speaker
// bark shards (79) and lazy speaker-spare shards (36) for runtime missing-clip
// recovery, carrying per-clip content hashes so every MP3 caches forever.
// Never modifies public/sound/voice/index.json on disk.
import {createHash} from 'node:crypto'
import {existsSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {lineKey,story} from '../src/soundbank.js'

const hashOf=buf=>createHash('sha256').update(buf).digest('base64url').slice(0,10)
const slugOf=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'speaker'
const isFrenchClip=f=>/\/(?:city-deux-|city-fr-|notice-fr-)/.test(f)
const spareRank=f=>/^(?:near\/settle|settle)\/|\/(?:common-|old-|child-|guard-|city-(?:deux|government|glasshouse|bellows|fr-vendor|vendor|fr-shopper|shopper)-|(?:crew|again|deck|rig|helm|cards|cargo|ashore|wages)-)/.test(f)?0:/\/(?:notice-|fire-|flood-|hurt-|alarm|warning)|^(?:drop|door)\//.test(f)?2:/^echo\//.test(f)?3:1

export function buildVoiceShards(rootDir=process.cwd()){
 const voiceDir=resolve(rootDir,'public/sound/voice')
 const indexFile=resolve(voiceDir,'index.json')
 if(!existsSync(indexFile))return {manifestName:'',manifestJson:'{}',shards:new Map(),stats:{buckets:0,barks:0,clips:0}}
 const raw=JSON.parse(readFileSync(indexFile,'utf8'))
 const clipHashCache=new Map()
 const clipHash=file=>{
  if(clipHashCache.has(file))return clipHashCache.get(file)
  const p=resolve(voiceDir,file+'.mp3')
  const h=existsSync(p)?hashOf(readFileSync(p)):''
  clipHashCache.set(file,h)
  return h
 }

 const shards=new Map() // fileName -> json string
 const add=(name,obj)=>{
  const json=JSON.stringify(obj),h=hashOf(json)
  const full=`${name}.${h}.json`
  shards.set(full,json)
  return {h,full,size:json.length}
 }

 // 1. Line buckets (36 uniform buckets keyed by last char of lineKey)
 const byBucket=new Map()
 for(const [k,clips] of Object.entries(raw.lines||{})){
  const b=k.slice(-1)
  if(!byBucket.has(b))byBucket.set(b,{lines:{},hashes:{}})
  const entry=byBucket.get(b)
  entry.lines[k]=clips
  for(const c of clips){
   const f=c[0],h=clipHash(f)
   if(h)entry.hashes[f]=h
  }
 }
 const buckets={}
 for(const [b,obj] of byBucket){
  const {h}=add('l.'+b,obj)
  buckets[b]=h
 }

 // 2. Per-speaker bark shards
 const barks={},usedSlugs=new Set()
 for(const [speaker,events] of Object.entries(raw.barks||{})){
  let slug=slugOf(speaker),n=2
  while(usedSlugs.has(slug))slug=slugOf(speaker)+'-'+(n++)
  usedSlugs.add(slug)
  const hashes={}
  for(const list of Object.values(events||{})){
   for(const c of list){
    const f=c[0],h=clipHash(f)
    if(h)hashes[f]=h
   }
  }
  const {h}=add('b.'+slug,{barks:{[speaker]:events},hashes})
  barks[speaker]=[slug,h]
 }

 // 3. Lazy speaker-spare shards (36 buckets keyed by last char of lineKey(speaker)).
 // Only fetched when a recording is missing at runtime, never during normal play.
 const speakerClips=new Map()
 for(const clips of Object.values(raw.lines||{})){
  for(const c of clips){
   const [f,sec,who]=c
   if(!who||who==='narrator'||!clipHash(f))continue
   let m=speakerClips.get(who)
   if(!m){m=new Map();speakerClips.set(who,m)}
   if(!m.has(f))m.set(f,[f,sec,who])
  }
 }
 for(const [who,events] of Object.entries(raw.barks||{})){
  if(speakerClips.has(who))continue
  for(const list of Object.values(events||{})){
   for(const c of list){
    const [f,sec]=c
    if(!clipHash(f))continue
    let m=speakerClips.get(who)
    if(!m){m=new Map();speakerClips.set(who,m)}
    if(!m.has(f))m.set(f,[f,sec,who])
   }
  }
 }
 const spareBuckets=new Map()
 for(const [who,m] of speakerClips){
  const sorted=[...m.values()].sort((a,b)=>spareRank(a[0])-spareRank(b[0])||a[0].localeCompare(b[0]))
  const fr=sorted.filter(c=>isFrenchClip(c[0])).slice(0,12)
  const en=sorted.filter(c=>!isFrenchClip(c[0])).slice(0,12)
  const keep=[...fr,...en]
  if(!keep.length)continue
  const b=lineKey(who).slice(-1)
  if(!spareBuckets.has(b))spareBuckets.set(b,{spares:{},hashes:{}})
  const entry=spareBuckets.get(b)
  entry.spares[who]=keep
  for(const c of keep){const h=clipHash(c[0]);if(h)entry.hashes[c[0]]=h}
 }
 const spares={}
 for(const [b,obj] of spareBuckets){
  const {h}=add('sp.'+b,obj)
  spares[b]=h
 }

 // 4. Tiny startup manifest: story lines + bucket hashes + bark shard map + spare shard map
 const storyLines={},storyHashes={}
 for(const [who,text] of Object.values(story)){
  for(const k of [lineKey(text,who),lineKey(text)]){
   const clips=raw.lines?.[k]
   if(clips){
    storyLines[k]=clips
    for(const c of clips){const h=clipHash(c[0]);if(h)storyHashes[c[0]]=h}
   }
  }
 }
 const manifest={story:storyLines,hashes:storyHashes,buckets,barks,spares}
 const {full:manifestName,size:manifestBytes}=add('manifest',manifest)

 return {
  manifestName,
  manifestUrl:'/assets/voice/'+manifestName,
  manifestBytes,
  shards,
  stats:{buckets:byBucket.size,barks:Object.keys(barks).length,spares:spareBuckets.size,clips:clipHashCache.size,manifestBytes}
 }
}

export function voicePlugin(){
 let rootDir=process.cwd(),built=null
 return {
  name:'kingswake-voice',
  apply:'build',
  enforce:'pre',
  configResolved(cfg){rootDir=cfg.root},
  buildStart(){built=buildVoiceShards(rootDir)},
  transform(code,id){
   if(!built?.manifestUrl)return null
   if(!id.split('?')[0].replaceAll('\\','/').endsWith('/src/audio.js'))return null
   if(!code.includes('/*__KW_VOICE_MANIFEST__*/'))return null
   return {code:code.replace("/*__KW_VOICE_MANIFEST__*/''",JSON.stringify(built.manifestUrl)),map:null}
  },
  generateBundle(){
   if(!built)return
   for(const [fileName,source] of built.shards){
    this.emitFile({type:'asset',fileName:'assets/voice/'+fileName,source})
   }
  }
 }
}
