import {pressTime} from './fencing.js'
import {onFoot,skipBrush,firmStep,bendLow,iceStop,jumpFromLow} from '../shared/life.js'
import {maxHealth} from '../shared/growth.js'
import {orderEntry,hallEntry} from './orderEntry.js'
import {watchPlace} from '../shared/watchPlaces.js'
import {millOffer} from './millwright.js'
import {lineOffer} from './lastHaul.js'
import {offer as winterOffer} from '../shared/icebound.js'
import {waitForNight} from '../shared/firstFire.js'
import {battleView} from './clanWars.js'
import {battleOffer} from '../shared/clanWars.js'
import {onHaddo} from '../shared/greatBeasts.js'
import {silenced,hushed} from '../shared/manitou.js'
import {stairTurn} from '../shared/wards.js'
import {openLedger} from './wonders/ledger.js'
import {divePos} from '../shared/pair.js'
import {will} from '../shared/will.js'
import {actorTime} from './remoteMotion.js'
import {settlementBearings,skyline} from './chartSettlements.js'
import {kitSlot} from './earthTools.js'
import {bringRides} from './rides.js'
import {footfall} from './footsteps.js'
import {postDecks,atPost} from '../shared/seaDecks.js'
import {carryOnMovingSite} from '../shared/movingSites.js'
import {floatingStep} from '../shared/floatingDeck.js'
import {seaView,leanAtPost} from './seaPosts.js'
import {warmRipples} from './webgpu/lakeSpectrum.js'
import {caveOffer,caveCartStep,caveLiftTrack} from './caves/play.js'
import {willingPace} from '../shared/stitches.js'
import {walkingFactor} from '../shared/medicine.js'
import {ours} from '../shared/clans.js'
import {landFall} from '../shared/deckLanding.js'
import {headroom,steerFall} from '../shared/deckJump.js'
import {jump as leapUp,bump} from '../shared/leap.js'
import {rounds} from './firewood.js'
import {guard} from '../shared/ferryFare.js'
import {bottleAt,reachChest,guardTalk} from '../shared/treasure.js'
import {tender} from './tender.js'
import {degrees} from './navyChart.js'
import {dateOn} from './seasonView.js'
import {windAt} from '../shared/navy.js'
import {summitWind,windDrift} from '../shared/grove.js'
import {galeAt,stallAt,onSheet,fairOpen} from '../shared/winter.js'
import {footPace,posture} from '../shared/posture.js'
import {townKey,absent,vendorsOf,quayGuard} from '../shared/citizens.js'
import {stallsOpen} from '../shared/attend.js'
import {footMark} from './waypoint.js'
import {matter} from '../shared/conditions.js'
import {lootOffer,lootModels} from './loot.js'
import {speakerBeforeLoot} from './peopleRegistry.js'
import {trap,thrown} from '../shared/weapons.js'
import {armedTool} from '../shared/arms.js'
import {burden,pileDistance,chestSize,nearby,suppliesAt} from '../shared/goods.js'
import {buildingNeeds} from '../shared/checklists.js'
import {owns} from '../shared/kit.js'
import {pocketLine} from './pocket.js'
import {atShanty} from '../shared/shanty.js'
import {boatless,shipless,noShip,startSpot,needsCanoe} from '../shared/start.js'
import {behind as hidden,walled,screened} from '../shared/sightline.js'
import {pad,cap,buttonNames,stickName} from './pad.js'
import {quickFood} from '../shared/consume.js'
import {cabinOffer} from './cabinUse.js'
import {inEngine,inRoom,ladderSide,shipLocal} from '../shared/cabins.js'
import {gangway,atWheel,canBoard} from '../shared/gangway.js'
import {offerTrades} from './barter.js'
import {friendly,wayUp} from '../shared/crewmates.js'
import {plank,toWorld} from '../shared/galleyDeck.js'
import {swimSpeed,swimDepth,leaveWater,swimPrompt,wading} from './swimming.js'
import {nearbyGround,pierLanding,airRoom} from '../shared/lakeside.js'
import {wedged,clearSpot} from '../shared/unstuck.js'
import {roadThreat,byRoad,camps as marches} from '../shared/marches.js'
import {coves} from '../shared/anchorages.js'
import {prisonerPoint} from '../shared/campLife.js'
import {campPoint} from '../shared/combat.js'
import {Vector3,Euler} from 'three'
import {has,single,loadProps} from './props.js'
import {loadSurfaces} from './surfaces.js'
import {loadPlants} from './foliage.js'
import {dressFigures} from './figures.js'
import {askHeads} from './heads.js'
import {province,prepareScenery} from './province.js'
import {atTitle,nextTask} from './landing.js'
import {graphics,firstQuality} from './gpu.js'
import {loadAtlas} from './atlas.js'
import {sites,siteById} from '../shared/sites.js'
import {buildersFor} from './siteBuilders.js'
import {ports as knownPorts} from '../shared/harbors.js'
import {distance,plans,brushAt,miningGrade,reach,underMallet} from '../shared/rules.js'
import {worked} from '../shared/earthArchive.js'
import {digCheck} from '../shared/digging.js'
import {buildName} from '../shared/rooms.js'
import {realmLand,townAt,roomToRise} from '../shared/lakeside.js'
import {shores} from '../shared/harbors.js'
import {castMember} from '../shared/cast.js'
import {buildTalk} from '../shared/settle/kit.js'
import {marketPage,parcelTalk} from './marketBook.js'
import {ensureSiteText} from './dialogueStream.js'
import {cartWork,layMine} from './mineGuide.js'
import {looseRoof,airLimit,packableMine,trackAt} from '../shared/mineWorks.js'
import {nearestLadder,rungOf,climb,dismount,pace as climbing,ridePace,progress as rungAt} from '../shared/ladders.js'
import {partOf} from '../shared/holds.js'
import {seams,seamAt} from '../shared/materials.js'
import {aimLog,settleTime,treeStrikes,rockStrikes} from '../shared/woods.js'
import {aimGrove,inBoughs} from '../shared/grove.js'
import {hints,footHints} from './controlHints.js'
import {beltSlots,toolLine} from './pack.js'
import {title} from '../shared/kit.js'
import {icon} from './icons.js'

let layLine
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))

import {crewBearings} from './crewTags.js'
import {pointBearings} from './company.js'
import {makeCrowd} from './crowd.js'
import {makeHulls} from './hulls.js'
const floating=new Vector3()
const minutes=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
let preparing
export async function prepareLanding(renderer,g,point){
 const {options}=g
 if(preparing||!atTitle())return
 graphics(renderer.gpu.chip)
 async function dressing(){
  for(const load of [dressFigures,askHeads,loadPlants,loadSurfaces,loadProps]){
   await nextTask()
   if(!atTitle())return
   Promise.resolve(load(renderer)).catch(()=>{})
  }
 }
 const [base]=await Promise.all([loadAtlas(point?.x,point?.z),firstQuality(renderer.gpu.device,options),dressing()])
 await nextTask()
 if(!atTitle())return
 const quality=renderer.gpu.quality=options.quality
 warmRipples(renderer.gpu.device,quality).catch(()=>{})
 await nextTask()
 if(!atTitle())return
 // Keep one chart and a single detached scene. The server's earth edits
 // are added only once the real player and their exact position arrive.
 const chart=realmLand(base)
 preparing=prepareScenery(renderer,chart,g,quality,point||startSpot(base))
 await preparing
}

export function survey(p){
 // At sea the port on the ship is where she left, often several tiles away.
 const port=!p?.ship?.active&&p?.ship?.port&&knownPorts.find(o=>o.id===p.ship.port)
 const x=p?.travel?.x??port?.landX??p?.ship?.x,z=p?.travel?.z??port?.landZ??p?.ship?.z
 const atlas=loadAtlas(x,z).then(async chart=>{
  if(x!=null&&z!=null)await chart.ensureAt(x,z,2000)
  return chart
 })
 // A late builder used to bring its shaders several frames after landing.
 // Start those imports while the survey has priority over the same queue.
 if(x!=null&&z!=null)for(const s of sites){
  if(Math.hypot(s.x-x,s.z-z)<(s.view||700))buildersFor(s.build||s.id,s.id)
 }
 return atlas
}
export async function crossing(g,view,api){
 const {mode,send,note,resume,dialog,write,stock}=api
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 g.postLean=(camera,q)=>{if(!g.options.steadyDeck&&!reduce.matches)leanAtPost(camera,q,g.w.time)}
 const targetPoint=new Vector3()
 const start=performance.now(),atlasP=survey(g.p)
 // The first crowd cannot stand on the pier until the shared faces
 // arrive. Start both parcels alongside the survey, before props and
 // the ground sheets occupy the stream slots.
 dressFigures(view.renderer);askHeads()
 // The mail crosses the starting pier too. Start the small model now
 // so its paint and glass are ready for the hidden draws on foot.
 bringRides(view.renderer)
 loadProps(view.renderer);loadSurfaces(view.renderer);loadPlants(view.renderer)
 const base=await atlasP
 const ready=await preparing?.catch(()=>null)
 preparing=null
 const reuse=ready&&ready.quality===g.options.quality&&ready.chart.source===base
 if(ready&&!reuse){
  ready.dispose()
  view.renderer.shadowMap.enabled=g.options.quality!=='low'
 }
 const chart=reuse?ready.chart:realmLand(base)
 // Cuts can arrive while the province is still loading.
 g.shore=chart
 g.earth.forEach(chart.apply)
 performance.measure('ship.atlas',{start})
 g.hold=view.hold
 g.view=view
 const env=await province(view.renderer,chart,g,api,reuse?ready:null)
 view.mount()
 g.scenery=env.scene
 g.tender=tender(g,env,chart)
 g.people.contact=contact
 g.townAt=()=>g.walker&&townAt(chart,g.walker.x,g.walker.z)
 // Out at the end of the pier, with a ship of one's own lying off it.
 g.pierEnd=()=>{const t=g.townAt();if(!t)return null;const e=t.world(0,t.tip);return {x:e.x,z:e.z,y:1.4}}
 // Where she can be got at: down the plank if she lies alongside, or from the end
 // of the pier if she is too long for it.
 g.dock=()=>gangway(chart,g.w.province,g.p.ship)
 g.canBoard=()=>canBoard(g.dock(),g.walker,g.p.ship)
 let ailing=0
 const berth=()=>{const d=g.dock();return d?.foot||d?.distant}
 g.moored=()=>{const q=g.walker;return q&&!q.swim&&!q.row&&g.canBoard()}
 g.shipSide=()=>{const dock=g.dock();return dock?.foot?{...dock.foot,y:dock.low+1}:dock?.distant}
 g.solid=(x,z)=>townAt(chart,x,z)?.lensBlocked(x,z)
 const move=(op,data={})=>send('expedition',{op,...data}),crowd=g.crowd=makeCrowd(g),hulls=makeHulls(g);g.shoves=hulls.shove
 let navy,navyLoad,navPending=false,openSeq=0,vx=0,vz=0,last=-1,nextStep=0,jump=0,wasJump=false,rising=false,spring=-9
 function prepareNavy(){
  if(navy)return Promise.resolve(navy)
  return navyLoad??=(async()=>{
   const start=performance.now(),{makeNavy}=await import('./navy.js')
   navy=makeNavy(env.scene,g,chart,{send,note,pause:api.pause,ashore:port=>move('land',{port}),wave:env.sea.wave})
   const {makeMonsters}=await import('./monsters.js')
   g.monsters=makeMonsters(env.scene,g,{send,note,wave:env.sea.wave,quality:g.options?.quality})
   performance.measure('ship.navigation',{start})
   return navy
  })().catch(e=>{navyLoad=null;throw e})
 }
 // Foot positions sent after taking the ladder would put the player
 // straight back in the water when the round trip takes more than a frame.
 let boarding=0
 function transfer(op){
  if(boarding>g.clock)return
  boarding=g.clock+3
  const q=g.walker
  move(op,op==='haul'?{x:q.x,z:q.z,yaw:q.yaw}:{rev:g.p.ship.rev})
 }
 const board=()=>{
  if(boatless(g.p))return note(noShip)
  if(g.p.ship.active)return api.board()
  if(g.canBoard())transfer('board')
 }
 // Put the last stroke on the wire before asking to climb. Once
 // aboard, a late swimming packet can pull us back over the side.
 function takeHold(go){
  if(boarding>g.clock)return
  if(g.walker?.swim)pose()
  boarding=g.clock+3
  go()
 }
 // A clan friend's ship lying near enough to get aboard.
 function friendShip(q){
  for(const o of g.players||[]){
   if(!friendly(o,g.p))continue
   const s=o.ship,way=wayUp(chart,g.w.province,s,q);if(!way)continue
   const plank=way==='plank'&&gangway(chart,g.w.province,s).deck
   return {plank,climb:way==='climb',text:(way==='climb'?'Climb aboard ':way==='plank'?'Go aboard ':'Row out to ')+o.name+'’s '+s.name,go:()=>takeHold(()=>send('mate',{op:'aboard',id:o.id}))}
  }
  return null
 }
 const boardingOffer=text=>boatless(g.p)?{still:true,text:needsCanoe(g.p)?'Use your canoe · Launch from shallow water':noShip,go:()=>{}}:{text,go:board}
 async function open(yard=true,row=true){
  if(navPending||g.tender.active)return
  if(row&&yard&&g.walker&&g.tender.start(g.walker,()=>open(true,false)))return
  navPending=true
  const seq=++openSeq
  try{
   await prepareNavy()
   if(seq!==openSeq||g.mode==='menu')return
   // From the wheel one goes up and out over the water, not somewhere else.
   if(!yard&&g.walker)g.homeward={at:g.clock,secs:2.6,from:env.camera.position.clone(),turn:env.camera.quaternion.clone()}
   leaveWater(g);g.walker=null;g.navPaused=false
   if(yard)move('yard')
   mode('nav')
   // The next regular frame draws her. Rendering here, in a socket
   // callback outside paintWorld(), would block on every new shader.
   navy.open()
  }finally{navPending=false}
 }
 function haul(){
  const q=g.walker
  if(pierLanding(townAt(chart,q.x,q.z),q,g.w.province,chart))transfer('haul');else interact()
 }
 let posSeq=0
 function position(m){
  if(m.refused){boarding=0;return}
  if(m.travel&&chart.hasAt&&!chart.hasAt(m.travel.x,m.travel.z,200)){
   const seq=++posSeq
   return chart.ensureAt(m.travel.x,m.travel.z,1500).then(()=>{if(seq===posSeq)return applyPosition(m)},()=>{if(seq===posSeq)return applyPosition(m)})
  }
  posSeq++
  return applyPosition(m)
 }
 async function applyPosition(m){
  if(m.placed)g.placed=m.placed
  if(g.footsteps?.correct(m))return
  // Up a ladder or over a rail there is a way between the two places.
  const gone=boarding>g.clock&&!m.haul&&g.walker&&m.travel?Math.hypot(m.travel.x-g.walker.x,m.travel.z-g.walker.z):0
  // A rented launch crosses open water. Keep the ordinary climb for a
  // swimmer at the ladder, even when the same ship has a launch.
  const pier=gone&&g.p.ship?.rented&&!g.walker.swim&&!g.walker.row&&!m.travel.swim&&
   !!g.walker.aboard!==!!m.travel.aboard&&g.dock()?.distant
  if(gone&&!pier)g.climb={at:g.clock,secs:Math.min(2.3,.75+gone*.05),from:env.camera.position.clone(),turn:env.camera.quaternion.clone()}
  boarding=0
  if(m.travel?.rung?.e==='track'&&g.walker&&!g.walker.rung)cartBack=m.travel.rung.at>0
  if(m.travel?.rung&&g.walker&&!g.walker.rung){g.grip={from:env.camera.position.clone(),at:g.clock,secs:.5,held:true};g.sound.play('wood',.6)}
  g.haul=m.haul&&g.walker?{x:g.walker.x,z:g.walker.z,at:g.clock,t:0}:null
  Object.assign(g.p,{travel:m.travel,district:m.district,atYard:m.atYard,flight:m.flight||null})
  if(m.travel){
   const entering=!g.walker||g.mode==='nav'||g.navPaused
   g.navPaused=false
   if(entering){
    if(m.docked)g.docked={at:g.clock,secs:2.2,from:env.camera.position.clone(),turn:env.camera.quaternion.clone()}
    const over=m.boarders?.op==='over'
    if(over)g.boarders.leap(m,env.camera)
    navy?.close(over?g.boarders.keep:m.travel.fall?env.keepHull:null)
    env.camera.clearViewOffset()
   }
   if(!entering&&m.travel.swim&&g.swimmer?.active){
    g.swimmer.depth=m.travel.depth||0
    g.swimmer.vertical=0
   }else leaveWater(g)
   const was=g.walker,next=structuredClone(m.travel),f=next.fall
   // A jump goes on through a change of floor: same eyes, same way.
   if(f&&entering){
    const e=new Euler().setFromQuaternion(env.camera.quaternion,'YXZ')
    next.yaw=-e.y;next.pitch=Math.max(-1.45,Math.min(1.45,e.x))
   }else if(was&&(f||m.soft||was.fall)){
    if(next.deck)next.deck.yaw+=was.yaw-next.yaw
    next.yaw=was.yaw;next.pitch=was.pitch
    g.footsteps.blend({x:was.x,z:was.z,y:was.y+(was.lift||0)},next)
   }
   g.walker={...next,lift:0}
   vx=vz=jump=0
   if(pier)g.tender.start(pier,null,!!next.aboard)
   if(entering){
    if(m.rowing)g.tender.start(g.walker)
    if(m.receipt){
     const line=m.receipt.replace(/^Freight delivered to /,'').replaceAll('&','&amp;').replaceAll('<','&lt;')
     g.places.say('Freight delivered',line,{now:true,urgent:true,time:6})
     g.sound.play('coin',.7)
    }
    nextStep=g.walker.steps+1.45
    g.helm=null
    if(g.mode==='loading')view.renderer.late.people=view.renderer.late.all=true
    // A jump continues in the next frame. Drawing in this socket callback
    // would compile the first water-level view synchronously, then draw twice.
    if(!f||g.mode==='loading'){
     const landing=env.onFoot(.016,g.walker,true)
     if(landing)await landing
    }
    if(m.district&&!m.boarders&&armedTool(g.p.tool))g.stowTool?.()
    resume()
   }
  }
 }
 function contact(id,role){
  const town=g.townAt(),i=town?.npc.findIndex(n=>n.role===role)
  if(town?.port.id!==id||i<0)return
  const stop=g.w.province.justice?.stops?.[townKey(id,i)]
  if(stop?.until>g.w.time&&stop.by!==g.p.id)return note('Already speaking to somebody.')
  const site={...town.port,town:true},person={...castMember(id,role),id:role}
  const mark={id:role,personId:role,face:g.towns.person(id,i)?.actor,talk:buildTalk(site,{...person,craft:person.title})}
  if(role==='market'){
   mark.trade=()=>marketPage(g,id,send)
   mark.parcels=()=>parcelTalk(g,site,mark,api)
  }
  api.converse(site,mark)
 }
 // A stall on the square, with whoever keeps it behind the counter.
 function stand(town,q){
  if(!town||!stallsOpen(g.w.time))return null
  const from=town.npc.length+town.paths.length
  for(const [i,v] of vendorsOf(town).entries()){
   if(v.fare||v.shop||v.angler||v.host||v.guest||absent(g.w,townKey(town.port.id,from+i)))continue
   const at=town.world(v.x,v.z);if(distance(q,at)<2.9&&Math.abs(q.y-v.y)<1.2)return {x:at.x,z:at.z,y:v.y}
  }
  return null
 }
 // A thing at a landmark is read where it stands. Anything that moves or can
 // be carried away is asked of the server.
 async function handle({site,mark}){
  if(mark.doing?.do==='ledger')return openLedger(g,site,mark,api)
  if(mark.talk)return api.converse(site,mark)
  if(mark.read&&(mark._slim||site?.settle?._h&&!site.settle._loaded)){try{await ensureSiteText(site)}catch{return}}
  // Something listened to is told while one stands there and hears it.
  if(mark.hear){
   const book=g.w.province.sites,[title,text,after]=mark.hear,still=after&&(mark.hush?silenced(book,mark.hush):hushed(book)),said=still?after:text
   // Longer ones turn a page.
   const parts=said.split('<br><br>'),cut=said.length>260?Math.ceil(parts.length/2):parts.length,card=(l,now)=>{const text=l.join('<span class="gap"></span>');if(text)g.places.say(title,text,{kind:site.name,time:3.2+text.length*.038,reading:true,now})}
   card(parts.slice(0,cut),true);card(parts.slice(cut),false)
   if(!still&&mark.id==='caller')setTimeout(()=>g.isle.say('“'+String(g.p.name).replace(/[<>&]/g,'')+'.”'),4200)
   return send('site',{site:site.id,mark:mark.id})
  }
  if(mark.read)api.letter(...(typeof mark.read==='function'?mark.read(g.w):mark.read),site.name)
  if(!mark.read||mark.once)send('site',{site:site.id,mark:mark.id})
  else g.sound.play('page',.8)
 }
 let sleepy=-9
 g.charted=()=>navy?.page()==='map'
 // Everything E could mean from here, and what it would do. The words on the
 // screen and the key itself both ask this, so they cannot disagree. Whoever is
 // looked at comes before whatever is merely close, and people before things.
 const syncCart=q=>{
  const sc=g.p?.travel?.cart||null
  if(Boolean(q.cart)!==Boolean(sc)||q.cart?.seat!==sc?.seat||q.cart?.id!==sc?.id){
   q.cart=sc?{...sc}:null
   if(!sc&&g.p?.travel){q.x=g.p.travel.x;q.y=g.p.travel.y;q.z=g.p.travel.z;q.cave=g.p.travel.cave}
  }
 }
 // Only take the walk controls while the server has us at the handles.
 function offer(danger){
  const q=g.walker,p=g.p
  if(!q||g.sitting.busy||p.practice)return null
  if(!danger){
   const work=lineOffer(g,q,send)||millOffer(g,q,send)
   if(work)return work
  }
  if(g.handiwork?.busy&&!danger)return g.handiwork.offer()
  if(p.doing?.track){
   const {track,k}=p.doing
   if(k==='dive'){
    const dp=divePos(g.w.province.sites.state[track.site+'.dive'],g.w.time)
    const stat=Math.round(dp.drop)+' m · air '+Math.round(dp.air*100)+'% · '+dp.remaining+' s'
    if(!track.role&&dp.touchdown&&!dp.found)return {text:'Hook the salvage · '+stat,go:()=>send('doing',{k:'salvage'})}
    return {text:'Leave · Forward to pump, back to haul · '+stat,go:()=>send('doing')}
   }
   const action={churn:'pedal',saw:'pull',treadCart:'pump, back to brake'}[k]
   return {text:'Step away'+(action?' <span class="hint">Forward or jump to '+action+'</span>':''),go:()=>send('doing')}
  }
  if(q.floatPost){
   const job=!danger&&g.jobs?.offer()
   if(job)return job
   const offer=atPost(q,p.ship,g.w.fleet,g.w.time)
   return offer&&{text:offer.text,go:()=>{pose();move('visit',{key:offer.key})}}
  }
  syncCart(q)
  const siteLabel=o=>(typeof o.mark.label==='function'?o.mark.label(g):o.mark.label)+(o.mark.steps&&o.site.winds?` <span class="hint">facing ${o.site.winds[g.w.province.sites?.state[o.site.id+'.'+o.mark.id]||0]}</span>`:'')
  const siteAction=o=>({talkKey:o.mark.talk?o.site.id+'.'+o.mark.id:null,text:siteLabel(o),go:()=>handle(o)})
  const ride=g.transport.offer(q)
  if(ride&&!ride.atHorse){
   if(q.ride&&!danger&&g.transport.canReach?.(q)){
    const spot=g.sites.at()
    if(spot)return {saddle:true,focus:true,...siteAction(spot)}
   }
   return ride
  }
  const serving=g.cook.finish()
  if(serving)return serving
  const hurt=g.party?.near();if(hurt)return {text:g.party.label(hurt)+g.party.meter(),go:()=>g.party.help()}
  const visit=!danger&&!p.preview&&g.w.province.icebound&&winterOffer(g.w.province,q,g.w.time)
  if(visit)return {text:visit.text,go:()=>send('hail',{id:visit.b.id,op:visit.op})}
  const booth=stallAt(q)
  if(booth&&!danger&&onSheet(chart,q)&&!p.preview&&fairOpen(chart,g.w))return {text:booth.text,go:()=>send('snow',{trade:true})}
  const lid=reachChest(g.w,p,q,chart)
  if(lid)return {bottle:true,text:lid.label,go:()=>send('treasure',{op:'open',id:lid.id})}
  const bottle=bottleAt(g.w.province.drift,q)
  if(bottle)return {bottle:true,text:'Pick up bottle',go:()=>send('bottle',{id:bottle.id})}
  if(q.swim){const meet=g.meetings?.offer(q);if(meet)return meet}
  const bag=lootOffer(g,chart,q)
  if(bag){
   const speaker=speakerBeforeLoot(g,q,danger)
   return speaker?.site?{focus:true,...siteAction(speaker)}:speaker||bag
  }
  if(q.deck)return g.galley.offer(q)
  const stock=g.pens?.carry(q);if(stock)return stock
  if(ladderSide(p.ship,q))return {text:'Climb aboard '+p.ship.name,go:()=>takeHold(()=>send('cabin',{op:'climb'}))}
  if((q.swim||q.row)&&boarding<=g.clock){const theirs=friendShip(q);if(theirs)return theirs}
  if(q.aboard){
   const pos=shipLocal(p.ship,q),cabin=pos&&cabinOffer(g,{...pos,pitch:q.pitch,posture:q.posture});if(cabin)return cabin
   if(inRoom(p.ship,pos)||inEngine(p.ship,pos))return g.people.offer(pos,p.ship.id)
   const dock=g.dock()
   if(atWheel(dock,q))return {text:'Cast off '+g.p.ship.name,go:()=>send('navy',{op:'depart',rev:g.p.ship.rev,port:g.p.ship.port})}
   if(dock&&!dock.distant&&g.p.ship.waiting&&distance(q,dock.deck)<1.8)return {text:'Climb down to the water',go:()=>transfer('downLadder')}
   const hand=g.people.offer(pos,p.ship.id);if(hand)return hand
   if(dock?.distant)return {soft:distance(q,dock.deck)>1.8,text:'Row back to the pier',go:()=>transfer('returnPier')}
   return null
  }
  if(boarding>g.clock)return {still:true,text:boarding-g.clock>2.65?'':'Waiting for the server to confirm your position…',go:()=>{}}
  if(q.gang){
   // At the foot of a plank the auctioneer can be within arm's reach.
   const contact=!danger&&g.people.offer(q)
   if(contact?.who&&contact.aim>.95)return contact
   return boardingOffer('Go aboard '+g.p.ship.name)
  }
  const take=g.fleet.offer(q);if(take)return take
  if(q.row){
   const work=g.jobs?.offer?.()
   if(work)return work
   const aboard=hulls.beside(q)
   if(aboard&&!boatless(g.p))return boardingOffer('Climb aboard '+aboard.name)
   const wonder=g.sites.at()
   if(wonder)return siteAction(wonder)
   const meet=g.meetings?.offer(q)
   if(meet)return meet
   const out=g.skiffs.offer(q);if(out&&!out.soft)return out
   if(aboard)return boardingOffer('')
   const packet=g.hail?.near();return packet?{soft:true,text:g.hail.verb(packet),go:()=>g.hail.hail(packet)}:out
  }
  const field=g.w.province.fields?.filter(o=>o.by===g.p.id&&o.landed&&(trap(o.k)||o.k==='throwknife'||o.k==='spear')&&distance(o,q)<2.9&&Math.abs(q.y-o.y)<1.86).sort((a,b)=>distance(a,q)-distance(b,q))[0]
  if(field)return {focus:true,text:field.catch?'Collect catch':field.k==='spear'?'Pick up hunting spear':'Pick up '+thrown[field.k].name.toLowerCase(),go:()=>send('field',{op:'take',id:field.id})}
  const beast=g.callers.at()
  if(beast)return {text:g.callers.label(beast),go:()=>g.callers.use()}
  const grubb=g.raids.at()
  if(grubb)return {text:g.raids.label(grubb),go:()=>g.raids.talk(grubb)}
  const rogue=g.thief.near()
  if(rogue)return {text:g.thief.prompt(rogue),go:()=>g.thief.use(rogue)}
  if(q.cart)return {text:q.cart.seat===0?'Step out of cart &nbsp;·&nbsp; <kbd>W</kbd> Push &nbsp;·&nbsp; <kbd>S</kbd>/<kbd>Space</kbd> Brake':'Step out of cart',go:()=>send('cave',{op:'cart',cave:q.cart.cave,id:q.cart.id})}
  if(q.rung?.e==='track'){
   const r=q.rung,at=cartBack?r.y1-r.at:r.at
   const keys=pad.on?'Left stick forward or back':'<kbd>W</kbd> Forward &nbsp; <kbd>S</kbd> Back'
   return {still:true,text:keys+' · '+Math.round(at)+' / '+r.y1+' m · Step off at either end',go:()=>{}}
  }
  if(q.rung?.e==='shaft'){
   const lift=rungOf(g.w.province,chart,q)?.hoist
   const keys=pad.on?'Left stick up or down':'<kbd>W</kbd> Up &nbsp; <kbd>S</kbd> Down'
   return {still:true,text:(lift?'Lift':'Ladder')+' · '+Math.ceil(q.rung.y1-q.y)+' m to landing · '+keys,go:()=>{}}
  }
  if(q.rung)return {still:true,text:pad.on?'Left stick up or down to climb':'<kbd>W</kbd> Climb up &nbsp; <kbd>S</kbd> Climb down',go:()=>{}}
  const ladder=nearestLadder(g.w.province,chart,q)
  if(ladder?.e==='track'){
   const crew=cartWork(ladder.b)
   return {text:(ladder.down?'Ride back':'Ride the cart')+' · '+ladder.y1+' m'+(crew?' · '+crew:''),go:()=>transfer('climb')}
  }
  if(ladder)return {shaft:ladder.e==='shaft',text:ladder.hoist?'Ride the lift':ladder.down?'Climb down the ladder':'Climb the ladder',go:()=>{transfer('climb')}}
  const hall=g.halls.near();if(hall?.busy||hall?.v>=3)return hall.busy?null:hall
  const errand=g.town.sending
  if(errand)return {errand,go:()=>g.town.point()}
  let best=null
  const add=(v,at,o)=>{
   if(at?.x!==undefined&&at.x!==null&&Math.hypot(at.x-q.x,at.z-q.z)>.9&&walled(town,q,at))return
   if(at){
    const dx=at.x-q.x,dz=at.z-q.z,d=Math.hypot(dx,dz),facing=d<.35?1:(dx*Math.sin(q.yaw)-dz*Math.cos(q.yaw))/d
    // A ship is a big thing to do by mistake with one's back to it.
    if(o.ahead&&d>1.2&&facing<.5)return
    // Nobody is offered whom one cannot see, and what the middle of the screen is
    // on comes before what is only near it.
    if(o.focus&&d>1&&facing<.7)return
    v+=facing*2-d*.35+(d>.6&&facing>.965?.6:0)
   }
   if(!best||v>best.v)best={...o,v}
  }
  const dry=!q.swim,town=townAt(chart,q.x,q.z)
  const fixture=g.door()||g.workshop.interact()
  if(dry&&!q.deck){
   // A parked horse used to claim E even when looking past its flank
   // at the dog or the nest. Score all three against the same sightline.
   if(ride?.atHorse)add(ride.still?.4:2.8,ride.atHorse,{focus:true,...ride})
   g.pens?.near(q,add)
   if(!danger)g.cook.offer(chart,q,add)
   if(!danger)g.herbs?.offer(q,add,send)
   // A print at the lip of the hole must not hide the blade or
   // follow the digger down the shaft.
   // A track under the floor cannot take precedence over a station in sight.
   if(!danger&&!fixture)g.wild?.offer?.(q,(score,sign,action)=>{
    if(Math.abs(sign.y-q.y)<=2.1)add(score,sign,p.tool==='shovel'?{...action,soft:true}:action)
   })
   const list=nearby(g.w,{...g.p,travel:q})
   for(const c of list){
    const open=()=>g.inventory.open(c)
    if(c.at==='pile'){
     const pile=g.w.province.piles.find(o=>o.id===c.id)
     add(2.1,pile,pile.timber&&pile.goods.wood?{text:'Pick up timber · '+pile.goods.wood,go:()=>send('goods',{op:'take',id:pile.id})}:{text:'Open pile',go:open})
    }else if(c.vehicle)continue
    else if(c.at==='chest'){
     const b=g.w.province.builds.find(o=>o.id===c.id)
     add(2.4,b,{ahead:true,text:'Open '+c.name.toLowerCase(),go:open})
    }else if(c.at==='store'){
     for(const b of g.w.province.builds)if(b.kind==='store'&&b.done&&pileDistance(q,b)<5)
      add(1.5,b,{ahead:true,text:'Open store',go:open})
    }else if(c.at==='held')add(2.3,g.p.goodsQuay.market,{text:'Collect waiting goods',go:open})
    else if(c.at==='hold'&&!shipless(g.p)){
     const at=g.p.goodsQuay?.pier||berth()
     if(at&&distance(q,at)<3.6)add(1.05,at,{ahead:true,text:'Open ship’s hold',go:open})
    }
   }
   for(const b of g.w.province.builds)if(b.locked&&chestSize(b)&&!ours(b.owner,g.p)&&pileDistance(q,b)<=3){
    const text='Locked by '+b.by+'.'
    add(2.4,b,{ahead:true,text,go:()=>note(text)})
   }
  }
  if(fixture)add(1.9,null,{text:fixture[0],go:fixture[1]})
  const caveItem=caveOffer(g,send)
  if(caveItem)add(1.5,caveItem,{focus:true,text:caveItem.text,go:caveItem.go})
  const iceWar=g.w.fleet?.battle?.ice&&battleOffer(g.w.fleet,g.p,g.w.province.enemies)
  if(iceWar)add(.96,null,{focus:true,text:iceWar.text,go:()=>send('war',{id:iceWar.id})})
  const sideJob=g.jobs?.offer?.()
  if(sideJob?.urgent||sideJob?.underwater)return sideJob
  if(sideJob)add(.98,sideJob.at,{focus:sideJob.focus,text:sideJob.text,go:sideJob.go})
  const load=g.haulage?.offer(q);if(load)add(.9,load.at,{focus:true,...load})
  const spot=g.sites.at()
  if(spot&&(!spot.mark.talk||!screened(q,spot.at,g.w.province.sites)))add(spot.mark.force?1.9:spot.mark.talk?1.05:.95,spot.at,{focus:true,...siteAction(spot)})
  const shopOffer=g.shops.offer()
  if(shopOffer)return shopOffer
  const sale=g.dealers.at();if(sale)add(.9,sale.at,{focus:true,...sale})
  const echo=g.echoes.at()
  if(echo)add(2.35,null,{focus:true,text:g.echoes.verb(echo),go:()=>g.echoes.use(echo)})
  const person=!danger&&dry&&g.people.offer(q),who=person?.who
  if(!danger&&dry&&!q.row&&g.barter)offerTrades(g,q,add,fixture||person?.first,best?.talkKey)
  if(person?.priority>=1)add(person.priority,person.at,person)
  // The way out stays open whatever is coming down the street.
  // Only for somebody who has walked out to her, and never over the person
  // they are looking at.
  // Before Osric's chapter a shipless skipper can launch the canoe
  // again here. The inactive ship must not take the prompt at the pier.
  if(dry&&g.moored()&&!needsCanoe(g.p)&&!(person?.aim>.95)){
   const dock=g.dock()
   add(!g.p.ship.total&&!best?.who?1.9:1.2,dock.foot||dock.distant,{ahead:true,...boardingOffer((dock.foot?'Go aboard ':'Row out to ')+g.p.ship.name)})
  }
  const galley=g.galley.pier()
  if(galley)add(dry?1.5:3,dry?toWorld(galley.at,plank.x,plank.z):null,{ahead:true,text:g.galley.verb(galley),go:()=>g.galley.board(galley)})
  const hooks=dry?null:g.boarders.climb(q);if(hooks)return hooks
  const lying=dry&&g.p.ship?.active&&g.p.ship.anchor&&g.p.ship.hp>0&&q.y<.9&&distance(q,g.p.ship)<75?g.p.ship:null
  if(lying)add(2.4,null,{soft:true,text:(lying.boundUntil>g.w.time?'Climb aboard ':'Row out to ')+lying.name,go:()=>api.board()})
  // Looking up the plank, the captain on deck is often directly in the
  // way. Offer the ship before a trade with the captain.
  const theirs=dry&&friendShip(q)
  if(theirs?.plank)add(3,theirs.plank,{ahead:true,...theirs})
  else if(theirs)add(2.4,null,{soft:true,...theirs})
  const rungs=dry?null:hulls.ladder(q)
  if(rungs)add(2.6,null,boardingOffer('Climb aboard '+rungs.name))
  if(dry){
   for(const c of [...marches,...coves]){
    const st=g.w.province?.encounters?.[c.id]
    if(!st?.spawned||st.retired||distance(q,c)>30)continue
    if(c.prisoner&&!st.freed){
     const at=prisonerPoint(c)
     if(at&&distance(q,at)<2.8)add(1.1,at,{focus:true,text:'Untie '+at.name,go:()=>send('combat',{move:'free',camp:c.id})})
    }
    if(c.objects){
     if(!st.gunSpiked){
      const fg=c.objects.find(o=>o[0]==='fieldgun')
      if(fg){
       const at=campPoint(c,fg[1],fg[2])
       if(distance(q,at)<3.4)add(1.15,at,{focus:true,text:'Spike the field gun',go:()=>send('combat',{move:'spike',camp:c.id})})
      }
     }
     if(!st.chuteTripped){
      const ch=c.objects.find(o=>o[0]==='chute')
      if(ch){
       const at=campPoint(c,ch[1],ch[2])
       if(distance(q,at)<4.5)add(1.15,at,{focus:true,text:'Trip the log chute',go:()=>send('combat',{move:'chute',camp:c.id})})
      }
     }
    }
   }
  }
  const skiff=g.skiffs.entry(q)
  if(skiff)add(dry?1.6:3.2,dry?skiff:null,q.swim?{...skiff,go:()=>takeHold(skiff.go)}:skiff)
  if(danger||!dry)return best
  const board=g.galleys?.times.near(q)
  if(board)add(.2,board,{text:'Read the packet times',go:()=>g.galley.times(board.port)})
  const packet=g.ferry.near()
  if(packet)add(.9,g.ferry.at(packet),{text:g.ferry.verb(packet),go:()=>g.ferry.board(packet)})
  const watch=stallsOpen(g.w.time)&&quayGuard(town,g.w,q)
  if(watch)add(.25,watch,{focus:true,text:'Talk to '+guard.name,go:()=>api.converse({...town.port,town:true},{
   id:'fare',talk:guardTalk(g.w,g.p),face:g.towns.person('crown',watch.i)?.actor,pick:c=>{
    if(c.to==='paid')send('treasure',{op:'receipt',id:'fare'})
   }
  })})
  const counter=who?null:stand(town,q)
  if(counter)add(1.3,counter,{ahead:true,text:'Buy or sell goods  ·  '+town.port.name+' market',go:()=>marketPage(g,town.port.id,send)})
  const stall=g.town.stall(),resident=person?.person?.hold!=null&&person.at
  if(stall)add(resident?1.5:1.1,stall,{text:'Buy or sell goods  ·  '+stall.name,go:()=>g.town.counter(stall.hold)})
  const kid=g.youngsters.at()
  if(kid)add(.85,kid,{focus:true,text:g.youngsters.label(kid),go:()=>g.youngsters.talk(kid)})
  const bed=g.town.bunk()
  // Whoever is being looked in the face is spoken to first, however late it is.
  const met=[resident,kid].some(o=>{const dx=o?.x-q.x,dz=o?.z-q.z,d=Math.hypot(dx,dz);return d<2.3&&(dx*Math.sin(q.yaw)-dz*Math.cos(q.yaw))/d>.97})
  if(bed)add(met?1.7:bed===waitForNight?5.5:partOf(g.w.time)==='night'?3.1:2.3,null,{text:bed===waitForNight&&g.jobs.evening.waiting()?'Waiting for the others · Cancel':bed,go:()=>g.town.turnIn()})
  const foe=g.cards.near(town)
  if(foe)add(.4,town.world(town.cardSeat.x,town.cardSeat.z),{focus:true,text:g.p.beat?.length||g.p.cards?.length?'Three Waters with '+foe.name:'Sit down with '+foe.name,go:()=>g.cards.open(foe.id)})
  const fan=g.fans.near()
  if(fan)add(1,fan,{focus:true,text:g.fans.prompt(fan),go:()=>g.fans.talk(fan)})
  if(hall)add(hall.v+(hall.x===undefined?1.5:0),hall.x===undefined?null:hall,{focus:!hall.still,text:hall.text+(hall.hint?' <span class="hint">'+hall.hint+'</span>':''),still:hall.still,go:hall.go||(()=>{})})
  const rural=g.farms.near()
  if(rural)add(rural.v,rural.v>2?null:rural,{focus:rural.v<1.2,text:rural.text,go:rural.go})
  const civic=g.great.near()
  if(civic)add(civic.v,civic,{focus:true,text:civic.text+(civic.hint?' <span class="hint">'+civic.hint+'</span>':''),go:civic.go})
  const cat=g.cats?.near()
  if(cat)add(.74,cat,{focus:true,text:'Pet the cat',go:()=>g.cats.use(cat)})
  const pet=g.dogs?.near()
  if(pet)add(pet.pup?3:.75,pet,{focus:true,text:g.dogs.verb(pet),go:()=>g.dogs.use(pet)})
  const seat=g.seats.near()
  if(seat&&(seat.kind==='throne'||!hidden(town,q,seat)))add(-.5,seat,{soft:true,text:g.seats.verb(seat),go:()=>g.seats.use(seat)})
  if(person&&person.priority<1&&(!best||best.soft)&&!g.doorstep.near())return person
  if(best)return best
  const boat=g.hail?.near()
  if(boat)return {soft:true,text:g.hail.verb(boat),go:()=>g.hail.hail(boat)}
  const own=g.skiffs.carried(q);if(own)return {soft:true,...own}
  const door=g.doorstep.near()
  if(door)return {soft:true,text:g.doorstep.verb(door),go:()=>g.doorstep.knock(door)}
  return null
 }
 function interact(){
  if(g.sitting.interact())return
  const up=g.balloons.ends()
  if(up){
   if(up.t<6||up.left<40)return
   if(g.clock-sleepy<4)return send('flight',{op:'sleep'})
   sleepy=g.clock;return
  }
  const o=offer(roadThreat(g.w,g.walker))
  g.pressed(o?.text)
  if(o?.cook)g.cook.hold(o);else o?.go?.()
 }
 function pose(off){
  if(boarding>g.clock)return
  const {x,y,z,yaw,pitch,depth}=g.walker
  move('move',{x,z,y,yaw,pitch,depth,seen:Math.round(actorTime(g.w)*1000)/1000,sprint:!!g.sprinting,posture:posture(g.walker),...g.footsteps.packet(g.walker),...g.walker.rung?{rung:rungAt(g.walker),...typeof off==='string'?{off}:{}}:{},deck:g.walker.deck?{id:g.walker.deck.id,x:g.walker.deck.x,z:g.walker.deck.z,y:g.walker.deck.y,yaw:g.walker.deck.yaw,velocity:g.walker.velocity}:undefined,tool:g.p.tool,zone:g.zone,pressSeen:pressTime(g),guard:g.p.guard,aim:!!g.aim})
  last=g.clock
 }
 // Pushing and getting nowhere. Against a wall that is only fair. In a corner
 // with no way out of it they squeeze past, an arm's length or two and no more.
 let shove=0,gone=0,slip=null,stepOff=0,wasPump=false,pumpHold=0,wasBrake=false,hcStart=-1
 function budge(input,step,dt){
  if(Math.hypot(input.fwd,input.right)<.3||g.walker.swim){shove=gone=0;return}
  shove+=dt;gone+=step
  if(shove<1.1)return
  if(gone<.16&&wedged(chart,g.walker,g.w.province)){
   const q=g.walker,to=clearSpot(chart,q,g.w.province,{from:.15,far:2.4,room:[6,3]})
   if(to)slip={q,to,from:{x:q.x,y:q.y,z:q.z},at:g.clock,secs:.25+.12*Math.hypot(to.x-q.x,to.z-q.z)}
  }
  shove=gone=0
 }
 // Hand over hand. The eyes come round to the rungs once and are then their own.
 let rungs=0,cartBack=false
 function scale(q,input,dt){
  vx=vz=jump=0;g.pace=0;q.lift=0;leaveWater(g,q);wasJump=input.jump
  const l=rungOf(g.w.province,chart,q),grip=g.grip
  if(!l){pose();return}
  const t=grip?g.clock-grip.at:9,cart=l.e==='track',back=cart&&cartBack
  if(grip&&t<grip.secs){const k=1-Math.exp(-9*dt);q.yaw+=wrap(l.yaw+(back?Math.PI:0)-q.yaw)*k;q.pitch+=((cart?-.14:q.y>l.y1-1?-.42:.24)-q.pitch)*k}
  // The key that brought them here does not carry them straight off again.
  let want=Math.max(-1,Math.min(1,input.fwd))*(back?-1:1);if(grip?.held){if(Math.abs(want)<.2)grip.held=false;else if(want>0===rungAt(q)>(l.y0+l.y1)/2)want=0;else grip.held=false}
  if(t>.3&&Math.abs(want)>.15){
   const y=rungAt(q),before=cart&&trackAt(l.b,y),end=climb(q,want*(ridePace(l)||(input.run?climbing.run:climbing.walk))*dt,l),d=Math.abs(rungAt(q)-y);
   // Round a bend the rider's look goes round with the cart.
   if(cart){const p=trackAt(l.b,rungAt(q));q.yaw+=wrap(Math.atan2(p.dx,-p.dz)-Math.atan2(before.dx,-before.dz))}
   q.steps+=d;g.pace=Math.min(1,d/dt/3)
   if((rungs+=d)>.6){rungs=0;g.sound.play(ridePace(l)?'metal':'wood',.34)}
   if(end){
    pose(end);dismount(chart,g.w.province,q,l,end)
    if(end==='top'&&l.e!=='track')g.grip={from:env.camera.position.clone(),at:g.clock,secs:.55}
    nextStep=q.steps+1.2;g.sound.play('wood',.55);return
   }
  }
  if(g.clock-last>.074)pose()
 }
 function walk(input,dt){
  const q=g.walker
  if(q.rideSite&&g.mode!=='play')carryOnMovingSite(q,g.w.time,g.w.province.sites?.state)
  syncCart(q)
  g.lean=input
  if(q.fall){
   // Hold the predicted landing until the lake names the deck or shore.
   const f=q.fall
   if(f.landed)return
   const {slow}=burden(g.p),pace=(input.run&&slow<.5?8.1:footPace(q))*onFoot(g.p,q)*walkingFactor(g.p,g.w.time)*(1-slow*.5)/Math.max(1,Math.hypot(input.fwd,input.right))
   const c=Math.cos(q.yaw),s=Math.sin(q.yaw)
   steerFall(f,pace*(input.fwd*s+input.right*c),pace*(input.right*s-input.fwd*c),dt)
   wasJump=input.jump;g.leaping=f.vy
   const hit=landFall(q,dt,chart,g.w,g.players)
   if(hit)f.landed=true
   if(hit||g.clock-last>.074)pose()
   // Another ship's deck is hers to give. On the pier and in the water they go straight on.
   if(hit&&!hit.s){
    vx=f.vx;vz=f.vz;jump=g.leaping=0
    delete q.fall
    g.steps+=.2;nextStep=q.steps+1.2
    if(!q.swim)footfall(g,q,chart,q.x,q.z,vx,vz)
   }
   return
  }
  if(q.ride){vx=vz=jump=0;return}
  if(slip){
   const {to,from}=slip,t=Math.min(1,(g.clock-slip.at)/slip.secs),k=t*t*(3-2*t)
   if(slip.q!==q||g.mode!=='play'){slip=null;return}
   for(const i of ['x','y','z'])q[i]=from[i]+(to[i]-from[i])*k
   vx=vz=jump=0;q.lift=0;g.pace=0;if(t>=1)slip=null;if(g.clock-last>.074)pose();return
  }
  if(q.deck&&g.galley.steer(input)){vx=vz=jump=0;g.pace=0;q.lift=0;if(g.clock-last>.1)pose();return}
  if(g.p.flight){vx=vz=jump=0;g.pace=0;if(g.clock-last>.12)pose();return}
  if(g.mode==='play'&&g.p.doing?.track){
   const {k,track:tr}=g.p.doing
   if(tr.start!==hcStart){
    hcStart=tr.start;wasPump=wasBrake=false;pumpHold=stepOff=0
    const st=siteById.get(tr.site)
    if(st&&['dive','treadCart','churn','saw'].includes(k)){
     q.yaw=-(st.yaw||0)+(k==='dive'||k==='treadCart'?(tr.role?0:Math.PI):(tr.role?-1:1)*Math.PI/2)
     q.pitch=-.12
    }
   }
   const action={churn:'pedal',saw:'pull',treadCart:'pump',dive:'pump'}[k]
   const held=input.jump||input.fwd>.45,back=input.fwd<-.5
   if(!held)pumpHold=0
   else if(action){
    pumpHold+=dt
    const repeat=k==='churn'?.62:k==='saw'?.72:k==='dive'?.58:.64
    if(!wasPump||pumpHold>=repeat&&(k!=='dive'||tr.role)){send('doing',{k:action});pumpHold=0}
   }
   if(k==='treadCart'&&back!==wasBrake)send('doing',{k:'brake',on:back?1:0})
   if(k==='dive'&&back&&!wasBrake)send('doing',{k:'haul'})
   wasPump=held;wasBrake=back
   stepOff=Math.abs(input.right)>.6||back&&k!=='dive'&&k!=='treadCart'?stepOff+dt:0
   if(stepOff>.42){stepOff=0;send('doing')}
   vx=vz=jump=0;g.pace=0;q.lift=0;return
  }
  if(g.mode==='play'&&g.sitting.step(input,dt)){vx=vz=jump=0;g.pace=0;q.lift=0;return}
  if(g.haul){
   const h=g.haul
   h.t=Math.min(1,(g.clock-h.at)/.83)
   if(h.t<1)return
   g.haul=null
   g.sound.play('wood',.65)
  }
  if(boarding>g.clock){vx=vz=0;g.pace=0;return}
  if(q.row&&g.mode!=='play'){g.skiffs.step(input,dt);return}
  const building=g.mode==='survey'&&g.survey.first&&!g.survey.palette
  if(g.mode!=='play'&&!building||g.ferry.on||g.youngsters.held()||g.p.justice?.until>g.w.time){
   vx=vz=0;g.pace=0;return
  }
  if(q.row){leaveWater(g,q);vx=vz=jump=0;g.skiffs.step(input,dt);return}
  if(q.cart){leaveWater(g,q);vx=vz=jump=0;caveCartStep(g,q,input,dt,send);if(g.clock-last>.074)pose();return}
  if(q.rung)return scale(q,input,dt)
  const slow=willingPace(g.p,g.w.time,burden(g.p).slow)
  // Nobody loses the use of their legs. A jump from a crouch stands them up
  // first, and a heavy pack makes them slower and nothing else.
  // A tap that falls between two frames, or just before the feet touch down, still counts.
  const press=input.jump&&!wasJump||g.tapped>g.clock-.13;g.tapped=-9;wasJump=input.jump
  // Jump at the edge of a dock and up you go.
  if(press&&(q.swim||q.wade>0||q.y<.55)&&!q.aboard&&!q.deck&&!q.row&&!g.haul&&pierLanding(townAt(chart,q.x,q.z),q,g.w.province,chart)){transfer('haul');return}
  if(rising&&!input.jump)rising=false
  if(posture(q)&&press&&roomToRise(chart,g.w.province,q,0)){q.posture=0;rising=true;if(jumpFromLow(g.p,rising))spring=g.clock+.13}
  else if(press&&!posture(q))spring=g.clock+.13
  if(posture(q)||rising)input={...input,run:!posture(q)&&input.run,jump:false}
  if(slow>=.5)input={...input,run:false}
  g.sprinting=!!(input.run&&Math.hypot(input.fwd,input.right)>.8&&!q.swim)
  if(iceStop(g.p,g.skating,input))vx=vz=0
  g.skating=input.run&&input.fwd>0&&onSheet(chart,q)
  // A walking shepherd can stay behind a trotting flock. Running still
  // lets either keeper pass the sheep to turn them from the other side.
  const herding=g.players.some(o=>o.flock&&(o.id===g.p.id||g.p.kin?.includes(o.id))&&o.flock.heads.some(h=>Math.hypot(h.x-q.x,h.z-q.z)<11))
  const pace=(q.swim?swimSpeed(g,q,input,dt):(g.skating?12.3:input.run?8.1:herding?Math.min(2.85,footPace(q)):footPace(q))*onFoot(g.p,q)*walkingFactor(g.p,g.w.time)* (firmStep(g.p,q)?1:wading(q))*(q.deck||q.lift||skipBrush(g.p,input.run)?1:1-.4*inBoughs(chart.source||chart,q,g.w.province?.felled)))*(1-slow*.5)
  const rate=q.swim?6.4:g.skating?2.25:22
  const c=Math.cos(q.yaw),s=Math.sin(q.yaw),speed=pace/Math.max(1,Math.hypot(input.fwd,input.right))
  vx+=(speed*(input.fwd*s+input.right*c)-vx)*(1-Math.exp(-rate*dt))
  vz+=(speed*(input.right*s-input.fwd*c)-vz)*(1-Math.exp(-rate*dt))
  const gust=galeAt(g.w,q)
  if(gust&&!q.swim&&!g.p.guard&&!bendLow(g.p,q)){
   const yaw=windAt(g.w.time).yaw
   vx+=Math.sin(yaw)*gust*24*dt
   vz-=Math.cos(yaw)*gust*24*dt
  }
  // Nobody walks off along the bottom of a shaft while still falling down it.
  if(g.plunge>1.4)vx=vz=0
  const sprung=spring>g.clock&&!q.airTime&&!(g.plunge>1.4);if(sprung)spring=-9
  jump=leapUp(q,dt,sprung)
  const front=summitWind(g.w.province,chart,q,g.w.time)
  if(front&&!q.swim){
   // Add to the requested pace, independent of the display frame rate.
   const push=windDrift(q.airTime,g.p.guard||bendLow(g.p,q))*(1-Math.exp(-rate*dt))
   vx+=front.x*push;vz+=front.z*push
  }
  if(q.lift&&!q.aboard&&!q.deck&&!q.gang)bump(q,airRoom(chart,q,g.w.province))
  if(q.lift&&q.aboard)q.lift=Math.min(q.lift,headroom(g.p.ship.hull,shipLocal(g.p.ship,q)))
  g.leaping=jump
  const x=q.x,z=q.z,v=g.w.province
  if(q.floatPost){
   ;[vx,vz]=crowd.step(vx,vz,dt)
   const deck=postDecks.get(q.floatPost),now=g.w.time
   if(!floatingStep(deck,q,x+vx*dt,z+vz*dt,now)){
    floatingStep(deck,q,x+vx*dt,z,now)
    g.footsteps.mark(q)
    floatingStep(deck,q,q.x,z+vz*dt,now)
   }
   g.footsteps.mark(q)
   const step=Math.hypot(q.x-x,q.z-z)
   leaveWater(g,q);q.steps+=step;g.steps+=step*.21;g.pace=Math.min(1,step/(dt*5))
   if(q.steps>nextStep&&!q.lift){g.sound.play('wood',.7);nextStep=q.steps+1.85}
   if(g.clock-last>.074)pose()
   return
  }
  if(q.deck){
   const [u,w]=crowd.step(...env.battle.step(vx,vz),dt),step=g.galley.pace(q,u*dt,w*dt),a=q.yaw-q.deck.yaw
   q.velocity=[u*Math.cos(a)+w*Math.sin(a),w*Math.cos(a)-u*Math.sin(a)]
   q.lift=Math.min(q.lift,headroom(q.deck.hull,q.deck))
   leaveWater(g,q);q.steps+=step;g.steps+=step*.21;g.pace=Math.min(1,step/(dt*5))
   if(q.steps>nextStep&&q.lift===0){g.sound.play('wood',.7);nextStep=q.steps+1.85}
   if(g.clock-last>(g.lunge&&g.clock-g.lunge.time<.28?.024:.074))pose()
   return
  }
  chart.prefetchNear?.(q.x,q.z,3600)
  const motion=env.battle.step(vx,vz)
  const [dx,dz]=crowd.step(...motion,dt)
  if(chart.hasAt&&!chart.hasAt(q.x+dx*dt,q.z+dz*dt,80)){
   chart.ensureAt(q.x+dx*dt,q.z+dz*dt,1500).catch(()=>{})
   vx=vz=0;g.pace=0;return
  }
  g.footsteps.advance(chart,q,dx,dz,dt,v,{leap:q.lift>0||input.jump,settle:q.bed!==chart.version})
  if(q.fall){g.footsteps.mark(q);pose();return}
  g.galley.gangway(q,x,z)
  if(q.swim){
   hulls.fend(q)
   if(!g.swimmer?.active)swimSpeed(g,q,input,dt)
   swimDepth(g,q,input,dt,nearbyGround(chart,q,q.x,q.z,v))
   q.lift=jump=0;g.swim=true
  }else leaveWater(g,q)
  caveLiftTrack(g,q,dt)
  g.footsteps.mark(q)
  q.bed=chart.version
  const step=q.rideSite?Math.hypot(dx*dt,dz*dt):Math.hypot(x-q.x,z-q.z)
  if(!q.gang&&!q.aboard)budge(input,step,dt)
  q.steps+=step
  g.steps+=step*.21
  g.pace=Math.min(1,step/(dt*5))
  if(q.steps>nextStep&&q.lift===0&&!q.swim){
   footfall(g,q,chart,x,z,vx,vz)
   if(!q.aboard&&!q.gang)g.isle?.step()
   nextStep=q.steps+1.85
  }
  if(g.clock-last>(g.lunge&&g.clock-g.lunge.time<.28?.024:.074))pose()
 }
 let arrivedHaddo=false
 function hud(){
  const {p,walker:q,w}=g,v=w.province
  const deck=q.deck,town=deck?null:townAt(chart,q.x,q.z)
  g.market=town?.emissary
  q.underground=chart.height(q.x,q.z)>q.y+2.1
  const destination=shores[p.bale?.to]
  const point=chart.nearest(q.x,q.z)
  const island=!deck&&!town&&onHaddo(chart,q.x,q.z)
  if(island&&!arrivedHaddo&&g.places){
   arrivedHaddo=true
   g.places.say('Haddo Island',p.gifts?.borrowedstep?'The birds have their shadows back.':'At dusk the pines cast one shadow too many.',{spot:true,urgent:true})
  }
  const name=q.floatPost?postDecks.get(q.floatPost).name:deck?g.galley.where(q):town?town.port.name:island?'Haddo Island':watchPlace(q.x,q.z)||'The wilds  ·  '+point.name
  const hunt=byRoad.get(g.hunt)
  if(hunt&&v.encounters?.[hunt.id]?.looted)g.hunt=''
  const danger=roadThreat(w,q)
  const site=marches.find(c=>distance(c,q)<19&&!v.encounters?.[c.id]?.looted)
  // Somebody you have asked after comes before anywhere you meant to go.
  const seek=!danger&&g.town.seeking(),chosen=g.hunt||g.shorePin||g.picked||g.jobs?.pinned?.()||g.lakePin
  const bSite=q.row?null:underMallet(v.builds,q)
  let malletCard=null
  if(bSite&&!danger){
   const needs=buildingNeeds(bSite,suppliesAt(w,p,bSite))
   const act=needs.shortKey?needs.action:p.tool!=='hammer'&&owns(p,'hammer')?{op:'mallet',label:'Take mallet'}:needs.action
   malletCard={title:(bSite.block?'Foundation':plans[bSite.kind].name)+' · '+bSite.count+'/'+bSite.total,text:'<ol class="steps">'+needs.rows.map(r=>`<li class="${r.done?'done':r.short?'now':''}">${r.name} · ${r.progress}${r.short?`<small>Short ${r.shortage}</small>`:''}</li>`).join('')+'</ol>',target:bSite,action:act}
  }
  const begin=g.boarders.guide()||g.galley.guide()||g.raids.guide()||!danger&&g.farms.guide(),pin=!begin&&!seek&&(site||v.builds.find(b=>b.id===g.shorePin)||(g.hunt&&hunt)||g.lakePin)
  const now=offer(danger)
  const clue=!pin&&g.jobs?.guide?.(town,now?.talkKey??null,!!danger)
  // The route to a distant speaker begins at the plank, then the wheel.
  if(!clue?.plank&&(clue?.spot?.range>500&&!p.ship.total||clue?.afloat&&!q.row&&!q.swim)&&!p.ship.active&&!boatless(p)&&!p.mate){
   const dock=g.dock(),onShip=q.aboard||q.gang
   if(dock?.foot&&(onShip||distance(dock.foot,q)<30)){
    clue.person=false
    clue.target=onShip?dock.helm:dock.foot
    clue.text=onShip?'Climb the stern steps to the wheel and cast off':'Go aboard '+p.ship.name+' at the plank'
   }
  }
  if(clue&&clue.target?.name!=='Door'&&town&&!q.aboard&&!q.row&&!q.swim){
   const turn=stairTurn(town,q,clue.target)
   if(turn){clue.target={...turn,name:'Steps'};clue.person=false}
  }
  const home=seek||!pin&&!danger&&!g.jobs?.pinned?.()&&g.town.guide(),story=malletCard||begin||home||clue,person=!!seek||!!clue?.person
  const pinNeeds=pin&&pin.kind&&!pin.done?buildingNeeds(pin,suppliesAt(w,p,pin)):null
  const nextAct=story?.action||pinNeeds?.action||(pin&&pin.x!=null?{op:'map',x:pin.x,z:pin.z,name:pin.name||(pin.kind?plans[pin.kind]?.name:'Marked spot'),buildId:pin.kind?pin.id:undefined,label:'Show on map'}:null)
  g.nextAction=nextAct
  const goBtn=nextAct?`<button type="button" class="q-go" data-do="next-step"><kbd>P</kbd> ${nextAct.label}</button>`:''
  const steps=q.swim&&town&&{...town.world(0,town.tip+4.3),y:0}
  const grip=(q.swim||q.wade>0||q.y<.55)&&!q.aboard&&!q.deck&&!q.row&&pierLanding(town,q,g.w.province,chart)
  const target=q.swim?(grip?null:steps):g.youngsters.goal()||(pin?pin.here?null:pin:story?story.target:destination)
  const coords=chart.lonlat(q.x,q.z)
  write('quest',g.mode==='survey'?'':(!story&&pin?.here?'<strong>'+pin.name+'</strong>Within a hundred metres of here. Watch the compass':story?'<strong>'+story.title+'</strong>'+story.text:pin?`<strong>${pin.name||(pin.kind==='deck'?buildName(v.builds,pin,plans,{ground:(x,z)=>chart.height(x,z),wet:(x,z)=>chart.height(x,z)<-.45}):plans[pin.kind].name)} · ${distance(q,pin)<2000?Math.round(distance(q,pin))+' m':(distance(q,pin)/1000).toFixed(1)+' km'}</strong>${pinNeeds?pinNeeds.summary+(pinNeeds.missingText?' · '+pinNeeds.missingText:''):pin===g.lakePin?'Pinned in your lake book · J':pin.port?(v.encounters?.[pin.id]?.cleared?pin.chest?'Search the strongroom':'Search the chest by the fire':v.encounters?.[pin.id]?.runner&&v.encounters[pin.id].hunt>g.w.time&&!v.encounters[pin.id].rang&&!v.encounters[pin.id].silent?'Stop the bell runner':pin.radius?pin.story:'Approach with a weapon'):point.name+' · C to change waypoint'}`:`<strong>${name}</strong>${destination?'Parcel for '+destination.name:''}`)+goBtn)
  const home_=g.holds.here()
  const kit=p.tool==='shovel'&&g.earthTools.kit
  write('bar',beltSlots(p,false,kit)+(owns(p,'shovel')?kitSlot(kit):''))
  write('goods',pocketLine(w,p)+(home_||g.players.length>1?`<span title="${home_?'Townspeople':'On the lake'}">${icon('people')}${home_?g.hearths[home_.id].folk.length:g.players.length}</span>`:''))
  const wrong=matter(p),power=will(p),willing=power.awake||p.blood||p.waking!=null
  // The sound captions and the crew's names sit above however many lines there are here.
  const extra=wrong.length+(willing?1:0);if(extra!==ailing)document.body.style.setProperty('--ills',ailing=extra)
  const reserve=willing?`<div class="stat will">Will<div class="track"><i style="background:linear-gradient(90deg,#3f80a0,#a0ece7);width:${100*power.now/power.max}%"></i></div>${Math.ceil(power.now)}</div>`:''
  write('vitals',wrong.map(o=>`<div class="ill ${o.key}">${icon(o.key)}<b>${o.name}</b>${o.left==null?'':`<i>${minutes(Math.ceil(o.left))}</i>`}<span>${o.help}</span></div>`).join('')+`<div class="stat">${icon('hp')}<div class="track"><i style="width:${100*p.hp/maxHealth(p)}%"></i></div>${Math.floor(p.hp)}</div><div class="stat fare ${p.fed>w.time?'fed':p.food<25?'low':''}">${icon('food')}<div class="track"><i style="width:${p.food}%"></i></div>${p.fed>w.time?'Well fed':p.food<25?'Hungry'+(quickFood(p)?' '+(pad.on?cap(buttonNames[pad.map.food]):'<kbd>Q</kbd>'):''):Math.ceil(p.food)}</div>`+reserve)
  const where=document.getElementById('coords'),fix=coords.lat.toFixed(4)+'° N &nbsp; '+(-coords.lon).toFixed(4)+'° W';if(where.kw!==fix)where.innerHTML=where.kw=fix
  const aloft=g.balloons.ends()
  const boating=q.row&&g.skiffs.keys(),log=boating?null:aimLog(v,q,chart)
  const keys=aloft?[aloft.t>6&&aloft.left>40&&['E','Sleep · '+Math.ceil(aloft.left/60)+' min to '+aloft.name]].filter(Boolean):
    boating?hints(g,'skiff',boating):pad.on?[]:footHints(g)
  write('keys',keys.map(l=>'<span>'+l.slice(0,-1).map(k=>k[0]==='<'?k:'<kbd>'+k+'</kbd>').join(' ')+' '+l.at(-1)+'</span>').join(''))
  write('tool',kit?'Miner’s kit':toolLine(p))
  const node=boating?null:aimGrove(chart.source,q,v.felled)
  const called=n=>{const k=n.type==='rock'&&seamAt(v,n,w.time);return k?seams[k].name:n.name}
  let prompt=''
  if(node){
   const tree=node.type==='tree',need=tree?'axe':'pick',hits=tree?treeStrikes(node):rockStrikes(node)
   const ready=p.tool===need,dx=node.x-q.x,dz=node.z-q.z,s=Math.sin(q.yaw),c=Math.cos(q.yaw)
   // With something else in hand it is only worth a word when you have walked right up to it.
   if(ready||v.damage[node.id]||dx*s-dz*c<node.radius+1.25&&Math.abs(dx*c+dz*s)<node.radius+.15)prompt=ready?called(node)+' &nbsp; · &nbsp; '+(tree?'Hold to chop':'Hold to mine'):'<span class="aside">'+called(node)+' &nbsp; · &nbsp; '+reach(p,need)+'</span>'
   if(!tree&&ready)prompt+=' for stone · Spade for tunnels'
   if(v.damage[node.id])prompt+=' <span class="hint">'+v.damage[node.id]+' / '+hits+'</span>'
  }
  if(log)prompt=w.time-log.at<settleTime?'Stand clear':p.tool==='axe'?(log.hits?'Hold to split trunk':'Hold to remove branches'):'<span class="aside">Fallen trunk · '+reach(p,'axe')+'</span>'
  // The tool is out and there is something for it, but a step too far off.
  if(!node&&!log&&!boating&&(p.tool==='axe'||p.tool==='pick')){
   const far=p.tool==='axe'&&aimLog(v,q,chart,1.9),beyond=far?null:aimGrove(chart.source,q,v.felled,1.3)
   if(far||beyond&&(beyond.type==='tree')===(p.tool==='axe'))prompt='<span class="aside">'+(far?'Fallen trunk':called(beyond))+' &nbsp; · &nbsp; Step closer</span>'
  }
  let minePrompt=q.rung?.e==='track'||q.rung?.e==='shaft'
  g.digBlocked=false;g.digAt=null;if(p.tool!=='shovel')g.trackPlan=null
  if(!boating&&(p.tool==='shovel'||p.tool==='drill'||p.tool==='pick'&&!node)){
   const brush=brushAt(g.stroke,g.width),grade=miningGrade(p)
   const spade=p.tool==='shovel',level=spade&&(brush.level||brush.ramp||brush.steps)?g.gradeAt():undefined
   const fill=spade&&g.earthTools.id==='fill'
   const d=spade&&(brush.water||brush.fit)?{ok:true}:digCheck({atlas:chart,v,q,grade,tool:p.tool,stroke:g.stroke,width:g.width,level,fill,earthCount:worked(g.earth),people:g.players||[],me:p.id})
   g.digAt=d.hit
   g.digBlocked=!d.ok&&!!d.hit&&d.reason!=='grade'
   if(!spade){
    const head=(p.tool==='pick'?'Iron pick':'Crank borer')+' · Grade '+grade
    const work=d.reason==='aim'?'Aim at bare ground within 5 m':p.tool==='pick'&&d.ok&&!d.rock?'Hold to chip the ground · Spade for tunnels':d.prompt
    prompt=work?head+' &nbsp; · &nbsp; '+(d.ok?work:'<span class="warn">'+work+'</span>'):head
   }else if(!q.rung){
    minePrompt=true
    const action=pad.on?cap(buttonNames[pad.map.food]):'<kbd>R</kbd>'
    const line=(brush.fit||brush.water)&&!q.rung?(layLine??=layMine(chart))(g,v,q,brush):null
    if(!line)g.trackPlan=null
    const info=line?(line.error?'<span class="warn">'+line.error+'</span>':line.text+(!line.track?'':' &nbsp;·&nbsp; '+(pad.on?cap(buttonNames[pad.map.map])+cap(buttonNames[pad.map.quests])+' Turn':'<kbd>[</kbd> <kbd>]</kbd> Turn &nbsp; <kbd>Shift</kbd> Length'))):g.earthTools.detail(d)
    prompt=action+' '+g.earthTools.name+(info?' &nbsp;·&nbsp; '+info:'')
    if(packableMine(v,q,brush.fit,p.id))prompt+=' &nbsp; '+(pad.on?cap(stickName(buttonNames[pad.map.guard])):'<kbd>Z</kbd>')+' Pack up'
   }
  }
  if(!boating&&chart.map.size&&g.clock>=(g.roofCheck||0)){
   g.roofCheck=g.clock+1.2
   const roof=looseRoof(chart,v,q)
   if(roof&&g.clock>=(g.roofDust?.at??-10)+9){
    g.roofDust={...roof,at:g.clock}
    g.sound.play('creak',.5)
   }
  }
  const roofWarning=g.roofDust&&g.clock-g.roofDust.at<3
  const warning=roofWarning&&(!p.mineAir||p.mineAir<airLimit-10)?'Roof creaking · Fit a timber prop':
   p.mineAir?'Flame guttering · Bad air · Get clear in '+(airLimit-p.mineAir)+' s':''
  if(warning)prompt=warning
  if(v.mine)for(const leak of v.mine.leaks){
   if(leak.closed||leak.sealed||Math.hypot(q.x-leak.x,q.y+1-leak.y,q.z-leak.z)>12)continue
   prompt+='<br>'+(leak.wait>0?'Seeping · '+Math.ceil(leak.wait)+' s to flood':'Flooding')+' · Fit a plank dam or get out'
   if(g.clock>(g.mineDrip||0)){g.mineDrip=g.clock+.82;g.sound.play('plop',.66)}
   break
  }
  for(const fuse of v.fuses||[]){
   const h=fuse.hit,r=Math.hypot(q.x-h.x,q.y+1-h.y,q.z-h.z)
   if(r<12)prompt='Blast in '+Math.max(0,Math.ceil(fuse.at-w.time))+' s · '+(r<6?'Stand back 6 m':'Clear')
  }
  const b=boating?null:underMallet(v.builds,q)
  if(b)prompt=(b.block?'Foundation':plans[b.kind].name)+' · '+b.count+'/'+b.total+(b.short?' · Needs '+b.short:' · Use mallet')
  if(site&&v.encounters?.[site.id]?.cleared)prompt=site.chest?'Recover the chest in the strongroom':'Recover the chest by the fire'
  if(danger)prompt=q.row||q.swim||armedTool(p.tool)?'':'<span class="warn">'+(pad.on?cap('RT')+' Draw your sword':'<kbd>Click</kbd> Draw your sword')+'</span>'
  g.offered=!!now?.go
  g.speaker=now?.who?.speaker
  // At a friend's ladder, stop pointing the swimmer back at the pier.
  const climbing=q.swim&&now?.climb&&!grip
  document.getElementById('quest').hidden=!!(climbing&&story?.swim)
  if(now?.errand)prompt=node?'<kbd>E</kbd> '+(node.type==='tree'?'Have '+now.errand.name+' take this one down':'Have '+now.errand.name+' break this up'):'Look at a tree or a rock for '+now.errand.name
  else if(now&&!(now.soft&&prompt))prompt=(now.still?'':g.touch&&!pad.on?'<kbd>Tap</kbd> ':'<kbd>E</kbd> ')+now.text

  // The canoe is within reach on arrival, but the door is up the pier.
  // Keep both actions available. Turning back to the canoe drops the walk cue.
  if(g.opening?.quiet&&p.jobs?.track==='shanty.line'&&!q.row)prompt=(pad.on?'Left stick forward':g.touch?'Walk':'<kbd>W</kbd> Walk')+' up the pier to Wren'
  else if((g.opening?.quiet||String(now?.id).startsWith('own.'))&&p.jobs?.track==='shanty.morning'&&p.jobs.open?.['shanty.morning']?.s===0&&clue?.target&&clue.spot.range>40&&
   (clue.target.x-q.x)*Math.sin(q.yaw)-(clue.target.z-q.z)*Math.cos(q.yaw)>distance(q,clue.target)*.75)
   prompt=(pad.on?'Left stick forward':g.touch?'Walk':'<kbd>W</kbd> Walk')+' up the pier'+(prompt?' &nbsp; · &nbsp; '+prompt:'')
  if(!prompt&&!danger&&!boating&&!now)prompt=orderEntry(p,q)||hallEntry(q,g.great.on)
  if(!prompt&&!danger&&!boating&&!document.pointerLockElement&&!g.pace&&!pad.on&&!g.touch&&!now?.saddle)prompt='Click to look around &nbsp; · &nbsp; WASD move'
  const up=g.balloons.ends()
  if(up)prompt=g.clock-sleepy<4&&up.left>34?'<kbd>E</kbd> Again, to sleep until '+up.name:up.t<30&&up.t>9?'WASD lean out &nbsp; · &nbsp; <kbd>T</kbd> Spyglass':''
  // At this distance the ordinary prompt covers the dancer's mouth.
  document.getElementById('prompt').style.top=q.ride?'84%':warning||minePrompt?'72%':''
  if(q.ride){write('bar','');write('keys','');write('tool','');if(!now?.saddle)prompt=''}
  if(g.w.shanty?.phase==='raid'&&atShanty(p))prompt=''
  write('prompt',g.sitting.seat?.free?g.seats.line():g.haul||g.sitting.busy||g.youngsters.racing()?'':q.swim&&now&&(g.handiwork?.busy||now.underwater)?'<kbd>E</kbd> '+now.text:q.swim&&g.diveFind?.()?'<kbd>E</kbd> '+g.diveFind().label:grip&&!now?.vehicle&&!now?.bottle?'<kbd>E</kbd> Climb up':q.swim?now?(now.still?'':'<kbd>E</kbd> ')+now.text:'':prompt)
  const swim=q.swim&&g.mode==='play'&&!g.haul?swimPrompt(g):''
  write('swimkeys',swim.includes('<kbd>')&&!hints(g,'swim/'+!!g.swimmer?.submerged,[['swim',swim]]).length?'':swim)
  const mark=document.getElementById('marker')
  mark.hidden=true
  const range=target?distance(q,target):Infinity
  if(!danger&&!climbing&&range>3.3&&range<350&&(!now?.who||now.who.role!==target.role)){
   const height=target.y??chart.height(target.x,target.z)
   const pos=targetPoint.set(target.x,height+(target.role?2.36:pin?.port?1.35:2.1),target.z).project(env.camera)
   if(pos.z>0&&pos.z<1&&Math.abs(pos.x)<.92&&pos.y<.77&&pos.y>-.58&&!(pos.x< -.38&&pos.y>.6)){
    mark.hidden=false
    mark.style.left=((1+pos.x)*50)+'%'
    mark.style.top=((1-pos.y)*50)+'%'
    mark.classList.toggle('person',person);write('marker',(steps?'Pier steps  ·  ':person?target.name+'  ·  ':'')+Math.ceil(range)+' m')
   }
  }
  g.ready=!!(danger||log||node||b)
  const tree=node?.type==='tree',able=p.tool==='axe'?log||tree:p.tool==='pick'?node&&!tree:p.tool==='hammer'&&b
  g.work=danger||!able?null:p.tool==='hammer'?{plan:b}:{node,log:p.tool==='axe'?log:null}
  document.getElementById('reticle').classList.toggle('focus',!danger&&!!(now?.focus||log||node))
  // On some islands the needle has opinions.
  let html='';const yaw=q.yaw+(g.isle?.heading()||0)
  for(let i=0;i<24;i++){
   const d=wrap(i*Math.PI/12-yaw)*180/Math.PI
   if(Math.abs(d)<68)html+='<span style="left:'+(50+d*.79)+'%">'+(i%3?'·':['N','NE','E','SE','S','SW','W','NW'][i/3])+'</span>'
  }
  settlementBearings(q,yaw,(a,rank)=>{
   const size=6+rank*2
   html+='<b style="top:16px;left:'+(50+a*180/Math.PI*.79)+'%"><svg width="'+size+'" height="'+size+'" viewBox="-16 -16 32 32"><path fill="currentColor" fill-rule="evenodd" d="'+skyline(rank)+'"/></svg></b>'
  },w)
  if(target){
   const d=wrap(Math.atan2(target.x-q.x,q.z-target.z)-yaw)*180/Math.PI
   html+='<b '+(person?'class="person" ':'')+'style="left:'+Math.max(5,Math.min(95,50+d*.79))+'%">'+(person?'●':'◆')+'</b>'
  }
  for(const lean of [g.drift?.pull(q),g.echoes?.pull(q)])
  if(lean){const d=wrap(Math.atan2(lean.x-q.x,q.z-lean.z)-yaw)*180/Math.PI+3*Math.sin(g.clock*.7);html+='<b class="lean" style="left:'+Math.max(5,Math.min(95,50+d*.79))+'%">✦</b>'}
  write('lake-clock',(g.jobs?.evening?.clock()||dateOn(w))+(p.maps?.length?'  ·  '+degrees(yaw):''))
  write('heading',html+crewBearings(g,q)+pointBearings(g,q)+footMark(g,env.camera,chart,targetPoint))
 }
 const drawLoot=g.drawLoot=lootModels(g,env.scene)
 const bundles=new Map()
 function drawPiles(){
  const seen=new Set()
  for(const o of g.w.province.piles){
   if(!g.walker||distance(g.walker,o)>100)continue
   seen.add(o.id)
   const logs=!!(o.timber&&o.goods.wood)
   if(bundles.get(o.id)?.userData.logs===logs||!logs&&!has('sack'))continue
   bundles.get(o.id)?.removeFromParent()
   const model=logs?rounds():single('sack')
   if(!logs)model.scale.setScalar(.55)
   model.userData.logs=logs
   model.rotation.y=o.id
   model.position.set(o.x,o.y,o.z);env.scene.add(model);bundles.set(o.id,model)
  }
  for(const [id,m] of bundles)if(!seen.has(id)){m.removeFromParent();bundles.delete(id)}
 }
 function render(dt){
  if(!g.walker&&g.mode==='nav'&&navy?.page()==='map'){
   g.safe('navy',()=>navy.update(dt,env.camera))
   return
  }
  battleView(env.scene,g.p.air||g.walker||g.p.ship,g.w.fleet,g.w.time,g.players,g.w.province.enemies)
  seaView(env.scene,g.p.air||g.walker||g.p.ship,g.w.fleet,g.w.time,g.population,g.sound)
  if(g.w.province.piles.length||bundles.size)drawPiles()
  if(g.walker){
   // It is seen from the shore and the water too, by anybody near enough.
   const beast=g.w.monster
   if(beast&&Math.hypot(beast.x-g.walker.x,beast.z-g.walker.z)<900&&!g.monsters)prepareNavy().catch(()=>{})
   g.safe('monsters',()=>g.monsters?.update(dt))
   g.safe('balloon',()=>g.balloons.carry(dt,g.walker));g.safe('galley',()=>g.galley.carry(dt,g.walker))
   const mark=g.lakePin,near=mark?distance(mark,g.walker):1/0
   // Hearsay is only ever right to within a hundred metres. It stays up until the thing is found.
   if(mark?.vague){
    if(near<14&&!mark.here){mark.here=(g.p.echoes?.length||0)+1;note('Somewhere about here  ·  Look for it within a hundred metres')}
    else if(mark.here&&(near>260||(g.p.echoes?.length||0)>=mark.here))g.lakePin=null
   }else if(near<14){note('Here it is  ·  '+mark.name);g.lakePin=null}
   g.safe('crowd',crowd.listen);env.onFoot(dt,g.walker);g.safe('names',()=>g.town.drift(env.camera,floating));g.safe('hail',g.hail.watch)
  }else if(navy&&g.mode==='nav'){
   const helm=g.helm=g.safe('navy',()=>navy.update(dt,env.camera))
   g.safe('monsters',()=>g.monsters?.update(dt))
   if(helm){env.render(dt,helm);g.safe('hail',g.hail.watch)}
  }
 }
 let preloadedIdle=false
 const preloadIdle=()=>{
  if(preloadedIdle)return;preloadedIdle=true
  // The first boat is not theirs until they buy her. No need to assemble a
  // second, detailed hull or measure the chart during those first steps.
  if(g.p?.ship&&!g.p.ship.active&&g.walker&&!boatless(g.p))prepareNavy().then(n=>n.preload(),()=>{})
 }
 function eye(){
  const {position,quaternion}=env.camera,angle=new Euler().setFromQuaternion(quaternion,'YXZ')
  return [position.x,position.y,position.z,-angle.y,angle.x]
 }
 return {chart,eye,render,preloadIdle,open,haul,battle:env.battle,walk,pose,interact,hud,position,move,
  unpause:guide=>navy?.unpause(guide),disconnect:()=>{openSeq++;g.tender.cancel();navy?.close();g.monsters?.hide()},state:()=>navy?.state()}
}
