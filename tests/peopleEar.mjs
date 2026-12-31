// X on one real roster entry, shop counter, camp villager or city counter at a time.
// Keep music, effects and bystanders out of the measurement, leaving the full
// speech path to the Web Audio output intact.
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {mkdirSync,writeFileSync} from 'node:fs'
import {fakePad} from './gamepad.mjs'
import {buildVoiceShards} from '../tools/voicePlugin.mjs'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {streetPlan,whereabouts} from '../shared/streetLife.js'
import {cities,seatCities} from '../shared/cities/blocks.js'
import {casts} from '../shared/population.js'
import {vessel} from '../shared/navy.js'
import {shipLife,watchKinds} from '../shared/shipLife.js'
import {peopleScript} from '../shared/peopleTalk.js'
import {shopPoint} from '../shared/shops.js'
import {places} from '../shared/settle/index.js'
import {sites} from '../shared/sites.js'

const atlas=loadAtlas(),all=[],streets=new Map(),women=new Set(['captain','goodwife','crone','deckhand','maid','abbess'])
const districts=new Map()
for(const port of atlas.ports){
 const d=district(atlas,port),job=streetPlan(d)
 districts.set(port.id,d)
 let r
 do r=job.next();while(!r.done)
 const list=[]
 r.value.list.forEach((q,i)=>{
  if(!whereabouts(q,660)||q.kind==='champ'||q.scene&&q.clip==='lute')return
  const {kind,as,clip,scene,job}=q
  list.push({id:port.id+'.'+i,port:port.id,voice:i%3+(women.has(as)?3:0),q:{kind,as,clip,scene,job}})
 })
 streets.set(port.id,list)
}
const height=()=>2.5
seatCities(height)
const seen=new Set()
for(const s of cities){
 const cast=casts.find(c=>c.id===s.id)
 for(const time of [660,1740]){
  const group=s.id+(time===660?' day':' night'),shift=cast.roster({time,province:{}},{height},s,1800)
  const pool=shift.filter(o=>!seen.has(o.key)),jobs=new Set()
  const take=o=>{
   const {key,as,talk,role,seed,at,name}=o
   return {group,time,id:key,cast:s.id,person:{id:o.id,key,as,talk,role,seed,at,name}}
  }
  const options=pool.filter(o=>!o.name&&!jobs.has(o.talk.activity)&&jobs.add(o.talk.activity))
  const chosen=[...new Set([...options,...pool.filter(o=>!o.name),...pool])].slice(0,20)
  for(const o of chosen){all.push(take(o));seen.add(o.key)}
  // The government wharf employs sixteen hands by day. The adjoining
  // Corvenne streets have a separate roster.
  while(s.id==='government'&&chosen.length<20){
   const p=streets.get('crown').pop()
   all.push({...p,group,time});chosen.push(p)
  }
  if(chosen.length!==20)throw Error(group+' has '+chosen.length)
 }
}
for(const [id,list] of streets)for(let i=0;i<5;i++)all.push({...list[Math.floor(i*list.length/5)],group:id,time:660})
// Real shops: 5 city shops (deux, vieux, glasshouse, bellows) + 5 old-town shops,
// using the actual shopBook.js offer() -> enter() -> event() -> sound.say() path.
const cityShopPicks=[
 ['deux',0,0],['deux',1,0],['deux',4,0],['glasshouse',0,0],['bellows',0,0]
]
for(const [cid,si,ci] of cityShopPicks){
 const s=cities.find(c=>c.id===cid),l=s.stores.shops[si],c=l.shop.counters[ci]
 const p=shopPoint(l,c.x,c.z-c.reach+1.1),w=s.stores.world(p.x,p.z)
 all.push({group:'shops',mode:'shop',time:660,id:'shop/'+l.shop.id+'/'+c.role,cityShop:cid,shopId:l.shop.id,
  keeper:c.keeper.name,line:c.keeper.lines[0],french:cid==='deux',
  walker:{x:w.x,y:l.y,z:w.z,yaw:l.a,pitch:0}})
}
for(const pid of ['crown','oak','bell','drift','ash']){
 const d=districts.get(pid),l=d.shops[0],c=l.shop.counters[0]
 const p=shopPoint(l,c.x,c.z-c.reach+1.1)
 all.push({group:'shops',mode:'shop',time:660,id:'shop/'+l.shop.id+'/'+c.role,port:pid,shopId:l.shop.id,
  keeper:c.keeper.name,line:c.keeper.lines[0],french:false,
  walker:{x:p.x,y:l.y||0,z:p.z,yaw:l.a,pitch:0},townShop:{x:l.x,z:l.z,w:l.w,d:l.d,a:l.a,y:l.y||0,shop:l.shop}})
}
// Camps: 5 bandit camp captives + 5 settlement camp villagers (including night/unrecorded evening lines).
for(const cast of casts.filter(c=>c.id.startsWith('camp.')&&c.people.some(p=>p.saved)).slice(0,5)){
 const person=cast.people.find(p=>p.saved)
 all.push({group:'camps',time:660,cast:cast.id,id:cast.id+'.'+person.id,person:{...person,at:{clip:'crouch'}}})
}
const campSites=['casimir-saw-camp','sugar-camp','chainmen-flycamp','pickerel-shoal-camp','wagon-family-camp']
for(const [i,sid] of campSites.entries()){
 const site=places.find(p=>p.id===sid),person=site.people[0],night=i>=2
 const line=(night?person.lines.evening?.[0]:person.lines.hello?.[0])||person.lines.hello?.[0]
 all.push({group:'camps',mode:'dialog',time:night?1740:660,id:'settle/'+sid+'/'+person.id,siteId:sid,
  markId:person.id,voice:person.name,line,french:false})
}
// City counters: Deux-Rives, Glasshouse and Bellows counter NPCs (converse -> sound.read).
for(const [cid,mid] of [['deux','hall'],['deux','23-4'],['glasshouse','parcels'],['bellows','brass']]){
 const site=sites.find(s=>s.id===cid),mark=site.marks.find(m=>m.id===mid)
 const text=mark.talk.nodes.first.text
 all.push({group:'counters',mode:'dialog',time:660,id:'counter/'+cid+'/'+mid,siteId:cid,
  markId:mid,voice:mark.talk.voice||'',line:text,french:cid==='deux'})
}
// Ship decks: 5 hands on each hull.
for(const [n,hull] of ['swift','frigate','dreadnought'].entries()){
 const s=vessel(n+1,atlas.ports[0],hull)
 for(let index=0;index<5;index++)all.push({group:hull,id:'ship/'+s.id+'/'+index,time:660,s,index,kind:watchKinds[index],job:shipLife(s,660,index).job})
}
// Runtime missing-recording fallback tests: (1) unrecorded line for a known speaker,
// (2) runtime 404 on an MP3 of a known speaker — another line of the SAME person must play.
all.push({group:'fallback',mode:'missingLine',time:660,id:'fallback/missing-line',voice:'qc-pierre',
 line:'Ligne introuvable pour tester le repli sur le même locuteur.',french:true})
all.push({group:'fallback',mode:'missingMp3',time:660,id:'fallback/missing-mp3',voice:'qc-maude',
 line:'Bonjour. Vous cherchez le quai ou le quai d’en face?',french:true})

if(new Set(all.map(o=>o.id)).size!==all.length)throw Error('Duplicate test ids')
const shards=buildVoiceShards()
const meter=`class Ear extends AudioWorkletProcessor {
 process(inputs){
  let peak=0
  for(const channel of inputs[0])for(const x of channel)peak=Math.max(peak,Math.abs(x))
  if(peak>.00316)this.port.postMessage([currentFrame/sampleRate,peak])
  return true
 }
}
registerProcessor('ear',Ear)`

async function listen({all,manifest,french}){
 const {Sound}=await import('/src/audio.js'),{pad}=await import('/src/pad.js')
 const {makePeople}=await import('/src/peopleRegistry.js'),{introduction}=await import('/shared/peopleTalk.js')
 const {makeShops}=await import('/src/shopBook.js'),{seatCities}=await import('/shared/cities/blocks.js')
 seatCities(()=>2.5)
 const wait=ms=>new Promise(r=>setTimeout(r,ms))
 const sound=new Sound({volume:80,voice:100,music:0,mute:false}),ctx=sound.ctx=new AudioContext({latencyHint:'interactive'})
 sound.voiceManifestUrl=manifest
 let output
 const compressor=ctx.createDynamicsCompressor.bind(ctx)
 ctx.createDynamicsCompressor=()=>output=compressor()
 sound.unlock()
 await ctx.resume()
 await ctx.audioWorklet.addModule('/meter.js')
 const tap=new AudioWorkletNode(ctx,'ear',{numberOfOutputs:0})
 output.connect(tap)
 const samples=[]
 tap.port.onmessage=e=>samples.push(e.data)
 const live=new Map(),p={id:1,hp:100,food:100,gold:50,goods:{},gear:{},closet:{}},walker={x:0,z:0,y:0,yaw:0,pitch:0}
 const g=sound.game={clock:0,p,walker,sound,w:{time:660,province:{},shops:{}},mode:'play',population:{live,hold(){}},aside:f=>f(),
  counter:{active:false,open(){this.active=true}},
  converse(site,mark){
   const root=document.querySelector('#dialog'),page=mark.talk.nodes.first
   const el=root.querySelector('.talk')
   el.textContent=page.text;el.dataset.line=page.text
   const cityFallback=site?.id==='deux'?['qc-pierre','qc-maude','qc-don','qc-kasandra']:['government','glasshouse','bellows'].includes(site?.id)?['folk-1','folk-4','folk-2','folk-6']:null
   const fallback=cityFallback?cityFallback[Math.abs([...String(mark.id||'')].reduce((a,c)=>a*31+c.charCodeAt(0),0))%cityFallback.length]:''
   sound.read(root,'.talk',null,null,mark.talk.voice||'',fallback)
  }}
 let activeShopItem=null
 const shops=g.shops=makeShops(g,{
  send(kind,a){
   if(kind==='shop'&&a.op==='hello'&&activeShopItem)shops.event({type:'shop',id:a.id,by:activeShopItem.keeper,line:activeShopItem.line,text:''})
  },
  note(){}
 })
 const api=g.people=makePeople(g,{send(){}})
 pad.setup({});window.__pad.connected=true;pad.poll()
 const button=value=>{
  window.__pad.buttons[2]={value,pressed:!!value,touched:!!value}
  window.__pad.timestamp++
  pad.poll()
 }
 const table=[],last=[]
 let take
 const utter=sound.utter.bind(sound)
 sound.utter=(clip,b,item)=>{take=clip;return utter(clip,b,item)}
 await sound.index('voice')
 await wait(350)
 try{
  for(const o of all){
   live.clear()
   take=null
   activeShopItem=null
   g.counter.active=false
   g.clock+=3;g.w.time=o.time
   const at={x:0,y:0,z:-2}
   Object.assign(walker,{x:0,y:0,z:0,yaw:0,pitch:0})
   p.ship=o.s
   g.mode=o.s?'nav':'play'
   let expected=o.voice||''
   if(o.mode==='shop'){
    activeShopItem=o
    Object.assign(walker,o.walker)
    g.townAt=()=>o.townShop?{port:{id:o.port},yaw:0,shops:[o.townShop],local:(x,z)=>({x,z}),world:(x,z)=>({x,z})}:null
    g.towns={near:()=>[]}
    const offer=shops.offer()
    if(!offer)throw Error('No shop offer for '+o.id)
    expected=o.keeper
    const start=ctx.currentTime
    button(1);if(!pad.hit('interact'))throw Error('X missed')
    offer.go()
    button(0)
    await wait(340)
    const blocks=samples.splice(0).filter(([t])=>t>=start)
    const ms=blocks.length?Math.round((blocks[0][0]-start)*1000):null
    const peak=blocks.length?Math.round(20*Math.log10(Math.max(...blocks.map(r=>r[1])))):null
    const idKey=take?.file||take?.line
    const repeat=!!idKey&&last.includes(idKey)
    const voiceOk=o.cityShop?(o.french?take?.who?.startsWith('qc-'):take?.who&&!take.who.startsWith('qc-')):(take?.who===expected)
    const wrong=!voiceOk||!!take&&french.includes(take.line)&&!o.french
    if(idKey){last.push(idKey);if(last.length>10)last.shift()}
    const row={place:o.group,id:o.id,expected,voice:take?.who,ms,peak,repeat,wrong,text:take?.line,file:take?.file}
    table.push(row)
    if(ms==null||ms>250||repeat||wrong)console.log(JSON.stringify(row))
   }else if(o.mode==='dialog'){
    g.townAt=()=>null;g.towns={near:()=>[]}
    const start=ctx.currentTime
    button(1);if(!pad.hit('interact'))throw Error('X missed')
    g.converse({id:o.siteId,name:o.siteId},{id:o.markId,talk:{name:o.voice||o.markId,voice:o.voice,nodes:{first:{text:o.line}}}})
    button(0)
    await wait(340)
    const blocks=samples.splice(0).filter(([t])=>t>=start)
    const ms=blocks.length?Math.round((blocks[0][0]-start)*1000):null
    const peak=blocks.length?Math.round(20*Math.log10(Math.max(...blocks.map(r=>r[1])))):null
    const idKey=take?.file||take?.line
    const repeat=!!idKey&&last.includes(idKey)
    const voiceOk=o.voice?take?.who===o.voice:(o.french?take?.who?.startsWith('qc-'):take?.who&&!take.who.startsWith('qc-'))
    const wrong=!voiceOk||!!take&&french.includes(take.line)&&!o.french
    if(idKey){last.push(idKey);if(last.length>10)last.shift()}
    const row={place:o.group,id:o.id,expected:expected||(o.french?'qc-*':'folk-*'),voice:take?.who,ms,peak,repeat,wrong,text:take?.line,file:take?.file}
    table.push(row)
    if(ms==null||ms>250||repeat||wrong)console.log(JSON.stringify(row))
   }else if(o.mode==='missingLine'||o.mode==='missingMp3'){
    g.townAt=()=>null;g.towns={near:()=>[]}
    if(o.mode==='missingMp3'){sound.store.drop('voice/people/qc-maude/city-deux-1');await fetch('/break-mp3')}
    const start=ctx.currentTime
    button(1);if(!pad.hit('interact'))throw Error('X missed')
    sound.say(o.line,{voice:o.voice,by:o.voice,rank:3})
    button(0)
    await wait(340)
    const blocks=samples.splice(0).filter(([t])=>t>=start)
    const ms=blocks.length?Math.round((blocks[0][0]-start)*1000):null
    const peak=blocks.length?Math.round(20*Math.log10(Math.max(...blocks.map(r=>r[1])))):null
    const wrong=take?.who!==o.voice||(o.mode==='missingMp3'&&take?.file==='people/qc-maude/city-deux-1')
    const row={place:o.group,id:o.id,expected:o.voice,voice:take?.who,ms,peak,repeat:false,wrong,text:take?.line,file:take?.file}
    table.push(row)
    if(ms==null||ms>250||wrong)console.log(JSON.stringify(row))
   }else{
    g.townAt=()=>o.port?{port:{id:o.port}}:null
    g.towns={near:()=>o.port?[{...at,who:{key:o.id,q:o.q,voice:o.voice,hail(){}}}]:[]}
    if(o.person){
     const {person,id:key}=o,{clip,prop}=person.at
     const hand={...at,shown:true,populationKey:key,talk:person.talk,prop,greet(){}}
     live.set(key,{...at,person,key,cast:{id:o.cast},hand,clip})
    }
    if(o.s)api.crew={id:o.s.id,folk:[{group:{position:at,visible:true},index:o.index,kind:o.kind,last:{job:o.job}}]}
    const offer=api.offer(walker,o.s?.id)
    if(offer?.person.id!==o.id)throw Error('Wrong offer for '+o.id+' got '+offer?.person.id)
    expected=introduction(offer.person).voice
    const start=ctx.currentTime
    button(1)
    if(!pad.hit('interact'))throw Error('X missed')
    offer.go()
    button(0)
    await wait(340)
    const blocks=samples.splice(0).filter(([t])=>t>=start)
    const ms=blocks.length?Math.round((blocks[0][0]-start)*1000):null
    const peak=blocks.length?Math.round(20*Math.log10(Math.max(...blocks.map(r=>r[1])))):null
    const repeat=!!take&&last.includes(take.line),wrong=take?.who!==expected||!!take&&french.includes(take.line)&&!expected.startsWith('qc-')||o.cast==='deux'&&!expected.startsWith('qc-')
    if(take){last.push(take.line);if(last.length>10)last.shift()}
    const row={place:o.group,id:o.id,expected,voice:take?.who,ms,peak,repeat,wrong,text:take?.line,file:take?.file}
    table.push(row)
    if(ms==null||ms>250||repeat||wrong)console.log(JSON.stringify(row))
   }
   for(const item of [...sound.main.on]){sound.stop(item);item.source?.stop()}
   await wait(60)
  }
  return table
 }finally{await ctx.close()}
}
let server,browser,limit
async function run(){
 const brokenClip='/sound/voice/people/qc-maude/city-deux-1.mp3';let breakOn=false
 server=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,hmr:false},plugins:[{name:'ear',configureServer(s){
  s.middlewares.use((req,res,next)=>{
   const url=req.url
   if(url==='/'){res.setHeader('Content-Type','text/html');return res.end('<div id="dialog"><div class="talk"></div></div><div id="subtitle"></div>')}
   if(url==='/meter.js'){res.setHeader('Content-Type','text/javascript');return res.end(meter)}
   if(url==='/break-mp3'){breakOn=true;return res.end('ok')}
   if(url.startsWith('/assets/voice/')){
    const body=shards.shards.get(url.split('/').pop())
    if(!body){res.statusCode=404;return res.end('missing shard')}
    res.setHeader('Content-Type','application/json');return res.end(body)
   }
   const clean=url.replace(/^\/v\/[^/]+\//,'/')
   // Simulate a runtime 404 on one recorded MP3 for the fallback test.
   if(breakOn&&clean===brokenClip){res.statusCode=404;return res.end('simulated missing mp3')}
   req.url=clean
   next()
  })
 }}]})
 await server.listen()
 browser=await chromium.launch({channel:'chrome',args:['--autoplay-policy=no-user-gesture-required']})
 const page=await browser.newPage()
 const fails=[]
 page.on('response',r=>{if(r.status()>=400)fails.push(r.status()+' '+new URL(r.url()).pathname)})
 page.on('pageerror',e=>console.error(e.message))
 page.on('console',m=>{if(m.type()==='log'||m.type()==='error')console.log(m.text().slice(0,260))})
 await page.addInitScript(fakePad)
 await page.goto(server.resolvedUrls.local[0])
 const french=[...peopleScript()].filter(o=>o.role==='deux'||o.role.startsWith('fr-')).map(o=>o.text)
 const rows=await page.evaluate(listen,{all,manifest:shards.manifestUrl,french})
 mkdirSync('output/crew/ear',{recursive:true})
 writeFileSync('output/crew/ear/'+(process.argv[2]||'ear')+'.json',JSON.stringify(rows,null,1))
 const bad=rows.filter(o=>o.ms==null||o.ms>250||o.wrong||o.repeat)
 console.log('404/error responses:',fails)
 console.log(rows.length+' presses, '+bad.length+' failed')
 if(bad.length)process.exitCode=1
}
try{
 await Promise.race([run(),new Promise((_,reject)=>limit=setTimeout(()=>reject(Error('Time limit')),240000))])
}finally{
 clearTimeout(limit)
 await browser?.close()
 await server?.close()
}
