import {streetStories} from '../../shared/strangers.js'
import {orcWords,orcWork,orcLife,orcGifts,orcDeck} from '../../shared/orcSpeech.js'
import {orcStreets} from '../../shared/orcStreets.js'
import {voiceParts,partOf,officerPart} from '../../shared/voiceParts.js'
// Offline inventory. Join a cue to the person in the scene before looking
// up the actor. A single actor can be a reeve, an officer and a boat hand.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {cast,script,shouts,unspoken} from './script.mjs'
import {loadAtlas} from '../../server/atlas.js'
import {district} from '../../shared/streets.js'
import {streetPlan} from '../../shared/streetLife.js'
import {household} from '../../src/wardrobe.js'
import {lineKey,plain,watchVoice,speakerOf} from '../../src/soundbank.js'
import {cast as towns} from '../../shared/cast.js'
import {casts} from '../../shared/population.js'
import {resident} from '../../shared/regard.js'
import {vendorsOf} from '../../shared/citizens.js'
import {racers} from '../../shared/youngsters.js'
import {keeperOf} from '../../shared/keepers.js'
import {roles,tales} from '../../shared/officers.js'
import {voices as yards} from '../../shared/yardTalk.js'
import {travellers} from '../../shared/wayfarers.js'
import {bowmen} from '../../shared/campCasts.js'
import {allJobs,places} from '../../shared/settle/index.js'
import {townJobs} from '../../shared/townJobs.js'
import {articles,coves,shipmate} from '../../shared/anchorages.js'
import {captains} from '../../shared/patrols.js'
import {hulls} from '../../shared/navy.js'
import {crewCast} from '../../shared/crewCalls.js'
import {introduction,peopleScript} from '../../shared/peopleTalk.js'
import {peoples} from '../../shared/peoples.js'

const groups=['Town and quests','Officers','Hunters and road','Inn and cards','Counters','Village quests','Villages','Racers']
const kinds=Object.keys(peoples).filter(k=>k!=='human')
const chars=s=>[...s].length
const sort=(a,b)=>a<b?-1:a>b?1:0
const sum=(items,k)=>items.reduce((n,r)=>n+r[k],0)

export function inventory(){
 const index=JSON.parse(readFileSync(new URL('../../public/sound/voice/index.json',import.meta.url)))
 const lines=script(),barks=shouts(),keys=new Map(),byID=new Map()
 for(const l of lines){
  const pending=unspoken.test(l.id)
  if(pending===!!index.lines[l.key])throw Error('Check pending status of '+l.id)
  const clips=l.clips.filter(c=>c.who!=='narrator').map(c=>({...c,pending}))
  keys.set(l.key,clips);byID.set(l.id,clips)
 }
 const prefix=id=>[...byID].filter(([key])=>key.startsWith(id)).flatMap(([,clips])=>clips)
 const take=(text,voice)=>{
  const clips=keys.get(lineKey(text,voice))
  if(!clips)throw Error('Missing script for '+voice+' / '+text)
  return clips
 }
 const asks=new Map()
 for(const [id,clips] of byID)if(id.startsWith('ask.')){
  const unit=id.split('.')[1],match=/^(\w+)-(\d+)$/.exec(unit)
  const name=match&&tales[match[1]]?tales[match[1]][+match[2]][0]:clips[0]?.who
  if(!asks.has(name))asks.set(name,[])
  asks.get(name).push(...clips)
 }
 const rows=[],shared=[],watch=[],captain=[],pool=[],visits=new Map()
 const handlers=[...yards].map(([key,o])=>{
  const clips=[...prefix('near.yard.'+key.replace('.','-')+'.'),...prefix('place.'+key+'.keeper.')].filter(c=>c.who===o.name)
  const count=pending=>clips.filter(c=>c.pending===pending).reduce((n,c)=>n+chars(c.text),0)
  return [key,o.name,o.people,partOf(o.name)||o.name,cast[o.name][2].replace(/^as /,''),count(false),count(true)]
 })
 const givers=new Set([...townJobs.map(j=>j.giver),...allJobs.map(j=>j.giver?.includes('.')?j.giver:j.place+'.'+j.giver)])
 function add(group,people,name,role,where,clips,dialogue){
  if(people==='human')return
  const extra=[0,1,4].includes(group)?asks.get(name)||[]:[]
  // A port contact can speak only at work, without a quest or a bark.
  if(!kinds.includes(people)||!(clips.length||group===0&&extra.length))throw Error('Check '+people+' '+name+' at '+where)
  const slot=group===1?officerPart({name,people}):partOf(name)
  if(!slot||!slot.startsWith(people+'-'))throw Error('Check casting for '+name+' at '+where+' / '+people+' / '+slot)
  const files=new Map([...clips,...extra].map(c=>[c.file,c])),other=new Set(Object.values(dialogue||{}).flat().filter(t=>typeof t==='string').map(plain))
  const voices=new Set()
  let recorded=0,pending=0
  for(const c of files.values()){
   if(c.pending)pending+=chars(c.text)
   else recorded+=chars(c.text)
   other.delete(plain(c.text))
   const actor=cast[c.who][2].match(/(?:^|, )as (.+)$/)?.[1]
   voices.add(actor||c.who)
  }
  rows.push({slot,asked:extra.reduce((n,c)=>n+chars(c.text),0),group:groups[group],people,name,role,where,voices:[...voices].join(', '),recorded,pending,other:[...other].reduce((n,t)=>n+chars(t),0),files})
 }
 // Only these cues use the town character as themselves. Farm, galley,
 // fleet, door and tavern parts sometimes borrow the same cast key.
 const townClips=[...byID].filter(([id])=>/^(quest|errand|hunt|pie)\./.test(id)||towns[id.split('.')[0]]).flatMap(([,clips])=>clips)
 const atlas=loadAtlas()
 for(const port of atlas.ports){
  const {id}=port,d=district(atlas,port),offset=d.npc.length+d.paths.length
  for(const [role,o] of Object.entries(towns[id])){
   const clips=[...townClips,...barks].filter(c=>c.who===o.name)
   add(0,resident(id,role),o.name,o.title+(givers.has(id+'.'+role)?' • quest':''),id,clips,o.lines)
  }
  for(const [i,v] of vendorsOf(d).entries()){
   const people=household(d,v,offset+i+109)
   if(v.host)add(3,people,keeperOf(id).name,'Innkeeper',id,prefix('inn.'+id+'.'))
   if(v.rival)add(3,people,v.rival.name,'Cards',id,prefix('cards.'+id+'.'))
   if(v.keeper){
    const k=v.keeper
    add(4,people,k.name,v.shop.split('.')[1],id,k.lines.flatMap((t,n)=>take(t,n&&k.voice||k.name)))
   }
  }
  const plan=streetPlan(d)
  let r
  do r=plan.next();while(!r.done)
  for(const [i,q] of r.value.list.entries())if(q.kind==='champ'){
   add(7,partOf(racers[id].name)?.split('-')[0]||household(d,q.door,i),racers[id].name,'Child',id,byID.get('kid.'+id))
  }
  const guards=d.paths.flatMap((p,i)=>{
   if(p.kind!=='guard')return []
   const [x,z]=p.points[0]
   return [household(d,{x,z},d.npc.length+i+109)]
  })
  if(guards.some(k=>k!=='human'))watch.push([id,guards.join(', '),watchVoice[id],sum([...byID.get(id+'.warning'),...byID.get(id+'.alarm')].map(c=>({n:chars(c.text)})),'n')])
 }
 for(const people of kinds){
  for(const [i,[name]] of tales[people].entries())add(1,people,name,roles[i],'Hired / Freed',prefix('fleet.'+people+(i+1)+'.'))
  const cues=[...prefix('fleet.'+people+'.prize-'),...prefix('answer.'+people+'.')]
  captain.push([people,cues[0].who,...['fleet','answer'].map(k=>cues.filter(c=>c.file.startsWith(k+'/')).reduce((n,c)=>n+chars(c.text),0))])
 }
 for(const p of bowmen)add(2,p.people,p.name,'Hunter','siege',prefix('hunt.bows.'+p.id+'-'))
 for(const [role,people] of Object.entries({mews:'elf',ore:'dwarf',orcs:'orc'})){
  const o=travellers.get(role)
  add(2,people,o.name,o.title,'road.'+role,prefix('near.road.'+role+'.'))
 }
 for(const c of casts)if(c.village)for(const p of c.people){
  const o=p.person
  if(!o||p.people==='human')continue
  if(o.generated){
   const a=introduction({...p,id:p.key,kind:p.as,generated:true,sex:o.sex,age:o.age,place:c.id})
   shared.push([p.people,p.name,o.craft,p.key,p.voice||introduction({...p,people:'human',kind:p.as,place:c.id}).voice,a.slot])
  }else{
   const quest=givers.has(p.key)
   add(quest?5:6,p.people,p.name,(o.kid||o.age<16?'Child • ':'')+(o.craft||o.role||p.id),c.id,prefix('near.settle.'+p.key+'.'),o.lines)
  }
 }
 for(const p of places)for(const o of p.people||[]){
  if(!visits.has(o.name))visits.set(o.name,new Set())
  visits.get(o.name).add(o.people||o.race||p.race)
 }
 // Order the work by role, then by the amount of speech a player will hear.
 rows.sort((a,b)=>groups.indexOf(a.group)-groups.indexOf(b.group)||b.recorded+b.pending-a.recorded-a.pending||sort(a.name,b.name))
 const crew=new Set([...peopleScript()].filter(q=>q.role==='crew'&&crewCast.includes(q.voice)).map(q=>'people/'+q.voice+'/'+q.id))
 for(const [name,filter] of [
  ['Watch',c=>c.who.startsWith('watch-')&&!c.event?.startsWith('camp-')&&/^(town|watch|bark|hello)\//.test(c.file)],
  ['Raiders and camp calls',c=>c.event&&c.who.startsWith('bandit-')||c.event?.startsWith('camp-')],
  ['Captain calls',c=>c.event&&c.who.startsWith('captain-')&&!c.event?.startsWith('camp-')],
  ['Crew stations',c=>c.event?.startsWith('aboard-')||crew.has(c.file)],
  ['Street conversations',c=>/^g\d+\./.test(c.event)]
 ]){
  const clips=[...barks,...[...byID.values()].flat()].filter(filter)
  pool.push([name,clips.length,clips.filter(c=>!c.pending).reduce((n,c)=>n+chars(c.text),0),clips.filter(c=>c.pending).reduce((n,c)=>n+chars(c.text),0)])
 }
 return {rows,shared,watch,captain,pool,visits,lines,barks,handlers}
}

function report({rows,shared,watch,captain,pool,visits,lines,barks,handlers}){
 const out=[],p=t=>out.push(t,'')
 const table=(labels,body)=>{
  const line=cells=>'| '+cells.map(s=>String(s).replaceAll('|',' / ').replaceAll('\n',' ')).join(' | ')+' |'
  out.push(line(labels),line(labels.map(()=> '---')),...body.map(line),'')
 }
 const unique=new Map(rows.flatMap(r=>[...r.files]))
 const files=[...unique.values()],total=items=>items.reduce((n,c)=>n+chars(c.text),0)
 const active=rows.filter(r=>r.recorded)
 p('# Voices of the six peoples')
 const schedule=[],detail=[]
 for(const people of ['orc','dwarf','elf','gral','vesk','krell']){
  const fresh=lines.filter(l=>l.id.startsWith('hello.'+people+'-'))
  if(!fresh.length)continue
  const clips=fresh.flatMap(l=>l.clips)
  const roles=lines.filter(l=>l.id.startsWith('recast.'+people+'-')).flatMap(l=>l.clips)
  const groups=['Greetings, work and customs','Street conversations','Ship stations, orders and replies','Watch and battle','Children']
  const buckets=groups.map(()=>[])
  for(const {id,clips} of fresh){
   const key=id.split('.')[2].replace(/-\d+$/,'')
   const i=id.includes('-young')?4:key.startsWith('street')?1:
    key.startsWith('aboard-')||key in orcDeck||key==='watch'?2:
    /^(law|alarm|uneasy|memory|idle|spot|attack|fear|surrender|victory|hurt|die|board|patrol|relief|bear|charge)$/.test(key)?3:0
   buckets[i].push(...clips)
  }
  schedule.push([people+' · named roles',total(roles),schedule.length+1])
  groups.forEach((g,i)=>schedule.push([people+' · '+g,total(buckets[i]),schedule.length+1]))
  detail.push([people,streetStories[people].length,streetStories[people].filter(s=>s.parts.length===3).length,clips.length,total(clips),total([...new Map(clips.map(c=>[c.text,c])).values()]),total(roles)])
 }
 table(['Group','Characters','Order of importance'],schedule)
 p('Record orcs first after voice selection. Characters count each performance once, excluding directions. Named roles include existing cues awaiting a new reader. The distinct column counts identical ambient subtitles once across performers.')
 table(['People','Scenes','Trios','New takes','Ambient characters','Distinct','Named recasts'],detail)
 p('## Performance notes')
 p('Hull origin sets the watch on dwarf, elf and orc vessels. A hired captain brings a watch of their own people to a common hull. Named officers keep their individual parts. Street exchanges need two or three neighbours in earshot. At cliff settlements those neighbours can be generated residents.')
 p('Dwarves say *dar* for true to measure, *bren* for a working partner and *tull* for an allowance. They call small change *shavings* and reckon prices in crowns. Leave a beat for the other hand to dispute the figure.')
 p('Elves use *ava* for a welcome, *ith* for something still living, *sai* for a beloved one. Let a long interval go by in the space of a breath.')
 p('Gral say *omm* to ask for quiet, *dun* for the deep, *hu* for shared breath. Hold the space after a thought. A reply may come only after the sound has died away.')
 p('Vesk say *sess* for safe footing, *iss* for a debt, *sava* to release it. Keep the terms clear and the voice low. A warning can sound like an invitation.')
 p('Krell call *kir* for first claim, *tek* for a handoff and *ra* for the sudden quiet before a drop. Pick up cut-off lines quickly. Give the last line space.')
 p('Regenerate from the game root with `node tools/audio/recast.mjs > docs/people-voices.md`. This reads the local cast, recording index and actual harbour plans. No recording service is involved.')
 p('## Recording order')
 p('1. Recast the named town speakers and quest contacts. Keep one distinctive performer per principal. In the orc pass start with Nell Hake, Rue Moss, Mogra and the other town speakers below. Keep language and accent where the scene calls for them.\n2. Recast the officers, the two hunters and the road parties. Keep each officer across hiring, rescue and orders. Cut the shared prize and signal replies once per people.\n3. Recast innkeepers, card players and shopkeepers. Split shared counter files by the new reader before replacing audio.\n4. Record the village quest givers, then the remaining villagers and racers with the corresponding ambient cast. Give children only the young part. Use the household decisions below for seasonal visitors.')
 p('There are **'+active.length+' roles with indexed speech** under '+new Set(active.map(r=>r.name)).size+' distinct names, plus '+(rows.length-active.length)+' roles with pending speech only. The '+shared.length+' additional named residents in the last table share ambient words. Count each character at each location separately when scheduling a recast.')
 p('The named roles include '+sum(rows,'recorded')+' recorded characters and '+sum(rows,'pending')+' pending characters if each has a separate performance. Counting each existing file path once gives '+total(files.filter(c=>!c.pending))+' recorded and '+total(files.filter(c=>c.pending))+' pending. This includes '+sum(rows,'asked')+' characters in the new `ask.*` conversations. Shared and variable parts below are separate. Service charges are outside this count.')
 table(['Priority group',...kinds,'Recorded','Pending','Roles'],[...groups,'Total'].map(g=>{
  const all=g==='Total'?rows:rows.filter(r=>r.group===g)
  return [g,...kinds.map(k=>{const a=all.filter(r=>r.people===k);return sum(a,'recorded')+sum(a,'pending')}),sum(all,'recorded'),sum(all,'pending'),all.length]
 }))
 p('People columns include recorded and pending text. Each spoken Unicode character counts once, including spaces and punctuation. Delivery notes, markup and narrator clips are excluded. “Other” counts distinct additional text in the person’s own dialogue lists outside these takes. It excludes quest prose, menu choices and ambient pools. This is a cast and script audit. It follows the speaker attached to each cue and excludes unattributed quotations. Review existing performances by ear before commissioning replacements.')
 table(['People','Roles','Recorded','Pending','Other dialogue','Shared residents'],kinds.map(k=>{
  const a=rows.filter(r=>r.people===k)
  return [k,a.length,sum(a,'recorded'),sum(a,'pending'),sum(a,'other'),shared.filter(r=>r[0]===k).length]
 }))
 p('## Orc recording order')
 const fresh=lines.filter(l=>l.id.startsWith('hello.orc-')),takes=fresh.flatMap(l=>l.clips)
 const uniqueTakes=[...new Map(takes.map(c=>[c.text,c])).values()]
 const recast=lines.filter(l=>l.id.startsWith('recast.orc-')).flatMap(l=>l.clips)
 p('The new script has **'+total(uniqueTakes)+' distinct spoken characters** in '+uniqueTakes.length+' different lines. The '+takes.length+' readings total **'+total(takes)+' characters**. Recasting existing roles adds '+total(recast)+' characters across '+recast.length+' clips. This includes the conversations at work, updated trade replies and yard hands. Do not add the inventory above a second time.')
 const bands=['Meetings, standing, weather and seasons','Work, households, trade and personal space','Street pairs and trios','Watch, raiders, riders and danger','Orders and replies aboard','Duty stations','Children','Local news, deeds and customs','Great beast gifts']
 const buckets=bands.map(()=>[])
 for(const {id,clips} of fresh){
  const [,voice,part]=id.split('.'),key=part.replace(/-\d+$/,'')
  const i=voice.includes('young')?6:key.startsWith('street')?2:key.startsWith('aboard-')?4:
   key in orcWords?0:key in orcWork?1:key in orcLife?7:key in orcGifts?8:key in orcDeck?5:3
  buckets[i].push(...clips)
 }
 table(['New speech by priority','Takes','Characters'],bands.map((label,i)=>[label,buckets[i].length,total(buckets[i])]))
 const trios=orcStreets.filter(s=>s.parts.length===3).length
 p('The '+orcStreets.length+' street conversations include '+trios+' trios and '+(orcStreets.length-trios)+' pairs. The ship has '+buckets[4].length/2+' calls with replies. The register stays dry, quick and direct. A familiar insult makes room for a friend. Vak means hold still. A dru is a hearth. A mok is a trusted mate.')
 p('Street speakers have to be awake, visible to the listener and within twelve metres. They take turns and leave the floor to a conversation or a fight. A street scene rests twenty minutes. The same recent lines are withheld for ten minutes on shore. A job only becomes fresh news if the listener finished it in this session. Great beast stories use gifts already earned. An unnamed deck hand follows the ship’s people when no individual origin is given.')
 p('All new recordings are pending until their keys appear in the voice index. The recording files use the hello/orc- and recast/orc- prefixes. Existing subtitles and recordings retain their own keys. Replaced clips are excluded from new recording jobs.')
 p('## Streaming baseline')
 p('Before recording the new parts, the unchanged index covers 12,398 clips. The full index is 861,556 bytes. The startup manifest is 5,008 bytes, with 36 line buckets, 94 speaker banks and 36 spare buckets fetched on demand. Node 26.14 retained about 14 KB per parsed manifest and 3.33 MB per full index. These estimates use the change in heap after garbage collection across 1,000 manifest copies and 12 index copies. The client loads each shore book on demand. In a separate Node run the five new books together added about 3.34 MB of retained heap after loading the orc book. These estimates exclude decoded sound, which has its own 48 MB cache limit.')
 p('## Casting sheet')
 p('Every named role has a new part. The longest stay on the annual route settles the household of each seasonal visitor. These visitors keep the same part at both stops. The four largest orc camps require 31 individual leads across the orc cast. Each other people has 25. In addition to the ten original parts, m5 and m6 are men, x1 and x2 cover either adult register, and young2 and young3 keep children distinct.')
 p('The release owner fills the empty recording IDs in `tools/audio/cast.json`. The four m parts and four f parts are adult men and women. The shared old and young parts must work for either sex. The young part is a child. The village thresholds are under 16 for children and 58 or older for elders. A child model always keeps a child’s voice. Until a slot has its own lines in `shared/strangers.js`, the game keeps the current readings. Pending lines use their own subtitles.')
 for(const k of kinds){
  p('### '+peoples[k].many)
  table(['Slot','Speaker','Direction'],Object.entries(cast).filter(([id])=>id.startsWith(k+'-')).map(([id,v])=>{
   const who=id.includes('-lead')?voiceParts[id]?.[0]||shared.find(r=>r[5]===id)?.[1]:'Shared'
   return [id,who,v[2].replace(who+'. ','')]
  }))
 }
 p('## Named roles')
 p('“Reader” is the current cast key or the actor it borrows. The same actor can play unrelated people. Change the listed role only. The town roll uses `resident`, the inn, cards and counters use the model’s household roll, racers retain their assigned part across street layout changes, and villages use the individual before the settlement. Shop stock and the town founders can differ from the keeper. The road group marked orcs identifies Gorza Splitoak although the walking model currently uses a human likeness. Dorn Flint’s individual dwarf entry takes precedence over his human settlement.')
 for(const group of groups){
  p('### '+group)
  table(['People','Name','Role','Place or origin','Old reader','New part','Recorded','Pending','Of which ask','Other'],rows.filter(r=>r.group===group).map(r=>[r.people,r.name,r.role,r.where,r.voices,r.slot,r.recorded,r.pending,r.asked,r.other]))
 }
 p('### Seasonal households')
 p('The long stay at home determines each visitor’s people. The two human visitors keep human parts. The officer Kes and the racer Kes have separate keys.')
 const stays=places.flatMap(o=>(o.people||[]).filter(p=>p.days).map(p=>({place:o.id,people:p.people||p.race||o.race,name:p.name,span:(p.days[1]-p.days[0]+144)%144})))
 table(['Name','Home','Visit','People','Part'],[...Map.groupBy(stays,r=>r.name)].filter(([,a])=>a.length>1).map(([name,a])=>{
  const [home,visit]=a.sort((x,y)=>y.span-x.span)
  return [name,home.place,visit.place,home.people,partOf(name)||name]
 }))
 p('## Shared parts and changing rosters')
 p('Keep these counts separate. A named captain can draw from a common bank and has zero exclusive characters there. Count the bank once across all guards, crew members or handlers who share it.')
 table(['People','Current prize and flag reader','Prize','Signal replies'],captain)
 p('A prize captain takes the hull’s people in `server/flotilla.js`. Before capture, the named rover calls belong to the ship in `shared/seaTalk.js`. A hull alone does not establish the original speaker’s people. Recast those calls for continuity if the same captain stays. Check the escorts separately.')
 table(['Hunt or ship','Lead hull people','Current unique reader','Recorded characters','Pending'],captains.map(c=>{
  const clips=lines.filter(q=>q.id.startsWith('captain.'+c.id+'.')).flatMap(q=>q.clips)
  const h=hulls[c.hull]
  return [c.name,h.people+(h.enemy?' (enemy only)':''),clips[0]?.who||'shared',total(clips),0]
 }))
 p('The five roaming skippers share hail, gun, deck and defeat calls. The company number chooses the reader. A boarding party uses `shipmate(company, seat)` and the prize uses the hull. The written ultimatum appears in a message and has no dedicated recording.')
 table(['Skipper','Reader','Shared captain bank','Written ultimatum'],articles.map(([name,line],i)=>{
  const v=speakerOf('captain',i)
  return [name,v,total(barks.filter(c=>c.who===v&&!c.event.startsWith('camp-'))),chars(plain(line))]
 }))
 p('A cove’s shore leader is its last hand. After the first watch the crew grows on odd rounds and shrinks on even ones. The table samples the full repeating cycle from `server/anchorages.js`. All these names share encounter calls. Fort Mortice has no individual non-human assignment.')
 table(['Cove','Name','First appearance','Possible shore peoples','Exclusive characters'],coves.filter(c=>!c.fort).flatMap(c=>c.names.map((n,i)=>{
  const at=r=>shipmate(c.seed+r,r===0?c.members.length-1:r%2?c.members.length:1)
  return [c.id,n,at(i),[...new Set(Array.from({length:8},(_,j)=>at(i+2*j)))].join(', '),0]
 })))
 p('### Watches, crews and handlers')
 p('Street guards have post keys. The last column covers only the two local calls. Recast those by post, then move the shared law and combat calls to the same voices. Keep the orc bear riders on the same part on foot and mounted.')
 table(['Town','Guard posts in order','Watch reader','Warning and alarm'],watch)
 p('The eight calling stations speak by muster number. A ninth sailor can be present on deck. Only officers have individual identities on the regular deck. Boarders, Gral hook bearers, camp fighters and dog handlers use shared battle calls. Named land chiefs have no non-human assignment. The yard and livery hands belong to the garrison of their post. The four travelling hands serve the human farms. Check the mounted traders and the stable counters in the named tables.')
 table(['Shared pool','Takes','Recorded','Pending'],pool)
 p('### Livestock and livery handlers')
 p('The yard and livery dialogue below is outside the named totals. Keep existing human takes. Livery counts include the introductory scenes.')
 table(['Yard','Name','People','Part','Reader','Recorded','Pending'],handlers)
 p('### Named residents with zero exclusive characters')
 p('These generated residents have stable names and keys. They use the ambient script. Once the new readings are available, switch by slot without recording a copy for each name.')
 table(['People','Name','Work','Key','Current reader','Slot'],shared)
 return out.join('\n')
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href)process.stdout.write(report(inventory()))
