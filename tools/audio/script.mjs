import {returning} from './returning.mjs'
import {trades} from '../../shared/trades.js'
import {clerk} from '../../shared/shopTalk.js'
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
 'counter.crown':'0 1 2 3 4',
 'counter.salt':'0 1',
 'counter.qc-don':'0 1 2 3 4 5 6 7 8 9 10 11',
 'counter.lamp':'0 1',
 'counter.pine':'0 1',
 'counter.qc-pierre':'0 1 2 3 4 5 6 7 8 9 10 11',
 'counter.qc-maude':'0 1 2 3 4 5 6 7 8 9 10 11',
 'counter.kiln':'0 1',
 'counter.elm':'0 1 2 3',
 'counter.qc-kasandra':'0 1 2 3 4 5 6 7 8 9 10 11',
 'counter.saint':'0 1 2 3',
 'counter.drift':'0 1',
 'counter.west':'0',
 'counter.oak':'0',
 'counter.veil':'0',
 'counter.thorn':'0',
 'counter.cairn':'0',
 'counter.rook':'0',
 'counter.white':'0',
 'counter.bell':'0',
 'counter.tarn':'0',
 'counter.ash':'0',
 'errand.town-coals':'1 2 3',
 'errand.town-toll':'1',
 'errand.town-map':'1',
 'errand.town-oak':'1 2 3',
 'errand.town-veil':'1 2',
 'errand.town-elm':'1',
 'errand.silk-mitten':'1 2 3 4 5',
 'errand.town-kiln':'1 2',
 'errand.town-white':'1 2 3 4 5',
 'errand.town-bell':'1 2 3 4 5 6',
 'errand.third-stone':'1 2 3 4 5',
 'errand.town-pine':'1 2 3 4',
 'errand.town-tarn':'1 2 3 4',
 'errand.town-hook':'1 2',
 'errand.town-ache':'1 2',
 'errand.town-snow':'1 2',
 'errand.town-charcoal':'1 2',
 'errand.town-soundings':'1 2 3 4 5',
 'errand.town-star':'1 2',
 'errand.town-beacon':'1 2 3',
 'errand.crown':'1',
 'errand.yellek-siding.missing-mailbag':'1 2 3 4 5 6',
 'errand.yellek-siding.dry-water-tank':'1 2 3 4 5 6',
 'errand.yellek-siding.turntable-wager':'1 2 3 4 5 6 7 8',
 'errand.yellek-siding.platform-planks':'1 2 3 4',
 'errand.crown-scale':'1 2 3 4 5 6 7 8',
 'errand.deux-boot':'1 2 3 4 5 6',
 'errand.deux-letter':'1 2 3 4 5 6 7',
 'errand.crown-dues':'1 2 3 4 5 6 7',
 'errand.deux-iron':'1 2 3 4 5 6 7 8 9 10',
 'errand.deux-pocket':'1 2 3 4 5 6',
 'errand.fork-free':'1 2 3 4 5 6',
 'errand.elm-prize':'1 2 3 4 5',
 'errand.elm-stitch':'1 2 3 4 5 6',
 'errand.elm-overprint':'1 2 3 4 5 6',
 'errand.deux-votes':'1 2 3 4 5 6 7 8',
 'errand.deux-early':'1 2 3 4 5 6',
 'errand.saint-seal':'1 2 3 4 5 6',
 'errand.saint-sun':'1 2 3 4 5 6',
 'errand.saint-name':'1 2 3 4 5 6',
 'errand.saint-arrow':'1 2 3 4 5 6 7',
 'errand.letter-west':'1 2',
 'errand.letter-oak':'1',
 'errand.letter-thorn':'1 2',
 'errand.letter-veil':'1 2 3',
 'errand.letter-cairn':'1 2',
 'errand.letter-elm':'1 2',
 'errand.letter-lamp':'1',
 'errand.letter-saint':'1 2',
 'errand.letter-salt':'1',
 'errand.letter-drift':'1 2',
 'errand.letter-kiln':'1',
 'errand.letter-ash':'1 2',
 'errand.letter-rook':'1 2',
 'errand.letter-white':'1',
 'errand.letter-crown':'1 2',
 'errand.letter-bell':'1 2',
 'errand.letter-pine':'1 2',
 'errand.letter-tarn':'1',
 'errand.lamp-wink':'1 2 3 4 5 6 7 8',
 'errand.salt-fog':'1 2 3 4 5 6 7',
 'errand.salt-pan':'1 2 3 4 5 6 7',
 'errand.salt-mile':'1 2 3 4 5 6',
 'errand.salt-fin':'1 2 3 4 5 6',
 'errand.kiln-loaf':'1 2 3 4 5 6 7',
 'errand.kiln-hide':'1 2 3 4 5 6',
 'errand.kiln-letter':'1 2 3 4 5 6',
 'errand.pine-mast':'1 2 3 4 5 6',
 'errand.pine-pitch':'1 2 3 4 5 6 7',
 'errand.oak-inlay':'1 2 3 4 5 6',
 'errand.veil-breath':'1 2 3 4 5 6',
 'errand.rook-boots':'1 2 3 4 5 6 7',
 'errand.white-sound':'1 2 3 4 5 6',
 'errand.drift-bell':'1 2 3 4 5 6',
 'errand.drift-dues':'1 2 3 4 5 6',
 'errand.drift-share':'1 2 3 4 5',
 'errand.drift-jack':'1 2 3 4 5 6',
 'errand.ash-spark':'1 2 3 4 5 6',
 'near.settle.house-barge.elodie':'hello',
 'near.settle.house-barge.barnaby':'hello again',
 'near.settle.cache-navvies.luigi':'again',
 'near.settle.st-charles-creamery.germaine':'hello again',
 'near.settle.st-charles-creamery.celeste':'hello',
 'near.settle.lavigne-lime-works.nazaire':'hello',
 'near.settle.wolseley-bush-lookout.elzear':'hello again',
 'near.settle.noelville-fairground.emile':'hello',
 'near.settle.daoust-ridge-waystation.duncan':'hello again',
 'near.settle.daoust-ridge-waystation.nadine':'hello',
 'near.settle.highway-69-toll-arch.ovide':'hello',
 'near.settle.wasi-crossing.eileen':'again',
 'near.settle.wasi-crossing.marcel':'hello',
 'near.settle.verner-siding.roland':'hello',
 'near.settle.verner-siding.louise':'hello',
 'near.settle.verner-siding.henriette':'hello',
 'near.settle.veuve-flagmans-trestle.zotique':'hello again',
 'near.settle.the-hermits.remi':'hello',
 'near.settle.pike-museum.gordon':'hello again',
 'near.settle.mary-bright.ira':'hello',
 'near.settle.the-scarecrow-conference.theodore':'again',
 'near.settle.the-waiting-room.gladys':'hello again',
 'near.settle.boom-narrows.angus':'again',
 'near.settle.chanter-reach.sam':'hello again',
 'near.settle.cinder-switch.hugh':'hello again',
 'near.settle.cinder-switch.mireille':'hello again',
 'near.settle.cinder-switch.alcide':'hello',
 'near.settle.cinder-switch.gideon':'hello again',
 'near.settle.cinder-switch.paolo':'hello',
 'near.settle.cinder-switch.tommy':'again',
 'near.settle.harrow-cove.agnes':'hello',
 'near.settle.harrow-cove.eliza':'again',
 'near.settle.pinebar-point.harold':'hello',
 'near.settle.pinebar-point.bess':'again',
 'near.settle.cedar-slip.brennan':'hello',
 'near.settle.claybank.drover':'again',
 'near.settle.boomhead.fergus':'hello',
 'near.settle.sunshade-cove.paolo':'again',
 'near.settle.sunshade-cove.odette':'again',
 'near.settle.sunshade-cove.silas':'hello again',
 'near.settle.clover-hollow.hamish':'hello again',
 'near.settle.la-vase-divide.placide':'again',
 'near.settle.bouchard-homestead.luc':'hello again',
 'near.settle.verret-mill.odette':'again',
 'near.settle.goose-channel-ferry.phil':'hello',
 'near.settle.goose-channel-ferry.mathilde':'hello again',
 'near.settle.goose-channel-ferry.morris':'hello',
 'near.settle.beaudoin-homestead.tigus':'again',
 'near.settle.gander-station.lea':'hello',
 'near.settle.bark-yard.jules':'again',
 'near.settle.pike-rapids-mill.remy':'hello',
 'near.settle.st-jude-clearing.silvio':'hello',
 'near.settle.section-fourteen.marco':'hello again',
 'near.settle.section-fourteen.matteo':'hello',
 'near.settle.section-fourteen.sam':'hello',
 'near.settle.goose-island-landing.duncan':'hello',
 'near.settle.goose-island-landing.sven':'again',
 'near.settle.callander-west-wharf.garrett':'again',
 'near.settle.south-bay-ferry.marcel':'hello',
 'near.settle.larocque-homestead.remy':'hello',
 'near.settle.st-jude-big-church.eulalie':'hello',
 'near.settle.callander-ice-wharf.tomas':'hello',
 'near.settle.callander-ice-wharf.old-jack':'hello',
 'near.settle.monarch-drydock.alistair':'hello again',
 'near.settle.glass-well-scow.bea':'hello again',
 'near.settle.chainmen-flycamp.percy':'again',
 'near.settle.ballast-navvies.pietro':'hello',
 'near.settle.ballast-navvies.jussi':'hello',
 'near.settle.railway-navvies.lorenzo':'hello again',
 'near.settle.upturned-skiff.josaphat':'hello',
 'near.settle.deschamps-wagon.ovila':'hello',
 'near.settle.cedar-hider.edgar':'hello',
 'near.settle.iron-flank-dig.ilmari':'again',
 'near.settle.blind-line-rodmen.nigel':'hello',
 'near.settle.ties-and-tallow.sanna':'hello',
 'near.settle.herb-root-camp.yves':'hello',
 'near.settle.navvies-grade-camp.marco':'hello',
 'near.settle.tug-wooders-cove.duncan':'again',
 'near.settle.drovers-rest-camp.callum':'hello',
 'near.settle.hematite-prospectors.barney':'again',
 'near.settle.italian-navvy-camp.marco':'hello again',
 'near.settle.italian-navvy-camp.carlo':'hello',
 'near.settle.moving-family-camp.caleb':'hello',
 'near.settle.moving-family-camp.benny':'hello',
 'near.settle.south-shore-berry-pickers.yvonne':'again',
 'near.settle.nipissing-photographers.willem':'hello',
 'near.settle.nipissing-photographers.alfie':'hello again',
 'near.settle.stop-easel-rocks.blenkhorn':'hello',
 'near.settle.portage-constable.vernon':'hello'
}
export const unspoken={test(id){
 const at=id.lastIndexOf('.')
 // A vacant part can have a script before the release owner casts it.
 if((id.startsWith('people.')||id.startsWith('hello.'))&&cast[id.slice(id.indexOf('.')+1,at)]?.[0]===null)return true
 return !!pending[id.slice(0,at)]?.split(' ').includes(id.slice(at+1))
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
 // Common counter replies already belong to the borrowed performance.
 for(const [town,row] of Object.entries(trades))for(const i of row.keys()){
  const o=clerk(town,i+5,0),id='counter.'+town+'.'+i
  add(id,o.lines[0],o.voice,o.name)
  if(o.voice.startsWith('qc-'))o.lines.slice(1).forEach((text,n)=>{
   if(seen.has(lineKey(text,o.voice)))return
   const cue='counter.'+o.voice+'.'+n
   add(cue,text,o.voice,o.voice)
  })
 }
 // Retain a recording only while the exact words still occur in the game.
 // Original multi-part lines include both the narrator and the resident.
 for(const job of townJobs){
  if(job.kind==='hunt')continue
  let serial=0
  const line=(text,ref)=>{
   if(!text||text==='What will you do?')return
   const key=lineKey(text)
   if(seen.has(key))return
   const record=returning[key]
   if(record){
    const [id,...voices]=record
    add(id,text,voices.length===1?voices[0]:voices)
   }else{
    const id='errand.'+job.id+'.'+(++serial)
    const [town,role]=(ref||'').split('.'),who=residents[town]?.[role]?.name
    add(id,text,who&&text.includes('“')?{quote:who}:who||n)
   }
  }
  function pages(steps){
   for(const step of steps||[]){
    line(step.text,step.who||step.to)
    for(const o of step.options||[]){line(o.after);pages(o.then)}
   }
  }
  line(job.rumour);line(job.offer,job.giver);pages(job.steps);line(job.after)
 }
 // Good day, from anybody at all.
 const how={night:'[quietly] ',angler:'[hushed] ',child:'[bright] ',loaded:'[out of breath] ',storm:'[over the wind] ',rough:'[amused, a little impressed] ',landed:'[bright, friendly] '}
 for(const q of peopleScript())add('people.'+q.voice+'.'+q.id,q.text,q.voice,q.voice,q.text,q.direct)
 for(const q of greetings())add('hello.'+q.voice.replace(/[^\w-]+/g,'_')+'.'+q.id,q.text,q.voice,q.voice,q.text,q.direct??how[q.id.split('-')[0]]??'')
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
  .concat(Object.values(exchanges()).flat().flatMap(({list:n,lines})=>lines.flatMap((text,i)=>sides[i%2].map(who=>({who,event:'g'+n+'.'+i,file:'bark/'+who+'/g'+n+'-'+i,text,direct:'[casually] '+text})))))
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
