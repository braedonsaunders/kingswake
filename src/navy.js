import {maxHealth} from '../shared/growth.js'
import {cutAt,cuts} from '../shared/cuts.js'
import {prizeOffer,shipParts,ownsPart,chaseHint,prizeShot} from '../shared/seaPrizes.js'
import {gigNear,searchAdvice} from '../shared/tradeGoods.js'
import {iceLanding} from '../shared/navy.js'
import {boatOffer} from './jolly.js'
import {battleOffer} from '../shared/clanWars.js'
import {powderLearned} from '../shared/shipTrades.js'
import {signals,flagDyes} from '../shared/officers.js'
import {holdFor} from './pad.js'
import {ours} from '../shared/clans.js'
import {stoppedByChain,checkedAtWarren} from '../shared/sluice.js'
import {skipper} from '../shared/seaTalk.js'
import {alongsidePost} from '../shared/rovers.js'
import {followHull} from './followHull.js'
import {privateIce} from './iceHulls.js'
import {barriers,fend} from '../shared/fending.js'
import {hints} from './controlHints.js'
import {ownsRail,railReady} from '../shared/railFishing.js'
import {throughIce,slowed} from '../shared/iceHull.js'
import {helmPrompt,looking,combatWatch,passageHints,rowCloser,bendHint,clearRigging} from './helmUse.js'
import {chartControls,mark,sameMark} from './waypoint.js'
import {besideMark,chartKeys} from './chartCard.js'
import {walkingDeck} from './crewDeck.js'
import {battery,gunEye} from '../shared/crewDeck.js'
import {duties,dutyOf} from '../shared/stations.js'
import {carried,nearby as containers} from '../shared/goods.js'
import {pad,strike,cap} from './pad.js'
import {wheel as spokes} from './padWheel.js'
import * as T from 'three'
import './navy.css'
import {
 sinkingTime,ammo,hulls,builder,brakeCue,grapple,clashTime,beach,bearing,boardable,clamp,damp,design,drive,fitKey,loadTime,maxDock,nearest,offset,orders,orderInfo,
 pi,range,sailing,solution,specs,tiedToPort,traverse,windAt,wrap
} from '../shared/navy.js'
import {district} from '../shared/streets.js'
import {harbour,harbours,mooring,dockTarget} from '../shared/harbours.js'
import {pose as piloted,canvasOf,free,berthed,lasts,end as pilotEnd} from '../shared/pilotage.js'
import {dispose,slip,yardBerth} from './boatwright.js'
import {spars} from '../shared/hullDeck.js'
import {signal} from './shipSignals.js'
import {buildShip,lookout} from './shipwright.js'
import {ship as shipCompany} from './dress.js'
import {lakeBattle,sinkingHulls} from './navyEffects.js'
import {surveyCourse} from './chartCourse.js'
import {approach,chartInfo,pinCourse,plotting,depthAt,heading,mapTools} from './navyChart.js'
import {makeMarines} from './marines.js'
import {shipWorkshop} from './cabinUse.js'
import {shipRoom} from '../shared/shipRooms.js'
import {helmOf,shipmates,canTakeHelm,whereabouts,apart} from '../shared/crewmates.js'
import {prizeUI,boarding,chartUI,guestUI,guide,helmLine,helmUI,hudUI,wheelUI,stationUI,yardUI,yardStock,changed,pinTabs,invoice,launch} from './navyUI.js'
import {lead,sight,targetAt,showPins} from './navySight.js'
import {bankFor,gunsight} from './navyGuns.js'

const pointer=e=>({x:e.clientX,y:e.clientY})
const centre=()=>({x:innerWidth/2,y:innerHeight/2})
const menu=mode=>!['helm','yard','board'].includes(mode)
// From nothing to all of it, between two moments.
const cycle=(list,id)=>list[(list.indexOf(id)+1)%list.length]

export function makeNavy(scene,g,chart,{send,note,ashore,wave,pause}){
 const ui=document.createElement('div')
 ui.id='navy';ui.hidden=true;document.body.append(ui)
 const fx=lakeBattle(scene,g),marks=fx.marks,marines=makeMarines(g,scene)
 fx.group.visible=false
 g.waterColumn=fx.splash
 const map=mapTools(chart)
 const prepareChart=s=>map.prepare(s,g.p.race,g.options?.quality==='low')
 if(g.p.ship?.active)prepareChart(g.p.ship)
 const guns=gunsight(scene,chart,wave)
 const head=new T.Vector3(),deckAt=new T.Vector3(),from3=new T.Vector3(),turn3=new T.Quaternion()
 const keys=new Set()
 const get=id=>ui.querySelector('#nv-'+id)
 const set=(id,html)=>{const el=get(id);if(el&&el.last!==html){el.innerHTML=html;el.last=html}}
 const ship=()=>g.p.ship
 // Aboard a friend's ship one of you has the wheel, and the other everything else.
 const mine=()=>helmOf(g.players,ship())===g.p.id,name=id=>g.players.find(p=>p.id===id)?.name||'Somebody'
 const wheelwork=new Set(['passage','pilot','anchor','hunt','tow','follow','trim','canvas'])
 let told=0,offered='',leaving=0,losing=false
 const friends=()=>g.p.mate?[]:g.players.filter(o=>o.id!==g.p.id&&!o.mate&&whereabouts(o)).map(o=>({id:o.id,name:o.name,ship:o.ship.name}))
 function notMine(op){
  if(!wheelwork.has(op)||mine()||op==='trim'&&ship().stations?.trim===g.p.id)return false
  if(clock>told){told=clock+2.5;const at=helmOf(g.players,ship()),o=g.players.find(p=>p.id===at);note((o&&canTakeHelm(o)?o.name+' has the helm':'Nobody has the helm')+'  ·  '+(pad.on?(ours(ship().id,g.p)?'Take':'Ask for')+' it on the wheel':(ownsRail(g.p)?'Shift K ':'K ')+(ours(ship().id,g.p)?'takes it':'asks for it')))}
  return true
 }
 const sound=(key,amount=.85)=>g.sound?.play(key,amount)
 const act=(op,data={})=>(op==='fire'||op==='anchor')&&quiet()?null:send('navy',{op,rev:ship().rev,...data})
 const deck=walkingDeck(g,act)
 const port=id=>chart.ports.find(q=>q.id===id)||harbour(g.w.province,id)
 const havens=()=>[...chart.ports,...harbours(g.w.province)]
 const sites=()=>g.w.province?.builds||[]
 // The pilot needs the water off the quay, not a course to a speaker inland.
 const goal=()=>{
  const to=ship().bill?.to||g.p.bale?.to
  if(to)return port(to)
  const key=g.jobs?.guide()?.spot.personKey
  if(key?.startsWith('town.'))return port(key.split('.')[1])
 }
 let rigPitch=0
 let enabled=false,page='',events,draft,tab,departure,angle,tilt,zoom,wantedAngle,wantedTilt,wantedZoom,inspect,travel,drag
 let camera,mouse,focus,manual=0,clock=0,opened=0,locked=0,selected=null,nextHud=0,lastFrame,confirm=false
 let version,active,owner,boardKey,prizeSeen,prizeAnswer,interact,slipway,local,viewYaw=0,snap=true,staged,stagedUntil=0,throttle=0,lastHelm='',holdFire=false
 let aim=null,queued=false,suspended=false,nextReef=0,nextTrim=0,routePreview=[],hover,planOrigin
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const steady=()=>reduce.matches||g.options?.steadyDeck
 let volley,anchorDown,checkAt=-10,checkSpeed=0
 let sheer=0,own=null,burst=false,punch=0,calm=0,held=false,fromShore=0,lastYaw=null,winded=0
 let sailFov=60,pins=false,lock='',viewHeight=0,viewAlong=0,aside=0,lastTurn=0,counter
 function frameYard(i){
  inspect=i
  ;[wantedAngle,wantedTilt,wantedZoom]=[[2.41,.22,1],[1.3,.81,.59],[.42,.19,.79],[2.22,.52,.64],[1.67,.18,.72]][i]
 }
 function paint(){
  const s=ship()
  const scroll=ui.querySelector('aside section')?.scrollTop||0
  const focused=document.activeElement?.dataset.nav
  ui.className=page==='yard'?'':'nv-sailing'+(losing?' nv-lost':'')
  let html=''
  if(page==='yard'){
   lock=tiedToPort(g.p)
   if(lock)departure=s.port
   offered=friends().map(q=>q.id+q.ship).join()
   html=g.p.mate?guestUI(s,g.players.find(p=>p.id===g.p.mate),port(s.port)):yardUI({p:g.p,friends:friends(),s,d:draft,tab,port:departure,ports:havens(),chart,stock:yardStockFor(g.p),pins,lock,ws:g.w.workshop,autoRefill:g.p.autoRefill!==false,refillBuy:!!(g.p.refillBuy??s.refill)})
  }else if(page==='map')html=chartUI(s,aimed(),goal(),sites().length,g.book.tally)
  else if(page==='guide')html=guide(s,confirm)
  else if(page==='prize')html=prizeUI(s.prizeChoice)
  else if(page==='orders')html=wheelUI(s,!mine(),g.p,g.w)
  else if(page==='jobs')html=stationUI(s,g.p.id)
  else if(page==='board')html=boarding(s,g.w.fleet.enemies.find(e=>e.id===s.board.enemy),g.w.time,tight(),overThere())
  else html=helmUI()
  ui.innerHTML=html
  if(page==='map'){
   get('selection').innerHTML=chartInfo(s,aimed(),chart,routePreview,g.p);keysNow=''
   const canvas=get('map');chartControls(canvas,map,pickMap)
   canvas.chartKeys=()=>{
    if(pad.hit(3)){handle('book/'+g.book.tab);return true}
    if(pad.hit(2)){handle(range(ship(),map.map)*map.map.scale<4&&map.map.zoom>1.05?'resetmap':'focus');return true}
    return false
   }
  }
  // The aboard view and a guest's berth have no fittings list.
  const list=page==='yard'&&ui.querySelector('aside section')
  if(list)list.scrollTop=scroll
  if(focused)ui.querySelector('[data-nav="'+CSS.escape(focused)+'"]')?.focus({preventScroll:true})
  nextHud=0
 }
 function show(mode){
  keys.clear();drag=chartMove=null;burst=false;lower();page=mode;confirm=false;g.desk=menu(mode)
  paint()
  if(mode==='helm')grip()
  else if(document.pointerLockElement){calm=performance.now()+500;document.exitPointerLock()}
 }
 // At the helm the mouse is the captain's eye, as it is on foot.
 function grip(){
  if(page!=='helm'||!enabled||suspended||pad.on||document.pointerLockElement)return
  try{document.querySelector('#game canvas')?.requestPointerLock()?.catch(()=>{})}catch{}
 }
 function reset(){
  const s=ship();own=null
  // A new connection can start on the same deck with the same step
  // number. Take the view and the first step from where we rejoined.
  deck.sync(false);bridge=null
  active=s.active;owner=s.id;version=s.rev;opened=clock;snap=true;mouse=centre();selected=null
  anchorDown=s.anchor;checkAt=-10
  travel=0;manual=0;locked=0;volley=null;focus=null;interact=null;helmOffer=null;staged=null;pins=false
  if(active){
   wantedAngle=.2;wantedTilt=.24;wantedZoom=1
  }else{
   draft=design(s);departure=s.port;tab=s.total?'hull':'aboard';frameYard(0)
  }
  angle=wantedAngle;tilt=wantedTilt;zoom=wantedZoom
  show(active?'helm':'yard')
 }
 const board=port=>send('expedition',{op:'board',rev:ship().rev,port})
 function handle(command){
  const [op,k,v]=command.split('/'),s=ship()
  if(notMine(op)||s.active&&s.lost&&op!=='pause')return
  if(s.pilotage&&(op==='passage'||s.pilotage.kind==='in'&&['plot','follow','clear','pilot'].includes(op))){
   const message=s.pilotage.kind==='off'?'Finish casting off first.':'Coming alongside. Return to the helm to finish docking.'
   if(page==='map')get('route-error').textContent=message
   else note(message)
   return
  }
  switch(op){
   case 'fly':{const to=page==='map'&&selected;g.soar.start().then(()=>{if(to&&g.soar.on)g.soar.go(to)});return}
   case 'ashore':ashore?.(s.port);return
   case 'tab':
    tab=k;paint();ui.querySelector('aside section').scrollTop=0;sound('page');return
   case 'pins':
    pins=!pins;paint();sound('page')
    if(pins)frameYard(0)
    return
   case 'pin':{
    tab=pinTabs[k];pins=false
    frameYard(({rig:0,hold:1,stern:2,deck:3,battery:4,frame:4})[k])
    paint()
    const section=ui.querySelector('aside section'),heading=get('part-'+k)
    section.scrollTop+=heading.getBoundingClientRect().top-section.getBoundingClientRect().top-6
    sound('wood')
    return
   }
   case 'shelf':
    return g.aside(()=>g.counter.open(()=>yardStock(ship(),draft,tab,k,yardStockFor(g.p).gold,g.w.workshop,g.p.jobs,i=>{
     if(i.id.startsWith('shot/'))handle(i.id)
     else{g.counter.close();handle('fit/'+i.id)}
    })))
   case 'fit':
    if(k==='hull'){
     const stored=v===s.hull?s:s.plans?.[v]||{fit:{paint:builder(v,port(s.port)||{})}}
     draft={hull:v,powder:powderLearned(g.w.workshop),fit:{...draft.fit,...stored?.fit},name:v===s.hull?s.name:stored?.name||hulls[v].name}
    }else draft.fit[k]=v
    paint()
    sound('wood');return
   case 'rune':act('rune',{key:k,uid:s.uid});return
   case 'rebuild':act('refit',{design:draft,rebuild:true});return
   case 'apply':act('refit',{design:draft});return
   case 'reset':draft=design(s);paint();return
   case 'exchange':act('exchange');return
   case 'shot':act('shot',{kind:k});sound('cargo');return
   case 'refill':act('refill');return
   case 'autoRefill':act('autoRefill');return
   case 'charter':
    if(changed(s,draft))return note('Fit your changes or discard them before loading')
    departure=s.port;act('charter',{port:k});return
   case 'release':act('release');return
   case 'camera':frameYard(+k);if(pins){pins=false;paint()}return
   case 'depart':
    if(g.p.mate)return board(s.port)
    if(changed(s,draft)){
     // One button: she is fitted out, and then we go aboard.
     act('refit',{design:draft});leaving=clock+3;return
    }
    board(departure)
    return
   case 'jobs':show('jobs');return
   case 'duty':if(deck.job)press(deck.job==='mend'?'KeyR':'Space');return
   case 'work':deck.use();return
   case 'station':if(deck.pos)deck.flush(angle);act('station',{job:k});show('helm');return
   case 'winter':
    // Orders pause the captain. End that pause on the wire ahead of
    // the order, without waiting for the next frame to notice.
    show('helm')
    send('still',{value:false})
    if(k==='land')putIn()
    else send('winter',{op:k})
    return
   case 'crewBook':g.aside(()=>{g.navPaused=true;g.fleet.crew()});return
   case 'decide':if(s.prizeChoice)show('prize');return
   case 'prize':
    if(s.prizeChoice)act('prize',{serial:s.prizeChoice.serial,choice:k})
    return
   case 'back':show('helm');return
   case 'rescue':confirm=true;paint();return
   case 'tow':act('tow');return
   case 'map':
    if(page==='map')return show('helm')
    routePreview=[];hover=null;planOrigin=null;selected=s.route.at(-1)||null
    if(g.p.waypoint){const q=g.p.waypoint;selected={...q,dry:!chart.water(q.x,q.z)};preview(s)}
    // Opens on the ship. In a race, on the course.
    map.center(g.p.race?null:s,g.p.race);show('map');sound('page');return
   case 'guide':case 'orders':show(page===op?'helm':op);sound('page');return
   case 'plot':case 'follow':
    if(selected&&planOrigin){
     if(planOrigin.pending){
      planOrigin.command=op
      get('route-error').textContent='Plotting course…'
      return
     }
     const from=courseStart(s)
     const route=range(planOrigin,from)>42?map.route(from,selected):routePreview
     if(op==='follow'&&!route.length){
      get('route-error').textContent='No open channel from here. Move into deeper water or choose another point.'
      return
     }
     act('route',{route:route.length?route:[{x:selected.x,z:selected.z}]})
    }
    if(op==='follow'&&(!s.pilot||planOrigin))act('pilot')
    show('helm');return
   case 'focus':map.center(s);return
   case 'objective':if(goal())selectPoint(goal());return
   case 'outpost':{
    const list=sites()
    const i=list.findIndex(b=>b.id===(selected?.site?.id??g.shorePin))
    const site=list[i<0?0:selected?.site?(i+1)%list.length:i]
    if(site)selectPoint({site})
    return
   }
   case 'resetmap':map.center();return
   case 'zoomin':case 'zoomout':{const c=get('map');map.zoom(c.clientWidth/2,c.clientHeight/2,op==='zoomin'?1.7:1/1.7);return}
   case 'clear':
    mark(g,null);selected=hover=planOrigin=null;routePreview=[]
    act('route',{route:[]});show('helm');return
   case 'use':{
    const s=local||ship(),now=interaction(s,nearest(s,havens()))
    g.pressed(now?.text)
    if(now?.op==='dock')return act('dock',{port:now.id})
    if(!now&&rowingHint)return
    if(!now){
     const dock=dockTarget(chart,s,havens())
     return note(dock?dock.near?'Take the helm to dock.':'Move within '+maxDock+' m of '+dock.port.name+' or its chart marker.':'Nothing within reach.')
    }
    if(now.op==='boardWait')return note(now.reason||now.text)
    const cleared=now.op==='board'&&helmOffer?.op==='boardWait'&&helmOffer.id===now.id
    if(!cleared&&(!helmOffer||now.op!==helmOffer.op||now.id!==helmOffer.id))return note('The target changed. Try again.')
    if(now.go)return now.go()
    if(now.op==='pursue'||now.op==='snatch'||now.op==='unlock')return act(now.op,{id:now.id})
    if(now.op==='post'||now.op==='war')return act(now.op,{id:now.id})
    if(now.op==='land')putIn()
    else if(now.op==='chased')note('They would follow you up the beach. Outrun them, sink them, or make for a harbour: its guns will see them off')
    else if(now.op==='piloted')act('canvas',{sail:2})
    else if(now.op==='near')note('A little closer  ·  Within '+grapple+' m the hooks will reach')
    else if(now.op==='board'||now.op==='loot')act(now.op,{id:now.id})
    else if(now.op)act(now.op)
    return
   }
   case 'fire':fire(k);return
   case 'runCargo':act('runCargo',{action:k});show('helm');return
   case 'ensign':act('ensign',{flag:k==='down'?'':k});show('helm');return
   case 'ammo':act('ammo',{ammo:k});if(page!=='helm')show('helm');sound('haul');return
   case 'fitting':act('fitting',{key:k});show('helm');return
   case 'order':act('order',{order:k});show('helm');note(orders[k]+'  ·  '+orderInfo[k]);return
   case 'fight':
    counter={choice:+k,key:boardKey}
    for(const b of ui.querySelectorAll('.nv-clash [data-nav^="fight"]'))b.classList.toggle('nv-chosen',b.dataset.nav===command)
    return
   case 'storm':if(tight())send('boarders',{op:'storm'});else note('Wait until the lines are tight');return
   case 'marines':if(ship().board?.how!=='marines')act('marines');return
   case 'cut':act('cut');return
   case 'wheel':if(shipmates(g).length)act('wheel');return
   case 'leave':send('mate',{op:'leave'});return
   case 'mate':send('mate',{op:'join',id:+k});return
   case 'cargo':{
    const hold=containers(g.w,g.p).find(o=>o.at==='hold')
    if(!hold)return note('Only the captain can open this hold.')
    return g.aside(()=>{g.navPaused=true;g.inventory.open(hold)})
   }
   case 'hunt':act('challenge');return
   case 'book':{const {x,z,zoom}=map.map,view=page==='map'?{x,z,zoom}:null;g.aside(()=>{g.navPaused=true;g.openBook(k,view)});return}
   case 'anchor':staged=0;act('anchor');return
   case 'passage':case 'pilot':case 'repair':case 'stern':case 'brace':act(op);return
   case 'pause':
    if(!pause)return show('guide')
    g.aside(pause)
    return
   case 'look':
    lower()
    travel=(travel+1)%3;manual=0;locked=0;wantedAngle=travel===0?.2:0
    wantedTilt=[.24,.13,.79][travel];wantedZoom=[1,1,1.54][travel];snap=true
    return
   case 'lock':
    locked=locked?0:nearby()?.id||0
    if(aim&&locked){const e=enemies().find(q=>q.id===locked);aim.wanted=bearing(local,e);aim.range=range(local,e)}
    manual=0;volley=null
    return
  }
 }
 function pickMap(x,y){
  const q=map.target(x,y),old=g.p.waypoint
  if(map.marked(x,y,old)||sameMark(q,old)){
   mark(g,null);selected=planOrigin=hover=null;routePreview=[];paint();return
  }
  mark(g,q)
  const port=map.named(x,y)?.port
  selectPoint(q.site?{site:q.site}:!q.track&&port||{...q,dry:!chart.water(q.x,q.z)},false)
 }
 // The distance can arrive after the player has picked a different
 // harbour. Update the card in place so the chart stays under the hand.
 // Both captains can have the chart up, which pauses the lake. Give
 // the pilot the course now, beginning at the end of the cast-off.
 const courseStart=s=>s.pilotage?.kind==='off'?{...s,...pilotEnd(s.pilotage)}:s
 function preview(s){
  s=courseStart(s)
  const origin=planOrigin={x:s.x,z:s.z}
  routePreview=[]
  if(!selected||selected.dry)return
  if(!chart.paper?.course||chart.paper.failed){routePreview=map.route(s,selected);return}
  origin.pending=true
  surveyCourse(chart,s,selected,false).then(path=>{
   if(planOrigin!==origin||page!=='map'||!enabled)return
   origin.pending=false
   routePreview=path
   get('selection').innerHTML=chartInfo(ship(),selected,chart,routePreview,g.p)
   get('card').cardSize=null
   if(origin.command){
    get('route-error').textContent=''
    if(g.mode==='nav')handle(origin.command)
   }
  })
 }
 function selectPoint(q,center=true){
  const s=ship()
  hover=null
  if(q?.site){
   const landing=approach(chart,q.site,courseStart(s))
   if(!landing){get('route-error').textContent='No open channel from here. Try a nearby bay.';return}
   g.shorePin=q.site.id
   selected=landing.point;routePreview=landing.route;planOrigin={x:s.x,z:s.z}
   if(center)map.center(q.site)
  }else{
   selected=q
   if(!q)note('Choose a point on water, a port or an outpost')
   preview(s)
   if(center&&q?.id)map.center()
  }
  paint()
 }
 const enemies=()=>g.w.fleet.enemies.filter(e=>e.hp>0)
 const nearby=()=>nearest(ship(),enemies())
 // What the card on the chart is about: the point picked out, or the end of the course.
 const aimed=()=>selected||ship().route.at(-1)||null
 let keysNow=''
 function chartCard(canvas){
  const q=aimed(),card=get('card');canvas.told=false
  if(q&&besideMark(card,canvas,map.map,q,{left:86,right:14,top:14,bottom:62},true))canvas.told=sameMark(q,g.p.waypoint);else card.classList.toggle('away',true)
  const here=pad.on&&!canvas.buttons&&map.marked(map.map.width/2,map.map.height/2,g.p.waypoint),now=[pad.on,!!canvas.buttons,here].join()
  if(now===keysNow)return;keysNow=now
  get('keys').innerHTML=chartKeys(!pad.on?[['','<i>Click</i> Set or clear waypoint'],['','<i>Drag</i> Move'],['','<i>Scroll</i> Zoom'],['M','Close']]:canvas.buttons?[['A','Choose'],['LS','Back to map'],['LB RB','Next port'],['B','Close']]:[['A',here?'Clear waypoint':'Set waypoint'],['LS','Move'],['LT RT','Zoom'],['X','My ship'],['LB RB','Next port'],['Pad','Course'],['Y','Collections'],['B','Close']])
 }
 function recenter(){
  lower();locked=0;manual=0;volley=null;drag=null
  wantedAngle=travel===0?.2:0
  wantedTilt=[.24,.13,.79][travel]
 }
 function raise(source){
  if(page!=='helm'||aim||!local||suspended||hulls[ship().hull].oared)return
  // Whoever is near the middle of the view is who the captain means.
  const near=q=>Math.abs(wrap(bearing(local,q)-viewYaw)),ships=[...enemies(),...[g.monsters?.head()].filter(Boolean)]
  const ahead=ships.filter(q=>near(q)<.3&&range(local,q)<460).sort((a,b)=>near(a)-near(b))[0]
  const e=ships.find(q=>q.id===locked)||ahead||(!steady()&&clock>manual&&!drag&&
   nearest(local,ships.filter(q=>!q.quiet&&range(local,q)<265&&Math.abs(Math.sin(bearing(local,q)-local.yaw))>.8)))
  const yaw=e?bearing(local,e):viewYaw
  if(camera&&!steady()&&travel===0)bridge={t:clock,at:camera.position.clone(),rot:camera.quaternion.clone(),fov:camera.fov}
  aim={source,yaw:viewYaw,wanted:yaw,range:e?range(local,e):120,zoom:1,close:1}
  drag=null;focus=null;nextHud=0
  ui.classList.add('nv-aim')
 }
 // Bring the mark close, or let it go again.
 function nearer(on=!aim?.near){if(aim){aim.near=on;pad.rumble(0,.18,40)}}
 function lower(){
  // Lowering the glass leaves the captain looking the same way.
  if(aim&&local){
   if(camera&&!steady()&&travel===0)bridge={t:clock,at:camera.position.clone(),rot:camera.quaternion.clone(),fov:camera.fov}
   wantedAngle=angle=wrap(aim.yaw-local.yaw);manual=clock+4;volley=null
  }
  aim=null;focus=null;queued=holdFire=false;nextHud=0
  ui.classList.remove('nv-aim')
 }
 function swivel(dx,dy){
  if(!dx&&!dy)return
  aim.wanted+=dx
  locked=0;aim.free=clock+.55
  aim.range=clamp(aim.range*Math.exp(-dy),14,380)
 }
 function trigger(){
  if(!aim||page!=='helm')return
  queued=true;holdFire=true
 }
 function fire(bank,aimPoint=false){
  const s=ship()
  if(hulls[s.hull].oared)return note('No siege mounts on this boat.')
  if(battery(deck.job)&&bank!==deck.job)return
  if(s.ready[bank]>g.w.time||s.brace>7)return
  let target,challenge
  if(aimPoint){
   if(!aim||!focus?.showArc||focus.bank!==bank)return
   target=focus.target
   if(focus.pick?.hunt==='assize')challenge=focus.pick.id
  }else{
   const inArc=e=>{
    const a=solution(s,bank,e)
    return Math.abs(a.angle)<traverse(bank)&&range(s,e)<=a.max
   }
   const bird=bank==='deck'&&specs(s).deck==='bolt'&&g.w.province?.enemies?.find(e=>e.shadow?.key==='S:'+s.id&&e.hp>0&&inArc(e))
   if(bird)return act('fire',{bank,target:{x:bird.x,z:bird.z}})
   const list=enemies().filter(inArc)
   const exposed=prizeShot(g.w.fleet,s,g.w.time)
   const best=list.find(e=>e.id===locked)||(exposed&&inArc(exposed)?exposed:nearest(s,list))
   if(!best){const t=g.monsters?.target(bank,inArc);if(t)target={x:t.x,z:t.z}}
   if(best&&!best.hull)return act('fire',{bank,target:{x:best.x,z:best.z}})
   if(best){
    if(bank!=='deck'&&!aim&&!drag&&clock>manual&&!locked&&!steady())volley={id:best.id,until:clock+3.5}
    if(best.hunt==='assize'&&locked===best.id)challenge=best.id
    target=lead(s,best,bank)
    if(!inArc(target))target={x:best.x,z:best.z}
   }
  }
  act('fire',{bank,target,challenge});punch=bank==='deck'?.45:1;pad.rumble(bank==='deck'?.55:1,.6,bank==='deck'?160:330)
 }
 const quiet=()=>g.clock<deaf||!!g.wounds?.busy?.()
 let dispatch
 function flags(source){
  const s=local||ship(),mine=g.w.province.berths.filter(o=>o.escort===g.p.id)
  if(!mine.length)return note('Choose a captain in Fleet on the pause page.')
  const ray=camera.getWorldDirection(new T.Vector3())
  const aimed=list=>{
   let best=.14,found
   for(const o of list){
    if(o.id>0&&!o.active||o.hp<=0||range(o,s)>550)continue
    const q=new T.Vector3(o.x,specs(o).L*.25,o.z).project(camera)
    const d=Math.hypot(q.x*camera.aspect,q.y)
    if(q.z<1&&q.z>0&&d<best){best=d;found=o}
   }
   return found
  }
  const one=aimed(mine),foe=aimed(enemies())||enemies().find(e=>e.id===locked)
  const d=clamp(camera.position.y/Math.max(.02,-ray.y),18,400)
  const point=camera.position.clone().addScaledVector(ray,d)
  const mark=!one&&!foe&&range(s,point)>specs(s).L+8&&ray.y<-.015&&chart.water(point.x,point.z)
  const target=foe?.name||(mark?'Ahead · '+Math.round(range(s,point))+' m':'')
  const label=(one?.name||'All ships')+(target?'  ·  '+target:'')
  dispatch={source,uid:one?.uid,target:foe?.id,x:mark?point.x:undefined,z:mark?point.z:undefined,dx:0,dy:0}
  spokes.show(signals.map((name,i)=>({name,note:label,flag:true,icon:'<svg style="color:'+flagDyes[i]+'" viewBox="0 0 32 28"><path d="M4 27V2"/><path style="fill:currentColor" d="M5 3Q13 0 18 4T30 4L26 11L30 18Q23 21 18 18T5 17Z"/></svg>'})))
 }
 function hoist(q){
  const order=dispatch
  dispatch=null
  if(q&&order){
   const {uid,target,x,z}=order
   send('fleet',{op:'signal',signal:q.name,uid,target,...(q.name==='Follow'||q.name==='Retreat'?{}:{x,z})})
  }
 }
 function press(code){
  if(quiet()&&code!=='Escape')return
  const s=ship()
  if(page==='yard'){
   if(code==='KeyE'||code==='Hold')return handle('cargo')
   if(code==='KeyN'||code==='Escape')handle('ashore')
   if(code==='Enter'&&!ui.contains(document.activeElement))handle('depart')
   return
  }
  // Watched often enough: the rest of it can be left out.
  if(losing&&['Space','Enter','KeyE'].includes(code))return send('navy',{op:'under'})
  if(losing&&!['Escape','KeyV'].includes(code))return
  const number=/^Digit[1-4]$/.test(code)?Number(code.slice(-1)):0
  if(page==='board'){
   if(s.board?.how==='marines'&&!s.board.clear){if(number&&number<4)handle('fight/'+(number-1));else if(code==='KeyE')handle('storm')}
   else if(code==='KeyE'||code==='Space'||code==='Enter')return handle('storm')
   else if(code==='KeyQ')return handle('marines')
   if(code==='Escape')handle('cut')
   return
  }
  if(page==='jobs'&&/^Digit[1-7]$/.test(code))return handle('station/'+Object.keys(duties)[Number(code.at(-1))-1])
  if((page==='orders'||page==='prize')&&(code==='ArrowUp'||code==='ArrowDown')){
   const list=[...ui.querySelectorAll('button[data-nav]:enabled')]
   if(!list.length)return
   const i=list.indexOf(document.activeElement)
   list[i<0?0:(i+(code==='ArrowDown'?1:-1)+list.length)%list.length].focus()
   return
  }
  if(page==='orders'&&mine()&&ship().id===g.p.id&&(code==='Digit5'||code==='Digit6')){
   const end=code==='Digit5'?'bow':'stern'
   const part=ship().relics?.[end]||Object.keys(shipParts).find(k=>shipParts[k].end===end&&ownsPart(g.p,k))
   if(part)return handle('fitting/'+part)
  }
  if(number&&(page==='helm'||page==='orders'))return handle('ammo/'+Object.keys(ammo)[number-1])
  if(menu(page)){
   if(['Escape','KeyM','KeyN','KeyH','Tab'].includes(code))handle('back')
   return
  }
  if(code==='Backslash'&&!aim&&!g.scope.on)return flags('keys')
  if(code==='KeyK'&&ownsRail(g.p)&&!keys.has('ShiftLeft')&&!keys.has('ShiftRight')){
   if(deck.job)return note('Leave your station before fishing.')
   if(deck.pos)deck.flush(angle)
   blur();locked=0;turning={helm:0,oars:0}
   if(g.scope.on)g.scope.set(false)
   return g.angling.enter(viewYaw)
  }
  if(!deck.pos&&mine()&&code==='KeyE'&&!aim&&!g.scope.on&&!keys.has('ShiftLeft')&&!keys.has('ShiftRight'))return send('cabin',{op:'walk'})
  if(deck.pos&&!g.scope.on){
   if(g.fit.on&&g.fit.key(code,keys.has('ShiftLeft')||keys.has('ShiftRight')))return
   if(!deck.job&&['KeyB','KeyO'].includes(code)&&shipRoom(s,deck.pos)){deck.flush(angle);return code==='KeyB'?g.fit.begin():shipWorkshop(g,deck.pos)}
   if(code==='Space'&&deck.job==='trim')return act('trim',{value:sailing(s,g.w.time).wanted})
   if(code==='Space'&&deck.job==='watch')return act('sound')
   if(code==='Space'&&!deck.job){return deck.jump()}
   if(code==='KeyE'){if(!deck.use())note('Stand near a station and look at it. C lists all jobs.');return}
   if(code==='KeyW'||code==='KeyS')return
   if(code==='Escape'&&deck.job)return deck.use()
   if(code==='Space'&&battery(deck.job))return trigger()
  }
  if(code==='KeyL')return g.aside(()=>{g.navPaused=true;g.quests.open()})
  if(code==='KeyJ')return g.aside(()=>{g.navPaused=true;g.openBook()})
  if(code==='KeyO'){if(!g.hail?.hail(g.hail.near(looking(local||s,camera,chart,viewYaw))))note('Look at a boat within 36 m.');return}
  if(code==='KeyT'&&!enemies().some(e=>range(s,e)<900)){g.helm.view=viewYaw;return g.scope.key(true)}
  if(g.scope.on&&code==='KeyE'){const n=g.scope.mark();if(n){note('Pinned  ·  '+n);return}}
  if(code==='Hold'||code==='KeyE'&&!aim&&!enemies().some(e=>range(s,e)<900))return handle('cargo')
  if(code==='KeyG')return raise('keyboard')
  if(code==='KeyY'||code==='Home')return recenter()
  const bindings={Escape:'pause',KeyH:'guide',KeyM:'map',KeyN:'passage',KeyV:'look',KeyP:'pilot',KeyF:'use',Space:'anchor',Tab:'orders',KeyR:'repair',KeyT:'lock',KeyB:'brace',KeyZ:'stern',KeyI:'hunt',KeyK:'wheel',Helm:'wheel',KeyE:'fire/right',KeyQ:'fire/left',KeyX:'fire/deck'}
  if(bindings[code])return handle(bindings[code])
  if(code==='KeyC')return handle(mine()?'order/'+cycle(Object.keys(orders),s.order):'jobs')
  if(code==='KeyW'||code==='KeyS'){
   if(notMine('canvas'))return
   staged=clamp((stagedUntil>clock?staged:s.sail)+(code==='KeyW'?1:-1),0,3)
   stagedUntil=clock+.25;nextReef=clock+.48;act('canvas',{sail:staged});sound('canvas',.6)
  }
  if(code==='KeyU'&&hulls[s.hull].airship&&mine()&&!deck.pos)return act('ballast')
  if(code==='BracketLeft'||code==='BracketRight'||code==='KeyU'){
   if(notMine('trim'))return
   const value=code==='KeyU'?null:sailing(s,g.w.time).trim+(code==='BracketLeft'?-5:5)
   nextTrim=clock+.13;act('trim',{value})
  }
 }
 function down(e){
  if(e.ctrlKey||e.metaKey||e.altKey)return
  if(e.code==='Tab'&&['yard','map','guide','board'].includes(page))return
  if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT'){
   if(e.code==='Enter'||e.code==='Escape'){e.target.blur();e.preventDefault()}
   return
  }
  if(e.code==='Enter'&&e.target.tagName==='BUTTON')return
  e.preventDefault()
  if(dispatch){
   if(e.code==='Escape'){spokes.shut();dispatch=null}
   else if(/^Digit[1-6]$/.test(e.code))spokes.pick(+e.code.slice(-1)-1)
   return
  }
  if(!e.repeat){keys.add(e.code);if(aim&&e.code.startsWith('Shift'))nearer();else press(e.code)}
 }
 function startDrag(e){
  if(g.angling.rail)return
  mouse=pointer(e)
  if(quiet()&&page!=='yard')return
  if(g.fit.on){if(e.target.closest?.('#planner button'))return;e.preventDefault();grip();if(e.button===0)g.fit.click();return}
  if(aim&&e.button===0){e.preventDefault();trigger();return}
  if(e.target.closest('button,input,select,aside,.nv-bill'))return
  if(e.button===0&&g.monsters?.ready()){e.preventDefault();grip();g.monsters.swing();return}
  if(page==='helm'&&e.pointerType===undefined){
   e.preventDefault()
   grip()
   if(e.button===2)raise('mouse')
   else if(e.button===1)recenter()
   return
  }
  if(page==='helm'&&(e.button!==0||aim))return
  const plotting=e.target===get('map')
  if(plotting||page==='yard'||page==='helm'){
   chartMove=null
   drag={...mouse,plotting,moved:0,button:e.button}
   if(page==='helm'){
    e.preventDefault()
    wantedAngle=angle;wantedTilt=tilt;manual=clock+2.6;locked=0
   }
  }
 }
 // The first click after coming back only takes hold of the mouse.
 let deaf=0,chartMove
 function move(e){
  if(g.angling.rail)return
  const last=mouse
  mouse=pointer(e)
  const mx=e.movementX??mouse.x-last.x,my=e.movementY??mouse.y-last.y
  if(dispatch){
   const d=dispatch
   d.dx+=mx;d.dy+=my
   if(Math.hypot(d.dx,d.dy)>16)spokes.pick((Math.round(Math.atan2(d.dx,-d.dy)*3/pi)+6)%6)
   return
  }
  const sensitivity=(g.options?.sensitivity||100)/100,flip=g.options?.invert?-1:1
  if(aim){
   if(aim.source==='mouse'&&!(e.buttons&2)){lower();return}
   if(aim.source!=='pad'){
    const scale=.0019*sensitivity*aim.zoom*aim.close
    swivel(mx*scale,my*scale*2.6*flip)
   }
   return
  }
  if(page==='map'){
   chartMove=mouse;return
  }
  if(page==='helm'&&!drag&&e.pointerType===undefined){
   if(g.scope.on||!mx&&!my)return
   wantedAngle+=mx*.0021*sensitivity;wantedTilt=clamp(wantedTilt+my*.0017*sensitivity*flip,travel===1?(deck.pos?-1.35:-.5):-.02,1.31)
   manual=clock+(nearby()&&range(ship(),nearby())<520?9:3.4);locked=0
   return
  }
  if(!drag)return
  const dx=mouse.x-drag.x,dy=mouse.y-drag.y
  drag.moved+=Math.hypot(dx,dy)
  if(!drag.plotting){
   const scale=.005*sensitivity
   wantedAngle+=dx*scale*(page==='yard'?-1:1)
   wantedTilt=clamp(wantedTilt+dy*scale*flip,travel===1?-.5:.035,1.31)
   manual=clock+2.6
  }
  Object.assign(drag,mouse)
 }
 function trackChart(){
  if(!chartMove)return
  hover=chartMove;chartMove=null
  if(!drag?.plotting)return
  const dx=hover.x-drag.x,dy=hover.y-drag.y
  drag.moved+=Math.hypot(dx,dy);map.pan(dx,dy);Object.assign(drag,hover)
 }
 function endDrag(e){
  if(page==='map')trackChart()
  if(e.button===2&&aim?.source==='mouse')lower()
  if(e.button===0)holdFire=false
  if(!drag||drag.button!==e.button)return
  if(drag.plotting&&drag.moved<5&&get('map')){
   const p=get('map').getBoundingClientRect()
   if(e.button)g.company.mark(map.at(e.clientX-p.left,e.clientY-p.top));else
   pickMap(e.clientX-p.left,e.clientY-p.top)
  }
  drag=null
 }
 function wheel(e){
  if(g.fit.on){e.preventDefault();if(clock>spun){spun=clock+.12;g.fit.wheel(e.deltaY)}return}
  if(aim){
   // On past the end of the wheel's own reach is the close view.
   if(e.deltaY<0&&aim.zoom<.64&&aim.near!==true)nearer(true);else if(e.deltaY>0&&aim.near)nearer(false);else aim.zoom=clamp(aim.zoom*Math.exp(e.deltaY*.001),.62,1.16)
   e.preventDefault();return
  }
  if(e.target.closest('aside,.nv-guide,.nv-wheel'))return
  if(page==='map'){
   trackChart()
   map.zoom(e.clientX,e.clientY,Math.exp(-clamp(e.deltaY,-300,300)*.002))
  }else if(!menu(page)){
   wantedZoom=clamp(wantedZoom*Math.exp(e.deltaY*.001),page==='yard'?.38:.49,2.48)
  }
  e.preventDefault()
 }
 function change(e){
  if(e.target===get('port'))departure=e.target.value
 }
 function editName(e){
  if(e.target===get('name')){
   draft.name=e.target.value.trim()
   set('invoice',invoice(ship(),draft,yardStockFor(g.p),g.w.workshop,port(departure),g.p.jobs))
   set('launch',launch(ship(),draft,departure,havens(),lock,(g.p.fleetFund||g.p).gold,g.w.workshop,g.p.jobs,g.p.goods))
  }
 }
 let spun=0
 function blur(){if(dispatch){spokes.shut();dispatch=null}g.fit.end();keys.clear();burst=false;lower();drag=null;if(ship()?.active)act('helm',{helm:0,oars:0})}
 function open(){
  if(enabled)return
  enabled=true;suspended=false
  // Whatever the hands were still doing on her deck is not an order to the guns.
  deaf=g.clock+1.1;keys.clear()
  listen()
  reset()
 }
 function unpause(guide){
  if(!enabled||!suspended)return
  suspended=false
  act('pause',{value:false})
  listen()
  if(guide)show('guide');else grip()
  nextHud=0
 }
 function listen(){
  events=new AbortController();held=false;fromShore=performance.now()+1500
  ui.hidden=false;fx.group.visible=true
  const on=(target,k,fn)=>target.addEventListener(k,fn,{signal:events.signal,passive:false})
  // A landing can have a pending asynchronous pointer-lock request when N is pressed.
  const release=()=>{if(document.pointerLockElement)document.exitPointerLock()}
  on(document,'pointerlockchange',()=>{
   // Letting go of the mouse is a pause, if it was the helm that had hold of it.
   if(document.pointerLockElement){if(page!=='helm')release();else held=true;return}
   const mine=held;held=false
   if(page!=='helm'||!enabled||suspended)return
   // The hands were still leaving the last thing. Take hold again.
   if(performance.now()<fromShore)return setTimeout(grip,60)
   if(mine&&performance.now()>calm)handle('pause')
  })
  if(page!=='helm')release()
  on(window,'keydown',down);on(window,'keyup',e=>{keys.delete(e.code);if(dispatch?.source==='keys'&&e.code==='Backslash')hoist(spokes.finish());if(e.code==='KeyT')g.scope.key(false);if(e.code==='KeyG'&&aim?.source==='keyboard')lower();if(e.code==='Space')holdFire=false});on(window,'blur',blur)
  // Pointer events only report the first press and last release of a
  // mouse chord. Individual button events keep aim and trigger independent.
  on(window,'mousedown',startDrag);on(window,'mousemove',move);on(window,'mouseup',endDrag)
  on(window,'pointercancel',blur)
  for(const [k,fn] of [['pointerdown',startDrag],['pointermove',move],['pointerup',endDrag]])
   on(window,k,e=>{if(e.pointerType!=='mouse')fn(e)})
  on(window,'dragstart',e=>e.preventDefault())
  on(window,'wheel',wheel);on(window,'contextmenu',e=>e.preventDefault())
  on(ui,'change',change);on(ui,'input',editName)
  on(ui,'click',e=>{
   const item=e.target.closest('[data-nav]')
   if(item&&!item.disabled)handle(item.dataset.nav)
  })
 }
 function close(keep){
  if(!enabled)return
  if(g.angling.rail)g.angling.exit()
  if(camera?.view?.enabled)camera.clearViewOffset()
  blur();enabled=false;events.abort()
  ui.hidden=true;ui.replaceChildren();fx.group.visible=false;guns.hide();aim=null
  for(const [id,m] of marks)if(!keep?.(id,m.model,m.q))m.model.dispose()
  marks.clear()
  if(hawser){hawser.material.dispose();dispose(hawser);hawser=null}
  if(slipway){dispose(slipway);slipway=null}
 }
 // The same helm from a controller. Pages with buttons on them are driven
 // from the outside, like every other page in the game.
 function hands(dt){
  if(aim?.source==='pad'&&(!pad.on||!pad.down(6)))lower()
  if(dispatch?.source==='pad'){
   const q=spokes.drive(11)
   if(!spokes.open)hoist(q)
   return {}
  }
  if(!pad.on||spokes.open)return {}
  const {L,R}=pad,flip=g.options?.invert?-1:1,quick=(g.options?.padSpeed??100)/100,glass=g.scope.on
  if(page==='yard'){
   if(R.d){wantedAngle+=R.x*dt*2.6*quick;wantedTilt=clamp(wantedTilt+R.y*dt*1.6,.05,1.21)}
   const z=pad.value(6)-pad.value(7);if(Math.abs(z)>.08)wantedZoom=clamp(wantedZoom*Math.exp(z*dt*1.5),.38,2.48)
   return {}
  }
  if(page==='map'){
   const turn=(pad.hit(5)?1:0)-(pad.hit(4)?1:0)
   if(turn){
    const i=chart.ports.findIndex(q=>q.id===selected?.id)
    selected=chart.ports[(Math.max(i,turn<0?0:-1)+turn+chart.ports.length)%chart.ports.length]
    if(map.map.zoom>1.05)Object.assign(map.map,{x:selected.x,z:selected.z})
    preview(ship());paint();pad.rumble(0,.2,40)
   }
   return {}
  }
  if(page!=='helm')return {}
  if(g.fit.on)g.padFit()
  if(pad.hit(0))press('Space')
  if(pad.hit(1))glass?g.scope.set(false):deck.job?deck.use():press('KeyB')
  if(pad.hit(2)){
   if(glass)press('KeyE')
   // What the prompt offers comes first. With nothing on offer it lets go of the wheel.
   else if(deck.pos||!aim&&!helmOffer?.op)press('KeyE')
   else press('KeyF')
  }
  if(pad.hit(4)&&!battery(deck.job))glass?g.scope.zoom(-1):press('KeyQ')
  if(pad.hit(5)&&!battery(deck.job))glass?g.scope.zoom(1):handle('fire/right')
  if(pad.hit('book')){g.aside(()=>{g.navPaused=true;g.inventory.open()});return {}}
  if(!glass&&!aim&&pad.held(11)>=holdFor){pad.take(11);flags('pad');return {}}
  if(pad.tap(11))glass?g.scope.set(false):press('KeyT')
  if(pad.tap(3))strike('KeyY')
  if(pad.hit(9)){if(glass)g.scope.set(false);else{press('Escape');return {}}}
  if(!glass&&pad.hit(6))raise('pad')
  if(pad.hit(7))aim?trigger():g.monsters?.ready()?g.monsters.swing():press('KeyX')
  if((aim?.source==='pad'||aim?.source==='post')&&!pad.down(7))holdFire=false
  const across=(pad.hit(15)?1:0)-(pad.hit(14)?1:0)
  if(aim){
   if(across){const list=Object.keys(ammo);handle('ammo/'+list[(list.indexOf(ship().ammo)+across+list.length)%list.length])}
   const z=(pad.down(13)?1:0)-(pad.down(12)?1:0);if(z)aim.zoom=clamp(aim.zoom*Math.exp(z*dt*1.4),.62,1.16)
   if(pad.hit(10))nearer()
  }else{
   if(across)press(across<0?'KeyM':'KeyR')
   for(const [i,code]of [[12,'KeyW'],[13,'KeyS']]){
    if(ship().stations?.trim===g.p.id&&!mine()){
     if(pad.hit(i)||pad.down(i)&&clock>nextTrim)press(i===12?'BracketRight':'BracketLeft')
    }else if(pad.hit(i))press(code)
    else if(pad.down(i)&&clock>nextReef)press(code)
   }
  }
  if(!aim&&glass)g.scope.look(R.x*dt*1.5*quick,R.y*dt*flip*quick)
  else if(aim)swivel(R.x*dt*1.9*aim.zoom*aim.close*quick,R.y*flip*dt*2.8*(.4+.6*aim.close))
  else if(R.d){locked=0;wantedAngle+=R.x*dt*2.5*quick;wantedTilt=clamp(wantedTilt+R.y*flip*dt*1.6,travel===1?(deck.pos?-1.35:-.5):.05,1.21);manual=clock+2.6}
  // Rowing takes a clear push. Nobody wants to row because they turned.
  // Forward and back are W and S. Only when there is no more sail to set, or none
  // left to take in, do the oars come out. Nobody wants to row because they turned.
  const way=Math.abs(L.y)>.62&&Math.abs(L.y)>Math.abs(L.x)?Math.sign(-L.y):0,s=ship()
  // Keep the stick on the oars until it comes back to centre.
  if(!way)approachOars=false
  if(way>0&&!deck.pos&&mine()&&(approachOars||rowingHint&&!s.sail)){
   approachOars=true
   return {x:L.x,z:L.y,oars:1}
  }
  if(way&&!deck.pos&&mine()&&clock>nextReef&&(way>0?s.sail<3:s.sail>0)&&!(s.pilotage)){press(way>0?'KeyW':'KeyS');row=0}
  else if(!way)row=1
  // Once she goes astern she keeps on, however hard over the stick is as well.
  astern=!deck.pos&&!s.sail&&(astern?L.y>.25:way<0&&(row||clock>nextReef+.35))
  return {x:L.x,z:L.y,oars:astern?-1:way>0&&s.sail>2?1:0}
 }
 const glass=()=>g.scope.on
 let row=1,astern=false,rodWasOut=false
 let turning={helm:0,oars:0}
 function controls(dt){
  // A page on top of the helm has the buttons to itself.
  if(!enabled||!active||suspended)return
  const p=hands(dt)
  const val=k=>Number(keys.has(k))
  const own=mine()
  const helm=own&&page==='helm'?clamp(val('KeyD')-val('KeyA')+(p.x||0),-1,1):0
  // With nothing left to take in, S goes on into backing her.
  const back=val('KeyS')&&!deck.pos&&!ship().sail&&clock>nextReef+.15&&ship().stations?.trim!==g.p.id
  const oars=own&&page==='helm'?clamp(val('ArrowUp')-val('ArrowDown')-(back?1:0)+(p.oars||0),-1,1):0
  // With a gun laid, the same finger brings the mark close instead.
  burst=own&&page==='helm'&&!glass()&&!!(!aim&&(val('ShiftLeft')||val('ShiftRight'))||pad.on&&!aim&&pad.down(10))
  turning={helm,oars}
  const sig=helm+'/'+oars+'/'+burst
  if(deck.pos&&page==='helm'&&!aim&&!glass()&&!spokes.open){
   deck.move(val('KeyD')-val('KeyA')+(p.x||0),val('KeyS')-val('KeyW')+(p.z||0),
    val('ShiftLeft')||val('ShiftRight')||pad.on&&pad.down(10),angle,dt,-tilt)
  }
  if(own&&(clock>throttle||sig!==lastHelm)){
   act('helm',{helm,oars,burst});throttle=clock+.22;lastHelm=sig
  }
  if(page!=='helm')return
  if(own&&clock>nextReef){
   if(val('KeyW')&&ship().sail<3)press('KeyW')
   else if(val('KeyS')&&ship().sail>0)press('KeyS')
  }
  if((own||ship().stations?.trim===g.p.id)&&clock>nextTrim){
   if(val('BracketLeft'))press('BracketLeft')
   else if(val('BracketRight'))press('BracketRight')
  }
  const turn=val('ArrowRight')-val('ArrowLeft')
  if(aim){
   swivel(turn*dt*1.9,0)
  }else if(turn){wantedAngle+=turn*dt*2.3;manual=clock+2.6;locked=0}
 }
 // A ship that has been taken is worth more than its timber. A few hands go across,
 // the sails come down, and she is away to the nearest harbour under new management.
 function prizes(ships,local,dt){
  const out=[]
  for(const [k,m] of marks){
   if(k>=0||!m.q||ships.some(q=>q.id===k))continue
   if(!m.away){if(m.gone||!(g.w.fleet?.events||[]).some(e=>e.id===k&&e.kind==='prize'))continue;m.away=.001;const b=wrap(bearing(local,m)-m.yaw);m.off=b<0?-1:1;m.q={...m.q,hp:m.q.hp||60,rig:Math.max(70,m.q.rig||0),board:null,anchor:false,lost:false,speed:0,turn:0,sway:0,oars:0,brace:0}}
   m.away+=dt
   const t=m.away-3,q=m.q,far=range(camera.position,m)
   if(m.away>150||far>1300){m.away=-1;continue}
   const go=clamp(t/16,0,1),side=clamp(m.away/4,0,1)*(1-clamp((range(local,m)-30)/30,0,1))
   q.speed=damp(q.speed,9.5*go,.4,dt);q.turn=damp(q.turn,m.off*.034*clamp(t/5,0,1)*(1-clamp((t-26)/8,0,1)),1.2,dt);q.canvas=clamp((t+1.5)/7,0,1);q.sail=q.canvas>.2?2:0
   m.yaw=wrap(m.yaw+q.turn*dt);const to=offset({x:m.x,z:m.z,yaw:m.yaw},m.off*side*1.5*dt,-q.speed*dt)
   if(g.shore?.height&&g.shore.height(to.x+Math.sin(m.yaw)*24,to.z-Math.cos(m.yaw)*24)>-2){m.yaw+=m.off*dt*.25}
   m.x=to.x;m.z=to.z;Object.assign(q,{x:m.x,z:m.z,yaw:m.yaw,heel:0,rudder:q.turn*4})
   m.model.update(q,g.clock,dt,wave,null,false,g.day,g.w.time);out.push(q)
  }
  return out
 }
 // The fine helm model uses different materials than a ship seen from shore.
 // Build it at idle. Three skips hidden roots during compileAsync, but
 // even an empty compile replaces the Low world pass's depth attachment
 // with that of the temporary target, which is disposed before idle draws.
 function preload(){
  const s=ship()
  if(marks.has(s.id))return
  const start=performance.now(),m=buildShip(s,true,g.lamps,()=>performance.measure('ship.model',{start}))
  m.root.visible=false;m.root.matrixWorldAutoUpdate=false
  scene.add(m.root)
  marks.set(s.id,{model:m,key:fitKey(s)+'*',x:s.x,z:s.z,yaw:s.yaw})
  if(!window.requestIdleCallback)map.survey()
 }
 function position(q,dt,main=false){
  if(dt>.0999)dt=whole
  let mark=marks.get(q.id),key=fitKey(q)+(main?'*':'')
  if(mark?.key!==key){
   mark?.model.dispose()
   const m=g.boarders?.give(q.id)||buildShip(q,main,g.lamps)
   scene.add(m.root);mark={model:m,key,x:q.x,z:q.z,yaw:q.yaw}
   marks.set(q.id,mark)
  }
  mark.model.root.visible=true;mark.model.root.matrixWorldAutoUpdate=true
  if(q.lost){if(main)own=null;return q}
  // Leaving a pier or coming in to one, she is wherever the plan says by now.
  if(q.pilotage){
   const now=g.w.time,to=piloted(q.pilotage,now),near=range(mark,to)<6,k=near?1-Math.exp(-dt*9):1
   mark.x+=(to.x-mark.x)*k;mark.z+=(to.z-mark.z)*k;mark.yaw+=wrap(to.yaw-mark.yaw)*k
   Object.assign(mark,{rudder:clamp(to.turn*3,-1,1),canvas:canvasOf(q.pilotage,now,to),heel:0,turn:to.turn});if(main)own=null
   return {...q,x:mark.x,z:mark.z,yaw:mark.yaw,speed:to.speed,sway:to.sway,turn:to.turn,canvas:mark.canvas,rudder:mark.rudder,heel:0}
  }
  const jump=q.yard||snap||range(mark,q)>(main&&own?150:Math.max(q.warp*6,40))
  const alpha=jump?1:1-Math.exp(-dt*(main?14:11))
  // A hull keeps her way. She runs on at the speed last reported for as long as
  // the news is late, and what that got wrong is made up a little at a time.
  const lag=jump?0:g.line.lag(),rate=q.warp*(q.board||q.yard||q.anchor&&Math.abs(q.speed)<.05?0:1)
  const head={...q,yaw:q.yaw+q.turn*lag*.5},aim=offset(head,q.sway*rate*lag,-q.speed*rate*lag)
  // Her own captain does not wait for the lake to answer. The same sums the
  // server does are done here at once, and its word quietly corrects them.
  if(main&&mine()&&!(q.boundUntil>g.w.time)&&q.active&&!q.ballast&&!q.mast&&!jump&&!q.board&&!q.passage&&!q.pilot&&!q.approach&&!q.aground&&q.warp<1.02){
   own??={yaw:mark.yaw,speed:q.speed,sway:q.sway,turn:q.turn,rudder:q.rudder,canvas:q.canvas,heel:q.heel}
   const h=specs(q),sim={...q,...own,x:mark.x,z:mark.z,sail:stagedUntil>clock?staged:q.sail,oars:turning.oars,burst:q.burst||burst&&q.breath>.3&&q.sail>0&&!q.anchor}
   // However long the last picture took, she sailed all of it.
   const flow=sailing(sim,g.w.time,h),parts=Math.max(1,Math.ceil(dt/.1));let to,ice
   for(let i=0;i<parts;i++){
    const yaw=sim.yaw
    to=drive(sim,h,flow,turning.helm,dt/parts)
    if(q.lift||q.ballast){Object.assign(sim,to);continue}
    if(stoppedByChain(g.w.province,sim,to,h)||checkedAtWarren(g.p,sim,to,h)){to.x=sim.x;to.z=sim.z;sim.speed=sim.sway=0;break}
    ice=!(q.cutUntil>g.w.time)&&throughIce(chart,h,{x:sim.x,z:sim.z,yaw},{x:to.x,z:to.z,yaw:sim.yaw})
    if(ice){Object.assign(to,{x:ice.x,z:ice.z});grinding(ice,sim.speed);sim.yaw=ice.yaw;sim.speed=slowed(sim.speed,ice.top,dt/parts);sim.sway*=.8;if(ice.stop){sim.turn*=.7;break}}
    if(i<parts-1)Object.assign(sim,{x:to.x,z:to.z})
   }
   if(!q.lift&&!q.ballast&&!ice?.stop){
    // The same fenders the server has out, so that she leans on a pier here in
    // the moment that she touches it.
    const at={x:to.x,z:to.z,yaw:sim.yaw,speed:sim.speed,sway:sim.sway,turn:sim.turn},met=fend(nearShore(q,h),at,h)
    if(met){Object.assign(to,{x:at.x,z:at.z});for(const k of ['yaw','speed','sway','turn'])sim[k]=at[k];sim.heel+=clamp((met.nx*Math.cos(sim.yaw)+met.nz*Math.sin(sim.yaw))*met.hard*.035,-.12,.12);rubbing(met)}
   }
   for(const k in own)own[k]=sim[k]
   mark.x=to.x;mark.z=to.z
   // While nothing is heard there is nothing to be corrected by, and the first
   // word after a silence is taken up gently.
   const doubt=1-clamp((g.line.silent-.35)*2,0,1);if(doubt<.5)unheard=clock
   const off=range(aim,mark),calm=clock-unheard<4,pull=1-Math.exp(-dt*doubt*(1.5+(calm?0:clamp((off-7)*.35,0,7)))),trust=1-Math.exp(-dt*doubt*(!calm&&Math.abs(q.speed-own.speed)>5?7:.8))
   mark.x+=(aim.x-mark.x)*pull;mark.z+=(aim.z-mark.z)*pull
   own.yaw+=wrap(q.yaw+q.turn*lag-own.yaw)*(1-Math.exp(-dt*doubt*(1.1+(calm?0:clamp((Math.abs(wrap(q.yaw-own.yaw))-.3)*9,0,6)))))
   for(const k of ['speed','sway','turn'])own[k]+=(q[k]-own[k])*trust
   mark.yaw=own.yaw
   for(const k of ['rudder','canvas','heel','turn'])mark[k]=own[k]
   return {...q,...own,x:mark.x,z:mark.z}
  }
  if(main)own=null
  followHull(mark,q,aim,rate,lag,dt,jump)
  for(const key of ['rudder','canvas','heel','turn']){
   if(jump||mark[key]==null)mark[key]=q[key]
   else mark[key]+=(q[key]-mark[key])*alpha
  }
  return {...q,x:mark.x,z:mark.z,yaw:mark.yaw,rudder:mark.rudder,canvas:mark.canvas,heel:mark.heel,turn:mark.turn}
 }
 let shoreline=[],surveyed=-9,rubbed=-9,unheard=-9
 const nearShore=(q,h)=>{if(clock-surveyed>.2){surveyed=clock;const v=g.w.province;shoreline=barriers(chart,q,h.L/2+12,v.builds,(v.berths||[]).filter(o=>!o.active&&!o.eta&&o.hp>0&&o.id!==q.id&&!v.damageAtSea?.['m'+o.id]?.sunk).map(o=>({...specs(o),x:o.x,z:o.z,yaw:o.yaw})))}return shoreline}
 // Wood on wood, as loud as it was hard, and a shove in the back.
 function rubbing(met){
  if(met.hard<.25||clock-rubbed<(met.hard>1.4?.5:1.6))return
  rubbed=clock;g.sound.play('wood',clamp(.16+met.hard*.17,.2,.95));pad.rumble(clamp(met.hard*.14,0,.8),.2,160)
 }
 // Ice along the planks: a low grinding while it gives, and a knock when it does not.
 let ground=-9
 function grinding(ice,speed){
  const hard=Math.abs(speed)
  if(hard<.25||clock-ground<(ice.stop?1.9:.75))return
  ground=clock;g.sound.play(ice.stop?'wood':'dig',clamp((ice.stop?.3:.16)+hard*.09,.16,.85));if(ice.stop)g.sound.play('dig',.5)
  pad.rumble(clamp(.12+hard*.07,0,.7),.25,ice.stop?200:120)
 }
 // The widest gap between her masts, a little aft of midships for choice.
 const gap=h=>{let best=.2,most=-9;for(let z=-.3;z<=.36;z+=.03){const n=Math.min(...h.masts.map(m=>Math.abs(m[0]-z)),.32)-Math.abs(z-.16)*.3;if(n>most){most=n;best=z}}return best}
 // Over the shoulder of the bank that bears: the rail and its guns below, the
 // water they reach ahead. The bearing is held in the world, so she can be
 // turned underneath it.
 function sightCamera(s,h,dt){
  if(camera.view?.enabled)camera.clearViewOffset()
  // The sight stays with whoever it is on while both hulls move.
  const pick=!(aim.free>clock)&&focus?.pick&&enemies().find(q=>q.id===focus.pick.id)
  if(pick){
   const a=bearing(s,pick),d=range(s,pick)
   if(aim.on===pick.id){aim.wanted+=wrap(a-aim.was);aim.range=clamp(aim.range+(d-aim.far),14,380)}
   aim.on=pick.id;aim.was=a;aim.far=d
  }else aim.on=0
  aim.close=damp(aim.close??1,aim.near?.42:1,11,dt)
  aim.yaw+=wrap(aim.wanted-aim.yaw)*(1-Math.exp(-dt*26))
  if(aim.source==='post'){
   // Sight along the chosen carriage, with the rail just below the shot.
   const root=marks.get(s.id).model.root
   head.fromArray(gunEye(s.hull,deck.job,deck.pos,deck.station))
   camera.position.copy(root.localToWorld(head));viewYaw=aim.yaw
   const pitch=Math.atan2(camera.position.y,aim.range)
   camera.rotation.set(-pitch+.026*punch,-viewYaw,s.heel*.12,'YXZ')
   camera.fov=damp(camera.fov,clamp((g.options?.fov||72)*.8,46,66)*aim.zoom*aim.close,14,dt)
   camera.near=.06;camera.updateProjectionMatrix();camera.updateMatrixWorld()
   return
  }
  const yaw=viewYaw=aim.yaw,rel=yaw-s.yaw,c=Math.abs(Math.cos(rel)),n=Math.abs(Math.sin(rel))
  // Broadside she is narrow, over the bow she is long: stand off accordingly.
  // Step clear of the shrouds for a broadside. Keep the point on
  // the water under the sight as the eye moves past the quarter.
  const wide=steady()?0:smooth(n,.52,.9)*smooth(aim.close,.43,.98)
  const base=n*(h.B*.62+3.4)+c*(h.L*.36+3),rise=h.H+n*(3.3+h.B*.16)+c*(4.6+h.L*.1)+(marks.get(s.id).model.root.position.y-(s.lift||0))*.3
  const reach=h.L*(1.58+.65*Math.max(0,1.4-camera.aspect))/aim.zoom
  const back=base+(reach-base)*wide,lift=rise+(reach*.38-rise)*wide
  const rail=gap(h)*h.L*Math.sin(rel)+c*(Math.cos(rel)>0?-1:1)*h.B*.72
  const side=rail+(.62*h.L*Math.sin(rel)-rail)*wide
  aim.back=damp(aim.back??back,back,7,dt);aim.height=damp(aim.height??lift,lift,5,dt)
  aim.side=damp(aim.side??side,side,7,dt)
  const from=offset({...s,yaw},aim.side,aim.back)
  const height=Math.max((s.lift||0)+aim.height,chart.height(from.x,from.z)+1.4)
  const ahead=Math.max(6,aim.range+aim.back),pitch=Math.atan2(height,Math.hypot(ahead,aim.side*wide))
  aim.pitch=damp(aim.pitch??pitch,pitch,20,dt)
  camera.position.set(from.x-Math.sin(yaw)*punch*.5,height+punch*.12,from.z+Math.cos(yaw)*punch*.5)
  camera.rotation.set(-aim.pitch+punch*.012,-yaw+Math.atan2(aim.side*wide,ahead),s.heel*.12,'YXZ')
  camera.fov=damp(camera.fov,clamp((g.options?.fov||72)*.74,46,62)*aim.zoom*aim.close,12,dt)
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 // While her own hands are bringing her off or in, the eye stands out on the
 // water where all of it can be seen, and comes round behind her as she comes
 // round herself. Coming in it is the same the other way about.
 let watched=0,looked=0
 const smooth=(v,a,b)=>{const u=clamp((v-a)/Math.max(.01,b-a),0,1);return u*u*(3-2*u)}
 function attend(s,dt){
  const p=s.pilotage,all=lasts(p),t=g.w.time-p.at,b=berthed(p)
  if(watched!==p.at){watched=p.at;looked=viewYaw}
  if(!b.side){wantedAngle=.17;wantedTilt=.2;return}
  const beside=b.yaw-b.side*.95,after=piloted(p,p.at+all).yaw+.17
  const from=p.kind==='off'?beside:looked,to=p.kind==='off'?after:beside,k=smooth(t,p.kind==='off'?1.6+(p.wait||0):.4,all-(p.kind==='off'?1.4:2.2))
  wantedAngle=wrap(from+wrap(to-from)*k-s.yaw);angle=wantedAngle
  wantedTilt=p.kind==='off'?.15+.07*k:.22-.07*k;wantedZoom=p.kind==='off'?1.08-.08*k:1+.08*k
 }
 // Follow the tilt in the direction the player faces. Looking across
 // the deck turns roll into pitch, and looking astern reverses it.
 let horizon=0,nod=0
 // The planks jump when something heavy comes down on them.
 const jar=()=>steady()?0:punch*.016*Math.sin(clock*38)
 function deckView(s,pitch,yaw,dt){
  const r=marks.get(s.id).model.root.rotation,a=yaw-s.yaw
  const k=g.options?.steadyDeck?.035:.3
  horizon=damp(horizon,clamp(r.z*Math.cos(a)-r.x*Math.sin(a),-.28,.28)*k,4.4,dt)
  nod=damp(nod,clamp(r.x*Math.cos(a)+r.z*Math.sin(a),-.22,.22)*k*.68,3.8,dt)
  camera.rotation.set(pitch+nod+jar(),-yaw,horizon,'YXZ')
 }
 function eye(s,h,dt){
  const rod=g.angling.rail
  if(rod){
   const q=rod.rail,root=marks.get(s.id).model.root
   if(camera.view?.enabled)camera.clearViewOffset()
   head.set(q.x,q.y+1.64,q.z)
   camera.position.copy(root.localToWorld(head))
   viewYaw=rod.yaw
   deckView(s,rod.pitch,rod.yaw,dt)
   camera.near=.055;camera.fov=g.options?.fov||72
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
   return
  }
  if(aim?.source==='post'){
   const bank=deck.job,base=s.yaw+(bank==='left'?-pi/2:bank==='right'?pi/2:0)
   aim.wanted=base+clamp(wrap(aim.wanted-base),-traverse(bank),traverse(bank))
   aim.yaw=base+clamp(wrap(aim.yaw-base),-traverse(bank),traverse(bank))
  }
  if(aim)return sightCamera(s,h,dt)
  if(deck.pos&&travel===1){
   if(camera.view?.enabled)camera.clearViewOffset()
   const q=deck.pos,root=marks.get(s.id).model.root
   angle+=wrap(wantedAngle-angle)*(1-Math.exp(-dt*28));tilt=damp(tilt,wantedTilt,26,dt)
   viewYaw=s.yaw+angle
   if(q.seated)head.set(q.seated.x,q.y+q.seated.top+.69,q.seated.z)
   else head.set(q.x,q.y+(q.lift||0)+1.64+.021*Math.sin(deck.step*3.6),q.z)
   camera.position.copy(root.localToWorld(head))
   // Nobody sees out from inside whatever has come aboard.
   g.monsters?.clearEye(camera.position)
   deckView(s,-tilt,viewYaw,dt)
   camera.near=.055;camera.fov=g.scope.lens(dt,g.options?.fov||72)
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
   return
  }
  const boardingTarget=s.board&&enemies().find(q=>q.id===s.board.enemy)
  if(volley&&(clock>=volley.until||clock<manual||drag||travel!==0))volley=null
  const yard=!s.active,top=Math.max(hulls[s.hull].airship?30:3,...spars(s.hull).map(m=>m.height))
  const track=locked||volley?.id,enemy=track&&enemies().find(q=>q.id===track)
  const frame=enemy&&travel===0&&!steady()&&!glass()&&!drag&&clock>manual&&range(s,enemy)<520
  if(!yard){
   if(boardingTarget){
    wantedAngle=wrap(bearing(s,boardingTarget)-s.yaw+pi/2)
    wantedTilt=.51;travel=0
   }else if(s.pilotage&&travel!==1&&!drag&&clock>manual)attend(s,dt)
   else if(frame){
    // Keep the enemy just off the tallest mast. Looking away cancels
    // the track on either a mouse or a stick.
    const rel=wrap(bearing(s,enemy)-s.yaw)
    wantedAngle=wrap(rel-Math.sign(Math.sin(rel))*smooth(Math.abs(Math.sin(rel)),.1,.8)*(.37+.18*(1-smooth(range(s,enemy),25,120))))
    wantedTilt=.38
   }else if(!drag&&clock>manual){
    // Follow the turn with a little inertia, then settle onto the wake.
    wantedAngle=travel===0?.17-clamp(s.turn*.34,-.3,.3):0
    wantedTilt=[.22,.13,.79][travel]
   }else if(!drag&&lastYaw!=null){
    // Looking about is done in the world. The hull turns under the eye.
    const by=wrap(s.yaw-lastYaw);wantedAngle-=by;angle-=by
   }
  }
  lastYaw=s.yaw
  // Something is showing itself off the bow. Look at it, unless there are other plans.
  if(g.gaze){if(drag||enemy||boardingTarget)g.gaze=null;else if(travel!==1||clock>=manual){wantedAngle=wrap(bearing(s,g.gaze)-s.yaw);wantedTilt=.1}}
  const k=snap?1:1-Math.exp(-dt*(drag||clock<manual?24:frame?5.5:g.gaze?1.5:4.2))
  angle+=wrap(wantedAngle-angle)*k;tilt+=(wantedTilt-tilt)*k;zoom+=(wantedZoom-zoom)*k
  const y=viewYaw=s.yaw+angle,L=h.L,portrait=innerWidth<=660
  const focus={x:s.x,z:s.z}
  let r,fov,height,pitch
  if(yard){
   const panel=portrait?0:ui.querySelector('aside')?.offsetWidth||0
   const above=portrait?8:ui.querySelector('.nv-inspect').getBoundingClientRect().bottom+8
   const below=ui.querySelector('.nv-bill').getBoundingClientRect().top+3
   const frameHeight=clamp((below-above)/innerHeight,.32,.69),frameWidth=(innerWidth-panel)/innerHeight
   fov=38
   const extent=Math.max(top*1.19,L*1.22/frameWidth*frameHeight)
   r=extent*zoom/(2*frameHeight*Math.tan(fov*pi/360))
   const wanted=inspect===1||inspect>=3?h.H+1.28:inspect===2?top*.27:top*.452
   height=viewHeight=snap?wanted:damp(viewHeight,wanted,6.5,dt)
   const along=inspect===3?-L*.24:inspect===2?L*.135:0
   viewAlong=snap?along:damp(viewAlong,along,6.5,dt)
   Object.assign(focus,offset(s,0,viewAlong))
   pitch=tilt
   const dx=panel*.5,dy=(above+below-innerHeight)*.5
   camera.setViewOffset(innerWidth,innerHeight,-dx,-dy,innerWidth,innerHeight)
  }else{
   if(camera.view?.enabled)camera.clearViewOffset()
   fov=clamp((g.options?.fov||72)-(travel===1?0:12)+clamp((s.speed-3)*.5,0,8)+(s.burst?8:0)+(s.passage?6:0)-aside*15,40,96)
   r=travel===1?.08:(Math.max(.94*L,top)*1.47+Math.min(2.6,Math.abs(s.speed)*.14))*zoom*68/(fov-(s.burst?9:0))
   height=travel===1?lookout(h,s.hull)[1]:top*(travel===2?.23:.34)
   if(boardingTarget){
    focus.x=(s.x+boardingTarget.x)/2;focus.z=(s.z+boardingTarget.z)/2
    r=Math.max(r,(range(s,boardingTarget)+L)*.86)
    height=h.H-1
   }else if(travel===1){
    const {root,stand}=marks.get(s.id).model,by=stand?.(g.p.id);head.fromArray(lookout(h,s.hull));if(by){head.x=by.x;head.z=by.z-.12}
    root.localToWorld(head)
    focus.x=head.x;focus.z=head.z;height=head.y-root.position.y
   }
   else{
    const look=offset(s,0,-s.speed*.26)
    focus.x=look.x;focus.z=look.z
   }
   pitch=tilt
  }
  if(!yard&&travel===0&&!drag&&clock>manual&&!s.pilotage&&!boardingTarget&&!g.gaze){
   const clear=clearRigging(marks,s.id,focus,y,r,height)
   rigPitch=snap?clear:damp(rigPitch,clear,clear>rigPitch?11:3,dt)
   pitch=Math.max(pitch,rigPitch)
  }else rigPitch=0
  // The ship stands to one side of whatever is being looked at.
  aside=snap?0:damp(aside,g.gaze&&travel!==1&&!yard?1:0,1.6,dt)
  const step=aside*r*.5*Math.min(1,innerWidth/innerHeight/1.6),turn=step&&g.gaze?Math.atan2(step,range(s,g.gaze)+r):lastTurn*aside
  if(g.gaze)lastTurn=turn
  const targetX=focus.x-Math.sin(y)*r*Math.cos(pitch)+Math.cos(y)*step,targetZ=focus.z+Math.cos(y)*r*Math.cos(pitch)+Math.sin(y)*step
  const terrain=chart.height(targetX,targetZ)
  const rock=marks.get(s.id).model.root.position.y
  const base=height+r*Math.sin(pitch)+(travel===1||s.lift?rock:rock*.24)
  const targetY=Math.max(base,terrain+1.8)
  camera.position.set(targetX,targetY,targetZ)
  const extra=travel===1?0:Math.atan2(targetY-base,r)
  if(travel===1)deckView(s,-pitch,y-turn,dt)
  else camera.rotation.set(-pitch-extra+jar(),-y+turn,g.options?.steadyDeck?0:s.heel*.13,'YXZ')
  sailFov=snap?fov:damp(sailFov,fov,s.burst?3.4:2.6,dt)
  {const e=s.board&&enemies().find(q=>q.id===s.board.enemy);marines.pose(camera,e&&marks.get(e.id)?.model.root,dt)}
  // Coming back from somebody else's deck: over the rail, up, and round.
  const back=g.homeward
  if(back){
   const t=(g.clock-back.at)/back.secs
   if(t>=1||t<0)g.homeward=null
   else{const k=t*t*(3-2*t);from3.copy(camera.position);turn3.copy(camera.quaternion);camera.position.lerpVectors(back.from,from3,k);camera.position.y+=1.6*Math.sin(pi*k)*(1-k);camera.quaternion.copy(back.turn).slerp(turn3,Math.min(1,k*1.25))}
  }
  camera.fov=active?g.scope.lens(dt,sailFov):sailFov
  if(active&&g.scope.aloft(camera,s.x,Math.max(top+3.4,terrain+6)+rock,s.z))viewYaw=g.scope.yaw
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 let bridge
 let hawser
 function towLine(s){
  const o=s.hawser&&g.w.province.berths?.find(q=>q.uid===s.hawser)
  if(!o||range(o,s)>95){if(hawser)hawser.visible=false;return}
  if(!hawser){
   hawser=new T.Mesh(new T.CylinderGeometry(.082,.082,1,6).rotateX(pi/2),new T.MeshStandardMaterial({color:0xb88c51}))
   scene.add(hawser)
  }
  const h=hulls[s.hull],k=hulls[o.hull],a=offset(s,0,h.L*.48),b=offset(o,0,-k.L*.48)
  hawser.visible=true
  hawser.position.set((a.x+b.x)*.5,(h.H+k.H)*.5,(a.z+b.z)*.5)
  hawser.lookAt(b.x,k.H,b.z)
  hawser.scale.z=Math.hypot(a.x-b.x,a.z-b.z,h.H-k.H)
 }
 let approachOars=false,rowingHint='',helmOffer
 function interaction(s,port){
  if(s.freezeWatch&&!g.p.mate&&!deck.pos&&!aim&&!s.pilotage&&range(s,port)>maxDock)return {op:'winter',text:'Winter orders',go:()=>show('orders')}
  if(s.winterCamp&&!deck.pos&&!aim)return {op:'winter',text:'Winter orders',go:()=>show('orders')}
  if(s.boundUntil>g.w.time&&!deck.pos)return {op:'land',text:'Make camp on the ice'}
  if(s.pilotage)return {op:'piloted',text:(s.pilotage.kind==='off'?'Casting off · turning to '+heading(pilotEnd(s.pilotage).yaw):'Coming in to '+port.name)+(mine()&&free(s.pilotage,piloted(s.pilotage,g.w.time))?'  ·  Take the wheel':'')}
  if(aim||deck.pos||s.board)return
  if(s.lift||s.ballast)return s.mast&&s.mast!=='storm'?{op:'land',text:'Take the ladder down'}:undefined
  const war=mine()&&battleOffer(g.w.fleet,g.p)
  if(war)return war
  if(s.hawser&&s.anchor&&mine())return {op:'releasePrize',id:s.hawser,text:'Release prize at anchor'}
  const work=g.jobs?.rail?.()
  if(work)return work
  const prize=mine()&&prizeOffer(g.w.fleet,s,g.w.time)
  if(prize)return prize
  const post=mine()&&alongsidePost(s)
  if(post&&!s.aground&&!enemies().some(e=>range(e,s)<270&&(!e.quiet||boardable(e)))){
   if(!s.anchor)return {op:'anchor',id:post.id,text:'Anchor at '+post.name}
   return {op:'post',id:post.id,text:'Make fast at '+post.name}
  }
  const prompt=helmPrompt({g,s,chart,camera,yaw:viewYaw,port,dock:dockTarget(chart,s,havens()),foe:nearest(s,enemies().filter(e=>!e.quiet)),captain:mine(),putting,leaving:clock-opened<4&&s.speed>1,
   wreck:nearest(s,g.w.fleet.wrecks),beaten:nearest(s,enemies().filter(boardable))})
  if(s.davits||!prompt||prompt.op==='land'&&!iceLanding(chart,s)&&!putting){
   const launch=boatOffer(g)
   if(launch)return launch
  }
  return prompt
 }
 const watch=combatWatch()
 // One key for the lot: anchor down, way off her, and over the side.
 let putting=0
 function putIn(){const s=ship();if(s.mast||s.boundUntil>g.w.time||beach(chart,s)){putting=0;return ashore?.(null)}if(putting)return;if(!s.anchor&&!mine()){told=0;return notMine('anchor')}putting=clock+6;if(!s.anchor){staged=0;act('anchor')}}
 function shoalHint(port,s){
  if(s.lift)return ''
  const run=cutAt(s.x,s.z)
  if(run&&run!==cuts[0]){
   const name=run===cuts[1]?'Little Cut':'Big Cut'
   return name+(hulls[s.hull].tier>4?' · Too tight for large ships. Turn back.':' · Keep to the middle. One boat at a time.')
  }
  if(!port||range(port,s)>112)return ''
  if(port.id==='white'&&!g.w.salvage?.white){
   const {x,z}=district(chart,port).local(s.x,s.z)
   if(Math.abs(x-70)<16&&z>18&&z<51)return 'Bell ships · Dive under the float inside the wrecks'
  }
  if(port.id!=='veil')return ''
  const {x,z}=district(chart,port).local(s.x,s.z)
  if(x<104||x>145||z<45||z>157)return ''
  if(z>68)return 'Vesk stakes · Pass between the two pale tips'
  return g.w.salvage?.veil?'':'Marsh shrine · Dive under the float'
 }
 function hud(s,h,ships,labels){
  const port=nearest(s,havens()),foe=nearby()
  const tracked=locked&&enemies().find(e=>e.id===locked)
  if(locked&&!tracked)locked=0
  const cross=centre()
  const freight=s.bill&&goal(),destination=freight&&dockTarget(chart,s,[freight])
  focus={port,tracked,showArc:!!aim,freight,berth:destination?.near?destination.at:null}
  if(aim){
   const {point,pick}=targetAt(camera,s,cross,enemies(),g)
   const bank=aim.source==='post'?deck.job:bankFor(s,pick?bearing(s,pick):viewYaw),target=pick?lead(s,pick,bank):point
   focus={...focus,bank,point,pick,target:{x:target.x,z:target.z,y:target.y},source:aim.source}
   if(queued||holdFire&&s.ready[bank]<=g.w.time&&clock>(lastFrame||0)){
    fire(bank,true);lastFrame=clock+.3;queued=false
   }
  }
  const load=focus.bank?clamp(1-(s.ready[focus.bank]-g.w.time)/loadTime(s,focus.bank,h),0,1):0
  focus.plan=guns.draw(camera,s,aim&&{bank:focus.bank,target:focus.target,pick:focus.pick,load},enemies(),g.w.time,clock);focus.load=load
  focus.course=pinCourse(chart,s,g.p.waypoint||g.lakePin)
  sight(get('bearings'),camera,s,g,cross,focus,viewYaw,labels)
  if(putting){if(beach(chart,s))putIn();else if(clock>putting||!s.anchor&&clock>putting-4)putting=0}
  if(nextHud>clock)return
  nextHud=clock+.083
  helmOffer=interaction(s,port)
  const {op,text}=helmOffer||{}
  interact=op
  const close=foe&&range(s,foe)<320
  const fight=watch(s,g.w.fleet.enemies,close?foe:null,tracked,g.w.time,clock,pad.on)
  const flow=sailing(s,g.w.time,h),aground=s.aground
  const brake=brakeCue(chart,s,h,focus.course.at(-1)||g.p.waypoint||g.lakePin,g.p.waypoint)
  prudence(s,chart)
  const uncharted=(g.p.waypoint||g.lakePin)&&!s.pilot&&!focus.course.length&&!plotting(chart)
  // When the hull is failing, keep the next action in sight. The
  // buttons stay live for touch, even as the general hints fall away.
  const critical=close&&s.hp<=h.hp*.2&&!deck.pos
  const save=critical?(fight.alert?.includes('Brace')&&!s.brace?fight.alert:s.repair?'Mending the hull':s.kits?'Hull low · '+(pad.on?'D-pad right':'R')+' to repair':'Hull low · Get clear'):''
  const toward=g.p.waypoint||g.lakePin
  const rowIn=!op&&!aim&&!deck.pos&&mine()&&!s.pilotage&&!s.board&&!s.aground&&!s.fire&&!s.sail&&!close&&(s.anchor||rowingHint)&&rowCloser(chart,s,toward)
  rowingHint=rowIn>0?'Row '+rowIn+' m closer to land · '+(pad.on?'LS up':'↑'):rowIn===0?Math.abs(s.speed)>1.4?'Stop to go ashore · '+(pad.on?'A':'Space'):'Look towards land to go ashore':''
  const customs=s.search?.until-g.w.time,gig=gigNear(s,240)
  const inspectionHint=customs>0?'Customs · '+Math.ceil(customs)+' s · '+searchAdvice(s,g.p).replace('in Orders',pad.on?'in Orders (hold Y)':'in Orders (Tab)'):
   gig?(range(s,gig)<=74?'Yellow purse · Ease below 5 mph · Orders to trade':'Yellow pennant · Fence off '+gig.name):''
  const wait=s.turnIn?.clearAt-g.w.time
  const alert=s.pilotage?'':s.turnIn?(wait>0?'Automatic docking in about '+Math.ceil(wait/5)*5+' s':'Waiting for a clear berth'):aground?s.poled?'Crew poling off':'Aground · '+(pad.on?'Pull LS back':'Hold ↓')+' to reverse':brake?brake+'  ·  '+(pad.on?'A':'Space')+' to anchor':
   chaseHint(g.w.fleet,s,g.w.time)||save||fight.alert||inspectionHint||(s.freezeWatch?'Ice closing · '+Math.max(1,Math.ceil((s.freezeWatch.at-g.w.time)/60))+' min · Orders':'')||focus.aimWarning||rowingHint||shoalHint(port,s)||(focus.surrender?'White flag · Come alongside':uncharted?'No clear course · Try deeper water':s.pilot?'Pilot steering  ·  P to cancel':'')
  const context=aim?'aim':deck.pos?shipRoom(s,deck.pos)?'cabin':'walking':close?'combat':railReady(g.p)?'fish':!s.lift&&s.route.length&&!s.pilot?'pilot':'helm'
  const passage=context==='helm'&&mine()&&!g.scope.on&&passageHints(s,g.w.fleet.enemies)
  const rows=passage||{
   aim:[['Click','Fire','RT'],['Shift','Nearer','L3']],
   combat:[['RMB','Aim','LT']],
   cabin:[['B','Furnish ship','B']],
   walking:[['WASD','Move','LS'],['Shift','Run','L3']],
   fish:[['K','Fish at the rail','Wheel'],['Space','Raise anchor','A']],
   pilot:[['P','Follow course','Wheel']],
   helm:op?[['A D','Steer','LS']]:[['A D','Steer','LS'],['E','Leave helm','X']]
  }[context]
  const short=!aim&&!deck.pos&&!close&&!s.board&&!s.pilotage&&s.id===g.p.id&&s.crew<specs(s).hands
  if(short)rows.unshift(['Tab','Short-handed · Sign hands at an inn or your fire','Wheel'])
  const tip=critical?'':focus.aimRange?focus.aimRange:close&&!fight.brief?'':hints(g,'nav/'+(short?'short':passage?s.passage?'passage':'course':context)+'/'+pad.on,rows).map(([key,label,b])=>
   (pad.on?(b==='Wheel'?'Hold ':'')+cap(b):'<kbd>'+key+'</kbd>')+' '+label).join(' &nbsp; · &nbsp; ')
  set('crew',crewLine(s))
  ui.dataset.hints=g.options.controlHints
  const bound=g.p.waypoint||g.lakePin||!s.route.length&&g.jobs?.pin?.()
  const bend=bound&&(s.sail||s.pilot||Math.abs(s.speed)>1)&&bendHint(s,focus.course)
  // Sea starts share the same short-lived directions as the quest book.
  const outing=!deck.pos&&!aim&&g.jobs?.outing?.()
  hudUI(set,s,depthAt(chart,s),g.w.time,flow,port,text,alert,focus.bank,tip,!!(close||aim||['left','right','deck'].some(k=>s.ready[k]>g.w.time)),bend?{...bound,tip:bend}:bound,g.p.hp,!!deck.pos,deck.job,freight,focus.berth,outing?.text||(!deck.pos&&!aim&&!close&&g.jobs?.crossingHint?.()),maxHealth(g.p))
  if(deck.pos){
   const post=deck.label()
   if(post)set('use',post)
  }
  ui.classList.toggle('nv-walking',!!deck.pos)
  ui.classList.toggle('nv-at-wheel',deck.post?.job==='wheel')
  map.draw(get('dial'),s,g,true)
  if(s.hitAt&&s.hitAt!==felt){if(felt!==undefined)pad.rumble(1,.8,300);felt=s.hitAt}
  if(s.aground&&!stuck)pad.rumble(.8,.3,480)
  stuck=s.aground
  ui.classList.toggle('nv-armed',!!(close||aim||['left','right','deck'].some(k=>s.ready[k]>g.w.time)))
  ui.classList.toggle('nv-hurt',!!s.hitAt&&g.w.time-s.hitAt<.38)
  ui.classList.toggle('nv-first',travel===1)
 }
 g.hullOf=id=>enabled&&marks.get(id)?.model.root||null
 // Where a friend's head is, on this deck, for the name over it.
 g.deckSpot=id=>{const m=enabled&&ship().active&&marks.get(ship().id)?.model,o=m&&m.spot?.(id);if(!o)return null;o.getWorldPosition(deckAt);return deckAt}
 // Who is aboard, who is steering, and the one key that changes it.
 function crewLine(s){
  const crew=shipmates(g,s);if(!crew.length)return ''
  const at=helmOf(g.players,s),me=at===g.p.id,ask=me&&crew.find(o=>o.id===s.asked&&canTakeHelm(o)),hand=crew.find(canTakeHelm)
  if(at==null)return ''
  const role=dutyOf(s,me?hand?.id:g.p.id)
  let job=duties[role]?.[0]
  if(role==='trim'){
   const f=sailing(s,g.w.time)
   const bonus=Math.round((f.skilled-1)*100)
   job+=' · '+(s.trim==null?'Auto':Math.round(f.trim)+'°')+' → '+Math.round(f.wanted)+'°'+(bonus&&s.sail?' · +'+bonus+'%':'')
  }
  if(role==='watch'&&s.spotted?.reading){
   const r=s.spotted.reading
   job=r.least<.8?'Shoal in '+Math.round(range(s,r))+' m':r.least.toFixed(1)+' m under keel'
   job+=' · '+(r.side<0?'port bow':r.side?'starboard bow':'ahead')
  }
  if(role==='bail')job+=' · '+Math.ceil(s.flood||0)+' to pump'
  if(role==='mend')job+=s.repair?' · '+Math.ceil(s.repair/2)+' s':me?'':pad.on?' · D-pad right':' · R'
  const away=crew.filter(o=>!canTakeHelm(o)).map(o=>o.soar?o.name+' is flying':o.name+' is ashore  ·  '+apart(range(s,whereabouts(o))))
  return helmLine({me,job,kin:ours(s.id,g.p),anchor:ownsRail(g.p),at:name(at),free:!me&&!crew.some(o=>o.id===at&&canTakeHelm(o)),ask:ask&&ask.name,asked:s.asked===g.p.id&&!me,hand:hand?.name,away})
 }
 // She only ever says one thing, and she is usually right.
 let hushed=0,felt=0,stuck=false
 function prudence(s,chart){
  if(s.mascot!=='prudence'||s.speed<1.2||s.aground||clock<hushed)return
  const look=(side,far)=>{const q=offset({...s,yaw:s.yaw+side},0,-far);return chart.height(q.x,q.z)},ahead=Math.max(look(0,90),look(0,140),look(0,190))
  if(ahead<-1.5)return
  hushed=clock+26
  const port=Math.max(look(-.8,90),look(-.8,150)),star=Math.max(look(.8,90),look(.8,150))
  g.note?.('Prudence has gone quiet  ·  She is looking to '+(port<star?'port':'starboard'))
 }
 let heard=0
 function calls(s){
  const list=g.w.fleet.events
  if(!list.length||list.at(-1).n<=heard)return
  for(const e of list){
   if(e.n<=heard)continue
   heard=e.n
   const part=skipper[e.captain]
   if(!part)continue
   const key=e.line||'beaten'
   if(e.line?e.id!==s.id:range(s,e)>650)continue
   if(key.startsWith('taunt')&&s.hp<=specs(s).hp*.2)continue
   g.sound?.words?.(part.lines[key].text,{by:part.by,voice:part.who,rank:key==='beaten'?4:2})
  }
 }
 // The seconds that really went by, where the rest of the picture allows only a tenth.
 let whole=.1,drew=0,nextSheet=0
 function update(dt,cam){
  const now=performance.now()/1000;whole=clamp(now-drew,.1,1.2);drew=now
  camera=cam;camera.near=.18;clock+=dt
  const s=ship()
  if(!enabled)return {x:s.x,z:s.z,yaw:s.yaw,speed:0,yard:true,wind:windAt(g.w.time).yaw}
  if(active!==s.active||owner!==s.id)reset()
  if(page==='helm'&&!g.navPaused&&now>=nextSheet){
   nextSheet=now+2
   prepareChart(s)
  }
  if(s.active&&!s.lost)calls(s)
  if(!!s.lost!==losing){
   losing=!!s.lost;ui.classList.toggle('nv-lost',losing)
   if(losing){
    if(page!=='helm')show('helm')
    lower();locked=0;travel=0;manual=clock+20;wantedTilt=.15;wantedZoom=.98;wantedAngle=angle+wrap((Math.sin(angle)<0?-1.75:1.75)-angle);pad.rumble(1,1,700)
    const later=(ms,f)=>setTimeout(()=>{if(ship().lost===s.lost&&losing)f()},ms*sinkingTime/9.6)
    sound('mast-crack',1);later(600,()=>sound('groan',1));later(2600,()=>sound('groan',.8));later(3000,()=>{wantedZoom=1.12;wantedTilt=.2});later(4400,()=>sound('mast-crack',.7));later(5600,()=>{sound('plunge',1);pad.rumble(.6,.6,500);wantedZoom=1.3;wantedTilt=.33});later(7600,()=>sound('bubbles',.9))
    later(5400,()=>g.places?.say(s.name,'She rolled over slowly, as if to get comfortable. Everybody is in the water, and everybody is accounted for.',{urgent:true,now:true,big:true,kind:'Lost on the lake',time:3.4}))
   }
  }
  if(losing)wantedAngle+=dt*.07
  if(!s.active&&(s.rev!==version||lock!==tiedToPort(g.p)||offered!==friends().map(q=>q.id+q.ship).join())){
   if(s.rev!==version&&(tab!=='contract'||s.hull!==draft.hull))draft=design(s)
   version=s.rev;paint()
   if(leaving>clock&&!changed(s,draft)){leaving=0;board(departure)}
  }
  if(s.active){
   if(s.board){
    const ready=s.board.until-g.w.time<=clashTime,key=s.board.how==='marines'?s.board.until+'-'+s.board.stance+ready:'storm'+tight()+!!s.board.clear+pad.on+overThere()
    if(page!=='board'||key!==boardKey){boardKey=key;counter=null;show('board')}
    const bar=ui.querySelector('.nv-clash .nv-track i')
    if(bar)bar.style.width=clamp((s.board.until-g.w.time)/clashTime*100,0,100)+'%'
    if(counter?.key===key&&ready){
     act('fight',{choice:counter.choice});counter=null
    }
   }else if(s.prizeChoice&&s.id===g.p.id&&!losing){
    if(prizeSeen!==s.prizeChoice.serial){
     prizeSeen=s.prizeChoice.serial;prizeAnswer=s.prizeChoice.answer;wantedTilt=.24;show('prize')
    }else if(page==='prize'&&prizeAnswer!==s.prizeChoice.answer){
     prizeAnswer=s.prizeChoice.answer;paint()
    }
   }else if(page==='board'||page==='prize'){wantedTilt=.24;show('helm')}
  }
  // A boarding or sinking can still close the chart. While it covers
  // the glass there is no call to pose the crew, guns, sails or camera.
  if(page==='map'){
   trackChart()
   const canvas=get('map')
   canvas.frame={left:76,top:0,bottom:18}
   if(map.draw(canvas,s,g,false,selected,planOrigin?.pending?false:routePreview,hover))chartCard(canvas)
   return
  }
  const was=deck.pos,face=deck.sync(s.active&&!mine()&&!s.board&&!losing)
  if(!!was!==!!deck.pos&&local&&!snap&&!s.board&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
   bridge={t:clock,at:cam.position.clone(),rot:cam.quaternion.clone(),fov:cam.fov}
  if(face!=null){
   if(aim)lower()
   travel=1;locked=0;angle=wantedAngle=face;tilt=wantedTilt=.23
  }else if(was&&!deck.pos){lower();travel=0;wantedAngle=.2}
  if(page==='helm'&&local&&battery(deck.job)&&!aim){
   const yaw=local.yaw+(deck.job==='left'?-pi/2:deck.job==='right'?pi/2:0)
   aim={source:'post',yaw,wanted:yaw,range:110,zoom:1,close:1};focus=null;ui.classList.add('nv-aim')
  }
  // The same trigger casts the line and fires guns. Never let a
  // release or a held trigger on the way back operate a cannon.
  if(g.angling.rail){rodWasOut=true;guns.hide()}
  else if(rodWasOut){
   rodWasOut=pad.on&&[0,1,2,3,4,5,6,7,9].some(i=>pad.down(i))
   nextHud=0
  }else controls(dt)
  if(!enabled||suspended)return {...s,yard:true}
  const yard=!s.active,pier=yard&&(port(departure)||port(s.port)||chart.ports[0]),q=yard?{...s,...draft,...positionOf(pier),yard:true,examine:inspect!==0}:s
  const h=specs(q)
  if(yard&&(!slipway||slipway.name!==q.hull)){
   if(slipway)dispose(slipway)
   slipway=slip(h);slipway.name=q.hull;scene.add(slipway)
  }else if(!yard&&slipway){dispose(slipway);slipway=null}
  local=position(q,dt,true)
  // The register still describes the old deck until the bill is paid.
  marks.get(q.id).model.root.userData.preview=yard&&s.hull!==q.hull?q:null
  if(s.hawser||hawser)towLine(local)
  const ships=[local]
  const winter=privateIce(g)
  if(!yard&&!winter){
   // The crew still sail her while the owner's line is down.
   const others=[]
   for(const p of g.players)if(p.ship?.active&&p.ship.id!==s.id&&!others.some(o=>o.id===p.ship.id))others.push(p.ship)
   others.push(...enemies(),...g.w.province.breakers||[])
   let built=false
   for(const o of others)if(range(s,o)<1650){
    if((o.haven||o.hunt)&&!marks.has(o.id)){if(built)continue;built=true}
    ships.push(position(o,dt))
   }
  }
  // A wreck still takes part in the scene, never in orders or targeting.
  const afloat=ships.length,lakeTime=g.w.time
  if(!yard&&!winter)sinkingHulls(g.w.fleet,s,lakeTime,ships,q=>ships.push(position(q,dt)))
  for(const q of ships){
   const mark=marks.get(q.id)
   const track=q===local&&aim&&focus?.bank==='deck'&&focus.target
   const train=track?wrap(bearing(q,track)-q.yaw):null
   mark.gone=q.hp<=0&&q.lost?Math.max(0,lakeTime-q.lost):0
   const fray=s.board?.how==='marines'&&!s.board.foot
   const people=shipCompany(g,q)
   if(people&&q===local&&aim?.source==='post'&&deck.pos&&battery(deck.job)){
    const [ex,,ez]=gunEye(q.hull,deck.job,deck.pos,deck.station),rel=wrap(aim.yaw-q.yaw)
    people.sight={x:ex,z:ez,dx:Math.sin(rel),dz:-Math.cos(rel),bank:deck.job}
   }
   if(q.hunt==='assize'&&q.post){
    const lead=q.ruse&&ships.find(o=>o.id===q.ruse.lead)
    mark.model.root.userData.signalling=lead?.ruse?.signal===q.post&&(lead.aimAt>lakeTime||lead.ruse.openUntil>lakeTime)
   }
   mark.model.update(fray&&q===s?{...q,crew:Math.max(1,q.crew-s.board.men)}:q,g.clock,dt,wave,train,q===local&&(travel===1||!!g.angling.rail||aim?.source==='post'),g.day,q.lost||q.mastAt!=null?lakeTime:g.w.time,people,g.w.province.skiffs);mark.q=q
   if(q.raidFit&&!q.post||q.hoist||mark.model.signal)signal(mark.model,q,g.w.time)
   if(q===local)mark.model.veil?.(sheer=damp(sheer,aim?1:0,aim?13:8,dt))
  }
  {const e=s.board&&enemies().find(q=>q.id===s.board.enemy);marines.update(s,e,e&&marks.get(e.id)?.model.root,g.clock,dt)}
  if(yard){slipway.position.set(local.x,0,local.z);slipway.rotation.y=-local.yaw;slipway.userData.lit.visible=g.day<.75;slipway.visible=!pier.own}
  punch*=Math.exp(-dt*7)
  eye(local,h,dt)
  g.fit.frame(camera)
  if(bridge){
   const u=clamp((clock-bridge.t)*2,0,1),v=1-u*u*(3-2*u)
   cam.position.lerp(bridge.at,v);cam.quaternion.slerp(bridge.rot,v);cam.fov+=(bridge.fov-cam.fov)*v
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
   if(u===1)bridge=null
  }
  if(!anchorDown&&s.anchor&&Math.abs(s.speed)>3&&!s.board&&!s.aground){
   checkSpeed=Math.min(1,Math.abs(s.speed)/16);checkAt=clock
   pad.rumble(.38*checkSpeed,.55*checkSpeed,240)
  }
  anchorDown=s.anchor
  const braking=clock-checkAt
  if(braking>=0&&braking<1.6&&!yard&&!g.options?.steadyDeck&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
   cam.rotateX(-.045*checkSpeed*Math.sin(braking*6)*Math.exp(-braking*2.5))
  fx.group.visible=!yard
  if(yard||page!=='helm')guns.draw(cam,local,null,[],0,clock)
  const crewed=yard||winter?[]:prizes(ships,local,dt)
  const effects=yard?{labels:[],shake:0}:fx.update(dt,cam,local,g.clock,crewed.length?[...ships,...crewed]:ships,aim?.close)
  const heave=g.w.time-g.p.ship?.heaveAt
  if(!yard&&heave>=0&&heave<1.4){
   const decay=Math.exp(-heave*2.7)
   cam.position.y+=Math.sin(heave*8)*.67*decay
   cam.rotation.z+=Math.sin(heave*11)*.15*decay
   cam.updateMatrixWorld()
  }
  if(effects.shake>.001){
   const a=effects.shake*(aim?.16:travel===1?.56:1)
   cam.position.y+=Math.sin(clock*95)*a
   cam.rotation.x+=a*.06*Math.cos(clock*120);cam.rotation.z+=a*.048
   cam.updateMatrixWorld()
  }
  for(const [k,m] of marks)if(!ships.some(q=>q.id===k)&&(winter||!(m.away>0))){
   m.model.dispose();marks.delete(k)
  }
  ships.length=afloat
  if(page==='helm'&&!g.angling.rail)hud(local,h,ships,effects.labels)
  else if(page==='yard'&&pins)showPins(get('pins'),marks.get(s.id).model.root,h,cam)
  snap=false
  // Give the landing queue twelve seconds of the actual course, including leeway.
  const bowAhead=!yard&&local.speed>17?offset(local,12*(local.sway||0),-12*local.speed):null
  return {vessel:local,bowAhead,aboardRoot:marks.get(local.id)?.model.root,x:local.x,z:local.z,yaw:local.yaw,speed:local.speed,yard,combat:ships.some(o=>o.id<0&&range(s,o)<310),wind:windAt(g.w.time).yaw,length:h.L,beam:h.B,gone:clamp(((marks.get(local.id)?.gone||0)/sinkingTime-.38)/.37,0,1),
   ships:ships.filter(q=>!q.lift).map(q=>{
    const {L:length,B:beam}=specs(q)
    return {id:q.id,x:q.x,z:q.z,yaw:q.yaw,speed:q.speed,lift:q.lift,length,beam}
   })}
 }
 function positionOf(p){
  // At one's own pier she lies along the front of it, and the planks are the town's.
  if(p.own)return {...mooring(p,draft),speed:0,sway:0,turn:0,heel:0}
  const town=district(chart.source||chart,p)
  return {...yardBerth(town,specs(draft)),speed:0,sway:0,turn:0,heel:0}
 }
 function state(){
  const s=ship()
  return {cameraView:deck.pos?'On deck':aim?'Aiming':['Chase','Helm','Overhead'][travel],page,suspended,deck:deck.pos&&{...deck.pos,near:deck.post?.job,job:deck.job},crew:shipmates(g).map(o=>o.deckhand),drawn:local&&{x:local.x,z:local.z,yaw:local.yaw},aim:aim&&{bank:focus?.bank,source:aim.source,yaw:aim.yaw,enemy:focus?.pick?.id},eye:camera&&[+camera.position.x.toFixed(2),+camera.position.y.toFixed(2),+camera.position.z.toFixed(2)],tracked:locked,ship:s,preview:page==='yard'?draft:undefined,port:departure,chartPin:selected,interaction:interact,viewYaw,
   wind:windAt(g.w.time),enemies:g.w.fleet.enemies,wrecks:g.w.fleet.wrecks,shots:g.w.fleet.shots}
 }
 // The lines are short enough to step across.
 const tight=()=>{const s=ship(),e=s.board&&g.w.fleet.enemies.find(q=>q.id===s.board.enemy);if(!e)return false;const a=specs(s),b=specs(e);return range(e,offset(s,s.board.side*((a.B+b.B)*.5+1.6),0))<1.3}
 const overThere=()=>shipmates(g).filter(o=>o.travel?.deck?.hull).map(o=>o.name)
 g.deck=()=>page
 g.shipChart=()=>handle('map')
 g.deckPos=()=>deck.pos&&{...deck.pos,yaw:angle,pitch:-tilt}
 g.hullRoot=id=>marks.get(id)?.model.root
 // Her pose as it is drawn, where one stands with a blade free, and a blow felt.
 g.hullPose=id=>marks.get(id)?.q
 g.deckStance=()=>page==='helm'&&deck.pos&&!deck.job&&!aim&&!g.scope.on?{...deck.pos,yaw:angle}:null
 g.jolt=v=>{punch=Math.max(punch,v)}
 // Leaves the helm for a page of somebody else's.
 g.aside=then=>{blur();suspended=true;events.abort();ui.hidden=true;g.monsters?.hide();act('pause',{value:true});then()}
 // The lake book hands over a name. Steer for it, or for the nearest water to it.
 g.sailTo=q=>{
  const s=ship(),way=map.route(s,q),route=way.length?way:approach(chart,{...q,kind:'cottage'},s)?.route
  if(route?.length){act('route',{route});note('Course laid for '+q.name+'  ·  P for the pilot')}
  else note('No open channel to '+q.name)
 }
 return {open,preload,update,close,state,page:()=>page,unpause,dispose(){close();ui.remove();fx.dispose();guns.dispose()}}
}

function yardStockFor(p){
 const stock=carried(p)
 return p.fleetFund?{...stock,gold:p.fleetFund.gold,funded:true}:stock
}
