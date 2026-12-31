import {townPlaces} from '../shared/townRoom.js'
import {mineRoute,minerAt} from '../shared/mineWorks.js'
import {claimWall} from '../shared/resources.js'
import {bargain} from './factions.js'
import {beside} from './together.js'
import {castOff as fishingCast,duration as tripTime} from '../shared/fishingTrip.js'
import {enlist,fireBattery} from './shoreGun.js'
import {batch,townTools,extraWood,forestProduct,inRange,locked,localError,resourcesAt,specialists} from '../shared/industry.js'
import {reserveAt} from '../shared/reserves.js'
import {again,seams,seamAt,yieldOf} from '../shared/materials.js'
import {frozenFields} from '../shared/season.js'
import {iceState,bearingIce} from '../shared/ice.js'
import {workerKey,absent} from '../shared/citizens.js'
import {collect,feed} from './livestock.js'
import {manages} from '../shared/goods.js'
import {newStore,deliver as returnSacks,store,give,pay,exchange,unload,materials as resources} from './goods.js'
import {learned} from '../shared/workshop.js'
import {vehicle} from '../shared/transport.js'
import {restFloats} from '../shared/floatplane.js'
import {planeStages,planeStageOf,nextPlaneStage,planePaints,builtPlaneCost,launchSpot} from '../shared/planeCraft.js'
// The life of a town somebody founded. Nobody in it is a number: whoever works
// walks there, does it with their hands, and carries the result home. A task is
// told to everybody once, when it begins; the clock does the rest.
import {hush} from './homecoming.js'
import {footpaths} from './footpaths.js'
import {roleOf,spotsOf,logsOf,logRing} from '../shared/works.js'
import {stationsOf,stepOf,seatOf} from '../shared/rooms.js'
import {plans,distance,inside,size} from '../shared/rules.js'
import {nearbyGrove} from '../shared/grove.js'
import {treeStrikes,rockStrikes} from '../shared/woods.js'
import {doorway,at as placed} from '../shared/foundation.js'
import {homes} from '../shared/homes.js'
import {landings,linesOut,setRoute,cargoFor,canLoad,loadBarrow,castOff,tickLines} from './routes.js'
import {load,barrow,spare,madeAt,makeError,passing,priceOf,setPrice} from '../shared/routes.js'
import {wares,wareKeys} from '../shared/market.js'
import {berthOf,jettyBox,jettyEnd,jetty,isPier,stageFor,stagingSpot,watchFishing} from '../shared/works.js'
import {ownId,traders,duesOf} from '../shared/harbours.js'
import {specs,beamOf} from '../shared/navy.js'
import {maple,layOfLand,buildsOf,onSurface,DAY,reach,hours,span,partOf,grades,traits,wants,newcomer,census,nextSettlers,goalsOf,slotsOf,placeName,shoreFrom,soilAt,wornBy,lengthOf,whereIs,jobs} from '../shared/holds.js'
import {thanks} from '../shared/firstLight.js'
import {arrival,along,play,tagAction} from './kids.js'
import {consider,guardTown,tickCallers,landed,shoo,callOf} from './callers.js'
import {bearing} from '../shared/raids.js'
import {later as raidLater,raidAction,parley,sweep} from './raids.js'
import {tickBoat,beach} from './getaway.js'
import {barriers,touching} from '../shared/fending.js'
import {moored} from './flotilla.js'
import {needs,dress,blunt,turnOf,lifeAction,townEvent,log,fareOf,tellState} from './townLife.js'
import {edgeOf,keepOf,roomFor,storesOf} from '../shared/townLife.js'
const {min,max,hypot,sin,cos,floor,round,atan2,PI,random,abs}=Math
const r1=n=>round(n*10)/10,any=l=>l[floor(random()*l.length)]
// The path grid belongs to the fire. Taking it down must release the grid
// even if the lake stays open for months.
const minds=new WeakMap()
const mindOf=world=>{let m=minds.get(world);if(!m)minds.set(world,m=new WeakMap());return m}
const detail=(v,h)=>(v.hearths??={})[h.id]??={stock:newStore(),lines:{},board:{},folk:[],next:0,boat:null,ate:0,wear:{}}

// ---- Founding --------------------------------------------------------------
export function found(world,p,b){
 // A fire lit together is the first fire of everybody standing at it.
 for(const o of [p,...beside(world,p,60)])if(o.first&&o.first.s<2){
  if(o.first.s===0)o.first.owed=true
  Object.assign(o.first,{s:2,h:b.id})
 }
 const v=world.w.province,list=v.holds??=[],{name}=placeName(b.x,b.z,list.map(h=>h.name))
 const h={id:b.id,name,x:b.x,z:b.z,sideSign:true,grade:0,owner:p.id,with:[],born:round(world.w.time)};list.push(h)
 const d=detail(v,h);d.next=world.w.time+4;d.provisions=true
 world.emit({type:'hold',op:'found',hold:h,by:p.name});tellHolds(world);log(world,{h,d},p.name+' lit a fire here and called it '+name+'.','found');return h
}
const slim=({stock,kept,finished,provisions,waiting,ate,wear,burnt,later,stood,had,askedFor,matterAt,wedAt,occasions,arrivals,dawn,...d})=>({...d,lines:linesOut(d),worn:levels(wear)})
const levels=wear=>{const o={};for(const k in wear){const n=wornBy(wear[k]);if(n)o[k]=n}return o}
const whole=(world,h)=>({...slim(detail(world.w.province,h)),call:callOf(mindOf(world).get(h))})
export function tellHolds(world,only){
 const v=world.w.province;for(const h of v.holds||[])world.emit({type:'hold',op:'all',id:h.id,...whole(world,h),...(only?{only}:{})})
}
// For somebody who has just come: everything, once.
export const hearths=world=>Object.fromEntries((world.w.province.holds||[]).map(h=>[h.id,whole(world,h)]))
export const holdOf=(world,b)=>onSurface(b)?world.w.province.holds?.find(h=>distance(h,b)<reach):undefined
// Whether people who live here will put it up, rather than nobody in particular.
export const tended=(world,b)=>{const h=holdOf(world,b);return !!h&&!mindOf(world).get(h)?.refused.has('b'+b.id)}

function arrive(world,c,n,at){
 const {h,d}=c,{w}=world,names=[]
 for(let i=0;i<n;i++){const q=newcomer(++w.serial+(h.id*31),d.folk,wish(world,c));if(d.invite){q.t=d.invite;d.invite=''}q.c=round(w.time);q.x=r1(at.x+i*.8);q.z=r1(at.z+i*.5);q.at=w.time;q.a='idle';d.folk.push(q);c.dirty.add(q);c.start(q);names.push(q.n)}
 // The founding boat brings enough to get a garden or a fishery working.
 // A second wave, even after everybody moves away, cannot repeat the gift.
 let brought=0
 if(n&&d.provisions){
  delete d.provisions
  brought=max(0,min(2,n)*6-d.stock.food)
  if(brought){give(store(w,h),{food:brought});fareOf(d).in+=brought}
 }
 const small=n&&d.folk.length>n?along(world,c,d.folk.at(-1),at):null;if(small)names.push(small.n)
 if(names.length)log(world,c,names.slice(0,n).join(' and ')+(d.folk.length===n?' stepped ashore. They were the first.':arrival(d,'boat',[' came to stay.',' stepped off the boat with everything they owned.',' found room here.',' came ashore and let the boat go on.']))+(brought?' They brought '+brought+' rations.':''),'came')
 settle(world,c);return names
}

// ---- One town, as it is while the server runs ------------------------------
export function open(world,h){
 const mind=mindOf(world);let c=mind.get(h);if(c)return c
 const {w,atlas:chart}=world,v=w.province,d=detail(v,h),source=chart.source
 c={h,d,searches:0,claimed:new Set(),houses:new Map(),coming:new WeakMap(),minds:new Map(),dirty:new Set(),told:levels(d.wear),feet:footpaths(chart,v,{x:h.x,z:h.z,wear:d.wear}),builds:'',trees:null,shoreAt:new Map()}
 // Generators start afresh on opening a save. A carried load survives,
 // but nobody is still aboard a cage from the previous run.
 for(const t of v.mineRails||[])if(t.crew?.h===h.id){
  const lift=v.shafts?.find(l=>l.id===t.crew.lift)
  if(lift)delete lift.freight
  delete t.crew;delete t.freight
 }
 const now=()=>w.time
 c.census=()=>census(v,h,d.folk,d.stock,chart)
 c.near=()=>buildsOf(v,h,chart)
 c.set=(q,o)=>{delete q.p;delete q.f;delete q.cast;delete q.rations;Object.assign(q,o,{at:r1(now())});c.dirty.add(q)}
 c.pace=q=>q.kid?1:(traits[q.t].pace||1)*(.86+q.m/360)
 c.craft=q=>(traits[q.t].craft||1)*(.82+q.m/300)*edgeOf(d.edge??100)[2]*([1.35,1.15][h.grade]||1)*(1+.25*(q.j&&c.near().find(b=>b.id===q.j)?.level||0))
 c.count=k=>c.near().filter(b=>b.done&&(b.kind===k||b.as===k)).length
 // Approach a high door from the foot of its stairs. Coming at the
 // middle tread sideways can leave the walker underneath the floor.
 const door=(b,gap)=>b.kind==='room'?stepOf(b)||b:doorway(b,max(gap,(b.steps||0)*.32))
 // Just inside the door, for whoever lives or works there.
 const hall=b=>b.kind==='room'?stepOf(b)?.in:homes[b.kind]?.door?placed(b,0,homes[b.kind].d/2-homes[b.kind].wall-.55):null
 // Something new stands where they were going, or where they are.
 c.reroute=changed=>{
  for(const q of d.kids?.length?[...d.folk,...d.kids]:d.folk){
   const m=c.minds.get(q);if(!m||q.held||q.a==='sleep'||q.a==='skiff'||q.a==='aboard')continue
   const at=whereIs(q,now()),far=reach+30
   if(at.walking){
    let run=(now()-q.at)*q.v,x=at.x,z=at.z,ok=true;const p=q.p
    for(let k=2;k<p.length&&ok;k+=2){run-=hypot(p[k]-p[k-2],p[k+1]-p[k-1]);if(run>0)continue;ok=c.feet.clear(x,z,p[k],p[k+1]);x=p[k];z=p[k+1]}
    if(ok)continue
    const way=hypot(at.x-h.x,at.z-h.z)<far&&c.feet.way(at,{x:q.x,z:q.z});if(way){c.set(q,{a:q.a,p:way,rations:q.rations,v:q.v,x:way.at(-2),z:way.at(-1)});m.e=now()+lengthOf(way)/q.v;continue}
   }else if(!changed.some(b=>b.kind!=='room'&&inside(b,at,.4))||q.a!=='sit'&&c.feet.free(at.x,at.z))continue
   const from={x:at.x,z:at.z};Object.assign(q,from);c.rouse(q,(function*(){yield* c.go(q,from)})())
  }
 }
 // Walks somewhere. Gives back whether they got there.
 c.go=function*(q,to,{short=0,as='walk',v:speed=1.32,rations}={}){
  while(c.searches>1)yield now()+.1
  c.searches++
  const way=world.paths?yield* world.paths(c.feet,q,to,short):c.feet.way(q,to,short)
  if(!way){
   // Walled in on every side. Nobody is left to starve in there, but nobody is seen
   // to walk through a wall either: it is put right while no one is looking.
   if((q.shut=(q.shut||0)+1)>5&&![...world.active.values()].some(p=>p.travel&&distance(p.travel,q)<60)&&!(world.paths?yield* world.paths(c.feet,q,h,4):c.feet.way(q,h,4))){const s=c.feet.stand(h.x+3,h.z+3,6);if(s)c.set(q,{a:'idle',x:s.x,z:s.z});q.shut=0}
   yield now()+.6;return false
  }
  delete q.shut
  const L=lengthOf(way);if(L<.25){q.x=way.at(-2);q.z=way.at(-1);return true}
  const k=speed*c.pace(q)*(as==='walk'?1:.86)
  c.set(q,{a:as,p:way,rations,v:r1(k*10)/10,x:way.at(-2),z:way.at(-1)});yield now()+L/q.v
  return true
 }
 c.act=function*(q,a,secs,to){
  let f=q.f??0;if(typeof to==='number')f=to;else if(to)f=atan2(-(to.x-q.x),-(to.z-q.z))
  c.set(q,{a,f:round(f*100)/100});yield now()+secs
 }
 c.rest=function*(q,secs=6){yield* c.act(q,any(['gaze','idle','lean','idle']),secs*(.7+random()*.6),q.f??random()*6)}
 // Something said out loud, if there is anybody about to hear it.
 c.cry=(q,k)=>{const at=whereIs(q,now());if([...world.active.values()].some(p=>p.travel&&distance(p.travel,at)<55))world.emit({type:'hold',op:'cry',id:h.id,q:q.id,k})}
 const sound=(at,name)=>world.emit({type:'shoreHit',at:{x:at.x,y:at.y??chart.height(at.x,at.z),z:at.z},sound:name})
 // Where things are put down, and picked up again.
 c.depot=k=>{
  const store=c.near().filter(b=>b.done&&b.kind==='store').sort((a,b)=>distance(a,h)-distance(b,h))[0]
  if(store){const s=spotsOf(store);return {...s[k==='food'?2:k==='wood'||k==='log'?0:1],b:store}}
  const a=k==='food'?2.2:k==='wood'||k==='log'?-2.3:.4
  return {x:h.x+2.9*sin(a),z:h.z+2.9*cos(a),a:atan2(sin(a),cos(a))}
 }
 c.full=k=>d.stock[k]>=roomFor(k,storesOf(v,h))-.5
 const jitter=(p,r=.5)=>({x:p.x+(random()-.5)*r*2,z:p.z+(random()-.5)*r*2})
 c.bring=function*(q,as,k,goods){
  const at=c.depot(k),rations=goods.food
  if(!(yield* c.go(q,jitter(at,.45),{as,rations})))yield* c.go(q,h,{as,rations,short:3.5})
  yield* c.act(q,'lift',1.1,at.a??at)
  // What there is no room for stays on the ground, and they say so.
  const stores=storesOf(v,h);let full='';for(const [g,n] of Object.entries(goods)){const room=roomFor(g,stores)-d.stock[g];if(room<n)full=g;const got=goods[g]=max(0,min(n,floor(room)));give(store(w,h),{[g]:got})}
  if(full!==(d.full||'')){d.full=full;world.emit({type:'hold',op:'full',id:h.id,k:full})}
  if(goods.food){(d.table??={})[as==='crop'?'crop':'fish']=round(now());fareOf(d).in+=goods.food}
  c.dirty.add(q);world.emit({type:'hold',op:'brought',id:h.id,q:q.id,goods,x:r1(q.x),z:r1(q.z)})
 }
 // In by the door of a house, along what there is to do, and out.
 c.indoors=function*(q,b,list){
  const s=door(b,.75),within=hall(b);if(!within||!(yield* c.go(q,s))||!(yield* c.go(q,within,{v:1.15})))return false
  for(const [at,a,secs] of list){if(yield* c.go(q,at,{v:1.15}))yield* c.act(q,a,secs,at.to||at.a)}
  yield* c.go(q,s,{v:1.15});return true
 }
 // ---- Trades ----
 // The wood goes back from the houses for good. Further out it returns in two days.
 c.gone=n=>round(now()+(n.type==='tree'?distance(n,h)<42?1e7:4800:1800))
 // Physical loads stay with the worker across save, reassignment or a full
 // store. No second claim on the resource while the carrier walks home.
 const room=goods=>{
  const yards=storesOf(v,h)
  return Object.keys(goods).every(k=>d.stock[k]+goods[k]<=roomFor(k,yards))
 }
 const attended=()=>Array.from(world.active.values()).some(p=>manages(h,p))
 function* deliver(q){
  if(q.pit&&!attended()){yield* c.rest(q,12);return}
  const goods=q.haul
  if(!room(goods)){yield* c.rest(q,14);return}
  const as=goods.wood?'log':'stone',at=c.depot(as)
  if(!(yield* c.go(q,jitter(at,.45),{as}))&&!(yield* c.go(q,h,{as,short:3.5})))return
  yield* c.act(q,'lift',1.1,at.a??at)
  if(q.pit&&!attended()||!give(store(w,h),goods))return
  if(q.haulFrom!=null){
   const mine=v.builds.find(b=>b.id===q.haulFrom&&b.kind==='mine')
   if(mine)mine.lastLoad={at:round(now()),goods}
   delete q.haulFrom
  }
  delete q.pit;delete q.haul
  c.dirty.add(q)
  world.emit({type:'hold',op:'brought',id:h.id,q:q.id,goods,x:r1(q.x),z:r1(q.z)})
 }
 // Only one pick works a seam. A second hand tends the windlass.
 // The load belongs to the carrier once the cage is back up.
 function* cartRun(q,b){
  if(!attended()){yield* c.rest(q,12);return}
  const {track,lift,sample,why}=mineRoute(chart,v,b,world.earth)
  if(!track){b.cartStatus=why;yield* c.rest(q,18);return}
  const riding=()=>Object.values(world.people).some(p=>p.travel?.rung&&(p.travel.rung.id===track.id||p.travel.rung.id===lift.id))
  if(riding()){yield* c.rest(q,12);return}
  if(c.claimed.has(lift.id)||c.claimed.has(track.id)){
   if(yield* c.go(q,lift.top,{short:.75})){
    while(c.claimed.has(lift.id)&&q.j===b.id&&madeAt(b)==='cart'&&attended()&&!riding())yield* c.act(q,'lift',3,lift)
   }
   return
  }
  if(!room({[sample.ore]:1})){b.cartStatus='Store full';yield* c.rest(q,18);return}
  delete b.cartStatus
  const ready=()=>q.j===b.id&&b.done&&v.builds.includes(b)&&madeAt(b)==='cart'&&attended()&&!riding()&&
   v.mineRails?.includes(track)&&v.shafts?.includes(lift)&&room({[sample.ore]:1})
  const safe=()=>{
   const route=mineRoute(chart,v,b,world.earth)
   return route.track===track&&route.sample.pocket===sample.pocket
  }
  const crew={h:h.id,q:q.id,lift:lift.id,side:sample.side,reach:sample.reach}
  let check=0
  function* work(stage,duration){
   crew.stage=stage;crew.start=now();crew.duration=duration
   const end=now()+duration
   c.set(q,{a:stage==='pick'?'pick':'lift',f:atan2(q.x-lift.x,q.z-lift.z)})
   do{
    if(!ready())return false
    if(now()>=check){
     if(!safe())return false
     check=now()+1
    }
    // Both visitors see the same step back from the pick. Never
    // continue the swing through someone standing at the face.
    if(stage==='pick'){
     const at=minerAt(track,lift,now())
     if(!at)return false
     for(const p of world.active.values()){
      const r=p.travel
      if(!r||hypot(r.x-at.x+track.dx*at.step,r.y-at.y,r.z-at.z+track.dz*at.step)>1.1)continue
      if(crew.aside===undefined){
       const step=sample.at>1?-1:1
       const x=at.x+step*track.dx,z=at.z+step*track.dz
       crew.aside=now()
       crew.step=chart.solid(x,at.y+1,z)||abs(chart.floor(x,at.y,z)-at.y)>.2?0:step
      }
      if(!crew.wait||crew.wait<now()+.25)crew.wait=now()+1.2
     }
     if(crew.wait&&now()>crew.wait+.35){delete crew.wait;delete crew.aside}
    }
    yield min(end,now()+(stage==='pick'?.2:.5))
   }while(now()<end)
   return ready()
  }
  function* haul(part,to,speed,loaded){
   const from=part.at,duration=max(.25,abs(to-from)/speed)
   const job=part.freight={from,to,start:now(),duration,loaded}
   if(!(yield* work(part===lift?'cage':'cart',duration))||part.freight!==job)return false
   part.at=to;delete part.freight
   return true
  }
  c.claimed.add(lift.id);c.claimed.add(track.id)
  try{
   if(!(yield* c.go(q,lift.top,{short:1.4}))||!ready())return
   if(lift.at!==lift.y1&&!(yield* haul(lift,lift.y1,5,false)))return
   if(track.at&&!(yield* haul(track,0,7,false)))return
   track.crew=crew
   if(!(yield* haul(lift,lift.y0,5,false)))return
   const walk=max(.25,hypot(track.x-lift.x,track.z-lift.z)/1.45)
   if(!(yield* work('out',walk)))return
   if(!(yield* haul(track,sample.at,7,false)))return
   if(!(yield* work('pick',12)))return
   if(!(yield* haul(track,0,7,true)))return
   if(!(yield* work('back',walk)))return
   if(!(yield* haul(lift,lift.y1,5,true)))return
   if(!safe()||!claimWall(world.earth,sample))return
   q.haul={[sample.ore]:1}
   q.pit=true;q.haulFrom=b.id
  }finally{
   delete track.crew;delete track.freight;delete lift.freight;c.claimed.delete(lift.id);c.claimed.delete(track.id)
  }
  yield* deliver(q)
 }
 const untreadable=new Map()
 const standing=(kind,at,far=78,target='')=>{
  c.trees??=nearbyGrove(source,h.x,h.z,reach-8).filter(n=>n.radius>.09)
  let best=null,score=1e9
  const yards=target&&kind==='rock'?storesOf(v,h):0
  for(const n of c.trees){
   if((n.type==='tree')!==(kind==='tree')||v.felled[n.id]||c.claimed.has(n.id)||d.tapped?.[n.id])continue
   const e=distance(n,at);if(e>far||untreadable.get(n.id)>now()||reserveAt(n.x,n.z))continue
   let weight=0
   if(target){
    if(!inRange(n,at,h))continue
    const k=kind==='tree'?forestProduct(n):seamAt(v,n,now())
    if(kind==='tree'){
     if(k!==target)continue
    }else{
     const key=k||'ore'
     if(target!=='rich'&&target!==key)continue
     const amount=k?yieldOf(n,k):3
     if(d.stock[key]+amount>roomFor(key,yards))continue
     if(k&&target==='rich')weight=100+min(30,wares[k].base/30)
     if(k&&amount>seams[k].gives)weight+=25
    }
   }
   // The big one by somebody's door is left alone.
   const s=e-weight+random()*7-(kind==='tree'?n.radius*9:0)+(c.kept?.has(n.id)?400:0);if(s<score){score=s;best=n}
  }
  return best
 }
 c.fell=function*(q,n){
  if(d.tapped?.[n.id]||c.claimed.has(n.id)||reserveAt(n.x,n.z))return false
  c.claimed.add(n.id)
  try{
   if(!(yield* c.go(q,n,{short:n.radius+.85}))||v.felled[n.id]){if(!v.felled[n.id])untreadable.set(n.id,now()+180);return false}
   const hits=max(1,treeStrikes(n)-(v.damage[n.id]||0))
   for(let i=0;i<hits;i++){if(i===hits-1&&random()<.7)c.cry(q,'timber');yield* c.act(q,'chop',1.55*2/c.craft(q),n);if(v.felled[n.id])return false;v.damage[n.id]=(v.damage[n.id]||0)+1;if(i<hits-1)sound(n,'chop')}
   delete v.damage[n.id];v.felled[n.id]=c.gone(n);c.feet.forget(n.x,n.z,3);blunt(c,.75)
   // It comes down away from whoever was cutting, and never on a roof.
   let dx=n.x-q.x,dz=n.z-q.z,L=hypot(dx,dz)||1;dx/=L;dz/=L
   for(let i=0;i<8&&v.builds.some(b=>inside(b,{x:n.x+dx*3.5,z:n.z+dz*3.5},1.6));i++){const a=PI/4,x=dx*cos(a)-dz*sin(a);dz=dx*sin(a)+dz*cos(a);dx=x}
   const x=n.x+2.35*dx,z=n.z+2.35*dz
   v.logs[n.id]={id:n.id,at:now(),dx,dz,x,y:max(0,chart.height(x,z)),z,hits:0,wood:6,...extraWood(n),mine:q.id};sound(n,'fall')
   yield* c.act(q,'gaze',3.4,{x,z});yield* c.go(q,{x,z},{short:1.1})
   for(let i=0;i<2;i++){yield* c.act(q,'chop',3.1/c.craft(q),{x,z});if(!v.logs[n.id])return true;v.logs[n.id].hits++;sound({x,z},i?'split':'chop')}
   delete v.logs[n.id]
   q.haul={wood:round(6*(traits[q.t].load||1)),...extraWood(n)};yield* deliver(q);return true
  }finally{c.claimed.delete(n.id)}
 }
 // A trunk somebody left lying is work already half done.
 c.stray=()=>Object.values(v.logs).find(l=>distance(l,h)<reach-6&&!c.claimed.has(l.id)&&now()-l.at>50)
 c.split=function*(q,l){
  c.claimed.add(l.id)
  try{
   if(!(yield* c.go(q,l,{short:1.1})))return
   for(let i=l.hits;i<2;i++){yield* c.act(q,'chop',3.1/c.craft(q),l);if(!v.logs[l.id])return;l.hits++;sound(l,i?'split':'chop')}
   delete v.logs[l.id];q.haul={wood:l.wood,...l.gum&&{gum:l.gum},...l.maple&&{maple:l.maple}};yield* deliver(q)
  }finally{c.claimed.delete(l.id)}
 }
 c.break=function*(q,n,mine=null){
  if(c.claimed.has(n.id)||reserveAt(n.x,n.z))return false
  c.claimed.add(n.id)
  try{
   if(!(yield* c.go(q,n,{short:n.radius+.8}))){untreadable.set(n.id,now()+180);return false}
   if(v.felled[n.id])return false
   const hits=max(2,rockStrikes(n))
   for(let i=0;i<hits;i++){yield* c.act(q,'pick',2.3*2/c.craft(q),n);if(v.felled[n.id])return false;if(i<hits-1)sound(n,'metal')}
   const seam=seamAt(v,n,now())
   const output=mine?seam?{[seam]:yieldOf(n,seam)}:{ore:3}:{stone:round(3*(traits[q.t].load||1)),ore:random()<.7?1:0}
   if(!mine&&seam)output[seam]=yieldOf(n,seam)
   if(mine&&(!room(output)||!['rich',seam||'ore'].includes(madeAt(mine))||q.j!==mine.id||!v.builds.includes(mine)))return false
   if(seam)(v.picked??={})['r'+n.id]=round(now()+again)
   delete v.damage[n.id];v.felled[n.id]=c.gone(n);c.feet.forget(n.x,n.z,3);sound(n,'shatter');blunt(c,1.1)
   q.haul=output
   if(mine)q.haulFrom=mine.id
   yield* c.act(q,'lift',1.6,n)
   yield* deliver(q);return true
  }finally{c.claimed.delete(n.id)}
 }
 c.kept=new Set();c.refused=new Set()
 // Somewhere dry with water in front of it.
 c.bank=(at,k=0)=>{
  const key=at.id+'/'+k;if(c.shoreAt.has(key))return c.shoreAt.get(key)
  let found=null
  // The end of a pier is better than any bank.
  const deck=c.near().filter(b=>b.done&&b.kind==='deck'&&!b.joinery&&chart.height(b.x,b.z)<-.7&&distance(b,at)<34).sort((a,b)=>chart.height(a.x,a.z)-chart.height(b.x,b.z))[k>>1]
  if(deck){for(let i=0;i<8&&!found;i++){const a=i*PI/4+.4;if(chart.height(deck.x+4*sin(a),deck.z+4*cos(a))<-.6&&!c.near().some(b=>b.kind==='deck'&&inside(b,{x:deck.x+2.4*sin(a),z:deck.z+2.4*cos(a)})))found={x:deck.x+(k%2?.8:-.6)*cos(a)+.7*sin(a),z:deck.z-(k%2?.8:-.6)*sin(a)+.7*cos(a),a:atan2(-sin(a),-cos(a))}}}
  // Failing that, a clean bit of shore: nobody casts a line into cattails.
  const land=(chart.source||chart).country,reedy=(x,z)=>{const m=land?.mix?.(x,z);return m?m[1]+m[3]+m[4]+m[2]*.5:0}
  let second=null,poor=1e9
  for(let r=4;r<34&&!found;r+=1.5)for(let i=0;i<20&&!found;i++){
   const a=(i*.618+k*.31)*2*PI,x=at.x+r*sin(a),z=at.z+r*cos(a),y=chart.height(x,z);if(y<.02||y>.9||!c.feet.open(x,z))continue
   for(let j=0;j<8;j++){const b=j*PI/4,u=x+3.2*sin(b),v=z+3.2*cos(b);if(chart.height(u,v)<-.45&&chart.water(u,v)){
    const spot={x,z,a:atan2(-sin(b),-cos(b))},wet=max(reedy(x,z),reedy(u,v)),cost=wet*40+r;if(wet<.12)found=spot;else if(cost<poor){poor=cost;second=spot}break}}
  }
  found||=second
  c.shoreAt.set(key,found);return found
 }
 // The same trades in a house of one's own design, at whatever was put in it.
 const inside_={
  cook:(q,s)=>s.flatMap((p,i)=>[[p,i?'tend':'stir',i?10:17]]),smith:(q,s)=>[[any(s),'hammer',18],[any(s),'tend',7]],keeper:(q,s)=>[[any(s),'sweep',12],[any(s),'tend',9]],
  carpenter:(q,s)=>[[s[0],any(['saw','hammer']),17],[s[0],'tally',5]],fisher:(q,s)=>[[any(s),'mend',12]]
 }
 // What there is to do in the plans that come whole: where to stand, at what.
 const fixtures={smithy:[[-.4,1.15,-1.23,1.19,'hammer',12],[-.42,-.7,-1.7,-.8,'tend',4]],tavern:[[.3,.1,0,-2,'sweep',12],[1.3,-1.02,1.3,-1.65,'tend',10]],watchtower:[[.5,-.3,1.2,-.3,'tally',9]]}
 const chores=b=>(fixtures[b.kind]||[]).map(([u,v_,x,z,a,secs])=>[{...placed(b,u,v_),to:placed(b,x,z)},a,secs])
 function* processBatch(q,b){
  const mode=madeAt(b),r=batch(b.kind,mode)
  if(!r||locked(w.workshop,r)){yield* c.rest(q,12);return}
  const [,,,cost,k,n]=r,goods={[k]:n},spots=spotsOf(b)
  const ready=()=>room(goods)&&Object.entries(cost).every(([key,m])=>spare(d,key,d.folk.length)>=m)
  if(!ready()){yield* c.rest(q,9);return}
  const wood=b.kind==='woodyard'||b.kind==='sawpit',fish=b.kind==='smokeShed'
  if(!(yield* c.go(q,spots[0])))return
  yield* c.act(q,wood?'chop':'tend',8/c.craft(q),spots[0].a)
  if(!(yield* c.go(q,spots[1])))return
  yield* c.act(q,wood?'saw':fish?'tend':'hammer',14/c.craft(q),spots[1].a)
  // Settle only at completion. A player or another workshop can use
  // the inputs during the animation, or change the order entirely.
  if(q.j!==b.id||!v.builds.includes(b)||!b.done||madeAt(b)!==mode||!ready())return
  if(!exchange(store(w,h),cost,goods))return
  if(!fish)sound(b,wood?'wood':'metal')
  world.emit({type:'hold',op:'brought',id:h.id,q:q.id,goods,x:r1(q.x),z:r1(q.z)})
 }
 function* landFish(q,b,a){
   yield* c.act(q,'lift',1.4,a)
   if(b.kind==='room'){if(random()<.5)yield* c.indoors(q,b,inside_.fisher(q,stationsOf(b)))}
   else{
    const rack=spotsOf(b)[1];yield* c.go(q,jitter(rack,.16),{as:'fish'});yield* c.act(q,'tend',4,rack.a)
    if(random()<.45){const m=spotsOf(b)[0];yield* c.go(q,m);yield* c.act(q,'mend',9,m.a)}
   }
   if(madeAt(b)==='fish')yield* c.bring(q,'fish','fish',{fish:2})
   else yield* c.bring(q,'fish','food',{food:round(3*(traits[q.t].fish||1))})
 }
 const trades={
  sawyer:processBatch,smoker:processBatch,
  *herder(q,b){
   if(!b.herd){yield* helping(q);return}
   const s=spotsOf(b)[0]
   if(!(yield* c.go(q,s,{as:'hay'}))){yield* c.rest(q,8);return}
   yield* c.act(q,'tend',12,s.a)
   feed(w,h,b)
   yield* c.act(q,'sweep',16,s.a)
   yield* c.go(q,c.depot('food'),{as:'fish'})
   yield* c.rest(q,24)
  },
  // Whoever has a proper bench builds first and makes chairs afterwards.
  *carpenter(q,b){
   const plain=c.near().find(b=>b.up&&!c.refused.has('b'+b.id));if(plain){yield* finish(q,plain);return}
   const site=c.near().find(b=>!b.done&&!c.refused.has('b'+b.id)&&afford(b)&&(b.total-b.count)>(c.coming.get(b)||0));if(site){yield* build(q,site,2);return}
   yield* c.indoors(q,b,inside_.carpenter(q,stationsOf(b)));if(d.stock.wood>30&&random()<.6){exchange(store(w,h),{wood:2},{gold:2});yield* c.rest(q,5)}
  },
  *miner(q,b){
   const mode=madeAt(b)
   if(mode==='cart'){yield* cartRun(q,b);return}
   const n=mode!=='rich'&&!room({[mode]:seams[mode]?.gives||3})?null:standing('rock',b,72,mode)
   if(n)yield* c.break(q,n,b)
   else{const s=spotsOf(b)[1];yield* c.go(q,s);yield* c.act(q,'lean',15,s.a)}
  },
  *woodcutter(q,b){
   if(batch(b.kind,madeAt(b))){yield* processBatch(q,b);return}
   if(['maple','gum'].includes(madeAt(b))){
    const n=standing('tree',b,72,madeAt(b))
    if(n&&room({wood:round(6*(traits[q.t].load||1)),...extraWood(n)}))yield* c.fell(q,n)
    else yield* c.rest(q,15)
    return
   }
   if(madeAt(b)==='sugar'){
    if(c.full('sugar')){yield* c.rest(q,10);return}
    const trees=nearbyGrove(source,b.x,b.z,72).filter(n=>maple(n)&&!reserveAt(n.x,n.z)&&!v.felled[n.id]&&!c.claimed.has(n.id))
    if(!trees.length){yield* c.rest(q,10);return}
    const n=trees.sort((a,z)=>distance(a,q)-distance(z,q))[0]
    c.claimed.add(n.id)
    try{
     if(!(yield* c.go(q,n,{short:n.radius+.85}))||v.felled[n.id]){yield* c.rest(q,6);return}
     yield* c.act(q,'tend',12,n)
     if(v.felled[n.id])return
     ;(d.tapped??={})[n.id]=true
     yield* c.bring(q,'sack','sugar',{sugar:2})
    }finally{c.claimed.delete(n.id)}
    return
   }
   if(c.full('wood')){yield* helping(q);return}const l=c.stray();if(l){yield* c.split(q,l);return}const n=standing('tree',b);if(!n){yield* c.go(q,spotsOf(b)[1]);yield* c.act(q,'saw',20,0);return}yield* c.fell(q,n)},
  *mason(q,b){if(c.full('stone')&&c.full('ore')){yield* helping(q);return}const n=standing('rock',b,100);if(!n){const s=spotsOf(b)[0];yield* c.go(q,s);yield* c.act(q,'hammer',22,s.a);if(random()<.5)yield* c.bring(q,'stone','stone',{stone:1});return}yield* c.break(q,n)},
  *fisher(q,b,k){
   // The first thing they do in a new place is lay two boards out over the reeds.
   if(b.kind==='fishery'&&b.stage===undefined){
    const s=stageFor(b,chart,(x,z)=>c.feet.open(x,z)&&!v.builds.some(o=>o!==b&&inside(o,{x,z},1)))
    // Not written down until it is built: whoever is called away begins again.
    if(!s)b.stage=null
    else{yield* c.go(q,{x:s[0]-.9*sin(s[2]),z:s[1]-.9*cos(s[2])});yield* c.act(q,'hammer',9,atan2(-sin(s[2]),-cos(s[2])));b.stage||=s;c.feet.forget(s[0]+sin(s[2])*s[3]/2,s[1]+cos(s[2])*s[3]/2,s[3]/2+3)}
   }
   const s=b.stage?stagingSpot(b.stage,k):c.bank(b,k);if(!s){yield* c.rest(q,14);return}
   if(!(yield* c.go(q,s))){yield* c.rest(q,8);return}
   // Keep one line on the stage. Every other catch the first hand
   // takes the skiff, if the water beyond the stage is clear.
   const launch=b.stage&&!k&&!d.folk.some(o=>o.cast?.stage===b.id)&&!frozenFields(w)&&(q.offshore=!q.offshore)
   // Check the physical buildings, including the part of a pier that
   // projects over water. Room jobs are already inside the deck footprint.
   let cast
   if(launch){
    const close=v.builds.filter(o=>o!==b&&distance(o,s)<(o.jetty||0)+44)
    const docks=close.filter(o=>o.jetty).map(jettyBox)
    cast=fishingCast(b.stage,chart,(x,z)=>!close.some(o=>inside(o,{x,z},.25))&&
     !docks.some(o=>x>o.x0&&x<o.x1&&z>o.z0&&z<o.z1))
   }
   if(cast){
    cast.stage=b.id
    c.set(q,{a:'skiff',cast})
    yield now()+tripTime
    if(q.j!==b.id||!v.builds.includes(b))return
   }else yield* c.act(q,'angle',(20+random()*12)/c.craft(q),s.a)
   yield* landFish(q,b,s.a)
  },
  *grower(q,b){
   if(frozenFields(w)){
    if(b.crop?.at)b.crop.pause??=now()
    yield* c.rest(q,24)
    return
   }
   if(b.crop?.pause){b.crop.at+=now()-b.crop.pause;delete b.crop.pause}
   const [w0,d0]=size(b),spot=()=>({x:b.x+(random()-.5)*(w0-2),z:b.z+(random()-.5)*(d0-2)}),soil=soilAt(chart,b.x,b.z).yield,crop=b.crop
   if(!crop||!crop.at){
    for(let i=0;i<4;i++){yield* c.go(q,spot());yield* c.act(q,'hoe',6/c.craft(q),random()*6)}
    for(let i=0;i<3;i++){yield* c.go(q,spot());yield* c.act(q,'sow',5,random()*6)}
    b.crop={at:round(now()),of:round(330/((traits[q.t].grow||1)*(.6+.4*soil)))};return
   }
   if(now()-crop.at<crop.of){yield* c.go(q,spot());yield* c.act(q,any(['hoe','tend','tend']),9,random()*6);if(random()<.4)yield* c.rest(q,9);return}
   for(let i=0;i<3;i++){yield* c.go(q,spot());yield* c.act(q,'reap',7/c.craft(q),random()*6)}
   blunt(c,.6)
   const k=madeAt(b);b.crop={at:0};yield* c.bring(q,'crop',k,{[k]:max(4,round(11*soil))})
  },
  *cook(q,b){
   // No wood, no bread.
   if(d.stock.wood<1){yield* c.go(q,c.depot('wood'));yield* c.act(q,'lean',14);return}
   (d.table??={}).bread=round(now())
   if(b.kind==='room'){yield* c.indoors(q,b,inside_.cook(q,stationsOf(b)));yield* c.rest(q,4);return}const s=spotsOf(b);yield* c.go(q,s[0]);yield* c.act(q,'stir',16,s[0].a);yield* c.go(q,s[1]);yield* c.act(q,'tend',12,s[1].a);if(random()<.3){const at=c.depot('food');yield* c.go(q,at);yield* c.act(q,'lift',1.2,at.a);yield* c.go(q,s[0],{as:'sack'})}},
  // Out along the jetty with a barrow, as often as it takes; then one of them casts off.
  *bargeman(q,b,k){
   const l=d.lines[b.id],mates=d.folk.filter(o=>o.j===b.id).length,mine=mates<2||(l?.n||0)%2===k
   const idle=function*(){const e=jettyEnd(b,(k?2.6:-2.2)+random(),1);if(random()<.5){yield* c.go(q,e);yield* c.act(q,any(['gaze','mend','lean']),12,e.a)}else{const s=any(spotsOf(b));yield* c.go(q,s);yield* c.act(q,s.act,13,s.a)}}
   if(!l?.to||l.at||l.stop){yield* idle();return}
   const kind=cargoFor(world,c,l),on=l.load?.n||0
   if(on+(l.busy||0)<load&&canLoad(world,c,l,kind)){
    l.busy=(l.busy||0)+barrow
    try{
     const at=c.depot(kind)
     if(!(yield* c.go(q,jitter(at,.45),{as:'cart',v:1.4}))){yield* c.rest(q,5);return}
     yield* c.act(q,'lift',1.3,at.a)
     if(!canLoad(world,c,l,kind)||d.lines[b.id]!==l)return
     const e=jettyEnd(b,-1.4+random()*3,.75)
     if(!(yield* c.go(q,e,{as:'cart'})))return
     yield* c.act(q,'lift',1.4,e.a)
     if(q.j===b.id&&loadBarrow(world,c,b,l,kind))sound(e,'wood')
    }finally{l.busy=max(0,l.busy-barrow)}
    return
   }
   if(l.busy||!mine||on&&on<load&&now()-l.last<45||!on&&l.send!=='none'&&l.bring!=='folk'){yield* idle();return}
   const e=jettyEnd(b,.4,.6);if(!(yield* c.go(q,e))){yield* c.rest(q,5);return}
   yield* c.act(q,'lift',2,e.a)
   if(!castOff(world,c,b,l,q)){yield* idle();return}
   sound(e,'wood');c.set(q,{a:'aboard'})
   while(l.at)yield now()+1
   if(d.lines[b.id]!==l){q.x=r1(h.x+2);q.z=r1(h.z+2);return}
   const at=jettyEnd(b,.4,.9);q.x=r1(at.x);q.z=r1(at.z);yield* c.act(q,'lift',2,at.a);yield* c.go(q,c.depot('stone'),{as:'stone'})
  },
  // Walks the planks, looks at the weather, and writes down whoever ties up.
  *harbourmaster(q,b){
   const s=spotsOf(b),e=(u,back)=>jettyEnd(b,u,back),t=random(),in_=d.boat?.ok&&d.boat.quay&&now()<d.boat.in+d.boat.stay-6
   if(in_){const p=e(2.4,1);if(yield* c.go(q,p,{v:1.6}))yield* c.act(q,'tally',min(16,d.boat.in+d.boat.stay-now()),p.a);return}
   if(lying(world,b)&&t<.4){const p=e(-8+random()*13,.8);if(yield* c.go(q,p))yield* c.act(q,any(['mend','hammer','lean','gaze']),14,p.a);return}
   if(t<.66){const p=e(any([-9.6,-5,4,10.8]),.9);if(yield* c.go(q,p))yield* c.act(q,any(['gaze','gaze','lean']),14,p.a);return}
   const k=any(s);if(yield* c.go(q,k))yield* c.act(q,k.act,15,k.a);else yield* c.rest(q,8)
  },
  *trader(q,b){const s=spotsOf(b)[0];yield* c.go(q,s);yield* c.act(q,'tally',24,s.a);if(random()<.35){const at=c.depot('stone');yield* c.go(q,at);yield* c.act(q,'tally',7,at.a);yield* c.go(q,s,{as:'stone'})}},
  *keeper(q,b){(d.table??={}).ale=round(now());yield* c.indoors(q,b,b.kind==='room'?inside_.keeper(q,stationsOf(b)):chores(b));const s=door(b,1);yield* c.go(q,s);yield* c.act(q,'sweep',14,atan2(b.x-s.x,b.z-s.z));yield* c.rest(q,8)},
  *smith(q,b){
   if(b.kind==='smelter'){yield* processBatch(q,b);return}
   if(yield* c.indoors(q,b,b.kind==='room'?inside_.smith(q,stationsOf(b)):chores(b)));else{const s=doorway(b,.9);yield* c.go(q,s);yield* c.act(q,'hammer',18,b)}
   if(madeAt(b)==='tools'&&spare(d,'ore')&&spare(d,'wood')&&!c.full('tools')){
    yield* c.act(q,'hammer',b.kind==='room'?10:5,b)
    if(spare(d,'wood')&&spare(d,'ore')&&exchange(store(w,h),townTools.cost,{[townTools.key]:townTools.n})){
     yield* c.rest(q,6);return
    }
   }
   // Edges first. What is left over is hinges, and hinges sell.
   if((d.edge??100)<88&&pay(store(w,h),{ore:1,wood:1})){d.edge=min(100,(d.edge??100)+14)}else if(d.stock.ore>keepOf(d,'ore')&&d.stock.wood>10&&random()<.4){exchange(store(w,h),{ore:1},{gold:2})}
   yield* c.rest(q,5)},
  *militia(q,b,k){
   const at=spotsOf(b)[k%2]
   if(yield* c.go(q,at))yield* c.act(q,'gaze',12,at.a)
   else yield* c.rest(q,3)
  },
  *guard(q,b,k){const a=random()*2*PI,r=18+random()*34,to={x:h.x+r*sin(a),z:h.z+r*cos(a)};if(yield* c.go(q,to,{short:2}))yield* c.act(q,'gaze',8,atan2(-(q.x-h.x),-(q.z-h.z)));if(random()<.4){if(random()<.5&&(yield* c.indoors(q,b,chores(b))))return;yield* c.go(q,doorway(b,1.1));yield* c.act(q,'lean',9,b)}}
 }
 // Whoever has no yard of their own lends a hand: first with what is being built.
 function* helping(q){
  const site=c.near().find(b=>!b.done&&(b.total-b.count)>(c.coming.get(b)||0)&&!c.refused.has('b'+b.id)&&afford(b))
  if(site){yield* build(q,site);return}
  const plain=c.near().find(b=>b.up&&!c.refused.has('b'+b.id));if(plain){yield* finish(q,plain);return}
  const l=c.stray();if(l){yield* c.split(q,l);return}
  if(d.stock.wood<40||random()<.35){const n=standing('tree',h);if(n&&!c.refused.has(n.id)){yield* c.fell(q,n);return}}
  if(d.stock.stone<30){const n=standing('rock',h,90);if(n){yield* c.break(q,n);return}}
  if(d.stock.food<d.folk.length*2){const s=c.bank(h,q.id%4);if(s&&(yield* c.go(q,s))){yield* c.act(q,'angle',26,s.a);yield* c.bring(q,'fish','food',{food:2});return}}
  yield* leisure(q)
 }
 const afford=b=>b.kind!=='room'&&Object.entries(b.cost||plans[b.kind].cost).some(([k,n])=>(b.paid[k]||0)<n&&d.stock[k]>0)
 function* build(q,b,skill=1){
  const cost=b.cost||plans[b.kind].cost,k=Object.keys(cost).find(k=>(b.paid[k]||0)<cost[k]&&d.stock[k]>0);if(!k)return
  const n=min(round(4*(traits[q.t].load||1)),b.total-b.count-(c.coming.get(b)||0));if(n<1)return
  c.coming.set(b,(c.coming.get(b)||0)+n)
  try{
   const at=c.depot(k);if(yield* c.go(q,jitter(at,.5)))yield* c.act(q,'lift',1,at.a)
   const [sx,sz]=size(b),r=hypot(sx,sz)/2;if(!(yield* c.go(q,b,{short:r+.5,as:k==='wood'?'plank':'sack'}))){c.refused.add('b'+b.id);return}
   for(let i=0;i<n&&!b.done;i++){yield* c.act(q,'hammer',1.5/c.craft(q)/skill,b);if(b.done||!world.w.province.builds.includes(b))break;if(!world.work(b,null,q))break;if(b.done)c.cry(q,'built');if(i%2===0)sound(b,'wood')}
  }finally{c.coming.set(b,max(0,(c.coming.get(b)||0)-n))}
 }
 function* finish(q,b){
  const [sx,sz]=size(b);if(!(yield* c.go(q,c.depot('wood'))))return;yield* c.act(q,'lift',1)
  if(!(yield* c.go(q,b,{short:hypot(sx,sz)/2+.45,as:'plank'}))){c.refused.add('b'+b.id);return}
  for(let i=0;i<7&&b.up;i++){yield* c.act(q,'hammer',1.5/c.craft(q),b);dress(world,c,b);if(i%2===0)sound(b,'wood')}
 }
 // Round the fire, further out as there are more of them, and not in the tent.
 const circle=(q,r)=>{const i=max(0,d.folk.indexOf(q)),R=r+floor(i/9)*1.15;let a=i*2.399+.5,x,z;for(let k=0;k<14;k++,a+=.45){x=h.x+R*sin(a);z=h.z+R*cos(a);if(c.feet.free(x,z))break}return {x,z,a}}
 // A place on one of the logs, for a tired pair of legs.
 const seat=q=>{const i=max(0,d.folk.indexOf(q)),log=logsOf(c.near().find(b=>b.id===h.id))[i%5],a=log+(floor(i/5)%3-1)*.17,R=logRing-.06;return {x:h.x+R*sin(a),z:h.z+R*cos(a),a:log}}
 function* sit(q,secs){const s=seat(q);if(!(yield* c.go(q,s,{short:.9})))return;q.x=r1(s.x);q.z=r1(s.z);yield* c.act(q,'sit',secs,s.a)}
 function* leisure(q){
  const t=random(),well=c.near().find(b=>b.done&&b.kind==='well')
  if(t<.3){
   const out=q.id%4<2&&c.near().find(b=>b.stage)
   const s=(out&&watchFishing(out.stage,d.folk))||c.bank(h,q.id%4)
   if(s&&(yield* c.go(q,s))){yield* c.act(q,'gaze',14,s.a);return}
  }
  if(t<.5&&well){const s=any(spotsOf(well));yield* c.go(q,s);yield* c.act(q,s.act==='chat'?any(['chat','hear']):s.act,12,s.a);return}
  const s=circle(q,1.75);yield* c.go(q,s);yield* c.act(q,any(['warm','chat','hear','idle']),13,h)
 }
 function* evening(q){
  // A wedding: everybody at the fire, and nobody sitting down for long.
  if(d.feast>now()){
   const i=d.folk.indexOf(q),two=q.wed&&d.feast-now()>0&&now()-(d.wedAt||0)<DAY*.3&&[q.id,q.wed].includes(d.folk.find(o=>o.wed&&o.id===Math.min(o.id,o.wed))?.id),s=two?{x:h.x+(q.id<q.wed?-.55:.55)+1.6*sin(.2),z:h.z+1.75,a:0}:circle(q,2.05+(i%3)*.5)
   yield* c.go(q,s,{as:'walk'});yield* c.act(q,q.t==='singer'?'lute':two?any(['dance','dance','chat']):any(['dance','dance','clap','dance','clap']),16+random()*14,two?any([h,0]):h);return
  }
  const bed=q.h&&c.near().find(b=>b.id===q.h&&b.done)
  if(bed&&(bed.kind==='room'||span(now())>=hours.rest+75)){
   const s=door(bed,.75),in_=hall(bed),sitAt=bed.kind==='room'?seatOf(bed,q):null
   const atHome=bed.bays?bed.bays.some(a=>inside(a,q,0)):inside(bed,q,0)
   if(!atHome){
    if(!(yield* c.go(q,s,{as:'home',short:.6})))yield* c.go(q,bed,{short:4})
    if(in_&&distance(q,s)<1.6)yield* c.go(q,in_,{as:'home',v:1.15})
   }
   const left=max(4,min(45,hours.bed-span(now())))
   if(sitAt){
    if(sitAt.stand)yield* c.go(q,sitAt.stand,{as:'home',short:.5,v:1.15})
    q.x=r1(sitAt.x);q.z=r1(sitAt.z);q.in=bed.id
    yield* c.act(q,'sit',left,sitAt.a)
   }else{
    q.in=bed.id
    yield* c.act(q,'sit',left,bed)
   }
   return
  }
  const seats=c.near().filter(b=>b.done&&b.kind==='table').flatMap(spotsOf),i=d.folk.indexOf(q),inn=c.near().find(b=>b.done&&(b.kind==='tavern'||b.as==='tavern'))
  if(inn&&i%3===1){yield* c.go(q,door(inn,.8));const in_=hall(inn);if(in_)yield* c.go(q,in_);c.set(q,{a:'sleep',in:inn.id});yield now()+50;delete q.in;return}
  if(i<seats.length&&random()<.55){const s=seats[i];if(yield* c.go(q,s,{short:.7})){q.x=s.x;q.z=s.z;yield* c.act(q,'sit',30+random()*20,s.a);return}}
  if(i<15&&random()<.55&&q.t!=='singer'){yield* sit(q,26+random()*22);return}
  const s=circle(q,1.8);yield* c.go(q,s)
  yield* c.act(q,q.t==='singer'?'lute':any(['warm','chat','hear','warm','clap']),22+random()*16,h)
 }
 function* night(q){
  const bed=q.h&&c.near().find(b=>b.id===q.h&&b.done)
  if(q.j&&c.near().some(b=>b.id===q.j&&b.kind==='watchtower')&&(floor(now()/DAY)+q.id)%2){yield* trades.guard(q,c.near().find(b=>b.id===q.j));return}
  if(bed){
   const atHome=bed.bays?bed.bays.some(a=>inside(a,q,0)):inside(bed,q,0)
   if(!atHome){const s=door(bed,.75);if(!(yield* c.go(q,s,{as:'home',short:.6})))yield* c.go(q,bed,{short:4});if(random()<.4)c.cry(q,'goodnight');const in_=hall(bed);if(in_&&distance(q,s)<1.5)yield* c.go(q,in_,{as:'home'})}
   c.set(q,{a:'sleep',in:bed.id})
  }
  else yield* sit(q,4)
  let left=hours.rise+(traits[q.t].up||0)-span(now());if(left<0)left+=DAY;yield now()+min(left,900)+random()*20;delete q.in
  if(bed){
   const in_=hall(bed),s=door(bed,.75)
   if(in_)c.set(q,{a:'idle',x:r1(in_.x),z:r1(in_.z)})
   if(s)yield* c.go(q,s,{as:'walk',short:.4,v:1.15})
  }
 }
 c.life=function*(q){
  yield now()+random()*1.2
  if(q.a==='skiff'&&q.cast){
   yield q.at+tripTime
   const b=c.near().find(b=>b.id===q.j&&b.stage)
   if(b)yield* landFish(q,b,stagingSpot(b.stage,0).a)
   else c.set(q,{a:'idle'})
  }
  // When a lake is opened in mid-crossing, the person aboard stays there.
  const trip=Object.values(d.lines).find(l=>l.at&&l.who===q.id)
  if(trip){
   c.set(q,{a:'aboard'})
   while(trip.at)yield now()+1
  }
  for(;;){
   if(q.haul&&partOf(now())==='work'){yield* deliver(q);continue}
   if(q.order&&!q.haul){const o=q.order;delete q.order;const n=c.trees?.find(n=>n.id===o)||nearbyGrove(source,q.x,q.z,60).find(n=>n.id===o);if(n&&!v.felled[n.id]){yield* n.type==='tree'?c.fell(q,n):c.break(q,n);continue}}
   const part=partOf(now());delete q.in
   const gun=q.militia&&q.j&&c.near().find(b=>b.id===q.j&&b.done&&b.kind==='shoreGun')
   if(gun){yield* trades.militia(q,gun,q===d.folk.find(o=>o.j===gun.id)?0:1);continue}
   if(part==='night'){yield* night(q);continue}
   if(part==='evening'){yield* evening(q);continue}
   if(part==='morning'){yield* leisure(q);continue}
   const b=q.j&&c.near().find(b=>b.id===q.j&&b.done)
   if(q.j&&!b){q.j=0;c.dirty.add(q)}
   if(b&&b.kind!=='watchtower'&&random()<.16){const plain=c.near().find(b=>b.up&&!c.refused.has('b'+b.id));if(plain){yield* finish(q,plain);continue}}
   // A first yard can employ both settlers. When no helper is free,
   // one worker finishes the next funded blueprint before starting a load.
   const site=b&&b.kind!=='watchtower'&&c.near().some(s=>!s.done&&afford(s)&&s.total-s.count>(c.coming.get(s)||0)&&!c.refused.has('b'+s.id))
   const lends=site&&(random()<.12||(!d.folk.some(o=>!o.j)&&d.folk.find(o=>!o.haul&&o.a!=='aboard'&&c.near().some(s=>s.id===o.j&&s.kind!=='watchtower'))===q))
   if(b&&!lends){const mates=d.folk.filter(o=>o.j===b.id);yield* trades[roleOf(b).job](q,b,mates.indexOf(q))}else yield* helping(q)
   if(random()<.08)yield* c.rest(q,5)
  }
 }
 // Up, whatever the hour. What they were doing is put down first.
 c.rouse=(q,what)=>{c.minds.get(q)?.run.return?.();delete q.held;c.minds.set(q,{run:(function*(){yield* what;yield* q.kid?play(world,c,q):c.life(q)})(),e:now()})}
 c.row=(clear,landing,avoid)=>{
  const near=clear&&barriers(chart,h,440,world.w.province.builds,moored(world,null))
  let way=clear&&seaway(chart,h,landing,near,avoid)
  if(!way&&!landing)way=c.way??=seaway(chart,h)
  return way&&iced(chart,way.p)?null:way
 }
 c.start=q=>{delete q.fighting;q.x??=h.x+2;q.z??=h.z+2;c.minds.set(q,{run:q.kid?play(world,c,q):c.life(q),e:0})}
 c.arrive=(n,at)=>arrive(world,c,n,at);sweep(world,h)
 // A raid cut short by a restart is over. The next one is as far off as after any other.
 if(d.sacks){returnSacks(w,h,d.sacks);delete d.sacks}
 if(d.boat?.k==='raid')raidLater(d,world.w.time)
 if(d.boat?.k==='raid'||d.boat?.out)beach(world,h,d)
 mind.set(h,c);landings(world,c,true);return c
}

// ---- Boats -----------------------------------------------------------------
// A way in from open water to the shore by the fire.
// Whether anybody's ship is tied up here, and how broad she is.
const lying=(world,b)=>{let B=0;for(const p of world.active.values())if(p.ship&&!p.ship.active&&p.ship.port===ownId(b))B=max(B,beamOf(specs(p.ship)));return B}
// To the planks of a ship pier: alongside, or outside whatever lies there.
function quayside(world,h,b){
 const chart=world.atlas,B=lying(world,b),q=berthOf(b,B?2*(B+2.5):2.7),ux=sin(q.yaw),uz=-cos(q.yaw),wet=(x,z)=>chart.water(x,z)&&chart.height(x,z)<-1
 const f=[1,-1].find(f=>wet(q.x+ux*f*16+q.sx*4,q.z+uz*f*16+q.sz*4))||1,at=(a,o)=>[q.x+ux*f*a+q.sx*o,q.z+uz*f*a+q.sz*o],[x,z]=at(17,4.5),way=seaway(chart,h,{x,z}),e=jettyEnd(b,1.4,2.1)
 return way&&{p:[...way.p,...at(9,1.2),...at(0,0)].map(r1),shore:{x:r1(e.x),z:r1(e.z)},quay:1}
}
// Nobody rows over a frozen lake. They come across it on foot.
function iced(chart,p){
 if(!iceState(chart))return false
 for(let i=0;i<p.length-3;i+=2)for(let k=0,n=Math.ceil(hypot(p[i+2]-p[i],p[i+3]-p[i+1])/9);k<=n;k++)if(bearingIce(chart,p[i]+(p[i+2]-p[i])*k/(n||1),p[i+1]+(p[i+3]-p[i+1])*k/(n||1)))return true
 return false
}
// near: piers and moored ships to keep clear of.
function seaway(chart,h,to,near,avoid){
 const step=9,n=38,wet=(x,z,d=.75)=>chart.water(x,z)&&chart.height(x,z)<-d&&!(near?.length&&touching(near,{x,z,yaw:0},{L:4,B:3})>0)
 // A returning scout looks a little farther along the bank. Remember
 // the nearest way in for a cove with only one usable beach.
 let land=to,first
 if(land&&near&&!wet(land.x,land.z,.4))return null
 for(let r=4;r<100&&!land;r+=2)for(let i=0;i<24;i++){
  const a=i*PI/12,x=h.x+r*sin(a),z=h.z+r*cos(a)
  if(!wet(x,z,.42))continue
  const q={x,z}
  first??={q,r}
  if(bearing(h,q)!==avoid||r>first.r+18){land=r>first.r+18?first.q:q;break}
 }
 land??=first?.q
 if(!land)return null
 const key=(i,j)=>i+j*200,at=(i,j)=>[land.x+i*step,land.z+j*step],from=new Map([[key(0,0),null]]),queue=[[0,0]];let end=null,best=-1
 for(let k=0;k<queue.length&&k<5200;k++){
  const [i,j]=queue[k],d=hypot(i,j);if(d>best&&wet(...at(i,j),1.4)){best=d;end=[i,j]}if(best>=n-9)break
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=i+a,v=j+b,id=key(u,v);if(abs(u)>n||abs(v)>n||from.has(id)||!wet(...at(u,v),d<2?.4:.9))continue;from.set(id,[i,j]);queue.push([u,v])}
 }
 if(!end||best<4)return null
 const cells=[];for(let c=end;c;c=from.get(key(...c)))cells.push(at(...c))
 const clear=(a,b)=>{const d=hypot(b[0]-a[0],b[1]-a[1]);for(let k=0;k<=d;k+=3)if(!wet(a[0]+(b[0]-a[0])*k/d,a[1]+(b[1]-a[1])*k/d,.4))return false;return true}
 const keep=[cells[0]];for(let k=0;k<cells.length-1;){let m=cells.length-1;while(m>k+1&&!clear(cells[k],cells[m]))m--;keep.push(cells[m]);k=m}
 // Straight lines are for ferries. Round the corners off.
 const p=keep.length>2?keep.flatMap((a,i)=>i&&i<keep.length-1?[-.22,0,.22].map(t=>{const o=keep[i+(t<0?-1:1)],k=abs(t);return [a[0]+(o[0]-a[0])*k,a[1]+(o[1]-a[1])*k]}):[a]):keep
 let shore=null;for(let r=1;r<22&&!shore;r+=.7)for(let i=0;i<16;i++){const a=i*PI/8,x=land.x+r*sin(a),z=land.z+r*cos(a);if(chart.height(x,z)>.05){shore={x,z};break}}
 return {p:p.flat().map(r1),shore:shore||{x:h.x,z:h.z}}
}
function sail(world,c,kind,extra={}){
 const {h,d}=c,b=kind!=='thief'&&c.near().find(b=>b.done&&b.kind==='harbour'),pier=b&&quayside(world,h,b),way=pier&&!iced(world.atlas,pier.p)?pier:c.row(),L=way?lengthOf(way.p):0
 d.boat={k:kind,p:way?.p||[],at:r1(world.w.time),v:4.4,in:r1(world.w.time+L/4.4),stay:kind==='trade'?45:14,...way?.quay?{quay:way.shore}:{},...extra}
 world.emit({type:'hold',op:'boat',id:h.id,boat:d.boat})
}
// Nobody asks for what is standing there already, or for what the place is too
// small to be allowed.
const wish=(world,c)=>{const t=c.census(),{grade}=c.h;return k=>!wants[k].test?.(t,{},null)&&(roleOf({kind:wants[k].needs})?.grade||0)<=grade}
function ashore(world,c){
 const {h,d}=c,{w}=world,b=d.boat,at=b.quay||c.way?.shore||h
 if(b.k==='thief'||b.k==='raid')return landed(world,c)
 if(b.k==='settlers'){
  const names=arrive(world,c,b.n,at);c.cry(d.folk.at(-1),'ashore')
  d.next=w.time+70+random()*50;d.crossing=round(b.in-b.at)
  world.emit({type:'hold',op:'came',id:h.id,name:h.name,who:names,first:d.folk.length===b.n,next:d.next,crossing:d.crossing})
  for(const p of world.active.values())if(p.first?.s===2&&p.first.h===h.id){p.first.s=3;delete p.first.h;give(p,{gold:thanks});world.emit({type:'first',only:p.id,op:'done',name:h.name,gold:thanks,who:names})}
 }else if(b.k==='trade'){
  const market=c.near().some(b=>b.done&&(b.kind==='market'||b.as==='market')&&d.folk.some(q=>q.j===b.id)),pier=b.quay&&c.near().find(b=>b.done&&b.kind==='harbour'&&d.folk.some(q=>q.j===b.id))
  if(pier){
   const gold=duesOf(h.grade,d.folk.length),n=(d.dues?.n||0)+1,name=traders[(h.id*7+n)%traders.length];give(store(w,h),{gold});d.dues={n,gold:(d.dues?.gold||0)+gold}
   if(n===1)log(world,c,'The '+name+' tied up at our own pier, and paid for it. The first of them.','barge')
   world.emit({type:'hold',op:'due',id:h.id,name:h.name,boat:name,gold,dues:d.dues})
  }
  const sold=[];let gold=0
  if(market)for(const k of wareKeys){
   const n=passing(d,k,d.folk.length),crowns=floor(n*priceOf(d,k).sell/100)
   if(crowns&&exchange(store(w,h),{[k]:n},{gold:crowns})){gold+=crowns;sold.push([k,n])}
  }
  if(gold)world.emit({type:'hold',op:'sold',id:h.id,name:h.name,sold,gold})
  d.trade=w.time+300+random()*200
 }
}
// Beds and places of work find their people by themselves. Nobody has to be told.
function settle(world,c){
 const {d}=c,homes=c.near().filter(b=>b.done&&roleOf(b)?.beds)
 // Explicit bed assignments first, then general vacancies.
 const vacancies=new Map(homes.map(b=>[b.id,roleOf(b).beds])),given=new Set()
 for(const b of homes)if(b.things)for(const f of b.things)if(f.for&&!f.keep){
  const q=d.folk.find(o=>o.id===f.for)
  if(q&&(vacancies.get(b.id)||0)>0){
   if(q.h!==b.id){q.h=b.id;delete q.in;c.dirty.add(q)}
   given.add(q.id);vacancies.set(b.id,vacancies.get(b.id)-1)
  }
 }
 for(const q of d.folk){
  if(q.j<0&&!c.near().some(b=>b.id===q.j&&b.done&&roleOf(b)?.jobs)){q.j=0;c.dirty.add(q)}
  if(given.has(q.id))continue
  if(q.h){
   const left=vacancies.get(q.h)
   if(left)vacancies.set(q.h,left-1)
   else{q.h=0;delete q.in;c.dirty.add(q)}
  }
 }
 for(const b of homes){let room=vacancies.get(b.id)||0;for(const q of d.folk)if(room>0&&!q.h){q.h=b.id;room--;c.dirty.add(q)}}
 const slots=slotsOf(c.near(),d.folk),free=d.folk.filter(q=>!q.j&&!q.own)
 for(const s of slots)if(s.job!=='militia')for(let i=s.has.length;i<s.most&&free.length>(d.folk.length>3?1:0);i++){
  const fit={fisher:'angler',grower:'green',woodcutter:'strong',miner:'strong',mason:'strong',cook:'cheery',trader:'curious'}[s.job],k=max(0,free.findIndex(q=>q.t===fit)),[q]=free.splice(k,1);q.j=s.b.id;c.dirty.add(q)
 }
}
function grant(world,c,people){
 const q=people[0],n=people.length,text=wants[q.w].thanks
 for(const f of people){
  f.g=1;f.m=min(100,f.m+22);c.dirty.add(f)
 }
 const names=people.map(f=>f.n),name=n===1?q.n:names.slice(0,-1).join(', ')+' and '+names.at(-1)
 log(world,c,name+(n===1?' is':' are')+' staying for good. “'+text+'”','wish')
 give(store(world.w,c.h),{gold:5*n})
 world.emit({type:'hold',op:'wish',id:c.h.id,q:q.id,n,name,text,town:c.h.name})
}
const known=(world,h)=>mindOf(world).get(h)
export const cardWon=(world,p)=>townEvent(world,p,'cards',undefined,known)
export function granted(world,p,event){
 // A pike on the table, for whoever has been dreaming of one.
 townEvent(world,p,'fish',event,known)
 for(const h of world.w.province?.holds||[]){const c=mindOf(world).get(h);if(!c)continue;for(const q of c.d.folk)if(!q.g&&wants[q.w].fish===event)return grant(world,c,[q])}
}

// Somebody with a mallet lends a hand.
export const finishing=(world,b,p)=>dress(world,holdOf(world,b)&&open(world,holdOf(world,b)),b,p)
export function resyncHold(world,b){const h=b&&holdOf(world,b);if(!h||!world.w.province.hearths?.[h.id])return;const c=open(world,h);c.feet.forget(b.x,b.z,max(...size(b))/2+3);c.reroute([b]);c.builds='';settle(world,c);sendFolk(world,c)}

// ---- The clock -------------------------------------------------------------
// Something was finished, dug or taken down. The first inventory of
// an existing town belongs to load, before anyone starts walking.
function refresh(world,c){
 const {h}=c
 const mark=b=>b.id+(b.done?'.':'')+(b.level||'')+(b.joinRev||'')+(b.furniture?.map(f=>'f'+f.id+'.'+(f.rev||0)).join('')||'')+(b.kind==='room'?b.as+b.beds+'/'+(b.ownBeds||0)+(b.things?.map(f=>f.for||'').join('')||''):''),stamp=c.near().map(mark).join()
 if(stamp!==c.builds){
  const was=new Set(c.builds.split(',')),is=new Set(stamp.split(','));for(const b of [...c.near(),...c.last||[]])if(!was.has(mark(b))||!is.has(mark(b))){c.feet.forget(b.x,b.z,max(...b.kind==='room'?[b.w,b.d]:size(b))/2+2);if(isPier(b.kind))for(let k=0;k<=(b.jetty||0)+8;k+=6){const e=jettyEnd(b,0,k);c.feet.forget(e.x,e.z,b.kind==='harbour'?16:9)}}
  if(c.builds)for(const b of c.near())if(b.kind==='harbour'&&b.done&&!was.has(mark(b))){world.emit({type:'hold',op:'pier',id:h.id,name:h.name})}
  const fresh=c.near().filter(b=>!was.has(mark(b)));if(c.builds&&fresh.length)c.reroute(fresh)
  c.builds=stamp;c.last=c.near();c.shoreAt.clear();c.refused.clear();c.way=null;settle(world,c);landings(world,c)
  // A house that has just become one. Whoever drew it should hear about it.
  const houses=new Map()
  for(const b of c.last)if(b.kind==='room'){const sign=b.done?b.as+b.beds:'';if(c.houses.has(b.id)&&sign&&c.houses.get(b.id)!==sign)world.emit({type:'hold',op:'room',id:h.id,name:b.name,as:b.as,beds:b.beds,jobs:b.role.jobs,x:r1(b.x),z:r1(b.z)});houses.set(b.id,sign)}
  c.houses=houses
  c.kept.clear();for(const b of c.last)if(roleOf(b)?.beds)for(const n of nearbyGrove(world.atlas.source,b.x,b.z,7))if(n.type==='tree'&&n.radius>.16)c.kept.add(n.id)
 }
 if(world.earth.length!==c.earth){const e=world.earth.at(-1);if(c.earth!==undefined&&e&&hypot(e.x-h.x,e.z-h.z)<reach+20)c.feet.forget(e.x,e.z,4);c.earth=world.earth.length}
}
export function prepareHolds(world){
 for(const h of world.w.province.holds||[]){
  const c=open(world,h)
  refresh(world,c)
  c.trees=nearbyGrove(world.atlas.source,h.x,h.z,reach-8).filter(n=>n.radius>.09)
 }
}
export function tickHolds(world){
 const {w}=world,v=w.province,now=w.time;if(!v.holds?.length)return
 const second=floor(now)!==floor(now-.1),slow=second&&floor(now)%5===0
 for(const h of v.holds){
  const c=open(world,h),{d}=c;c.searches=0;c.alone=!!world.alone
  if(c.call||h.warning)guardTown(world,c)
  if(second)refresh(world,c)
  if(slow)for(const b of c.last||[])if(b.done&&b.herd)collect(w,h,b)
  if(second){greet(world,c);fireBattery(world,c)}
  if(d.boat){
   if(!d.boat.ok&&now>=d.boat.in){d.boat.ok=1;ashore(world,c)}
   if(d.boat.out)tickBoat(world,c,now)
   else if(now>d.boat.in+d.boat.stay+(d.boat.in-d.boat.at)+2){d.boat=null;world.emit({type:'hold',op:'boat',id:h.id,boat:null})}
  }
  for(const q of d.kids?.length?[...d.folk,...d.kids]:d.folk){
   if(absent(world.w,workerKey(h.id,q.id)))continue
   let m=c.minds.get(q);if(!m){c.start(q);m=c.minds.get(q)}
   if(q.held){if(now<q.held.e)continue;const lost=now-q.held.at;q.at=r1(q.at+lost);m.e+=lost;delete q.held;c.dirty.add(q)}
   if(now<m.e)continue
   const {value}=m.run.next();m.e=value??now+1
  }
  if(second)tickLines(world,c,now)
  tickCallers(world,c,now)
  if(second){const part=partOf(now);if(part!==c.part){if(part==='evening'&&c.part&&d.folk.length>2)c.cry(d.folk.find(q=>c.near().some(b=>b.id===q.j&&(b.kind==='kitchen'||b.as==='kitchen')))||any(d.folk),'supper');if(c.part)turnOf(world,c,part,c.part);c.part=part}}
  if(slow){if(world.alone)hush(world,c);unload(w,h);think(world,c)}
  if(slow&&floor(now)%15===0){
   const list=[];for(const k in d.wear){const n=wornBy(d.wear[k]);if(n!==(c.told[k]||0)){c.told[k]=n;list.push(+k,n)}}
   if(list.length)world.emit({type:'hold',op:'worn',id:h.id,list})
  }
  sendFolk(world,c)
 }
}
// In solo play an open town book pauses the clock. Show staffing changes
// (including both sides of a swap) without waiting for the next tick.
function sendFolk(world,c){
 if(!c.dirty.size)return
 world.emit({type:'hold',op:'folk',id:c.h.id,list:[...c.dirty]})
 c.dirty.clear()
}
// A ship of ours has come in. Whoever has a moment goes down to the pier to say so.
function greet(world,c){
 const {h,d}=c,b=c.near().find(b=>b.done&&b.kind==='harbour');if(!b){c.lies=null;return}
 const id=ownId(b),lies=new Set();for(const p of world.active.values())if(p.ship&&!p.ship.active&&p.ship.port===id)lies.add(p.ship.id)
 const was=c.lies;c.lies=lies;if(!was||![...lies].some(k=>!was.has(k)))return
 const now=world.w.time,part=partOf(now);if(part==='night')return
 const e=k=>jettyEnd(b,[2.6,-2.2,4.4][k],[2.5,2.2,1.9][k]),free=d.folk.filter(q=>!q.held&&!['sleep','aboard','skiff'].includes(q.a)).map(q=>({q,far:distance(whereIs(q,now),b)})).filter(o=>o.far<90).sort((a,b)=>a.far-b.far).slice(0,3)
 free.forEach(({q},k)=>c.rouse(q,(function*(){const s=e(k);if(!(yield* c.go(q,s,{v:2.1})))return;if(!k)c.cry(q,'moored');yield* c.act(q,'wave',6,s.a);yield* c.act(q,any(['gaze','lean']),9,s.a)})()))
}
function think(world,c){
 const {w}=world,{h,d}=c,now=w.time,t=c.census(),n=d.folk.length
 needs(world,c,t)
 // A bell can grant three wishes, but we only hear the same thanks once.
 const met=new Map()
 const mark=q=>{
  if(!met.has(q.w))met.set(q.w,[])
  met.get(q.w).push(q)
 }
 for(const q of d.folk){
  if(q.g||now-(q.c||0)<75)continue
  const wish=wants[q.w],home=q.h&&t.done.find(b=>b.id===q.h)
  if(wish.test?.(t,q,home))mark(q)
  else if(wish.evening&&partOf(now)==='evening'){const near=[...world.active.values()].some(p=>p.travel&&distance(p.travel,h)<6.5);q.sat=near&&distance(q,h)<7?(q.sat||0)+1:0;if(q.sat>=2){delete q.sat;mark(q)}}
 }
 for(const people of met.values())grant(world,c,people)
 // It is made more of when somebody is there to hear it.
 if(n&&!world.alone){
  const goals=goalsOf(t,h.grade)
  if(goals.length&&goals.every(g=>g.ok)){h.grade++;const g=grades[h.grade];give(store(w,h),{gold:g.gold});log(world,c,h.name+' is a '+g.name.toLowerCase()+' now. '+g.line,'grade');world.emit({type:'hold',op:'grade',id:h.id,name:h.name,grade:h.grade,gold:g.gold})}
 }
 if(!world.alone)consider(world,c,t)
 if(d.boat||now<d.next||c.call)return
 const {seats}=nextSettlers(h,d,t,now)
 if(seats){sail(world,c,'settlers',{n:seats});return}
 const kept=k=>d.folk.some(q=>q.j&&t.done.find(b=>b.id===q.j)?.kind===k)
 if((kept('market')||kept('harbour'))&&now>(d.trade||0)&&partOf(now)==='work'){d.trade=now+240;sail(world,c,'trade')}
}

// ---- What a player asks for ------------------------------------------------
export function holdAction(world,p,a){
 const {w}=world,v=w.province,h=v.holds?.find(h=>h.id===a.hold);if(!h)return
 if(!manages(h,p)&&!['talk','bye','shoo','tag','rest','up'].includes(a.op))return world.msg('The owner has not shared this town with you. Ask for an invitation to their clan.','',p.id)
 const c=open(world,h),{d}=c,q=d.folk.find(q=>q.id===a.id),at=p.travel
 if(a.op==='rename'){const name=(typeof a.name==='string'?a.name:'').replace(/[^\p{L}\d '’.-]/gu,'').replace(/\s+/g,' ').trim().slice(0,26);if(name.length<2)return
  // The chronicle remembers what it was called on the day, not a minute before.
  const lit=d.log?.[0];if(lit?.[2]==='found'&&!d.folk.length&&w.time-lit[0]<DAY/4){lit[1]=lit[1].replace(h.name,name);world.emit({type:'hold',op:'tale',id:h.id,log:d.log})}
  h.name=name;world.emit({type:'hold',op:'named',id:h.id,name,...(a.christen?{christen:true,by:p.name}:{})});return}
 if(a.op==='route'){
  const error=setRoute(world,c,a)
  if(error)world.msg(error,'',p.id)
  return
 }
 if(a.op==='price'){
  if(!setPrice(d,a.k,a))return world.msg('Set a lower buying price than the selling price.','',p.id)
  tellState(world,c);return
 }
 if(a.op==='plane-build'||a.op==='plane-launch'){
  const b=v.builds.find(b=>b.id===a.b&&b.done&&b.kind==='airSlip'&&holdOf(world,b)===h)
  if(!b||!at||distance(at,b)>9)return world.msg('Stand beside the plane boathouse first.','',p.id)
  if(a.op==='plane-build'){
   if(!learned(w.workshop,'flight'))return world.msg('Study Aviation in the workshop first.','',p.id)
   const next=nextPlaneStage(b)
   if(!next)return world.msg('This floatplane is ready to launch.','',p.id)
   if(!pay(resources(w,p,b),next.cost))return world.msg('More materials needed.','',p.id)
   b.planeStage=next.stage;b.joinRev=(b.joinRev||0)+1;p.skills.building=(p.skills.building||0)+1
   return world.msg(p.name+'  ·  '+next.name+' ('+next.stage+'/'+planeStages.length+')','build')
  }
  if(planeStageOf(b)<planeStages.length)return world.msg('Finish all four assembly stages first.','',p.id)
  const spot=launchSpot(world.atlas,v,b)
  if(!spot)return world.msg('Clear the water outside the boathouse first.','',p.id)
  const paint=planePaints.includes(a.paint)?a.paint:'cream'
  const raw=(typeof a.name==='string'?a.name:'').replace(/[^\p{L}\d '’.-]/gu,'').replace(/\s+/g,' ').trim().slice(0,26)
  const name=raw.length>=2?raw:(h.name.split(' ')[0]+' Flyer').slice(0,26)
  const craft={...vehicle(++w.serial,'plane',p.id,{...spot,y:0}),name,cost:builtPlaneCost,look:{paint},hp:100}
  restFloats(world.atlas,craft)
  ;(v.vehicles??={})[craft.id]=craft
  b.planeStage=0;b.joinRev=(b.joinRev||0)+1
  return world.msg(p.name+' launched '+name+' from '+h.name,'success')
 }
 if(a.op==='makes'){
  const b=v.builds.find(b=>b.id===a.b&&b.done&&holdOf(world,b)===h)
  if(!b||typeof a.k!=='string')return
  const error=makeError(b.kind,a.k,layOfLand(world.atlas,b.x,b.z))||
   locked(w.workshop,batch(b.kind,a.k))||
   (specialists[b.kind]?.includes(a.k)&&localError(b.kind,a.k,resourcesAt(world.atlas,b,h,v,w.time)))
  if(error)return world.msg(error,'',p.id)
  if(b.kind==='mine')delete b.cartStatus
  b.makes=a.k;return
 }
 if(a.op==='tag')return tagAction(world,p,a,c)
 if(a.op==='shoo')return shoo(world,p,c,!!a.hit)
 if(a.op==='parley')return parley(world,p,c,a)
 if(a.op==='company')return bargain(world,p,c,a)
 if(a.op==='raid')return raidAction(world,p,c,a)
 if(lifeAction(world,p,a,c)){sendFolk(world,c);return}
 if(!q)return
 if(a.op==='assign'){
  const b=a.to?c.near().find(b=>b.id===a.to&&b.done&&roleOf(b)?.jobs):null;if(a.to&&!b)return
  if(!enlist(world,p,c,q,b))return
  if(b){const has=d.folk.filter(o=>o.j===b.id&&o!==q);if(has.length>=roleOf(b).jobs){has[0].j=q.militia&&!has[0].militia&&c.near().some(u=>u.id===q.j&&u.kind==='shoreGun')?0:q.j;c.dirty.add(has[0])}}
  q.j=b?.id||0;q.own=b?0:1;c.dirty.add(q)
  sendFolk(world,c)
  // They finish what they are carrying and then go.
  world.emit({type:'hold',op:'given',id:h.id,q:q.id,only:p.id,job:b?roleOf(b).job:''});return
 }
 if(a.op==='talk'){
  if(!at||q.a==='skiff')return
  const now=townPlaces(h,d,w,world.atlas).get(q)||whereIs(q,w.time)
  if(distance(now,at)>5)return
  if(q.held?.e>w.time){
   if(q.held.by!==p.id)world.msg('Already speaking to somebody.','',p.id)
   return
  }
  q.held={at:w.time,e:w.time+90,x:r1(now.x),z:r1(now.z),f:round(atan2(-(at.x-now.x),-(at.z-now.z))*100)/100,by:p.id};c.dirty.add(q);return
 }
 if(a.op==='bye'){if(q.held&&q.held.by===p.id)q.held.e=w.time;return}
 if(a.op==='send'){if(typeof a.at!=='string'||a.at.length>12)return;q.order=a.at;if(q.held)q.held.e=w.time;return}
}
