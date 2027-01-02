import {digSkill} from '../shared/kit.js'
import {perk,rank,learn as practise} from '../shared/growth.js'
import {pine} from '../shared/longSlip.js'
import {cutSilk} from './hollows.js'
import {mawGap,groves} from '../shared/greatBeasts.js'
import {bowLike} from '../shared/weapons.js'
import {timberParts,stoneParts} from '../shared/materials.js'
import {sawFight} from './blade.js'
import {fallMove} from './decks.js'
import {postAction} from './seaPosts.js'
import {fitMine,settleShafts,packMine,looseRoof,staleAir,airLimit,unfit} from '../shared/mineWorks.js'
import {floodCut,advanceWater,mineTool,poolAt} from '../shared/mineWater.js'
import {ours} from '../shared/clans.js'
import {guardDoors} from './doorways.js'
import {reverse} from '../shared/swing.js'
import {weatherAt} from '../shared/skies.js'
import {extraWood} from '../shared/industry.js'
import {posture,stature} from '../shared/posture.js'
import {edgeOf} from '../shared/reach.js'
import {buildingReturn} from '../shared/reclaimBuild.js'
import {benefit} from '../shared/meals.js'
import {guardPose} from './sword.js'
import {isThrown} from '../shared/weapons.js'
import {isGun} from '../shared/arms.js'
import {boatless,shipless,noShip,startSpot,canoeSpot} from '../shared/start.js'
import {gangway,canBoard,boardPoint,pierPoint,atWheel} from '../shared/gangway.js'
import {offset,specs,range,beach} from '../shared/navy.js'
import {walkTo} from './footsteps.js'
import {chestSize} from '../shared/goods.js'
import {canBuild,materials,have,give,pay,gather,reward,emptyGoods,spillChest} from './goods.js'
import {district} from '../shared/streets.js'
import {findBeach} from '../shared/expedition.js'
import {townAt,fittings,inDig,walkable,placementError,pierLanding,square,strokeLow} from '../shared/lakeside.js'
import {footing,doorway,tieFloor,grading,at as placed} from '../shared/foundation.js'
import {anyFurniture} from '../shared/workshop.js'
import {refit} from '../shared/joinery.js'
import {pieces} from '../shared/carpentry.js'
import {restOn,standingOn,handmade} from '../shared/standing.js'
import {nearestLadder,mount,rungOf} from '../shared/ladders.js'
import {holdTool} from '../shared/kit.js'
import {nearbyGrove,aimGrove,bulk} from '../shared/grove.js'
import {seamAt,yieldOf,richPocket,seamRest,finds,findNames,lessons} from '../shared/materials.js'
import {aimLog,treeStrikes,rockStrikes,settleTime} from '../shared/woods.js'
import {digHoard} from './drift.js'
import {inside,distance,plans,goods,reach,spoilFor,strokes,miningGrade,structureCollision,underMallet} from '../shared/rules.js'
import {beside} from './rejoin.js'
import {deepVein,mineralsBelow,layerAt,deepFinds,deposit,seamDelay} from '../shared/resources.js'
import {probe} from '../shared/mineChambers.js'
import {worked,opening} from '../shared/earthArchive.js'
import {digCheck,checkStroke,ARCHIVE_LIMIT,slopeLesson} from '../shared/digging.js'
import {found,tended,finishing} from './holds.js'
import {reserveAt} from '../shared/reserves.js'
import {manages,clearedAt,forever} from '../shared/stores.js'
import {hung,wallOf,wallError} from '../shared/torches.js'
import {partOf,holdAt,landAt,landOf,whereIs} from '../shared/holds.js'
import {works,swath,malletReach} from '../shared/works.js'
import * as fleet from './navy.js'
import {roadThreat} from '../shared/marches.js'
import {deckMove} from './galleys.js'
import {boardersMove} from './boarders.js'
import {leaveSkiff,rideSkiff} from './skiffs.js'
import {ownId} from '../shared/skiffs.js'
import {harbour,planks} from '../shared/harbours.js'
import {clearSpot} from '../shared/unstuck.js'

const atlasFull=(chart,e)=>chart.map.get(Math.floor(e.x/16)+Math.floor(e.z/16)*16384)?.filter(o=>!o.chamber).length>440
const hinted=new WeakMap()
// Fill a row across the pier before putting anybody behind another person.
function pierSpace(world,p,town,at){
 const free=q=>{
  for(const o of world.active.values())if(o!==p&&o.travel&&Math.abs(o.travel.y-at.y)<1.8&&distance(o.travel,q)<1.1)return false
  return true
 }
 if(free(at))return at
 for(const row of [0,-1,1,2,-2,-3,-4,-5,-6,-7,-8,-9,-10,-11,-12]){
  for(const side of [0,1,-1,2,-2]){
   const q=town.world(side*1.2,town.tip-3.5+row*1.2)
   if(free(q)&&!town.blocked(q.x,q.z)&&Math.abs(town.ground(q.x,q.z)-at.y)<.15&&
    !town.npc.some(n=>distance(n,q)<1))return {...at,...q}
  }
 }
 return at
}
// Somebody new, or somebody without a boat who is sent home, stands on the
// landing at Shanty Bay. Their canoe is there too, unless they took her along.
export function begin(world,p){
 const land=world.w.province,all=land.skiffs??={},id=ownId(p),mine=all[id]
 // The first sailor can still be between admission and the initial
 // save when a second arrives. Reserve their place on the boards too.
 const people=[...world.active.values()]
 if(world.joining)for(const key of world.joining.keys())people.push(world.people[key])
 for(let n=0;n<8;n++){
  p.travel=startSpot(world.atlas,n)
  if(!people.some(o=>o!==p&&o?.travel&&distance(o.travel,p.travel)<1))break
 }
 p.atYard=false;p.district=''
 if(!p.gear.skiff||people.some(o=>o?.travel?.row===id))return true
 if(!mine||distance(mine,p.travel)>60){
  delete all[id]
  const b=canoeSpot(world.atlas,land,Object.values(all))
  if(b)all[id]={...b,v:0,l:0,r:0,at:world.w.time,of:p.id}
 }
 return true
}
// There is one map, and it is the lake. Somebody who is neither at sea, in a
// yard nor on their feet is put ashore where their ship lies.
export function ashore(world,p,joining=false){
 if(joining&&inDig(world.atlas,p.travel))returnMiner(world,p)
 if(p.travel||p.atYard||p.ship?.active||p.flight)return false
 if(shipless(p))return begin(world,p)
 if(!fleet.portOf(world,p.ship.port))fleet.pullUp(world,p.ship,fleet.portOf(world,'west'))
 expedition(world,p,{op:'land'});return !!p.travel
}
export function expedition(world,p,a){
 if(p.travel?.floatPost)return postAction(world,p,a)
 const chart=world.atlas,s=p.ship
 const notify=text=>world.msg(text,'',p.id)
 const send=(haul=false,rowing=false)=>world.emit({type:'expedition',haul,...(rowing?{rowing}:{}),only:p.id,travel:p.travel,district:p.district,atYard:p.atYard})
 const locked=boatless(p)||p.mate&&boatless(world.active.get(p.mate))
 if(locked&&['yard','board','cast'].includes(a.op))return notify(noShip)
 if(a.op==='board'||a.op==='returnPier'){
  if(!s||s.active||s.eta||s.hp<=0||p.hp<=0||p.flight||a.rev!==s.rev)return
  const yard=p.atYard&&!p.travel
  if(yard&&s.waiting)return notify('Swim or row out to the ladder.')
  if(yard&&a.port&&a.port!==s.port)return notify('Board at your current pier. Use the map to send for a ship.')
  const g=gangway(chart,world.w.province,s)
  if(!g)return
  if(a.op==='returnPier'){
   // Down the plank from anywhere on her deck, or over the water in her boat.
   const to=pierPoint(g)
   if(!p.travel?.aboard&&!p.travel?.gang||!to)return
   p.travel=to
  }else{
   if(!yard&&!canBoard(g,p.travel,s))return notify('Move closer to the ship.')
   leaveSkiff(p)
   p.travel=boardPoint(g)
  }
  delete p.yardFrom;p.atYard=false;p.walkAt=world.w.time;p.walkCredit=2;p.guard=p.aim=false
  p.district=townAt(chart,p.travel.x,p.travel.z)?.port.id||''
  return send()
 }
 if(a.op==='downLadder'&&p.travel?.aboard&&s.waiting){
  const g=gangway(chart,world.w.province,s)
  if(!g||range(g.deck,p.travel)>2)return
  const point=offset(s,g.side*(specs(s).B/2+1.3),0)
  p.travel={...point,y:-.55,yaw:s.yaw+g.side*Math.PI/2,pitch:0,steps:0,depth:0,swim:true}
  p.walkAt=world.w.time;p.walkCredit=1.5;return send()
 }
 if(a.op==='cast'){
  const q=p.travel
  if(!q||!s||s.active||p.hp<=0||p.flight||!atWheel(gangway(chart,world.w.province,s),q))return notify('Go to the wheel to cast off.')
  p.travel=null
  fleet.navyAction(world,p,{op:'depart',port:s.port,rev:a.rev})
  if(!s.active){p.travel=q;return send()}
  delete p.yardFrom;p.atYard=false;p.district='';p.guard=p.aim=false
  return world.emit({type:'expedition',only:p.id,travel:null,district:'',atYard:false,sailed:s})
 }
 if(a.op==='yard'){
  if(s.eta||s.waiting)return send()
  const q=p.travel
  if(q&&!q.deck&&!q.row&&!q.swim)p.yardFrom={port:s.port,rev:s.rev,x:q.x,y:q.y,z:q.z,yaw:q.yaw,pitch:q.pitch||0,...(q.aboard?{aboard:true}:{}),...(q.gang?{gang:true}:{})}
  else delete p.yardFrom
  p.district='';p.travel=null;p.atYard=true;p.guard=false
  send();return
 }
 if(a.op==='land'){
  if(p.travel)return send()
  let point
  if(s.active&&s.boundUntil>world.w.time&&!s.winterCamp){
   const side=specs(s).B/2
   point={...offset(s,side+2,0),y:.075,yaw:s.yaw}
   const floe=world.w.province.floes?.find(f=>f.id===s.id)
   if(floe&&!floe.camp){
    floe.camp={...offset(s,side+4,-4.2),y:.075,yaw:s.yaw}
    world.msg('Stay by the fire. The crew will call you aboard at dawn.','fire',p.id)
   }
  }else if(s.active){
   delete p.yardFrom
   if(!fleet.canLand?.(world,p)){
    if(!s.anchor)return notify('Drop anchor clear of danger near a shore')
    if(s.fire||s.board)return notify('Make the ship safe before going ashore.')
    if(Math.abs(s.speed)>.65)return notify('Wait for the ship to stop.')
    return notify(beach(chart,s)?'Lose the pursuit before going ashore.':'Row closer to land.')
   }
   point=findBeach(chart,s)
   if(!point)return notify('No sheltered landing here. Move within 60 m of shore.')
   // The ship stays at anchor while its captain is ashore.
   delete s.turnIn
  }else{
   const port=fleet.portOf(world,s.port)
   if(!port||a.port&&a.port!==s.port)return notify('First sail to that port')
   const back=p.yardFrom;delete p.yardFrom
   if(back&&back.port===s.port&&(!back.aboard||back.rev===s.rev)){const {port:_p,rev:_r,...saved}=back;point=saved}
   else if(port.own)point=planks(port)
   else{
    const town=district(chart.source,port)
    point=pierSpace(world,p,town,town.spawn)
   }
  }
  p.travel={pitch:0,...point,steps:0}
  p.atYard=false
  p.district=townAt(chart,point.x,point.z)?.port.id||''
  // Nobody comes up a pier with a drawn sword, unless he means it.
  if(p.district){holdTool(p,'hands');p.guard=p.aim=false}
  send(false,s.active);return
 }
 if(!p.travel)return
 if(a.op==='stow'){holdTool(p,'hands');p.guard=p.aim=false;return}
 const q=p.travel,land=world.w.province
 if(q.fall)return a.op==='move'?fallMove(world,p,a):undefined
 if(a.op==='move'){
  sawFight(q,a.seen,world.w.time)
  if(a.sprint===true)q.sprintUntil=world.w.time+.3
  else if(q.sprintUntil)delete q.sprintUntil
 }
 if(q.deck){
  if(a.op!=='move')return
  holdTool(p,a.tool);guardPose(p,a,world.w.time);p.aim=a.aim===true&&(bowLike(p.tool)||isGun(p.tool)||isThrown(p.tool))
  q.posture=posture(a)
  return q.deck.hull?boardersMove(world,p,a):deckMove(world,p,a)
 }
 if(q.rung&&(['attack','haul','climb'].includes(a.op)||a.op==='free'&&!inDig(chart,q)))return
 if(q.row){
  if(a.op==='move')return rideSkiff(world,p,a)
  if(['attack','haul','climb'].includes(a.op))return
  if(a.op==='free')leaveSkiff(p)
 }
 if(q.cart){
  if(a.op==='move'){
   if(Number.isFinite(a.yaw))q.yaw=a.yaw
   if(Number.isFinite(a.pitch))q.pitch=a.pitch
   holdTool(p,a.tool);guardPose(p,a,world.w.time);p.aim=a.aim===true&&(bowLike(p.tool)||isGun(p.tool)||isThrown(p.tool))
   return
  }
  if(['haul','climb'].includes(a.op))return
 }
 if(a.op==='unfit'){
  if(typeof a.id!=='string'||a.id.length>60)return
  const h=holdAt(land,q.x,q.z),said=unfit(land,q,a.id,id=>ours(id,p)||manages(h,p),Object.values(world.people),goods=>give(p,goods))
  return said&&notify(said)
 }
 if(['priority','cancel','salvage'].includes(a.op)){
  const index=land.builds.findIndex(b=>b.id===a.id)
  if(index<0)return
  const b=land.builds[index]
  if(b.done!==(a.op==='salvage'))return
  if(a.rev!=null&&a.rev!==(b.joinRev||0))return notify('This building changed. Try again.')
  if(!canBuild(world.w,p,b))return notify('You cannot change this building.')
  if(a.op==='priority'){
   land.builds.splice(index,1)
  // Torches come down with the wall they hang on.
  for(let i=land.builds.length;i--;)if(land.builds[i].wall===b.id)land.builds.splice(i,1)
   land.builds.unshift(b)
   return
  }
  if(anyFurniture(b))return notify('Pack up your furnishings before dismantling')
  const load=b.kind==='deck'&&standingOn(land.builds,b)[0]
  if(load)return notify('Take down the '+plans[load.kind].name.toLowerCase()+' standing on it first.')
  const seat=b.kind==='camp'&&land.holds?.find(h=>h.id===b.id)
  if(b.done&&Object.values(world.people).some(u=>u.travel&&inside(b,u.travel,.25)))return notify('Clear the building before dismantling')
  if(b.herd)return notify('Empty the pen before taking it down.')
  if(seat){
   if(land.builds.some(o=>o.herd&&landOf(land,o)===seat))return notify('Empty the pens first.')
   if(seat.owner!==p.id)return notify('Only the owner can remove the fire.')
   const d=land.hearths[b.id]
   if(d.waiting?.length||Object.keys(d.rack||{}).length||d.spares?.length||Object.values(d.stock).some(n=>n>0))return notify('Empty the town store first.')
   if(land.hearths?.[b.id]?.folk.length)return notify('People live here. Their fire stays lit.')
  }
  if(b.kind==='harbour'&&b.done){const id=harbour(land,'own.'+b.id)?.id,lies=id&&Object.values(world.people).find(u=>[u.ship,u.own,...u.ships||[]].some(s=>s&&(s.destination===id||!s.active&&!s.waiting&&s.port===id)));if(lies)return notify((lies.id===p.id?'Your ship lies':lies.name+'’s ship lies')+' at this pier. Sail her out first.')}
  const refund=buildingReturn(b)
  const to=seat?p:materials(world.w,p,b)
  if(chestSize(b)){
   if(b.locked&&!ours(b.owner,p))return notify('Locked by '+b.by+'.')
   const error=spillChest(world,p,b,to,refund)
   if(error)return notify(error)
  }else if(!give(to,refund))return notify('Make room for the building materials first.')
  if(seat){land.holds.splice(land.holds.indexOf(seat),1);delete land.hearths[b.id];world.emit({type:'hold',op:'gone',id:b.id})}
  land.builds.splice(index,1)
  if(b.joinery)refit(land.builds,[b])
  if(!Number.isFinite(b.mine))for(const n of nearbyGrove(chart.source,b.x,b.z,13)){
   if(land.felled[n.id]!==-1||!inside(b,n,swath(b,n))||land.builds.some(o=>inside(o,n,swath(o,n))))continue
   if(b.regrow?.[n.id]>world.w.time)land.felled[n.id]=b.regrow[n.id]
   else if(b.done)land.felled[n.id]=world.w.time+180
   else delete land.felled[n.id]
  }
  return world.msg((b.block?'Foundation':plans[b.kind].name)+(b.done?' dismantled':' withdrawn')+' · Supplies returned','build')
 }
 if(a.op==='plan'){
  if(typeof a.kind!=='string'||!Object.hasOwn(plans,a.kind)||![a.x,a.z,a.r].every(Number.isFinite)||distance(q,a)>43)return
  const {w,d}=plans[a.kind],fine=w<3.2&&d<3.2&&!Object.hasOwn(pieces,a.kind)?10:2,to=n=>Math.round(n*fine)/fine
  const b={id:world.w.serial+1,kind:a.kind,x:to(a.x),z:to(a.z),r:Math.abs(Math.round(a.r))%4,owner:p.id,paid:{},count:0,done:false}
  if(b.kind==='torch'&&a.hook!=null){
   if(![a.hook,a.turn].every(Number.isFinite)||a.hook<q.y-.3||a.hook>q.y+3.4||distance(q,a)>8)return
   Object.assign(b,{x:Math.round(a.x*100)/100,z:Math.round(a.z*100)/100,r:0,hook:Math.round(a.hook*100)/100,turn:Math.round(a.turn*100)/100})
  }
  const underground=inDig(chart,q)
  if(underground){
   if(distance(q,b)>9||q.swim)return notify('Stand closer on dry rock')
   b.mine=q.y
  }
  const level=underground?land.builds.filter(o=>Math.abs(o.y-q.y)<2):land.builds
  if(chestSize(b))Object.assign(b,{goods:emptyGoods(),lay:[],locked:false,by:p.name})
  if(a.block===true&&b.kind==='deck'){
   b.block=true;if(a.skin==='brick')b.skin='brick';b.rise=Number.isFinite(a.rise)?Math.max(0,Math.min(10,Math.round(a.rise))):0
  }else if(a.trestle===true){
   b.trestle=true;b.rise=Number.isFinite(a.rise)?Math.max(0,Math.min(16,Math.round(a.rise))):0
  }
  if(b.kind==='deck'&&a.grid===true)b.grid=true
  if(Number.isInteger(a.step)&&Math.abs(a.step)<=16)b.step=a.step
  if(!tieFloor(b,level,a.tie)&&b.grid&&(a.tie!=null||b.x%3||b.z%3))return notify('The foundation changed. Aim again.')
  delete b.grid;delete b.step
  if(hung(b))b.wall=wallOf(chart,land.builds,b)
  else restOn(b,level,chart)
  // Out on a town's land its own people build. Everybody else lights a fire.
  if(!holdAt(land,b.x,b.z)){const far=landAt(land,b.x,b.z);if(manages(far,p))b.land=far.id;else if(far&&works[b.kind]&&!works[b.kind].capacity&&b.kind!=='camp'&&!(underground&&fittings.includes(b.kind)))return notify('This is land of '+far.name+'. Light a founding fire of your own first.')}
  if(!canBuild(world.w,p,b))return notify('The owner has not shared this town with you. Ask for an invitation to their clan.')
  const error=placementError(land,chart,b,q,world.active.values(),p.id,underground)
  if(error)return notify(error)
  const site=footing(b,chart,plans[b.kind])
  if(b.kind==='camp'&&!have(p,site.cost))return notify('Fell a tree for two timber')
  if(site.cut){
   const cuts=grading(b,site,chart)
   if(worked(world.earth)+cuts.length>ARCHIVE_LIMIT||cuts.some(e=>atlasFull(chart,e)))return notify('This ground has been dug over too often. Build a little to one side.')
   for(const e of cuts){
    chart.apply(e);world.earth.push(e)
    world.emit({type:'earth',e,index:world.earth.length,worked:worked(world.earth),id:p.id})
   }
   // The stone next door reaches down past the new cut.
   for(const o of land.builds)if(o.block&&o.y>site.y&&Math.abs(o.x-b.x)<8&&Math.abs(o.z-b.z)<8&&inside(b,o,2.2))o.baseDepth=Math.min(6,Math.max(o.baseDepth||0,Math.ceil((o.y-site.y+.58)*4)/4))
   for(const k of ['cut','head','bed'])delete site[k]
  }
  Object.assign(b,site)
  // An open cut is no mine. What stands under the sky is part of the town.
  const open=underground&&!fittings.includes(b.kind)&&!hung(b)&&[-1,0,1].every(i=>[-1,0,1].every(j=>{const [u,v]=[plans[b.kind].w,plans[b.kind].d];return chart.height(b.x+i*(b.r%2?v:u)*.45,b.z+j*(b.r%2?u:v)*.45)<=b.y+.35}))
  if(open)delete b.mine
  for(const k of ['floor','ledge','flaw','error'])delete b[k]
  if(b.on){delete b.trestle;delete b.rise}
  b.total=Object.values(b.cost).reduce((a,b)=>a+b,0)
  if(!underground||open)for(const n of nearbyGrove(chart.source,b.x,b.z,13))if(inside(b,n,swath(b,n))){
   if(land.felled[n.id]&&land.felled[n.id]!==-1)(b.regrow??={})[n.id]=land.felled[n.id]
   land.felled[n.id]=-1
  }
  // A trunk in the way is split where it lies.
  if(!underground)for(const o of Object.values(land.logs))if(inside(b,o,.6)){
   const goods={wood:o.wood,...o.parts,...o.gum&&{gum:o.gum},...o.maple&&{maple:o.maple}}
   if(!give(p,goods))land.piles.push({id:++world.w.serial,x:q.x,z:q.z,y:q.y,by:p.name,timber:true,goods:{...emptyGoods(),...goods},lay:[]})
   delete land.logs[o.id]
  }
  if(b.id<=world.w.serial)b.id=world.w.serial+1
  land.builds.push(b);world.w.serial++
  // A fire needs no crew. It is lit, and the place exists.
  if(b.kind==='camp'){b.paid={...b.cost};pay(p,b.cost);b.count=b.total;b.done=true;return found(world,p,b)}
  // Whoever has the timber in hand lays a floor or sets down a chest there and then.
  // Only what is short of something waits as a plan.
  if((handmade(b)||underground)&&have(materials(world.w,p,b),b.cost)){
   while(!b.done&&world.work(b,p,false,true));
   if(b.done)return world.emit({type:'shoreHit',at:{x:b.x,y:b.y,z:b.z},sound:b.block?'metal':'wood',id:p.id})
  }
  return world.msg(p.name+' planned a '+(b.block?'Foundation':plans[b.kind].name).toLowerCase()+''+(landOf(land,b)?' in '+landOf(land,b).name:' near '+chart.nearest(q.x,q.z).name),'build')
 }
 // Building mode puts a plan up with the button that drew it, a board at a time.
 if(a.op==='raise'){
  const b=land.builds.find(b=>b.id===a.id)
  if(!b||b.done||distance(q,b)>18||(world.cool.get(p.id)||0)>world.w.time+.3)return
  const at=world.raised??=new WeakMap();if(at.get(p)>world.w.time-.09)return
  at.set(p,world.w.time)
  if(!canBuild(world.w,p,b))return notify('The owner has not shared this town with you. Ask for an invitation to their clan.')
  if(!world.work(b,p))return notify('More '+(goods[b.short]||'materials').toLowerCase()+' needed')
  if(b.done||b.count%2)world.emit({type:'shoreHit',at:{x:b.x,y:b.y+.6,z:b.z},sound:'wood',id:p.id})
  return
 }
 if(a.op==='haul'){
  // A hand on the edge is where the swimmer says it is, if that is a stroke or
  // less from where they were last heard of. Not there: they swim on, and nobody
  // is put back.
  const at={...q}
  if([a.x,a.z,a.yaw].every(Number.isFinite)&&Math.hypot(a.x-q.x,a.z-q.z)<1.4&&(a.x===q.x&&a.z===q.z||walkable(chart,at,a.x,a.z,land)))at.yaw=a.yaw
  const target=p.hp>0&&pierLanding(townAt(chart,at.x,at.z),at,land,chart)
  if(!target)return world.emit({type:'expedition',only:p.id,refused:true})
  Object.assign(q,target,{depth:0,swim:false});delete q.wade
  return send(true)
 }
 if(a.op==='free')return stepClear(world,p,a,notify,send)
 if(a.op==='climb'){
  const l=p.hp>0&&!p.down&&nearestLadder(land,chart,q)
  if(l){
   if(l.hoist||l.e==='track'){
    if([...world.active.values()].some(u=>u.travel?.rung?.id===l.b.id))return notify('Wait for the other rider')
    l.b.at=l.down?l.y1:l.y0
   }
   q.posture=0;mount(q,l);p.guard=p.aim=false
  }
  return send()
 }
 if(a.op==='attack')return workShore(world,p,a,notify)
 if(a.op!=='move')return
 holdTool(p,a.tool)
 guardPose(p,a,world.w.time);p.aim=a.aim===true&&(bowLike(p.tool)||isGun(p.tool)||isThrown(p.tool))
 return walkTo(world,p,a,locked)
}

// Keep the saved pose, including on a ladder, unless somebody filled
// the passage, removed its footing or let the lake in while we were away.
function returnMiner(world,p){
 const {atlas,w}=world,q=p.travel,v=w.province,{x,y,z}=q
 if(q.ride||q.deck||q.row||q.aboard||q.swim&&!q.pool)return
 const pool=poolAt(atlas,v.mine,x,y+.25,z)
 const at={...q}
 if(!(pool?.level>y+.05)&&!atlas.solid(x,y+.08,z)&&!atlas.solid(x,y+stature(q)-.08,z)){
  if(q.rung?rungOf(v,atlas,q):walkable(atlas,at,x,z,v)&&!at.swim&&Math.abs(at.y-y)<.1)return
 }
 const to=surfaceExit(atlas,q,v,true)
 p.travel={x:to.x,y:to.y,z:to.z,yaw:q.yaw,pitch:0,steps:0,swim:false,depth:0}
 p.district=townAt(atlas,to.x,to.z)?.port.id||''
 p.guard=p.aim=false
}
// Under open water the shore can be kilometres away. Look for dry
// ground around the shaft first, then use the nearest public landing.
function surfaceExit(chart,q,land,joining=false){
 const {x,z}=q,y=chart.source.height(x,z)
 if(y>0){
  const dry=clearSpot(chart,{x,y,z},land,{from:joining?0:1.6,far:10})
  if(dry&&dry.y>=chart.source.height(dry.x,dry.z)-.5)return dry
 }
 if(joining)for(let r=2;r<=80;r+=2)for(let i=0;i<32;i++){
  const u=x+r*Math.sin(i*Math.PI/16),v=z+r*Math.cos(i*Math.PI/16),h=chart.source.height(u,v)
  if(h<.2||chart.height(u,v)<h-.5)continue
  const dry=clearSpot(chart,{x:u,y:h,z:v},land,{from:.2,far:2})
  if(dry&&dry.y>=chart.source.height(dry.x,dry.z)-.5)return dry
 }
 return district(chart,chart.nearest(x,z)).spawn
}

// Out of a corner, when asked for: a few steps, and further every time they ask
// again. Whoever is only wedged is eased out by their own page, src/crossing.js.
function stepClear(world,p,a,notify,send){
 const q=p.travel,land=world.w.province,now=world.w.time,chart=world.atlas
 if(p.hp<=0||p.down||p.flight||p.justice?.until>now||now<(p.freeAt??-1e9)+2.5)return
 p.freeAt=now
 const below=inDig(chart,q)
 if(!below&&roadThreat(world.w,q))return notify('Not with somebody after you')
 const asked=p.freed?.at>now-90?p.freed.n+1:0
 p.freed={at:now,n:asked}
 const town=townAt(chart,q.x,q.z)
 const to=below?surfaceExit(chart,q,land):asked<3&&clearSpot(chart,q,land,{from:1.2+asked*4,far:10+asked*8})||town&&{...town.spawn}||beside(world,q)
 if(!to)return notify('There is nowhere better to stand')
 delete q.gang;delete q.aboard;delete q.rung;delete q.wade;delete q.pool
 Object.assign(q,{x:to.x,z:to.z,y:to.y,swim:false,depth:0});p.guard=p.aim=false;p.walkAt=now;p.walkCredit=3
 p.district=townAt(chart,q.x,q.z)?.port.id||''
 send()
}

function workShore(world,p,a,notify){
 const {w,atlas}=world,{time,province:v}=w,q=p.travel,k=p.tool
 if(q.swim||k==='hands'||world.cool.get(p.id)>time)return
 world.cool.set(p.id,time+.36)
 if(edgeOf(k,p))world.emit({type:'combat',kind:'surface',shore:true,id:p.id,at:{x:q.x,y:q.y+1.48,z:q.z},yaw:q.yaw,pitch:Math.min(-.17,q.pitch),reach:edgeOf(k,p)})
 const impact=(at,sound)=>world.emit({type:'shoreHit',at:{x:at.x,y:at.y,z:at.z},sound,id:p.id})
 const lesson=at=>{const text=slopeLesson(atlas,p,at);if(text)notify(text)}
 if(k==='hammer'){
  const e=v.tracks?.['den:sedgemaw/0']
  if(e?.hp&&distance(e,q)<3.8&&mawGap(e,q)<3.26&&Math.cos(q.yaw-Math.atan2(e.x-q.x,q.z-e.z))>.6){
   world.cool.set(p.id,time+.87)
   world.marches.hit(e,{...q,id:p.id,tool:k},21,'heavy',{x:e.x,y:e.y+1,z:e.z})
   return
  }
  const job=underMallet(v.builds,q)
  if(job)world.work(job,p)
  else{
   const plain=underMallet(v.builds,q,b=>b.up)
   if(plain&&canBuild(w,p,plain)&&finishing(world,plain,p)){impact({x:plain.x,y:plain.y+1,z:plain.z},'wood');practise(world,p,'crafting',12,'finish:'+plain.kind)}
   else{lesson();notify(v.builds.some(b=>!b.done&&inside(b,q,malletReach))?'There is a wall in the way':'Place a plan nearby with B')}
  }
  return
 }
 if(k==='shovel'||k==='drill'||k==='pick'&&!aimGrove(atlas.source,q,v.felled)){
  const stroke=k==='shovel'&&Number.isInteger(a.stroke)&&strokes[a.stroke]?a.stroke:2
  if(strokes[stroke].fit){
   if(!inDig(atlas,q))return notify('Stand inside a dug shaft')
   if(!canBuild(w,p,{x:q.x,z:q.z,owner:p.id}))return notify('Ask the owner before building here')
   const mode=strokes[stroke].fit
   if(a.fill===true&&(mode==='track'||mode==='prop'))return notify(packMine(v,q,mode,p.id,Object.values(world.people),goods=>give(p,goods)))
   const occupied=(x,y,z)=>Object.values(world.people).some(u=>u.travel&&Math.hypot(u.travel.x-x,u.travel.y-y,u.travel.z-z)<.7)
   const at=a.track,aim=(mode==='track'||mode==='prop')&&at&&[at.x,at.z,at.yaw].every(Number.isFinite)&&Math.hypot(at.x-q.x,at.z-q.z)<7?{x:at.x,z:at.z,yaw:at.yaw,most:Number.isFinite(at.most)?at.most:undefined,turn:Number.isFinite(at.turn)?at.turn:0,may:id=>ours(id,p)}:undefined
   return notify(fitMine(atlas,v,q,mode,p.id,cost=>pay(p,cost),occupied,aim))
  }
  if(strokes[stroke].water)return notify(mineTool(atlas,v,q,strokes[stroke].water,cost=>pay(p,cost),p.id))
  const fill=k==='shovel'&&a.fill===true,width=k==='shovel'?a.width:undefined
  const level=k==='shovel'&&Number.isFinite(a.level)&&Math.min(Math.abs(a.level-q.y),Math.abs(a.level-atlas.source.height(q.x,q.z)))<40?Math.round(a.level*100)/100:undefined
  const skill=digSkill(p)
  const check=digCheck({atlas,v,q,tool:k,stroke,width,level,skill,fill,earthCount:worked(world.earth),people:[...world.active.values()],me:p.id})
  if(!check.ok&&check.notice)notify(check.notice)
  if(!fill&&check.hit&&(k==='pick'||k==='shovel'&&stroke<=2))lesson(check.hit)
  if(!check.ok)return
  const hits=check.hits||[check.hit],hit=hits.at(-1)
  for(const h of hits)if(h!==hit||h.fill)cutEarth(world,p,h)
  if(hit.fill)return check.lane&&void world.cool.set(p.id,time+.36)
  if(q.y< -8&&looseRoof(atlas,v,q))return notify('Roof creaking · Fit a timber prop before digging here')
  if(strokes[stroke].blast){
   if(v.fuses?.some(f=>f.id===p.id))return
   if(!(p.goods.ammo>0))return notify('A blast takes 1 Ammo')
   v.fuses??=[]
   v.fuses.push({hit,id:p.id,at:time+5})
   for(const u of world.active.values())if(nearBlast(u,hit,12))world.msg('Blast in 5 seconds · Stand back 6 m','',u.id)
   return
  }
  const depth=atlas.source.height(hit.x,hit.z)-strokeLow(hit),hard=layerAt(depth)
  const rate=k==='shovel'?.18:(k==='pick'?.12:.08)/miningGrade(skill)
  // Earth and clay keep the ordinary spade cadence. Only rock slows it.
  world.cool.set(p.id,time+.36+(k==='shovel'?Math.max(0,hard-1):hard)*rate)
  const spoil=(p.spoil||0)+spoilFor(stroke,width)
  // Loose rock stays at the face if the pack is full.
  if(spoil>=8&&depth<8)give(p,{stone:1})
  p.spoil=spoil%8
  return cutEarth(world,p,hit)
 }
 if(k==='axe'){
  if(cutSilk(world.marches,q))return
  const log=aimLog(v,q,atlas)
  if(log){
   if(time-log.at<settleTime)return
   const amount=log.wood+(Math.floor(rank(p,'gathering')*6/100))+(benefit(p,'log')?2:0)
   const {gum,maple}=log
   if(!log.hits&&!perk(p,'limbCut')){
    log.hits=1
    impact(log,'chop')
    return notify('Branches removed. Split the trunk.')
   }
   if(v.piles.length>=400)return notify('Collect a pile before splitting this log.')
   // Stack the rounds at the end that was worked, accessible from either side.
   const along=Math.max(-2,Math.min(2,(q.x-log.x)*log.dx+(q.z-log.z)*log.dz))
   const side=along<-1.2?((q.x-log.x)*log.dz-(q.z-log.z)*log.dx>=0?.88:-.88):0
   const x=log.x+along*log.dx+side*log.dz,z=log.z+along*log.dz-side*log.dx
   const goods={...emptyGoods(),wood:amount,...log.parts,...gum&&{gum},...maple&&{maple}}
   if(perk(p,'peelLogs'))goods.peg=2
   if(perk(p,'heartCut')&&goods.wood1)goods.wood1++
   v.piles.push({id:++w.serial,x,z,y:Math.max(0,atlas.height(x,z)),by:p.name,timber:true,goods,lay:[]})
   impact(log,'split')
   workedResource(world,p,'logging',20,'log:'+log.id)
   delete v.logs[log.id]
   if(maple)learn(world,p,'maple')
   notify('Pick up '+amount+' timber'+(gum?' and spruce gum':'')+(maple?' and hard maple':'')+'.')
   return
  }
 }
 const n=aimGrove(atlas.source,q,v.felled)
 if((!n&&k==='axe')||(n?.type==='rock'&&k==='pick'))lesson()
 // A swing at the air is only worth a word to somebody who has never felled a tree.
 if(!n){if(!p.jobs?.logging&&!(hinted.get(p)>time)){hinted.set(p,time+60);notify('Face a tree or an outcrop')}return}
 const tree=n.type==='tree',own=reserveAt(n.x,n.z)
 if(own)return notify(own+' is reserve land. Not ours to '+(tree?'cut.':'break.'))
 if(tree&&Object.values(v.hearths||{}).some(d=>d.tapped?.[n.id]))return notify('This maple is being tapped for sugar.')
 if(k!==(tree?'axe':'pick'))return notify(reach(p,tree?'axe':'pick'))
 if(n.id===pine.id&&p.jobs?.open?.['sunday.pine']&&Math.sin(q.yaw)>-.72)
  return notify('The nest is east. Stand on that side and fell west.')
 const hits=(v.damage[n.id]||0)+((tree?p.gear.axe:p.wedge)?2:1)+(p.workshop?.tools>time?1:0)
 const done=hits>=(tree?treeStrikes(n):rockStrikes(n))
 const factor=1+rank(p,'gathering')/100,ore=Math.floor(2*factor)+(benefit(p,'mine')?1:0)
 const seam=!tree&&done?seamAt(v,n,time):null,found=seam?{[seam]:yieldOf(n,seam)+(benefit(p,'mine')?1:0)}:{}
 if(!tree&&done&&!gather(world,p,{stone:Math.floor(5*factor),ore,...found}))return
 if(!tree&&p.wedge&&(done||!perk(p,'wedgePull')))p.wedge--
 v.damage[n.id]=hits
 impact(n,tree?(done?'fall':'chop'):(done?'shatter':'metal'))
 world.marches?.hunt?.scatter?.(q,done?46:30)
 if(!done)return
 // On its own land a town keeps what it clears. Elsewhere the wood comes back.
 v.felled[n.id]=time+(tree&&clearedAt(v,p,n)?forever:600)
 delete v.damage[n.id]
 if(tree){
  for(const e of Object.values(v.tracks||{}))if(groves[e.den]?.mark===n.id){
   e.angry=time+60;e.enemy=p.id
  }
  const dx=Math.sin(q.yaw),dz=-Math.cos(q.yaw)
  const x=n.x+2.35*dx,z=n.z+2.35*dz
  v.logs[n.id]={id:n.id,at:time,dx,dz,x,y:Math.max(0,atlas.height(x,z)),z,hits:0,wood:6,parts:timberParts(n),...extraWood(n)}
  notify('Timber down  ·  Split the trunk')
 }else{
  if(perk(p,'campTools')){
   const kit=p.workshop??={}
   kit.tools=Math.max(kit.tools||0,time+60)
  }
  workedResource(world,p,'mining',16,'rock:'+n.id)
  if(seam){(v.picked??={})['r'+n.id]=Math.round(time+seamRest(seam));learn(world,p,seam)}
  const parts=stoneParts(n,seam)
  if(perk(p,'stonePins'))parts.metal1++
  if(seam&&perk(p,'seamBar'))parts.bar=1
  reward(world,p,parts)
  notify((richPocket(n,seam)?'Rich pocket · ':'')+'+'+Math.floor(5*factor)+' stone  ·  +'+ore+' iron'+(seam?'  ·  +'+found[seam]+' '+findNames[seam]:''))
 }
}
// What it is good for, once, the first time somebody has one in their hands.
function learn(world,p,k){
 if(p.seen?.[k])return
 (p.seen??={})[k]=1;world.msg((finds[k]||deepFinds[k]).name+' · '+lessons[k],'page',p.id)
}
// A torch whose rock was dug away, or that was filled over, goes back in the pack.
function looseTorches(world,p,e){
 const v=world.w.province
 for(let i=v.builds.length;i--;){
  const b=v.builds[i]
  if(!hung(b)||b.wall||distance(b,e)>e.r+.6||!wallError(world.atlas,v.builds,b))continue
  v.builds.splice(i,1)
  if(b.done)give(p,buildingReturn(b))
 }
}
function workedResource(world,p,job,seconds,why){
 if(p.jobs)p.jobs[job]=(p.jobs[job]||0)+1
 practise(world,p,'gathering',seconds,why)
}
function cutEarth(world,p,hit){
 const {atlas,earth}=world
 const v=world.w.province,start=earth.length,room=probe(atlas,v,hit)
 const add=e=>{
  atlas.apply(e);earth.push(e)
  if(!e.fill)settleShafts(atlas,v,e)
  looseTorches(world,p,e)
  if(!room?.cuts){
   if(floodCut(atlas,earth,v,e,p.id))world.msg('Water seeping in · Fit a plank dam or get out','',p.id)
   world.emit({type:'earth',e,index:earth.length,worked:worked(earth),id:p.id})
  }
 }
 if(hit.fill)return add(hit)
 const {x,z}=hit,y=strokeLow(hit),depth=atlas.source.height(x,z)-y
 if(!p.mineLightShown&&depth>3){
  p.mineLightShown=true
  world.msg('Keep a lantern on your belt for light. A candle post takes 1 timber and 1 iron.','',p.id)
 }
 // At depth even a rich seam gives a single piece. Take time to
 // free it, and leave it there if the pack is full.
 const deep=y< -60,key=[x,y,z].map(a=>Math.floor(a/3)).join(',')
 const lode=deposit(earth,x,y,z,depth)
 const ore=deep?lode?.ore:mineralsBelow[deepVein(x,y,z,depth)]
 if(ore&&(deep?gather(world,p,{[ore]:1}):!atlas.map.get(square(x,z))?.some(e=>e.pocket===key))){
  hit.pocket=lode?.pocket||key
  if(deep)world.cool.set(p.id,Math.max(world.w.time,world.cool.get(p.id)||0)+seamDelay)
  else reward(world,p,{[ore]:depth>140?2:1})
  const sound=ore==='mouldstone'?'stone':ore==='wheelstone'?'shatter':'metal'
  world.emit({type:'shoreHit',at:{x,y,z},sound,only:p.id})
  if(ore!=='ore'&&!p.seen?.[ore])learn(world,p,ore)
  else world.msg('Found '+(findNames[ore]||'iron ore'),'success',p.id)
 }
 workedResource(world,p,'mining',.45)
 add(hit)
 if(depth<8)digHoard(world,p,hit)
 if(room?.hint){
  world.msg(room.hint,'knock',p.id)
 }else if(room?.cuts){
  for(const e of room.cuts)add(e)
  const mine=v.mine??={leaks:[],pools:[],pumps:[]}
  if(room.district)(mine.books??={})[room.district]=true
  // Water already in a sump sits below its lip. Do not pour a whole
  // lake into a lower gallery on a first encounter.
  floodCut(atlas,earth,v,hit,p.id)
  if(room.water!==null)mine.pools.push({sump:true,runs:[start+1,earth.length-1],floor:Math.min(...room.cuts.map(strokeLow)),level:room.water})
  world.emit(opening(earth,start))
  for(const u of world.active.values()){
   const q=u.travel
   if(q&&Math.hypot(q.x-room.x,q.y-room.y,q.z-room.z)<14)world.msg(room.notice,'page',u.id)
  }
 }
}

const nearBlast=(p,h,r)=>p.travel&&Math.hypot(p.travel.x-h.x,p.travel.y+1-h.y,p.travel.z-h.z)<r
function fuses(world,v){
 const {atlas,active,earth}=world,people=[...active.values()]
 for(let i=v.fuses.length-1;i>=0;i--){
  const {id,hit,at}=v.fuses[i],p=active.get(id)
  if(p&&world.w.time<at)continue
  v.fuses.splice(i,1)
  if(!p)continue
  const check=checkStroke({atlas,v,hit,earthCount:worked(earth),people})
  if(!check.ok||people.some(u=>nearBlast(u,hit,6))||!pay(p,{ammo:1})){
   world.msg(check.notice||'Fuse out · Keep everyone 6 m clear and carry Ammo','',id)
   continue
  }
  cutEarth(world,p,hit)
  world.emit({type:'shoreHit',at:hit,sound:'shatter',id})
 }
 if(!v.fuses.length)delete v.fuses
}
// No elapsed wall time. A crew returning after a long absence gets
// exactly the warning and water level it had when it left.
function mineSafety(world,v){
 const {atlas,active}=world
 advanceWater(v.mine,active,.1)
 for(const p of active.values()){
  const q=p.travel
  // Count only seconds actually spent breathing this air. A full day
  // away from the game cannot consume even one second of warning.
  if(Math.floor(world.w.time)!==Math.floor(world.w.time-.1)){
   if(staleAir(atlas,v,q)){
    p.mineAir=(p.mineAir||0)+1
    if(p.mineAir===1)world.msg('The flame gutters · Bad air. Step back into the tunnel.','isle-breath',p.id)
    if(p.mineAir===airLimit-12)world.msg('Bad air · Leave now or be hauled out in 12 seconds.','isle-breath',p.id)
   }else if(p.mineAir)delete p.mineAir
  }
  if(!q||q.cave||q.y>=0||q.deck||q.aboard||q.row)continue
  const pool=poolAt(atlas,v.mine,q.x,q.y+.25,q.z)
  const water=pool&&pool.level>=q.y+1.12
  if(!water&&!(p.mineAir>=airLimit))continue
  delete p.mineAir
  const to=surfaceExit(atlas,q,v)
  delete q.rung;delete q.wade;delete q.pool
  Object.assign(q,{x:to.x,z:to.z,y:to.y,swim:false,depth:0})
  p.guard=p.aim=false;p.walkAt=world.w.time;p.walkCredit=3
  p.district=townAt(atlas,q.x,q.z)?.port.id||''
  world.emit({type:'expedition',only:p.id,travel:q,district:p.district,atYard:false})
  world.msg((water?'Rising water':'Bad air')+' · Hauled out with your gear','',p.id)
 }
}
export function workOutposts(world){
 const v=world.w.province
 if(v.fuses)fuses(world,v)
 if(v.mine)mineSafety(world,v)
 guardDoors(world)
 const night=['night','morning'].includes(partOf(world.w.time))
 const folk=[]
 for(const d of Object.values(v.hearths||{}))for(const q of d.folk||[])if(q.a!=='sleep'&&q.a!=='aboard'&&q.a!=='skiff')folk.push(whereIs(q,world.w.time))
 for(const b of v.builds){
  if(!b.done)continue
  if(!Number.isFinite(b.mine)&&b.kind==='deck'&&b.joinery&&folk.length){
   for(let r=0;r<4;r++){
    const part=b.joinery['e0'+r];if(part?.kind!=='door')continue
    const d=placed({...b,r:(b.r+r)&3},0,1.5)
    const fNear=folk.some(f=>Math.hypot(f.x-d.x,f.z-d.z)<2.2)
    if(!part.open&&fNear){part.open=true;part.byFolk=true;part.motion=reverse(false,part.motion);b.joinRev=(b.joinRev||0)+1}
    else if(part.open&&part.byFolk&&!fNear&&![...world.active.values()].some(p=>!p.soar&&p.travel&&Math.abs(p.travel.y-b.y)<2&&Math.hypot(p.travel.x-d.x,p.travel.z-d.z)<2.5)){
     part.open=false;delete part.byFolk;part.motion=reverse(true,part.motion);b.joinRev=(b.joinRev||0)+1
    }
   }
   continue
  }
  if(b.kind!=='cottage'&&b.kind!=='cabin')continue
  const d=doorway(b,0)
  let near=!Number.isFinite(b.mine)&&folk.some(f=>Math.hypot(f.x-d.x,f.z-d.z)<2.6)
  if(!near)for(const p of world.active.values()){
   const q=!p.soar&&p.travel
   if(q&&Math.abs(q.y-b.y)<2&&Math.hypot(q.x-d.x,q.z-d.z)<(b.entry?.open?3.6:3)){near=true;break}
  }
  const open=near||b.kind==='cabin'&&!night&&weatherAt(world.w.time,b.x,b.z).rain<.3
  if(!b.entry)b.entry={open}
  else if(open!==b.entry.open)b.entry={open,motion:reverse(!open,b.entry.motion)}
 }
 if(Number.isInteger(world.w.time))for(const key in v.felled)if(v.felled[key]>0&&v.felled[key]<world.w.time&&!v.logs[key])delete v.felled[key]
 if(Math.floor(world.w.time*1.5)===Math.floor((world.w.time-.1)*1.5))return
 let crews=1+Math.min(4,v.builds.filter(b=>b.kind==='cottage'&&b.done).length)
 for(const job of v.builds){
  // Where people live, they do it themselves, with their own hands.
  if(job.done||tended(world,job)||!world.work(job))continue
  if(!job.done&&Object.values(world.people).some(p=>p.id===job.owner&&perk(p,'masterPlan')))world.work(job)
  if(!--crews)break
 }
}

// Keep visitors on the same shore when a building finishes over them,
// including a crewmate who left their character at the construction site.
export function shelterCrew(world,b){
 const v=world.w.province,t=world.atlas
 for(const p of Object.values(world.people)){
  const q=p.travel
  if(!q||!inside(b,q,.35)||!structureCollision(b,q,.18))continue
  const next={...q}
  const clear=point=>{
   next.x=point.x;next.z=point.z
   next.y=Number.isFinite(b.mine)?t.floor(next.x,q.y,next.z):Math.max(-.59,t.height(next.x,next.z))
   if(Number.isFinite(b.mine)&&Math.abs(next.y-q.y)>1)return false
   if(v.builds.some(o=>o.done&&structureCollision(o,next,.25)))return false
   if(nearbyGrove(t.source,next.x,next.z,4).some(n=>!v.felled[n.id]&&(!Number.isFinite(b.mine)||Math.abs(n.y-next.y)<1.3)&&distance(next,n)<bulk(n)+.02))return false
   return walkable(t,next,next.x,next.z,v)
  }
  let moved=clear(doorway(b,1.1))
  for(let r=1;!moved&&r<=20;r++)for(let j=0;!moved&&j<20;j++){
   moved=clear({x:q.x+r*Math.sin(j*Math.PI*.1),z:q.z+r*Math.cos(j*Math.PI*.1)})
  }
  if(!moved)continue
  Object.assign(q,next)
  p.district=townAt(t,q.x,q.z)?.port.id||''
  if(world.active.has(p.id))world.emit({type:'expedition',only:p.id,travel:q,district:p.district,atYard:false})
 }
}
