import {canGuard,duelRules,offhand,strokeCost} from '../shared/duel.js'
import {perk} from '../shared/growth.js'
import {forecast,chooseZone,practiceReady,stroke,zoneInput,commitFeint} from './fencing.js'
import {hiding} from './concealment.js'
import {lotClaims} from '../shared/lotClaims.js'
import {knocking} from '../shared/waterMeetings.js'
import {firstFire} from '../shared/firstFire.js'
import {address,gamePage,invited,mark as markGame} from './games.js'
import {presses} from './evening.js'
import {crowns} from '../shared/purse.js'
import {skipper} from '../shared/seaTalk.js'
import {bowLike} from '../shared/weapons.js'
import {band,speaker} from '../shared/regard.js'
import {standingPage} from './standing.js'
import {smoothHeight} from './earthBrush.js'
import {earthTools} from './earthTools.js'
import {mineNext} from './mineGuide.js'
import {caveEvent} from './caves/play.js'
import {shopClock} from '../shared/shops.js'
import {syncDoors} from '../shared/swing.js'
import {chainWindow,costs} from '../shared/combat.js'
import {months} from '../shared/season.js'
import {bottleAt,reachChest,otherHalf,charts} from '../shared/treasure.js'
import {transport} from './transport.js'
import {makeDealers} from './dealers.js'
import {haulage} from './haulage.js'
import {gesture,posture} from '../shared/posture.js'
import {roomToRise} from '../shared/lakeside.js'
import {fleetMenu} from './flotilla.js'
import {edgeOf,gap,impactTime,swingTime} from '../shared/reach.js'
import {demolition} from './buildRemove.js'
import {cook} from './cook.js'
import {footsteps} from './footsteps.js'
import {bell} from '../shared/greatBeasts.js'
import {oldBlood} from './greatBeasts.js'
import {makeQuickArms} from './quickArms.js'
import {arms,melee,isThrown,weaponDelay} from '../shared/weapons.js'
import {threats} from '../shared/hunt.js'
import {guns,spare,isGun,armedTool,bayonet} from '../shared/arms.js'
import {carried,manages,suppliesAt} from '../shared/goods.js'
import {quickFood} from '../shared/consume.js'
import {mayBuild} from '../shared/stores.js'
import {makeClan} from './clan.js'
import {makeBarter} from './barter.js'
import {makeLine} from './line.js'
import {makeMotion} from './remoteMotion.js'
import {openTesting} from './testing.js'
import {makeSkillBook,riseNote} from './skillBook.js'
import {makeBefore} from './beforePage.js'
import {offered} from '../shared/beginnings.js'
import './skillBook.css'
import {makeLedger} from './ledger.js'
import {sayAt} from './throng.js'
import './style.css'
import './opening.css'
import {makeOpening} from './opening.js'
import {BEDROCK} from '../shared/digging.js'
import {heading,goods,plans,crafts,tools,distance,strokes,narrow,wide,brushAt} from '../shared/rules.js'
import {makePenBook} from './penBook.js'
import {waterHUD} from './swimming.js'
import {diveFind} from '../shared/dives.js'
import {createQuests} from './jobBook.js'
import './jobs.css'
import './shoal.css'
import './handiwork.css'
import {greeting,rankOf} from '../shared/orders.js'
import {createJobs} from './jobs.js'
import {makeYoungsters} from './youngsters.js'
import {makeMagpies} from './magpies.js'
import {whileAway} from './homecoming.js'
import {hasFines,watchPage,hearing,receipt} from './watchBook.js'
import {justiceKey} from './justice.js'
import {tunes} from '../shared/keeps.js'
import {shipWorkshop} from './cabinUse.js'
import {cabinFit} from './cabinFit.js'
import {roomMap,buildName,nearbyLodge} from '../shared/rooms.js'
import {layOn,buildOverlay,buildHUD,buildKey,samplePiece,pinPlan} from './buildView.js'
import {book as buildBook,toPage,toShelf,turnItem} from './buildBook.js'
import {roomBuilder} from './roomBuild.js'
import {houseClick,houseCommand,houseDoor} from './joinery.js'
import {owns,supplies,title,holdTool} from '../shared/kit.js'
import {supportsStilts} from '../shared/foundation.js'
import {holdAt,landOf} from '../shared/holds.js'
import {ports,shores} from '../shared/harbors.js'
import {role as portRole} from '../shared/market.js'
import {buildingNeeds} from '../shared/checklists.js'
import {survey as resourceSurvey} from './resourceChart.js'
import {placeAt} from '../shared/gazetteer.js'
import {receiveEarth,receiveStroke} from '../shared/earthArchive.js'
import {icon} from './icons.js'
import {Sound} from './audio.js'
import {warmStone} from './wildStone.js'
import {viewport} from './viewport.js'
import {prepareRenderer,NoWebGPU,obstacle,unavailable} from './webgpu/game.js'
import {gunPlay} from './gunPlay.js'
import {makeWounds} from './wounds.js'
import {makeFoundered} from './foundered.js'
import {captainWeapon} from '../shared/heavy.js'
import {sizes,leader,takings} from '../shared/outlaws.js'
import {camps as marches,byRoad} from '../shared/marches.js'
import {frameMeter} from './performance.js'
import {pictureWatch} from './pictureWatch.js'
import {graphics,loadOptions,saveOptions,slowChip,switchOver} from './gpu.js'
import {crewTags} from './crewTags.js'
import {makeParty} from './party.js'
import {makeCompany} from './company.js'
import {guard as sentry} from '../shared/guard.js'
import {mates,whereabouts,apart,aboard} from '../shared/crewmates.js'
import {rememberView,showView} from './lastView.js'
import {watchLoading} from './loading.js'
import {quiet} from './quiet.js'
import {makePurse} from './purse.js'
import {makeParley} from './parley.js'
import {boatless,shipless,noShip} from '../shared/start.js'
import {makeKeeper} from './keeper.js'
import {makeCounter} from './counter.js'
import {makeShops} from './shopBook.js'
import {makeDoors} from './doorstep.js'
import {makePeople} from './peopleRegistry.js'
import {makeSeats} from './seats.js'
import {makeCats} from './cats.js'
import {makeDogs} from './dogs.js'
import {innNames} from './portsCivic.js'
import {dweller} from './crowd.js'
import {makeAnnouncer} from './placesUI.js'
import './places.css'
import {makeEquipment} from './kitOut.js'
import {makeHoldBook} from './holdBook.js'
import {makeNight} from './nightfall.js'
import {makeHail} from './hail.js'
import {makeFerryRide} from './ferryRide.js'
import {makeGalleyRide} from './galleyRide.js'
import {makeBoarders,anyDeck} from './boarders.js'
import {titleFilm} from './titleFilm.js'
import {makeSitting} from './sitting.js'
import {affords,choices,followUp,isNight,opening} from '../shared/talk.js'
import {makeSpyglass} from './spyglass.js'
import {pad,words,prompted,cap,watchPrompts} from './pad.js'
import {makePad} from './padPlay.js'
import {leaveMenu} from './padMenu.js'
import {makeWheel} from './wheelStep.js'
import {harbour} from '../shared/harbours.js'
import {heed} from '../shared/tidings.js'
import {makeAccount} from './account.js'
import {inside,textSizes,textSize,saveTextSize} from './zoom.js'
import {watchVersion} from './asset.js'
import {ensureSiteText,hydratePlayerJobs} from './dialogueStream.js'
import {atTitle,nextTask,endTitle} from './landing.js'
import {sliceUploads} from './surfaces.js'
import {setCurtain,finishStreamFrame} from './streamQueue.js'
setCurtain(true)
import {later} from './later.js'
const meter=frameMeter()

const $=id=>document.getElementById(id)
const write=(id,html)=>{if(pad.on)html=id==='prompt'||id==='swimkeys'?prompted(html):id==='quest'||id==='plan-msg'?words(html):html;const el=$(id);if(el.kw!==html){el.kw=html;el.innerHTML=html;g.hush?.touch(id)}}
const show=(id,v)=>$(id).hidden=!v
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
const earlyFront=globalThis.__kwFront||null
const settings=earlyFront?.settings||loadOptions()
const sound=new Sound(settings)
const g={safe:sentry(),line:makeLine(),motion:makeMotion(),stroke:2,options:settings,sound,mode:'menu',clock:0,swings:{},swing:0,pace:0,steps:0}
const keys=new Set()
g.tags=crewTags(g)
if(import.meta.env?.VITE_DIAG){window.kw=g;Object.defineProperty(window,'KWR',{get:()=>view?.renderer,configurable:true});window.kwSend=(type,o)=>send(type,o)}
let ocean
const lakeAt=(location.protocol==='https:'?'wss://':'ws://')+location.host+'/lake'
let hear=null
// Which version this page is. A menu can stay open for days while the lake is
// mended behind it, and an old page cannot read a new lake.
for(const k of ['kwLake','kwLakes','kwToken','kwShared'])localStorage.removeItem(k)
const born=fetch('/health',{cache:'no-store'}).then(r=>r.headers.get('x-kingswake'),()=>null)
let ws,view,serverError='',mouseDown=false,nextHit=0,guard=false,tab='Crafting',lastHUD=0,menuPage='',modalKey='',grab=false,ignoreLoss=0
watchVersion(()=>{menuPage='stale';modal('New version of Kingswake',`<p>There is a new version of Kingswake. Reload the page to get it. Your progress is saved.</p>${btn('Reload page','back-now','action')}`)},()=>g.mending||menuPage==='lost')
const save=()=>saveOptions(settings)
// Flying is for looking round and for building. It is not part of the voyage, so
// nobody meets it who has not asked for it.
// Each game says whether it has the testing tools. Flying is one of them.
const canTest=()=>!!game?.testing
const grounded=()=>{if(canTest())return false;note('Testing tools are off in this game.');return true}
const send=(type,extra={})=>{if(g.waking&&type!=='still'&&type!=='awake')return;if(ws?.readyState===1)ws.send(JSON.stringify({type,...type==='combat'?{seen:g.w?.time}:{},...extra,...extra.op==='move'&&['expedition','skiff','transport'].includes(type)?{placed:g.placed}:{}}))}
const shelf=Object.keys(goods)
const stock=(cost,s={},check=false,named='')=>`<div class="stock ${named}">${Object.entries(cost).filter(([k])=>shelf.includes(k)).sort(([a],[b])=>shelf.indexOf(a)-shelf.indexOf(b)).map(([k,n])=>`<span title="${goods[k]}" class="${check&&s[k]<n?'short':''}">${icon(k)}${k==='gold'?crowns(n,true):n}</span>`).join('')}</div>`
const btn=(name,action,cls='secondary')=>`<button class="${cls}" data-do="${action}">${typeof name==='string'?name.replace(/\s+·\s+(?:[A-Z]|F\d+)$/,'<span class="hk">$&</span>'):name}</button>`
g.quests=createQuests(g,{send,note,pose,modal,resume,converse,stow:()=>stow(false),dialog:key=>menuPage=key,chart:()=>ocean?.chart})
g.haulage=haulage(g,{send,note})
g.jobs=createJobs(g,{send,note,pose,modal,resume,converse,stow:()=>stow(false),dialog:key=>menuPage=key,chart:()=>ocean?.chart})
g.places=makeAnnouncer(g)
watchLoading($('loading'),g,()=>view?.renderer?.late)
g.scope=makeSpyglass(g)
g.gun=gunPlay(g,{send,aim:pose})
g.book=later(()=>import('./lakebook.js').then(m=>m.makeLakebook(g,{send,modal,resume,note,chart:()=>ocean?.chart})),{values:['tab','drawer'],waits:['open','show','pick'],rest:{tally:()=>'',tab:'places'}})
let bookReq=0
function openBook(which,view){
 g.scope.set(false)
 if(g.mode==='nav')g.navPaused=true
 menuPage='lakebook'
 if(g.book.ready)return g.book.open(which,view)
 const req=++bookReq
 g.book.fetch().then(b=>{if(req===bookReq&&menuPage==='lakebook'&&g.mode!=='menu'&&g.mode!=='loading')b.open(which,view)},()=>{if(req===bookReq&&menuPage==='lakebook')resume()})
}
g.openBook=openBook
g.goChecklist=function(act){
 if(!act)return
 if(act.op==='build'){if(g.mode==='dialog')resume();survey(true,'choose-'+act.kind);return}
 if(act.op==='book'){if(g.mode==='survey')resume();g.town.book(act.hold,act.tab||'town',act.focus||0);return}
 if(act.op==='map'){
  if(act.buildId)g.shorePin=act.buildId
  openBook(null,{focus:{x:act.x,z:act.z,key:act.key,name:act.name,kindName:act.kindName,zoom:act.zoom}})
  return
 }
 if(act.op==='material'){
  const me=g.walker||g.p?.ship||{x:0,z:0},far=q=>Math.hypot(q.x-me.x,q.z-me.z)
  const rk=act.key==='stone'?'ore':act.key
  const site=resourceSurvey.filter(q=>q.k===rk).sort((a,b)=>far(a)-far(b))[0]
  if(site)return openBook('resources',{resourceKey:site.key})
  if(act.key==='food'){
   const port=ports.filter(t=>portRole(t.id,'food')==='makes').sort((a,b)=>far(a)-far(b))[0]
   if(port)return openBook(null,{focus:{key:'h.'+port.id,x:port.x,z:port.z,name:port.name}})
  }
  if(act.key==='gold')return journal('Bounties')
  return openBook('resources')
 }
 if(act.op==='mallet'){if(g.mode==='dialog')resume();select('hammer');return}
 if(act.op==='journal')return journal(act.tab||'Settlement')
}
// The town you are making yourself: who lives there and what it is short of.
g.night=makeNight(g,{send,after:()=>g.town.morning()})
g.town=makeHoldBook(g,{modal,resume,note,send,mode,btn,stock,chart:()=>ocean?.chart,dialog:key=>menuPage=key})
g.ferry=makeFerryRide(g,{send});g.galley=makeGalleyRide(g,{send,note,converse,modal,resume,dialog:key=>menuPage=key});g.boarders=makeBoarders(g,{send,note});anyDeck(g);g.hail=makeHail(g,{send,note,resume})
g.cards=later(()=>import('./cardTable.js').then(m=>m.makeCards(g,{send,note,resume,enter(){if(g.mode==='nav')g.navPaused=true;menuPage='cards';mode('dialog');$('dialog').innerHTML=''}})),{values:['root','table','shown'],waits:['open','decks','event']})
g.pressed=presses(send)
g.zone='right'
g.flick=zoneInput(z=>chooseZone(g,z,send,pose))
g.practice=tutor=>{
 if(!practiceReady(g))return
 const ending=g.p.practice
 resume();send('still',{value:false})
 if(!ending){
  if(!canGuard(g.p.tool)||g.p.tool==='hands')select(owns(g.p,'sword')?'sword':'hands')
  pose()
 }
 send('combat',{move:'practice',...tutor})
}
g.report=send;g.resume=resume;g.dealers=makeDealers(g,{send,note})
g.wield=select
g.sitting=makeSitting(g,{send})
g.note=note
// Whether the hand is still on it.
g.holding=()=>keys.has('KeyE')||pad.down('interact')
// A person at a landmark. Their page changes with what you have done and seen.
import {beforeLines} from '../shared/settle/shantyFolk.js'
import {buildTalk} from '../shared/settle/kit.js'
let gone=new Set(),hub='',talkReq=0,talkStack=[],talkNow=null
const greeted=new WeakMap()
async function converse(site,mark,node,opts={}){
 const req=++talkReq,stop=g.w.province.justice?.stops?.[site.id+'.'+mark.id]
 if(!node&&stop?.until>g.w.time&&stop.by!==g.p.id)return note('Already speaking to somebody.')
 if(mark.talk?._slim||site?.settle?._h&&!site.settle._loaded){
  if(g.walker)g.parley.face(mark.face||dweller(site.id+'.'+mark.id))
  try{await ensureSiteText(site)}catch{return}
  if(req!==talkReq)return
 }
 if(site.id==='shanty-bay'&&g.w.shanty?.phase==='before'&&beforeLines[mark.personId]){
  const person=site.settle.people.find(p=>p.id===mark.personId)
  mark={...mark,talk:buildTalk(site.settle,{...person,lines:beforeLines[mark.personId]})}
 }
 const night=isNight(g.w.time),t=mark.talk
 let visitor=g.p
 if(!node&&site.town){
  const key='met.'+site.id+'.'+mark.id,met=greeted.get(g.p)||new Set()
  if(met.has(key))visitor={...g.p,tales:[key]}
  met.add(key);greeted.set(g.p,met)
 }
 let at=node||opening(t,visitor,g.w,site,night)
 const feeling=mark.personId&&!node&&at!=='shaken'?band(g.p.standing?.[speaker(site,mark)]):''
 if((feeling==='Welcome'||feeling==='Kin')&&t.nodes.known)at='known'
 let page=!node&&g.dealers?g.dealers.greet(site,mark,t.nodes[at]):t.nodes[at]
 if(feeling==='Hunted'||feeling==='Distrusted'){
  const line=feeling==='Hunted'?'Keep away from the watch. They’ll cut you down on sight.':'Keep your hands where I can see them.'
  page={...page,text:'“'+line+'”',line}
 }
 if(!node&&site?.id==='land.bearpan'&&mark?.id==='keeper'){
  const ch=ocean?.chart,lodge=nearbyLodge(g.w.province?.builds,site,ch?{ground:(x,z)=>ch.height(x,z),wet:(x,z)=>ch.height(x,z)<-.45}:{})
  if(lodge)page={...page,text:page.text+'<br><br>“'+lodge.line+'”',line:(page.line?page.line+' ':'')+lodge.line}
 }
 if(!node&&mark.personId&&!page.lead&&at!=='shaken'&&feeling!=='Hunted'&&feeling!=='Distrusted'){
  const lead=greeting(g.p,site.id+'.'+mark.personId)
  if(lead)page={...page,lead,line:page.line||page.text,text:lead+' '+page.text}
 }
 const inTalk=g.mode==='dialog'&&menuPage==='talk'
 if(!opts.back){if(!inTalk)talkStack=[];else if(talkNow&&!opts.reset)talkStack.push(talkNow)}
 if(!node||g.talking!==site.id+'.'+mark.id){gone=new Set();hub=node||at}
 let list=choices(site,mark,at,g.p,g.w,night),from=at
 // An answer with nothing to say to it is not the end of the conversation. The
 // rest of what one might ask is still there to be asked.
 if(!list.length&&!page.end&&!mark.pick&&hub!==at&&t.nodes[hub]&&!t.nodes[hub].end){
  const more=followUp(site,mark,hub,at,gone,g.p,g.w,night)
  if(more.length){list=more;from=hub}
 }
 if(mark.personId&&g.p.jobs){
  await hydratePlayerJobs(g.p.jobs)
  if(req!==talkReq)return
 }
 if(mark.personId&&(from===hub||!list.length||at==='bought'||at==='sold')){
  const more=()=>converse(site,mark,undefined,{reset:true})
  const key=site.id+'.'+mark.id
  if(otherHalf(g.p,g.w,key))list.push({i:'extra/chart',say:'Does this torn edge fit yours?',runAction:()=>{
   pose();send('site',{op:'match',site:site.id,mark:mark.id});resume()
  }})
  const work=g.jobs.conversations(site.id,mark.personId,mark.face,more)
  // Start with the answer the compass led here for. Something else reopens the full menu.
  if(!node&&!opts.reset&&!opts.back&&work[0]?.current)return work[0].run()
  list.unshift(...work.map(({job,run})=>({i:'extra/job/'+job.id,say:job.title,step:true,runAction:run})))
  if(site.town&&['market','court','local'].includes(mark.personId))list.push({i:'extra/ask',say:'Have you got a minute?',runAction:()=>g.jobs.ask(site.id,mark.personId,mark.face,more)})
  if(mark.trade)list.splice(work.length,0,{i:'extra/trade',say:'Buy or sell goods',runAction:mark.trade},{i:'extra/parcels',say:'Trade parcels',runAction:mark.parcels})
  const j=g.p.justice
  if(site.town&&mark.personId==='court'&&j?.level)
   list.unshift({i:'extra/office',say:'Harbour office · Show my warrant',runAction:()=>hearCase('office',receipt(j))})
  if(site.id==='drifting-house'&&mark.personId==='hem'&&rankOf(g.p,'redwake')){
   for(const [port,t] of Object.entries(j?.towns||{}))if(t.level&&t.fine&&!t.alias)
    list.unshift({i:'extra/shroud/'+port,say:'Bury my name · '+(shores[t.region]?.name||'the watch'),runAction:()=>hearCase('shroud',receipt(j,port))})
  }
 }
 if(!list.length&&!opts.back)talkStack=[]
 talkNow={site,mark,node:at}
 menuPage='talk'
 g.talking=site.id+'.'+mark.id
 const actor=g.people.extend(g.talking,list)
 const near=g.walker&&(mark.focus?g.parley.inspect(mark.focus):g.parley.face(mark.face||actor||dweller(g.talking)))
 modal(t.name,`${near?`<div class="pl"><section class="pl-said"><div class="pl-who"><strong>${t.name.split(', ')[0]}</strong><small>${t.name.includes(', ')?t.name.slice(t.name.indexOf(', ')+2):(t.tale?'':t.title)||site.name}</small>${t.tale?`<small class="pl-tale">${t.tale}</small>`:''}</div>`:''}<div class="${near?'pl-line':'letter'} talk">${page.text}</div>${page.tail?`<p class="pl-gain">${page.tail}</p>`:''}${near?'</section>':''}<div class="${near?'pl-answers ':''}replies">${list.map(c=>`<button class="secondary${c.step?' step':''}" ${c.step?'title="Goes on with the quest"':''} data-say="${c.i}" ${c.op?`data-to="${c.op}"`:''} ${affords(c,g.p)&&!c.why?'':'disabled'}><span>${c.say}${c.extra||c.why?`<span class="desc">${c.extra||''}${c.why?`<em>${c.why}</em>`:''}</span>`:''}</span>${c.cost?stock(c.cost,carried(g.p),true):''}</button>`).join('')}${page.end||!list.some(c=>c.leave)?`<button class="secondary leave" data-say="x" data-to="x">${page.leave||'Take your leave'}</button>`:''}</div>${near?'</div>':''}`,t.title||site.name)
 $('dialog').classList.toggle('parley',!!near);if(!node)$('dialog').classList.add('fresh')
 $('dialog').firstChild.classList.add('talk-panel')
 $('dialog').querySelector('.talk').dataset.line=page.line||page.text
 mark.listen?.(at)
 pad.clear();leaveMenu()
 if(near)g.parley.page($('dialog').querySelector('.pl-line'),$('dialog').querySelector('.pl-line').textContent,!!page.tail)
 if(page.lead){
  const lead=document.createElement('span')
  lead.hidden=true;lead.dataset.line=page.lead;lead.className='lead-voice'
  $('dialog').querySelector('.talk').before(lead)
 }
 // A clue has a heading, not a speaker. Read its recorded passage if
 // available, but never borrow a passing stranger’s greeting for it.
 const clue=mark.id==='step'&&!mark.personId,voice=page.voice||t.voice
 sound.read($('dialog'),'.lead-voice,.talk',null,null,voice,{by:clue?'':t.name,reading:clue&&!voice,scripted:mark.story,place:site?.id,exact:!!(site?.settle?.roadside||t.exact)})
 $('dialog').querySelector('.replies').onclick=e=>{
  const b=e.target.closest('[data-say]')
  if(!b)return
  if(b.dataset.say==='x'){resume();mark.leave?.();return}
  if(b.dataset.say.startsWith('extra/'))return list.find(c=>c.i===b.dataset.say)?.runAction()
  const c=t.nodes[from].choices[+b.dataset.say]
  if(from===hub&&!c.act)gone.add(+b.dataset.say)
  sound.play('page',.5);if(mark.pick?.(c))return
  if(!site.town&&['cost','give','keep','take','flag','once','open','heard','marks','gear','mascot','heal','tells','go','bed','maps','fly','card','shoot'].some(k=>c[k]!==undefined))send('site',{site:site.id,mark:mark.id,node:from,choice:+b.dataset.say})
  // What was asked for may be a page of its own.
  if(c.act&&g.acts?.[c.act]?.(site,mark)===true)return
  // Give the answer time to come back before the next page is chosen.
  if(!c.to)return resume()
  if(c.once||c.flag||c.keep||c.take||c.open)setTimeout(()=>{if(menuPage==='talk')converse(site,mark,c.to)},230)
  else converse(site,mark,c.to)
 }
}
g.converse=converse
g.opening=makeOpening(g)
g.equipment=makeEquipment(g,{modal,send,note,began(){if(g.mode==='nav')g.navPaused=true;menuPage='kitOut'}})
g.footsteps=footsteps(g)
g.pens=makePenBook(g,{send,modal,resume,began(){menuPage='pen'}})
g.earthTools=earthTools(g,{lamp:()=>survey(true,'choose-lamp')})
g.oldBlood=oldBlood(g,send,()=>ocean.chart)
g.quick=makeQuickArms(g,{send,select,note,pose})
g.cook=cook(g,send,{modal,dialog:()=>$('dialog'),resume,page:p=>{menuPage=p}})
g.inventory=later(()=>import('./inventory.js').then(m=>m.makeInventory(g,{modal,send,select,resume,note,stock,began(){menuPage='pack'}})),
 {values:['isOpen'],waits:['open','loot','inspect']})
g.keeper=makeKeeper(g,{converse,send,note,resume,names:innNames})
g.counter=makeCounter(g,{modal,resume,page(k){if(g.mode==='nav')g.navPaused=true;menuPage=k},turn:d=>ledger.turn(d)})
g.shops=makeShops(g,{send,note})
g.doorstep=makeDoors(g,{send,note,show:showNotices})
function warrantArm(k){
 if(!k)return ''
 const label=k==='steel'?'Refitted cutlass':title({gear:{}},k)
 return `<span class="row"><img width="52" height="52" alt="" src="/art/gear/${k}.webp"><span>${label}${k==='maul'?' · Step aside, then strike while the head is down.':''}</span></span>`
}
function showNotices(name,{trade,galley,jobs}){
 menuPage='letter'
 const notices=jobs.map((q,i)=>{
  const km=(distance(g.walker,q)/1000).toFixed(1)
  return '<div class="card road-entry"><div class="label">'+q.kind+' · '+km+' km · '+crowns(q.reward)+'</div><strong>'+q.name+'</strong><span class="desc">'+q.who+'</span>'+warrantArm(q.weapon)+btn('Mark on chart','notice/'+i,'small')+'</div>'
 }).join('')
 modal(name+' notices','<div class="letter"><p>'+trade+'</p><p>'+galley+'</p></div><div class="grid">'+notices+'</div>'+btn('Continue','resume','action'),'Notices, bounties and departures',true)
}
g.people=makePeople(g,{send,note})
g.equipment.register()
g.seats=makeSeats(g,{send,note})
g.dogs=makeDogs(g,{send,note});g.cats=makeCats(g)
g.magpies=makeMagpies(g,{note})
g.youngsters=makeYoungsters(g,{send,note,converse,resume})
g.stowTool=()=>stow(false)
g.yieldHeld=()=>keys.has('Backspace')
g.hush=quiet(g,settings);g.purse=makePurse(g);g.wounds=makeWounds(g);g.company=makeCompany(g,{send,note,page:()=>ocean?.state()?.page,chart:()=>ocean?.chart});g.party=makeParty(g,{send,note,held:k=>keys.has(k)||k==='Space'&&!!pads.out?.jump,place:whereAt});
let mirrorWait=null
g.mirror=later(()=>import('./mirror.js').then(m=>m.makeMirror(g,{send,modal,resume,page:k=>menuPage=k,renderer:()=>view?.renderer})),{values:['on','look'],
 rest:{open(o){if(mirrorWait){if(o?.then&&!mirrorWait.then)mirrorWait.then=o.then;return true}
  mirrorWait={o:o||{},then:o?.then||null};const not=()=>{const w=mirrorWait;mirrorWait=null;resume();w?.then?.()}
  g.mirror.fetch().then(m=>{const w=mirrorWait;mirrorWait=null;if(!w||!g.p||g.mode==='menu'||g.mode==='loading')return w?.then?.();const arg=w.then?{...w.o,then:w.then}:w.o;if(!m.open(arg)){resume();w.then?.();note('Not just now')}},not);return true}}})
g.sunk=makeFoundered(g)
g.parley=makeParley(g)
g.rooms=roomBuilder(g,{send,pose:()=>pose()})
g.fit=cabinFit(g,{trigger:k=>trigger(k),write:(id,html)=>write(id,html),stock,pad})
g.furnish=(kind,sea)=>sea?(returnToHelm(),g.fit.begin(kind)):survey(true,kind?'room-'+kind:'page-rooms')
g.workshop=later(()=>import('./workshop.js').then(m=>m.createWorkshop(g,{send,note,pose,mode,resume,modal,planDeck:()=>survey(true,'choose-deck'),dialog:()=>$('dialog'),page:p=>{menuPage=p}})),{waits:['open','openBed']})
g.door=()=>houseDoor(g,send)
g.diveFind=()=>g.swimmer?.submerged&&diveFind(g.w,{...g.p,travel:g.walker},ocean.chart)
const detained=()=>g.walker&&g.p.justice?.until>g.w.time
g.angling=later(()=>import('./angling.js').then(m=>m.createAngling(g,{send,note,pose,chart:()=>ocean?.chart,clear:()=>{
 keys.clear();guard=mouseDown=false;g.aim=false;g.dodgeKey=false
}})),{values:['active','rail'],waits:['enter']})
function note(text){
 // The same words twice are only said once.
 const said=[...$('notices').children].find(e=>e.kw===text);if(said)said.remove()
 const el=document.createElement('div')
 el.kw=text;el.textContent=words(text);$('notices').append(el)
 if($('notices').children.length>4)$('notices').firstChild.remove()
 setTimeout(()=>el.remove(),3200)
 return el
}
// On a large screen the page is in a frame, and it is the window that is made full.
const whole=inside?parent.document:document
function fullLabel(){return whole.fullscreenElement||whole.webkitFullscreenElement?'Leave full screen':'Full screen'}
function syncFullscreen(){
 for(const button of document.querySelectorAll('[data-do="fullscreen"]')){
  (button.querySelector('b')||button).textContent=fullLabel()
  button.title='Alt + Enter'
 }
}
async function fullscreen(){
 const root=whole.documentElement
 try{
  if(whole.fullscreenElement||whole.webkitFullscreenElement)
   await (whole.exitFullscreen||whole.webkitExitFullscreen).call(whole)
  else{
   await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)
   // Escape opens the menu and leaves the picture full. Held down, it still lets go.
   await (inside?parent:window).navigator.keyboard?.lock?.(['Escape']).catch(()=>{})
  }
 }catch{note(pad.on?'Press Alt + Enter on the keyboard for fullscreen':'Fullscreen unavailable here. Open the game in a browser tab.')}
 syncFullscreen()
}
whole.addEventListener('fullscreenchange',syncFullscreen)
whole.addEventListener('webkitfullscreenchange',syncFullscreen)
window.addEventListener('keydown',e=>{
 if(e.altKey&&e.code==='Enter'){
  e.preventDefault();e.stopImmediatePropagation()
  if(!e.repeat)fullscreen()
 }
},true)
syncFullscreen()
function cleanView(enabled){
 g.clean=enabled
 document.body.classList.toggle('clean-view',enabled)
}
// The loading screen lifts when everything behind it can be drawn.
let veiled=0,calm=0,landed=null,curtain=false
function unveil(ms){
 const late=view.renderer?.late
 if(late){
  const holds=late.curtain.holds(ms)
  // The hidden draws use the real scaled target, colour attachments and
  // shadows. A second scene compile can outlive the frame it sampled.
  if(late.people){
   // A quick return to the shipyard can retire the walker before
   // onFoot finishes its hidden passes. Finish those in the new view.
   if(g.walker||g.mode!=='nav')return
   if(late.nextGroup){late.nextGroup();return}
   late.people=false
  }
  calm=late.sweep()||g.opening.warming?0:calm+1
  if(calm<4&&holds)return
  window.kwLate=Math.round(ms-veiled);late.all=false
 }
 veiled=0
 const el=$('loading');if(g.mode==='loading')return
 el.classList.add('lifting')
 late?.background?.()
 setTimeout(()=>{
  el.classList.remove('lifting');if(g.mode==='loading'||veiled)return
  el.hidden=true;curtain=false;document.body.classList.remove('veiled')
  // Only consecutive failed reloads should send a player back to the menu.
  if(ws?.readyState===1){delete sessionStorage.kwTries;delete sessionStorage.kwLost}
  sliceUploads(true);setCurtain(false);preloadDeferred()
  const pos=g.walker||g.p?.travel||g.p?.ship
  if(pos?.x!=null&&pos.z!=null)ocean?.chart?.streamAround?.(pos.x,pos.z)
  g.hush.wake();landed?.();landed=null
 },420)
}
const aiming=()=>g.mode==='survey'&&g.survey.first&&!g.survey.palette
function mode(k){
 if(k!=='play')g.dodgeKey=false
 if(g.mode==='survey'&&k!=='survey'){
  keys.clear();grab=false
  $('planner').classList.remove('aiming')
  delete $('planner').dataset.view
 }
 // Nobody reads a map in the street with a sword out. Reading is not a threat.
 if(k!=='play'&&g.mode==='play'&&g.walker&&!g.walker.deck&&g.p?.district&&armedTool(g.p.tool)&&!g.fight&&!g.p.justice?.level){stow(false);send('expedition',{op:'stow'})}
 if(k!=='dialog')g.parley.leave()
 if(g.clean)cleanView(false)
 if(k==='loading'){showView($('loading'),account.name);veiled=0;setCurtain(true)}
 else if(g.mode==='loading'&&view?.renderer){curtain=true;document.body.classList.add('veiled');veiled=performance.now();calm=0;view.renderer.late.all=true;view.renderer.late.curtain.again()}
 g.mode=k
 show('hud',k==='play');show('planner',k==='survey');show('dialog',k==='dialog');show('front',!view&&k!=='loading');film.show(!view&&k!=='loading');show('loading',k==='loading'||!!veiled)
 // What could be done where they were standing cannot be done from here.
 if(k!=='play')write('prompt','')
 if(k!=='play'&&k!=='fly'){
  if(document.pointerLockElement&&k!=='nav'&&!aiming()){ignoreLoss=performance.now()+500;document.exitPointerLock()}
  keys.clear();mouseDown=false;guard=false;g.aim=false;if(g.p)g.p.guard=false
 }
}
let firstMotion=0
function lock(){
 if(document.pointerLockElement||!view||pad.on)return
 // A browser may say no just after Escape. Ask once more when it has got over it.
 const again=()=>{clearTimeout(relock);relock=setTimeout(()=>{if((['play','fly'].includes(g.mode)||aiming())&&document.hasFocus())lock()},1500)}
 try{view.canvas.requestPointerLock()?.catch(again)}catch{again()}
}
let relock=0
function returnToHelm(guide=false){
 g.navPaused=false
 if(g.walker){mode('play');lock();return}
 mode('nav')
 ocean.unpause(guide)
}
function resume(){
 g.talking=null;talkStack=[];talkNow=null
 if(!view){g.navPaused=false;mode('menu');return}
 if(soar.on){g.navPaused=false;mode('fly');lock();return}
 if(g.walker){g.navPaused=false;mode('play');lock();return}
 if(g.navPaused)return returnToHelm()
 // Nobody has their feet on anything while they are at the wheel.
 if(!g.walker&&ocean?.state())return returnToHelm()
 mode('play');lock()
}
function modal(title,body,eyebrow='Kingswake',wide=false){
 mode('dialog');$('dialog').classList.remove('parley','mirror','gazette')
 $('dialog').innerHTML=`<div class="panel ${wide?'wide':''}">${btn('×','back','close')}<div class="label">${eyebrow}</div><h2>${title}</h2>${words(body)}</div>`
 $('dialog').querySelector('.close').setAttribute('aria-label','Close')
}
function letter(title,html,over){
 menuPage='letter'
 modal(title,`<div class="letter">${words(html)}</div>${btn('Continue','resume','action')}`,over)
}
// A page off somebody's press.
g.print=html=>{
 menuPage='letter';modal('',html,'');const d=$('dialog');d.classList.add('gazette');d.querySelector('.label')?.remove();d.querySelector('h2:empty')?.remove()
}
// Whose browser this is. They live on the lake, not in here.
const frontHooks={wake:()=>sound.unlock(),go:()=>start(),changed(){if(!view&&g.mode==='menu'&&!menuPage)home()}}
const frontState=earlyFront?earlyFront.claim(frontHooks):null
if(frontState?.earlyCtx&&!sound.ctx)sound.ctx=frontState.earlyCtx
const film=earlyFront?.film||titleFilm(document.querySelector('.painting'))
const account=earlyFront?.account||makeAccount({btn,...frontHooks})
if(!earlyFront)account.look()
function home(){
 menuPage=''
 mode('menu')
 $('menu').innerHTML=account.face();account.ready()
 $('sound').innerHTML=icon(settings.mute?'mute':'sound');document.body.classList.toggle('muted',!!settings.mute)
 slowChip($('front'))
}
async function charted(){
 const {crossing}=await import('./crossing.js')
 return crossing(g,view,{board:()=>embark(),letter,converse,mode,pause,modal,btn,send,note,resume,dialog:key=>menuPage=key,write,stock})
}
// The name over the crossing is where it ends.
function bound(destination){
 const {travel,district,ship}=g.p
 // Under way, the port on the ship is the one she left.
 const place=destination==='restore'&&travel?whereAt(travel,district):ship?.active?ship.name:
  (ports.find(o=>o.id===ship?.port)||harbour(g.w.province,ship?.port))?.name
 return $('loading').querySelector('h2').textContent=place||'Lake Nipissing'
}
// What somebody standing there would call the place.
function whereAt(q,town){
 const hold=holdAt(g.w.province||{},q.x,q.z),near=ports.reduce((b,o)=>distance(o,q)<distance(b,q)?o:b)
 return hold?.name||ports.find(o=>o.id===town)?.name||(distance(near,q)<600?near.name:placeAt(q.x,q.z)?.name||'Lake Nipissing')
}
// She may be lying a long way off. Nobody is taken there without being asked.
function toShip(){
 if(boatless(g.p))return note(noShip)
 if(g.p.ship?.active&&g.walker&&!g.walker.swim&&distance(g.walker,g.p.ship)<75)return embark()
 if(g.fleet.yard()&&(g.walker.aboard||!g.w.province.berths?.some(o=>o.owner===g.p.id)))return embark()
 return g.fleet.open()
}
async function embark(destination='yard'){
 if(ocean&&destination==='yard')return ocean.open()
 showView($('loading'),account.name,bound(destination))
 mode('loading')
 try{
  if(!ocean){
   ocean=await charted()
  }
  if(destination==='restore'&&g.p.travel){
   await ocean.position(g.p)
  }else if(destination==='land'){
   ocean.move('land',{port:g.p.ship.port})
  }else await ocean.open()
 }catch(e){
  console.error(e)
  comeBack()
 }
}
function watchStatus(){
 return g.players.length===1?'Voyage paused  ·  Autosaving':g.players.length+' on the lake  ·  Shared world live  ·  Your crew is standing by'
}
// Everybody else in this world, and the way to them.
const escaped=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
g.transport=transport(g,{note,send,escaped,modal,resume,began(){menuPage='saddle'}})
g.clan=makeClan(g,{modal,btn,send,note,escaped,began(){menuPage='clan'},open:()=>g.mode==='dialog'&&menuPage==='clan'})
g.barter=makeBarter(g,{resume,note,send})
g.fleet=fleetMenu(g,{modal,resume,note,send,escaped,btn,embark})
function crewList(){
 const me=whereabouts(g.p),list=mates(g)
 const visiting=shipless(g.p)
 const ashore=g.p.travel&&!g.p.travel.gang&&!g.p.travel.aboard
 const back=visiting&&ashore?btn('Go home<span class="desc">Shanty Bay, where your canoe is'+(g.p.mate?' · leave the crew':'')+'</span>','mate-home'):''
 if(!list.length)return back&&'<div class="crewmates">'+back+'</div>'
 return '<div class="crewmates">'+back+list.map(o=>{
  const at=whereabouts(o),d=me&&at?Math.hypot(at.x-me.x,at.z-me.z):Infinity
  const same=o.ship?.id===g.p.ship?.id,by=same&&aboard(o)&&aboard(g.p),lead=o.mate?g.players.find(q=>q.id===o.mate):o
  const here=o.air?escaped(o.name)+' · '+g.clan.location(o.id):by?escaped(o.name)+' is aboard with you':d<30&&escaped(o.name)+' is right here with you'
  // One ship for the two of you, if they are anywhere near the water.
  const asCrew=boatless(g.p)&&at?.ship
  const sign=!same&&lead&&!lead.soar&&lead.id!==g.p.id&&whereabouts(lead)?btn('Sail with '+escaped(o.name)+`<span class="desc">${lead.travel?'Meet ashore as crew of':'Join the crew aboard'} ${escaped(lead.ship.name)}${asCrew?' · no boat needed':''}</span>`,'mate-'+lead.id):''
  const tradeBtn=me?.foot&&at?.foot&&d<=12?btn((g.barter?.incomingFrom(o.id)?'Accept trade with ':'Trade with ')+escaped(o.name)+'<span class="desc">Hand goods or coin over and agree on the same terms.</span>','barter-'+o.id):''
  const bout=g.p.spar===o.id?btn('End sparring','spar-'+o.id):!g.p.spar&&me?.foot&&at?.foot&&d<=12?
   btn((g.p.challenge?.id===o.id?'Accept sparring invitation from ':'Invite to spar · ')+escaped(o.name)+'<span class="desc">No injuries. First to 100 damage wins.</span>','spar-'+o.id):''
  const quest=g.p.jobs?.track&&g.jobs?.titleOf(g.p.jobs.track),pass=quest&&d<=85&&g.clan.clan?.with.includes(o.id)?btn('Share '+escaped(quest)+' with '+escaped(o.name),'job-share-'+o.id):''
  const both=g.jobs?.invited().filter(k=>k.by===o.id).map(k=>btn('Join '+escaped(k.title)+'<span class="desc">'+escaped(o.name)+' has taken this on</span>','job-join-'+k.id)).join('')||''
  const j=o.justice,help=me?.foot&&at?.foot&&d<=4&&j?j.boards&&j.until>g.w.time?
   btn('Free '+escaped(o.name)+' from the stocks','free-'+o.id+'-'+j.until):
   j.level?btn('Pay the fine for '+escaped(o.name)+' · '+crowns(j.fine),'cover-'+o.id+'-'+j.fine):'':''
  const ask=g.clan.canAsk(o.id)&&!g.clan.asks().some(c=>c.with.includes(o.id))?btn('Invite '+escaped(o.name)+' to your clan<span class="desc">share towns, buildings and vehicles</span>','clan-invite-'+o.id):''
  return (here?'<p class="with">'+here+'</p>':asCrew?'':btn('Join '+escaped(o.name)+`<span class="desc">${o.flight?'up in a balloon':!at?'on the way':(at.foot?(o.travel?.swim?'swimming':o.travel?.row?'rowing':'ashore'):at.yard?'in the shipyard':'at sea')+(d<Infinity?' · '+apart(d)+' away':'')}</span>`,'rejoin-'+o.id))+both+help+tradeBtn+bout+sign+pass+ask
 }).join('')+(g.p.mate?btn(visiting?'Leave the crew<span class="desc">'+(ashore?'Stay here':'Return to Shanty Bay')+'</span>':'Take your own ship<span class="desc">it is laid alongside</span>','mate-leave'):'')+'</div>'
}
async function rejoined(m){
 // Nobody stands on a deck before the ship under it is theirs.
 for(let i=0;m.ship&&i<40&&g.p.ship?.id!==m.ship;i++)await new Promise(r=>setTimeout(r,50))
 // The next state says where the ship and its owner now are.
 Object.assign(g.p,{travel:m.travel,district:m.district,atYard:m.atYard})
 if(m.where==='foot')return ocean?ocean.position(m):embark('restore')
 // Already out on the water: it is only a different deck underfoot.
 if(g.mode==='nav'&&ocean&&!g.walker)return
 await new Promise(r=>setTimeout(r,350))
 await embark()
}
// What stops the game, and nothing else. Whatever can be read is in the ledger.
let game,joining=invited
const games=gamePage({modal,btn,escaped,show:()=>menuPage='games',exit:()=>{if(view)return pause();home();account.look()},current:()=>game,play:id=>{
 if(id===game?.id)return resume()
 if(!view){joining=id;return start()}
 address(id)
 sessionStorage.kwBack=1;sessionStorage.kwGame=id
 location.reload()
}})
function pause(){
 menuPage='pause'
 const sea=g.mode==='nav'||g.navPaused,fly=soar.on,two=(a,b)=>`<div class="pair">${a+b}</div>`
 if(sea)g.navPaused=true
 const asked=g.clan.asks()[0],month=soar.preview()
 // One thing to press, a few places to go, switches, and the rest small at the foot.
 const tile=([name,action,sign,key])=>`<button class="pm-tile" data-do="${action}">${icon(sign)}<b>${name}</b>${key?`<kbd class="hk">${key}</kbd>`:''}</button>`
 const flip=([name,action,on])=>`<button class="pm-flip" role="switch" aria-checked="${!!on}" data-do="${action}"><i></i>${name}</button>`
 const link=([name,action])=>`<button class="pm-link" data-do="${action}">${name}</button>`
 const go=[['Map','site-map','maps','M'],['Journal','ledger','cards','J']]
 if(fly)go.push(['Find a place','book','locate','Tab'],['Set down here','soar-land','places','Enter'],['Back to where I was','soar-stop','compass','F4'])
 else{
  if(!boatless(g.p))go.push(['Crew','fleet-crew','ship'])
  if(!g.p.mate&&!boatless(g.p))go.push(['Fleet','fleet-open','ship'])
  if(!sea)go.push(['Workshop','workshop','tools','O'])
  if(canTest())go.push(['Fly','soar','feather','F4'])
 }
 const flips=[canTest()?['God mode','god',g.p.god]:0,fly?['Place names','soar-names',soar.choices().names]:0,month?[month+' preview','soar-date',true]:0].filter(Boolean)
 const rest=[['Change game','games'],['Invite a friend','game-invite'],...game?.owner?[['Save a copy','game-copy'],['Start this over','game-restart']]:[],[g.clan.clan?'Clan '+escaped(g.clan.clan.name):'Clan','clan'],...sea||fly?[]:[['How you look','mirror']],['Settings','settings'],['Controls','guide'],['Title screen','exit']]
 if(hasFines(g.p)||g.p.ship?.shutters)rest.unshift(['Watch book','writ'])
 modal(sea?'Lake Nipissing':fly?'Over the lake':whereAt(g.walker,g.p.district),`<p id="watch-status">${sea?watchStatus():(g.players.length>1?g.players.length+' on the lake  ·  ':'')+'Progress is saved'}</p>${asked?btn('Answer the invitation to '+escaped(asked.name),'clan','action'):''}${crewList()}
 <div class="pm-top">${btn(sea?'Return to helm':fly?'Fly on':'Continue','resume','action')}<button class="pm-tile" data-do="fullscreen" title="Alt + Enter">${icon('whole')}<b>${fullLabel()}</b></button></div>
 <div class="pm-go n${go.length}">${go.map(tile).join('')}</div>${flips.length?`<div class="pm-flips">${flips.map(flip).join('')}</div>`:''}
 <div class="pm-rest">${rest.map(link).join('')}</div>${g.players.length>1||sea?`<div class="hint">${sea&&g.players.length<2?'If someone joins, your crew drops anchor and play resumes.':'The game pauses when everyone has a page open.'}</div>`:''}`,'Paused')
 $('dialog').firstChild.classList.add('pm')
 $('dialog').firstChild.classList.add('start')
}
// The same pages for somebody with a controller in their hands.
const thumbs=[
 ['On foot','View opens Inventory. D-pad left opens the map. LB and RB switch pages. Left stick walks and the right looks. Press the left stick in to run. A jumps. X talks, opens and picks up. LB and RB change what you are holding. Tap Y to free your hands. Hold Y for the wheel, which has your ship, your quests, fishing, the workshop and the journal.'],
 ['Gather','Face a pine or rock and hold RT with the axe or pick. Split fallen trunks with the axe. Eat with the D-pad. The journal on the wheel has crafting and skills.'],
 ['Build','D-pad down opens the builder on foot. Press RS for aerial view. Left stick moves the view and the right stick moves the mark. A places, X turns, LB and RB change category, D-pad left and right change plan, the triggers zoom. For a cliff cabin press Y for trestles, then D-pad up and down for the height. View jumps to the panel. The arrow marks the door.'],
 ['Build on foot','Press the right stick to switch views. Hold Y and lean a stick for house pieces. View opens all plans. A jumps, LT slows your hand, RT places. Press the left stick to pin the preview. Use X to turn or move to the next edge. Nudge a pinned foundation with the D-pad. For panels, D-pad left changes material, right switches storeys, and down copies the piece. In either view, press D-pad up to remove a blueprint. Hold it to remove a building or panel. B finishes.'],
 ['House','Survey, View, House. Lay a deck, then point at a brass edge to fit a timber wall, shuttered or leaded window, double door or ladder. Leave a shared edge empty for an open room. Switch to Upper for the loft. Use Cutaway to work inside. X opens a door or climbs a ladder.'],
 ['Workshop','Open it from the wheel beside a completed deck or hearth hall. Make or buy a crafting table. Push it into place, X to turn, A to set. Press X at the table to carve pins. Research Joinery and Smelting to work toward a weapons bench. Beds and lighting make a room more comfortable.'],
 ['Water','Walk in at a beach to swim. Press the left stick in for a fast stroke, hold B to dive and A to surface. Look for treasure beneath floating markers. Your last breath is reserved for the swim back up.'],
 ['Dig','Your spade cuts earth. Your pick breaks rock. For a passage through either, take the spade and tap D-pad up for Tunnel. Face a slope. Hold RT and advance. Keep a lantern on your belt for light. Left and right change width. In Level, hold the right stick in with left or right to change height.'],
 ['Sailing','D-pad up and down raise and reef the sails. The left stick steers. A drops anchor. Press the left stick in and hold it for a burst of speed. Hold LT to lay the guns, then RT to fire. Look over a rail for a broadside, or use LB and RB. X docks, boards and salvages. Hold Y for the pilot, fast passage and your crew.'],
 ['Fishing','Fish is on the wheel. Hold RT and let go in the gold to cast. A tempts a trophy. RT sets the hook, then reel with it and lean against the fish with the left stick. Ease off before the line snaps. You will feel it.'],
 ['Port life','Read local rumours and answer strangers under Quests. People startle when you draw a weapon, so tap Y to stow it. If the watch charges you, pay with D-pad left, or give yourself up with Y and stand in the stocks. Only six stars follow you across the lake. See the Watch book in the menu.'],
 ['Combat','Hold LB to switch weapons, arrows and throws. Tap B to dodge. Hold B to crouch or keep holding to lie down. Tap B again to stand.'],
 ['Sword','Hold LT to guard and press RT to strike. Flick the right stick up, left or right to cut, down to thrust. Switch during the wind-up to feint. RT with LT shoves, or strikes with a dagger or wand on your belt. RT after a parry ripostes. Practise from Inventory in town.'],
 ['Weapons','Hold LT to aim. Press RT to shoot or throw. Press X to reload when nothing is in front of you. Guns reload when empty.'],
 ['Right stick','Press the right stick for a heavy attack or bayonet thrust. With a bow, it switches arrows. With fists raised it grapples. With a work tool it raises the spyglass.']]
// Everything there is to know about the hands. One subject at a time.
const lessons={
 'On foot':{keys:[['W A S D','Walk'],['Shift','Run'],['Space','Jump'],['E','Talk, open, sit, pick up'],['1 – 8','Take out a tool'],['R','Put it away, or draw it again. Reloads a gun'],['0','Put a gun away'],['Tab','Map, quests, gear, skills'],['J','Lake Book'],['T','Spyglass, tap or held'],['N','Open the shipyard or return to your ship at sea'],['Z','Wave, cheer, clap or dance'],['Enter','Write to everybody on the lake. Shift Enter while flying'],['Middle click or .','Mark a spot for the others'],['F4','Fly']],
  text:[['On foot','Look with the mouse or the arrow keys. Select a thing in your gear and press 1–8 to give it a slot. Walk under the striped awning beside a port’s gate to enter the inn. G opens the Town Book in a town of your own.'],
   ['Gather','Face a pine or rock and hold left click or X with the axe or pick. Split fallen trunks with the axe. Press K near water to fish. Hold a click or Space and release to cast. Eat with Q. C is crafting, Tab the journal.'],
   ['Dig','You start with a spade for earth and a pick for rock. Outcrops give stone and iron. For a passage through either earth or rock, take the spade and tap R. Choose Tunnel. Stand at the foot of a slope and hold left click facing into it. Step forward as you cut. Scroll to change the width from 2.5 m. Leave a lantern on your belt for light.'],
   ['Earthworks','Right click in Dig to fill. In Level, X takes a height from the ground. Hold Shift and press [ or ] to change height. Press X again to follow your feet. Press 9 for the miner’s kit and R for fittings.'],
   ['Port life','Press L to read local rumours, answer a stranger or track a quest. Visit an inn after helping its port. People startle when you draw a weapon. Press R to put it away. If the watch charges you, press P to put it away and pay, or Y to give yourself up and stand in the stocks. Only six stars follow you across the lake. See the Watch book in the menu.']]},
 'Building':{keys:[['B','Survey'],['Shift B','Build on foot'],['V','Switch view'],['R','Turn it'],['T','Trestles'],['[ ]','Floor height'],['Wheel','Zoom'],['O','Workshop']],
  text:[['Build','B opens the survey. Move with W A S D, zoom with the wheel, orbit with Q or E and rotate with R. Click to plan. For a cliff cabin, press T for trestles. [ and ] change floor height. With the rise at zero, snap a trestle to an existing edge to match its floor across a drop. The arrow marks the door.'],
   ['On foot','B starts with a deck or wall. V switches views with your plan in hand. Right click or Tab for all plans. Aim at the ground for a building, or at a deck edge for a panel. Click to place. F pins a preview. Nudge a pinned plan with the arrows or cycle a wall around the bay with R. Use 1–9 or the wheel to change pieces, Q for materials, E for the storey, and middle click to copy. In either view, press X to remove a blueprint. Hold X to remove a building or panel. Press B to finish.'],
   ['House','B → House. Lay a deck, then point at a brass edge to fit a timber wall, shuttered or leaded window, double door or ladder. Leave a shared edge empty for an open room. Switch to Upper for the loft. Rotate stairs or a roof with R. Use Cutaway to work inside. Press E at a door or ladder.'],
   ['Workshop','Press O beside a completed deck or hearth hall. Make or buy a crafting table. Drag it into place, R to turn, Enter to set. Press E at the table to carve pins. Research Joinery and Smelting to work toward a weapons bench. Beds and lighting make a room more comfortable.']]},
 'Water':{keys:[['W S','More sail, less sail'],['A D','Steer'],['Space','Anchor'],['V','Change the view'],['F','Dock, land, board, salvage'],['R','Repair'],['M','Chart and course'],['Shift','All hands: a burst of speed'],['Click','Fire the side you look at'],['RMB','Lay the guns'],['N','Fast passage']],
  text:[['Winter','Shift on ice to skate. Let go to brake. Dark seams give underfoot. K sets up a fishing hut. With a shovel, Shift + K digs a snow shelter. A fire dries you. Fur keeps the wind out.'],['Waterways','Walk in at a beach to swim. Shift for a fast stroke, X to dive and Space to surface. Look for treasure beneath floating markers. Press E close to a find. Your last breath is reserved for the swim back up. Use the centre steps or face the side of a low pier and press E to pull up.'],
   ['Sailing','W and S raise and reef sails. A and D steer. Space drops anchor. Drag with the left button to look. V changes view. Hold right mouse or G to raise the sight, then click to fire. Aim over a rail for a broadside. T tracks a ship without aiming. H opens the captain’s controls. Escape opens the menu.']]},
 'Fighting':{keys:[['Right click','Guard, or steady the bow'],['Left click','Strike, or shoot'],['X','Heavy strike or bayonet'],['R','Reload'],['V','Dodge'],['P','Pay the watch'],['Y','Put weapon away'],['Hold Backspace','Surrender to the watch']],
  text:[['Combat','Equip a sword. Hold right mouse to guard. Tap V to dodge. Hold to crouch, hold longer to lie down. Tap again to stand. Press X for a heavy attack. Move the mouse or use the arrows. Up, left and right cut. Down thrusts. Switch during the wind-up to feint. Strike after a parry to riposte. Strike while guarding to shove, or to use a dagger or wand on your belt. With fists, shove to clinch, then X to grapple. With a gun, hold right click to look down the sights and click to fire. Guns reload automatically. You can fire while loading if a round is ready. Press X to thrust with a fitted bayonet. Time your guard to parry. Match the side at the last instant to counter. Practise from your inventory in town. Equip a bow, hold right to steady and click to shoot.'],
   ['Weapons','Hold R or LB for the equipment wheel. Use the mouse or stick and release to equip. With a bow, press X or click the right stick to change arrows. With a spear, hold guard and use heavy attack to throw it.'],
   ['Wildlife','Back away from a warning bear or moose. Step sideways once it commits to a charge. Wolves hunt together at night. Parry a pounce, then counter. Move slowly to approach deer. A fully drawn bow does extra damage before an animal reacts. The hunter receives rations or furs.']]}
}
let lesson='On foot',guideFrom=''
function guide(which){
 if(menuPage!=='guide'&&menuPage!=='bind')guideFrom=menuPage
 menuPage='guide'
 if(lessons[which])lesson=which
 const {keys:list,text}=lessons[lesson],pages=pad.on?thumbs.filter(([k])=>(text.some(([n])=>n===k)&&!(lesson==='Building'&&k==='On foot'))||lesson==='Building'&&k==='Build on foot'||lesson==='Water'&&['Water','Sailing','Fishing'].includes(k)||lesson==='Fighting'&&['Sword','Right stick'].includes(k)):text
 modal('Controls & guide',`<div class="tabs guide-tabs">${Object.keys(lessons).map(k=>btn(k,'guide-'+k,k===lesson?'active':'')).join('')}${btn('Controller','bind','')}</div>
 ${pad.on?'':'<div class="keylist">'+list.map(([k,t])=>'<div>'+k.split(' ').map(q=>['–','click'].includes(q)?q:'<kbd>'+q+'</kbd>').join(' ')+'<span>'+t+'</span></div>').join('')+'</div>'}
 ${lesson==='Building'?`<div style="display:flex;justify-content:space-between;margin-top:1em"><img width="32%" src="/art/plans/cabin.webp" alt="Log cabin"><img width="32%" src="/art/plans/cottage.webp" alt="Timber house"><img width="32%" src="/art/plans/tavern.webp" alt="Tavern"></div><h3>Town builders</h3><p class="desc">The founder can choose the town’s builders in the Town Book. Earn Welcome with another people to hire their builders. They refit every building on its old foundations. Rooms, doors and stairs stay where you put them.</p>`:''}
 ${pages.map(([k,t])=>`<h3>${k}</h3><p class="desc">${t}</p>`).join('')}
 <hr><div class="pair">${btn('Back','back','action')+btn('About the lake','sources')}</div>`,pad.on?'Kingswake':'Alt + Enter fullscreen   ·   F2 clean view   ·   F3 frame timing',true)
}
function options(){
 menuPage='settings'
 const bar=([k,label,min,max])=>`<label class="bar"><span>${label}</span><output id="val${k}">${settings[k]}</output><input type="range" min="${min}" max="${max}" id="${k}" value="${settings[k]}"></label>`,tick=(k,label)=>`<label class="tick"><span>${label}</span><input type="checkbox" id="${k}" ${settings[k]?'checked':''}></label>`
 modal('Settings',`<div class="two settings-grid"><div><h3>Picture</h3><label class="pick"><span>Graphics</span><select id="quality"><option value="high">High</option><option value="balanced">Balanced</option><option value="low">Performance</option></select></label>
 <div class="hint" id="quality-hint"></div><label class="pick"><span>Resolution</span><select id="resolution"><option value="auto">Automatic</option><option value="full">Native</option><option value="quality">Quality</option><option value="balanced">Balanced</option><option value="performance">Performance</option><option value="75" hidden>75%</option></select></label>
 <div class="hint" id="resolution-hint"></div><label class="pick"><span>Text size</span><select id="uiSize">${textSizes.map(([n,label])=>`<option value="${n}">${label}</option>`).join('')}</select></label>${bar(['fov','Field of view',55,95])+bar(['crowd','People in the towns',0,100])+tick('hudFull','Always show gear, stores and keys')+tick('blood','Blood')+btn(fullLabel(),'fullscreen')}
 <h3>Coming alongside</h3><label class="tick"><span>Refill supplies from hold and stores on docking</span><input type="checkbox" id="autoRefill" ${(g.p?g.p.autoRefill!==false:settings.autoRefill!==false)?'checked':''}></label><label class="tick"><span>Spend coin to buy missing supplies and shot on docking</span><input type="checkbox" id="refillBuy" ${(g.p?!!(g.p.refillBuy??g.p.ship?.refill):!!settings.refillBuy)?'checked':''}></label>
 <div id="preview-month" ${!game||canTest()?'':'hidden'}><h3>For looking round</h3><label class="pick"><span>Preview month</span><select id="preview"><option value="0">Lake time</option>${months.map((name,i)=>`<option value="${i+1}">${name}</option>`).join('')}</select></label>
 <div class="hint">${view?'Only you see this month, in the air and on the ground. You can walk on its ice. The date of the lake stays the same for everybody.':'You can choose a month once you are on the lake.'}</div></div>
 </div>
 <div><h3>Mouse &amp; controller</h3>${[['sensitivity','Mouse speed',20,220],['padSpeed','Stick speed',20,220]].map(bar).join('')+tick('invert','Invert look')+tick('steadyDeck','Reduce boat motion')+tick('vibration','Controller vibration')}
 <h3>Sound</h3>${[['volume','Everything',0,100],['music','Music',0,100],['voice','Voices',0,100]].map(bar).join('')+tick('subtitles','Subtitles')}<label class="pick"><span>Describe sounds</span><select id="captions"><option value="muted">When muted</option><option value="on">Always</option><option value="off">Never</option></select></label>
 <h3>Buttons &amp; keys</h3><label class="pick"><span>Control hints</span><select id="controlHints"><option value="brief">Brief</option><option value="always">Always</option><option value="off">Off</option></select></label>${btn('Controller buttons','bind')+btn('Controls & guide','guide')}${view&&g.mode!=='nav'&&g.walker&&!g.walker.deck?btn('Stuck? Move me to open ground','free'):''}</div></div>${btn('Done','back','action')}`,'Kingswake',true)
 $('controlHints').value=settings.controlHints
 $('preview').value=view&&g.p?.preview||0;$('preview').disabled=!view
 $('quality').value=settings.quality;$('captions').value=settings.captions||'muted';$('uiSize').value=textSize(account.name);$('resolution').value=settings.resolution==='50'?'performance':settings.resolution||'auto'
 const chip=graphics(),hint=()=>{$('quality-hint').innerHTML=(view&&settings.quality!==view.drawn?btn('Restart with this setting','redraw','small'):'')+`Drawn by ${chip.name||'an unknown chip'}. ${chip.rank?'Performance prioritizes frame rate.':switchOver(chip)}`}
 // What is really being drawn, in points, so that nobody has to guess.
 const drawn=()=>{
  if(!view){$('resolution-hint').textContent='Automatic draws as finely as this machine can while it stays smooth.';return}
  const {width:w,height:h}=view.canvas,k=view.chosen()||g.renderScale||1,W=Math.round(innerWidth*devicePixelRatio),H=Math.round(innerHeight*devicePixelRatio),x=Math.round(w*k),y=Math.round(h*k),fps=view.pace?Math.round(1/view.pace):0
  $('resolution-hint').textContent=`Screen ${W} × ${H}. World drawn at ${x} × ${y}, ${x>=W-2&&y>=H-2?'no upscaling':'then upscaled'}.`+(fps?` Last measured ${fps} frames a second.`:'')+(settings.resolution&&settings.resolution!=='auto'?' If it stutters, choose Automatic.':' Automatic goes up while every frame is on time, and down when they are not.')
 }
 hint();drawn()
 $('dialog').querySelectorAll('input,select').forEach(el=>el.oninput=()=>{
  if(el.id==='uiSize'){
   saveTextSize(account.name,+el.value)
   requestAnimationFrame(()=>el.scrollIntoView({block:'nearest'}))
   return
  }
  if(el.id==='preview')return send('season',{op:'preview',month:+el.value})
  if(el.id==='autoRefill'||el.id==='refillBuy'){
   const v=el.checked
   if(el.id==='autoRefill'){settings.autoRefill=v;if(!v){settings.refillBuy=false;$('refillBuy').checked=false}}
   else{settings.refillBuy=v;if(v){settings.autoRefill=true;$('autoRefill').checked=true}}
   save();if(view)send('prefs',{autoRefill:settings.autoRefill!==false,refillBuy:!!settings.refillBuy})
   return
  }
  settings[el.id]=el.type==='checkbox'?el.checked:el.type==='range'?+el.value:el.value
  if($('val'+el.id))$('val'+el.id).value=el.value
  if(el.id==='volume')settings.mute=false
  if(el.id==='quality')hint()
  if(el.id==='resolution'){view?.refit();if(view)view.pace=0;drawn()}
  saveOptions(settings,el.id==='quality');sound.volume()
  if(el.id==='vibration')pad.rumble(.5,.6,200)
 })
}
function back(){
 if(menuPage==='games')return games.back()
 if(g.counter.active)return g.counter.close()
 if(menuPage==='talk'){
  if(talkStack.length){const prev=talkStack.pop();converse(prev.site,prev.mark,prev.node,{back:true});return}
  const leave=talkNow?.mark?.leave;resume();leave?.();return
 }
 if(menuPage==='kitOut'&&g.equipment.back())return
 if(menuPage==='journal'&&tab==='Skills'&&g.skillBook.back())return
 if(menuPage==='before'&&g.before.back())return
 if(menuPage==='pack'&&g.inventory.padBack())return
 if(menuPage==='bind'){pads.cancel();options()}
 else if(menuPage==='guide'&&guideFrom==='settings')options()
 else if(!view)home()
 else if(['settings','guide','share','clan'].includes(menuPage))pause()
 else if(menuPage==='lost')location.reload()
 else resume()
}
function registerKey(){
 const {w,p}=g
 return JSON.stringify([suppliesAt(g.w,g.p),p.gear,w.province.builds,w.province.encounters])
}
// Where one is, on foot or at the wheel.
const here=()=>g.walker||g.p.ship
function warrants(){
 const v=g.w.province,hero=here()
 const state=c=>v.encounters?.[c.id]||{}
 return marches.filter(c=>!state(c).retired).sort((a,b)=>Number(!!state(a).looted)-Number(!!state(b).looted)||distance(a,hero)-distance(b,hero)).map(c=>{
  const completed=state(c).looted
  const round=state(c).round||0,haul=c.radius&&takings(c,round)
  const d=distance(hero,c)
  const label=(d<1000?Math.ceil(d)+' m':(d/1000).toFixed(1)+' km')+(d>3000?' as the crow flies':'')+' · '+c.port.name
  return `<div class="card road-entry">
   <div class="label">${c.radius?sizes[c.size]+' · '+leader(c,round)+' · ':''}${completed?c.radius?'Taken':'Road secured':state(c).cleared?'Chest unclaimed':c.members.length+' fighters'} · ${label}</div>
   <strong>${c.name}</strong>
   ${!completed&&c.radius?warrantArm(captainWeapon(c)):''}
   <span class="desc">${completed?'Recovered · '+c.prize:c.story}</span>
   ${completed?'':`<div class="row">${stock(haul?.goods||c.reward)}<span class="hint">+${crowns(haul?.marks??6+c.rank*3)}</span></div>
    ${btn(g.hunt===c.id?'Clear bearing':state(c).cleared?'Find chest':'Track camp','road/'+c.id,'small')}`}
  </div>`
 }).join('')
}
const many=(n,word)=>n+' '+word+(n===1?'':'s')
function shoreLedger(){
 const {p,w}=g,walker=here(),jobs=w.province.builds
 const byBay=roomMap(jobs,{ground:(x,z)=>ocean.chart.height(x,z),wet:(x,z)=>ocean.chart.height(x,z)<-.45})
 const seenRooms=new Set()
 const shown=jobs.filter(b=>{const r=byBay.get(b.id);if(!r)return true;if(seenRooms.has(r.id))return false;seenRooms.add(r.id);return true})
 const list=shown.filter(b=>!b.done).concat(shown.filter(b=>b.done).sort((a,b)=>distance(a,walker)-distance(b,walker)))
 const nameOf=b=>byBay.get(b.id)?.name||plans[b.kind].name
 // Everything that stands in a town of one's own goes under that town's name.
 const v=w.province,at=b=>landOf(v,b),far=q=>{const d=distance(q,walker);return d>=1000?(d/1000).toFixed(1)+' km':Math.round(d)+' m'},halls=jobs.filter(b=>b.kind==='cottage'&&b.done).length
 const card=b=>{
  const r=byBay.get(b.id)
  const needs=!b.done?buildingNeeds(b,suppliesAt(w,p,b)):null
  const pin=btn(g.shorePin===b.id?'Unpin':'Locate','locate-'+b.id,'small')
  const go=needs?btn(needs.action.label,'need-'+b.id,'small'):''
  const order=b.done?'':btn('Prioritize','priority-'+b.id,'small')
  const remove=mayBuild(v,p,b)?btn(b.done?'Dismantle':'Withdraw',(b.done?'salvage-':'cancel-')+b.id,'small'):''
  const mats=needs?`<span class="desc jl-mats">${needs.summary}${needs.missingText?' · '+needs.missingText:''}</span>`:''
  return `<div class="card"><strong>${nameOf(b)} · ${b.done?'Complete':b.count+' / '+b.total}</strong><span class="desc">${far(b)}${r&&r.bays.length>1?' · '+r.bays.length+' bays':''}${b.posts?' · Trestles':''}</span>${mats}<div class="row">${go+pin+order+remove}</div></div>`
 }
 const group=(name,note,rows,town='')=>{
  const open=rows.filter(b=>!b.done),done=rows.filter(b=>b.done),tally=new Map();for(const b of done){const n=nameOf(b);tally.set(n,(tally.get(n)||0)+1)}
  const stands=done.map(card).join('')
  return `<h3 class="shore-town">${name}<small>${note}</small>${town?`<button class="secondary small" data-do="townbook-${town}">Open Town Book</button>`:''}</h3>`+open.map(card).join('')+(done.length>4?`<details class="shore-stands"><summary>${[...tally].sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+(n>1?' ×'+n:'')).join(' · ')}</summary><div class="grid">${stands}</div></details>`:stands)
 }
 const own=[...(v.holds||[])].sort((a,b)=>distance(a,walker)-distance(b,walker)).map(h=>[h,list.filter(b=>at(b)===h)]).filter(([,rows])=>rows.length)
 const loose=new Map();for(const b of list)if(!at(b)){const k=ocean.chart.nearest(b.x,b.z).name;loose.set(k,[...(loose.get(k)||[]),b])}
 if(!jobs.length)return `<section class="jl-empty"><img src="/art/plans/camp.webp" alt=""><div><h3>Found your first outpost</h3><p>Choose a place on shore. Open the builder, select a camp and place the fire to start your town.</p>${btn('Find a site on the map','site-map','small')}</div></section>`
 const overview=`<div class="card jl-summary"><strong>Lake outposts</strong><p class="desc">${jobs.filter(b=>b.done).length} complete · ${many(g.earth.length,'earthwork')}</p><span class="hint">${many(1+Math.min(4,halls),'crew')} at work · Build a hall to settle another crew</span></div>`
 return overview+own.map(([h,rows])=>group(h.name,`${many(rows.length,'building')} · ${far(h)}`,rows,h.id)).join('')+[...loose].map(([name,rows])=>group('Near '+name,many(rows.length,'building'),rows)).join('')
}
function journal(which=tab){
 menuPage='journal';tab=which
 const {p,w}=g
 if(which==='Skills'){
  modal(which,'<section id="skill-book"></section>','',true)
  return g.skillBook.open($('skill-book'))
 }
 const carried=suppliesAt(w,p),make=which==='Crafting',outpost=which==='Settlement'
 const list=make?Object.entries(crafts).map(([k,c])=>{
  const done=p.gear[k==='order'?'steel':k],image={order:'steel',meal:'trailbread',glass:'lantern'}[k]||k
  const art=k==='skiff'?icon('compass'):k==='glass'?icon('lantern'):`<img alt="" src="/art/gear/${image}.webp">`
  return `<button class="card jl-craft" data-do="craft-${k}" ${done?'disabled':''}><i>${art}</i><div><strong>${c.name}</strong><span class="desc">${c.desc}</span>${done?'<small>Owned</small>':stock(c.cost,carried,true)}</div></button>`
 }).join(''):which==='Bounties'?warrants():shoreLedger()
 const title=outpost?'Outposts':which
 const hint=make?'Use materials from your pack and nearby town stores. Visit a workshop for advanced recipes.':outpost?'Locate a building or change the order of construction.':'Track a camp, defeat the fighters and collect the reward from their chest.'
 const summary=make?stock(carried):outpost?many(w.province.builds.length,'building'):marches.filter(c=>!w.province.encounters?.[c.id]?.looted).length+' rewards remaining'
 modal(title,`<section class="jl"><header><div><h2>${title}</h2><span>${hint}</span></div><aside>${summary}</aside></header><div class="grid">${list}</div></section>`,'',true)
 modalKey=registerKey()
}
const pack=()=>g.inventory.open(g.transport?.trunk())
let lastPlan=null
function survey(first=true,pick=null){
 const q=g.walker
 first=first&&!q.row&&!q.swim&&!g.swim
 g.survey={first,palette:false,x:q.x,z:q.z,zoom:33,kind:g.town.first(),r:0,trestle:false,rise:0,snap:true,bearing:-q.yaw,mx:innerWidth*.5,my:innerHeight*.5}
 g.workshop.fetch?.().catch(()=>{})
 // Harbours reserve the land around them. A freestanding deck can
 // still be laid where a founding fire is forbidden.
 const port=g.shore.nearest(q.x,q.z),nearPort=Math.hypot(port.landX-q.x,port.landZ-q.z)<(port.kind==='capital'?660:390)
 const hasTown=(g.w.province.holds||[]).some(h=>manages(h,g.p))
 const nearDeck=g.w.province.builds.some(b=>b.kind==='deck'&&Math.hypot(b.x-q.x,b.z-q.z)<=43)
 const startCamp=firstFire(g.p)
 const foundFirst=!hasTown&&!g.town.near()&&!nearDeck&&!nearPort&&g.survey.kind==='camp'
 mode('survey')
 // In a cabin there is nothing to build but what goes in it.
 trigger(q.aboard?pick?.startsWith('room-')?pick:'page-rooms':pick||(startCamp&&!startCamp.id&&!nearPort&&!g.town.near()?'choose-camp':lastPlan)||(foundFirst?'choose-camp':'house'))
 if(first)lock()
}
function buildView(first,palette=false){
 const s=g.survey,q=g.walker
 first=first&&!q.row&&!q.swim&&!g.swim
 // A chair is put down from where one stands.
 if(!first&&(s.room||q.aboard)&&!q.row&&!q.swim)return note('Furniture is placed on foot')
 if(!first){
  s.pin=null;s.selectedPiece=null
  const at=s.ghost||q
  s.x=at.x;s.z=at.z;s.mx=innerWidth*.5;s.my=innerHeight*.5
  if(s.house&&!s.house.base)s.house.height=g.w.province.builds.find(b=>b.id===s.house.target?.action.id)?.y??q.y
 }
 s.first=first;s.palette=first&&palette;s.remove=null;s.due=0;s.ghost=s.site=null;s.error=''
 if(s.house)s.house.target=null
 keys.clear();grab=false
 if(aiming())lock()
 else if(document.pointerLockElement){ignoreLoss=performance.now()+500;document.exitPointerLock()}
 renderPlans()
}
function renderPlans(){
 const s=g.survey,piece=s.room?'room':s.house?.kind||s.kind
 if(!s.first&&s.selectedPiece!==piece){s.startAim=true;s.due=0}
 s.selectedPiece=piece
 buildOverlay($('planner'),s,pad.on)
 buildHUD(g,write,stock,pad.on)
}
function choose(k){
 const s=g.survey;delete s.house;delete s.room
 s.pin=null;s.rise=0
 s.kind=k
 g.survey.ghost=g.survey.site=null;g.survey.error=''
 if(!supportsStilts(k))g.survey.trestle=false
 renderPlans()
}
function plan(){
 const s=g.survey
 if(s.palette||s.remove&&(keys.has('KeyX')||keys.has('Delete')||pad.held(3)>200))return
 if(s.room)return g.rooms.place()||note(s.error)
 // Looking at a plan that is still to be put up, the same button puts it up.
 if(!s.pin&&raising())return
 if(s.first&&!s.ghost)return
 if(s.first&&!s.error){pose();if(!s.house||s.house.base)s.pin=null}
 if(s.house&&!s.house.base)return houseClick(g,send,note)
 if(!s.ghost)return
 if(s.error)return note(s.error)
 ocean.move('plan',s.ghost)
 // The next floor is level with this one, unless it is asked for otherwise.
 s.rise=0
}
// Held down on a plan: a board at a time, until it stands.
let boards=0
function raising(){
 const s=g.survey,b=g.mode==='survey'&&!s.palette&&s.remove&&!s.remove.done&&!s.remove.slot&&s.remove
 if(!b)return false
 if(performance.now()-boards>120){boards=performance.now();send('expedition',{op:'raise',id:b.id})}
 return true
}
let oiled=-1e9
function select(k){
 if(g.waking)return
 if(g.skiffs?.mine(k))return k==='hands'?0:note('Both your hands are on the oars')
 if(!k||k==='hands')return stow(false)
 const kit=k==='miner'
 if(kit)k='shovel'
 if(g.p.farm?.carry&&!g.fight)return note('Your arms are full')
 if(!owns(g.p,k))return note('Make this item first')
 // Oil burns away in three minutes, so nobody lights it by leaning on a key.
 if(k==='oil'&&!(performance.now()-oiled<4000)){oiled=performance.now();return note('Beacon oil makes your lantern brighter for three minutes. Press again to use it')}
 if(supplies[k]){oiled=-1e9;send('use',{kind:k});return}
 if(g.p.tool!==k)sound.play(k==='sword'?'sheathe':'tools',.56)
 if(k==='shovel')g.earthTools.equip(kit)
 holdTool(g.p,k)
 g.aim=false
}
function stow(toggle=true){
 const p=g.p
 if(toggle&&p.tool==='hands')select(!owns(p,p.stowed)?'axe':p.stowed==='shovel'&&g.earthTools.kit?'miner':p.stowed)
 else if(p.tool!=='hands'){
  sound.play(p.tool==='sword'?'sheathe':'tools',.45)
  holdTool(p,'hands')
 }
 g.aim=mouseDown=guard=false;g.swing=0;g.cut=null
 pose()
}
function cycle(dir){
 const available=g.p.belt.filter(k=>tools.includes(k)&&owns(g.p,k))
 if(owns(g.p,'shovel'))available.push('miner')
 if(!available.length)return pack()
 const i=available.indexOf(g.p.tool==='shovel'&&g.earthTools.kit?'miner':g.p.tool)
 select(available[((i<0&&dir<0?0:i)+dir+available.length)%available.length])
}
// The watch wants to see it put away: then that is what R does.
const putAway=()=>!!(g.p.justice&&(g.p.justice.heat>.2||g.p.justice.level))
function raiseGuard(){
 const c=g.cut
 if(canGuard(g.p.tool)&&g.swing&&c&&c.tool===g.p.tool&&!c.fromZone&&!c.pair&&!c.hit&&!c.cancel&&!c.reply&&g.clock-c.start<c.contact-.065&&!(g.feintUntil>g.clock)){
  c.cancel=g.clock;g.feintUntil=g.clock+.85;g.lunge=null;nextHit=g.clock+.2
  g.waterHeld=true
  send('combat',{move:'feint'})
 }
 g.p.guard=true;pose()
}
function strike(power,reply,pair){
 const tool=g.p.tool,last=g.cut,chain=last?.tool===tool&&!last.turned&&!last.cancel&&!last.missed&&g.clock-last.start<chainWindow
 const step=power?3:reply||!chain?1:last.step%3+1
 g.replyUntil=0
 g.cut={...stroke(tool,power,reply,pair,g.p),start:g.clock,zone:g.zone,step,carry:chain&&last.held&&g.clock-last.start<.66}
 forecast(g)
 nextHit=g.clock+g.cut.period
 g.swing=.001;g.power=power
 if(!power&&!pair&&tool!=='hands')g.crowd?.swing(),g.callers?.swing()
 send('combat',{move:pair?'pair':power?'heavy':'attack',zone:g.zone})
 sound.play(pair?'swing':arms[tool]?.sound||(power?'swing-heavy':'swing'),tool==='hands'?.3:1)
}
function attack(fill=false,special=false,load=false){
 if(g.waking)return
 if(g.p.stagger>g.w.time||g.p.disarmed>g.w.time)return
 if(g.galley?.steering())return g.galley.horn()
 if(g.quick.active||g.earthTools.active)return
 if(g.p.tool==='shovel'){
  const brush=strokes[g.stroke]
  if(fill&&g.earthTools.kit&&!['track','prop'].includes(brush.fit))return
  const q=g.walker
  if(brush.tunnel)fill=false
  if(q&&!brush.fit&&!brush.water&&!brush.level&&!brush.tunnel&&(fill||!brush.steps&&!brush.ramp&&!brush.shaft)){
   const reach=fill||g.earthTools.id==='fill'?6.5:5.7
   if(!g.shore.ray({x:q.x,y:q.y+1.4,z:q.z},heading(q.yaw,q.pitch),reach))return
  }
  // A level sheet on finished ground is a reference, not another blow.
  if(brush.level&&!g.digBlocked&&g.digAt?.level!=null&&g.digAt.hi==null)return
 }
 if(g.scope.on||g.mode!=='play'||g.swim||g.haul||g.walker?.rung||detained()||g.clock<nextHit)return
 if(g.p.travel?.bound>g.w.time){
  nextHit=g.clock+.34;g.swing=.001;send('combat',{move:'escape'});return
 }
 // A ramp is one piece of work for one press. Held down it would start on
 // the next one from wherever the look has gone.
 if(g.p.tool==='shovel'&&climbing()){if(!lanePress)return;lanePress=false}
 const k=g.p.tool,power=special&&canGuard(k)
 if(k==='grain')return
 // A gun keeps its own time, so that a shot never waits for the clock of a sword.
 if(isGun(k)&&(load||!(special&&bayonet(g.p))))return special?g.gun.reload():g.gun.trigger()
 if(bowLike(k)&&special)return g.quick.cycle()
 const reply=canGuard(k)&&!power&&g.replyUntil>g.clock
 const pair=!reply&&!power&&g.p.guard&&offhand(g.p)
 const bash=k==='sword'&&perk(g.p,'roundGuard')
 if(canGuard(k)){
  const push=g.p.guard&&!reply&&!power&&!pair
  const need=push?(bash?costs.bash:costs.shove):strokeCost(g.p,power,pair,reply,g.w.time)
  if((g.p.stamina??100)<need)return
 }
 nextHit=g.clock+(pair?duelRules.pair.delay:k==='hands'?duelRules.hands[power?'power':'delay']:isGun(k)?.6:k==='bow'?.8:weaponDelay(k,power))
 pose()
 if(isThrown(k)||k==='spear'&&power&&g.p.guard){
  g.swing=.001;g.toss=true;g.power=false;send('combat',{move:'throw'});return
 }
 g.toss=false
 if(!g.p.guard&&(melee(k)||special&&bayonet(g.p)))lunge(k,power)
 if(isGun(k)){g.gun.thrust();send('combat',{move:'bayonet'});return}
 if(canGuard(k)){
  if(power||reply||pair||!g.p.guard)return strike(power,reply,pair)
  g.swing=0;send('combat',{move:bash?'bash':'shove',zone:g.zone});return
 }
 g.power=false
 if(k==='crossbow'){
  g.swing=.001;send('combat',{move:'attack'});sound.play(arms[k].sound,.9);return
 }
 g.swing=.001
 // Digging or building beside somebody is not hitting them.
 if(!bowLike(g.p.tool)){if(!['shovel','hammer','pick','drill','axe','lantern'].includes(g.p.tool))g.crowd?.swing();g.callers?.swing()}
 const level=g.p.tool==='shovel'&&(strokes[g.stroke].level||climbing())?g.gradeAt():undefined
 if(g.p.tool==='shovel'&&g.earthTools.id==='fill')fill=true
 ocean.move('attack',{fill,stroke:g.stroke,width:g.width,level,track:['track','prop'].includes(strokes[g.stroke]?.fit)&&k==='shovel'?g.trackAim:undefined,at:g.sight?g.butts.now:undefined})
 sound.play(({shovel:fill?'bank':'dig',drill:'rotary',hammer:'build',lantern:'page'})[g.p.tool]||'swing')
}
function rivals(){
 const v=g.w.province
 return [...threats(v).filter(e=>!e.warn),...(v?.enemies||[]).filter(e=>!e.calm),...(v?.justice?.guards||[]).filter(e=>!e.down&&e.target)]
}
// Whoever is nearest in front and a little too far away is stepped up to.
function lunge(k,power){
 const q=g.walker,x=Math.sin(q.yaw),z=-Math.cos(q.yaw)
 g.lunge=null
 const reach=edgeOf(k,g.p),duration=impactTime(k,power),seconds=Math.min(.21,duration*.89)
 const cap=arms[k]?.reach||(k==='musket'?3.3:3.8)
 let best,near=cap
 for(const e of rivals()){
  const d=distance(e,q);if(!(e.hp>0)||d>=near||Math.abs(e.y-q.y)>1.5||((e.x-q.x)*x+(e.z-q.z)*z)/d<.86)continue
  best=e;near=d
 }
 if(!best)return
 const step=gap(q,best)-reach
 if(step>-.04&&!q.row&&!q.deck&&!q.aboard&&!q.swim){
  g.lunge={x:(best.x-q.x)/near,z:(best.z-q.z)/near,speed:Math.min(9.35,(step+.16)/(seconds*.78)),seconds,time:g.clock,at:best}
 }
}
function pose(){
 if(g.walker)ocean.pose()
}
let slip
function hearCase(step,entry){
 const t=g.p.justice?.towns?.[entry?.port]
 if(!entry||!t?.fine||t.last!==entry.last||t.level!==entry.level||t.fine!==entry.fine){
  resume();return note('The entry changed. Read it again.')
 }
 slip=entry
 const {title,html}=hearing(g,btn,entry,step)
 g.talking=null;g.parley.leave()
 menuPage='hearing'
 modal(title,html,step==='shroud'?'Redwake · The Drifting House':'The watch')
}
function trigger(k){
 if(k==='games')return games.open()
 if(k.startsWith('game-'))return games.choose(k.slice(5))
 if(g.mode==='survey'||g.fit.on){
  const s=g.survey
  if(k==='join-copy'||k==='build-copy')return samplePiece(g,trigger)
  if(k.startsWith('page-'))return toPage(g,k.slice(5),trigger)
  if(k.startsWith('shelf-')){const q=buildBook(g).find(q=>q.id===k.slice(6));return q&&toShelf(g,q,trigger)}
  if(k.startsWith('room-from-')){if(s.room)s.room.from=k.slice(10);return}
  if(k.startsWith('room-')){
   lastPlan=k;delete s.house;s.pin=null;s.ghost=s.site=null;s.remove=null;s.error=''
   s.room={kind:k.slice(5),r:s.room?.r??(Math.round(-(g.walker?.yaw||0)*2/Math.PI)&3)}
   if(!s.first)return buildView(true);return renderPlans()
  }
  if(k==='rotate'&&s.room){s.room.r=(s.room.r+1)%4;sound.play('page',.35);return}
  if(k==='choose-deck')k='join-tool-deck'
  if(k==='house'||k.startsWith('join-tool-')){
   if(g.walker.aboard)return
   s.pin=null;lastPlan=k;if(k!=='house'&&!s.house)houseCommand(g,'house',()=>{})
  }
  if(k.startsWith('choose-')){lastPlan=k==='choose-camp'?null:k;return choose(k.slice(7))}
  if(k==='rotate'&&s.first&&s.house?.target?.action.slot.startsWith('e')){
   if(!s.pin)pinPlan(g)
   if(s.pin){delete s.pin.auto;s.pin.r=(s.pin.r+1)%4;s.house.target=null;s.ghost=null}
   return
  }
  if(k==='build-view')return buildView(!s.first)
  if(k==='build-menu'&&s.first)return buildView(true,!s.palette)
  if(houseCommand(g,k,renderPlans))return
  if(['rotate','trestles','raise','lower','snap'].includes(k))s.ghost=null
 }
 if(k==='god'||k.startsWith('soar'))return canTest()&&soar.trigger(k)
 if(detained()&&['embark','ship','workshop'].includes(k))return
 if(k.startsWith('fleet-'))return g.fleet.choose(k)
 if(k==='quests')return g.quests.open()
 if(k==='book')return openBook()
 if(k==='workshop'){
  mode('play');return g.workshop.open()
 }
 if(k==='fullscreen')return fullscreen()
 if(k==='back')back()
 else if(k==='resume')resume()
 else if(k==='captain')returnToHelm(true)
 else if(k==='continue')start()
 else if(k==='turn')account.turn()
 else if(k==='out')account.out()
 else if(k==='embark')embark()
 else if(k==='ship')toShip()
 else if(k==='site-map')ledger.open('map')
 else if(k==='ledger')ledger.open()
 else if(k==='writ'){
  menuPage='writ'
  slip=receipt(g.p.justice)
  modal('Watch book',watchPage(g,btn),'Warrants')
 }
 else if(k.startsWith('hear-'))hearCase(k.slice(5),slip)
 else if(k.startsWith('writ-')||k.startsWith('stamp-')){
  if(k==='writ-dark'){
   // The helm ignores orders while its captain has a page open.
   resume()
   return send('navy',{op:'runCargo',action:'dark',rev:g.p.ship.rev})
  }
  const op=k.slice(k.startsWith('stamp-')?6:5)
  if(k.startsWith('writ-')&&['office','bribe','surrender','deed','alias'].includes(op))return hearCase(op,slip)
  if(slip)send('justice',{op,...slip,receipt:true})
  resume()
 }
 else if(k==='standing')standing()
 else if(k==='next-step')g.goChecklist?.(g.nextAction)
 else if(k.startsWith('need-')){const b=g.w.province.builds.find(b=>b.id===+k.slice(5));if(b)g.goChecklist?.(buildingNeeds(b,suppliesAt(g.w,g.p,b)).action)}
 else if(k.startsWith('townbook-'))g.town.book(+k.slice(9))
 else if(k==='settings')options()
 else if(k==='guide'||k.startsWith('guide-'))guide(k.slice(6))
 else if(k.startsWith('job-join-')){resume();g.jobs.join(k.slice(9))}
 else if(k.startsWith('job-share-')){resume();g.jobs.share(g.p.jobs.track,+k.slice(10))}
 else if(k==='clan'||k.startsWith('clan-'))g.clan.press(k.slice(5))
 else if(k==='sources'){
  menuPage='sources'
  modal('The lake survey',`<p>Lake Nipissing · 833.65 km² · 1,037 island rings</p>
  <p>The Ontario Hydro Network provides the shoreline. Natural Resources Canada’s CanElevation MRDEM provides land elevations. Depths interpolate historic Ontario bathymetry lines and use estimates where coverage is sparse. All ports, settlements and navigation rules are fictional. Never use these charts for real navigation.</p>
  <p>Roads follow the Ontario Road Network Composite. Additional road data © OpenStreetMap contributors. The combined road database is available under the Open Database License 1.0. <a style="color:inherit" href="/lake/roads/notice.html" target="_blank" rel="noopener">Road data and licences</a></p>
  <p>Building outlines © Microsoft Corporation. Canadian Building Footprints and the adapted database are available under the Open Database License 1.0. <a style="color:inherit" href="/lake/lots/notice.html" target="_blank" rel="noopener">Building data and licences</a></p>
  <p>Contains information licensed under the Open Government Licence – Ontario. Contains information licensed under the Open Government Licence – Canada.</p>
  <p>MRDEM includes Copernicus WorldDEM-30, © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, supplied by the European Union and ESA. All rights reserved.</p>
  ${btn('Back','guide')}`,'Kingswake · Geography')
 }
 else if(k==='equipment')pack()
 else if(k==='bind')pads.page()
 else if(k==='bindshore'||k==='bindsea')pads.shore(k==='bindshore')
 else if(k==='reset-bind')pads.reset()
 else if(k.startsWith('bind-'))pads.bind(k.slice(5))
 else if(k==='free'){resume();send('expedition',{op:'free'})}else if(k==='mirror'){if(!g.mirror.open()){resume();note('Not just now')}}
 else if(k.startsWith('cover-')||k.startsWith('free-')){
  const [op,id,n]=k.split('-')
  send('justice',{op,id:+id,[op==='cover'?'fine':'until']:+n});resume()
 }else if(k.startsWith('rejoin-')){send('rejoin',{id:+k.slice(7)});resume()
 }else if(k.startsWith('barter-')){const id=+k.slice(7);resume();if(g.barter.incomingFrom(id))g.barter.accept();else g.barter.open(id)
 }else if(k.startsWith('spar-')){resume();send('still',{value:false});send('combat',{move:'spar',id:+k.slice(5)})
 }else if(k.startsWith('mate-')){const to=k.slice(5);send('mate',to==='leave'||to==='osric'?{op:to}:{op:'join',id:+to});resume()
 }else if(k==='back-now')comeBack()
 else if(k==='chip'){sessionStorage.kwChip=1;$('chip')?.remove()
 }else if(k==='redraw'){save();sessionStorage.kwBack=1;location.reload()
 }else if(k==='exit'){address();location.reload()}
 else if(k==='rotate')g.survey.r=(g.survey.r+1)%4
 else if(k==='trestles'&&supportsStilts(g.survey.kind)){g.survey.trestle=!g.survey.trestle;g.survey.rise=0}
 else if(k==='snap'){g.survey.snap=!g.survey.snap;renderPlans()}
 else if(k==='raise'||k==='lower'){
  // Up off the ground onto posts, and at the bottom back down onto it.
  const s=g.survey,n=k==='raise'?1:-1;if(s.room){s.room.rise=clamp(Math.round((s.room.rise||0)*20)+n,0,4)/20;return}
  if(s.ghost?.on)return
  if(!supportsStilts(s.kind))return note(plans[s.kind].name+' stands on the ground, or on a floor')
  if(!s.trestle){if(n>0){s.trestle=true;s.rise=0}}
  else if(s.rise+n<(s.snapped?-16:0)){s.trestle=false;s.rise=0}
  else s.rise=clamp(s.rise+n,-16,16)
 }
 else if(k.startsWith('locate-')||k.startsWith('salvage-')){
  const b=g.w.province.builds.find(b=>b.id===+k.split('-')[1]);if(!b)return
  if(k.startsWith('locate-')){g.hunt='';g.shorePin=g.shorePin===b.id?null:b.id;resume()}
  else{
   menuPage='salvage'
   const refund=Object.fromEntries(Object.entries(b.paid).map(([key,n])=>[key,Math.ceil(n*.7)]))
   modal('Dismantle '+buildName(g.w.province.builds,b,plans,{ground:(x,z)=>ocean.chart.height(x,z),wet:(x,z)=>ocean.chart.height(x,z)<-.45})+'?',`<p>You will recover the following supplies. This removes the building for the whole crew.</p>${stock(refund)}<hr>${btn('Dismantle','confirm-'+b.id,'action')+btn('Keep building','tab-Settlement')}`,'Town plan')
  }
 }
 else if(k.startsWith('confirm-')){ocean.move('salvage',{id:+k.slice(8)});journal('Settlement')}
 else if(k==='queue')journal('Settlement')
 else if(k.startsWith('notice/')){g.doorstep.choose(+k.slice(7));resume()}
 else if(k.startsWith('road/')){
  const c=byRoad.get(k.slice(5))
  if(!c)return
  g.hunt=g.hunt===c.id?'':c.id
  g.shorePin=null
  resume()
 }
 else if(k.startsWith('tab-'))journal(k.slice(4))
 else if(k.startsWith('craft-'))send('craft',{kind:k.slice(6)})
 else if(k.startsWith('priority-')||k.startsWith('cancel-'))ocean.move(k.split('-')[0],{id:+k.split('-')[1]})
}
$('sound').onclick=()=>{settings.mute=!settings.mute;sound.unlock();sound.volume();save();$('sound').innerHTML=icon(settings.mute?'mute':'sound');document.body.classList.toggle('muted',settings.mute)}
// Typing a name is not a request for sound. Keep the browser gesture
// for the actual account, Continue and sound buttons.
{
 const heard=()=>{if(sound.ctx?.state!=='running')return false;document.body.classList.remove('silent');for(const k of ['pointerdown','keydown'])removeEventListener(k,wake,true);return true}
 const wake=e=>{
  if(atTitle()&&!e?.target?.closest?.('#start-btn,[data-do="continue"],#sound'))return
  sound.unlock();setTimeout(heard,120)
 }
 document.body.classList.add('silent')
 for(const k of ['pointerdown','keydown'])addEventListener(k,wake,true)
 if(navigator.userActivation?.hasBeenActive!==false)wake()
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]')
 if(el){
  const pick=g.mode==='survey'&&g.survey.palette&&el.matches('.strip button')
  sound.unlock();sound.play('page');trigger(el.dataset.do)
  if(pick&&g.mode==='survey')buildView(true)
 }
})
document.addEventListener('contextmenu',e=>e.preventDefault())
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement&&!['play','fly','nav'].includes(g.mode)&&!aiming()){
  ignoreLoss=performance.now()+500
  document.exitPointerLock()
  return
 }
 firstMotion=document.pointerLockElement?performance.now()+140:0
 if(g.opening.active||g.company.just)return
 if(!document.pointerLockElement&&aiming()&&!pad.on&&performance.now()>ignoreLoss)buildView(true,true)
 else if(!document.pointerLockElement&&performance.now()>ignoreLoss&&g.mode==='play')pause()
 else if(!document.pointerLockElement&&performance.now()>ignoreLoss&&g.mode==='fly')soar.press('Escape')
})
// A pointer reports the first button to go down and the last to come up, and
// nothing between. Aiming with one and shooting with the other needs both.
let touch=false,laying=false
function pressed(e){
 if(e.target!==view?.canvas)return
 if(g.walker?.ride){if(e.button===0&&document.pointerLockElement)g.transport.swivel();lock();return}
 if(g.mode==='survey'){
  if(g.survey.first){
   if(e.button===2||g.survey.palette)return trigger('build-menu')
   if(e.button===1){e.preventDefault();return trigger('build-copy')}
   if(e.button===0){
    if(!document.pointerLockElement&&!pad.on&&!touch){lock();grab=true;return}
    laying=true;plan()
   }
   return
  }
  // The click counts where it lands, not where the pointer was last seen.
  if(e.button===0){g.survey.startAim=false;g.survey.mx=e.clientX;g.survey.my=e.clientY;g.survey.due=1}else trigger('rotate')
  return
 }
 if(g.mode==='fly'){if(!document.pointerLockElement){lock();grab=true}return}
 if(g.mode!=='play'||g.night.on)return
 if(!document.pointerLockElement&&document.pointerLockElement!==undefined&&!grab){lock();grab=true;if(!g.lookAttempt){g.lookAttempt=true;return}}

 // With a rod in hand a click is for the rod, which has heard about it already.
 if(g.angling?.active)return
 if(e.button===0){mouseDown=true;lanePress=true;attack()}
 if(e.button===2){if(g.cook.choice&&g.cook.openChoice())return;guard=true;if(canGuard(g.p.tool)&&!g.swim&&!(g.p.stagger>g.w.time||g.p.disarmed>g.w.time))raiseGuard();if(g.p.tool==='shovel')attack(true)}
}
const released=e=>{if(e.button===0){mouseDown=laying=false;grab=false}if(e.button===2)guard=false}
document.addEventListener('pointerdown',e=>{touch=e.pointerType!=='mouse';g.touch=touch;document.body.classList.toggle('touch',touch);if(touch)pressed(e)})
$('prompt')?.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&g.mode==='play'&&g.offered){e.preventDefault();e.stopPropagation();ocean.interact()}})
document.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')released(e)})
document.addEventListener('mousedown',e=>{if(!touch)pressed(e)})
document.addEventListener('mouseup',e=>{if(!touch)released(e)})
function turn(dx,dy){
 if(g.opening.active)return
 const q=g.walker,ease=g.scope.turn()*(g.sight&&g.aim&&bowLike(g.p.tool)?.42:1)
 dx*=ease;dy*=ease
 if(q.ride)return g.transport.turn(dx,dy*(settings.invert?-1:1))
 q.yaw+=dx
 const limit=q.row&&!q.seat?1.45:1.38
 q.pitch=clamp(q.pitch+dy*(settings.invert?-1:1),-limit,limit)
}
document.addEventListener('pointermove',e=>{
 if(firstMotion){
  const recent=performance.now()<firstMotion
  firstMotion=0
  // Chrome may report the warp from the last UI control as camera travel.
  if(recent&&Math.hypot(e.movementX,e.movementY)>Math.min(140,innerHeight*.17))return
 }
 if(g.mode==='play'&&!g.night.on&&(document.pointerLockElement||grab))g.flick.mouse(e.movementX,e.movementY,g.clock)
 if((g.mode==='play'&&!g.night.on||g.mode==='fly'||aiming())&&(document.pointerLockElement||grab))turn(e.movementX*.000021*settings.sensitivity,-e.movementY*.000021*settings.sensitivity)
 if(g.mode==='survey'&&!g.survey.first&&!g.survey.due&&e.target===view?.canvas&&(!pad.on||e.isTrusted)){g.survey.startAim=false;g.survey.mx=e.clientX;g.survey.my=e.clientY}
})
function changeStroke(quick){
 if(quick)g.earthTools.shortcut(mineNext(strokes[g.stroke]))
 else g.earthTools.open()
}
g.mineStroke=()=>changeStroke(true)
function adjustBlade(dir){
 const id=g.earthTools.id,brush=strokes[g.stroke],r=id==='fill'?brush.fill:brush.r
 const base=g.width??Math.round(r*40)*5
 g.width=clamp(Math.round((base+dir*10)/10)*10,id==='shaft'?200:narrow,id==='shaft'?300:wide)
}
// One way to measure for every shape in the ground: the wheel or the two keys
// for how wide, and the same with Shift for how high, where there is a height.
let lanePress=true
const climbing=()=>['ramp','steps'].includes(g.earthTools.id)
g.adjustTool=(dir,second)=>{
 if(second&&grading()){if(g.gradeAt()===undefined)g.setGrade();return void g.nudgeGrade(dir)}
 if(second&&climbing()){g.rise=clamp(Math.round(((g.rise??0)+dir*.25)*4)/4,-7,7);return}
 adjustBlade(dir)
}
// The height the Grade cuts and fills to: one that was set, or that of their feet.
// A height set for one place is of no use a long way off.
g.gradeAt=()=>{
 if(climbing())return g.rise==null||!g.walker?undefined:Math.round((g.walker.y+g.rise)*100)/100
 if(g.earthTools.id==='smooth')return smoothHeight(g)
 const l=g.level,q=g.walker;if(l&&q&&Math.hypot(q.x-l.x,q.z-l.z)>200)g.level=null;return g.level?.y}
const grading=g.grading=()=>g.p?.tool==='shovel'&&g.earthTools.id==='level'&&!g.swim
g.setGrade=()=>{
 if(g.p?.tool==='shovel'&&climbing()&&!g.swim){g.rise=null;return true}
 if(!grading()||!g.walker)return false
 if(g.gradeAt()!==undefined){g.level=null;return true}
 const q=g.walker,hit=ocean?.chart.ray({x:q.x,y:q.y+1.4,z:q.z},heading(q.yaw,q.pitch),12),y=Math.round((hit?.y??q.y)*100)/100
 g.level={x:q.x,z:q.z,y};return true
}
// By ten centimetres. False when there is no height to change.
g.nudgeGrade=dir=>{if(!grading()||g.gradeAt()===undefined)return false;g.level.y=Math.round(clamp(g.level.y+dir*.1,BEDROCK,250)*100)/100;return true}
const wheelStep=makeWheel()
document.addEventListener('wheel',e=>{
 const step=wheelStep(e,g.mode+(g.mode==='survey'&&g.survey.palette?'+':''))
 if(g.mode==='play'&&g.p.tool==='shovel'&&!g.swim&&!g.earthTools.kit){
  if(step)g.adjustTool(-step,e.shiftKey)
  return
 }
 if(g.mode==='fly')return soar.wheel(e)
 // With a controller in hand the bumpers change tools. A palm on the trackpad does not.
 if(g.mode==='play'&&!g.night.on&&step&&!pad.on)cycle(step)
 if(aiming()&&e.deltaY){
  const s=g.survey
  if(step)turnItem(g,step,trigger)
  return
 }
 if(g.mode==='survey'&&!g.survey.first&&e.target===view.canvas)g.survey.zoom=clamp(g.survey.zoom+Math.sign(e.deltaY)*4,12,94)
})
function press(k){
 if(g.night.on){g.night.up();return}
 g.hush.used(k.replace('Key',''))
 if(g.cards.shown&&g.cards.key(k))return
 if(k==='KeyY'&&['play','nav'].includes(g.mode)&&g.cards.yes())return
 if(g.mode==='loading'||g.mode==='nav')return
 if(g.mode==='fly')return soar.press(k)
 if(k==='F4'||k==='Backquote')return grounded()||void((g.mode==='play'||g.mode==='dialog'&&!g.talking&&!g.parley.busy)&&soar.start())
 if(g.mode==='survey'){
  const s=g.survey
  if(k==='KeyX'||k==='Delete')return removeAimed()
  if(k==='KeyV')return trigger('build-view')
  if(s.palette&&k==='Enter')return trigger('build-menu')
  if(k==='KeyB'||k==='Escape')return resume()
  // From above, Q and E go round what is being built.
  if(!(['KeyQ','KeyE'].includes(k)&&!s.first)&&buildKey(g,k,trigger,keys.has('ShiftLeft')||keys.has('ShiftRight')))return
 }
 if(k==='Escape'){if(g.mode==='dialog'&&menuPage==='lakebook'&&g.book.shut())return;if(g.mode==='play')pause();else if(g.mode!=='menu')back();return}
 if(g.mode==='dialog'){
  if(menuPage==='bed'&&g.workshop.bedKey(k))return
  if(menuPage==='cook'&&g.cook.cookKey(k))return
  if(g.parley.key(k))return
  if(g.galley.key(k))return
  if(menuPage==='pack'){
   if(k==='KeyI'||k==='Tab')return resume()
   if(g.inventory.key(k))return
   if(ledger.key(k))return
   return
  }
  if(ledger.key(k))return
  if(k==='KeyL'&&menuPage==='quests')return resume()
  if(k==='KeyL'&&['journal','standing'].includes(menuPage))return g.quests.open()
  if(k==='KeyJ'&&menuPage==='lakebook')return resume()
  if((k==='KeyM'||k==='KeyG')&&menuPage==='standing'){resume();return}
  if(k==='KeyG'&&menuPage==='hold'){resume();return}
  if(k==='KeyC'&&menuPage==='journal')resume()
  if(k==='KeyM'&&menuPage==='journal')standing()
  return
 }
 if(!view)return
 if(g.mode==='play'&&g.walker?.ride){
  if(k==='KeyE')return ocean.interact()
  if(k==='KeyB')return g.transport.stoke()
  if(k==='KeyG')return g.transport.swivel()
  if(k==='KeyR')return g.transport.service()
  if(k==='KeyV')return g.transport.view()
  if(k!=='KeyM'&&k!=='KeyI'&&k!=='KeyF')return
 }
 if(g.mode==='play'&&g.galley?.steering()){
  if(['KeyE','Backspace','KeyX'].includes(k))return g.galley.release()
  if(k==='KeyV'||k==='AltLeft')return g.galley.view()
 }
 if(g.mode==='play'&&!g.p.down&&justiceKey(g,k,send))return
 if(detained()&&['KeyN','KeyB','KeyO','KeyE','KeyV','AltLeft'].includes(k)){if(k==='KeyN')note('Cannot send for a ship while in custody.');return}
 if(g.mode==='play'&&k==='Minus'&&g.p.mount)return send('transport',{op:'callHorse'})
 if(g.mode==='play'&&k==='Backslash'&&g.p.companion)return send('companion',{op:'whistle'})
 if(g.mode==='play'&&k==='KeyL')return g.quests.open()
 if(g.mode==='play'&&g.walker?.aboard&&k==='KeyO'&&shipWorkshop(g))return
 if((g.mode==='play'||g.mode==='survey')&&k==='KeyO')return trigger('workshop')
 if(g.balloons?.riding&&g.mode==='play'&&['KeyB','KeyO','KeyN','KeyV','AltLeft','KeyK','KeyG','KeyM'].includes(k))return note('Not from up here')
 if(k==='KeyG'&&g.mode==='play'&&g.walker?.deck&&!g.walker.deck.hull&&!g.p.down&&!g.galley?.steering()&&g.town.book(undefined,'town'))return
 if(g.walker?.deck&&g.mode==='play'&&['KeyB','KeyO','KeyN','KeyK','KeyG','AltLeft'].includes(k))return note(g.walker.deck.hull?'Not from somebody else’s deck':'Not from the deck of a galley')
 if(g.p.down)return
 if(k==='KeyE'&&g.mode==='play'&&g.party.help())return
 if(k==='KeyK'&&g.mode==='play'&&g.p.tool==='shovel'&&(keys.has('ShiftLeft')||keys.has('ShiftRight')))return send('snow')
 if(k==='KeyK'&&g.mode==='play'&&!g.angling.ready){if(!g._anglingWait){g._anglingWait=true;g.angling.enter().catch(()=>{}).finally(()=>{g._anglingWait=false})}return}
 if(k==='KeyJ')return openBook()
 if(k==='KeyU'&&g.mode==='play'&&g.p.keeps?.includes('lute'))return send('tune')
 if(k==='KeyT'&&g.mode==='play')return g.scope.key(true)
 if(k==='KeyF')return fullscreen()
 if(k==='KeyB'){if(g.mode==='survey')resume();else survey();return}
 if(k==='KeyC'){journal();return}
 if(k==='KeyN'){toShip();return}
 if(k==='KeyM')return openBook()
 if(k==='KeyP'&&g.mode==='play'&&g.nextAction)return g.goChecklist(g.nextAction)
 if(k==='KeyG'){if(!g.town.book())standing();return}
 if(k==='Tab'&&g.mode==='play')return ledger.open()
 if(k==='KeyI'||k==='Tab'){pack();return}
 if(g.mode==='survey'){
  const action={KeyR:'rotate',KeyT:'trestles',BracketLeft:'lower',BracketRight:'raise',KeyZ:'snap'}[k]
  if(action)trigger(action)
  if(k==='Enter')plan()
  return
 }
 // Nought always puts it away. R puts it away or takes it up again, but never
 // draws on a watchman who has just asked.
 if(k==='Digit0'||k==='Numpad0')return stow(false)
 // A gun that has room in it is filled, wanted or not. Y always puts it away.
 if(k==='KeyR'&&isGun(g.p.tool)&&(!putAway()||g.gun.left()<guns[g.p.tool].holds&&spare(g.p)))return attack(false,true,true)
 if(k==='KeyY'||k==='KeyR'&&g.p.tool!=='shovel')return stow(!putAway())
 if(k==='Digit9'&&owns(g.p,'shovel'))return g.p.tool==='shovel'&&g.earthTools.kit?stow(false):select('miner')
 if(/^Digit[1-8]$/.test(k)){
  const at=g.p.belt[+k.at(-1)-1]
  // The same number again puts it away.
  return at&&at===g.p.tool&&!(at==='shovel'&&g.earthTools.kit)&&!supplies[at]?stow(false):select(at)
 }
 if(k==='KeyE'){
  pose()
  const lid=reachChest(g.w,g.p,g.walker,ocean.chart)
  if(lid){
   const h=charts[lid.id]
   if(!h.grave)return send('treasure',{op:'open',id:lid.id})
   menuPage='letter'
   modal(h.name,'<div class="letter">'+h.grave+'</div>'+btn('Set the board upright and leave the seal','leave','action')+btn('Ready the spade','dig'),'A sailor’s resting place')
   for(const op of ['leave','dig'])$('dialog').querySelector('[data-do="'+op+'"]').onclick=e=>{
    e.stopPropagation();send('treasure',{op,id:lid.id});resume()
   }
   return
  }
  if(g.swimmer?.active){
   // Hatch catches and school slates use the same grip as work ashore.
   const work=g.handiwork?.offer()||g.jobs?.offer()
   if(g.handiwork?.busy||work?.underwater)return work?.go()
   const ride=g.transport.offer(g.walker)
   if(ride?.vehicle)return ride.go()
   const site=g.diveFind()
   if(site)send('dive',{id:site.id})
   else if(bottleAt(g.w.province.drift,g.walker))ocean.interact()
   else if(g.swimmer.depth<.6)ocean.haul()
   return
  }
  const marked=g.scope.on&&g.scope.mark()
  if(marked)return note('Pinned  ·  '+marked)
  const w=g.walker
  if(w&&!w.aboard&&!w.deck&&!w.row&&(w.wade>0||w.y<.55)&&!bottleAt(g.w.province.drift,w)&&!g.transport.offer(w)?.vehicle)ocean.haul()
  else ocean.interact()
 }
 if(k==='KeyQ'&&!g.seats.supper()){if(!takeBite())return note('No food in your pack.')}
 if(k==='Semicolon'&&g.p.blood)return note(g.oldBlood.cycle())
 if(k==='KeyH')guide()
 if(k==='KeyV'||k==='AltLeft')g.dodgeKey={at:performance.now(),start:posture(g.walker)}
 if(g.p.tool==='shovel'&&['BracketLeft','BracketRight'].includes(k)){const dir=k==='BracketLeft'?-1:1;if(strokes[g.stroke]?.fit==='track'){if(keys.has('ShiftLeft')||keys.has('ShiftRight'))g.trackMost=clamp((g.trackMost??4)+dir,3,48);else g.trackTurn=(g.trackTurn||0)+dir*Math.PI/180;return}g.adjustTool(dir,keys.has('ShiftLeft')||keys.has('ShiftRight'))}
 if(k==='KeyR'&&g.p.tool==='shovel')changeStroke(keys.has('ShiftLeft')||keys.has('ShiftRight'))
 if(k==='KeyX'&&!g.setGrade())attack(false,true)
 if(k==='KeyZ'&&g.gunFind&&performance.now()<g.gunFind.until){const f=g.gunFind;g.gunFind=null;send('belt',{kind:f.key,slot:f.slot});select(f.key);note(f.name+' on belt slot '+(f.slot+1));return}
 if(k==='KeyZ'&&g.p.tool==='shovel')attack(true)
}
window.addEventListener('keydown',e=>{
 if(e.code==='F2'&&view&&!g.angling.active&&(['play','fly'].includes(g.mode)||g.mode==='nav'&&ocean?.state()?.page==='helm')){
  e.preventDefault()
  if(!e.repeat)cleanView(!g.clean)
  return
 }
 if(e.code==='F3'&&view){e.preventDefault();if(!e.repeat)meter.toggle();return}
 if(g.mode==='nav'&&e.code==='KeyY'&&!e.repeat&&g.cards.yes())e.stopImmediatePropagation()
 if(g.mode==='nav'&&['F4','Backquote'].includes(e.code)&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();return grounded()||void soar.start()}
 if(g.mode==='nav'&&ocean?.state()?.page==='helm'&&!e.repeat){
  if(e.code==='Comma')keys.add(e.code)
  if(e.code==='Semicolon'&&g.p.blood)note(g.oldBlood.cycle())
 }
 if((g.mode==='play'||g.mode==='nav'&&ocean?.state()?.page==='helm')&&!e.repeat){
  if(e.code==='KeyE'&&g.walker?.swim&&Math.hypot(g.walker.x-bell.x,g.walker.z-bell.z)<3){
   e.preventDefault();return send('blood',{bell:true})
  }
  if(e.code==='Quote'&&!e.target.matches('input,select,textarea')){
   const raid=knocking(g.w,g.p.id)
   if(raid)send('meeting',{id:raid.id,food:e.shiftKey})
   else send('blood',{harpoon:true})
  }
 }
 if(g.mode==='nav'||g.mode==='workshop')return
 if(g.mode==='dialog'&&menuPage==='journal'&&tab==='Skills'&&g.skillBook.key(e)){e.preventDefault();return}
 if(g.mode==='dialog'&&menuPage==='before'&&g.before.key(e)){e.preventDefault();return}
 if(g.counter.active&&g.counter.key(e))return
 if(e.target.matches('input,select')&&e.code!=='Escape')return
 if(g.earthTools.key(e.code)){e.preventDefault();return}
 if(g.quick.down(e)){e.preventDefault();return}
 if(!e.repeat){keys.add(e.code);if(e.code==='Space')g.tapped=g.clock;press(e.code)}
 if(g.mode==='play'||g.mode==='fly'||g.mode==='survey'||ledger.on&&e.code==='Tab'||g.mode==='dialog'&&menuPage==='pack'&&(/^Arrow/.test(e.code)||e.code==='Enter'))e.preventDefault()
})
window.addEventListener('keyup',e=>{if(e.code==='Comma')g.oldBlood.up(keys.has(e.code));if(g.counter.active)g.counter.release(e.code);if(g.quick.up(e))press('KeyR');keys.delete(e.code);if(e.code==='KeyE')g.cook.up();if(e.code==='KeyT')g.scope.key(false)})
window.addEventListener('blur',()=>{g.counter.cancel();g.scope.set(false);keys.clear();guard=mouseDown=false})
warmStone(settings.quality)
// Prepare a detached scene at the saved map square. Only Start opens
// the lake connection and supplies the current people and earth edits.
sliceUploads(true)
Promise.all([prepareRenderer(),import('./crossing.js'),account.known()]).then(async([renderer,m,me])=>{
 if(!atTitle())return
 await nextTask()
 if(atTitle())await m.prepareLanding(renderer,g,me.position)
}).catch(e=>console.warn('Title preparation',e))
if(location.protocol==='https:')navigator.serviceWorker?.register('/sw.js').catch(()=>{})
let muted=0
const removeAimed=demolition(g,send,keys)
// Held down, the blueprint of the track goes on turning.
let turnedAt=0
function turnAimed(){
 const dir=(keys.has('BracketRight')?1:0)-(keys.has('BracketLeft')?1:0),now=performance.now()
 const shift=keys.has('ShiftLeft')||keys.has('ShiftRight'),blade=g.mode==='play'&&g.p?.tool==='shovel'&&!g.earthTools.kit
 if(dir&&blade){if(now-turnedAt>350){turnedAt+=70;g.adjustTool(dir,shift)}return}
 if(!dir||!g.trackPlan?.track||shift){turnedAt=now;return}
 if(now-turnedAt>350){const n=Math.floor((now-turnedAt-350)/18);if(n>0){turnedAt+=n*18;g.trackTurn=(g.trackTurn||0)+dir*n*Math.PI/180}}
}
const pads=makePad(g,{settings,canTest,save,note,btn,modal,press,turn,cycle,plan,trigger,resume,page:k=>menuPage=k,
 // A browser may want a real click before it will play anything at all.
 wake(){sound.unlock();if(muted||!view)return;muted=setTimeout(()=>{if(sound.ctx&&sound.ctx.state!=='running')note('Click the mouse once to turn the sound on')},2500)}})
function standing(){
 pose();menuPage='standing'
 modal('Standing',standingPage(g.p))
}
g.before=makeBefore(g,{send,note,modal,resume,began(){menuPage='before'}})
g.skillBook=makeSkillBook(g,send,()=>g.before.open())
const ledger=makeLedger(g,{testing:()=>openTesting(g,send),marked:()=>offered(g.p,g.w)&&!g.p.growth.before?.seen?'skills':'',page:()=>menuPage,tab:()=>tab,resume,pack,journal,standing,map:()=>openBook()})
const soar=g.soar=later(()=>import('./soar.js').then(m=>m.makeSoar(g,{send,note,modal,btn,mode,lock,pause,resume,fullscreen,page:k=>menuPage=k,book:()=>openBook(),ocean:()=>ocean,sound:k=>sound.play(k,.6),
 release(){keys.clear();mouseDown=guard=false;g.aim=false}})),{values:['on','body','approach'],waits:['start','go','trigger'],rest:{ending:()=>'',preview:()=>'',choices:()=>({})}})
let deferredQueued=false
function preloadDeferred(){
 if(deferredQueued)return;deferredQueued=true
 if(g.p?.god||g.p?.preview)soar.fetch().catch(()=>{})
 if(g.w?.province?.builds?.some(b=>b.furniture?.length)||Object.values(g.w?.province?.vehicles||{}).some(v=>v.hut?.bolted))g.workshop.fetch().catch(()=>{})
 // The workshop and card table contribute prompts while walking.
 // Start the pack before the first item is needed, outside the landing frame.
 const steps=[g.inventory.fetch,()=>ocean?.preloadIdle?.(),g.workshop.fetch,g.cards.fetch,g.mirror.fetch]
 const next=i=>{
  if(i>=steps.length)return
  const run=()=>{Promise.resolve().then(steps[i]).catch(()=>{}).finally(()=>setTimeout(()=>next(i+1),600))}
  if(globalThis.requestIdleCallback)requestIdleCallback(run,{timeout:3000})
  else setTimeout(run,600)
 }
 setTimeout(()=>next(0),1200)
}
watchPrompts()
if(frontState?.padWoke)pad.wake()
pad.onchange(()=>{if(g.mode==='dialog'&&menuPage==='guide')guide()})
if(frontState?.pending==='start'){sound.unlock();start()}
else if(frontState?.pending==='games'){home();games.open()}
else if(frontState?.pending==='settings'){home();options()}
else if(!earlyFront)home()
if(sessionStorage.kwBack||invited){joining=sessionStorage.kwGame||invited;delete sessionStorage.kwGame;delete sessionStorage.kwBack;account.known().then(me=>{if(me.name&&g.mode==='menu')start()})}
// The journal is drawn again when something on it has changed, where it was.
function freshen(){
 if(tab==='Skills')return g.skillBook.refresh()
 if(modalKey===registerKey())return
 const scroll=$('dialog').firstChild.scrollTop,focused=document.activeElement.dataset.do
 journal();$('dialog').firstChild.scrollTop=scroll
 if(focused)document.querySelector('[data-do="'+focused+'"]')?.focus()
}
function hud(){
 if(g.mode==='dialog'&&menuPage==='lakebook')return
 if(g.counter.active)return g.counter.update()
 if(g.opening.active)return
 if(g.mode==='fly')return
 if(g.navPaused){
  if($('watch-status'))write('watch-status',watchStatus())
  if(g.mode!=='dialog')return
  if(menuPage==='pack')g.inventory.update()
  else if(menuPage==='journal')freshen()
  return
 }
 if(g.mode!=='loading')g.inventory.tend()
 if(g.mode==='nav'||g.mode==='loading'||g.mode==='workshop')return
 g.before.watch()
 waterHUD(g)
 g.quests.refresh()
 if(g.mode==='dialog'&&menuPage==='hold')return g.town.draw()
 if(g.mode==='play')return ocean.hud()
 if(g.mode==='dialog'&&menuPage==='pack')return g.inventory.update()
 if(g.mode==='dialog'&&menuPage==='journal'){
  return freshen()
 }
 if(g.mode==='survey'){
  const s=g.survey
  const el=$('planner')
  if(el.dataset.control!==(pad.on?'pad':'mouse')){if(pad.on&&s.palette)return buildView(true);return renderPlans()}
  buildHUD(g,write,stock,pad.on)
  if($('build-soil'))g.town.land(s,write)
 }
}
function releaseFight(){
 keys.clear();pad.clear();g.quick.cancel();g.earthTools.close();g.scope.set(false)
 g.aim=mouseDown=guard=laying=g.dodgeKey=g.p.guard=false
 g.zone='right';g.lesson=null;g.stowAt=0;g.replyUntil=0
 g.swing=nextHit=0;g.cut=g.lunge=g.bite=g.gun.load=null
 holdTool(g.p,'hands')
}
// Consume the press here, before the belt, dialogue and mouse handlers.
// Key repeat and the controller's stale buttons still require a release.
for(const name of ['keydown','keyup','pointerdown','mousedown','click','wheel'])window.addEventListener(name,e=>{
 if(!g.waking)return
 e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()
},{capture:true,passive:false})
// Holding the key goes on eating until nobody could be hungry any more.
let nextBite=0
function takeBite(first=true){
 const eat=quickFood(g.p);if(!eat)return false
 nextBite=g.clock+(first?.4:.18)
 if(g.sitting.seat?.table)g.seats.serve()
 send('use',{kind:eat});return true
}
function keepEating(){
 if(!nextBite)return
 if(!keys.has('KeyQ')&&!(g.p.tool!=='shovel'&&pad.on&&pad.held('food')>0)||g.p.food>=95||g.mode!=='play')nextBite=0
 else if(g.clock>=nextBite&&!(g.bite&&g.clock<g.bite.at+g.bite.for)&&!takeBite(false))nextBite=0
}
function tick(dt){
 if(g.navPaused){if(g.mode==='workshop')g.workshop.update(dt);return}
 g.clock+=dt
 if(g.opening.active||g.tender?.active)return
 if(g.night.on){g.aim=guard=mouseDown=g.dodgeKey=false;g.swing=0;if(g.walker)ocean.walk(still,dt);return}
 if(g.workshop.update(dt))return
 g.wounds.tick(dt)
 if(g.waking||g.wounds.busy()){g.aim=guard=mouseDown=g.dodgeKey=false;g.p.guard=false;g.swing=0;return}
 keepEating()
 hiding(g)
 g.cook.tick(guard||pads.out.guard)
 if(detained()){
  holdTool(g.p,'hands');g.aim=guard=mouseDown=g.dodgeKey=false
  g.swing=0
 }
 if(g.angling.update(dt))return
 if(g.mode==='nav'||g.mode==='loading')return
 if(g.quick.active||g.earthTools.active){mouseDown=guard=g.aim=false;return}
 const c=pads.out
 if(!view)return
 const held=k=>keys.has(k)?1:0
 const input={fwd:held('KeyW')-held('KeyS')+(c.fwd||0),right:held('KeyD')-held('KeyA')+(c.right||0),run:c.run||held('ShiftLeft'),jump:c.jump||held('Space'),dive:c.dive||held('KeyX')}
 if(soar.on){
  if(g.mode==='fly'){turn((held('ArrowRight')-held('ArrowLeft'))*dt*2,(held('ArrowUp')-held('ArrowDown'))*dt*1.45);soar.step(input,dt,held)}
  return
 }
 if(g.mode==='play'){
  if(!pad.on)g.flick.stick(held('ArrowRight')-held('ArrowLeft'),held('ArrowDown')-held('ArrowUp'))
  turn((held('ArrowRight')-held('ArrowLeft'))*dt*2,(held('ArrowUp')-held('ArrowDown'))*dt*1.45)
  if(g.walker?.ride){g.transport.drive(input,dt,held);return}
  g.transport.hold()
  if(g.stowAt&&g.clock>=g.stowAt){g.stowAt=0;if(!g.p.practice)stow(false)}
  if(g.cut?.pending)commitFeint(g,send)
  if(g.p.stagger>g.w.time){g.swing=0;g.lunge=null;g.cut=null;if(g.gun)g.gun.load=null}
  const raised=!(g.p.stagger>g.w.time||g.p.disarmed>g.w.time)&&!g.swim&&!g.walker?.rung&&!!(guard||c.guard)&&canGuard(g.p.tool)
  if(raised&&!g.p.guard)raiseGuard()
  else if(!raised&&g.p.guard){g.p.guard=false;pose()}
  g.aim=!(g.p.stagger>g.w.time)&&!g.swim&&!g.walker?.rung&&!!(guard||c.guard)&&(bowLike(g.p.tool)||isGun(g.p.tool)||isThrown(g.p.tool))
  const q=g.walker
  if(g.swim||q?.swim||q?.rung||q?.row||g.p.flight){
   g.dodgeKey=false
   if(q)q.posture=0
  }
  const button=g.dodgeKey
  if(button){
   const held=keys.has('KeyV')||keys.has('AltLeft')||pad.down('dodge')
   const next=q?gesture(button.start,(performance.now()-button.at)/1000,held):'dodge'
   if(!held||!q)g.dodgeKey=false
   if(next==='dodge'){
    pose();send('combat',{move:'dodge',fwd:input.fwd,right:input.right})
   }else if(next!=null&&next!==posture(q)){
    if(!roomToRise(g.shore,g.w.province,q,next))note('Too low to stand here.')
    else{q.posture=next;pose();if(next)note(next===1?'Crouching':'Lying down')}
   }
  }
  // Keep a held dive from swinging the moment the swimmer steps ashore.
  const use=mouseDown&&!isGun(g.p.tool)&&!isThrown(g.p.tool)||input.dive&&(g.swim||!armedTool(g.p.tool)&&!grading())||c.attack
  if(g.cut)g.cut.held=use&&!g.p.guard&&g.p.stamina>=costs.light
  // One pad sample may feed several movement steps in a slow frame.
  if(isGun(g.p.tool))c.attack=false
  if(!use)g.waterHeld=false
  else if(g.swim)g.waterHeld=true
  if(g.cut?.missed&&g.p.tool==='sword')nextHit=Math.max(nextHit,g.cut.missed+(g.cut.power?.68:.48))
  if(!use&&!guard&&!c.guard&&!held('KeyZ'))lanePress=true
  if(use&&!g.waterHeld)attack()
  else if((guard||c.guard||held('KeyZ'))&&g.p.tool==='shovel')attack(true)
 }
 if(aiming()&&g.survey.pin?.x==null)turn((held('ArrowRight')-held('ArrowLeft'))*dt*2,(held('ArrowUp')-held('ArrowDown'))*dt*1.45)
 else if(g.mode==='survey'&&!g.survey.first){
  const s=g.survey
  s.bearing+=(held('KeyE')-held('KeyQ'))*dt*1.65
  const dx=Math.cos(s.bearing)*input.right-Math.sin(s.bearing)*input.fwd
  const dz=-Math.cos(s.bearing)*input.fwd-Math.sin(s.bearing)*input.right
  const q=g.walker
  s.x=clamp(s.x+dx*s.zoom*dt*.68,q.x-45,q.x+45)
  s.z=clamp(s.z+dz*s.zoom*dt*.68,q.z-45,q.z+45)
 }
 if(g.walker)ocean.walk(input,dt)
 if(aiming()&&g.swim)buildView(false)
 if(g.swing>0){
  g.swing+=dt/(canGuard(g.p.tool)&&g.cut?.tool===g.p.tool&&!g.toss?g.cut.period:isThrown(g.p.tool)?weaponDelay(g.p.tool,g.power):swingTime(g.p.tool,g.power))
  if(g.swing>=1)g.swing=g.p.tool==='sword'&&g.cut?.held&&g.clock-g.cut.start<.61?.999:0
 }
}
// Keep the last picture under the menus. At low frame rates the usual
// 85 ms interval can otherwise draw the town on every settings frame.
const stillPages=new Set(['lakebook','pack','pause','settings','guide','bind'])
function paintWorld(dt){
 if(!veiled&&(g.navPaused||g.mode==='workshop'||g.mode==='dialog'&&stillPages.has(menuPage)))return
 const late=view.renderer?.late
 if(late)late.on=true
 try{paintIt(dt);late?.submitted()}finally{if(late)late.on=false}
}
function paintIt(dt){
 if(g.clean&&(g.angling.active||g.mode==='nav'&&ocean?.state()?.page!=='helm'))cleanView(false)
 if(ocean&&(g.walker||g.mode==='nav')){
  ocean.render(dt)
  if(!curtain&&!g.opening.active&&!g.wounds.busy()&&!g.soar?.on&&!view.renderer.late?.pending){
   if(g.mode==='play')rememberView(view.canvas,g.p.name,g.walker,whereAt)
   else if(g.mode==='nav'&&g.deck?.()==='helm')rememberView(view.canvas,g.p.name,g.p.ship,whereAt)
  }
 }
}
// A page that goes on below its frame says so by fading at the foot.
let lastFold=0,lastAside=0,asideTime=0
// The charts keep extra paper outside the window for panning. Only
// their lists scroll. Measuring the paper masks the whole chart.
const fold=()=>{for(const e of document.querySelectorAll('.panel:not(.lakebook),.lb-list,.nv-overlay>div:not(.nv-map),.nv-yard aside section'))e.classList.toggle('more',e.scrollHeight-e.clientHeight-e.scrollTop>10)}
const still={fwd:0,right:0,run:0,jump:0,dive:0}
let last=performance.now(),foes=0,mixTime=0,lastWorld=0
// Rejoining the same account restores the server's current position, even
// aboard a moving ship. Reload once to replace every device-owned resource.
// A browser shuts its graphics off after about three crashes, so the next try
// is at once the lightest, and the one after that also draws fewer pixels.
let picture
function graphicsLost(info={}){
 if(g.graphicsLost)return
 g.graphicsLost=true
 if(g.settled&&g.walker)pose()
 const tries=(+sessionStorage.kwGraphicsRetry||0)+1,was=settings.quality+' '+(settings.resolution||'auto')
 if(ws){
  // The server's own log is the only place where anybody can read why.
  if(ws.readyState===1)ws.send(JSON.stringify({type:'graphics',chip:graphics().name,quality:was,tries,settled:!!g.settled,screen:innerWidth+'x'+innerHeight+'@'+devicePixelRatio,secs:Math.round(performance.now()/1000),why:String(info.reason||'')+' '+String(info.message||'')}))
  ws.onclose=null;ws.onmessage=null;ws.close()
 }
 const lighter=settings.quality!=='low'||settings.resolution!=='performance'
 if(settings.quality!=='low')settings.quality='low'
 else settings.resolution='performance'
 saveOptions(settings,true)
 sessionStorage.kwGraphicsRetry=tries
 if(!lighter||tries>4)return unavailable('The graphics card stopped responding again, even with the lightest graphics. Close every window of the browser, update the graphics driver, and try again.')
 sessionStorage.kwBack=1
 unavailable('The graphics card stopped responding. Starting again with lighter graphics.',true)
 setTimeout(()=>location.reload(),2500)
}
function frame(ms){
 if(g.graphicsLost)return
 // The next one is asked for first, so that nothing which goes wrong in this one
 // can be the last thing that ever happens.
 requestAnimationFrame(frame)
 if(!view&&document.hidden)return
 const start=performance.now(),safe=g.safe
 if(view)safe('picture',()=>(picture??=pictureWatch(g,view.renderer,said=>{if(ws?.readyState===1)ws.send(JSON.stringify({type:'graphics',...said}))})).frame(ms,curtain))
 const dt=clamp((ms-last)/1000,.001,.1);last=ms
 const n=Math.ceil(dt*60)
 if(g.w&&g.settled)g.w.time=g.line.now(ms/1000,g.reading)
 if(g.p?.blood&&g.w)safe('blood',()=>g.oldBlood.update(keys))
 safe('pad',()=>pads.update(dt))
 safe('opening',()=>g.opening.update())
 if(g.talking&&g.walker&&g.mode==='dialog')g.population?.hold(g.talking,g.walker)
 if(g.tender?.active)safe('skiff',()=>g.tender.update())
 for(let i=0;i<n;i++)safe('step',()=>tick(dt/n))
 safe('night',()=>g.night.update(dt))
 if(view){
  if(g.mode==='loading')return
  if(veiled&&g.opening.active&&!g.p.look&&g.mirror.ready)safe('mirror room',g.mirror.prepare)
  if(g.mirror.on)safe('looks',()=>g.mirror.draw(dt))
  else if(!g.cards.shown&&(g.mode!=='dialog'||g.parley.busy||ms-lastWorld>85)){safe('world',()=>paintWorld(dt));lastWorld=ms}
  turnAimed();removeAimed();if((laying||pad.down(7))&&!g.survey?.pin&&raising())g.survey.run=null;else layOn(g,laying||pad.down(7),plan)
  // A turn can hide the speaker between two slower HUD updates.
  if(g.speaker&&!g.speaker.ready()){g.speaker=null;write('prompt','')}
  if(veiled)unveil(ms)
  if(g.waking&&!curtain&&!g.wounds.busy()&&(g.mode==='play'||g.mode==='nav')){
   if(g.woke){releaseFight();send('awake',{waking:g.waking});g.waking=0}
   else g.woke=true
  }
  if(g.survey?.due&&g.mode==='survey'&&!--g.survey.due)safe('plan',plan)
  if(g.counter.active)safe('counter',()=>g.counter.render())
  if(g.mode==='dialog'&&menuPage==='kitOut')safe('fitting',()=>g.equipment.render(g.clock))
  if(g.mode==='dialog'&&menuPage==='pack')safe('pack',()=>g.inventory.render(g.clock))
  if(ms-lastHUD>(g.shadowRan?96:48)){safe('hud',hud);lastHUD=ms}
 }
 // While the chart is moving, sample the covered notices and nearby
 // scenery together. Keep every tick, input, sound and server update.
 const moving=start<g.chartHand&&(g.mode==='nav'&&g.charted?.()||g.mode==='dialog'&&menuPage==='lakebook')
 const refresh=!moving||ms-lastAside>=80
 asideTime+=dt
 if(refresh)lastAside=ms
 if(refresh&&view&&!curtain&&!g.opening.active){safe('places',()=>g.places.update());safe('sitting',()=>g.sitting.update());safe('ferry',()=>g.ferry.update());safe('galley',()=>g.galley.update(asideTime));safe('youngsters',()=>g.youngsters.update(asideTime));safe('people',()=>g.people.update());safe('magpies',()=>g.magpies.update())}
 if(refresh&&view&&(!curtain||g.opening.active))safe('dogs',()=>{g.dogs.update(asideTime);g.cats.update(asideTime)})
 if(refresh)asideTime=0
 // Nobody is robbed or sunk while they read. With friends aboard the lake only
 // waits once everybody has a page open.
 const loading=g.mode==='loading'||curtain||g.opening.active,reading=loading||document.hidden||!!view&&(g.mode==='dialog'&&!g.parley.busy&&!g.talking&&menuPage!=='cards'&&menuPage!=='lost'||g.mode==='nav'&&!!g.desk)
 if(view&&(reading!==g.reading||loading!==g.waiting)&&ws?.readyState===1){g.reading=reading;g.waiting=loading;send('still',{value:reading,loading})}
 if(view&&ms-foes>200){foes=ms;const q=g.walker;g.fight=g.mode==='play'&&rivals().some(e=>e.hp>0&&distance(e,q)<(e.target===g.p.id?22:11)&&Math.abs(e.y-q.y)<8)}
 safe('wounds',()=>g.wounds.update(dt));safe('party',()=>g.party.update(dt));safe('mirror',()=>g.mirror.update(dt,k=>keys.has(k)));safe('sunk',()=>g.sunk.update(dt))
 if(!moving&&ms-lastFold>240&&(g.mode==='dialog'||g.mode==='nav')){lastFold=ms;fold()}
 safe('ledger',()=>ledger.update());safe('hush',()=>g.hush.update());if(refresh)safe('purse',()=>view&&g.purse.look())
 safe('mouths',()=>{g.mouths=sound.mouths();g.parley.tick(g.mouths)})
 // Whoever calls out in the street opens their mouth to do it.
 for(const m of g.mouths||[])if(m.at&&g.folk){let near,d=1.4;for(const b of g.folk){const r=Math.hypot(b.x-m.at.x,b.z-m.at.z);if(r<d){d=r;near=b}}if(near?.who.speak)near.who.speak(m.v);else sayAt(m.at,m.v)}
 for(const m of g.mouths||[])if(m.at&&!g.folk)sayAt(m.at,m.v)
 if(ms-mixTime>180){safe('mix',()=>sound.mix(view?g:null,ocean));mixTime=ms}
 if(meter.active&&view)meter.sample(g,view,ms,start)
 const work=performance.now()-start
 picture?.finish(work)
 finishStreamFrame(work,dt*1000)
}
requestAnimationFrame(frame)
window.advanceTime=ms=>{
 const n=Math.max(1,Math.ceil(ms/(1000/60)))
 for(let i=0;i<n;i++)tick(ms/n/1000)
 if(view){paintWorld(.016);hud()}
 // A frozen view drives the world by hand, with no animation callback
 // to release the next detail downloads or wake the upload queue.
 finishStreamFrame(0)
}
window.render_game_to_text=()=>{
 if(!view)return JSON.stringify({mode:g.mode,page:menuPage,error:serverError})
 const {p,w}=g
 return JSON.stringify({mode:g.mode,time:+(w.time||0).toFixed(2),soar:soar.on?{...soar.body,god:!!p.god}:undefined,swim:g.swimmer,salvage:w.salvage,jobs:g.jobs.state(),workshop:g.workshop.state(),cards:g.cards.state(),galley:g.galley.state(),boarding:g.boarders.state(),fans:g.fans?.state(),thief:g.thief?.state(),skies:g.skies?.state(),november:g.november?.state(),hall:g.halls?.state()||undefined,great:g.great?.state()||undefined,race:g.races?.state(),butts:g.sight||g.butts?.busy()?g.butts.state():undefined,nav:g.mode==='nav'||g.navPaused?ocean?.state():undefined,travel:g.walker,flight:g.balloons?.ends()||undefined,district:g.p.district,watch:g.walker&&w.province?.justice?.guards?.map(b=>({x:b.x,z:b.z,kind:'guard',walk:b.walk,target:b.target||undefined})),crowd:g.towns?.count?{people:g.towns.count(),drawn:g.towns.throng.update.shown}:undefined,folk:g.folk?.map(b=>({x:b.x,z:b.z,kind:b.who.kind,act:b.who.act||undefined,fear:b.who.fear||undefined,as:b.who.as,down:b.who.down,felt:b.who.hurt,chat:b.who.chat?.turn})),heard:g.sound.lastSaid,outposts:w.province?.builds,earth:g.earth?.length,page:g.mode==='dialog'?menuPage:null,coordinates:'metres, y up, north -z, yaw 0 north increases clockwise',player:p,players:g.players.map(a=>a.name),logs:w.province?.logs,damage:w.province?.damage,enemies:w.province?.enemies,stroke:strokes[g.stroke].name,diameter:brushAt(g.stroke,g.width).r*2,prompt:$('prompt').textContent,survey:g.mode==='survey'?g.survey:null})
}
// One line in the server's log on what went wrong here. Nobody else can see it.
const report=(event,why)=>{if(ws?.readyState===1)ws.send(JSON.stringify({type:'graphics',event,settled:g.mode,secs:Math.round(performance.now()/1000),why}))}
async function start(){
 if(g.mode==='loading')return
 endTitle()
 mode('loading');serverError='';sound.unlock()
 const why=obstacle()
 if(why)return unavailable(why)
 const socket=ws=new WebSocket(lakeAt)
 import('./crossing.js').catch(()=>{})
 let newcomer=false
 socket.onopen=()=>send('join',{game:joining||account.game||'main'})
 const pending=[]
 // Everything the lake has said about itself so far. It is only ever added to
 // from there: what is handed round is a copy of the outside of it.
 let heard=null,invitation
 function told(){
  const {w}=heard;g.w={...w,province:{...w.province},stamp:w.time};g.players=heard.players.map(p=>({...p}))
  g.line.hear(w.time);g.motion(g.w,g.line.transit)
  shopClock(g.w)
  lotClaims(g.w.province,g.earth)
  const p=g.players.find(x=>x.id===g.p.id)
  if(!p)return
  if(invitation&&p.pair?.u!==invitation.until){invitation.el.remove();invitation=null}
  if(p.jobs?.rev!==g.p.jobs?.rev)hydratePlayerJobs(p.jobs)
  if(p.hp<g.p.hp)pad.rumble(.9,.6,230)
  const {tool,guard}=g.p
  const lead=p.mate&&g.players.find(o=>o.id===p.mate)
  Object.assign(g.p,p,{lastCuts:p.lastCuts,practice:p.practice,spar:p.spar,mount:p.mount,flock:p.flock,shipless:p.shipless,waking:p.waking,cast:p.cast,wisp:p.wisp,outline:p.outline,sounding:p.sounding,relief:p.relief,offerHand:p.offerHand,cold:p.cold,air:p.air,tool:!owns(p,tool)&&(arms[tool]||isThrown(tool)||tool==='grain')&&!g.swing?'hands':tool,guard,mate:p.mate,deckhand:p.deckhand,race:lead?lead.race:p.race,down:p.down,lifting:p.lifting,doing:p.doing,course:p.course,pair:p.pair,eating:p.eating,farm:p.farm,kin:p.kin});g.clan.hear();soar.hear();g.night.hear(p,g.w)
 }
 async function onmessage(m){
  if(m.type==='renamed'){game.name=m.name;markGame(game);return}
  if(m.type==='restart'||m.type==='deleted'){
   if(m.type==='deleted')address()
   else sessionStorage.kwBack=1
   location.reload()
   return
  }
  if(m.type==='clock'){g.line.echo(m.sent);return}
  if(m.type==='error'){serverError=m.text;note(m.text);return}
  if(m.type==='welcome'){syncDoors(m.doorTime);heard=heed(null,m);g.places.remember(m.lore?.places)}
  if(m.type==='state'){
   const now=heed(heard,m)
   // It should not be possible to have missed something. Ask for all of it.
   if(!now){report('broke','missed news: has '+heard?.rev+', got '+m.after+' to '+m.rev);return ws.close()}
   heard=now;if(import.meta.env?.VITE_SEAL)sealed(heard)
   if(view)told()
   return
  }
  if(m.type==='welcome'&&view)return welcomeBack(m)
  if(m.type==='welcome'){
   g.placed=g.waking=0
   // This is going to take a while, and a busy page does not answer. Say so.
   g.reading=g.waiting=true;send('still',{value:true,loading:true});g.release=m.release
   game=m.game;document.body.classList.toggle('flying',canTest())
   joining=null;address(game?.id);markGame(game)
   newcomer=m.fresh===true
   // A new player can skip the approach on its first frame.
   if(newcomer)g.mirror.fetch().catch(()=>{})
   const mine=await born;if(mine&&mine!==m.release)return comeBack()
   g.earth=m.earth||[]
   receiveEarth(g.earth,m.earthPage)
   lotClaims(m.w.province,g.earth)
   g.w=m.w;g.players=m.players;g.p={...m.players.find(p=>p.id===m.id),...m.lore};hydratePlayerJobs(g.p.jobs);localStorage.kwName=g.p.name
   g.hearths=m.hearths||{}
   g.company.recall(m.said)
   // Start the survey at the saved position while the device opens.
   // Both imports and the atlas are shared with charted(), which handles errors.
   import('./crossing.js').then(m=>m.survey(g.p)).catch(()=>{})
   const stone=warmStone()
   try{view=await viewport(g,graphicsLost)}catch(e){
    if(g.graphicsLost)return
    if(!(e instanceof NoWebGPU))throw e
    socket.onclose=null;socket.close()
    return unavailable(e.message)
   }
   if(g.graphicsLost)return
   await stone
   view.drawn=settings.quality
   told()
   for(const update of pending)await onmessage(update)
   // The lake says where they are.
   view.renderer.late.opening=newcomer&&!!g.p.travel
   await embark(g.p.travel?'restore':'yard')
   view.renderer.late.opening=false
   // Nobody steps off a boat with an axe in the air.
   if(newcomer){if(g.p.travel&&g.p.tool!=='hands')stow();landed=g.p.travel&&g.opening?g.opening.prepare():()=>sound.play('arrival')}
   if(m.news){const before=landed;landed=()=>{before?.();if(!['play','nav'].includes(g.mode))return;g.navPaused=g.mode==='nav';letter('While you were away',whileAway(m.news),'Lake Nipissing')}}
   if(!curtain){landed?.();landed=null}
   g.settled=true
   for(const ms of [0,650,1700,3200,5500])setTimeout(()=>{
    if(socket===ws&&socket.readyState===1)send('justice',{op:'clock',sent:Math.round(performance.now())})
   },ms)
   if(ws.readyState!==1)offline()
   return
  }
  if(!view){pending.push(m);return}
  if(m.type==='moved')g.moved=true
  if(m.type==='mending'){g.mending=true;note('The game is about to update. It pauses for a few seconds, and your progress is saved.')}
  if(m.type==='expedition'){
   // Whoever is carried back to town wakes up with empty hands.
   if(m.fell||m.boarders?.op==='thrown'){
    g.waking=m.waking||m.placed||1;g.woke=false;releaseFight()
    if(g.walker&&g.mode!=='play'){g.navPaused=false;g.talking=null;mode('play')}
   }
   // Testing uses a flight landing from the ground too. Keep those feet
   // until the destination terrain arrives and position replaces them.
   if(m.soared&&soar.on)soar.leave()
   if(m.ferried)g.ferry.arrived(m)
   // Off a galley and back to one's own helm, without a yard in between.
   // Out of the air and onto one's own deck.
   if(m.soared&&!m.travel){Object.assign(g.p,{travel:null,district:'',atYard:false});await ocean?.open(false);return}
   if(m.soft&&!m.travel||g.walker?.fall&&m.travel===null&&!m.sailed&&!m.boarders&&!m.galley&&!m.fell){Object.assign(g.p,{travel:null,district:'',atYard:false});await ocean?.open(false);return}
   if(m.sailed){Object.assign(g.p,{travel:null,district:'',atYard:false,ship:m.sailed});ocean?.open(false)}
   else if(m.boarders&&!m.travel){const home=async()=>{g.boarders.moved(m);if(g.p.travel&&!g.p.travel.deck?.hull)return;Object.assign(g.p,{travel:null,district:'',atYard:!!m.atYard});if(ocean)await ocean.open(!!m.atYard)};if(m.boarders.op==='thrown'&&g.walker&&g.mode==='play')g.wounds.begin(m,home);else await home()}
   else if(m.galley?.op==='sail'){Object.assign(g.p,{travel:null,district:'',atYard:false});if(ocean)await ocean.open()}
   else if(m.fell&&g.walker&&g.mode==='play')g.wounds.begin(m,()=>ocean?.position(m))
   else ocean?.position(m)
   if(m.galley)g.galley.moved(m)
   if(m.boarders&&m.travel)g.boarders.moved(m)
  }
  if(m.type==='soar'&&m.refused)soar.refused()
  if(m.type==='rejoin')await rejoined(m)
  if(m.type==='lore')Object.assign(g.p,m.lore)
  if(m.type==='marble')g.youngsters.event(m)
  if(m.type==='job')g.jobs?.event(m)
  if(m.type==='fallen')g.party.event(m)
  if(m.type==='foundered'){
   Object.assign(g.p,{travel:null,district:'',atYard:true})
   if(g.walker)await ocean?.open(false)
   else if(g.navPaused)returnToHelm()
   g.sunk.event(m)
  }
  if(m.type==='magpie')g.magpies.event(m)
  if(m.type==='place'||m.type==='sight'||m.type==='creature')g.places.event(m)
  if(m.type==='isle')g.isle?.event(m)
  if(m.type==='site'){g.sites?.event(m);g.places.event(m)}
  if(m.type==='stockkeeper')g.pens.event(m)
  if(m.type==='pouch')g.sound?.pouch(m.k,m.gift,m.at)
  if(m.type==='shop')g.shops.event(m)
  if(m.type==='dealer')g.dealers.event(m)
  if(m.type==='way')g.places.event(m)
  if(m.type==='cave')caveEvent(g,m,note)
  if(['rumour','glimpse','spoils','outlaw','gunFind'].includes(m.type))g.places.event(m)
  if(m.type==='card'||m.type==='cards'||m.type==='cardsAsk')g.cards.event(m)
  if(m.type==='fan')g.fans?.event(m)
  if(m.type==='thief')g.thief?.event(m)
  if(m.type==='race'||m.type==='raceGhost')g.races?.event(m)
  if(m.type==='butts')g.butts?.event(m)
  if(m.type==='sky')g.skies?.event(m)
  if(m.type==='echo')g.echoes?.begin(m)
  if(m.type==='kitOut')g.equipment.event(m)
  if(m.type==='hold'){g.holds?.event(m);g.town.event(m)}
  if(m.type==='rest')g.night.event(m)
  if(m.type==='skiff')g.skiffs?.event(m)
  if(m.type==='transport')g.transport.event(m)
  if(m.type==='hailed')g.hail.event(m)
  if(m.type==='inn')m.op==='dog'?g.dogs.event(m):g.keeper.event(m)
  if(m.type==='hall')g.halls?.event(m)
  if(m.type==='great')g.great?.event(m)
  if(m.type==='monster')g.monsters?.event(m)
  if(m.type==='farm')g.farms?.event(m)
  if(m.type==='phantom')g.november?.event(m)
  if(m.type==='galley')g.galley.event(m)
  if(m.type==='boarders')g.boarders.event(m)
  if(m.type==='tune'&&m.id===g.p.id)note('♪  '+tunes[m.n].name)
  if(m.type==='adrift'||m.type==='fished'||m.type==='map'||m.type==='hoard')g.drift?.event(m)
  if(m.type==='earthPage'){receiveEarth(g.earth,m,g.shore);lotClaims(g.w.province,g.earth,true)}
  if(m.type==='earth'&&m.index>g.earth.length){
   receiveStroke(g.earth,m,g.shore)
   lotClaims(g.w.province,g.earth)
   if(g.walker&&m.id!==g.p.id)sound.near(m.e.fill?'bank':'dig',m.e,g.walker)
  }
  if(m.type==='shoreHit'&&m.id&&m.id!==g.p.id&&!(g.clock-g.swings[m.id]<.3))g.swings[m.id]=g.clock
  if(m.type==='shoreHit'){
   const ear=g.walker||(m.local&&g.helm)
   if(ear)sound.near(m.sound,m.at,ear,m.local?(sound.talking?.42:1)*m.v:1)
  }
  if(m.type==='growth'){const line=riseNote(m);if(line)note(line);return}
  if(m.type==='notice'){g.ferry.refused();
   if(m.call)sound.say(m.call.text,{exact:true,voice:skipper[m.call.hunt].who,subtitle:false,wait:1})
   if((m.text==='Move closer and face a resource'||m.text==='Aim at earth within reach')&&(mouseDown||keys.has('KeyX'))&&g.clock-(g.lastHint||0)<3)return
   if(m.text==='Move closer and face a resource'||m.text==='Aim at earth within reach')g.lastHint=g.clock
   const el=note(m.text);sound.play(m.sound)
   if(m.pairUntil)invitation={el,until:m.pairUntil}
  }
  if(m.type==='barter')g.barter.event(m)
  if(m.type==='meeting')g.meetings?.event(m)
  if(['say','point','sign'].includes(m.type))g.company.hear(m)
  if(m.type==='swing')g.swings[m.id]=g.clock
  if(m.type==='struck')g.crowd?.struck(m)
  if(m.type==='concealment')g.concealment=m.sign
  if(m.type==='dish'||m.type==='dose'||m.type==='roast'||m.type==='eat')g.cook.event(m)
  if(m.type==='field'&&g.walker){
   const k={throw:'swing',set:'tools',land:m.k==='smokepot'?'hiss':'thud',burst:'cannon',alarm:'bell-ship',spring:'chop'}[m.kind]
   if(k)sound.emit(k,{at:m.at})
   if(m.kind==='burst')ocean?.battle.event(m)
  }
  if(m.type==='exchange'||m.type==='combat'&&m.id===g.p.id)g.wounds.record(m)
  if(m.type==='combat'&&m.id===g.p.id){
   if(m.kind==='lesson'&&(m.lesson==='done'||m.lesson==='leave')){
    g.stowAt=g.clock+.52;g.replyUntil=0;g.before.lessonEnded()
   }
   if(m.master&&m.kind==='parry'){
    g.cut={...stroke(g.p.tool,false,true,false,g.p),start:g.clock,master:true,zone:g.zone}
    g.swing=.001;g.power=false;nextHit=g.clock+g.cut.period
   }
   if(m.finisher&&g.cut)g.cut.finisher=m.finisher
  }
  if(m.type==='combat'&&m.kind==='ram'&&m.id===g.p.id)g.transport.ran(m)
  if(m.type==='combat'&&g.mode!=='nav'&&g.walker)ocean?.battle.event(m)
 }
 hear=line=>{
  line.onmessage=event=>{const m=JSON.parse(event.data);onmessage(m).catch(e=>{
   console.error(e)
   // Whatever one piece of news has broken, the next one is still to be heard.
   // Hanging up would only fetch the same news again, over and over.
   if(g.settled&&m.type!=='welcome'){
    const now=performance.now();g.broke=(g.broke||[]).filter(t=>now-t<8000);g.broke.push(now)
    if(g.broke.length===1||g.broke.length===70)report('broke',m.type+' '+(m.kind||'')+': '+e.message+' | '+String(e.stack||'').split('\n').slice(1,4).map(l=>l.trim().replace(/https?:\/\/[^/]+/,'')).join(' < '))
    if(g.broke.length<70)return
   }
   serverError='The game could not load. '+e.message
   line.close();note(serverError)
  })}
  // While the world is still going up there is nothing to interrupt. Whoever
  // builds it looks at the line when they have finished.
  line.onclose=()=>{if(line!==ws)return;if(g.settled)offline();else if(!view){const why=serverError||'Connection lost. Try again.';joining=null;address();account.look().then(()=>{home();note(why)})}}
 }
 hear(socket)
}
// A page out of sight draws nothing, so nobody is at the helm of it. The lake is
// told, and hears the rest from the first picture after they come back.
document.addEventListener('visibilitychange',()=>{
 if(ws?.readyState!==1||!g.settled)return
 if(document.hidden)send('still',{value:true,loading:false})
 g.reading=g.waiting=null
})
// The line dropped and the page did not. Pick it up again and go on from where
// the lake says everybody is. Only a new version needs a new page.
async function pickUp(){
 const r=await fetch('/health',{cache:'no-store'}).catch(()=>null)
 if(!r?.ok)return false
 if(!g.settled||g.release!==r.headers.get('x-kingswake')){comeBack();return true}
 // Signed out in another window, perhaps. The title knows what to do.
 const who=await account.look();if(!who.name){location.reload();return true}
 const line=new WebSocket(lakeAt)
 return new Promise(done=>{
  const late=setTimeout(()=>{line.close();done(false)},8000)
  line.onclose=()=>{clearTimeout(late);done(false)}
  line.onopen=()=>{
   clearTimeout(late);ws=line;hear(line);g.reading=g.waiting=null
   send('join',{game:game?.id});done(true)
  }
 })
}
// For the tests: whoever writes into what the lake said is found out.
const sealed=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.freeze(o);Object.values(o).forEach(sealed)}}
async function welcomeBack(m){
 // Somebody dug while we were away, or this is not who we were: start afresh.
 if(m.game?.turn!==game?.turn||m.game?.id!==game?.id||m.id!==g.p.id||m.release!==g.release||(m.earthPage?.count??m.earth?.length??0)!==g.earth.length)return comeBack()
 if(m.earthPage){g.earth=[];receiveEarth(g.earth,m.earthPage,g.shore)}
 else if(m.earth){g.earth=m.earth;g.shore?.replay(g.earth)}
 lotClaims(m.w.province,g.earth)
 if(soar.on)soar.leave()
 const q={...m.players.find(p=>p.id===m.id),...m.lore}
 for(const k in g.p)if(!(k in q))delete g.p[k]
 Object.assign(g.p,q);g.w={...m.w,stamp:m.w.time};g.players=m.players;g.hearths=m.hearths||{}
 g.line.hear(m.w.time);g.motion(g.w,g.line.transit)
 // The line was gone, their legs were not. They go on from where they stand.
 const was=g.walker,away=(performance.now()-(g.lostAt||0))/1000,t=q.travel,plain=o=>o&&!['deck','row','ride','rung','aboard','gang','fall'].some(k=>o[k])
 g.placed=0;menuPage='';bound('restore');mode('loading')
 if(t){
  g.walker=null;ocean.position(g.p)
  if(plain(was)&&plain(t)&&away<60&&!q.down&&Math.hypot(was.x-t.x,was.z-t.z)<8+away*10)Object.assign(g.walker,{x:was.x,y:was.y,z:was.z,swim:was.swim,depth:was.depth,yaw:was.yaw,pitch:was.pitch,posture:was.posture})
 }else await embark()
 note('Reconnected')
 if(m.news&&['play','nav'].includes(g.mode)){g.navPaused=g.mode==='nav';letter('While you were away',whileAway(m.news),'Lake Nipissing')}
}
// Straight back into the same lake. Not for ever: three goes, then the menu.
function comeBack(){
 const tries=+(sessionStorage.kwTries||0)+1,now=Date.now()
 const fresh=now-(+sessionStorage.kwLost||0)>60000
 sessionStorage.kwLost=now;sessionStorage.kwTries=fresh?1:tries
 if(fresh||tries<4)sessionStorage.kwBack=1
 location.reload()
}
function offline(){
 g.lostAt=performance.now()
 g.navPaused=false
 ocean?.disconnect()
 menuPage='lost'
 if(g.moved)return modal('Kingswake is open somewhere else',`<p>You are signed in on another window or computer, and you can only play in one at a time.</p>${btn('Play in this window','back-now','action')}`)
 const mending=g.mending;g.mending=false
 modal(mending?'Updating Kingswake':'Connection lost',`<p>${mending?'A new version is being installed. This takes about ten seconds.':'Trying to reconnect.'} Your progress is saved, and you will carry on from the same place.</p>${btn('Reconnect now','back-now','action')+btn('Main menu','exit')}`)
 const listen=async()=>{
  if(menuPage!=='lost'||await pickUp())return
  setTimeout(listen,2000)
 }
 setTimeout(listen,mending?3000:700)
}
