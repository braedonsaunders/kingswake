import {makeLine} from './line.js'
import {makeSoar} from './soar.js'
import {makeLedger} from './ledger.js'
import './style.css'
import {Terrain} from '../shared/terrain.js'
import {names,goods,plans,crafts,talents,tools,built,distance,inside,objective,aimNode,digTarget,fillTarget,strokes,brushAt,resources,destination,afford,skiffLanding,slip,reach} from '../shared/rules.js'
import {council,refreshCouncil} from './guilds.js'
import {equipment,drawInspection,beltSlots,toolLine} from './pack.js'
import {waterHUD,swimPrompt} from './swimming.js'
import {diveFind} from '../shared/dives.js'
import {createQuests} from './quests.js'
import {makeYoungsters} from './youngsters.js'
import {makeMagpies} from './magpies.js'
import {justiceKey} from './justice.js'
import {tunes} from '../shared/keeps.js'
import {createWorkshop} from './workshop.js'
import {housePanel,houseHUD,houseClick,houseCommand,houseDoor} from './joinery.js'
import {initKit,owns,supplies,title,holdTool} from '../shared/kit.js'
import {aimLog,treeStrikes,rockStrikes,settleTime} from '../shared/woods.js'
import {councilObjective} from '../shared/guilds.js'
import {drawChart,chartPoint} from './chart.js'
import {sites,landmark} from '../shared/discover.js'
import {nearestLadder,supportsStilts} from '../shared/foundation.js'
import {pieces} from '../shared/carpentry.js'
import {isWork} from '../shared/works.js'
import {holdAt} from '../shared/holds.js'
import {ports} from '../shared/harbors.js'
import {placeAt} from '../shared/gazetteer.js'
import {icon} from './icons.js'
import {Sound} from './audio.js'
import {walk} from './motion.js'
import {warmStone} from './wildStone.js'
import {viewport} from './viewport.js'
import {makeWounds} from './wounds.js'
import {makeFoundered} from './foundered.js'
import {marches,byRoad} from '../shared/marches.js'
import {createAngling} from './angling.js'
import {frameMeter} from './performance.js'
import {graphics,suits} from './gpu.js'
import {crewTags} from './crewTags.js'
import {makeParty} from './party.js'
import {makeMirror} from './mirror.js'
import {guard as sentry} from '../shared/guard.js'
import {mates,whereabouts,apart,shipmates,aboard} from '../shared/crewmates.js'
import {watchLoading} from './loading.js'
import {quiet} from './quiet.js'
import {makePurse} from './purse.js'
import {makeParley} from './parley.js'
import {makeFirst} from './firstLight.js'
import {makeKeeper} from './keeper.js'
import {makeDoors} from './doorstep.js'
import {makeStrangers} from './strangers.js'
import {makeSeats} from './seats.js'
import {makeDogs} from './dogs.js'
import {innNames} from './portsCivic.js'
import {dweller} from './crowd.js'
import {makeAnnouncer} from './placesUI.js'
import {makeHoldBook} from './holdBook.js'
import {makeNight} from './nightfall.js'
import {makeHail} from './hail.js'
import {makeFerryRide} from './ferryRide.js'
import {makeSteamRide} from './steamRide.js'
import {makeBoarders,anyDeck} from './boarders.js'
import {makeLakebook} from './lakebook.js'
import {makeOddments} from './oddments.js'
import {makeCards} from './cardTable.js'
import {affords,choices,isNight,opening} from '../shared/talk.js'
import {makeSpyglass} from './spyglass.js'
import {pad,words,prompted,cap,watchPrompts} from './pad.js'
import {makePad} from './padPlay.js'
import {harbour} from '../shared/harbours.js'
const meter=frameMeter()

const $=id=>document.getElementById(id)
const write=(id,html)=>{if(pad.on)html=id==='prompt'?prompted(html):id==='quest'||id==='plan-msg'?words(html):html;const el=$(id);if(el.kw!==html){el.kw=html;el.innerHTML=html;g.hush?.touch(id)}}
const show=(id,v)=>$(id).hidden=!v
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
const settings={quality:suits(graphics()),volume:75,music:48,voice:100,subtitles:true,mute:false,fov:72,crowd:100,sensitivity:100,invert:false,blood:true,vibration:true,padSpeed:100,buttons:{},...JSON.parse(localStorage.kwOptions||'{}')}
const sound=new Sound(settings)
const g={safe:sentry(),line:makeLine(),stroke:2,options:settings,sound,mode:'menu',clock:0,swings:{},swing:0,pace:0,steps:0,lastStep:0,grounded:false,vy:0,vx:0,vz:0,breath:100}
const keys=new Set()
g.tags=crewTags(g)
if(import.meta.env?.VITE_DIAG){window.kw=g;Object.defineProperty(window,'KWR',{get:()=>view?.renderer,configurable:true});window.kwSend=(type,o)=>send(type,o)}
let ocean,arrival='home'
const lakeAt=(location.protocol==='https:'?'wss://':'ws://')+location.host+'/lake'
let hear=null
let ws,view,activeCode='',lastCode=localStorage.kwLake,serverError='',mouseDown=false,nextHit=0,guard=false,lastPose=0,tab='Crafting',lastHUD=0,menuPage='',modalKey='',grab=false,ignoreLoss=0,cutIndex=0
let invite=location.hash.slice(1).toLowerCase()
const valid=s=>/^[0-9a-f]{24}$/.test(s||'')
const save=()=>localStorage.kwOptions=JSON.stringify(settings)
const send=(type,extra={})=>{if(ws?.readyState===1)ws.send(JSON.stringify({type,...extra}))}
const shelf=Object.keys(goods)
const stock=(cost,s={},check=false,named='')=>`<div class="stock ${named}">${Object.entries(cost).sort(([a],[b])=>shelf.indexOf(a)-shelf.indexOf(b)).map(([k,n])=>`<span title="${goods[k]}" class="${check&&s[k]<n?'short':''}">${icon(k)}${n}</span>`).join('')}</div>`
const btn=(name,action,cls='secondary')=>`<button class="${cls}" data-do="${action}">${typeof name==='string'?name.replace(/\s+·\s+[A-Z]$/,'<span class="hk">$&</span>'):name}</button>`
g.quests=createQuests(g,{send,note,pose,modal,resume,converse,stow:()=>stow(false),dialog:key=>menuPage=key,chart:()=>ocean?.chart})
g.places=makeAnnouncer(g)
watchLoading($('loading'))
g.scope=makeSpyglass(g)
g.book=makeLakebook(g,{modal,resume,note,chart:()=>ocean?.chart})
function openBook(which){
 if(!ocean)return note('Sail out once and the lake book will have pages')
 g.scope.set(false)
 if(g.mode==='nav')g.navPaused=true
 menuPage='lakebook'
 g.book.open(which)
}
g.openBook=openBook
// The town you are making yourself: who lives there and what it is short of.
g.night=makeNight(g,{send,after:()=>g.town.morning()})
g.town=makeHoldBook(g,{modal,resume,note,send,mode,btn,stock,chart:()=>ocean?.chart,dialog:key=>menuPage=key})
g.ferry=makeFerryRide(g,{send});g.steam=makeSteamRide(g,{send,note,converse,modal,resume,dialog:key=>menuPage=key});g.boarders=makeBoarders(g,{send,note});anyDeck(g);g.hail=makeHail(g,{send,note,modal,resume,dialog:key=>menuPage=key})
g.cards=makeCards(g,{send,note,resume,enter(){if(g.mode==='nav')g.navPaused=true;menuPage='cards';mode('dialog');$('dialog').innerHTML=''}})
g.report=send
g.wield=select
g.odd=makeOddments(g,{send,note,modal,resume,page:letter})
g.note=note
// A person at a landmark. Their page changes with what you have done and seen.
let gone=new Set(),hub=''
function converse(site,mark,node){
 const night=isNight(g.w.time),t=mark.talk,at=node||opening(t,g.p,g.w,site,night),page=t.nodes[at]
 if(!node||g.talking!==site.id+'.'+mark.id){gone=new Set();hub=node||at}
 let list=choices(site,mark,at,g.p,g.w,night),from=at
 // An answer with nothing to say to it is not the end of the conversation. The
 // rest of what one might ask is still there to be asked.
 if(!list.length&&!page.end&&!mark.pick&&hub!==at&&t.nodes[hub]&&!t.nodes[hub].end){
  const more=choices(site,mark,hub,g.p,g.w,night).filter(c=>c.to&&c.to!==at&&!c.leave&&!gone.has(c.i))
  if(more.length){list=more;from=hub}
 }
 menuPage='talk'
 g.talking=site.id+'.'+mark.id
 const near=g.walker&&g.parley.face(mark.face||dweller(g.talking))
 modal(t.name,`${near?`<div class="pl"><section class="pl-said"><div class="pl-who"><strong>${t.name.split(', ')[0]}</strong><small>${t.name.includes(', ')?t.name.slice(t.name.indexOf(', ')+2):(t.tale?'':t.title)||site.name}</small>${t.tale?`<small class="pl-tale">${t.tale}</small>`:''}</div>`:''}<div class="${near?'pl-line':'letter'} talk">${page.text}</div>${page.tail?`<p class="pl-gain">${page.tail}</p>`:''}${near?'</section>':''}<div class="${near?'pl-answers ':''}replies">${list.map(c=>`<button class="secondary" data-say="${c.i}" ${c.op?`data-to="${c.op}"`:''} ${affords(c,g.w)&&!c.why?'':'disabled'}><span>${c.say}${c.extra||c.why?`<span class="desc">${c.extra||''}${c.why?`<em>${c.why}</em>`:''}</span>`:''}</span>${c.cost?stock(c.cost,g.w.stock,true):''}</button>`).join('')}${page.end||!list.some(c=>c.leave)?`<button class="secondary leave" data-say="x" data-to="x">${page.leave||'Take your leave'}</button>`:''}</div>${near?'</div>':''}`,t.title||site.name)
 $('dialog').classList.toggle('parley',!!near);if(!node)$('dialog').classList.add('fresh')
 $('dialog').firstChild.classList.add('talk-panel')
 $('dialog').querySelector('.talk').dataset.line=page.line||page.text
 if(near)g.parley.page($('dialog').querySelector('.pl-line'),$('dialog').querySelector('.pl-line').textContent,!!page.tail)
 sound.read($('dialog'),'.talk')
 $('dialog').querySelector('.replies').onclick=e=>{
  const b=e.target.closest('[data-say]')
  if(!b)return
  if(b.dataset.say==='x'){resume();mark.leave?.();return}
  const c=t.nodes[from].choices[+b.dataset.say]
  if(from===hub)gone.add(+b.dataset.say)
  sound.play('page',.5);if(mark.pick?.(c))return
  if(['cost','give','keep','take','flag','once','open','heard','marks','gear','mascot','heal','tells','go','maps','fly','card','shoot'].some(k=>c[k]!==undefined))send('site',{site:site.id,mark:mark.id,node:from,choice:+b.dataset.say})
  if(c.act)g.acts?.[c.act]?.(site,mark)
  // Give the answer time to come back before the next page is chosen.
  if(!c.to)return resume()
  if(c.once||c.flag||c.keep||c.take||c.open)setTimeout(()=>{if(menuPage==='talk')converse(site,mark,c.to)},230)
  else converse(site,mark,c.to)
 }
}
g.converse=converse
g.first=makeFirst(g,{converse,send,note,chart:()=>ocean.chart})
g.keeper=makeKeeper(g,{converse,send,note,resume,names:innNames})
g.doorstep=makeDoors(g,{send,note})
g.strangers=makeStrangers(g,{send,note})
g.seats=makeSeats(g,{send,note})
g.dogs=makeDogs(g,{send,note})
g.magpies=makeMagpies(g,{note})
g.youngsters=makeYoungsters(g,{send,note,converse,resume})
g.stowTool=()=>stow(false)
g.hush=quiet(g,settings);g.purse=makePurse(g);g.wounds=makeWounds(g);g.party=makeParty(g,{send,note,held:k=>keys.has(k)||k==='Space'&&!!pads.out?.jump,place:whereAt});g.mirror=makeMirror(g,{send,modal,resume,page:k=>menuPage=k});g.sunk=makeFoundered(g)
g.parley=makeParley(g)
g.workshop=createWorkshop(g,{send,note,pose,mode,resume})
g.door=()=>houseDoor(g,send)
g.diveFind=()=>g.swimmer?.submerged&&diveFind(g.w,g.walker?{...g.p,travel:g.walker}:g.p,g.walker?ocean.chart:g.t)
const detained=()=>g.walker&&g.p.justice?.until>g.w.time
g.angling=createAngling(g,{send,note,pose,chart:()=>ocean?.chart,clear:()=>{
 keys.clear();guard=mouseDown=false;g.aim=false;g.dodgeKey=false
}})
function note(text){
 // The same words twice are only said once.
 const said=[...$('notices').children].find(e=>e.kw===text);if(said)said.remove()
 const el=document.createElement('div')
 el.kw=text;el.textContent=words(text);$('notices').append(el)
 if($('notices').children.length>4)$('notices').firstChild.remove()
 setTimeout(()=>el.remove(),3200)
}
function fullLabel(){return document.fullscreenElement||document.webkitFullscreenElement?'Exit fullscreen':'Fullscreen'}
function syncFullscreen(){
 for(const button of document.querySelectorAll('[data-do="fullscreen"]')){
  button.textContent=fullLabel()
  button.title='Alt + Enter'
 }
}
async function fullscreen(){
 const root=document.documentElement
 try{
  if(document.fullscreenElement||document.webkitFullscreenElement)
   await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
  else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)
 }catch{note(pad.on?'Press Alt + Enter on the keyboard for fullscreen':'Fullscreen unavailable here. Open the game in a browser tab.')}
 syncFullscreen()
}
document.addEventListener('fullscreenchange',syncFullscreen)
document.addEventListener('webkitfullscreenchange',syncFullscreen)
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
let veiled=0,calm=0,asked=false,landed=null,curtain=false
function unveil(ms){
 const late=view.renderer?.late
 if(late){
  if(!asked&&ms-veiled>60){asked=true;(ocean&&(g.walker||g.mode==='nav')?ocean:view).prepare?.()}
  calm=late.sweep()?0:calm+1
  if((calm<4||!asked)&&ms-veiled<12000)return
  window.kwLate=Math.round(ms-veiled);late.all=false
 }
 veiled=0
 const el=$('loading');if(g.mode==='loading')return
 el.classList.add('lifting')
 setTimeout(()=>{
  el.classList.remove('lifting');if(g.mode==='loading'||veiled)return
  el.hidden=true;curtain=false;document.body.classList.remove('veiled')
  g.hush.wake();landed?.();landed=null
 },420)
}
function mode(k){
 // Nobody reads a map in the street with a sword out. Reading is not a threat.
 if(k!=='play'&&g.mode==='play'&&g.walker&&!g.walker.deck&&g.p?.district&&['sword','bow'].includes(g.p.tool)&&!g.fight&&!g.p.justice?.level){stow(false);send('expedition',{op:'stow'})}
 if(k!=='dialog')g.parley.leave()
 if(g.clean)cleanView(false)
 if(k==='loading')veiled=0
 else if(g.mode==='loading'&&view?.renderer){curtain=true;document.body.classList.add('veiled');veiled=performance.now();calm=0;asked=false;view.renderer.late.all=true}
 g.mode=k
 show('hud',k==='play');show('planner',k==='survey');show('dialog',k==='dialog');show('front',!view&&k!=='loading');show('loading',k==='loading'||!!veiled)
 if(k!=='play'&&k!=='fly'){
  if(document.pointerLockElement&&k!=='nav'){ignoreLoss=performance.now()+500;document.exitPointerLock()}
  keys.clear();mouseDown=false;guard=false;g.aim=false;if(g.p)g.p.guard=false
 }
}
let firstMotion=0
function lock(){
 if(document.pointerLockElement||!view||pad.on)return
 // A browser may say no just after Escape. Ask once more when it has got over it.
 const again=()=>{clearTimeout(relock);relock=setTimeout(()=>{if(['play','fly'].includes(g.mode)&&document.hasFocus())lock()},1500)}
 try{view.canvas.requestPointerLock()?.catch(again)}catch{again()}
}
let relock=0
function returnToHelm(guide=false){
 g.navPaused=false
 mode('nav')
 ocean.unpause(guide)
}
function resume(){
 g.talking=null
 if(g.navPaused)return returnToHelm()
 if(!view){mode('menu');return}
 if(soar.on){mode('fly');lock();return}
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
window.addEventListener('hashchange',()=>{
 invite=location.hash.slice(1).toLowerCase()
 if(!view&&g.mode==='menu')home()
})
function voyages(){
 menuPage='voyages'
 const saves=Object.entries(JSON.parse(localStorage.kwLakes||'{}')).filter(([code])=>valid(code)).sort((a,b)=>b[1]-a[1])
 modal('Saved voyages',saves.map(([code,date])=>btn('West Reach · '+code.slice(0,5).toUpperCase()+'<span class="desc">Last sailed '+new Date(date).toLocaleString()+'</span>','load-'+code,'card')).join('')+'<hr>'+btn('Back','back'),'On this browser')
}
function home(){
 menuPage=''
 mode('menu')
 $('menu').innerHTML=(valid(invite)?btn('Join voyage','enter','action'):valid(lastCode)?btn('Continue','continue','action'):btn('New voyage','new','action'))+
 (valid(invite)||valid(lastCode)?btn('New voyage','new',''):'')+(Object.keys(JSON.parse(localStorage.kwLakes||'{}')).length>1?btn('Saved voyages','saves',''):'')+btn('Join a friend','join','')+btn('Settings','settings','')
 $('sound').innerHTML=icon(settings.mute?'mute':'sound')
 slowChip()
}
// A gaming laptop often gives a browser its small chip. Say so before the game
// is judged by it, and say where the switch is.
const switchOver=chip=>chip.software?'Turn on <b>graphics acceleration</b> in the browser’s settings, under <b>System</b>, and start it again.'
 :chip.windows?'If this computer also has a gaming card, open <b>Windows Settings › System › Display › Graphics</b>, add this browser, choose <b>High performance</b>, and start the browser again.'
 :'If this computer also has a faster card, tell it to use that one for this browser.'
function slowChip(){
 const chip=graphics()
 $('chip')?.remove()
 if(chip.rank||sessionStorage.kwChip)return
 const el=document.createElement('aside');el.id='chip'
 el.innerHTML=`<strong>${chip.software?'No graphics card is being used':'Running on the built-in graphics chip'}</strong><small>${chip.name}</small><p>${switchOver(chip)}</p><button class="secondary small" data-do="chip">Got it</button>`
 $('front').append(el)
}
// There is one way in. These are what is on the other side of it.
const ahead=[
 ['A boat for a button','card-yard','Trade, hunt, board and be boarded, or only look at the water.'],
 ['A shore of your own','card-fire','Light a fire on any empty beach, and see who rows in.'],
 ['Eighteen towns','card-land','Each has an inn, a quarrel, and somebody you will remember.']
]
// Fetched before anybody asks, so that no card is ever shown half drawn.
const cards=ahead.map(([,n])=>{const i=new Image();i.src=`/art/${n}.webp`;return i})
const lookAhead=()=>`<section id="landfalls">${ahead.map(([name,image,story])=>`<figure><img alt="" src="/art/${image}.webp" onload="this.classList.add('in')"><figcaption><strong>${name}</strong><small>${story}</small></figcaption></figure>`).join('')}</section>`
function startPrompt(code){
 menuPage='start'
 const joining=code!==null
 modal(joining?'Join a friend':'The lake is waiting',`<p>${joining?'Use the invitation from your fellow settler. Each of you can return on your own.':'The king left no heir. As rival lords close the roads, the last guilds take to the water.'}</p>
 <form id="start-form">
 <label class="column"><span class="label">Your name</span><input id="name" maxlength="20" autocomplete="off" spellcheck="false" placeholder="Wayfarer"></label>
 ${joining?'<label class="column"><span class="label">Invitation link or code</span><input id="code" autocomplete="off" required></label>':''}
 ${joining?'<label>First visit · Start near my crew<input id="meet" type="checkbox" checked></label>':lookAhead()}
 <button class="action" id="start-btn">${joining?'Join voyage':'Step ashore'}</button></form>
 <div class="hint">${joining?'Your character is remembered on this browser.':'You begin on the pier at West Reach, on the real Lake Nipissing, with a button in your pocket. Friends can join from the menu at any time.'}</div>`,joining?'The West Reach':'Lake Nipissing · New voyage',!joining)
 if(!joining){
  $('dialog').firstChild.classList.add('first-port')
 }
 const named=$('name');named.value=localStorage.kwName==='Wayfarer'?'':localStorage.kwName||''
 // Typing replaces what is there; it never lands in the middle of it.
 named.onfocus=()=>named.select()
 named.onpointerdown=e=>{if(document.activeElement!==named){e.preventDefault();named.focus()}}
 if(joining)$('code').value=code||''
 $('start-form').onsubmit=e=>{
  e.preventDefault()
  const value=$('code')?.value.trim().split('#').pop().toLowerCase()
  if(joining&&!valid(value))return note('Paste the invitation or its 24-character code')
  localStorage.kwName=$('name').value.trim().replace(/[^\p{L}\d _-]/gu,'').slice(0,20)||'Wayfarer'
  // The tests know the back doors.
  arrival=sessionStorage.kwFrom||'land'
  start(value||'',$('meet')?.checked)
 }
}
let homeReady
async function prepareHome(){
 if(view.render)return
 if(!homeReady){
  const progress=text=>$('loadtext').textContent=text
  mode('loading');progress('Carving the coastline')
  homeReady=(async()=>{
   await new Promise(r=>requestAnimationFrame(r))
   const {createView}=await import('./view.js')
   const at=cutIndex
   const bay=await createView(g,progress,view)
   Object.assign(view,bay)
   for(let i=at;i<cutIndex;i++)view.cut(g.homeEdits[i])
   progress('Lighting the harbour')
   view.render(.016)
  })()
 }
 await homeReady
}
async function charted(){
 const {crossing}=await import('./crossing.js')
 return crossing(g,view,{board:()=>embark('yard',true),letter,converse,prepareHome,mode,pause,modal,btn,send,note,resume,dialog:key=>menuPage=key,write,stock})
}
// The name over the crossing is where it ends.
function bound(destination){
 const p=g.p
 $('loading').querySelector('h2').textContent=destination==='restore'&&p.travel?whereAt(p.travel,p.district):(ports.find(o=>o.id===p.ship?.port)||harbour(g.w.province,p.ship?.port))?.name||'Lake Nipissing'
}
// What somebody standing there would call the place.
function whereAt(q,town){
 const hold=holdAt(g.w.province||{},q.x,q.z),near=ports.reduce((b,o)=>distance(o,q)<distance(b,q)?o:b)
 return hold?.name||ports.find(o=>o.id===town)?.name||(distance(near,q)<600?near.name:placeAt(q.x,q.z)?.name||'Lake Nipissing')
}
// She may be lying a long way off. Nobody is taken there without being asked.
function toShip(){
 const s=g.p.ship,q=g.walker,at=s?.active?s:ports.find(o=>o.id===s?.port)||harbour(g.w.province,s?.port),d=q&&at?distance(at,q):0
 if(d<700)return embark('yard',g.first.step===1&&g.p.district==='west')
 const near=s.active?placeAt(s.x,s.z)?.name||'open water':at.name
 modal(escaped(s.name)+' is not here','<p>She lies at '+near+', '+apart(d)+' from where you are standing.</p>'+btn('Go to her','embark','action')+btn('Stay here','back'),'Your ship')
}
async function embark(destination='yard',sail=false){
 mode('loading');bound(destination)
 $('loadtext').textContent='Charting Lake Nipissing'
 try{
  if(!ocean){
   ocean=await charted()
  }
  if(destination==='restore'&&g.p.travel){
   ocean.position(g.p)
  }else if(destination==='land'){
   ocean.move('land',{port:g.p.ship.port})
  }else{await ocean.open();if(sail&&!g.p.ship.active)send('navy',{op:'depart',rev:g.p.ship.rev,port:g.p.ship.port})}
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
function crewList(){
 const me=whereabouts(g.p),list=mates(g)
 if(!list.length)return ''
 return '<div class="crewmates">'+list.map(o=>{
  const at=whereabouts(o),d=me&&at?Math.hypot(at.x-me.x,at.z-me.z):Infinity
  const same=o.ship?.id===g.p.ship?.id,by=same&&aboard(o)&&aboard(g.p),lead=o.mate?g.players.find(q=>q.id===o.mate):o
  const here=by?escaped(o.name)+' is aboard with you':d<30&&escaped(o.name)+' is right here with you'
  // One ship for the two of you, if they are anywhere near the water.
  const sign=!same&&lead&&lead.id!==g.p.id&&whereabouts(lead)?btn('Sail with '+escaped(o.name)+`<span class="desc">one ship, two pairs of hands · ${escaped(lead.ship.name)}</span>`,'mate-'+lead.id):''
  return (here?'<p class="with">'+here+'</p>':btn('Join '+escaped(o.name)+`<span class="desc">${o.flight?'up in a balloon':!at?'on the way':(at.foot?'ashore':at.yard?'in the shipyard':'at sea')+(d<Infinity?' · '+apart(d)+' away':'')}</span>`,'rejoin-'+o.id))+sign
 }).join('')+(g.p.mate?btn('Take your own ship<span class="desc">it is laid alongside</span>','mate-leave'):'')+'</div>'
}
async function rejoined(m){
 // The next state says where the ship and its owner now are.
 Object.assign(g.p,{travel:m.travel,district:m.district,atYard:m.atYard})
 if(m.where==='foot')return ocean?ocean.position(m):embark('restore')
 // Already out on the water: it is only a different deck underfoot.
 if(g.mode==='nav'&&ocean&&!g.walker)return
 await new Promise(r=>setTimeout(r,350))
 await embark()
}
// What stops the game, and nothing else. Whatever can be read is in the ledger.
function pause(){
 menuPage='pause'
 const sea=g.mode==='nav'||g.navPaused,foot=!!g.walker,two=(a,b)=>`<div class="pair">${a+b}</div>`
 if(sea)g.navPaused=true
 const fly=btn('Fly over the lake  ·  F4','soar')
 modal(sea?'Lake Nipissing':foot?whereAt(g.walker,g.p.district):'West Reach',`<p id="watch-status">${sea?watchStatus():g.players.length+(foot?' on the lake':' ashore')+'  ·  Autosaving'}</p>${crewList()}
 ${btn(sea?'Return to helm':'Continue','resume','action')+btn('Map, quests & gear','ledger')}
 ${sea?two(fly,btn('God mode  ·  '+(g.p.god?'On':'Off'),'god')):two(btn(foot?'Go aboard  ·  N':'Shipyard  ·  N','ship'),btn(foot?'Workshop  ·  O':'Back to landing',foot?'workshop':'rescue'))+two(fly,btn('God mode  ·  '+(g.p.god?'On':'Off'),'god'))}
 ${(foot&&!g.walker.deck?two(btn('Invite a friend','invite'),btn('Stuck? Step clear','free')):btn('Invite a friend','invite'))+(sea?btn('Settings','settings'):two(btn('How you look','mirror'),btn('Settings','settings')))+two(btn('Controls & guide','guide'),btn('Title screen','exit'))}
 <div class="hint">${sea&&g.players.length<2?'Solo voyages pause here. If a friend joins, the crew drops anchor and the lake comes to life.':g.players.length>1?'The lake waits once everybody has a page open.':'The lake waits while you read.'}</div>`,'Kingswake'+(sea?'  ·  At sea':''))
 $('dialog').firstChild.classList.add('start')
}
// The same pages for somebody with a controller in their hands.
const thumbs=[
 ['On foot','Left stick walks and the right looks. Press the left stick in to run. A jumps. X talks, opens and picks up. LB and RB change what you are holding. Tap Y to free your hands. Hold Y for the wheel, which has your ship, your quests, fishing, the workshop and the journal.'],
 ['Gather','Face a pine or rock and hold RT with the axe or pick. Split fallen trunks with the axe. Pick berries with X. Eat with the D-pad. The journal on the wheel has crafting and skills.'],
 ['Build','D-pad down opens the survey. Left stick moves the view and the right stick moves the mark. A places, X turns, LB and RB change the plan, the triggers zoom. For a cliff cabin press Y for trestles, then D-pad up and down for the height. View jumps to the panel. The arrow marks the door.'],
 ['House','Survey, View, House. Lay a deck, then point at a brass edge to fit a wall, window, sliding door or ladder. Leave a shared edge empty for an open room. Switch to Upper for the loft. Use Cutaway to work inside and Strip to reclaim a panel. X opens a door or climbs a ladder.'],
 ['Workshop','Open it from the wheel beside a completed deck or hearth hall. Make or buy a crafting table. Push it into place, X to turn, A to set. Press X at the table to carve pins. Research Joinery and Smelting to work toward a weapons bench. Beds and lighting make a room more comfortable.'],
 ['Water','Walk in at a beach to swim. Press the left stick in for a fast stroke, hold B to dive and A to surface. Look for treasure beneath floating markers. Your last breath is reserved for the swim back up. With the spade, RT digs and LT fills. D-pad up changes the shape, left and right the size.'],
 ['Sailing','D-pad up and down raise and reef the sails. The left stick steers. A drops anchor. Press the left stick in and hold it for a burst of speed. Hold LT to lay the guns, then RT to fire. Look over a rail for a broadside, or use LB and RB. X docks, boards and salvages. Hold Y for the pilot, fast passage and your crew.'],
 ['Fishing','Fish is on the wheel. Hold RT and let go in the gold to cast. A tempts a trophy. RT sets the hook, then reel with it and lean against the fish with the left stick. Ease off before the line snaps. You will feel it.'],
 ['Port life','Read local rumours and answer strangers under Quests. People startle when you draw a sword or bow, so tap Y to stow it. If the watch charges you, pay with D-pad left, or give yourself up with View and stand in the stocks. A warrant follows you across the lake.'],
 ['Combat','With a sword, hold LT to guard and strike with RT. B dodges. Strike while guarding for a bash at rank 2. Time your guard to parry. Chain three strikes against shields. With a bow, hold LT to steady and pull RT to shoot. With anything else in hand LT raises the spyglass.']]
// Everything there is to know about the hands. One subject at a time.
const lessons={
 'On foot':{keys:[['W A S D','Walk'],['Shift','Run'],['Space','Jump'],['E','Talk, open, sit, pick up'],['1 – 8','Take out a tool'],['R','Put it away, or draw it again'],['Tab','Map, quests, gear, skills'],['T','Spyglass, held'],['N','Aboard your ship'],['F4','Fly over the lake']],
  text:[['On foot','Look with the mouse or the arrow keys. Select a thing in your gear and press 1–8 to give it a slot. Walk under the striped awning beside a port’s gate to enter the inn. G opens the Town Book in a town of your own.'],
   ['Gather','Face a pine or rock and hold left click or X with the axe or pick. Split fallen trunks with the axe. Pick berries with E. Press K near water to fish. Hold a click or Space and release to cast. Eat with Q. C is crafting, Tab the journal.'],
   ['Port life','Press L to read local rumours, answer a stranger or track a quest. Visit an inn after helping its port. People startle when you draw a sword or bow. Press R to put it away. If the watch charges you, press P to put it away and pay, or Y to give yourself up and stand in the stocks. A warrant follows you across the lake.']]},
 'Building':{keys:[['B','Survey'],['R','Turn it'],['T','Trestles'],['[ ]','Floor height'],['Wheel','Zoom'],['O','Workshop']],
  text:[['Build','B opens the survey. Move with W A S D, zoom with the wheel, orbit with Q or E and rotate with R. Click to plan. For a cliff cabin, press T for trestles. [ and ] change floor height. With the rise at zero, snap a trestle to an existing edge to match its floor across a drop. The arrow marks the door.'],
   ['House','B → House. Lay a deck, then point at a brass edge to fit a wall, window, sliding door or ladder. Leave a shared edge empty for an open room. Switch to Upper for the loft. Rotate stairs or a roof with R. Use Cutaway to work inside and Strip to reclaim a panel. Press E at a door or ladder.'],
   ['Workshop','Press O beside a completed deck or hearth hall. Make or buy a crafting table. Drag it into place, R to turn, Enter to set. Press E at the table to carve pins. Research Joinery and Smelting to work toward a weapons bench. Beds and lighting make a room more comfortable.']]},
 'Water':{keys:[['W S','More sail, less sail'],['A D','Steer'],['Space','Anchor'],['V','Change the view'],['F','Dock, land, board, salvage'],['R','Repair'],['M','Chart and course'],['Shift','All hands: a burst of speed'],['Click','Fire the side you look at'],['RMB','Lay the guns'],['N','Fast passage']],
  text:[['Waterways','Walk in at a beach to swim. Shift for a fast stroke, X to dive and Space to surface. Look for treasure beneath floating markers. Press E close to a find. Your last breath is reserved for the swim back up. Use the centre steps or face the side of a low pier and press E to pull up. Train with the spade, craft a crank borer and drill from the boat. Advance between cuts. R cycles spade presets. Grade levels a path at your feet. Shift and scroll or use the bracket keys to change the diameter in 5 cm steps. Right click or hold Z with the spade to build a bank. Each rise costs one stone.'],
   ['Sailing','W and S raise and reef sails. A and D steer. Space drops anchor. Drag with the left button to look. V changes view. Hold right mouse or G to raise the sight, then click to fire. Aim over a rail for a broadside. T tracks a ship without aiming. H opens the captain’s controls. Escape opens the menu.']]},
 'Fighting':{keys:[['Right click','Guard, or steady the bow'],['Left click','Strike, or shoot'],['V','Dodge'],['P','Pay the watch'],['J','Give yourself up']],
  text:[['Combat','Equip a sword. Hold right mouse to guard. Press V to dodge. Attack while guarding for a bash at rank 2. Time your guard to parry. Chain three strikes against shields. Equip a bow, hold right to steady and click to shoot.']]}
}
let lesson='On foot',guideFrom=''
function guide(which){
 if(menuPage!=='guide'&&menuPage!=='bind')guideFrom=menuPage
 menuPage='guide'
 if(lessons[which])lesson=which
 const {keys:list,text}=lessons[lesson],pages=pad.on?thumbs.filter(([k])=>text.some(([n])=>n===k)||lesson==='Water'&&['Water','Sailing','Fishing'].includes(k)):text
 modal('Controls & guide',`<div class="tabs">${Object.keys(lessons).map(k=>btn(k,'guide-'+k,k===lesson?'active':'')).join('')}${btn('Controller','bind','')}</div>
 ${pad.on?'':'<div class="keylist">'+list.map(([k,t])=>'<div>'+k.split(' ').map(q=>['–','click'].includes(q)?q:'<kbd>'+q+'</kbd>').join(' ')+'<span>'+t+'</span></div>').join('')+'</div>'}
 ${pages.map(([k,t])=>`<h3>${k}</h3><p class="desc">${t}</p>`).join('')}
 <hr>${btn('Back','back','action')+btn('About the lake','sources')}`,pad.on?'Kingswake':'Alt + Enter fullscreen   ·   F2 clean view   ·   F3 frame timing',true)
}
function options(){
 menuPage='settings'
 const bar=([k,label,min,max])=>`<label class="bar"><span>${label}</span><output id="val${k}">${settings[k]}</output><input type="range" min="${min}" max="${max}" id="${k}" value="${settings[k]}"></label>`,tick=(k,label)=>`<label class="tick"><span>${label}</span><input type="checkbox" id="${k}" ${settings[k]?'checked':''}></label>`
 modal('Settings',`<div class="two"><div><h3>Picture</h3><label class="pick"><span>Graphics</span><select id="quality"><option value="high">High</option><option value="balanced">Balanced</option><option value="low">Performance</option></select></label>
 <div class="hint" id="quality-hint"></div>${bar(['fov','Field of view',55,95])+bar(['crowd','People in the towns',0,100])+tick('hudFull','Always show gear, stores and keys')+tick('blood','Blood')+btn(fullLabel(),'fullscreen')}
 <h3>Sound</h3>${[['volume','Everything',0,100],['music','Music',0,100],['voice','Voices',0,100]].map(bar).join('')+tick('subtitles','Subtitles')}<label class="pick"><span>Describe sounds</span><select id="captions"><option value="muted">When muted</option><option value="on">Always</option><option value="off">Never</option></select></label></div>
 <div><h3>Mouse &amp; controller</h3>${[['sensitivity','Mouse speed',20,220],['padSpeed','Stick speed',20,220]].map(bar).join('')+tick('invert','Invert look')+tick('vibration','Controller vibration')}
 <h3>Buttons &amp; keys</h3>${btn('Controller buttons','bind')+btn('Controls & guide','guide')}</div></div>${btn('Done','back','action')}`,'Kingswake',true)
 $('quality').value=settings.quality;$('captions').value=settings.captions||'muted'
 const chip=graphics(),hint=()=>{$('quality-hint').innerHTML=(view&&settings.quality!==view.drawn?btn('Restart with this setting','redraw','small'):'')+`Drawn by ${chip.name||'an unknown chip'}. ${chip.rank?'High needs a strong card; Performance is the fastest.':switchOver(chip)}`}
 hint()
 $('dialog').querySelectorAll('input,select').forEach(el=>el.oninput=()=>{
  settings[el.id]=el.type==='checkbox'?el.checked:el.type==='range'?+el.value:el.value
  if($('val'+el.id))$('val'+el.id).value=el.value
  if(el.id==='volume')settings.mute=false
  if(el.id==='quality')hint()
  save();sound.volume()
  if(el.id==='vibration')pad.rumble(.5,.6,200)
 })
}
function back(){
 if(menuPage==='bind'){pads.cancel();options()}
 else if(menuPage==='guide'&&guideFrom==='settings')options()
 else if(!view)home()
 else if(['settings','guide','share'].includes(menuPage))pause()
 else if(menuPage==='lost')location.reload()
 else resume()
}
function showRelic(site,archive=false){
 menuPage='relic'
 modal(site.relic,`<p>${site.story}</p><hr><p class="reward">${site.reward}</p><p>${site.effect}</p>${btn(archive?'Return to chart':'Continue',archive?'tab-Chart':'resume','action')}`,site.name+'   ·   Lake records')
 sound.relic($('dialog'),archive)
}
function refreshChart(){
 const canvas=$('chart')
 if(!canvas)return
 const found=g.w.found||{}
 drawChart(canvas,g)
 const count=Object.keys(found).length
 write('finds',`<h3>Lake records · ${count} / ${sites.length}</h3><p class="desc">Select a site to mark it on your compass. Search for the gold diamond and press E to open the chest.</p>${sites.map(site=>`<button class="card" data-do="mark-${site.id}"><strong>${found[site.id]?'✓ ':''}${site.name}</strong><span class="desc">${found[site.id]?site.relic:Math.round(distance(site,g.p))+' m  ·  Mark on chart'}</span></button>`).join('')}${g.pin?btn('Clear waypoint','unpin','small'):'<p class="hint">Select any point on the chart to set a course.</p>'}`)
}
function openChart(){
 menuPage='journal'
 modal('West Reach',`<div class="atlas"><canvas id="chart" aria-label="Chart of the West Reach"></canvas><aside id="finds"></aside></div>`,'The lake chart   ·   M',true)
 $('dialog').firstChild.classList.add('chart-panel')
 $('chart').onclick=e=>{
  const point=chartPoint($('chart'),e)
  if(point){g.pin={...point,name:'Chart waypoint'};refreshChart()}
 }
 refreshChart()
}
function registerKey(){
 const {w,p}=g
 return JSON.stringify([w.stock,p.gear,p.perks,p.skills,g.walker?w.province.builds:w.builds,g.walker&&w.province.encounters])
}
function warrants(){
 const v=g.w.province,hero=g.walker
 const state=c=>v.encounters?.[c.id]||{}
 return marches.slice().sort((a,b)=>Number(!!state(a).looted)-Number(!!state(b).looted)||distance(a,hero)-distance(b,hero)).map(c=>{
  const completed=state(c).looted
  const d=distance(hero,c)
  const label=(d<1000?Math.ceil(d)+' m':(d/1000).toFixed(1)+' km')+(d>3000?' as the crow flies':'')+' · '+c.port.name
  return `<div class="card road-entry">
   <div class="label">${completed?'Road secured':state(c).cleared?'Chest unclaimed':c.members.length+' fighters'} · ${label}</div>
   <strong>${c.name}</strong>
   <span class="desc">${completed?'Recovered · '+c.prize:c.story}</span>
   ${completed?'':`<div class="row">${stock(c.reward)}<span class="hint">+${6+c.rank*3} crowns</span></div>
    ${btn(g.hunt===c.id?'Clear bearing':state(c).cleared?'Find chest':'Track camp','road/'+c.id,'small')}`}
  </div>`
 }).join('')
}
const many=(n,word)=>n+' '+word+(n===1?'':'s')
function shoreLedger(){
 const {p,w,walker}=g,jobs=w.province.builds
 const list=jobs.filter(b=>!b.done).concat(jobs.filter(b=>b.done).sort((a,b)=>distance(a,walker)-distance(b,walker)))
 // Everything that stands in a town of one's own goes under that town's name.
 const v=w.province,at=b=>holdAt(v,b.x,b.z),far=q=>{const d=distance(q,walker);return d>=1000?(d/1000).toFixed(1)+' km':Math.round(d)+' m'},halls=jobs.filter(b=>b.kind==='cottage'&&b.done).length
 const card=b=>{
  const pin=btn(g.shorePin===b.id?'Unpin':'Locate','locate-'+b.id,'small')
  const order=b.done?'':btn('Prioritize','priority-'+b.id,'small')
  const remove=b.owner===p.id?btn(b.done?'Dismantle':'Withdraw',(b.done?'salvage-':'cancel-')+b.id,'small'):''
  return `<div class="card"><strong>${plans[b.kind].name} · ${b.done?'Complete':b.count+' / '+b.total}</strong><span class="desc">${far(b)}${b.posts?' · Trestles':''}${b.short&&!b.done?' · Needs '+goods[b.short]:''}</span><div class="row">${pin+order+remove}</div></div>`
 }
 const group=(name,note,rows)=>{
  const open=rows.filter(b=>!b.done),done=rows.filter(b=>b.done),tally=new Map();for(const b of done)tally.set(b.kind,(tally.get(b.kind)||0)+1)
  const stands=done.map(card).join('')
  return `<h3 class="shore-town">${name}<small>${note}</small></h3>`+open.map(card).join('')+(done.length>4?`<details class="shore-stands"><summary>${[...tally].sort((a,b)=>b[1]-a[1]).map(([k,n])=>plans[k].name+(n>1?' ×'+n:'')).join(' · ')}</summary><div class="grid">${stands}</div></details>`:stands)
 }
 const own=[...(v.holds||[])].sort((a,b)=>distance(a,walker)-distance(b,walker)).map(h=>[h,list.filter(b=>at(b)===h)]).filter(([,rows])=>rows.length)
 const loose=new Map();for(const b of list)if(!at(b)){const k=ocean.chart.nearest(b.x,b.z).name;loose.set(k,[...(loose.get(k)||[]),b])}
 const overview=`<div class="card"><strong>Lake outposts</strong><p class="desc">${jobs.filter(b=>b.done).length} complete · ${many(g.earth.length,'earthwork')}</p><span class="hint">${many(1+Math.min(4,halls),'crew')} at work · Build a hall to settle another crew</span></div>`
 return overview+own.map(([h,rows])=>group(h.name,`${many(rows.length,'building')} · ${far(h)}`,rows)).join('')+[...loose].map(([name,rows])=>group('Near '+name,many(rows.length,'building'),rows)).join('')
}
function jobAction(op,id){
 if(g.walker)ocean.move(op,{id})
 else send(op,{id})
}
function journal(which=tab){
 if(g.walker&&which==='Chart')return ocean.realm()
 if(!g.walker&&which==='Bounties')which='Settlement'
 if(which==='Chart')return openChart()
 menuPage='journal';tab=which
 const {p,w}=g,goal=objective(w,p)
 const list=which==='Crafting'?Object.entries(crafts).map(([k,c])=>{
  const done=p.gear[k==='order'?'steel':k]
  return `<button class="card" data-do="craft-${k}" ${done?'disabled':''}><strong>${c.name} ${done?'✓':''}</strong><span class="desc">${k==='steel'&&w.found?.forge?c.desc.replace('46','62'):c.desc}</span>${stock(c.cost,w.stock,true)}</button>`
 }).join(''):which==='Skills'?Object.entries(talents).map(([k,[name,desc,s,r]])=>`<button class="card" data-do="talent-${k}" ${p.perks[k]?'disabled':''}><strong>${name} ${p.perks[k]?'✓':''}</strong><div class="hint">${s.toUpperCase()}   ${p.skills[s]} / ${r}</div><span class="desc">${desc}</span></button>`).join(''):
 which==='Bounties'?warrants():g.walker?shoreLedger():
 `<div class="card"><strong>${goal[0]}</strong><p class="desc">${goal[1]}</p><p class="hint">${w.guild?'Allies · '+(w.guild==='glass'?'Glassmakers':'Boatwrights'):'Two guilds seek a home'}</p></div><div class="card"><strong>Logbook</strong><p class="desc">${many(w.builds.filter(b=>b.done).length,'building')} · ${many(w.trades,'trade')} · ${many(cutIndex,'earthwork')}</p><p class="hint">${w.lit?'The free harbor stands':w.route?'The Narrows are open':'The lords hold the road'}</p></div>
 ${w.builds.filter(b=>!b.done).map(b=>`<div class="card"><strong>${plans[b.kind].name} · ${b.count} / ${b.total}</strong><div class="row">${btn('Prioritize','priority-'+b.id,'small')+btn('Withdraw','cancel-'+b.id,'small')}</div></div>`).join('')}
 ${w.builds.filter(b=>b.done&&b.owner===p.id).map(b=>`<div class="card"><strong>${plans[b.kind].name}</strong><span class="desc">${b.posts?'Trestles  ·  ':''}${Math.round(distance(b,p))} m away</span><div class="row">${btn('Locate','locate-'+b.id,'small')+btn('Dismantle','salvage-'+b.id,'small')}</div></div>`).join('')}`
 modal({Settlement:g.walker?'Outposts':'Settlement'}[which]||which,`${stock(w.stock)}<div class="grid">${list}</div><div class="hint">${which==='Bounties'?'Walk to the chest after clearing the camp. The crew shares everything it brings home.':which==='Skills'?'Practice each skill to unlock its perk. Select a perk to learn it.':which==='Crafting'?'Select a recipe to craft from shared stores. Gear and skills are personal.':'Your crew spends materials one piece at a time. Plans can wait for supplies.'}</div>`,g.walker?'Lake Nipissing':'West Reach',true)
 modalKey=registerKey()
}
const packKey=()=>JSON.stringify([g.p.belt,g.p.pack,g.p.gear,g.w.stock])
function pack(){
 menuPage='pack';modalKey=packKey()
 equipment(g,{modal,btn,stock,send,select,resume,note})
}
function councilMenu(){
 menuPage='council'
 council(g,{modal,btn,stock,send,note,resume})
}
function guild(){
 menuPage='guild'
 modal('Who stays?',`<p>Your hall has room for one founding guild. The other guild sails north. Build trust through trade to bring them home later. G opens your council.</p><div class="grid">
 <button class="card" data-do="guild-boatwright"><strong>Boatwrights</strong><span class="desc">Torren and his crew fit your skiffs with longer oars. Row faster across the lake.</span></button>
 <button class="card" data-do="guild-glass"><strong>Glassmakers</strong><span class="desc">Elin brings six stone and the knowledge to grind a beacon lens before you trade.</span></button></div>`,'The first hearth')
}
function survey(){
 mode('survey')
 const q=g.walker||g.p
 g.survey={x:q.x-6,z:q.z-3,zoom:33,kind:g.walker?g.town.first():'cottage',r:0,trestle:false,rise:0,snap:true,bearing:0,mx:innerWidth*.62,my:innerHeight*.5}
 renderPlans()
}
function renderPlans(){
 const s=g.survey
 if(s.house)return housePanel(g,{btn,stock})
 if(g.walker){
  const scroll=$('planner').querySelector('.hold-cards')?.scrollTop||0
  $('planner').innerHTML=g.town.planner(s);s.cards=g.town.planKey()
  $('planner').querySelector('.hold-cards').scrollTop=scroll;return
 }
 const wood=!!pieces[s.kind]
 $('planner').innerHTML=`<div class="paper">${btn('×','resume','close')}<div class="label">Survey</div><div class="tabs">${btn('Town','choose-cottage',wood?'':'active')+btn('Carpentry','choose-deck',wood?'active':'')+btn('House','house')}</div><div id="planstock">${stock(g.w.stock)}</div>${Object.entries(plans).filter(([k])=>!!pieces[k]===wood&&!isWork(k)).map(([k,b])=>`<button class="card ${k===s.kind?'active':''}" data-do="choose-${k}"><strong>${b.name}</strong>${stock(b.cost)}</button>`).join('')}<div class="hint" id="plandesc">${plans[s.kind].desc}</div><div class="row">${btn('Rotate  R','rotate','small')+btn('Snap  '+(s.snap?'✓':'–'),'snap','small')+btn('Queue','queue','small')}</div>
 <div id="support-options"></div></div><div id="plan-msg"></div>`
}
function engineering(s){
  const possible=supportsStilts(s.kind)
  const price=s.site?.cost||plans[s.kind].cost
  write('support-options',possible?`<div class="row">${btn(s.trestle?'✓ Trestles  T':'Add trestles  T','trestles','small')}${s.trestle?btn('−','lower','small')+'<span>+'+(s.rise*.5).toFixed(1)+' m</span>'+btn('+','raise','small'):''}</div>
   ${s.trestle&&s.site?.posts?`<div class="hint">${s.site.tied?'Matched floor '+s.site.y.toFixed(2)+' m · ':''}Longest pile ${Math.max(...s.site.posts).toFixed(1)} m · ${s.site.ladder?'Ladder':s.site.steps?'Stairs':'Level entry'}</div><div class="row">Full cost ${stock(price,g.w.stock,true)}</div>`:''}`:'')
}
function choose(k){
 const changed=!!pieces[g.survey.kind]!==!!pieces[k]
 g.survey.kind=k
 g.survey.ghost=null
 if(!supportsStilts(k))g.survey.trestle=false
 if(changed||g.walker)return renderPlans()
 document.querySelectorAll('#planner .card').forEach(el=>el.classList.toggle('active',el.dataset.do==='choose-'+k))
 $('plandesc').textContent=plans[k].desc
}
function plan(){
 const s=g.survey
 if(s.house&&!s.house.base)return houseClick(g,send,note)
 if(!s.ghost)return
 if(s.error)return note(s.error)
 if(g.walker)ocean.move('plan',s.ghost)
 else send('plan',s.ghost)
}
// Where the skiff would go in. Looked for again after every step, not every frame.
let slipAt='',slipped=false
function afloat(p){
 if(p.y>2.4)return false
 const k=Math.round(p.x*2)+' '+Math.round(p.z*2)
 if(k!==slipAt){slipAt=k;slipped=!!slip(g.w,g.t,p)}
 return slipped
}
function interact(){
 const near=landing()
 if(near)return near
 const tale=!g.p.boat&&g.quests.ready();return tale?[tale.page.task,()=>g.quests.talk(tale)]:null
}
function landing(){
 const fixture=g.door()||g.workshop.interact()
 if(fixture)return fixture
 const {p,w}=g
 const home=built(w,'cottage'),light=built(w,'beacon')
 const site=sites.find(s=>!w.found?.[s.id]&&distance(p,s)<3.2&&Math.abs(g.t.height(s.x,s.z)-p.y)<2.8)
 if(site)return ['Search '+site.name,()=>send('discover',{id:site.id})]
 if(nearestLadder(w,p))return ['Climb ladder',()=>send('climb')]
 if(home&&inside(home,p,5)&&!w.guild)return ['Welcome the guilds',guild]
 if(light&&!w.lit&&inside(light,p,4))return ['Fit the lens',()=>send('light')]
 if(distance(p,destination)<6.8&&w.guild&&!p.boat&&(!w.trades||w.time>w.marketAt&&p.y>.4))return [w.marketAt>w.time?'Market opens in '+Math.ceil(w.marketAt-w.time)+'s':w.trades?'Trade 4 timber':'Accept the trade charter',()=>send('trade')]
 if(p.boat)return [skiffLanding(p)?'Step onto the jetty':'Leave the skiff',()=>send('boat')]
 if(aimNode(p,g.nodes,w,g.t)?.type==='berry')return ['Pick berries',()=>send('pluck')]
 if(afloat(p))return ['Launch skiff',()=>send('boat')]
 return null
}
function sharing(){
 menuPage='share'
 const link=location.origin+location.pathname+'#'+activeCode
 modal('Invite a friend',`<p>Anyone with this private link can play and change the same saved world. Both of you can return independently.</p><input style="width:100%" id="link" readonly><hr>${btn('Copy invitation','copy','action')}${btn('Back','back')}`,'West Reach')
 $('link').value=link
}
function select(k){
 if(!k||k==='hands')return stow(false)
 if(!owns(g.p,k))return note('Make this item first')
 if(supplies[k]){send('use',{kind:k});return}
 if(g.p.tool!==k)sound.play(k==='sword'?'sheathe':'tools',.56)
 holdTool(g.p,k)
 g.aim=false
}
function stow(toggle=true){
 const p=g.p
 if(toggle&&p.tool==='hands')select(owns(p,p.stowed)?p.stowed:'axe')
 else if(p.tool!=='hands'){
  sound.play(p.tool==='sword'?'sheathe':'tools',.45)
  holdTool(p,'hands')
 }
 g.aim=mouseDown=guard=false;g.swing=0
 pose()
}
function cycle(dir){
 const available=g.p.belt.filter(k=>tools.includes(k)&&owns(g.p,k))
 if(!available.length)return pack()
 const i=available.indexOf(g.p.tool)
 select(available[((i<0&&dir<0?0:i)+dir+available.length)%available.length])
}
function attack(fill=false){
 if(g.scope.on||g.mode!=='play'||g.swim||g.haul||detained()||g.clock<nextHit)return
 // Nobody stands there with empty hands while somebody swings at them.
 if(g.p.tool==='hands'){
  if(!g.fight)return
  select(owns(g.p,'sword')?'sword':'bow');nextHit=g.clock+.34;return
 }
 nextHit=g.clock+(g.p.tool==='bow'?.8:.57)
 pose()
 if(g.p.guard&&g.p.skills.fighting>=2){
  g.swing=0;send('combat',{move:'bash'});return
 }
 g.swing=.001
 if(g.p.tool==='sword')lunge()
 if(g.walker&&g.p.tool!=='bow')g.crowd?.swing(),g.callers?.swing()
 if(g.walker)ocean.move('attack',{fill,stroke:g.stroke,width:g.width,at:g.sight?g.butts.now:undefined})
 else send('attack',{fill,stroke:g.stroke,width:g.width})
 sound.play(({shovel:fill?'bank':'dig',drill:'rotary',hammer:'build',lantern:'page'})[g.p.tool]||'swing')
}
function rivals(){
 const v=g.w.province
 return g.walker?[...(v?.enemies||[]),...(v?.justice?.guards||[]).filter(e=>!e.down&&e.target)]:g.w.enemies
}
// Whoever is nearest in front and a little too far away is stepped up to.
function lunge(){
 const q=g.walker||g.p,x=Math.sin(q.yaw),z=-Math.cos(q.yaw)
 let best,near=4.4
 for(const e of rivals()){
  const d=distance(e,q);if(!(e.hp>0)||d>=near||Math.abs(e.y-q.y)>1.5||((e.x-q.x)*x+(e.z-q.z)*z)/d<.86)continue
  best=e;near=d
 }
 if(!best)return
 g.lunge={x:(best.x-q.x)/near,z:(best.z-q.z)/near,speed:near>1.85?Math.min(8.4,(near-1.7)/.135):0,time:g.clock,at:best}
}
function pose(){
 if(g.walker)return ocean.pose()
 const {x,y,z,yaw,pitch,tool,guard}=g.p
 send('pose',{x,y,z,yaw,pitch,tool,guard,aim:!!g.aim})
}
function trigger(k){
 if(g.mode==='survey'&&houseCommand(g,k,renderPlans))return
 if(k==='god'||k.startsWith('soar'))return soar.trigger(k)
 if(detained()&&['embark','ship','workshop'].includes(k))return
 if(k==='quests')return g.quests.open()
 if(k==='book')return openBook()
 if(k==='workshop'){
  if(g.p.boat&&!g.walker)return note('Step ashore to furnish a home')
  mode('play');return g.workshop.open()
 }
 if(k==='fullscreen')return fullscreen()
 if(k==='back')back()
 else if(k==='resume')resume()
 else if(k==='captain')returnToHelm(true)
 else if(k==='continue')start(lastCode)
 else if(k==='embark')embark()
 else if(k==='ship')toShip()
 else if(k==='ledger')ledger.open()
 else if(k==='realm')ocean.realm()
 else if(k==='saves')voyages()
 else if(k.startsWith('load-'))start(k.slice(5))
 else if(k==='new')startPrompt(null)
 else if(k==='enter')startPrompt(invite)
 else if(k==='join')startPrompt('')
 else if(k==='settings')options()
 else if(k==='guide'||k.startsWith('guide-'))guide(k.slice(6))
 else if(k==='sources'){
  menuPage='sources'
  modal('The lake survey',`<p>Lake Nipissing · 833.65 km² · 1,037 island rings</p>
  <p>The Ontario Hydro Network provides the shoreline. Natural Resources Canada’s CanElevation MRDEM provides land elevations. Depths interpolate historic Ontario bathymetry lines and use estimates where coverage is sparse. All ports, settlements and navigation rules are fictional. Never use these charts for real navigation.</p>
  <p>Contains information licensed under the Open Government Licence – Ontario. Contains information licensed under the Open Government Licence – Canada.</p>
  <p>MRDEM includes Copernicus WorldDEM-30, © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, supplied by the European Union and ESA. All rights reserved.</p>
  ${btn('Back','guide')}`,'Kingswake · Geography')
 }
 else if(k==='council')councilMenu()
 else if(k==='equipment')pack()
 else if(k==='bind')pads.page()
 else if(k==='bindshore'||k==='bindsea')pads.shore(k==='bindshore')
 else if(k==='reset-bind')pads.reset()
 else if(k.startsWith('bind-'))pads.bind(k.slice(5))
 else if(k==='invite')sharing()
 else if(k==='free'){resume();send('expedition',{op:'free'})}else if(k==='mirror'){if(!g.mirror.open()){resume();note('Stand somewhere dry first')}}
 else if(k==='copy'){
  $('link').select()
  navigator.clipboard?.writeText($('link').value).then(()=>note('Invitation copied')).catch(()=>note('Copy the selected link'))
 }else if(k.startsWith('rejoin-')){send('rejoin',{id:+k.slice(7)});resume()
 }else if(k.startsWith('mate-')){const to=k.slice(5);send('mate',to==='leave'?{op:'leave'}:{op:'join',id:+to});resume()
 }else if(k==='back-now')comeBack()
 else if(k==='chip'){sessionStorage.kwChip=1;$('chip')?.remove()
 }else if(k==='redraw'){save();sessionStorage.kwBack=1;location.reload()
 }else if(k==='exit'){location.hash='';location.reload()}
 else if(k==='rescue'){send('rescue');resume()}
 else if(k==='rotate')g.survey.r=(g.survey.r+1)%4
 else if(k==='trestles'&&supportsStilts(g.survey.kind)){g.survey.trestle=!g.survey.trestle;g.survey.rise=0}
 else if(k==='snap'){g.survey.snap=!g.survey.snap;renderPlans()}
 else if(k==='raise'||k==='lower'){if(supportsStilts(g.survey.kind)){g.survey.trestle=true;g.survey.rise=clamp(g.survey.rise+(k==='raise'?1:-1),0,16)}}
 else if(k.startsWith('locate-')||k.startsWith('salvage-')){
  const b=(g.walker?g.w.province:g.w).builds.find(b=>b.id===+k.split('-')[1]);if(!b)return
  if(g.walker&&k.startsWith('locate-')){g.hunt='';g.shorePin=g.shorePin===b.id?null:b.id;resume();return}
  if(k.startsWith('locate-')){g.pin={x:b.x,z:b.z,name:plans[b.kind].name};resume()}
  else{
   menuPage='salvage'
   const refund=Object.fromEntries(Object.entries(b.paid).map(([key,n])=>[key,Math.ceil(n*.7)]))
   modal('Dismantle '+plans[b.kind].name+'?',`<p>You will recover the following supplies. This removes the building for the whole crew.</p>${stock(refund)}<hr>${btn('Dismantle','confirm-'+b.id,'action')+btn('Keep building','tab-Settlement')}`,'Town plan')
  }
 }
 else if(k.startsWith('confirm-')){jobAction('salvage',+k.slice(8));journal('Settlement')}
 else if(k==='queue')journal('Settlement')
 else if(k.startsWith('road/')){
  const c=byRoad.get(k.slice(5))
  if(!c||!g.walker)return
  g.hunt=g.hunt===c.id?'':c.id
  g.shorePin=null
  resume()
 }
 else if(k==='unpin'){g.pin=null;refreshChart()}
 else if(k.startsWith('mark-')){
  const site=landmark(k.slice(5))
  if(g.w.found?.[site.id])showRelic(site,true)
  else{g.pin={x:site.x,z:site.z,name:site.name};resume()}
 }
 else if(k.startsWith('tab-'))journal(k.slice(4))
 else if(k.startsWith('choose-'))choose(k.slice(7))
 else if(k.startsWith('craft-'))send('craft',{kind:k.slice(6)})
 else if(k.startsWith('talent-'))send('talent',{key:k.slice(7)})
 else if(k.startsWith('guild-')){send('guild',{guild:k.slice(6)});resume()}
 else if(k.startsWith('priority-')||k.startsWith('cancel-'))jobAction(k.split('-')[0],+k.split('-')[1])
}
$('sound').onclick=()=>{settings.mute=!settings.mute;sound.unlock();sound.volume();save();$('sound').innerHTML=icon(settings.mute?'mute':'sound')}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]')
 if(el){sound.unlock();sound.play('page');trigger(el.dataset.do)}
})
document.addEventListener('contextmenu',e=>e.preventDefault())
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement&&!['play','fly','nav'].includes(g.mode)){
  ignoreLoss=performance.now()+500
  document.exitPointerLock()
  return
 }
 firstMotion=document.pointerLockElement?performance.now()+140:0
 if(!document.pointerLockElement&&performance.now()>ignoreLoss&&g.mode==='play')pause()
 else if(!document.pointerLockElement&&performance.now()>ignoreLoss&&g.mode==='fly')soar.press('Escape')
})
// A pointer reports the first button to go down and the last to come up, and
// nothing between. Aiming with one and shooting with the other needs both.
let touch=false
function pressed(e){
 if(e.target!==view?.canvas)return
 if(g.mode==='survey'){
  // The click counts where it lands, not where the pointer was last seen.
  if(e.button===0){g.survey.mx=e.clientX;g.survey.my=e.clientY;g.survey.due=2}else trigger('rotate')
  return
 }
 if(g.mode==='fly'){if(!document.pointerLockElement){lock();grab=true}return}
 if(g.mode!=='play'||g.night.on)return
 if(!document.pointerLockElement&&document.pointerLockElement!==undefined&&!grab){lock();grab=true;if(!g.lookAttempt){g.lookAttempt=true;return}}
 if(e.button===0){mouseDown=true;attack()}
 if(e.button===2){guard=true;if(g.p.tool==='shovel')attack(true)}
}
const released=e=>{if(e.button===0){mouseDown=false;grab=false}if(e.button===2)guard=false}
document.addEventListener('pointerdown',e=>{touch=e.pointerType!=='mouse';if(touch)pressed(e)})
document.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')released(e)})
document.addEventListener('mousedown',e=>{if(!touch)pressed(e)})
document.addEventListener('mouseup',e=>{if(!touch)released(e)})
function turn(dx,dy){
 const q=g.walker||g.p,ease=g.walker?g.scope.turn()*(g.sight&&g.aim&&g.p.tool==='bow'?.42:1):1
 dx*=ease;dy*=ease
 q.yaw+=dx
 q.pitch=clamp(q.pitch+dy*(settings.invert?-1:1),-1.38,1.38)
}
document.addEventListener('pointermove',e=>{
 if(firstMotion){
  const recent=performance.now()<firstMotion
  firstMotion=0
  // Chrome may report the warp from the last UI control as camera travel.
  if(recent&&Math.hypot(e.movementX,e.movementY)>Math.min(140,innerHeight*.17))return
 }
 if((g.mode==='play'&&!g.night.on||g.mode==='fly')&&(document.pointerLockElement||grab))turn(e.movementX*.000021*settings.sensitivity,-e.movementY*.000021*settings.sensitivity)
 if(g.mode==='survey'){g.survey.mx=e.clientX;g.survey.my=e.clientY}
})
function adjustBlade(dir){
 const base=g.width??Math.round(strokes[g.stroke].r*40)*5
 g.width=clamp(base+dir*5,70,320)
}
document.addEventListener('wheel',e=>{
 if(g.mode==='play'&&g.p.tool==='shovel'&&e.shiftKey){
  adjustBlade(-Math.sign(e.deltaY||e.deltaX))
  return
 }
 if(g.mode==='fly')return soar.wheel(e)
 if(g.mode==='play'&&!g.night.on)cycle(Math.sign(e.deltaY)||1)
 if(g.mode==='survey'&&e.target===view.canvas)g.survey.zoom=clamp(g.survey.zoom+Math.sign(e.deltaY)*4,12,94)
})
function press(k){
 if(g.night.on){g.night.up();return}
 g.hush.used(k.replace('Key',''))
 if(g.cards.shown&&g.cards.key(k))return
 if(k==='KeyY'&&['play','nav'].includes(g.mode)&&g.cards.yes())return
 if(g.mode==='loading'||g.mode==='nav')return
 if(g.mode==='fly')return soar.press(k)
 if(k==='F4'||k==='Backquote')return void((g.mode==='play'||g.mode==='dialog'&&!g.talking&&!g.parley.busy)&&soar.start())
 if(k==='Escape'){if(g.mode==='play')pause();else if(g.mode!=='menu')back();return}
 if(g.mode==='dialog'){
  if(g.parley.key(k))return
  if(g.steam.key(k))return
  if(ledger.key(k))return
  if(k==='KeyL'&&menuPage==='quests')return resume()
  if(k==='KeyL'&&['journal','realm'].includes(menuPage))return g.quests.open()
  if(menuPage==='pack'){
   if(k==='KeyI'||k==='Tab')resume()
   if(/^Digit[1-8]$/.test(k))document.querySelector('#edit-belt [data-slot="'+(+k.at(-1)-1)+'"]')?.click()
   return
  }
  if(k==='KeyJ'&&menuPage==='lakebook')return resume()
  if((k==='KeyM'||k==='KeyG')&&menuPage==='realm'){resume();return}
  if(k==='KeyG'&&['council','hold'].includes(menuPage)){resume();return}
  if(k==='KeyC'&&menuPage==='journal'){if($('chart'))journal();else resume()}
  if(k==='KeyM'&&menuPage==='journal'){if(g.walker)ocean.realm();else if($('chart'))resume();else openChart()}
  return
 }
 if(!view)return
 if(g.mode==='play'&&g.walker&&!g.p.down&&justiceKey(g,k,send))return
 if(detained()&&['KeyN','KeyB','KeyO','KeyE','KeyV','AltLeft'].includes(k))return
 if(g.mode==='play'&&k==='KeyL')return g.quests.open()
 if((g.mode==='play'||g.mode==='survey')&&k==='KeyO')return trigger('workshop')
 if(g.balloons?.riding&&g.mode==='play'&&['KeyB','KeyO','KeyN','KeyV','AltLeft','KeyK','KeyG','KeyM'].includes(k))return note('Not from up here')
 if(g.walker?.deck&&g.mode==='play'&&['KeyB','KeyO','KeyN','KeyK','KeyG','AltLeft'].includes(k))return note(g.walker.deck.hull?'Not from somebody else’s deck':'Not from the deck of a steamer')
 if(g.p.down)return
 if(k==='KeyE'&&g.mode==='play'&&g.party.help())return
 if(k==='KeyJ')return openBook()
 if(k==='KeyU'&&g.mode==='play'&&g.walker&&g.p.keeps?.includes('lute'))return send('tune')
 if(k==='KeyT'&&g.mode==='play')return g.scope.set(true)
 if(k==='KeyF')return fullscreen()
 if(k==='KeyB'){if(g.mode==='survey')resume();else if(g.swim)note('Swim ashore first');else survey();return}
 if(k==='KeyC'){journal();return}
 if(k==='KeyN'){toShip();return}
 if(g.walker&&k==='KeyM')return openBook('places')
 if(g.walker&&k==='KeyG'){if(!g.town.book())ocean.realm();return}
 if(k==='KeyM'){openChart();return}
 if(k==='KeyG'){councilMenu();return}
 if(k==='Tab'&&g.mode==='play')return ledger.open()
 if(k==='KeyI'||k==='Tab'){g.inspect=g.p.tool;pack();return}
 if(g.mode==='survey'){
  const action={KeyR:'rotate',KeyT:'trestles',BracketLeft:'lower',BracketRight:'raise',KeyZ:'snap'}[k]
  if(action)trigger(action)
  if(k==='Enter')plan()
  return
 }
 // Nought always puts it away. R puts it away or takes it up again, but never
 // draws on a watchman who has just asked.
 if(k==='Digit0'||k==='Numpad0')return stow(false)
 if(k==='KeyY'||k==='KeyR'&&g.p.tool!=='shovel')return stow(!(g.walker&&g.p.justice&&(g.p.justice.heat>.2||g.p.justice.level)))
 if(/^Digit[1-8]$/.test(k)){
  const at=g.p.belt[+k.at(-1)-1]
  // The same number again puts it away.
  return at&&at===g.p.tool&&!supplies[at]?stow(false):select(at)
 }
 if(k==='KeyE'){
  pose()
  if(g.swimmer?.active){
   const site=g.diveFind()
   if(site)send('dive',{id:site.id})
   else if(!g.walker&&g.swimmer.depth<.08)send('boat')
   else if(g.walker&&g.swimmer.depth<.6)ocean.haul()
   return
  }
  const marked=g.scope.on&&g.scope.mark()
  if(marked)return note('Pinned  ·  '+marked)
  if(g.walker)ocean.interact()
  else interact()?.[1]()
 }
 if(k==='KeyQ'&&!g.seats.supper()){if(g.odd.seat?.table&&g.w.stock.food>0)g.seats.serve();send('craft',{kind:'meal'})}
 if(k==='KeyH')guide()
 if(k==='KeyV'||k==='AltLeft')g.dodgeKey=true
 if(g.p.tool==='shovel'&&['BracketLeft','BracketRight'].includes(k))adjustBlade(k==='BracketLeft'?-1:1)
 if(k==='KeyR'&&g.p.tool==='shovel'){
  g.width=undefined
  g.stroke=(g.stroke+1)%strokes.length
  const brush=brushAt(g.stroke,g.width)
  note(brush.level?'Grade  ·  Cut or fill to your foot height':brush.name+'  ·  '+(brush.r*2).toFixed(2)+' m wide')
 }
 if(k==='KeyX')attack()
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
 if(g.mode==='nav'&&['F4','Backquote'].includes(e.code)&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();return void soar.start()}
 if(g.mode==='nav'||g.mode==='workshop')return
 if(e.target.matches('input,select')&&e.code!=='Escape')return
 if(!e.repeat){keys.add(e.code);press(e.code)}
 if(g.mode==='play'||g.mode==='fly'||g.mode==='survey'||ledger.on&&e.code==='Tab')e.preventDefault()
})
window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyT')g.scope.set(false)})
window.addEventListener('blur',()=>{g.scope.set(false);keys.clear();guard=mouseDown=false})
home()
if(sessionStorage.kwBack){delete sessionStorage.kwBack;if(valid(lastCode))start(lastCode)}
warmStone()
if(location.protocol==='https:')navigator.serviceWorker?.register('/sw.js').catch(()=>{})
let muted=0
const pads=makePad(g,{settings,save,note,btn,modal,press,turn,cycle,plan,choose,trigger,resume,page:k=>menuPage=k,
 // A browser may want a real click before it will play anything at all.
 wake(){sound.unlock();if(muted||!view)return;muted=setTimeout(()=>{if(sound.ctx&&sound.ctx.state!=='running')note('Click the mouse once and the browser will let the sound in')},2500)}})
const ledger=makeLedger(g,{page:()=>menuPage,tab:()=>tab,resume,pack,journal,council:councilMenu,realm:()=>ocean.realm(),sailed:()=>!!ocean,book:()=>openBook(),
 map(){if(g.walker||g.navPaused||soar.on)openBook('places');else openChart()}})
const soar=g.soar=makeSoar(g,{send,note,modal,btn,mode,lock,pause,resume,fullscreen,page:k=>menuPage=k,book:()=>openBook(),ocean:()=>ocean,home:prepareHome,sound:k=>sound.play(k,.6),
 release(){keys.clear();mouseDown=guard=false;g.aim=false},
 // From the homestead nobody may have unrolled the chart yet.
 async chart(){mode('loading');$('loadtext').textContent='Charting Lake Nipissing';ocean=await charted()}})
watchPrompts()
function hud(){
 if(g.mode==='fly')return
 if(g.navPaused){
  if($('watch-status'))write('watch-status',watchStatus())
  if(menuPage==='hail')g.hail.update(true)
  return
 }
 const {p,w,t}=g
 if(g.mode==='nav'||g.mode==='loading'||g.mode==='workshop')return
 waterHUD(g)
 g.quests.refresh()
 if(g.mode==='dialog'&&menuPage==='realm'){ocean.refresh();return}
 if(g.mode==='dialog'&&menuPage==='hold')return g.town.draw()
 if(g.mode==='dialog'&&menuPage==='hail')return g.hail.update(true)
 if(g.walker&&g.mode==='play')return ocean.hud()
 if(g.mode==='dialog'&&menuPage==='pack'){
  if(packKey()!==modalKey){
   const scroll=$('dialog').firstChild.scrollTop
   pack()
   $('dialog').firstChild.scrollTop=scroll
  }
  return
 }
 if(g.mode==='dialog'&&menuPage==='council'){
  if(g.clock-(g.councilAt||0)>.2){refreshCouncil(g);g.councilAt=g.clock}
  return
 }
 if(g.mode==='dialog'&&menuPage==='journal'){
  if($('chart')){if(g.clock-(g.chartAt||0)>.25){refreshChart();g.chartAt=g.clock}return}
  if(modalKey!==registerKey()){
   const panel=$('dialog').firstChild,scroll=panel.scrollTop,focused=document.activeElement.dataset.do
   journal();$('dialog').firstChild.scrollTop=scroll
   if(focused)document.querySelector('[data-do="'+focused+'"]')?.focus()
  }
  return
 }
 if(g.mode==='survey'){
  const s=g.survey
  if(s.house)return houseHUD(g,stock)
  if(g.walker&&s.cards!==g.town.planKey())renderPlans()
  engineering(s)
  if(g.walker)g.town.land(s,write)
  write('planstock',stock(w.stock,{},false,'named'))
  write('plan-msg',(s.error?'<b class="warn">'+s.error+'</b>':(pad.on?cap('A'):'<kbd>Click</kbd>')+' '+(s.kind==='camp'&&!g.hearths?.length?'Light the fire':'Place '+plans[s.kind].name.toLowerCase())+(s.clears?' &nbsp; · &nbsp; Clears '+s.clears:''))+(pad.on?'':' &nbsp; · &nbsp; WASD pan &nbsp; · &nbsp; Q E orbit &nbsp; · &nbsp; Scroll zoom &nbsp; · &nbsp; B exit'))
  return
 }
 if(g.mode!=='play')return
 write('keys',[['Tab','Journal'],['M','Map'],['N','Shipyard'],['B','Build'],['G','Council'],['O','Workshop']].filter(([k])=>g.hush.fresh(k)).map(([k,t])=>'<span><kbd>'+k+'</kbd> '+t+'</span>').join(''))
 const cargo=w.council&&(w.council.race||Object.values(w.council.ports).some(port=>port.cargo&&!port.cargo.ferry))
 let [name,desc,target,resource]=(w.lit||cargo)&&!w.raid?councilObjective(w,p):objective(w,p)
 if(resource)target=g.nodes.filter(n=>n.type===resource&&!w.felled[n.id]&&t.height(n.x,n.z)>n.y-1.1).sort((a,b)=>distance(p,a)-distance(p,b))[0]
 if(g.pin&&distance(p,g.pin)<3){note('Arrived  ·  '+g.pin.name);g.pin=null}
 if(g.pin&&!w.raid){name=g.pin.name;desc='Follow the diamond  ·  M to change course';target=g.pin}
 if(!g.pin&&!w.raid){
  const q=g.quests.guide()
  if(q){name=q.title;desc=q.text;target=q.target}
 }
 write('quest','<strong>'+name+'</strong>'+desc)
 {const e=$('coords');if(e.kw)e.innerHTML=e.kw=''}
 write('goods',stock(w.stock)+`<span title="Settlers online">${icon('people')}${g.players.length}</span>`)
 write('vitals',[['hp',p.hp],['food',p.food],...(g.breath<98?[['compass',g.breath]]:[])].map(([k,n])=>`<div class="stat">${icon(k)}<div class="track"><i style="width:${n}%"></i></div>${Math.ceil(n)}</div>`).join(''))
 write('bar',beltSlots(p))
 write('tool',p.guard?'Guard':toolLine(p))
 const fighting=['sword','bow'].includes(p.tool)&&w.enemies.some(e=>e.hp>0&&distance(e,p)<13)
 const node=!fighting&&aimNode(p,g.nodes,w,t)
 const log=!fighting&&aimLog(w,p,t)
 const ix=interact()
 let prompt=''
 if(ix)prompt='<kbd>E</kbd> '+ix[0]
 if(node&&!p.boat){
  const [text,key,total]=({pine:['Timber','axe',treeStrikes(node)],rock:['Ironstone','pick',rockStrikes(node)],berry:['Wild berries',p.tool,3]})[node.type]
  const progress=w.damage[node.id]||0
  prompt=text+' &nbsp; · &nbsp; '+(node.type==='berry'?'<kbd>E</kbd> Pick berries':p.tool===key?(node.type==='pine'?'Hold to chop':'Hold to mine'):reach(p,key))
  if(progress)prompt+='<div class="cutmeter"><i style="width:'+100*progress/total+'%"></i></div>'
 }
 if(!p.boat&&p.tool==='hammer'&&w.builds.some(b=>!b.done&&inside(b,p,3)))prompt='Hold to build'
 if(p.tool==='shovel'||p.tool==='drill'){
  const hit=digTarget(t,p,p.tool,g.stroke,g.width)
  if(hit)prompt='Hold to excavate'
  if(p.tool==='shovel'){
   const brush=brushAt(g.stroke,g.width)
   prompt='<kbd>R</kbd> '+brush.name+(brush.level?' to foot height':'')+' &nbsp; <kbd>[</kbd> '+(brush.r*2).toFixed(2)+' m <kbd>]</kbd>'
   if(hit||fillTarget(t,p,g.stroke,g.width))prompt+=pad.on?` &nbsp; ${cap('RT')} Dig &nbsp; ${cap('LT')} Fill (1 stone)`:' &nbsp; · &nbsp; Left dig &nbsp; · &nbsp; Right fill (1 stone)'
  }
 }
 if(log){
  prompt=w.time-log.at<settleTime?'Stand clear':p.tool==='axe'?('Fallen trunk  ·  Hold to split'+(log.hits?'  ·  1 / 2':'')):'Fallen trunk  ·  '+reach(p,'axe')
 }
 if(fighting)prompt=''
 if(p.boat&&skiffLanding(p))prompt='<kbd>E</kbd> '+(p.z<0&&w.guild&&w.time>=w.marketAt?'Step ashore to trade':'Step onto the jetty')
 if(ix&&!p.boat&&!fighting&&!['Launch skiff','Pick berries'].includes(ix[0]))prompt='<kbd>E</kbd> '+ix[0]
 if(!document.pointerLockElement&&!pad.on&&!grab)prompt='Click to look around &nbsp; · &nbsp; WASD move'
 g.ready=!!node||!!log||fighting
 $('reticle').classList.toggle('focus',!!node||!!log)
 if(g.swim)prompt=swimPrompt(g)
 {const hurt=g.party.near();if(hurt)prompt='<kbd>E</kbd> '+g.party.label(hurt)+g.party.meter()}
 write('prompt',prompt)
 const yaw=p.yaw*180/Math.PI
 const rel=a=>(((a-yaw+180)%360+360)%360-180)
 let marks=''
 for(let i=0;i<24;i++){
  const d=rel(i*15)
  if(Math.abs(d)>68)continue
  const value=i%3===0?['N','NE','E','SE','S','SW','W','NW'][i/3]:'·'
  marks+=`<span style="left:${50+d*.79}%">${value}</span>`
 }
 if(target){
  const d=distance(target,p),angle=rel(Math.atan2(target.x-p.x,p.z-target.z)*180/Math.PI)
  marks+=`<b style="left:${clamp(50+angle*.79,10,90)}%">◆</b>`
  const pt=view.project(target.x,(target.y??t.height(target.x,target.z))+(target.type==='pine'?2.6:1.8),target.z)
  const near=d<3.8
  // Not over the words that say where it leads.
  const hidden=near||pt.visible&&pt.x<innerWidth*.31&&pt.y<innerHeight*.2
  show('marker',!hidden)
  $('marker').style.left=(pt.visible?clamp(pt.x,30,innerWidth-30):angle<0?30:innerWidth-30)+'px'
  $('marker').style.top=(pt.visible?clamp(pt.y,70,innerHeight-135):innerHeight*.4)+'px'
  write('marker',Math.ceil(d)+' m')
 }else show('marker',false)
 write('heading',marks)
}
function tick(dt){
 if(g.navPaused)return
 g.clock+=dt
 if(g.night.on){g.aim=guard=mouseDown=g.dodgeKey=false;g.swing=0;if(g.walker)ocean.walk(still,dt);return}
 if(g.workshop.update(dt))return
 g.wounds.tick(dt)
 if(g.wounds.busy()){g.aim=guard=mouseDown=g.dodgeKey=false;g.p.guard=false;g.swing=0;return}
 if(detained()){
  holdTool(g.p,'hands');g.aim=guard=mouseDown=g.dodgeKey=false
  g.swing=0
 }
 if(g.angling.update(dt))return
 if(g.mode==='nav'||g.mode==='loading')return
 const c=pads.out
 if(!view)return
 const held=k=>keys.has(k)?1:0
 const input={fwd:held('KeyW')-held('KeyS')+(c.fwd||0),right:held('KeyD')-held('KeyA')+(c.right||0),run:c.run||held('ShiftLeft'),jump:c.jump||held('Space'),dive:c.dive||held('KeyX')}
 if(soar.on){
  if(g.mode==='fly'){turn((held('ArrowRight')-held('ArrowLeft'))*dt*2,(held('ArrowUp')-held('ArrowDown'))*dt*1.45);soar.step(input,dt,held)}
  return
 }
 if(g.mode==='play'){
  turn((held('ArrowRight')-held('ArrowLeft'))*dt*2,(held('ArrowUp')-held('ArrowDown'))*dt*1.45)
  g.p.guard=!g.swim&&!!(guard||c.guard)&&g.p.tool==='sword'
  g.aim=!g.swim&&!!(guard||c.guard)&&g.p.tool==='bow'
  if(g.swim)g.dodgeKey=false
  if(g.dodgeKey){
   g.dodgeKey=false
   pose();send('combat',{move:'dodge',fwd:input.fwd,right:input.right})
  }
  // Keep a held dive from swinging the moment the swimmer steps ashore.
  const use=mouseDown||input.dive||c.attack
  if(!use)g.waterHeld=false
  else if(g.swim)g.waterHeld=true
  if(use&&!g.waterHeld)attack()
  else if((guard||c.guard||held('KeyZ'))&&g.p.tool==='shovel')attack(true)
 }
 if(g.mode==='survey'){
  const s=g.survey
  s.bearing+=(held('KeyE')-held('KeyQ'))*dt*1.65
  const dx=Math.cos(s.bearing)*input.right-Math.sin(s.bearing)*input.fwd
  const dz=-Math.cos(s.bearing)*input.fwd-Math.sin(s.bearing)*input.right
  const q=g.walker
  s.x=clamp(s.x+dx*s.zoom*dt*.68,q?q.x-45:-65,q?q.x+45:65)
  s.z=clamp(s.z+dz*s.zoom*dt*.68,q?q.z-45:-65,q?q.z+45:65)
 }
 if(g.walker)ocean.walk(input,dt)
 else walk(g,input,dt)
 if(g.swing>0){g.swing+=dt/.55;if(g.swing>=1)g.swing=0}
 if(!g.walker&&g.clock-lastPose>.065){pose();lastPose=g.clock}
}
function paintWorld(dt){
 if(g.navPaused&&!veiled)return
 const late=view.renderer?.late
 if(late)late.on=true
 try{paintIt(dt)}finally{if(late)late.on=false}
}
function paintIt(dt){
 if(g.clean&&(g.angling.active||g.mode==='nav'&&ocean?.state()?.page!=='helm'))cleanView(false)
 if(ocean&&(g.walker||g.mode==='nav'))ocean.render(dt)
 else if(g.mode!=='loading')view.render?.(dt)
}
// A page that goes on below its frame says so by fading at the foot.
let lastFold=0
const fold=()=>{for(const e of document.querySelectorAll('.panel,.lb-list,.nv-overlay>div,.nv-yard aside section,.lr-split article'))e.classList.toggle('more',e.scrollHeight-e.clientHeight-e.scrollTop>10)}
const still={fwd:0,right:0,run:0,jump:0,dive:0}
let last=performance.now(),foes=0,mixTime=0,lastWorld=0
function frame(ms){
 // The next one is asked for first, so that nothing which goes wrong in this one
 // can be the last thing that ever happens.
 requestAnimationFrame(frame)
 const start=meter.active?performance.now():0,safe=g.safe
 const dt=clamp((ms-last)/1000,.001,.1);last=ms
 const n=Math.ceil(dt*60)
 safe('pad',()=>pads.update(dt))
 for(let i=0;i<n;i++)safe('step',()=>tick(dt/n))
 safe('night',()=>g.night.update(dt))
 if(view){
  if(!g.cards.shown&&(g.mode!=='dialog'||g.parley.busy||ms-lastWorld>85)){safe('world',()=>paintWorld(dt));lastWorld=ms}
  if(veiled)unveil(ms)
  if(g.survey?.due&&g.mode==='survey'&&!--g.survey.due)safe('plan',plan)
  if(g.mode==='dialog'&&menuPage==='pack')safe('pack',()=>drawInspection(g.clock))
  if(ms-lastHUD>48){safe('hud',hud);lastHUD=ms}
 }
 if(view&&!curtain){safe('places',()=>g.places.update());safe('oddments',()=>g.odd.update(dt));safe('ferry',()=>g.ferry.update());safe('steam',()=>g.steam.update(dt));safe('youngsters',()=>g.youngsters.update(dt));safe('dogs',()=>g.dogs.update(dt));safe('magpies',()=>g.magpies.update())}
 // Nobody is robbed or sunk while they read. With friends aboard the lake only
 // waits once everybody has a page open.
 const loading=g.mode==='loading'||curtain,reading=loading||!!view&&(g.mode==='dialog'&&!g.parley.busy&&!g.talking&&menuPage!=='cards'&&menuPage!=='lost'||g.mode==='nav'&&!!g.desk)
 if(view&&(reading!==g.reading||loading!==g.waiting)&&ws?.readyState===1){g.reading=reading;g.waiting=loading;send('still',{value:reading,loading})}
 if(view&&ms-foes>200){foes=ms;const q=g.walker||g.p;g.fight=g.mode==='play'&&rivals().some(e=>e.hp>0&&distance(e,q)<(e.target===g.p.id?22:11)&&Math.abs(e.y-q.y)<8)}
 safe('wounds',()=>g.wounds.update(dt));safe('party',()=>g.party.update(dt));safe('mirror',()=>g.mirror.update(dt,k=>keys.has(k)));safe('sunk',()=>g.sunk.update(dt))
 if(ms-lastFold>240&&(g.mode==='dialog'||g.mode==='nav')){lastFold=ms;fold()}
 safe('ledger',()=>ledger.update());safe('hush',()=>g.hush.update());safe('purse',()=>view&&g.purse.look())
 safe('mouths',()=>{g.mouths=sound.mouths();g.parley.tick(g.mouths)})
 // Whoever calls out in the street opens their mouth to do it.
 for(const m of g.mouths||[])if(m.at&&g.folk){let near,d=1.4;for(const b of g.folk){const r=Math.hypot(b.x-m.at.x,b.z-m.at.z);if(r<d){d=r;near=b}}near?.who.speak?.(m.v)}
 if(ms-mixTime>180){safe('mix',()=>sound.mix(view?g:null,ocean));mixTime=ms}
 if(meter.active&&view)meter.sample(g,view,ms,start)
}
requestAnimationFrame(frame)
window.advanceTime=ms=>{
 const n=Math.max(1,Math.ceil(ms/(1000/60)))
 for(let i=0;i<n;i++)tick(ms/n/1000)
 if(view){paintWorld(.016);hud()}
}
window.render_game_to_text=()=>{
 if(!view)return JSON.stringify({mode:g.mode,page:menuPage,error:serverError})
 const {p,w}=g
 return JSON.stringify({mode:g.mode,time:+(w.time||0).toFixed(2),soar:soar.on?{...soar.body,god:!!p.god}:undefined,swim:g.swimmer,salvage:w.salvage,quests:g.quests.state(),workshop:g.workshop.state(),cards:g.cards.state(),steam:g.steam.state(),boarding:g.boarders.state(),odd:g.odd.state(),fans:g.fans?.state(),thief:g.thief?.state(),skies:g.skies?.state(),steamer:g.steamer?.state(),hall:g.halls?.state()||undefined,race:g.races?.state(),butts:g.sight||g.butts?.busy()?g.butts.state():undefined,nav:g.mode==='nav'||g.navPaused?ocean?.state():undefined,travel:g.walker,flight:g.balloons?.ends()||undefined,district:g.p.district,watch:g.walker&&w.province?.justice?.guards?.map(b=>({x:b.x,z:b.z,kind:'guard',walk:b.walk,target:b.target||undefined})),crowd:g.towns?.count?{people:g.towns.count(),drawn:g.towns.throng.update.shown}:undefined,folk:g.folk?.map(b=>({x:b.x,z:b.z,kind:b.who.kind,act:b.who.act||undefined,fear:b.who.fear||undefined,as:b.who.as,down:b.who.down,felt:b.who.hurt,chat:b.who.chat?.turn})),heard:g.sound.lastSaid,outposts:w.province?.builds,earth:g.earth?.length,page:g.mode==='dialog'?menuPage:null,coordinates:'metres, y up, north -z, yaw 0 north increases clockwise',player:p,players:g.players.map(a=>a.name),stock:w.stock,objective:objective(w,p),found:w.found,waypoint:g.pin,logs:w.logs,damage:w.damage,guild:w.guild,waterway:w.route,trades:w.trades,raid:w.raid,enemies:g.walker?w.province.enemies:w.enemies,lit:w.lit,plans:w.builds,edits:cutIndex,stroke:strokes[g.stroke].name,diameter:brushAt(g.stroke,g.width).r*2,nearby:g.nodes.filter(n=>!w.felled[n.id]&&distance(n,p)<9),prompt:$('prompt').textContent,survey:g.mode==='survey'?g.survey:null})
}
async function start(code,meet=false){
 if(g.mode==='loading')return
 mode('loading');serverError='';sound.unlock()
 const token=localStorage.kwToken??=crypto.randomUUID()
 const socket=ws=new WebSocket(lakeAt)
 socket.onopen=()=>send('join',{name:localStorage.kwName||'Wayfarer',code,token,meet})
 const progress=text=>$('loadtext').textContent=text
 progress('Crossing the lake')
 const pending=[]
 async function onmessage(m){
  if(m.type==='error'){serverError=m.text;note(m.text);return}
  if(m.type==='welcome'&&view)return welcomeBack(m)
  if(m.type==='welcome'){
   // This is going to take a while, and a busy page does not answer. Say so.
   g.reading=g.waiting=true;send('still',{value:true,loading:true});g.release=m.release
   activeCode=lastCode=localStorage.kwLake=m.code
   localStorage.kwLakes=JSON.stringify({...JSON.parse(localStorage.kwLakes||'{}'),[m.code]:Date.now()})
   history.replaceState(null,'',location.pathname)
   g.earth=m.earth||[]
   g.t=new Terrain();g.nodes=resources(g.t)
   g.w=m.w;g.players=m.players;g.p={...m.players.find(p=>p.id===m.id),...m.lore};initKit(g.p)
   g.t.restore(m.edits)
   cutIndex=m.edits.length
   g.homeEdits=m.edits
   g.hearths=m.hearths||{}
   await warmStone()
   view=viewport(g);view.drawn=settings.quality
   // Of all the times the lake said how it was, only the last one still counts.
   const last=pending.findLast(m=>m.type==='state')
   for(const update of pending)if(update.type!=='state'||update===last)await onmessage(update)
   // The lake says where they are. Only the tests ask for another door.
   if(arrival==='yard'&&!code)await embark('yard')
   else if(g.p.travel)await embark('restore')
   else if(g.p.ship?.active||g.p.atYard)await embark()
   else{await prepareHome();mode('play')}
   // Nobody steps off a boat with an axe in the air.
   if(!code){if(arrival==='land'&&g.p.tool!=='hands')stow();landed=()=>sound.play('arrival')}
   if(!curtain){landed?.();landed=null}
   g.settled=true
   if(ws.readyState!==1)offline()
   return
  }
  if(!view){pending.push(m);return}
  if(m.type==='moved')g.moved=true
  if(m.type==='mending'){g.mending=true;note('A new version is on its way in. The lake stops for a few seconds, and nothing is lost.')}
  if(m.type==='expedition'){
   // Whoever is carried back to town wakes up with empty hands.
   if(m.fell){holdTool(g.p,'hands');g.aim=mouseDown=guard=false;g.swing=0}
   if(m.soared)soar.leave();if(m.ferried)g.ferry.arrived(m)
   // Off a steamer and back to one's own helm, without a yard in between.
   if(m.boarders&&!m.travel){const home=async()=>{g.boarders.moved(m);Object.assign(g.p,{travel:null,district:'',atYard:false});if(ocean)await ocean.open()};if(m.boarders.op==='thrown'&&g.walker&&g.mode==='play')g.wounds.begin(m,home);else await home()}
   else if(m.steam?.op==='sail'){Object.assign(g.p,{travel:null,district:'',atYard:false});if(ocean)await ocean.open()}
   else if(m.fell&&g.walker&&g.mode==='play')g.wounds.begin(m,()=>ocean?.position(m))
   else ocean?.position(m)
   if(m.steam)g.steam.moved(m)
   if(m.boarders&&m.travel)g.boarders.moved(m)
  }
  if(m.type==='rejoin')await rejoined(m)
  if(m.type==='lore')Object.assign(g.p,m.lore)
  if(m.type==='marble')g.youngsters.event(m)
  if(m.type==='fallen')g.party.event(m)
  if(m.type==='isle')g.isle?.event(m)
  if(m.type==='foundered')g.sunk.event(m)
  if(m.type==='magpie')g.magpies.event(m)
  if(m.type==='place'||m.type==='sight'||m.type==='creature')g.places.event(m)
  if(m.type==='site'){g.sites?.event(m);g.places.event(m)}
  if(['site','odd','fell','cooled'].includes(m.type))g.odd.event(m)
  if(['rumour','glimpse','spoils'].includes(m.type))g.places.event(m)
  if(m.type==='card'||m.type==='cards'||m.type==='cardsAsk')g.cards.event(m)
  if(m.type==='fan')g.fans?.event(m)
  if(m.type==='first')g.first.event(m)
  if(m.type==='thief')g.thief?.event(m)
  if(m.type==='race'||m.type==='raceGhost')g.races?.event(m)
  if(m.type==='butts')g.butts?.event(m)
  if(m.type==='sky')g.skies?.event(m)
  if(m.type==='echo')g.echoes?.event(m)
  if(m.type==='hold'){g.holds?.event(m);g.town.event(m)}
  if(m.type==='rest')g.night.event(m)
  if(m.type==='hailed')g.hail.event(m)
  if(m.type==='inn')m.op==='dog'?g.dogs.event(m):g.keeper.event(m)
  if(m.type==='hall')g.halls?.event(m)
  if(m.type==='phantom')g.steamer?.event(m)
  if(m.type==='steam')g.steam.event(m)
  if(m.type==='boarders')g.boarders.event(m)
  if(m.type==='tune'&&m.id===g.p.id)note('♪  '+tunes[m.n].name)
  if(m.type==='adrift'||m.type==='fished'||m.type==='map'||m.type==='hoard')g.drift?.event(m)
  if(m.type==='earth'&&m.index===g.earth.length+1){
   g.earth.push(m.e);ocean?.chart.apply(m.e)
   if(g.walker&&m.id!==g.p.id)sound.near(m.e.fill?'bank':'dig',m.e,g.walker)
  }
  if(m.type==='shoreHit'&&m.id&&m.id!==g.p.id&&!(g.clock-g.swings[m.id]<.3))g.swings[m.id]=g.clock
  if(m.type==='shoreHit'&&g.walker)sound.near(m.sound,m.at,g.walker)
  if(m.type==='move'){
   if(g.p.boat!==m.boat)g.vx=g.vy=g.vz=0
   Object.assign(g.p,{x:m.x,y:m.y,z:m.z,boat:m.boat})
  }
  if(m.type==='notice'){g.ferry.refused();
   if((m.text==='Move closer and face a resource'||m.text==='Aim at earth within reach')&&(mouseDown||keys.has('KeyX'))&&g.clock-(g.lastHint||0)<3)return
   if(m.text==='Move closer and face a resource'||m.text==='Aim at earth within reach')g.lastHint=g.clock
   note(m.text);sound.play(m.sound)
   if(m.sound==='victory'&&!g.navPaused&&!g.walker&&g.mode!=='nav'){
    menuPage='ending'
    modal('A free harbour',`<p>At twilight a light rises above the Narrows. The first ship answers with a bell. Then another.</p><p>The lords still hold the roads, but the guilds have a passage of their own. Open the council with G to found a fleet, earn allies and compete on the lake.</p><p>${g.w.builds.length} buildings &nbsp; · &nbsp; ${g.w.trades} trades &nbsp; · &nbsp; ${cutIndex} excavations</p>${btn('Keep building','resume','action')}`,'The West Reach   ·   Charter fulfilled')
   }
  }
  if(m.type==='relic'){g.pin=null;showRelic(landmark(m.id))}
  if(m.type==='swing')g.swings[m.id]=g.clock
  if(m.type==='struck')g.crowd?.struck(m)
  if(m.type==='cut'&&m.index===cutIndex+1){
   g.homeEdits.push(m.e);g.t.edit(m.e);view.cut?.(m.e);cutIndex=m.index
   if(!g.walker&&g.mode!=='nav')view.impact?.(m.e,m.e.fill?'clay':'metal')
   if(!g.walker&&g.mode!=='nav'&&m.id!==g.p.id)sound.near(m.e.fill?'bank':m.e.r>2?'rotary':'dig',m.e,g.p)
  }
  if(m.type==='combat'&&g.mode!=='nav'){
   if(m.shore&&g.walker)ocean?.battle.event(m)
   if(!m.shore&&!g.walker)view.combat?.event(m)
  }
  if(m.type==='impact'&&!g.walker&&g.mode!=='nav'&&distance(g.p,m.pos)<20){
   if(m.pos.hp==null)view.impact?.(m.pos,m.sound)
   sound.near(m.sound,m.pos,g.p)
  }
  if(m.type==='state'){
   g.line.hear(m.w.time);g.w=m.w;g.players=m.players
   const p=m.players.find(x=>x.id===g.p.id)
   if(!p)return
   if(p.hp<g.p.hp)pad.rumble(.9,.6,230)
   const {x,y,z,yaw,pitch,tool,guard,depth,swim}=g.p
   const lead=p.mate&&m.players.find(o=>o.id===p.mate)
   Object.assign(g.p,p,{x,y,z,yaw,pitch,tool,guard,depth,swim,mate:p.mate,race:lead?lead.race:p.race,down:p.down,lifting:p.lifting,doing:p.doing});g.night.hear(p,m.w)
  }
 }
 hear=line=>{
  line.onmessage=event=>onmessage(JSON.parse(event.data)).catch(e=>{
   console.error(e);serverError='Could not prepare the world. '+e.message
   line.close();note(serverError)
  })
  // While the world is still going up there is nothing to interrupt. Whoever
  // builds it looks at the line when they have finished.
  line.onclose=()=>{if(line!==ws)return;if(g.settled)offline();else if(!view){home();note(serverError||'Connection lost. Try again.')}}
 }
 hear(socket)
}
// The line dropped and the page did not. Pick it up again and go on from where
// the lake says everybody is. Only a new version needs a new page.
async function pickUp(){
 const r=await fetch('/health',{cache:'no-store'}).catch(()=>null)
 if(!r?.ok)return false
 if(!g.settled||g.release!==r.headers.get('x-kingswake')){comeBack();return true}
 const line=new WebSocket(lakeAt)
 return new Promise(done=>{
  const late=setTimeout(()=>{line.close();done(false)},8000)
  line.onclose=()=>{clearTimeout(late);done(false)}
  line.onopen=()=>{
   clearTimeout(late);ws=line;hear(line);g.reading=g.waiting=null
   send('join',{name:localStorage.kwName||'Wayfarer',code:activeCode,token:localStorage.kwToken});done(true)
  }
 })
}
async function welcomeBack(m){
 // Somebody dug while we were away, or this is not who we were: start afresh.
 if(m.id!==g.p.id||m.release!==g.release||m.edits.length!==cutIndex||(m.earth||[]).length!==g.earth.length)return comeBack()
 if(soar.on)soar.leave()
 const q={...m.players.find(p=>p.id===m.id),...m.lore}
 for(const k in g.p)if(!(k in q))delete g.p[k]
 Object.assign(g.p,q);initKit(g.p);g.w=m.w;g.players=m.players;g.hearths=m.hearths||{}
 menuPage='';mode('loading')
 if(q.travel){g.walker=null;ocean.position(g.p)}else await embark()
 note('Back on the lake')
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
 g.navPaused=false
 ocean?.disconnect()
 menuPage='lost'
 if(g.moved)return modal('Open in another tab',`<p>This voyage has been opened somewhere else in the same browser.</p>${btn('Play here instead','back-now','action')}`)
 const mending=g.mending;g.mending=false
 modal(mending?'A new version is going in':'The line dropped',`<p>Your voyage is saved. ${mending?'This takes about ten seconds, and':'As soon as the lake answers'} you will be back where you were.</p>${btn('Try now','back-now','action')+btn('Leave','exit')}`)
 const listen=async()=>{
  if(menuPage!=='lost'||await pickUp())return
  setTimeout(listen,2000)
 }
 setTimeout(listen,mending?3000:700)
}

