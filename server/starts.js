import {setRank} from '../shared/growth.js'
import {newItem} from '../shared/kit.js'
import {barOf} from './keepers.js'
import {poolPoint,crossingLight} from '../shared/stillPool.js'
import {giveTrophies} from './workshop.js'
import {pullUp,portOf,layBy,haven} from './navy.js'
import {gang} from '../shared/icebound.js'
import {callsAt,galleyAt} from '../shared/galleys.js'
import {plank,toWorld as onKetch} from '../shared/galleyDeck.js'
import {fireSite,firstTitle,grove,firstFire} from '../shared/firstFire.js'
import {watchFire,litTogether} from './firstFire.js'
import {charts} from '../shared/treasure.js'
import {nestX,nestZ} from '../shared/pens.js'
import {roostPrice} from '../shared/campHens.js'
import {roadAt} from '../shared/roads.js'
import {quay} from './stockShips.js'
import {gangway,dockStep} from '../shared/gangway.js'
import {kinfolk} from './clans.js'
import {drove} from './flocks.js'
import {witness} from '../shared/millwright.js'
import {keptAnimal,byFold} from '../shared/keptAnimals.js'
import {tickHolds} from './holds.js'
import {tickPatrols} from './patrols.js'
import {recordOffence} from './reputation.js'
import {territory} from '../shared/justice.js'
import {house,houseAt} from '../shared/driftingHouse.js'
import {join,credit} from './orders.js'
import {subscribe} from './ventures.js'
import {tendHouse} from './redwake.js'
import {begin,recordChange} from './jobs.js'
import {keelJob,proofJob} from '../shared/powderWork.js'
import {powderName} from '../shared/settle/powder.js'
import {freeSkiff,buySloop,outside,fleetLog,build,layEscort} from './flotilla.js'
import {giveFlag} from './colours.js'
import {beside} from './rejoin.js'
import {World} from './world.js'
import {checkIce} from './ice.js'
import {watchLake} from './iceLock.js'
import {shipRoom} from '../shared/shipRooms.js'
import {snap,placementError} from '../shared/workshop.js'
import {cabinOf} from '../shared/cabins.js'
import {rigs,kitKey} from '../shared/iceFleet.js'
import {iceBerth} from '../shared/iceBerth.js'
import {lowerDeck,hullPlan} from '../shared/hullDeck.js'
import {clanOf} from '../shared/clans.js'
import {muster,roles,recruit} from '../shared/officers.js'
import {battleOffer} from '../shared/clanWars.js'
import {outpostError} from '../shared/lakeside.js'
import {fitMine} from '../shared/mineWorks.js'
import {forms} from '../shared/spells.js'
import {cargoKeys} from '../shared/goods.js'
import {captains,patrolAt} from '../shared/patrols.js'
import {seaPrizes} from '../shared/seaPrizes.js'
import {offset,bearing,range,specs,supply,hulls} from '../shared/navy.js'
import {floatable} from '../shared/flotilla.js'
import {orders} from '../shared/orders.js'
import {passage,sundayAt,slip} from '../shared/longSlip.js'
import {movingToWorld,syncMovingSiteRide} from '../shared/movingSites.js'
import {shopPoint} from '../shared/shops.js'
import {attend} from '../shared/attend.js'
import {district} from '../shared/streets.js'
import {siteById,toWorld,siteFloor,markAt} from '../shared/sites.js'
import {yearStartFor,lakeDay} from '../shared/season.js'
import {iceHeight,bearingIce} from '../shared/ice.js'
import {freezeWatch} from '../shared/iceLock.js'
import {ahead,vehicle,travelSeat} from '../shared/transport.js'
import {greatFish} from '../shared/greatFish.js'
import {footing} from '../shared/foundation.js'
import {refit} from '../shared/joinery.js'
import {plans} from '../shared/rules.js'
import {ownId,launch} from '../shared/skiffs.js'
import {flattenSteps,storyStart,jobById,emptyJobs,allJobs,readJob,stepTarget} from '../shared/jobs.js'
import {pool as hatchPool} from '../shared/wingHunts.js'
import {dens,bell,roosts,procession} from '../shared/greatBeasts.js'
import {regionTier,BEST} from '../shared/ladder.js'
import {armour} from '../shared/armour.js'

export const starts=new Map()
function card(group,id,title,line,minutes,options={}){
 starts.set(id,{id,group,title,line,minutes,picture:id,gold:options.opening?0:80,...options})
}
const beginning='The beginning',winter='Winter on the lake'
card(beginning,'spring','Shanty Bay in spring','Chapter one. The ice is out. Find Wren by the fish rack and make a rod.',15,{opening:true,time:680,month:5,day:5})
card(beginning,'july','Shanty Bay in July','Chapter one. Help Wren and Marrow put a canoe on the water.',15,{opening:true,time:680})
card(beginning,'january','Shanty Bay in January','Chapter one. Find Wren and fish the open lead by canoe.',15,{opening:true,time:680,month:1})
card(beginning,'bonfire',firstTitle,'Chapter two. Press B, then click to place a bonfire. Wait by the fire for a visitor.',5,{month:1,time:1180,chapter:grove,place:bonfire})
card(winter,'ice','Deep winter','Press K to fish here. Your Runner Skiff is outside.',10,{month:1,time:680,chapter:'thorn.oars',place:camp})
card(winter,'iron-yard','Over the rail','Press O on the Ironclad. Hoist the Dwarven Steam-Sledge, then lower it onto the ice.',10,{month:1,day:7,time:680,chapter:'thorn.oars',place:iceYard})
card(winter,'freeze','Freeze-up','Watch the December ice close over the shallows at Still Water.',5,{month:12,day:10,time:920,chapter:'thorn.oars',place:pier})
card(winter,'thaw','The thaw','Look for open water at the end of March.',5,{month:3,day:12,time:810,chapter:'thorn.oars',place:pier})

card(winter,'lanterns','A Lantern on the Ice','Take four timber up the lit plank to the stranded crew. You have eight.',5,{month:1,day:4,time:1210,chapter:'thorn.oars',place:lanterns})
function lanterns(world,p,i){
 p.tool='hands'
 equip(p,6,'fur')
 Object.assign(p.goods,{wood:8,fish:2})
 // A friend may join this game months after the card was dealt.
 const b=world.w.province.icebound?.ships.find(b=>b.held)
 if(!b)return pier(world,p)
 const q=onKetch(b,14+i*1.5,gang)
 if(!bearingIce(world.atlas,q.x,q.z))return pier(world,p)
 stand(world,p,q.x,q.z,iceHeight,b.yaw-Math.PI/2)
 p.travel.pitch=.14
}

// Each visitor gets one bay, with a solid back to hang the carving on.
card('Animals','one-that-got-away','The one that got away','Press K and cast a worm in the gold zone for Brass Button. A friend can help with the net.',5,{time:965,chapter:'thorn.oars',place(world,p,i){
 const {w,atlas}=world,x=greatFish.perch.x+i*3,z=greatFish.perch.z-12
 const bay={id:++w.serial,kind:'deck',x,z,r:0,owner:p.id,done:true,trestle:true,joinRev:1,
  joinery:{floor:{kind:'pine'},e02:{kind:'wall',mat:'timber'}},furniture:[]}
 const base=footing(bay,atlas,plans.deck)
 Object.assign(bay,base,{count:3,total:3,paid:{wood:base.cost.wood+3}})
 w.province.builds.push(bay)
 refit(w.province.builds,[bay])
 stand(world,p,x,z+.65,bay.y,Math.PI)
 p.travel.pitch=-.15
 p.tool='hands'
 setRank(p,'fishing',20)
}})

card('Animals','litter','One bell short','Choose a pup by the sheepfold at Lothalen. Whistle to call it back.',5,{month:7,time:590,chapter:'thorn.oars',place(world,p,i){
 p.tool='hands'
 const q=byFold(world.atlas,i%2?1.25:-1.25,9.34+Math.floor(i/2)*1.2)
 stand(world,p,q.x,q.z,q.y,q.yaw)
 p.travel.pitch=-.52
}})

// A private link can be opened after the plank has been drawn in.
// Use the ordinary crew handover so the visitor keeps their own boat.
function underWay(world,p,lead){
 if(!lead?.ship.active||lead.travel||!world.active.has(lead.id))return false
 world.action(p,{type:'mate',op:'join',id:lead.id})
 return p.mate===lead.id
}
function joinCrew(world,p){
 const lead=Object.values(world.people).find(o=>o!==p)
 if(lead){
  world.action(lead,{type:'clan',op:'invite',id:p.id})
  world.action(p,{type:'clan',op:'join',clan:clanOf(world.w,lead)?.id})
 }
}
// Keep the arranged shot when both arrive together. If the leader
// has walked on, use the same checked footing as Join a friend.
function walkUp(world,p,lead=skipper(world,p)){
 const q=lead?.travel
 if(!q){
  underWay(world,p,lead)
  return
 }
 if(!p.travel||q.gang||q.aboard||q.deck||q.swim||q.cave||q.ride||q.rung||lead.flight||lead.soar)return
 if(q.row){
  const shore=p.travel
  p.travel={...shore,x:q.x,z:q.z,y:q.y}
  world.action(p,{type:'skiff',op:'take',id:q.row})
  if(!p.travel.row)p.travel=shore
  return
 }
 if(range(q,p.travel)<6)return
 // Walk abreast. Facing straight into the leader's back gives Trade
 // priority over the first interaction on the road.
 const spot=beside(world,{...q,yaw:q.yaw+Math.PI/2})
 if(range(spot,q)<.6)return
 spot.yaw=q.yaw
 p.travel=spot
 p.district=lead.district
}
function bonfire(world,p,i){
 p.tool='hands'
 equip(p,3,'fur')
 Object.assign(p.goods,{wood:18,stone:6,fish:2})
 const {x,z}=fireSite
 stand(world,p,x+(i%3)*1.7,z+5+Math.floor(i/3)*1.5)
 p.travel.pitch=-.31
 joinCrew(world,p)
 if(i){
  const lead=skipper(world,p)
  walkUp(world,p,lead)
  // Passing the doorstep later must not count as having met Rook.
  const fire=lead&&firstFire(lead)
  const camp=fire?.id&&world.w.province.builds.find(b=>b.id===fire.id)
  if(camp)litTogether(world,camp)
 }
 watchFire(world,p)
}
const farmShore={x:-31745,z:2258}
card('Animals','flock','Six bells home','Backslash calls the dog. Walk behind the six sheep to guide them through the gate.',5,{month:1,time:680,chapter:'thorn.oars',place(world,p,i){
 p.tool='hands'
 const x=farmShore.x-14,z=farmShore.z,v=world.w.province
 equip(p,3,'fur')
 p.goods.grain=5
 if(!i){
  stand(world,p,x+8,z+7)
  p.goods.wood=12
  const plan=(kind,x)=>world.action(p,{type:'expedition',op:'plan',kind,x,z,r:0})
  plan('camp',x+14)
  const h=v.holds[0]
  h.grade=3
  plan('sheepfold',x)
  const b=v.builds.find(o=>o.kind==='sheepfold')
  b.done=true;b.paid={...b.cost};b.count=b.total
  p.flock=drove(world,p,b,6,41)
  for(const sheep of p.flock.heads)sheep.yaw=0
  p.companion=keptAnimal(++world.w.serial,p,'dog',0,{x:x-3.5,y:iceHeight,z:z+44,yaw:0})
  p.companion.wait=true
  v.pups={0:world.w.time+2400}
 }else{
  const h=v.holds[0]
  if(!h.with.includes(p.name))h.with.push(p.name)
  const first=Object.values(world.people).find(o=>o.flock)
  if(first){
   const c=world.w.clans
   if(!c.length)c.push({id:++world.w.serial,name:'The drovers',lead:first.id,with:[first.id],asked:[]})
   c[0].with.push(p.id);kinfolk(world)
  }
 }
 stand(world,p,x+(i%2?4.8:0),z+48.5+Math.floor(i/2)*1.3,iceHeight)
 p.travel.pitch=-.16
}})

card('Animals','stalls','All aboard at Still Water','E at the plank to load sheep. Sail to another quay to unload.',5,{time:680,chapter:'thorn.oars',place(world,p,i){
 p.tool='hands'
 const {w,atlas}=world,v=w.province
 if(!i){
  const s=helm(world,p,'longbarge')
  pullUp(world,s,atlas.ports.find(o=>o.id==='west'))
  const g=gangway(atlas,v,s),points=quay(world,g,6)
  p.flock={heads:points.slice(0,4).map((q,k)=>({...keptAnimal(++w.serial,p,'sheep',.14+k*.23,q),r:.4})),rest:w.time+100}
  p.companion=keptAnimal(++w.serial,p,'dog',2,points[5])
  p.companion.wait=true
  v.pups={2:w.time+2400}
  p.goods.grain=4
 }
 const lead=Object.values(world.people).find(o=>!o.mate&&o.ship?.hull==='longbarge')
 if(i){
  joinCrew(world,p)
  if(underWay(world,p,lead))return
 }
 const ship=lead?.ship,g=gangway(atlas,v,ship)
 if(!g?.foot){
  const port=portOf(world,'west')
  pullUp(world,p.ship,port)
  p.travel=null
  world.action(p,{type:'expedition',op:'land',port:port.id})
  return
 }
 const q=offset(ship,g.side*(g.outer+2.1),g.along+(i?-1.65*i:.15))
 stand(world,p,q.x,q.z,g.foot.y,ship.yaw-g.side*Math.PI/2)
 p.travel.pitch=-.16
}})

card('Animals','bridle','At the bridle','Name a horse, tend its coat and ride. Minus calls it back.',5,{month:7,time:470,chapter:'thorn.oars',place(world,p,i){
 p.tool='hands'
 const {atlas,w}=world,track=roadAt(-31295,2438)
 const point=ahead(track,5+i*8),lane=roadAt(point.x,point.z)
 const h=vehicle(++w.serial,'horse',p.id,{x:lane.x,z:lane.z,y:atlas.height(lane.x,lane.z),yaw:lane.yaw})
 h.name=i%2?'Hazel':'Chestnut';h.look={coat:i%2?'cream':'chestnut'}
 w.province.vehicles[h.id]=h;p.goods.grain=4
 const at=ahead(h,2.6,.47)
 stand(world,p,at.x,at.z,undefined,h.yaw+Math.PI)
 p.travel.pitch=-.16
}})

card('Animals','nest','Eggs for breakfast','Gather eggs at the lean-to by the fire. Scatter grain and watch the hens come running.',5,{month:7,time:320,chapter:'thorn.oars',place(world,p,i){
 p.tool='hands'
 const {x,z}=farmShore,{w}=world,v=w.province
 p.goods.grain=4
 if(!i){
  stand(world,p,x,z+6)
  p.goods.wood=12
  world.action(p,{type:'expedition',op:'plan',kind:'camp',x,z,r:0})
  const camp=v.builds.find(b=>b.kind==='camp')
  stand(world,p,x+nestX,z+nestZ+2.46)
  world.action(p,{type:'livestock',id:camp.id,op:'hens'})
  camp.roost.eggs=4
  p.gold+=roostPrice
 }else{
  const h=v.holds[0]
  if(!h.with.includes(p.name))h.with.push(p.name)
 }
 stand(world,p,x+nestX+i%2*1.35,z+nestZ+2.46+Math.floor(i/2),undefined,i%2?-.5:0)
 p.travel.pitch=-.42
}})

function pier(world,p,i){
 equip(p,3,'fur')
 p.travel=null
 world.action(p,{type:'expedition',op:'land',port:'west'})
 // Keep the main landing for late arrivals after the lantern crew has gone.
 if(i==null)return
 const town=district(world.atlas,portOf(world,'west'))
 // The two sloops take up the view from both ship berths. Look out from
 // the ends of the fishing stages beside the painted boathouses instead.
 const stages=town.walks.filter(d=>d.kind==='plank'&&d.d>d.w)
 const stage=stages[1-i%2]
 const q=town.world(stage.x,stage.front-.5-Math.floor(i/2)*1.55)
 Object.assign(p.travel,q,{y:stage.y,yaw:town.yaw+(i%2?2.2:2.56),pitch:-.21})
}
function stand(world,p,x,z,y=world.atlas.height(x,z),yaw=0){
 p.travel={x,y,z,yaw,pitch:0,steps:0};p.district='';p.atYard=false
}
function iceYard(world,p,i){
 const {w}=world,v=w.province
 equip(p,3,'fur')
 p.tool='hands';p.workshop={}
 // A late invitation might arrive after the captain has changed ships,
 // or even after the spring thaw. Never launch a second fleet.
 const lead=Object.values(world.people).find(o=>o!==p)
 if(lead){
  world.action(lead,{type:'clan',op:'invite',id:p.id})
  world.action(p,{type:'clan',op:'join',clan:clanOf(w,lead)?.id})
  const yacht=Object.values(v.vehicles||{}).find(o=>o.kind==='yacht'&&o.owner===lead.id)
  if(!yacht?.onIce||yacht.lifting||yacht.carrier||Math.abs(yacht.v)>.1)return pier(world,p)
  const at=offset(yacht,-3,-1.45*((i||6)-1))
  if(!bearingIce(world.atlas,at.x,at.z))return pier(world,p)
  stand(world,p,at.x,at.z,iceHeight,bearing(at,yacht))
  return
 }
 const s=helm(world,p,'liner'),berth=iceBerth('liner','steam')
 Object.assign(s,{x:-21760,z:400,yaw:0,active:false,waiting:true})
 // Use Workshop for the real fittings and clearances. Leave the racing
 // rigs unladen, with each matching folded hut in the captain's kit.
 for(const [kind,x,z] of [['steam',10,berth.z],['yacht',20,-11],['cutter',28,-8],['runner',19,3],['dread',30,6]]){
  const spec=rigs[kind],tier=spec.first+2
  p.workshop[kitKey(tier)]=1;p.workshop[spec.hut]=1
  stand(world,p,s.x+x-spec.width-.8,s.z+z+spec.half+1.3,iceHeight)
  world.action(p,{type:'transport',op:'launch',tier})
  const rig=v.vehicles[w.serial]
  if(rig?.kind!==kind)throw Error('No clear ice for '+kind)
  if(spec.engine){
   rig.fuel=180
   ;(v.trunks??={})[rig.id]={goods:{forgeCoal:9,wood:1,ore:1},lay:[],locked:true}
  }
  if(kind==='steam'){
   Object.assign(p.travel,ahead(rig,0,2.5))
   world.action(p,{type:'transport',op:'hitch',id:rig.id})
   if(!rig.hut)throw Error('No clear ice for the expedition hut')
  }
 }
 const x=1.23,z=-9.7,at=offset(s,x,z)
 stand(world,p,at.x,at.z,hullPlan(s.hull).floors(x,z,0)[0][0],1.58)
 Object.assign(p.travel,{aboard:true,pitch:.06})
}

function camp(world,p,i){
 p.tool='hands'
 equip(p,3,'fur')
 const {w,atlas}=world,v=w.province
 if(!i){
  stand(world,p,-22100,650,iceHeight)
  p.workshop={runner3:1,plainHut:1}
  const act=(op,id)=>world.action(p,{type:'transport',op,id,tier:3})
  act('launch')
  const rig=Object.values(v.vehicles).find(o=>o.kind==='runner')
  act('hitch',rig.id)
  Object.assign(p.travel,ahead(rig,0,2))
  act('bolt',rig.id)
  if(!rig.hut?.bolted)throw Error('Cannot set up camp')
  // Put the hands through the ordinary last watch, so the ship has a
  // tent, winter orders and the same ice-out date as the rest of the bay.
  const s=p.ship
  Object.assign(s,{active:true,x:rig.x-84,z:rig.z-9,yaw:0})
  s.freezeWatch={...freezeWatch(atlas,w,s),stay:true}
  p.travel=null;world.staying=new Set([s]);watchLake(world)
  if(!s.winterCamp)throw Error('Cannot freeze the ship in')
 }
 const lead=i&&skipper(world,p)
 const rig=v.vehicles[lead?.travel?.ride]
 if(rig?.kind==='runner'&&rig.owner===lead.id&&![...world.active.values()].some(o=>o.travel?.ride===rig.id&&o.travel.passenger)){
  p.travel=travelSeat(rig,1)
  p.district=lead.district
  p.atYard=false
  return 'You are riding with your friend. Step off together to fish when the skiff stops.'
 }
 const hut=Object.values(v.vehicles).find(o=>o.hut?.bolted)?.hut
 if(!hut){
  if(lead?.travel)p.travel=beside(world,lead.travel)
  else stand(world,p,-22100,650,iceHeight)
  return 'The hut has moved. Follow the Runner Skiff and fish through the ice when it stops.'
 }
 const q={x:hut.x+(i%2)*.73,z:hut.z+.69+Math.floor(i/2)*1.6}
 stand(world,p,q.x,q.z,iceHeight,bearing(q,{x:hut.x+.12,z:hut.z-.53}))
 p.travel.pitch=-.82
 if(lead?.travel&&range(p.travel,lead.travel)>7){
  walkUp(world,p,lead)
  return 'Fish through the ice with your friend or return to the hut.'
 }
}
function equip(p,tier,make='mail'){
 for(const tree of ['oneHanded','twoHanded','block','blade'])setRank(p,tree,30)
 Object.assign(p.gear,{bow:tier,maul:tier,steel:tier,spear:tier})
 p.belt[5]='bow';p.belt[6]='maul'
 dress(p,tier,make)
}
function dress(p,tier,make){
 for(const [name,a] of Object.entries(armour))if(a.make===make){
  p.gear[name]=tier;p.worn[a.at]=name
 }
}
function track(p,id,s=0){
 p.jobs.open[id]={s,b:[],n:0};p.jobs.track=id;p.jobs.rev++
}
function finish(world,p,j){
 const flat=flattenSteps(j.steps,[0,0,0,0]),b=flat.history.map(o=>o.choice)
 p.jobs.done[j.id]=b.length?{b,e:flat.end}:1
 recordChange(world,j.id,flat.changes||j.changes,j._place,p.name,flat.end)
 for(const beast of j.id==='haddo.light'?['borrower']:flat.list.map(s=>s.beast).filter(Boolean)){
  const key=dens[beast].gift
  p.gifts??={}
  p.gifts[key]={at:world.w.time};p.blood=key
 }
}
function story(world,p,until){
 p.jobs=emptyJobs()
 for(let j=storyStart();j;j=jobById(j.next)){
  if(j.id===until){track(p,j.id);break}
  finish(world,p,j)
 }
 const {done}=p.jobs
 p.angling.rod=true
 p.gear.sword=1
 newItem(p,'sword')
 if(done['shanty.cut'])Object.assign(p,{awakened:true,will:100,spell:'light',focus:'hand'})
 if(done['corkwater.line']){
  const s=siteById.get('corkwater')
  freeSkiff(world,p,i=>toWorld(s,4.5+6*(i%6),42+12*Math.floor(i/6)))
 }
 if(done['still.boat']){
  buySloop(world,p)
  done['still.colours']=1;giveFlag(world,p,'elf')
  delete p.gear.skiff;delete world.w.province.skiffs[ownId(p)]
  p.ship.total=1
 }
 if(done['oak.stone'])p.jobs.warren=true
 if(done['elm.chain'])fleetLog(world,p)
}
function target(world,p){
 return stepTarget(readJob(p.jobs.track,p.jobs),world.w.time,world.w,p.id)
}
function nearby(world,p,i,at=target(world,p),yaw=0){
 const {x,z}=at,{w,atlas}=world
 const y=at.y??Math.max(atlas.height(x,z),siteFloor(x,z,12,.62,w.time,w.province.sites?.state))
 p.travel=beside(world,{x,y,z,yaw:yaw+i*Math.PI*2/3})
 p.district='';p.atYard=false
}
function chapter(world,p,i,point){
 equip(p,point.tier)
 p.tool='hands'
 // The story cards start a shared reading. Personal answers still belong
 // to each reader, just as when joining a clan out on the lake.
 if(point.port||point.id==='chapter6'||point.id==='stair')joinCrew(world,p)
 if(point.id==='chapter6'){
  pullUp(world,p.ship,portOf(world,'pine'))
  nearby(world,p,i)
 }else if(point.port){
  const port=portOf(world,point.port)
  pullUp(world,p.ship,port)
  // The rain takes Kitto indoors. Use the same round the player sees.
  attend(district(world.atlas.source||world.atlas,port),world.w.time,'',world.w.province.justice)
  nearby(world,p,i,target(world,p),point.id==='glass'?Math.PI:0)
  p.district=point.port
 }else if(point.id==='auction'){
  nearby(world,p,i,target(world,p),Math.PI)
 }else if(point.id==='slavers'){
  Object.assign(p.jobs.open['drift.things'],{s:3,b:[1]})
  const {x,z}=target(world,p)
  stand(world,p,x+i*2,z+13)
 }else if(point.id==='blockade'){
  p.travel=null
  Object.assign(p.ship,{active:true,x:-32472-26*i,z:2356,yaw:Math.PI/2,speed:0,sail:0,anchor:true})
  world.action(p,{type:'navy',op:'ensign',flag:'elf'})
 }else nearby(world,p,i)
}
function lesson(world,p,i,{order,index,tier}){
 const {w}=world,ids=orders[order].quests,id=ids[index]
 equip(p,tier)
 join(world,p,order)
 for(const done of ids.slice(0,index)){
  finish(world,p,jobById(done))
  credit(world,p,order)
 }
 if(order==='redwake')tendHouse(world)
 begin(world,p,id)
 if(!p.jobs.open[id])throw Error('Cannot open '+id)
 p.jobs.track=id
 const at=target(world,p),step=readJob(id,p.jobs).step
 p.tool='hands'
 if(id==='sunday.launch'){
  // On the stern together, even if the other player has already cast off.
  const state=w.province.sites.state
  state[passage]??={gate:w.time-5}
  p.jobs.open[id].s=2
  const pose=sundayAt(w.time,w),at=target(world,p)
  const spot=movingToWorld((i%2-.5)*1.22,Math.floor(i/2)*.85-.85,{...at,yaw:pose.yaw})
  stand(world,p,spot.x,spot.z,at.y,Math.PI-pose.yaw)
  syncMovingSiteRide(p.travel,w.time,state)
 }else if(id==='shoal.loft'){
  const site=siteById.get(step.at),q=toWorld(site,i%2?-4:4,31-Math.floor(i/2)*1.4)
  stand(world,p,q.x,q.z,siteFloor(q.x,q.z,4),bearing(q,at))
 }else if(id==='bell.coats'){
  const q=toWorld(siteById.get(step.at),i%2?-1:1,-27+Math.floor(i/2)*1.25)
  stand(world,p,q.x,q.z,undefined,bearing(q,at))
 }
 else if(id==='bell.lamps'){
  const d=district(world.atlas,world.atlas.ports.find(o=>o.id==='lamp'))
  nearby(world,p,i,{...at,y:d.level(0,-65)})
 }else if(id==='tide.crossing'){
  const q=poolPoint(-49+Math.floor(i/2)*1.15,-40+i%2*1.15)
  stand(world,p,q.x,q.z,undefined,bearing(q,crossingLight))
  p.travel.pitch=Math.atan2(-p.travel.y-1.52,range(q,crossingLight))
  p.focus='hand';p.spell='light'
 }else if(id==='tide.kettle'||id==='tide.press'){
  // The journal circle marks where to stand. The spell belongs on a
  // smaller prop several steps beyond it, on the other side of the fire.
  const site=siteById.get(step.at),[x,z]=step.aim,light=id==='tide.kettle'
  const goal=toWorld(site,x,z),q=toWorld(site,x+(i%2?1:-1)*.6,z+3.6+Math.floor(i/2))
  const y=light?world.atlas.height(goal.x,goal.z):site.y+1
  stand(world,p,q.x,q.z,undefined,bearing(q,goal))
  p.travel.pitch=Math.atan2(y-p.travel.y-1.52,range(q,goal))
 }else if(id==='red.sole'){
  // Outside the six metre watch radius, on the dry side of the quay.
  const q={x:at.x-4-i%2*1.3,z:at.z+5.5+Math.floor(i/2)}
  stand(world,p,q.x,q.z,undefined,bearing(q,{x:at.x-2,z:at.z-1}))
 }else if(id==='red.peg'){
  // The wall behind the pegs leaves both hands room only on the aisle side.
  const pose=houseAt(w.time,w),q=movingToWorld(i%2?.7:1.94,-6.62+Math.floor(i/2)*1.1,pose)
  stand(world,p,q.x,q.z,siteFloor(q.x,q.z,2,1,w.time,w.province.sites.state),bearing(q,at))
 }else if(id==='tide.stair'||id==='red.well'){
  const goal=id==='tide.stair'?bell:at
  const q={x:goal.x+(i%2?1:-1)*.53,z:goal.z+(id==='tide.stair'?1.95:1.29)+Math.floor(i/2)}
  stand(world,p,q.x,q.z,-.59,bearing(q,goal))
  Object.assign(p.travel,{swim:true,depth:0,pitch:-.28})
 }else if(id==='sunday.penny'||id==='sunday.pads'){
  // The inn and clerk's room have narrow aisles alongside the counter.
  nearby(world,p,i,at,Math.PI)
 }else if(step.use){
  const site=siteById.get(step.at),mark=site.marks.find(m=>step.use===site.id+'.'+m.id)
  nearby(world,p,i,markAt(site,mark,w.time,w))
 }else nearby(world,p,i)
 if(order==='redwake')syncMovingSiteRide(p.travel,w.time,w.province.sites.state)
 if(id==='tide.press')p.spell='ember'
 if(id==='tide.stair')p.spell='sound'
}
const firstMoves={
 'bell.coats':'Drive off the two men above the east landing on Burritt Island.',
 'bell.slack':'Speak to Til at the rope ferry.',
 'bell.lamps':'Light your lantern and climb the steps at Stone Keel.',
 'shoal.alderman':'Hold V until you crouch, then release. Hide behind the drying nets.',
 'shoal.pike':'Lift your lantern in the reeds, then hide it.',
 'shoal.six':'Release the prism brake above the lake.',
 'tide.kettle':'Press / to cast Weak Light under the kettle.',
 'tide.press':'Press / to cast Banked Ember on the press.',
 'tide.stair':'Dive with X and ring the bell under the stair.',
 'red.sole':'Hold V until you crouch, then release. Approach the customer on the quay.',
 'red.well':'In South Bay, dive with X under the red float and lift the catch.',
 'red.peg':'Aboard the House in South Bay. Take the end of the rack with both hands free.',
 'sunday.penny':'Speak to Kee at the Long Slip in the Goose Islands.',
 'sunday.pads':'Ask Mairi Haldane at Cedar Slip.',
 'sunday.feet':'Steam the walnut at the silk loft.'
}
for(const [order,o] of Object.entries(orders)){
 for(const [act,index] of [0,7,order==='redwake'?13:14].entries()){
  // An Order grows an act at a time. Only offer chapters on this server.
  if(!o.quests[index])continue
  const job=jobById(o.quests[index])
  const time=({'red.sole':1600,'bell.lamps':1600,'tide.stair':2211})[job.id]||680
  card('Orders',order+(act+1),o.name+' · '+['I','II','III'][act],firstMoves[job.id]?job.title+' · '+firstMoves[job.id]:job.title,15,{
   order,index,time,chapter:['bell.blood','lamp.glass','white.stair'][act],tier:[3,6,11][act],place:lesson
  })
 }
}
card('Orders','ironisland','The Still Pool','Press / to cast Weak Light on the glow in the water. Follow the shore to the second hand.',10,{
 order:'tidecallers',index:1,time:1350,chapter:'bell.blood',tier:3,place:lesson
})
card('Orders','lowwater','Low Water','Swim between the posts at West Bay. Dive with X under the yellow boards.',15,{
 order:'shoalwalkers',index:10,time:680,chapter:'lamp.glass',tier:6,place:lesson
})
card('Orders','sunday','Launch Sunday','Cast off together. Lift Kee’s red boat and mend it before dawn.',10,{
 order:'wakewrights',index:20,time:680,chapter:'white.stair',tier:11,place:lesson
})
for(const [id,title,line,job,tier,time,port] of [
 ['slavers','The slavers at Lungehold','Fight your way to Tam Orchard.','drift.things',1,880],
 ['auction','Osric’s auction','Speak to Osric Grey on the pier to bid for Daybreak.','still.boat',1,990],
 ['blockade','The elven blockade','Raise sail with W. Head east under the elven flag.','oak.stone',2,680],
 ['chapter3','III · What the drum left out','Meet Lord Thorn at Tusk Water. Count the hired oars.','thorn.oars',4,680,'thorn'],
 ['glass','IV · A good lie','Ask Els Catlow about the glass at Stone Keel.','lamp.glass',6,680,'lamp'],
 ['chapter5','V · Who let go first','Take Old Kitto’s bet at Ashen Spit.','ash.nail',8,830,'ash'],
 ['chapter6','VI · The wrong end of the rope','Meet Nora at Kestrel Mill. She has a pin for you.','mill.file',11,924],
 ['stair','The Twelfth Step','Speak to Uruul at the White Stair.','white.stair',11,680]
])card('Story',id,title,line,15,{time,chapter:job,tier,port,place:chapter})
function hunt(world,p,i,{id}){
 const {w}=world,h=dens[id],row=h.water&&!h.bell
 const job=allJobs().find(j=>j.steps.some(s=>s.beast===id))
 let at=h
 if(job){
  track(p,job.id,job.steps.findIndex(s=>s.beast===id))
  at=stepTarget(readJob(job.id,p.jobs),w.time,w,p.id)
 }
 if(h.ice){
  at=w.province.barrow
  p.waypoint={x:at.x,z:at.z,name:h.name}
 }
 if(h.bell)at=bell
 // Walk in from the open side of each stockade. At Sedge-Maw
 // the southern shore is a mud flat and strands a loaded canoe.
 const side=(i%2-.5)*1.9,back=Math.floor(i/2)*2
 let x=at.x+i*1.7,z=at.z+(row?21:h.ice?17:14)
 if(id==='cinderback'){x=at.x-12-back;z=at.z+side}
 if(id==='irontusk'){x=at.x+11+back;z=at.z+1.7+side}
 if(id==='sedgemaw'){x=at.x+side*2;z=at.z-21-back}
 if(id==='redthroat'){x=at.x-3.7+side;z=at.z+11+back}
 if(id==='quarrywarden')x+=4
 if(h.fog){x=at.x-3+side;z=at.z+3+back}
 if(h.bell){x=at.x+side;z=at.z+1.85+back}
 const yaw=bearing({x,z},h.fog?procession[1]:at)
 stand(world,p,x,z,h.ice?iceHeight:undefined,yaw)
 if(row){
  const key=ownId(p)
  w.province.skiffs[key]={...launch(x,z,yaw),at:w.time}
  Object.assign(p.travel,{row:key,seat:0,y:-.5,pitch:-.1})
 }
 if(h.bell)Object.assign(p.travel,{swim:true,y:-.59,depth:0,pitch:-.7})
 p.tool='hands'
 if(id==='lasthatch'){
  // The nymph begins in the shallows, behind the adult's flight path.
  p.travel.yaw=bearing(p.travel,hatchPool)
  p.travel.pitch=-.2
 }
 if(id==='borrower'){
  const {tipX:x,tipZ:z}=roosts[0]
  p.travel.yaw=bearing(p.travel,{x,z})
  p.travel.pitch=.29
  track(p,'haddo.light',1)
  p.gear.bow=1;p.belt[5]='bow'
  return
 }
 const tier=({longcarry:5,galebreaker:7,ironjaw:9,cinderback:10,hollowking:15,frostking:15}[id]||regionTier(h.x,h.z))-1
 equip(p,Math.max(1,tier),h.ice?'warden':'mail')
 if(id==='irontusk'||id==='cinderback'){p.belt[6]='spear';p.tool='spear'}
 if(id==='galebreaker'||id==='pineweaver')p.tool='bow'
 if(id==='quarrywarden')p.tool='maul'
 if(id==='redthroat')p.tool='lantern'
}
for(const [id,time,line,chapter] of [
 ['borrower',1440,'Step aside and press / to cast Light on the long shadow at Haddo.','haddo.light'],
 ['reddrummer',1060,'Jump the wave of leaves. Strike when the drumming stops.','oak.stone'],
 ['lasthatch',1432,'Dodge the rush. She turns the wind where you look. Step between the threads.','oak.stone'],
 ['longcarry',27,'Follow the trail at first light.','bell.blood'],
 ['galebreaker',660,'Duck behind rock when the wings rise. Shoot the sailcloth.','elm.chain'],
 ['cinderback',1220,'Plant a spear in his path. Hit the plates when they steam.','salt.casks'],
 ['pineweaver',660,'Take a bow into Pine Hollow.','lamp.glass'],
 ['hollowking',6950,'Pass the stones with empty hands. Crouch and bow to the king.','crown.keys'],
 ['sedgemaw',660,'Row towards the lone alder and watch its wake.','elm.chain'],
 ['drowned',2211,'Dive with X and ring the submerged bell in the fog.','white.stair'],
 ['ironjaw',660,'Row south to the shoal. Throw when Iron-Jaw rolls.','white.stair'],
 ['quarrywarden',660,'Break the mossy plates with your maul. Take cover behind fallen stone.','bell.blood'],
 ['irontusk',660,'Meet the tusks with a spear.','thorn.oars'],
 ['redthroat',1300,'Keep the lantern raised against the pack. Strike when she calls.','oak.stone'],
 ['frostking',510,'Face the king at the frozen ferry. Watch the ice beneath your feet.','crown.keys']
])card(id==='borrower'?'Story':'Great beasts',id,dens[id].name,line,5,{month:dens[id].ice?1:7,time,chapter,place:hunt})

card('Great beasts','millwright',dens.millwright.name,'Speak to Venn. Help three young beavers escape the log jam.',5,{
 month:6,day:3,time:2290,place(world,p,i){
  track(p,'town-mill',1)
  equip(p,5,'mail')
  p.tool='hands'
  const q={x:witness.x+(i%3-.5)*1.3,z:witness.z-2.45-Math.floor(i/3)*1.6}
  stand(world,p,q.x,q.z,undefined,bearing(q,witness))
 }
})
card('Great beasts','lasthaul',dens.lasthaul.name,'Ask Sivven how many hands she needs.',5,{
 month:2,day:1,time:158,place(world,p,i){
  track(p,'town-haul',1)
  const h=dens.lasthaul
  equip(p,4,'fur')
  p.tool='hands'
  const q={x:h.x+(i%3-.5)*1.3,z:h.z+2.5+Math.floor(i/3)*1.6}
  stand(world,p,q.x,q.z,iceHeight,bearing(q,h))
 }
})
function yardLesson(world,p,i,id,job){
 equip(p,8)
 p.jobs.track=job
 const port=world.atlas.ports.find(o=>o.id===id)
 pullUp(world,p.ship,port)
 if(i)outside(world,p.ship,port)
 p.travel=null
 world.action(p,{type:'expedition',op:'land',port:port.id})
}
card('Story','powder',powderName,'Turn left off the pier to find Rusk. Choose a tier 4 hull and get the Wind-Cutter plans.',10,{
 time:720,chapter:'elm.chain',gold:500,
 place(world,p,i){yardLesson(world,p,i,'powder',keelJob)}
})
card('Story','proof','The first cannon','Narrow Port. Turn left past the inn. Find Tern Brasscap and test a cannon for your brig.',10,{
 time:720,chapter:'elm.chain',gold:500,
 place(world,p,i){
  p.jobs.done[keelJob]={b:[0,0],e:'First Shilling'}
  world.w.workshop.keelLaid=true
  helm(world,p,'trader')
  yardLesson(world,p,i,'elm',proofJob)
 }
})

function helm(world,p,hull){
 p.travel=null;p.atYard=false
 for(const ship of p.ships)layEscort(ship)
 const s=p.ship
 if(!s.owned.includes(hull))s.owned.push(hull)
 Object.assign(s,{hull,active:true,anchor:true,victories:8,sail:0,canvas:0,speed:0,grace:world.w.time+25,ambush:world.w.time+180})
 if(hulls[hull].tier>=5)s.powder=true
 delete s.mag
 s.crew=specs(s).hands
 supply(s)
 return s
}
function offBow(world,s,point,i,payroll){
 const h=specs(s)
 for(let n=0;n<36;n++){
  // Start abeam to keep fast captains within hail while the crew reads
  // the controls. Both brigs approach the pay barge past the same escort.
  const at={...point,yaw:(point.yaw||0)+n*Math.PI/18},pair=Math.floor(i/2)
  const q=payroll?offset(at,-240-pair*52,i%2?-105:-40):offset(at,(i%2?-1:1)*(202+pair*48),-44)
  q.yaw=bearing(q,point)
  if(!floatable(world.atlas,q,h)||[...world.active.values()].some(o=>o.ship!==s&&o.ship.active&&range(o.ship,q)<45))continue
  Object.assign(s,q);return
 }
 throw Error('No clear water')
}
// The first captain can be on a different shore by the time an
// invitation opens. Match a live crew, never an old saved position.
function skipper(world,p){
 return [...world.active.values()].find(o=>o!==p&&!o.mate)
}
function meetAshore(world,p,lead){
 if(lead.travel){
  pullUp(world,p.ship,haven(world,lead.travel))
  p.tool='hands'
  p.travel=beside(world,lead.travel)
  p.atYard=false
  p.district=lead.district
  return lead.justice?.boards?'Open the pause menu and free your friend from the stocks.':'Your friend is ashore. Walk together or return to the pier.'
 }
 if(lead.atYard&&!lead.ship.active){
  const port=portOf(world,lead.ship.port)
  if(!port)return
  pullUp(world,p.ship,port)
  outside(world,p.ship,port)
  p.atYard=true
  return 'Your friend is at '+port.name+'. Cast off together when both crews are ready.'
 }
}
function duel(world,p,i,{captain:r,hull,time}){
 const {w}=world,s=helm(world,p,hull),tier=hulls[hull].tier
 equip(p,Math.min(15,tier*2-2),r.id==='ox'?'fur':tier<=3?'quilt':tier<=5?'hide':'mail')
 p.gear.sword=p.gear.steel
 if(!i&&r.id==='assize'){
  const town=recordOffence(world,p,territory(r).id,'piracy',42,6)
  town.nextSail=w.time+180
  p.justice.grace=w.time+180
 }
 const point=r.stops?{...r,yaw:0}:patrolAt(r.winter||r,w.time)
 // The patrol comes into view on the approach. Let the real watch form
 // its escorts outside sight, then close to hailing distance.
 if(!i){
  Object.assign(s,offset(point,0,1900))
  tickPatrols(world,[s])
 }
 const enemy=w.fleet.enemies.find(e=>e.hunt===r.id&&!e.post)
 const lead=i&&r.id==='warden'&&w.time>time+10&&skipper(world,p)
 const ashore=lead&&meetAshore(world,p,lead)
 if(!ashore&&!(lead&&lead.ship.active&&layBy(world,s,lead.ship)))offBow(world,s,enemy||point,i,r.id==='gold')
 // Pirates read grace in seconds and ambush in metres. Leave the
 // opening three minutes to the named captain and her own escorts.
 s.grace=w.time+180
 s.ambush=(s.total||0)+180
 // A wreck should return to a nearby port, within reach of the hunt.
 if(r.id==='warden'&&s.active)s.port=haven(world,s).id
 p.hunts??={}
 p.hunts[r.id]=true
 // These sails are already on the starting chart. A second sighting
 // announcement over the selected captain suggests the wrong pursuit.
 for(const e of w.fleet.enemies)if(!e.warrant&&e.hunt&&range(s,e)<620)p.hunts[e.hunt]=true
 if(enemy)world.action(p,{type:'waypoint',op:'set',x:enemy.x,z:enemy.z,name:enemy.name,track:'hunt',id:r.id})
 if(ashore)return ashore
 if(lead&&enemy&&range(s,enemy)>=310)return 'Follow the chart mark with your friend. Close to hail the Keel-Ripper.'
}
const intercept={
 night:['liner',1497],raid:['swift',122],gold:['brig',600],toll:['schooner',680],queen:['brig',1140],warden:['frigate',720],
 needle:['scow',330],tongs:['brig',86],gate:['brig',680],press:['brig',680],match:['scow',900],ox:['liner',1080],
 bellows:['frigate',740],assize:['crown',1790],snip:['scow',680]
}
for(const captain of captains){
 const {id,name}=captain,[hull,time]=intercept[id]||['brig',680]
 const prize=seaPrizes[id]
 const line=id==='warden'?'Press F to hail the Keel-Ripper. Shoot the tow fitting on the Bailiff.':prize?(id==='assize'?'Six stars. ':'')+'Press F to hail '+prize.captain+'. '+prize.stages[0]+'.':
  id==='press'?'Press 3 for grape shot. Hold right mouse to aim at the crew.':
  id==='toll'?'Press F to pay Martha Gate, or fight and take her ship.':captain.story
 card('Boss ships','ship-'+id,id==='toll'?'The blockade at Lothalen':captain.winter?.name||prize?.ship||name,
  hulls[hull].name+' · '+line,5,
  {hull,time,captain,month:id==='ox'||captain.winter?1:7,chapter:hulls[hull].tier<5?'lamp.glass':'crown.keys',place:duel})
}
// The first skipper signed the prize receipt. A friend can run alongside
// without starting with a warrant of their own.
function wanted(world,p,i,{stars,hull,time}){
 const s=helm(world,p,i?'heron':hull),now=world.w.time
 equip(p,stars===6?11:6)
 Object.assign(s,{x:5000+(i%2?1:-1)*Math.ceil(i/2)*62,z:i?75:0,yaw:stars===6?0:-.58})
 s.total=9000
 if(i){
  const lead=now>time+5&&skipper(world,p)
  if(lead){
   const ashore=meetAshore(world,p,lead)
   if(ashore)return ashore
   if(lead.ship.active)layBy(world,s,lead.ship)
  }
  return 'Sail alongside your wanted friend. You have a clean name.'
 }
 const t=recordOffence(world,p,territory(s).id,'piracy',stars*7,stars)
 t.nextSail=now+5
 p.justice.grace=now+5
}
card('The watch','three-stars','Three stars','Raise sail with W before the watch arrives. Your friend has a clean name.',5,
 {time:650,stars:3,hull:'brig',chapter:'lamp.glass',place:wanted})
card('The watch','six-stars','Six stars','Raise sail with W. Five watch ships are coming. Use Z for smoke.',10,
 {time:1160,stars:6,hull:'crown',chapter:'crown.keys',place:wanted})

function petition(world,p,i,{id}){
 const {w,atlas}=world
 p.tool='hands'
 join(world,p,'redwake')
 if(id==='empty-box'){
  const site=siteById.get(house),hem=site.marks.find(m=>m.personId==='hem')
  const at=markAt(site,hem,w.time,w)
  const q=markAt(site,{x:-1.8+(i%3)*1.15,z:4.5+Math.floor(i/3)*1.1,y:.94},w.time,w)
  stand(world,p,q.x,q.z,q.y,bearing(q,at))
  syncMovingSiteRide(p.travel,w.time,w.province.sites.state)
  recordOffence(world,p,'west','piracy',24,3)
  return
 }
 const d=district(atlas,atlas.ports.find(o=>o.id==='ash'))
 // A friend starts at the stocks, within reach of the pin.
 const at=i?d.boards:d.npc.find(n=>n.role==='court')
 const q=beside(world,{...at,yaw:at.yaw+(i-1)*1.17})
 if(!i)Object.assign(q,{x:at.x,y:at.y,z:at.z+2})
 stand(world,p,q.x,q.z,q.y,bearing(q,at))
 p.district='ash'
 if(!i){
  const t=recordOffence(world,p,'ash','piracy',30,3)
  t.word=true;t.witness='crew'
  p.justice.hearing=w.time+45
 }
}
card('The watch','harbour-office','The harbour office','Press Esc and open the Watch book to claim your pardon. A friend can lift the pin.',5,
 {time:790,chapter:'lamp.glass',place:petition})
card('The watch','empty-box','A box your length','Ask Hem on the Drifting House in South Bay to bury your name. Keep your boots.',5,
 {time:750,chapter:'lamp.glass',place:petition})

function quarrel(world,p,i,{id}){
 equip(p,6)
 const s=helm(world,p,'brig'),f=world.w.fleet
 Object.assign(s,{x:19400+i*50,z:-6160})
 if(!i)tickPatrols(world,[s])
 const side=id==='together'?0:i%2
 const lead=f.enemies.find(e=>e.battle?.side===side&&!e.post)
 if(!lead)return
 Object.assign(s,{x:lead.x+(side?-95:95),z:lead.z+(i%2?-35:35)})
 s.yaw=bearing(s,lead)
 const invite=battleOffer(f,p)
 if(invite)world.action(p,{type:'navy',op:'war',id:invite.id})
}
card('Clan quarrels','together','Two receipts','Press W to sail with The Sedge-Barge. Defend the Chain ships against The Lock.',10,{time:3050,chapter:'lamp.glass',place:quarrel})
card('Clan quarrels','apart','Opposite sides','Press W to sail into the fight. One brig backs The Sedge-Barge, the other backs The Lock.',10,{time:3050,chapter:'lamp.glass',place:quarrel})

function furnish(world,s){
 Object.assign(s,{cabinOpen:true,deckFurniture:[],quarterFurniture:[],lowerFurniture:[],furniture:[]})
 const cabin=cabinOf(s.hull).floor,hold=lowerDeck(s.hull).y
 for(const [kind,x,z,y,r=0] of [
  ['chart',-1.25,11,cabin],['lamp',-1.95,11.95,cabin],['seat',-1.1,12,cabin,2],['pine',1.76,12,cabin],
  ['pot',-1.2,.5,hold],['bench',1.4,.2,hold,1],['cot',-1.3,3,hold],['lamp',-1.1,1.5,hold]
 ]){
  const room=shipRoom(s,{x,z,y}),item={kind,x:snap(x),z:snap(z),r}
  if(room&&!placementError(room,item))room.furniture.push({...item,id:++world.w.serial,rev:0})
 }
}
// A loaded hold approaching Narrow Port from the west. The yellow
// pennant lies inside the customs line, directly ahead.
function duty(world,p,i){
 const s=helm(world,p,'swift')
 Object.assign(s,{x:-13822,z:775+34*i,yaw:Math.PI/2})
 s.goods[i%2?'nightGlass':'redWax']=10
 s.goods.blueSalt=25
}
card('Fleet','customs','The loose board','Press Tab for Orders. Go down to Yellow purse and choose Hide 10. Sail east to the yellow pennant.',5,
 {time:580,chapter:'lamp.glass',place:duty})
card('Fleet','quays','The morning cargo','Watch the crews unload at Narrow Port. Follow a porter up the pier.',5,{
 time:680,chapter:'lamp.glass',
 place(world,p,i){
  const port=world.atlas.ports.find(o=>o.id==='elm')
  const d=district(world.atlas.source,port),x=-1+i%3,z=32+2*Math.floor(i/3),at=d.world(x,z)
  if(!i)pullUp(world,p.ship,port)
  stand(world,p,at.x,at.z,d.level(x,z),d.yaw-1.15)
  p.tool='hands'
  p.district=port.id
 }
})

const powderCall=callsAt('powder',0)[0]
card('Fleet','plank','Fifty silver a head','Board the galley at Cross Wake. Visit the purser, then take the stairs to the saloon and the wheelhouse.',5,{
 time:powderCall.at+7,chapter:'elm.chain',place(world,p,i){
  const s=galleyAt(world.atlas,powderCall.ship,world.w.time)
  if(s.port!=='powder')return starts.get('powder').place(world,p,i)
  const q=onKetch(s,9+Math.floor(i/3),plank.z+(i%3-1)*1.2)
  stand(world,p,q.x,q.z,s.head.top,s.yaw-Math.PI/2)
  p.district=s.port
 }
})
card('Fleet','brig','One wheel between us','Board Daybreak, the Lake Brig. Take turns at the wheel, then lower the jolly boat.',10,{
 time:680,hull:'brig',chapter:'lamp.glass',place(world,p,i){
  const port=world.atlas.ports.find(o=>o.id==='crown'),s=helm(world,p,'brig')
  pullUp(world,s,port)
  const lead=i&&Object.values(world.people).find(o=>o!==p)
  if(lead){
   outside(world,s,port)
   joinCrew(world,p)
   if(underWay(world,p,lead))return
  }
  const g=gangway(world.atlas,world.w.province,lead?.ship||s)
  if(!g?.foot){world.action(p,{type:'expedition',op:'land',port:port.id});return}
  // Start on the first tread, clear of the porters passing along the pier.
  const q=i?offset(g,g.side*(g.outer+1.3),g.along+i*1.25):g.foot
  stand(world,p,q.x,q.z,g.foot.y,g.yaw-g.side*Math.PI/2)
  if(!i){
   const step=offset(g,g.side*(g.outer-.25),g.along)
   dockStep(g,p.travel,step.x,step.z,false)
  }
  p.district=port.id
 }
})

function shallows(world,p,i){
 const s=helm(world,p,'brig')
 // The port falls line up with a straight run onto the bank. Farther east
 // the sloping shoal turns the bow before both rowers can step ashore.
 Object.assign(s,{x:slip.x+47+42*(i%4),z:slip.z+50+42*Math.floor(i/4),yaw:0})
}
card('Fleet','jolly','Two lines to shore','Press F at anchor to lower the jolly boat. Your crew handles the lines.',5,
 {hull:'brig',place:shallows,chapter:'lamp.glass',time:680})

function company(world,p,i,{hull,id}){
 const s=helm(world,p,hull)
 equip(p,12,'storm')
 s.total=9000
 Object.assign(s,{x:-13940,z:746+95*i,yaw:Math.PI/2})
 const crew=muster(s)
 for(const role of roles)crew[role]=recruit(s,role,i)
 if(id==='airship'){
  furnish(world,s)
  const lead=i&&skipper(world,p)
  if(!lead)return
  const ashore=meetAshore(world,p,lead)
  if(ashore)return ashore
  const other=lead.ship
  if(!other.active||!other.lift&&!other.ballast&&range(s,other)<110)return
  // Keep the same climb clock. At a mast or over land there may only
  // be one safe berth, so join the captain on the furnished deck.
  if(other.mast||other.ballast?.mast||!layBy(world,s,other)){
   if(underWay(world,p,lead))return 'You are on your friend’s airship. Explore the cabin and the decks below.'
   return
  }
  if(other.lift||other.ballast){
   s.lift=other.lift||0
   if(other.ballast)s.ballast=structuredClone(other.ballast)
   return 'Fly beside your friend. Press E to leave the wheel and walk the decks.'
  }
 }
 if(id!=='fleet')return
 for(const [n,kind] of ['swift','heron','mackinaw','schooner'].entries()){
  const name=['Penny','Foam','Bell Cord','Skylark'][n]
  const ship=p.ships.find(o=>o.name===name)||build(p,{hull:kind,name},world.atlas.ports[0])
  muster(ship).captain??=recruit(ship,'captain',n,[s,...p.ships])
  Object.assign(ship,{active:true,waiting:false,x:s.x+(n<2?60:127),z:s.z+(n%2?25:-25),yaw:s.yaw,grace:s.grace,ambush:s.ambush,escort:p.id,signal:'Follow'})
  if(!p.ships.includes(ship))p.ships.push(ship)
  if(!s.owned.includes(kind))s.owned.push(kind)
 }
}
for(const [id,hull,title,line] of [
 ['fleet','brig','Five captains','Hold Backslash, point the mouse at an order, then release to signal all four escorts.'],
 ['airship','packet','An airship for a home','Press U to lift off. Press E to leave the wheel and explore.'],
 ['crown','crown','Man-o’-War','Press Tab for Orders. Choose Gunners under Crew stations. Press W to set sail.']
])card('Fleet',id,title,line,10,{hull,place:company,chapter:'crown.keys',time:id==='airship'?320:680})

const X=-18390,Z=2271
function mine(world,p,x,z){
 const {atlas,w}=world,v=w.province,top=atlas.height(x,z),y=top-20
 const cut=e=>{world.earth.push(e);atlas.apply(e)}
 for(let h=y;h<=top+1;h+=2)cut({x,y:h+1,z,r:Math.SQRT2,box:1,lo:h,hi:h+2.5})
 const q={x,y,z,yaw:Math.PI,pitch:0,steps:0}
 const fit=kind=>fitMine(atlas,v,q,kind,p.id,()=>true)
 fit('ladder');fit('hoist')
 for(let i=1;i<=20;i++)cut({x,y:y+1,z:z-i,r:1.6,lo:y,hi:y+2.6})
 q.z-=2;q.yaw=0
 fit('track')
}
function town(world,p,i,{id}){
 const {w,atlas}=world,v=w.province,raid=id==='raid'
 equip(p,raid?5:BEST)
 p.gear.shovel=p.gear.pick=p.gear.axe=BEST
 setRank(p,'crafting',45);setRank(p,'gathering',45)
 if(!i){
  stand(world,p,X,Z+6)
  p.goods.wood=12
  const plan=(kind,x,z,r=0)=>{
   const n=v.builds.length
   world.action(p,{type:'expedition',op:'plan',kind,x,z,r})
   return v.builds.length>n
  }
  plan('camp',X,Z)
  const hold=v.holds[0],d=v.hearths[hold.id]
  hold.grade=5
  Object.assign(d.stock,{wood:400,stone:300,ore:80,food:60,gold:120})
  if(!raid){
   for(const key of cargoKeys)d.stock[key]=500
   mine(world,p,X+12,Z+2)
  }else{
   for(const kind of ['store','cabin','cabin','woodyard','garden','cabin','lamp','kitchen']){
    let placed=false
    for(let r=7;r<60&&!placed;r+=2)for(let n=0;n<20&&!placed;n++){
     const a=n*Math.PI/10+r,dx=Math.sin(a),dz=Math.cos(a),x=Math.round(X+r*dx),z=Math.round(Z+r*dz)
     const k=Math.abs(dx)>Math.abs(dz)?dx>0?3:1:dz>0?2:0
     if(v.builds.some(o=>Math.hypot(o.x-x,o.z-z)<6.8)||outpostError(v,atlas,{kind,x,z,r:k}))continue
     stand(world,p,x+9,z)
     placed=plan(kind,x,z,k)
    }
   }
   for(const b of v.builds){b.done=true;b.count=b.total;b.paid={...b.cost}}
   hold.grade=2
   const now=w.time
   for(let n=0;n<5000&&d.folk.length<6;n++){
    w.time+=.1;d.next=0
    if(d.boat){d.boat.in=Math.min(d.boat.in,w.time);d.boat.stay=0}
    tickHolds(world)
   }
   w.time=now
   for(const q of d.folk){q.at=now;delete q.p}
   Object.assign(d,{raidAt:now+18,raid:{n:0,won:0},boat:null})
  }
 }
 p.tool='hands'
 if(raid){
  stand(world,p,X+2+i%2*1.45,Z+5+Math.floor(i/2)*1.45)
  p.travel.yaw=bearing(p.travel,v.holds[0])
 }else{
  const lift=v.shafts[0]
  stand(world,p,lift.top.x+(i%2?.75:-.75),lift.top.z+.72+Math.floor(i/2)*1.5)
  p.travel.yaw=bearing(p.travel,lift)
  p.travel.pitch=-.54
 }
 if(i){
  const lead=Object.values(world.people).find(o=>o.id===v.holds[0].owner)
  if(lead){
   world.action(lead,{type:'clan',op:'invite',id:p.id})
   world.action(p,{type:'clan',op:'join',clan:clanOf(w,lead)?.id})
  }
 }
}
card('Fleet','raid','A town under siege','Press G for the Town book. Read Grubb’s warning under Factions and decide whether to fight.',10,{time:420,chapter:'lamp.glass',place:town,gold:500})
card('Builder','builder','A town and a mine','Press E to ride the lift down to the cart, or B to build by the fire.',15,{chapter:'crown.keys',place:town,gold:500})
// Approach along dry ground, with space beside the first reader for a
// friend who joins after the lake has been saved.
function treasure(world,p,i,{leaf,course,distance}){
 const h=charts[leaf],a=course*Math.PI/180,side=i*1.65
 stand(world,p,h.x+distance*Math.sin(a)+side*Math.cos(a),h.z-distance*Math.cos(a)+side*Math.sin(a),undefined,a-Math.PI)
 p.maps.push(leaf)
 p.tool='hands'
 if(!h.cache){
  p.gear.shovel=3
  p.tool='shovel'
 }
 if(h.half)p.tales.push((i%2?'right.':'left.')+leaf)
 if(i){
  const lead=Object.values(world.people).find(o=>o!==p&&o.maps.includes(leaf))
  if(lead){
   world.action(lead,{type:'clan',op:'invite',id:p.id})
   world.action(p,{type:'clan',op:'join',clan:clanOf(world.w,lead)?.id})
  }
 }
}
card('Treasure maps','shore','One place laid','Two spades, one map. Press J for the Lake Book and find the crossed sticks on Jennings Island.',5,
 {time:580,place:treasure,leaf:'table',course:240,distance:28})
card('Treasure maps','halves','The two wings','Each of you has half a gull. Both press J and unfold the chart to see where to dig.',5,
 {time:710,place:treasure,leaf:'gullWing',course:30,distance:26})
card('Treasure maps','rivals','The last spike','Race the red boat down the slope on Iron Island. Beat them to the lock or split the take.',5,
 {time:425,place:treasure,leaf:'nail',course:0,distance:57})
function signOn(world,p,i){
 const port=portOf(world,'west'),d=district(world.atlas,port),bar=barOf(d),l=bar.lot,host=l.room.host
 const at=d.world(l.x+host.x+(i%2?1:-1)*(.57+Math.floor(i%4/2)*1.04),l.z+host.z+2.15+Math.floor(i/4)*.86)
 stand(world,p,at.x,at.z,l.y,bearing(at,bar))
 p.tool='hands';p.district=port.id
 p.ship.crew=specs(p.ship).hands-4;p.ship.morale=38
}
card('Fleet','sign-on','Four empty hammocks','Ask Harl Tully at Still Water to sign on 4 hands. Aboard, open Crew in the pause menu for supper.',5,{time:1180,place:signOn,chapter:'oak.stone'})
function atCounter(world,p,i,port,kind){
 const d=district(world.atlas,world.atlas.ports.find(o=>o.id===port))
 const l=d.shops.find(l=>l.shop.kind===kind),c=l.shop.counters[0]
 // Keep clear of the partitions at the Narrows and the shelf at Ashen Spit.
 const x=c.x+(kind==='general'?.56:0)+(i%2?1:-1)*.54
 const q=shopPoint(l,x,c.z+1.9+Math.floor(i/2)*.94),a=d.world(q.x,q.z)
 const counter=shopPoint(l,c.x,c.z)
 stand(world,p,a.x,a.z,l.y,bearing(a,d.world(counter.x,counter.z)))
 p.tool='hands'
 p.district=port
}
function bank(world,p,i,point){
 atCounter(world,p,i,point.id==='ventures'?'elm':'crown','bank')
 Object.assign(p.goods,{goldBar:2,silverBar:2,coinPouch:1,pursePouch:1,captainPouch:1})
}
card('Fleet','bank','The left pan','Weigh two bars at High-Anchor. Open a pouch, use the strongbox or pay the fleet.',5,{chapter:'crown.keys',place:bank,time:620,gold:12.05})
function investments(world,p,i,point){
 bank(world,p,i,point)
 subscribe(p,'mill','silverBar',++world.w.serial)
 subscribe(p,'voyage','goldBar',++world.w.serial)
 p.bank.positions.mill.age=7*lakeDay-8
 p.bank.positions.voyage.age=lakeDay-16
}
card('Fleet','ventures','Rich or wet','Open Ventures at the bank. Collect the mill’s weekly share and see if the flour boat made it.',5,{chapter:'crown.keys',place:investments,time:620,gold:12.05})
function metals(world,p,i){
 atCounter(world,p,i,'ash','general')
 p.travel.pitch=-.12
 Object.assign(p.goods,{goldOre:3,silverOre:2,goldPiece:1,silverPiece:1,goldBar:1,silverBar:1})
}
card('Fleet','metals','What the fence pays','Compare the offers for ore, bars and old coins. Take half now at Ashen Spit or sail to a bank.',5,{chapter:'crown.keys',place:metals,time:620,gold:12.05})
function further(world,p,i){
 equip(p,BEST,'parade')
 for(const k of ['sword','cloak','staff','wand'])p.gear[k]=BEST
 p.worn.cloak='cloak';setRank(p,'combatMagic',100);setRank(p,'restoration',100)
 join(world,p,'tidecallers')
 for(const id of orders.tidecallers.quests){
  finish(world,p,jobById(id))
  credit(world,p,'tidecallers')
 }
 Object.assign(p.goods,{garnet:1,moosehide:1,silverOre:1})
 p.tool='sword';p.focus='wand';p.spell=i%2?'trail':'glint'
 const site=siteById.get('still-pool'),{x,z}=toWorld(site,i%2?1.6:-1.6,-4+Math.floor(i/2)*1.2)
 stand(world,p,x,z,Math.max(world.atlas.height(x,z),siteFloor(x,z,5)),i%2?-1.57:1.57)
}
card('Top of the ladder','further','Two spells further','Press / to cast light. Hold R to choose a spell. Try fire outside, away from people.',8,{chapter:'crown.keys',place:further,time:945})
function master(world,p,i){
 equip(p,BEST,'parade')
 for(const k of ['sword','axe','pick','shovel','cloak','staff','wand'])p.gear[k]=BEST
 p.worn.cloak='cloak'
 setRank(p,'combatMagic',10)
 for(const a of Object.values(forms))p.jobs.done[a.job]=1
 for(const h of Object.values(dens))if(h.gift)p.gifts[h.gift]={at:world.w.time}
 // A low bank just outside the Still Pool. From here the first two
 // can see each other's hands, with no wall or bystanders in the way.
 p.tool='hands'
 const {x,z}=poolPoint(-48+Math.floor(i/2)*1.6,i%2?-24:-29)
 stand(world,p,x,z,world.atlas.height(x,z),i%2?0:Math.PI)
}
card('Top of the ladder','master','Tier 15','Hold R or LB for spells. Scroll or tap RB to turn the page. Choose your focus, release and cast with / or hold RB.',10,{chapter:'crown.keys',place:master,gold:5000})
export function placePlayer(world,p,i,point){
 if(point.opening){
  if(point.month===1)dress(p,1,'fur')
  // The last turn of the film comes down the landing. Keep a late
  // arrival there once the skipper is past the end of the pier.
  const lead=i&&skipper(world,p)
  if(lead?.travel&&range(lead.travel,p.travel)<18)walkUp(world,p,lead)
  return
 }
 // Enough time for the first page and the other player's arrival.
 p.safe=world.w.time+20
 const fifth=point.chapter==='ash.nail',sixth=point.chapter==='mill.file'
 story(world,p,fifth?'white.stair':sixth?'pine.lock':point.chapter||'oak.stone')
 if(fifth||sixth)begin(world,p,point.chapter)
 p.gold=point.gold??80;Object.assign(p.goods,{food:8,bannock:3,salve:2})
 const direction=point.place(world,p,i,point)
 // A host must be able to open Games and invite the second helm. A late
 // arrival cannot extend the time or call off a fight already under way.
 if(!i&&[duel,wanted,quarrel].includes(point.place)){
  const {id,x,z}=p.ship
  world.w.fleet.holdFire={host:id,x,z,until:world.w.time+180}
 }
 if(i&&['powder','proof','millwright','further','brig','stalls'].includes(point.id)&&!p.mate)walkUp(world,p)
 giveTrophies(p)
 // Standalone outings keep a real story to return to. Until then the
 // first page explains the activity the crew actually chose.
 const outing=point.group==='Animals'||['blockade','quays','plank','brig','irontusk','redthroat','frostking'].includes(point.id)||
  [shallows,duel,wanted,petition,lanterns,pier,camp,iceYard,duty,treasure,signOn,bank,investments,metals,further,master,quarrel,company,town].includes(point.place)
 if(outing){
  const {id,title,line}=point
  let text=typeof direction==='string'?direction:line
  if(i&&id==='flock')text='Help your friend steer the six sheep through the gate. Stay behind the flock.'
  if(i&&id==='stalls')text='Board the barge at the plank. The skipper tends the sheep.'
  if(p.mate&&['stalls','brig'].includes(id))text='You are aboard. Take a station or ask the skipper for the wheel.'
  if(id==='apart')text=i%2?'Sail with The Lock. Your rival flies the colours of The Sedge-Barge.':'Sail with The Sedge-Barge. Your rival flies the colours of The Lock.'
  if(point.place===iceYard&&!p.travel?.aboard)text=p.district?'The crew has moved on. Join them from the crew list.':'Press E to ride the Timber Ice-Yacht. Look back to see the captain working the yard.'
  if(i&&id==='harbour-office')text='Wait by the stocks. Lift the pin if your friend is arrested.'
  p.jobs.outing={id,title,text,track:p.jobs.track,until:world.w.time+(id==='airship'?1800:120)}
 }
}
export function buildStart(point,people,emit){
 const world=new World(null,emit),{w}=world
 w.time=point.time??480
 if(!point.opening)w.shanty={phase:'after',at:w.time}
 w.yearStart=yearStartFor(w.time,point.month||7,point.day||9)
 checkIce(world)
 for(const [i,{key,name,look}] of people.entries()){
  const p=world.add(key,name)
  if(look)p.look=look
  placePlayer(world,p,i,point)
 }
 return world
}
