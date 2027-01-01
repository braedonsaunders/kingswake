// Every written line that is spoken: who says it, where it is kept. Reads the game's own text.
//   node tools/audio/script.mjs            totals per person
//   node tools/audio/script.mjs --json     the whole script, for voices.py
import {crewShouts} from './crew.mjs'
import {stolen} from '../../shared/magpies.js'
import {racers,rematch,tips} from '../../shared/youngsters.js'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {towns,stories,bridges,witnesses,flotilla,tables,houses,postscripts,ids} from '../../shared/realm.js'
import * as realm from '../../shared/realm.js'
import {quests} from '../../shared/questsStories.js'
import {sites} from '../../shared/sites.js'
import {rivals} from '../../shared/rivals.js'
import {keepers,dry,barTalk,cardTalk,hisChair} from '../../shared/keepers.js'
import {asks} from '../../shared/handiwork.js'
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
import {gossip,local,parts as sides} from '../../shared/gossip.js'
import {awake} from '../../shared/echoes.js'
import {lotTalk,hail} from '../../shared/firstLight.js'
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
// Written, and not yet recorded: what is on this list is shown and not heard.
export const unspoken=/^room\.(cairn|saint|rook)\./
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
const readers={
 'bowls.sink':[n,'Per'],'coals.start':n,'toll.start':n,'toll.slate':n,'toll.answer':['Fen',n,'Fen'],
 'map.line':n,'veil.nest':['cook',n,'cook'],'thorn.goose':['clerk',n],'saint.dig':[n,'baker'],
 'crown.bake':n,'pine.report':['Dot Kett',n,'+','+'],'hook.start':n,'ache.start':n,'snow.start':n,'charcoal.start':n,
 'soundings.start':n,'soundings.third':[n,'Maud Lye'],'soundings.reply':[n,'Maud Lye',n,'Maud Lye'],
 'star.copy':n,'beacon.last':[n,'glassblower']
}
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
 'bowls.sink.1':'[whispers] ','toll.answer.0':'[hoarse] ','toll.answer.2':'[hoarse] ','soundings.third.1':'[slow, muffled] ','street.supper':'[calling across the street, warm] '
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
 for(const [k,[who,text]] of Object.entries(story))add('story.'+k,text,who)
 const named=(id,role)=>towns[id][role].name
 const [responses]=[realm.audienceLine].map(line=>id=>['keel','march','light'].map(rule=>line({realm:{rule}},id)))
 for(const id of ids){
  const t=towns[id],s=stories[id],[,,answer,home]=bridges[id],there=named(s.to,s.role)
  add(id+'.petition',t.petition,t.court.name);add(id+'.done',t.done,n);add(id+'.goods',t.line,t.market.name)
  responses(id).forEach((text,i)=>add(id+'.rule-'+['keel','march','light'][i],text,t.court.name))
  add(id+'.favor',s.opening,t.local.name);add(id+'.letter',s.reply,there)
  s.options.forEach((o,i)=>{add(id+'.answer-'+(i+1),o.answer,there);add(id+'.home-'+(i+1),o.home,t.local.name)})
  add(id+'.answer-3',answer,there);add(id+'.home-3',home,t.local.name)
  add(id+'.warning',watches[id].warning,watchVoice[id]);add(id+'.alarm',watches[id].alarm,watchVoice[id])
 }
 for(const id of ['thorn','elm','rook'])
  add(id+'.beaten',realm.audienceLine({realm:{rule:''},province:{encounters:{['road-'+id]:{cleared:true}}}},id),towns[id].court.name)
 for(const [id,q] of Object.entries(witnesses)){
  add(id+'.witness',q.voice,towns[id].court.name);add(id+'.clue',q.clue,n);add(id+'.reading',q.reading,n)
 }
 for(const [id,q] of Object.entries(flotilla))add(id+'.moths',q.voice,named(id,q.role))
 for(const [id,t] of Object.entries(tables)){
  add(id+'.table',t.scene,named(id,'local'));t.toasts.forEach((q,i)=>add(id+'.toast-'+(i+1),q.line,n))
 }
 for(const [k,h] of Object.entries(houses))add('realm.ending-'+k,h.ending,n)
 for(const [k,text] of Object.entries(postscripts))add('realm.moths-'+k,text,n)
 for(const [id,q] of Object.entries(quests)){
  add('quest.'+id+'.rumor',q.rumor,n)
  for(const [k,page] of Object.entries(q.pages)){
   const [port,role]=page.at.split('.'),person=towns[port]?.[role]?.name
   if(page.text.includes('“')&&!person&&!readers[id+'.'+k])throw Error('Who speaks in '+id+'.'+k+'?')
   add('quest.'+id+'.'+k,page.text,readers[id+'.'+k]||(page.text.includes('“')?{quote:person}:n))
   page.choices.forEach((c,i)=>c.after&&add('quest.'+id+'.'+k+'-end-'+(i+1),c.after,n))
  }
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
 for(const [k,t] of Object.entries(asks)){const [port]=k.split('/');tell('work.'+port,t,{quote:named(port,port==='thorn'?'court':'market')})}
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
 for(const [k,page] of Object.entries(lotTalk.nodes))add('first.'+k,page.text,{quote:'Osric Grey'},'',spoken(page.text))
 // The skipper of the packet, a voice that carries.
 for(const q of ports){add('ferry.in-'+q.id,cries.in(q.name),'folk-5','folk-5',cries.in(q.name),'[calling out, brisk and friendly] ');add('ferry.last-'+q.id,cries.last(q.name),'folk-5','folk-5',cries.last(q.name),'[calling out, brisk and friendly] ')}
 add('first.hail',hail,'Osric Grey','Osric Grey',hail,'[calling out over the water, cheerful] ')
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
export function shouts(){
 return Object.entries(barks).flatMap(([who,events])=>Object.entries(events).flatMap(([event,texts])=>
  texts.map((text,i)=>({who,event,file:'bark/'+who+'/'+event+'-'+(i+1),text:text.replace(/\[[^\]]*\]\s*/g,'').trim(),direct:text}))))
  // Both sides of every conversation in the street, each by a man and by a woman.
  .concat([...gossip.entries(),...Object.entries(local).flatMap(([town,l])=>l.map((talk,n)=>[town+n,talk]))].flatMap(([n,talk])=>talk.flatMap((text,i)=>sides[i%2].map(who=>({who,event:'g'+n+'.'+i,file:'bark/'+who+'/g'+n+'-'+i,text,direct:'[casually] '+text})))))
  .concat(campShouts())
  .concat(crewShouts())
  // What is shouted from one boat to another.
  .concat(boatCalls().map(({who,event,text,how})=>({who,event,file:'bark/'+who+'/'+event,text,direct:how+text})))
  .concat(['folk-1','folk-3','folk-5','folk-6'].flatMap(who=>Object.entries(holdCalls).flatMap(([event,texts])=>texts.map((text,i)=>({who,event,file:'bark/'+who+'/'+event+'-'+(i+1),text:text.replace(/\[[^\]]*\]\s*/g,'').trim(),direct:text})))))
}
export {watchPorts}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const lines=script(),cries=shouts()
 if(process.argv[2]==='--json')console.log(JSON.stringify({cast,lines,barks:cries}))
 else{
  const sum={}
  for(const c of [...lines.flatMap(l=>l.clips),...cries])(sum[c.who]??=[0,0])[0]++,sum[c.who][1]+=(c.direct.length>c.text.length?c.direct:c.text).length
  for(const [k,[a,b]] of Object.entries(sum).sort((a,b)=>b[1][1]-a[1][1]))console.log(k.padEnd(16),a,b)
  console.log(lines.length+' lines, '+lines.flatMap(l=>l.clips).length+' clips, '+cries.length+' barks, '+Object.values(sum).reduce((s,x)=>s+x[1],0)+' characters')
 }
}
