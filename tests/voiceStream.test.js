import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,writeFileSync,mkdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {hashOf} from '../server/library.js'
import {resolve} from 'node:path'
import {buildVoiceShards} from '../tools/voicePlugin.mjs'
import {assetPlugin} from '../tools/assetPlugin.mjs'
import {unspoken} from '../tools/audio/script.mjs'
import {Sound} from '../src/audio.js'
import {lineKey,story} from '../src/soundbank.js'

const root=resolve(import.meta.dirname,'..')
const rawIndex=JSON.parse(readFileSync(resolve(root,'public/sound/voice/index.json'),'utf8'))
const built=buildVoiceShards(root)
const ext=rawIndex.ext??'mp3'
const clipUrl=new RegExp('^/v/[A-Za-z0-9_-]{10}/sound/voice/.+[.]'+ext+'$')

test('a WebM bank hashes the Opus bytes and serves the same extension in development and release',t=>{
 const dir=mkdtempSync(resolve(tmpdir(),'kw-voice-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const voice=resolve(dir,'public/sound/voice')
 mkdirSync(voice,{recursive:true})
 const index={ext:'webm',lines:{abcd:[['one',2,'pilot'],['two',2,'mate']]},barks:{}}
 writeFileSync(resolve(voice,'index.json'),JSON.stringify(index))
 writeFileSync(resolve(voice,'one.webm'),'Opus')
 writeFileSync(resolve(voice,'two.mp3'),'MP3')
 const sound=new Sound({})
 sound.voiceList=index
 assert.equal(sound.voiceUrl('one'),'/sound/voice/one.webm')
 const {shards,manifestName}=buildVoiceShards(dir)
 sound.voiceManifest=JSON.parse(shards.get(manifestName))
 sound.voiceList={lines:{},barks:{}}
 sound.voiceHashes=JSON.parse(shards.get('l.d.'+sound.voiceManifest.buckets.d+'.json')).hashes
 assert.equal(sound.voiceUrl('one'),'/v/'+hashOf('Opus')+'/sound/voice/one.webm')
 assert.equal(sound.voiceHashes.two,hashOf('MP3'))
 const assets=assetPlugin()
 assets.configResolved({command:'build',publicDir:resolve(dir,'public')})
 const {code}=assets.transform('/*__KW_ASSETS__*/{}','/src/asset.js')
 assert.deepEqual(Object.keys(JSON.parse(code)),['/sound/voice/index.json'])
})

test('a missing WebM on a static host plays the MP3 of the same line',async t=>{
 const sound=new Sound({}),calls=[]
 sound.ctx=makeFakeCtx()
 sound.voiceList={ext:'webm'}
 t.mock.method(globalThis,'fetch',async url=>{
  calls.push(url)
  return url.endsWith('.webm')?new Response(null,{status:404}):new Response(new Uint8Array(2048))
 })
 assert.equal((await sound.decode('voice/pilot/meet')).length,2048)
 assert.deepEqual(calls,['/sound/voice/pilot/meet.webm','/sound/voice/pilot/meet.mp3'])
})

function makeFakeCtx(){
 return {
  currentTime:0,
  state:'running',
  createBufferSource(){
   const s={buffer:null,playbackRate:{value:1},connect(){return this},disconnect(){},start(){setTimeout(()=>s.onended?.(),5)},stop(){}}
   return s
  },
  createGain(){return {gain:{value:1,setTargetAtTime(){}},connect(){return this},disconnect(){}}},
  createAnalyser(){return {fftSize:1024,getFloatTimeDomainData(){},connect(){return this},disconnect(){}}},
  createPanner(){return {positionX:{value:0},positionY:{value:0},positionZ:{value:0},connect(){return this},disconnect(){}}},
  createBiquadFilter(){return {frequency:{value:22000,setTargetAtTime(){}},Q:{value:0},connect(){return this},disconnect(){}}},
  async decodeAudioData(ab){return {length:Math.max(1000,ab.byteLength),numberOfChannels:1,duration:.02}}
 }
}

test('buildVoiceShards produces a tiny manifest covering every line, bark and clip hash',()=>{
 assert.ok(built.manifestUrl.startsWith('/assets/voice/manifest.'))
 assert.ok(built.manifestBytes<10000,'manifest should stay tiny, got '+built.manifestBytes)
 const manifest=JSON.parse(built.shards.get(built.manifestName))
 assert.equal(Object.keys(manifest.buckets).length,36)
 assert.equal(Object.keys(manifest.barks).length,Object.keys(rawIndex.barks).length)
 // Story lines are inline in the manifest for instant startup speech.
 for(const [id,[who,text]] of Object.entries(story)){
  if(unspoken.test('story.'+id))continue
  const k=manifest.story[lineKey(text,who)]?lineKey(text,who):lineKey(text)
  assert.ok(manifest.story[k],'story line missing: '+text)
  for(const [file] of manifest.story[k])assert.match(manifest.hashes[file],/^[A-Za-z0-9_-]{10}$/)
 }
 // Reconstruct all lines from the 36 buckets and verify 100% parity.
 const allLines={},allHashes={...manifest.hashes}
 for(const [b,h] of Object.entries(manifest.buckets)){
  const shard=JSON.parse(built.shards.get(`l.${b}.${h}.json`))
  Object.assign(allLines,shard.lines)
  Object.assign(allHashes,shard.hashes)
 }
 assert.equal(Object.keys(allLines).length,Object.keys(rawIndex.lines).length)
 for(const [k,clips] of Object.entries(rawIndex.lines)){
  assert.deepEqual(allLines[k],clips)
  for(const [file] of clips)assert.match(allHashes[file],/^[A-Za-z0-9_-]{10}$/)
 }
 // Reconstruct all barks from per-speaker shards and verify 100% parity.
 const allBarks={}
 for(const [who,[slug,h]] of Object.entries(manifest.barks)){
  const shard=JSON.parse(built.shards.get(`b.${slug}.${h}.json`))
  Object.assign(allBarks,shard.barks)
  for(const list of Object.values(shard.barks[who]))for(const [file] of list)assert.match(shard.hashes[file],/^[A-Za-z0-9_-]{10}$/)
 }
 assert.deepEqual(allBarks,rawIndex.barks)
})

test('Sound streams voice shards lazily, resolves immutable clip URLs, and evicts decoded buffers past 48 MB',async()=>{
 const fetched=[]
 const origFetch=globalThis.fetch
 globalThis.fetch=async url=>{
  fetched.push(url)
  if(url.startsWith('/assets/voice/')){
   const name=url.slice('/assets/voice/'.length)
   const body=built.shards.get(name)
   assert.ok(body,'missing shard '+name)
   return {ok:true,status:200,headers:new Map(),async json(){return JSON.parse(body)}}
  }
  assert.match(url,clipUrl,'clip URL must be content-hashed: '+url)
  return {ok:true,status:200,headers:new Map(),async arrayBuffer(){return new ArrayBuffer(2048)}}
 }
 try{
  const sound=new Sound({})
  assert.equal(sound.store.limit,48e6,'LRU cap should be 48 MB')
  sound.voiceManifestUrl=built.manifestUrl
  sound.ctx=makeFakeCtx()
  sound.master=sound.ctx.createGain()
  sound.speech=sound.ctx.createGain()
  sound.cries=sound.ctx.createGain()

  // Initial voice index only fetches the tiny manifest.
  await sound.index('voice')
  assert.deepEqual(fetched,[built.manifestUrl])

  // Speaking a non-story line fetches only the single bucket needed + its immutable clip.
  const sampleKey=Object.keys(rawIndex.lines).find(k=>!built.shards.get(built.manifestName).includes(k))
  const [sampleFile]=rawIndex.lines[sampleKey][0]
  // Put a known line directly via ensureVoiceBucket and verify voiceUrl is immutable.
  await sound.ensureVoiceBucket(sampleKey.slice(-1))
  assert.match(sound.voiceUrl(sampleFile),clipUrl)
  assert.equal(fetched.length,2,'only manifest + 1 bucket fetched')

  // Bark speaker loads only that speaker shard.
  const speaker=Object.keys(rawIndex.barks).find(who=>rawIndex.barks[who].meet?.length)
  assert.ok(speaker)
  const barks=await sound.ensureBarkSpeaker(speaker)
  assert.ok(barks.meet.length>0)
  assert.equal(fetched.length,3,'only 1 bark shard fetched')

  // LRU eviction at 48 MB cap: put 4 buffers of 20 MB each -> oldest evicted.
  sound.store.put('v1',Promise.resolve(),20e6)
  sound.store.put('v2',Promise.resolve(),20e6)
  sound.store.put('v3',Promise.resolve(),20e6)
  assert.equal(sound.store.get('v1'),undefined)
  assert.ok(sound.store.get('v2')&&sound.store.get('v3'))
  assert.ok(sound.store.size<=48e6)
 }finally{
  globalThis.fetch=origFetch
 }
})

test('prefetchNearby prioritizes greetings, caps concurrency, and starts nearby speech within 60 ms',async()=>{
 let active=0,maxActive=0
 const order=[]
 const origFetch=globalThis.fetch
 globalThis.fetch=async url=>{
  active++;if(active>maxActive)maxActive=active
  await new Promise(r=>setTimeout(r,8))
  active--
  order.push(url)
  if(url.startsWith('/assets/voice/')){
   const body=built.shards.get(url.slice('/assets/voice/'.length))
   return {ok:true,status:200,headers:new Map(),async json(){return JSON.parse(body)}}
  }
  return {ok:true,status:200,headers:new Map(),async arrayBuffer(){return new ArrayBuffer(1024)}}
 }
 try{
  const sound=new Sound({})
  sound.voiceManifestUrl=built.manifestUrl
  sound.ctx=makeFakeCtx()
  sound.master=sound.ctx.createGain()
  sound.speech=sound.ctx.createGain()
  sound.cries=sound.ctx.createGain()
  sound.preMax=2

  await sound.index('voice')
  const speakers=Object.keys(rawIndex.barks).filter(w=>rawIndex.barks[w].meet?.length).slice(0,4)
  sound.prefetchNearby({
   speakers,
   lines:[{text:story.steel[1],voice:story.steel[0],priority:1}]
  })
  // Wait for prefetch queue to drain.
  const deadline=Date.now()+2000
  while((sound.preQueue.length||sound.preInFlight)&&Date.now()<deadline)await new Promise(r=>setTimeout(r,10))
  assert.equal(sound.preQueue.length,0)
  assert.ok(maxActive<=2,'concurrency cap exceeded: '+maxActive)

  // Now speak a prefetched greeting and check startup latency (< 60 ms).
  const ok=sound.bark(speakers[0],'meet',{rank:2})
  assert.equal(ok,true)
  await new Promise(r=>setTimeout(r,20))
  assert.ok(typeof sound.lastStartMs==='number'&&sound.lastStartMs<60,'expected <60 ms speech start, got '+sound.lastStartMs)

  // Also test say() with prefetched story line.
  sound.lastStartMs=null
  const said=await sound.say(story.steel[1],{voice:story.steel[0]})
  assert.equal(said,true)
  await new Promise(r=>setTimeout(r,20))
  assert.ok(typeof sound.lastStartMs==='number'&&sound.lastStartMs<60,'expected <60 ms say() start, got '+sound.lastStartMs)
 }finally{
  globalThis.fetch=origFetch
 }
})

test('missing recording at runtime falls back to another recorded line of the same person, never silence',async()=>{
 const manifest=JSON.parse(built.shards.get(built.manifestName))
 assert.equal(Object.keys(manifest.spares).length,36)
 const broken='people/qc-maude/city-deux-1'
 const origFetch=globalThis.fetch
 globalThis.fetch=async url=>{
  if(url.startsWith('/assets/voice/')){
   const body=built.shards.get(url.slice('/assets/voice/'.length))
   assert.ok(body,'missing shard '+url)
   return {ok:true,status:200,headers:new Map(),async json(){return JSON.parse(body)}}
  }
  if(url.includes('/'+broken+'.'+ext))return {ok:false,status:404,headers:new Map()}
  return {ok:true,status:200,headers:new Map(),async arrayBuffer(){return new ArrayBuffer(2048)}}
 }
 try{
  const sound=new Sound({})
  sound.voiceManifestUrl=built.manifestUrl
  sound.ctx=makeFakeCtx()
  sound.master=sound.ctx.createGain()
  sound.speech=sound.ctx.createGain()
  sound.cries=sound.ctx.createGain()
  const played=[]
  const origUtter=sound.utter.bind(sound)
  sound.utter=(c,b,item)=>{played.push(c);return origUtter(c,b,item)}
  await sound.index('voice')

  // Unrecorded French line for qc-pierre -> plays another recorded French line of qc-pierre.
  const ok1=await sound.say('Ligne jamais enregistrée pour le test.',{voice:'qc-pierre'})
  assert.equal(ok1,true)
  await new Promise(r=>setTimeout(r,30))
  assert.equal(played.at(-1)?.who,'qc-pierre')
  assert.match(played.at(-1)?.file,/city-(?:deux|fr)-/)

  sound.quiet()
  // Runtime 404 on an existing MP3 of qc-maude -> recovers with another clip of qc-maude.
  const ok2=await sound.say('Bonjour. Vous cherchez le quai ou le quai d’en face?',{voice:'qc-maude'})
  assert.equal(ok2,true)
  await new Promise(r=>setTimeout(r,30))
  assert.equal(played.at(-1)?.who,'qc-maude')
  assert.notEqual(played.at(-1)?.file,broken)

  sound.quiet()
  // Unrecorded city shopkeeper falls back to matching accent/sex voice.
  const ok3=await sound.say('Bienvenue chez Alice Leduc. / Welcome to my shop.',{voice:'Alice Leduc',by:'Alice Leduc',sex:'w',place:'deux'})
  assert.equal(ok3,true)
  await new Promise(r=>setTimeout(r,30))
  assert.match(played.at(-1)?.who,/^qc-/)
 }finally{
  globalThis.fetch=origFetch
 }
})
