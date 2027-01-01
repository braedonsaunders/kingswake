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
 const rows=[],shared=[],watch=[],captain=[],pool=[],visits=new Map()
 const handlers=[...yards].map(([key,o])=>{
  const clips=[...prefix('near.yard.'+key.replace('.','-')+'.'),...prefix('place.'+key+'.keeper.')].filter(c=>c.who===o.name)
  const count=pending=>clips.filter(c=>c.pending===pending).reduce((n,c)=>n+chars(c.text),0)
  return [key,o.name,cast[o.name][2].replace(/^as /,''),count(false),count(true)]
 })
 const givers=new Set([...townJobs.map(j=>j.giver),...allJobs.map(j=>j.giver?.includes('.')?j.giver:j.place+'.'+j.giver)])
 function add(group,people,name,role,where,clips,dialogue){
  if(people==='human')return
  if(!kinds.includes(people)||!clips.length)throw Error('Check '+people+' '+name+' at '+where)
  const files=new Map(clips.map(c=>[c.file,c])),other=new Set(Object.values(dialogue||{}).flat().filter(t=>typeof t==='string').map(plain))
  const voices=new Set()
  let recorded=0,pending=0
  for(const c of files.values()){
   if(c.pending)pending+=chars(c.text)
   else recorded+=chars(c.text)
   other.delete(plain(c.text))
   const actor=cast[c.who][2].match(/(?:^|, )as (.+)$/)?.[1]
   voices.add(actor||c.who)
  }
  rows.push({group:groups[group],people,name,role,where,voices:[...voices].join(', '),recorded,pending,other:[...other].reduce((n,t)=>n+chars(t),0),files})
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
   add(7,household(d,q.door,i),racers[id].name,'Child',id,byID.get('kid.'+id))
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
   shared.push([p.people,p.name,o.craft,p.key,a.voice,a.slot])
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

export function report({rows,shared,watch,captain,pool,visits,lines,barks,handlers}){
 const out=[],p=t=>out.push(t,'')
 const table=(labels,body)=>{
  const line=cells=>'| '+cells.map(s=>String(s).replaceAll('|',' / ').replaceAll('\n',' ')).join(' | ')+' |'
  out.push(line(labels),line(labels.map(()=> '---')),...body.map(line),'')
 }
 const unique=new Map(rows.flatMap(r=>[...r.files]))
 const files=[...unique.values()],total=items=>items.reduce((n,c)=>n+chars(c.text),0)
 const active=rows.filter(r=>r.recorded)
 p('# Voices of the six peoples')
 p('Regenerate from the game root with `node tools/audio/recast.mjs > docs/people-voices.md`. This reads the local cast, recording index and actual harbour plans. No recording service is involved.')
 p('## Recording order')
 p('1. Recast the named town speakers and quest contacts. Keep one distinctive performer per principal. In the orc pass start with Nell Hake, Rue Moss, Mogra and the other town speakers below. Keep language and accent where the scene calls for them.\n2. Recast the officers, the two hunters and the road parties. Keep each officer across hiring, rescue and orders. Cut the shared prize and signal replies once per people.\n3. Recast innkeepers, card players and shopkeepers. Split shared counter files by the new reader before replacing audio.\n4. Record the village quest givers, then the remaining villagers and racers with the corresponding ambient cast. Give children only the young part. Resolve identities flagged below before recording twice.')
 p('There are **'+active.length+' roles with indexed speech** under '+new Set(active.map(r=>r.name)).size+' distinct names, plus '+(rows.length-active.length)+' roles with pending speech only. The '+shared.length+' additional named residents in the last table share ambient words. Count each character at each location separately when scheduling a recast.')
 p('The named roles require '+sum(rows,'recorded')+' recorded characters and '+sum(rows,'pending')+' pending characters if each has a separate performance. Counting each existing file path once gives '+total(files.filter(c=>!c.pending))+' recorded and '+total(files.filter(c=>c.pending))+' pending. Shared and variable parts below are separate. Service charges are outside this count.')
 table(['Priority group',...kinds,'Recorded','Pending','Roles'],[...groups,'Total'].map(g=>{
  const all=g==='Total'?rows:rows.filter(r=>r.group===g)
  return [g,...kinds.map(k=>{const a=all.filter(r=>r.people===k);return sum(a,'recorded')+sum(a,'pending')}),sum(all,'recorded'),sum(all,'pending'),all.length]
 }))
 p('People columns include recorded and pending text. Each spoken Unicode character counts once, including spaces and punctuation. Delivery notes, markup and narrator clips are excluded. “Other” counts distinct additional text in the person’s own dialogue lists outside these takes. It excludes quest prose, menu choices and ambient pools. This is a cast and script audit. It follows the speaker attached to each cue and excludes unattributed quotations. Review existing performances by ear before commissioning replacements.')
 table(['People','Roles','Recorded','Pending','Other dialogue','Shared residents'],kinds.map(k=>{
  const a=rows.filter(r=>r.people===k)
  return [k,a.length,sum(a,'recorded'),sum(a,'pending'),sum(a,'other'),shared.filter(r=>r[0]===k).length]
 }))
 p('## Streaming baseline')
 p('Before recording the new parts, the unchanged index covers 12,571 clips. The full index is 875,754 bytes. The startup manifest is 5,008 bytes, with 36 line buckets, 94 speaker banks and 36 spare buckets fetched on demand. Node 26.14 retained about 14 KB per parsed manifest and 3.38 MB per full index. These estimates use the change in heap after garbage collection across 1,000 manifest copies and 12 index copies. They exclude decoded sound, which has its own 48 MB cache limit.')
 p('## Casting sheet')
 p('The release owner fills the empty recording IDs in `tools/audio/cast.json`. The four m parts and four f parts are adult men and women. The shared old and young parts must work for either sex. The young part is a child. The village thresholds are under 16 for children and 58 or older for elders. A child model always keeps a child’s voice. Until a slot has its own lines in `shared/strangers.js`, the game keeps the current readings. Pending lines use their own subtitles.')
 for(const k of kinds){
  p('### '+peoples[k].many)
  table(['Slot','Direction'],Object.entries(cast).filter(([id])=>id.startsWith(k+'-')).map(([id,v])=>[id,v[2]]))
 }
 p('## Named roles')
 p('“Reader” is the current cast key or the actor it borrows. The same actor can play unrelated people. Change the listed role only. The town roll uses `resident`, the inn, cards, counters and racers use the model’s household roll, and villages use the individual before the settlement. Shop stock and the town founders can differ from the keeper. The road group marked orcs identifies Gorza Splitoak although the walking model currently uses a human likeness. Dorn Flint’s individual dwarf entry takes precedence over his human settlement.')
 for(const group of groups){
  p('### '+group)
  table(['People','Name','Role','Place or origin','Reader','Recorded','Pending','Other'],rows.filter(r=>r.group===group).map(r=>[r.people,r.name,r.role,r.where,r.voices,r.recorded,r.pending,r.other]))
 }
 p('### Names requiring a continuity check')
 p('Some seasonal visitors have different people at different stops. Confirm the intended identity before replacing a shared name in the cast. The Gral officer Kettle and the roaming skipper Kettle also have separate cues.')
 table(['Village name','People across all appearances'],[...visits].filter(([,s])=>s.size>1).map(([n,s])=>[n,[...s].join(', ')]))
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
 p('The eight ship stations speak by muster number. Only officers have individual identities on the regular deck. Boarders, Gral hook bearers, camp fighters and dog handlers use shared battle calls. Named land chiefs have no non-human assignment. The livestock and livery roll supplies no people, so treating every seller as a founder would invent identities. Check the mounted traders and the stable counters in the named tables.')
 table(['Shared pool','Takes','Recorded','Pending'],pool)
 p('### Handlers with no assigned people')
 p('The yard and livery dialogue below is outside the named totals. Keep these takes unless the keeper receives an individual assignment. Livery counts include the introductory scenes.')
 table(['Yard','Name','Reader','Recorded','Pending'],handlers)
 p('### Named residents with zero exclusive characters')
 p('These generated residents have stable names and keys. They use the ambient script. Once the new readings are available, switch by slot without recording a copy for each name.')
 table(['People','Name','Work','Key','Current reader','Slot'],shared)
 return out.join('\n')
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href)process.stdout.write(report(inventory()))
