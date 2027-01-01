// Every written line that is spoken: who says it, where it is kept. Reads the game's own text.
//   node tools/audio/script.mjs            totals per person
//   node tools/audio/script.mjs --json     the whole script, for voices.py
import {bowmen} from '../../shared/campCasts.js'
import {cast as residents} from '../../shared/cast.js'
import {tales,story as memory,signals} from '../../shared/officers.js'
import {officerVoice,shipReplies} from '../../shared/officerTalk.js'
import {townJobs} from '../../shared/townJobs.js'
import {crewShouts} from './crew.mjs'
import {stolen} from '../../shared/magpies.js'
import {racers,rematch,tips} from '../../shared/youngsters.js'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {sites} from '../../shared/sites.js'
import {rivals} from '../../shared/rivals.js'
import {keepers,dry,barTalk,cardTalk,hisChair} from '../../shared/keepers.js'
import {homes,places} from '../../shared/doors.js'
import {squares} from '../../shared/squares.js'
import {remarks,route} from '../../shared/flight.js'
import * as fan from '../../shared/admirer.js'
import {calls} from '../../shared/archery.js'
import * as cut from '../../shared/cutpurse.js'
import {watches} from '../../shared/justice.js'
import {plain,lineKey,story,watchVoice,watchLines,watchPorts} from '../../src/soundbank.js'
import {barks} from './barks.mjs'
import {seaScript} from '../../shared/seaTalk.js'
import {boatCalls} from '../../shared/afloat.js'
import {ports} from '../../shared/harbors.js'
import {cries} from '../../shared/ferries.js'
import {exchanges,parts as sides} from '../../shared/gossip.js'
import {awake} from '../../shared/echoes.js'
import {holdScript,calls as holdCalls} from '../../shared/holdTalk.js'
import {people} from './people.mjs'
import {pending as watch} from './watch.mjs'
import {peopleScript} from '../../shared/peopleTalk.js'
import {greetings} from '../../shared/strangers.js'
import {campShouts,freed} from './outlaws.mjs'
import {camps} from '../../shared/marches.js'
import {coves} from '../../shared/anchorages.js'

export const cast=JSON.parse(readFileSync(new URL('./cast.json',import.meta.url)))
const n='narrator'
// Everybody French who is not cast by the rules in neighbours.mjs, and whose voice they have.
// The four children keep a child's voice.
const accent='thick Québécois accent'
// Wording that has changed since the last recording session.
const pending={
 'hunt.bows':'orr-before orr-after ved-before ved-after',
 'hunt.gale':'offer page end after',
 'hunt.quarry':'offer page end after',
 'hunt.cinder':'offer page end after',
 'hunt.sedge':'offer page end after',
 "story":"arrival",
 "white":"warning",
 "crown":"warning",
 "place.westair.pilot":"first kinfolk",
 "inn.crown":"house bed",
 "square":"west-1 oak-1 veil-1 thorn-2 cairn-2 elm-1 saint-1 kiln-1 white-1 white-2 crown-1 bell-1 pine-1 pine-2 tarn-1 drift-2",
 "pie.rope":"back",
 "pie":"step door",
 "pie.cat":"back",
 "pie.fiddle":"back",
 "kid":"west",
 "ferry":"in-west last-west in-oak last-oak in-veil last-veil in-thorn last-thorn in-cairn last-cairn in-elm last-elm in-lamp last-lamp in-saint last-saint in-salt last-salt in-kiln last-kiln in-rook last-rook in-white last-white in-crown last-crown in-bell last-bell in-pine last-pine in-tarn last-tarn in-drift last-drift",
 "fan":"page-home",
 "thief.corby":"page-again",
 "place.livery.west.keeper":"road",
 "place.livery.elm.keeper":"road",
 "place.livery.salt.keeper":"first road",
 "place.livery.saint.keeper":"road",
 "place.livery.bell.keeper":"road",
 "place.livery.pine.keeper":"road",
 "near.road.carrier":"hello blocked",
 "near.road.hay":"hello blocked",
 "near.road.healer":"hello blocked",
 "near.road.timber":"hello",
 "near.road.pack":"hello",
 "near.road.children":"hello",
 "near.road.wedding":"hello blocked",
 "near.road.minstrels":"hello blocked",
 "near.road.patrol":"hello blocked",
 "near.road.tramp":"hello",
 "near.road.bolted":"hello",
 "near.road.fish":"hello blocked",
 "near.road.masons":"hello blocked",
 "near.road.milk":"hello blocked",
 "near.road.messenger":"hello blocked",
 "near.road.gang":"hello",
 "near.road.recruit":"hello",
 "near.road.locks":"hello blocked",
 "near.road.pilgrim":"hello blocked",
 "near.road.quilt":"hello",
 "near.road.crier":"hello blocked",
 "near.road.laundry":"hello",
 "near.road.orcs":"hello blocked",
 "near.road.ore":"hello blocked",
 "near.road.mews":"hello blocked",
 "near.road.guide":"hello blocked",
 "near.settle.shanty-bay.annis":"hello pass again",
 "near.settle.shanty-bay.pip":"hello pass again",
 "near.settle.big-cut.dorn":"hello pass again",
 "near.settle.west-arm-ferry.tarn":"hello pass again",
 "near.settle.west-arm-ferry.fen":"hello pass again",
 "near.settle.west-arm-ferry.oss":"hello pass again",
 "near.settle.west-arm-ferry.til":"hello pass again",
 "near.settle.listening-stone.linden":"hello pass again",
 "near.settle.the-pound.tam":"hello pass again",
 "near.settle.quiet-acre.berta":"hello pass again",
 "near.settle.quiet-acre.hob":"hello pass again",
 "near.settle.salt-stair.moruk":"hello pass again",
 "near.settle.salt-stair.sal":"hello pass again",
 "great.west":"clerk-1",
 "great.rook":"north-2",
 "great.crown":"g1-1 g1-2 mind-1 sit",
 "stocks.crown":"why",
 "galley.folk-2":"small-9 small-13 small-15",
 "galley.folk-5":"small-9 small-13 small-15",
 "galley.Edra Flint":"yarn-1 yarn-3 yarn-4 first where taken no",
 "galley.Mogra":"yarn-1 yarn-3 yarn-4 first where taken no",
 "galley.drover":"first walk rest",
 "galley.aunt":"euphemia araminta ottilie seraphina",
 "rumour":"westair fleche",
 "hello.folk-3":"west-3 cairn-3 year-3 year-6",
 "hello.folk-6":"west-3 cairn-3 year-3 year-5",
 "hello.folk-1":"rook-1 year-1 year-4",
 "hello.folk-5":"salt-2 tarn-2 year-2 year-4",
 "hello.folk-2":"salt-2 tarn-2 year-2 year-5 year-8",
 "hello.folk-4":"rook-1 year-1 year-6 year-8",
 "hold.folk-1":"cook-2",
 "hold.folk-3":"cook-2",
 "hold.folk-5":"cook-2",
 "hold.folk-6":"cook-2",
 "place.roundair.pilot":"reply",
 "air.hobb":"callander",
 "air.ozias":"callander",
 "pie.step":"back",
 "stocks.pine":"why",
 "farm.man-Rufus Clay":"19 ask-2",
 "farm.man-watch-pine":"19 ask-2",
 "room.west":"hello",
 "room.white":"house",
 "room":"riddle-scute riddle-runner riddle-core riddle-chain riddle-float",
 "people.qc-pierre":"city-fr-news-1",
 "people.qc-maude":"city-fr-news-1",
 "people.qc-don":"city-fr-news-2 city-fr-news-4 city-fr-news-8",
 "people.qc-kasandra":"city-fr-news-2 city-fr-news-4 city-fr-news-8",
 "town.watch-quay":"start-1 fallen-8",
 "town.watch-north":"start-1 fallen-8",
 "town.watch-abbey":"start-1 fallen-8",
 "town.watch-fort":"start-1 fallen-8",
 "town.watch-pine":"start-1 fallen-8",
 "town.watch-gate":"start-1 fallen-8",
 "near.settle.high-pinion.skarra":"hello again",
 "near.settle.scarp-hold.karrak":"hello again",
 "near.settle.gale-roost.whirra":"hello again",
 "near.settle.talon-crag.tirrik":"hello again",
 "near.settle.wind-spire.keeya":"hello again"
}
// One recording session. Remove this block when the fleet arrives.
for(const people of Object.keys(tales)){
 for(let i=1;i<=6;i++)pending['fleet.'+people+i]='hired-1 hired-2 hired-3 freed-1 freed-2 freed-3'
 pending['fleet.'+people]='prize-1 prize-2 prize-3'
}
pending['fleet.fen']='chain-1 chain-2 chain-3'
for(const captain of [...Object.keys(tales),'fen'])
 pending['answer.'+captain]='follow-1 follow-2 attack-1 attack-2 defend-1 defend-2 hold-1 hold-2 board-1 board-2 retreat-1 retreat-2'
export const unspoken={test(id){
 const at=id.lastIndexOf('.')
 return /^room\.(cairn|saint|rook)\./.test(id)||pending[id.slice(0,at)]?.split(' ').includes(id.slice(at+1))
}}
export const french={
 'Philomène':'qc-maude','Zotique':'qc-felix','Télesphore Cobb':'qc-don','Gaspard Roy':'qc-pierre','Odile':'qc-julie','Marguerite':'qc-kasandra','Baptiste':'qc-darren',
 'Luc March':'qc-louis','Adèle Park':'qc-kasandra','Emile Long':'qc-old',
 'Pascal Couture':'','Amélie Couture':'','Aimé Deschamps':'','Léo Tremblay':''
}
// Who says the quoted parts of a page when it is not the person standing there.
// A name alone reads the whole page. In a list, + joins a part to the one before.
// At the wonders a page is told by the narrator, except for what is said aloud.
const speakers={
 'camp.host':'Odile','camp.shipwright':'Ansel','camp.cook':'Fenwick','camp.guide':'Wenna','music.leader':'Perrin Lark','music.brewer':'Maud','music.dancer':'dancer',
 'haven.warden':'warden','haven.steward':'Ysolde','haven.archive':'Bede','haven.gardener':'Cass','gullrock.keeper':'Tobit','duchesnay.painter':'Juniper','wasi.keeper':'Petra',
 'lavase.sentry':'sentry','lavase.captain':'Captain Amery','lavase.cards':'private','sturgeon.rollo':'Rollo','mine.nettie':'Nettie','brigade.guide':'Marguerite','brigade.stew':'folk-3',
 'fleche.dibble':'Dibble','fleche.osgood':'Osgood','fleche.pim':'Pim','fleche.peverell':'Peverell',
 'westair.pilot':'Hobb','roundair.pilot':'Lucien','eastair.pilot':'Ozias',
 'privy1.door':'stuck','privy3.door':n,'post1.box':n,'post2.box':n,'post3.box':n,'tent1.boots':'sleeper','tent2.boots':'late','boots1.boots':n,
 'grand.doctor':'Dr. Larch','grand.boatman':'Zeb'
}
const spoken=t=>t.replace(/<\/?[bi]>/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').replace(/ ([.,!?;:])/g,'$1').trim()
// Nobody has to be told who is speaking when they can hear them.
 .replace(/” says [A-Z][\p{L}’]*( [A-Z][\p{L}’]*)*\.( |$)/gu,'” ').replace(/” says [A-Z][\p{L}’]*( [A-Z][\p{L}’]*)*, “/gu,' ').replace(/[,.]?” “/g,m=>m[0]===','||m[0]==='.'?'. ':' ').trim()
export function parts(text,who){
 if(typeof who==='string')return [[who,plain(text)]]
 const bits=text.match(/“[^”]*”|[^“]+/g).map(s=>s.trim()).filter(s=>/[\p{L}\d]/u.test(s)||s.length>1||/[.,]/.test(s))
 const out=[]
 bits.forEach((bit,i)=>{
  const quoted=bit.startsWith('“'),name=Array.isArray(who)?who[i]:quoted?who.quote:n
  if(name==='+'||!/\p{L}/u.test(bit))out.at(-1)[1]+=(/^[.,]/.test(bit)?'':' ')+bit
  else out.push([name,quoted?bit.slice(1,-1):bit])
 })
 return out
}
// A stage direction for a few lines whose tone is not on the page.
const tone={
'street.supper':'[calling across the street, warm] '
}
export function script(){
 const list=[],seen=new Set()
 function add(id,text,who,voice='',aloud=text,how='',shared=''){
  const key=lineKey(text,voice)
  if(seen.has(key))throw Error('Said twice: '+id)
  seen.add(key)
  const clips=parts(aloud,who).map(([name,line],i,all)=>{
   if(!cast[name])throw Error('No voice for '+name+' in '+id)
   return {file:shared||id.replaceAll('.','/')+(all.length>1?'-'+(i+1):''),who:name,text:line,direct:tone[id+(all.length>1?'.'+i:'')]||how}
  })
  list.push({id,key,clips})
 }
 for(const p of bowmen)for(const k of ['before','after'])add('hunt.bows.'+p.id+'-'+k,p[k],p.voice,p.voice)
 function hand(id,o){
  const who=officerVoice(o)
  memory(o).forEach((text,i)=>add('fleet.'+id+'.'+o.origin.toLowerCase()+'-'+(i+1),text,who,who))
  if(o.origin==='Prize'||o.origin==='Chain')for(const flag of signals)
   shipReplies(o.people,flag).forEach((text,i)=>add('answer.'+id+'.'+flag.toLowerCase()+'-'+(i+1),text,who,who,text,'[calling back across the water] '))
 }
 for(const [people,names] of Object.entries(tales)){
  names.forEach(([name],i)=>{
   for(const origin of ['Hired','Freed'])hand(people+(i+1),{name,people,origin})
  })
  hand(people,{people,origin:'Prize'})
 }
 hand('fen',{people:'human',origin:'Chain'})
 for(const job of townJobs.filter(j=>j.kind==='hunt')){
  const id='hunt.'+job.id.slice(5)+'.',[town,role]=job.giver.split('.')
  for(const [k,t] of Object.entries({offer:job.offer,page:job.steps[0].text,end:job.steps[1].text,after:job.after}))
   add(id+k,t,t.includes('“')?{quote:residents[town][role].name}:n)
 }
 for(const [k,[who,text]] of Object.entries(story))add('story.'+k,text,who)
 for(const {id} of ports){
  add(id+'.warning',watches[id].warning,watchVoice[id]);add(id+'.alarm',watches[id].alarm,watchVoice[id])
 }
 for(const voice of new Set(Object.values(watchVoice)))
  watchLines.forEach((text,i)=>add('watch.'+voice.slice(6)+'-'+(i+1),text,voice,voice))
 // The same words from two mouths are two recordings.
 const tell=(id,text,who,voice='')=>{if(!seen.has(lineKey(text,voice)))add(id,text,who,voice,spoken(text))}
 // Whoever is met by a road is in people.mjs.
 for(const s of sites)if(!s.way)for(const m of s.marks)for(const [k,page] of Object.entries(m.talk?.nodes||{})){
  const who=speakers[s.id+'.'+m.id]
  if(page.text.includes('“')&&!who)throw Error('Who speaks at '+s.id+'.'+m.id+'?')
  tell('place.'+s.id+'.'+m.id+'.'+k,page.text,page.text.includes('“')?{quote:who}:n)
 }
 for(const r of rivals)for(const k of ['hello','again','start','win','lose','good','bad','spy'])
  [r[k]].flat().forEach((t,i)=>tell('cards.'+r.id+'.'+k+(Array.isArray(r[k])?'-'+(i+1):''),t,t.includes('“')?{quote:r.name}:n,r.name))
 for(const key of ['westair>roundair','westair>eastair','roundair>westair','eastair>westair']){
  const pilot=speakers[key.split('>')[0]+'.pilot']
  for(const q of route(key).says)if(q.line)tell('air.'+pilot.toLowerCase()+'.'+(q.id||remarks.find(r=>r.line===q.line).id),q.line,pilot,pilot)
 }
 // Who is behind the bar, and who is behind the door.
 for(const k of keepers){for(const s of ['hello','again','house','eat','bed','round'])if(k[s].includes('“'))add('inn.'+k.id+'.'+s,k[s],{quote:k.name});else add('inn.'+k.id+'.'+s,k[s],n)}
 // Dusk, at a front door.
 tell('street.supper','Children! Come in for supper!','folk-6')
 // What any innkeeper might say is recorded once for each of them.
 for(const k of keepers){
  const v='inn-'+k.id,r=rivals.find(r=>r.id===k.id)
  for(const [i,t] of dry.entries())tell('inn.'+k.id+'.dry-'+(i+1),t,{quote:k.name},v)
  for(const [o,t] of Object.entries(barTalk))tell('inn.'+k.id+'.bar-'+o,t,{quote:k.name},v)
  if(k.id==='west')for(const [i,t] of hisChair.entries())tell('inn.west.his-'+(i+1),t,{quote:k.name},v)
  if(r)tell('inn.'+k.id+'.cards',cardTalk(r),{quote:k.name},v)
 }
 for(const [k,o] of Object.entries({...homes,...places}))[...o.lines,o.night].forEach((t,i)=>{const q=(t.match(/“/g)||[]).length;add('door.'+k+'-'+(i+1),t,q?Array.isArray(o.voice)?[...Array(q)].map((_,j)=>o.voice[j%2]):{quote:o.voice}:n)})
 for(const [k,o] of Object.entries(squares))o.lines.forEach((t,i)=>add('square.'+k+'-'+(i+1),t))
 // The children: each keeps the voice of whoever they look like.
 for(const q of stolen){add('pie.'+q.id,q.text);add('pie.'+q.id+'.back',q.thanks,{quote:'Bram Tilt'})}
 const kids={lad:'young-1',cub:'young-2',lass:'young-3'}
 for(const [id,r] of Object.entries(racers))add('kid.'+id,r.line,{quote:kids[r.as]})
 add('kid.again',rematch,{quote:'young-1'});for(const [k,t] of Object.entries(tips))add('kid.tip-'+k,t,{quote:'young-3'})
 // The skipper of the packet, a voice that carries.
 for(const q of ports){add('ferry.in-'+q.id,cries.in(q.name),'folk-5','folk-5',cries.in(q.name),'[calling out, brisk and friendly] ');add('ferry.last-'+q.id,cries.last(q.name),'folk-5','folk-5',cries.last(q.name),'[calling out, brisk and friendly] ')}
 // The admirer talks all day long. Some of it is on a page.
 const tibbs=fan.admirer.name
 for(const [k,[text,how]] of Object.entries(fan.cries))add('fan.'+k,text,tibbs,tibbs,text,how)
 fan.chatter.forEach(([text,how],i)=>add('fan.chat-'+(i+1),text,tibbs,tibbs,text,how))
 for(const [k,text] of Object.entries(fan.pages))add('fan.page-'+k,text,{quote:tibbs},'',spoken(text.replace('<b>$</b>','somebody')),'[eager, delighted] ')
 for(const [k,r] of Object.entries(cut.rogues)){
  for(const [e,lines] of Object.entries(cut.cries[k]))lines.forEach(([text,how],i)=>add('thief.'+k+'.'+e+'-'+(i+1),text,r.name,r.name,text,how))
  for(const [e,text] of Object.entries(cut.pages[k]))add('thief.'+k+'.page-'+e,text,{quote:r.name},'',spoken(text))
 }
 add('thief.stocks',cut.empty,n)
 for(const [who,set] of Object.entries(calls))for(const [k,lines] of Object.entries(set))lines.forEach(([text,how],i)=>add('shoot.'+who.toLowerCase()+'.'+k+'-'+(i+1),text,who,who,text,how))
  // A settler keeps one voice, so everything they may say exists in each of four.
 // The other lake: he tells it, and she adds what he left out.
 const said=t=>spoken(t).replace(/J\.R\. /g,'J. R. ').replace(/\bNo\. /g,'Number ').replace(/\bDr\. /g,'Doctor ')
 for(const e of awake){add('echo.'+e.id,e.text,'Old teller','',said(e.text));if(e.more)add('echo.'+e.id+'-more',e.more,'Old teller’s wife','',said(e.more))}
 people(cast,add,tell,spoken)
 // Good day, from anybody at all.
 const how={night:'[quietly] ',angler:'[hushed] ',child:'[bright] ',loaded:'[out of breath] ',storm:'[over the wind] ',rough:'[amused, a little impressed] ',landed:'[bright, friendly] '}
 for(const q of peopleScript())add('people.'+q.voice+'.'+q.id,q.text,q.voice,q.voice)
 for(const q of greetings())add('hello.'+q.voice.replace(/[^\w-]+/g,'_')+'.'+q.id,q.text,q.voice,q.voice,q.text,how[q.id.split('-')[0]]||'')
 for(const [id,text,voices] of holdScript())for(const v of voices)add('hold.'+v+'.'+id,text,v,v)
 seaScript(add)
 freed([...camps,...coves],add)
 // The watch at work, and whoever is in the street when it comes to blows.
 list.push(...watch())
 // French people whose lines come from elsewhere than their own household.
 for(const [name,as] of Object.entries(french))if(as)cast[name]=[cast[as][0],cast[as][1],'as '+as,...cast[as].slice(3)]
 for(const l of list)for(const c of l.clips)if(c.who in french&&!c.direct.includes('Québécois'))
  c.direct=c.direct?c.direct.replace(']',', '+accent+']'):'['+accent+'] '
 return list
}
// A few shopkeepers have new names and trades. Never greet a customer
// with a former keeper's name while waiting for the new performance.
const unvoiced={
 'Sorrel Dellane':'meet-1','Mother Sesska':'meet-1 again-1 deal-1',Rissek:'meet-1 again-1 deal-1',
 Tessik:'again-1','Lord Thorn':'meet-1 deal-1',Mogra:'meet-1 again-1',Uruul:'meet-1 again-1',
 Hroom:'meet-1 again-1 deal-1',Glaum:'meet-1 again-1 deal-1','Clemency Vale':'meet-1','Odo Penn':'meet-1',
 Ussha:'meet-1 again-1',Skeesh:'meet-1 again-1 deal-1',Lissk:'meet-1 again-1 deal-1','folk-5':'greet-3'
}
export function shouts(all=false){
 return Object.entries(barks).flatMap(([who,events])=>Object.entries(events).flatMap(([event,texts])=>
  texts.map((text,i)=>({who,event,file:'bark/'+who+'/'+event+'-'+(i+1),text:text.replace(/\[[^\]]*\]\s*/g,'').trim(),direct:text}))))
  .filter(c=>all||!unvoiced[c.who]?.split(' ').includes(c.file.split('/').pop()))
  // Both sides of every conversation in the street, each by a man and by a woman.
  .concat(Object.values(exchanges(all)).flat().flatMap(({list:n,lines})=>lines.flatMap((text,i)=>sides[i%2].map(who=>({who,event:'g'+n+'.'+i,file:'bark/'+who+'/g'+n+'-'+i,text,direct:'[casually] '+text})))))
  .concat(campShouts())
  .concat(crewShouts())
  // What is shouted from one boat to another.
  .concat(boatCalls().map(({who,event,text,how})=>({who,event,file:'bark/'+who+'/'+event,text,direct:how+text})))
  .concat(['folk-1','folk-3','folk-5','folk-6'].flatMap(who=>Object.entries(holdCalls).flatMap(([event,texts])=>texts.map((text,i)=>({who,event,file:'bark/'+who+'/'+event+'-'+(i+1),text:text.replace(/\[[^\]]*\]\s*/g,'').trim(),direct:text})))))
}
export {watchPorts}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const lines=script(),cries=shouts(true)
 if(process.argv[2]==='--json')console.log(JSON.stringify({cast,lines,barks:cries}))
 else{
  const sum={}
  for(const c of [...lines.flatMap(l=>l.clips),...cries])(sum[c.who]??=[0,0])[0]++,sum[c.who][1]+=(c.direct.length>c.text.length?c.direct:c.text).length
  for(const [k,[a,b]] of Object.entries(sum).sort((a,b)=>b[1][1]-a[1][1]))console.log(k.padEnd(16),a,b)
  console.log(lines.length+' lines, '+lines.flatMap(l=>l.clips).length+' clips, '+cries.length+' barks, '+Object.values(sum).reduce((s,x)=>s+x[1],0)+' characters')
 }
}
