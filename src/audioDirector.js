import {fieldcraft} from '../shared/fieldcraft.js'
import {hearFlock} from './stockSound.js'
import {prizeWatch} from '../shared/seaPrizes.js'
import {coldSnap} from '../shared/winter.js'
import {speaks} from '../shared/strangers.js'
import {lawPart} from '../shared/orcLaw.js'
import {shores} from '../shared/harbors.js'
import {companyVoice,factions} from '../shared/factions.js'
import {crewKey} from '../shared/crewCalls.js'
import {lot,turnOf,whose} from './sameEar.js'
import {caveById,caveNear} from '../shared/caves/index.js'
import {caveDeep} from '../shared/caves/ground.js'
import {doorTime} from '../shared/swing.js'
import {armedTool} from '../shared/arms.js'
import {townAt,square} from '../shared/lakeside.js'
import {inside as within} from '../shared/rules.js'
import {cast} from '../shared/cast.js'
import {seasonAt} from '../shared/season.js'
import {hulls,windAt} from '../shared/navy.js'
import {tavern,watchVoice,fierce} from './soundbank.js'
import {watches} from '../shared/justice.js'
import {animalSpec} from '../shared/hunt.js'
import {powderSquare} from './quaySound.js'
import {hearPlaces} from './audioPlaces.js'
import {bearingIce} from '../shared/ice.js'
import {cartPose,liftY} from '../shared/caves/rails.js'
import {standAt} from '../shared/forestStand.js'

const {abs,cos,hypot,max,min,PI,random,sin}=Math
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),away=(a,b)=>hypot(a.x-b.x,a.z-b.z),between=(a,b)=>a+random()*(b-a)
const wrap=a=>Math.atan2(sin(a),cos(a))
const angle=(p,q)=>Math.atan2(q.x-p.x,p.z-q.z)
// The same foe always has the same voice.
const number=id=>Number.isFinite(+id)?abs(+id):[...String(id)].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)
const armed=p=>armedTool(p.tool)
const someone=(p,near,far,up=1.6)=>{const a=random()*2*PI,d=between(near,far);return {x:p.x+cos(a)*d,z:p.z+sin(a)*d,y:(p.y||0)+up}}

// Watches the state of the game and decides what is heard: beds, weather,
// wildlife, the mood of the score and who has something to say. It only
// reads. Everything it needs is in the shared game object.
// Frogs live in the reeds, not in the middle of eleven miles of water.
// Waves break on a beach, and nowhere else. How many metres it is to where the
// water begins, or from out in it to where it ends, and how much of the water
// round about has frozen over and has nothing to say.
const rings=[1.2,2.5,4,6,9,13,20,32,48]
function lakeBy(chart,p){
 let edge=99,wet=0,hard=0,breaker
 if(chart){
  const h=(x,z)=>chart.height(x,z),dry=h(p.x,p.z)>-.05
  for(const r of rings){
   for(let i=0;i<12&&edge>r;i++){
    const dx=sin(i*PI/6),dz=cos(i*PI/6),x=p.x+r*dx,z=p.z+r*dz
    if((h(x,z)>-.05)===dry||dry&&chart.water&&!chart.water(x,z))continue
    edge=r
    // Listen just seaward of the beach, where the lip pitches over.
    const k=dry?1.4:-1.4
    breaker={x:x+k*dx,z:z+k*dz,y:0,r:19}
   }
   if(edge<99)break
  }
  for(const r of [30,80,150])for(let i=0;i<8;i++){const x=p.x+r*sin(i*PI/4),z=p.z+r*cos(i*PI/4);if(h(x,z)<-.3){wet++;if(bearingIce(chart,x,z))hard++}}
 }
 return {edge,breaker,dry:!chart||chart.height(p.x,p.z)>-.05,ice:wet?hard/wet:0}
}
const reeds=(chart,p)=>{if(!chart)return 0;let n=0;for(let i=0;i<8;i++)if(chart.height(p.x+90*Math.sin(i*Math.PI/4),p.z+90*Math.cos(i*Math.PI/4))>-.4)n++;return n?Math.min(.5,.15+n*.1):0}
export class Director{
 constructor(sound){this.sound=sound;this.at={};this.reset()}
 latch(key,open,motion,where){
  const old=this.doors.get(key),now=doorTime()
  if(!old||old.open!==!!open){
   const end=motion?motion.at+motion.ms:now
   this.doors.set(key,{open:!!open,due:old&&!open?end:null})
   if(old&&open)this.sound.emit('door',{at:{x:where.x,y:(where.y||0)+1,z:where.z}})
  }
  const d=this.doors.get(key)
  if(d.due!=null&&now>=d.due){
   if(now-d.due<500)this.sound.emit('door-shut',{at:{x:where.x,y:(where.y||0)+1,z:where.z}})
   d.due=null
  }
 }
 reset(){this.lastProof=this.millWind=undefined;this.was=null;this.turns={};this.foes=new Map();this.fleet=new Map();this.guards=new Map();this.doors=new Map();this.seen=null;this.hold={};this.town=null;this.prefetchedPort=null}
 // True once every few seconds. Used by everything that happens now and then.
 due(k,now,a,b){
  if(this.at[k]===undefined){this.at[k]=now+between(a*.3,b);return false}
  if(now<this.at[k])return false
  this.at[k]=now+between(a,b)
  return true
 }

 // The same, for what everybody standing here hears at once: which turn it is,
 // the first time it is looked at after that turn began.
 turn(k,time,every){
  const n=turnOf(k,time,every),old=(this.turns??={})[k];this.turns[k]=n
  return old!==undefined&&n===old+1?n:null
 }

 // ---- Beds and mood ------------------------------------------------------
 look(g,ocean){
  const s=this.sound,now=performance.now()/1000,plan={},spots={}
  if(g?.opening?.active)return {plan:{shore:.84,birds:.012},spots,mood:'menu',level:.44,outdoors:true}
  if(g?.mode==='loading')return {plan:{shore:.62,birds:.07},spots,mood:'menu',level:1,outdoors:true}
  if(!g){
   if(this.was)this.reset()
   Object.assign(plan,{shore:.4,birds:.06})
   return {plan,spots,mood:'menu',level:1}
  }
  const {walker,p:own,day=1}=g,ship=!walker&&g.helm&&g.mode==='nav'?g.helm:null,p=walker||ship,chart=ocean?.chart
  // On the way from one deck to another, or with a page open at sea.
  if(!p){plan.birds=.06;return {plan,spots,mood:'calm',level:1}}
  const {province}=g.w,{rain=0,storm=0,flash=0}=g.weather||{},night=1-day
  const submerged=!!g.swimmer?.submerged
  // The topmost floor drops with an open shaft. Measure from the rim,
  // even when the miner can still see the sky straight overhead.
  const depth=walker&&!walker.cave&&!walker.swim&&chart?.map?.has(square(p.x,p.z))?chart.source.height(p.x,p.z)-p.y:0
  if(depth>2.4){
   this.surface={walker,chart,tunnel:true}
   const cover=clamp((depth-2.4)/3)
   const eye={x:p.x,y:p.y+1.25,z:p.z}
   let span=0
   for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const wall=chart.ray(eye,{x,y:0,z},9)
    span+=wall?away(p,wall):9
   }
   const room=clamp(span/30)
   plan.hollow=.13+.17*room
   plan.drip=.18+.12*clamp(depth/120)
   if(chart.source.water?.(p.x,p.z)&&chart.source.height(p.x,p.z)<0){
    plan.wash=.035+.18/(1+depth*.1)
    spots.wash={x:p.x,y:p.y+3,z:p.z,r:12}
   }
   if(g.pace>.1&&p.rung?.e==='track')plan['ride-board']=.31
   else if(g.pace>.1&&p.rung&&province.shafts?.some(l=>l.hoist&&l.id===p.rung.id))plan['mine-winch']=.39
   else if((g.pace>.45||g.swing>0)&&this.due('miner-breath',now,5,10))
    s.emit(own?.look?.sex==='w'?'winded-her':'winded-him',{v:.105,rate:.93})
   if(province.mine)for(const pool of province.mine.pools){
    if(!pool.sump||pool.level<=pool.floor+.02)continue
    const e=g.earth?.[pool.runs[0]]
    if(e?.discovery!=='river')continue
    const d=hypot(e.x-p.x,e.lo-p.y,e.z-p.z)
    if(d>17)continue
    plan['cave-falls']=.57*(1-d/18)
    spots['cave-falls']={x:e.x,y:pool.level,z:e.z-1.47,r:18}
    break
   }
   for(const l of province.mine?.leaks||[]){
    if(l.sealed||l.closed||hypot(l.x-p.x,l.y-p.y,l.z-p.z)>19)continue
    plan['cave-falls']=l.wait>0?.24:.66
    spots['cave-falls']={x:l.x,y:l.y,z:l.z,r:19}
    break
   }
   if(cover<1){plan.pines=.12*(1-cover);plan.birds=.06*day*(1-cover)}
   if(this.due('rock-tick',now,9,27))s.emit('stone',{v:.23,rate:between(1.18,1.55),at:{x:p.x+between(-3,3),y:p.y+1.4,z:p.z+between(-3,3)}})
   for(const fuse of province.fuses||[])if(hypot(fuse.hit.x-p.x,fuse.hit.y-p.y,fuse.hit.z-p.z)<15){
    plan['mine-fuse']=.46;spots['mine-fuse']={...fuse.hit,r:15}
   }
   return {plan,spots,mood:'none',level:0,cave:.32+room*.46,outdoors:false}
  }
  const town=this.town=chart?townAt(chart,p.x,p.z):null
  const local=town?.local(p.x,p.z)
  const inn=town?.lots.find(q=>q.room)
  const inInn=!!(walker&&inn&&abs(local.x-inn.x)<inn.w/2&&abs(local.z-inn.z)<inn.d/2&&abs(p.y-inn.y)<3)
  const hall=inInn?null:town?.lots.find(q=>q.hall),inHall=!!(walker&&hall&&abs(local.x-hall.x)<hall.w/2&&abs(local.z-hall.z)<hall.d/2&&abs(p.y-hall.y)<3)
  const home=!ship&&province?.builds?.find(b=>b.done&&b.kind==='cottage'&&within(b,p,-.3)&&abs(p.y-(b.y??p.y))<3.4)
  const civic=inInn||inHall?null:town?.lots.find(q=>q.great),inGreat=walker&&civic&&abs(local.x-civic.x)<civic.great.X+.3&&abs(local.z-civic.z)<civic.d/2-.4&&p.y>civic.y-1&&p.y<civic.y+4?civic.great:null
  const roofed=inInn||inHall||!!inGreat||!!home||!!(walker&&!walker.underground&&!walker.cave&&g.roofed)
  const caveObj=!ship&&walker?.cave?caveById.get(walker.cave):null
  const deepInfo=caveObj?caveDeep(walker):null
  const tunnel=!ship&&!roofed&&(walker.underground||!!caveObj)
  const outdoors=!roofed&&!tunnel&&!submerged,open=deepInfo?.deep?0:tunnel?.12:roofed?.2:1
  const land=chart?(chart.source||chart).country:null,pond=land&&!ship&&p.y>1?land.nearWater(p.x,p.z):99
  // Out on the water there is nobody in the trees, because there are none.
  const afloat=!!(ship||walker?.deck||walker?.row||walker?.aboard)
  if(!this.by||now>this.byAt||away(this.byP,p)>max(1,min(25,this.by.edge*.3))){this.by=lakeBy(chart,p);this.byAt=now+3;this.byP={x:p.x,z:p.z}}
  const by=this.by,loose=this.loose=1-by.ice,off=hypot(by.dry?by.edge:0,max(0,(p.y||0)-2))
  const wet=afloat?1:Math.max(clamp(1-off/45),clamp(1-pond/40)*.8)
  const put=(k,v,at,sure)=>{if(sure||v>(plan[k]||0)){plan[k]=v;if(at)spots[k]=at}}
  this.surface={walker,ship,town,local,inInn,inHall:inHall&&hall.hall,inGreat,home,chart,tunnel}

  // A few feet from the edge it can be heard, ten paces up the beach it cannot.
  // Aboard anything that floats there is no beach under her at all.
  const beach=afloat?0:clamp(1-(hypot(by.edge,max(0,(p.y||0)-2))-1.2)/6.5)
  const wave=g.seaWave,b=by.breaker
  const high=wave?.height?.(p.x,p.z),sea=clamp((high??storm*1.4)/1.45)
  const reach=afloat?1:clamp(1-off/36)
  if(beach&&loose){
   const height=b&&wave?.height?.(b.x,b.z)
   const crest=height&&wave(b.x,b.z,g.clock)
   const surf=height==null?.3:.06+clamp(height*1.6)*(.31+.26*clamp(.5+crest/max(.1,height)))
   put('shore',surf*beach*beach*open*loose,b)
  }
  if(reach&&loose&&!tunnel){
   const wind=clamp((windAt(g.w.time).speed-6)/7)
   put('swell',(.11+.36*sea)*reach*sea*open*loose)
   put('gale',(.09*wind+.35*storm)*reach*(.14+.86*sea)*open*loose)
   const boat=ship||walker?.row&&g.skiffs?.under()
   if(boat&&!boat.yard&&wave&&sea>.04&&!submerged){
    const v=abs(boat.speed||0),k=sin(boat.yaw),l=-cos(boat.yaw),stem=(boat.length||4.2)*.43
    const x=boat.x+stem*k,z=boat.z+stem*l
    const h=wave(x,z,g.clock),rise=h-wave(x-k*v*.16,z-l*v*.16,g.clock-.16)
    const impact=clamp((rise-.048)*3.7)
    const at={x,y:h,z,r:stem*3+8}
    if(impact>.12&&this.due('hull slap',now,.55,1.2)){
     s.emit('splash',{v:(.22+.53*impact)*loose,rate:stem>6?.68:1.03,at})
     if(impact>.51)s.emit('creak',{v:.34*impact,rate:.78,delay:.09,at})
    }
    put('bow',clamp(v/9)*(.092+impact*.14)*loose,at)
    put('wash',clamp(v/12)*(.07+.12*sea)*loose)
   }
  }
  const frost=seasonAt(g.w).snow
  if(!submerged&&!tunnel)hearFlock(this,g.players,p,g.w.time,frost)
  const trees=afloat?.12:1;put('pines',(.09+.15*day)*(1-wet*.8)*open*trees);put('canopy',(.05+.4*storm+.12*rain)*(1-wet*.7)*open*trees)
  const thief=g.w.province?.tracks?.['den:borrower/0']
  const hush=!!coldSnap(g.w)||thief?.hp>0&&away(thief,p)<45||g.w.meetings?.some(m=>m.kind==='reeds'&&m.state!=='left'&&(m.x-p.x)**2+(m.z-p.z)**2<80**2)
  if(!hush)put('birds',(1-frost*.85)*(town?.09:.26)*clamp((day-.25)*1.6)*(1-wet*.6)*(1-rain)*open*(afloat?.25:1))
  // A cedar swamp drips, and swallows everything else.
  if(outdoors&&!afloat&&!town&&land?.kind){
   if(this.bush===undefined||now>this.bushAt||away(this.bushP,p)>12){const st=standAt(land,p.x,p.z,p.y||0);this.bush=st.kind==='cedar_swamp'?st.strength:0;this.bushAt=now+4;this.bushP={x:p.x,z:p.z}}
   if(this.bush)put('cedar-bog',.2*this.bush*(1-storm*.6)*(1-rain*.7)*loose)
  }
  put('crickets',(1-frost)*.15*clamp(night*1.5-.4)*(1-rain)*(1-storm)*open*(afloat?0:1))
  put('night',.17*clamp(night*1.4-.3)*open);put('frogs',(1-frost)*.17*clamp(night*1.5-.5)*wet*(1-storm)*open*(afloat?reeds(chart,p):1))
  if(tunnel){
   put('hollow',caveObj?.approach?.echo?.size?.32:.2)
   put('drip',.22)
   if(caveObj){
    this.underground(g,caveObj,p,put,now)
    for(const f of caveObj.falls||[])put('cave-falls',.58,{x:caveObj.x+f.to[0],y:caveObj.y+(f.at[1]+f.to[1])*.5,z:caveObj.z+f.to[2],r:64})
   }
  }else if(outdoors&&day<.48){
   const nearC=caveNear(p.x,p.z)
   if(nearC?.approach?.bats&&this.due('cavebats',now,7,18))s.emit('bats',{v:.8,at:{x:nearC.x,y:nearC.y+2.5,z:nearC.z}})
  }
  if(submerged){for(const k in plan)plan[k]*=.12;put('deep',.5)}
  if(frost>.5&&storm>.1)put('gale',(.12+.43*storm)*open)
  else if(rain>.02||storm>.1){
   if(ship){put(hulls[own.ship?.hull]?.oared?'rain':'rain-canvas',rain*.3);put('rain-water',rain*.26)}
   else if(roofed)put('rain-roof',rain*.42)
   else{put('rain',rain*.34*open);put('rain-water',rain*.24*wet*open)}
   put('squall',storm*.26*open)
   if(flash>.065&&now>(this.thunder||0)){
    // One flash, one clap. It is as far off for the person beside you.
    const cell=Math.floor(g.w.time/29),of=(k,a,b)=>a+(b-a)*lot('thunder',cell,k),close=storm>.6&&lot('thunder',cell)<.34
    this.thunder=now+6
    s.emit(close?'thunder-near':'thunder-far',{v:submerged?.4:close?1:of('v',.6,1),pan:of('pan',-.6,.6),delay:close?of('near',.15,.7):of('far',1.4,4)})
    if(close&&walker&&town)this.folk('storm',{delay:1.8,turn:cell})
   }
  }
  if(ship)this.helm(g,ship,put,now,{storm,rain,night,town})
  if(town&&!submerged){
   const quay=clamp(1-(local.z+(ship?40:-8))/-70)
   put('harbour',.2*(.25+.75*day)*(ship&&!ship.yard?.5:1)*(1-storm*.5)*open*max(wet,quay*.6))
   put('lap',.12*(afloat?1:clamp(1-off/9))*open*loose)
   if(ship?.yard)put('dockyard',.2)
   const powder=town.port.id==='powder'?powderSquare(town):null,m=town.emissary
   const market=powder?.market||(walker&&m&&{x:m.x,y:m.y+1.2,z:m.z})
   if(market&&(!powder||day>.25&&away(market,p)<62))put('market',(powder?.32:.42)*(.12+.88*day)*(1-rain*.6)*open,{...market,r:62})
   if(powder){
    s.warm('proof')
    for(const [i,at] of powder.wheels.entries()){
     if(away(at,p)>48||!loose)continue
     // Water in the buckets and the wooden transmission carry between the two wheels.
     put(i?'mine-winch':'brook',open*loose*(i?.23:.31),at)
     if(this.turn('mill'+i,g.w.time,2.65+i*.33)!==null)
      s.emit('knock',{at,r:40,v:.26*open*loose,rate:i?.74:.61})
    }
   }
   for(const q of town.lots)if(q.type==='fire'){const at=town.world(q.x,q.z);if(away(at,p)<16)put('bonfire',.4*open,{...at,y:q.y+.4,r:17})}
  }
  let band=null
  if(inn&&!ship){
   const at={...town.world(inn.x,inn.z),y:inn.y+1.3},d=away(at,p),busy=clamp(1.25-day*.75,.45,1)
   if(d<48){
    put('tavern',(inInn?.75:.42)*busy*(inInn?1:open),{...at,r:inInn?60:34,shut:inInn?0:900})
    put('fire',inInn?.4:0,{...town.world(inn.x+inn.room.hearth.x,inn.z+inn.room.hearth.z),y:inn.y+.5,r:12})
    if(day<.62||inInn)band={tracks:day<.12?tavern.late:tavern.evening,at:{...at,r:inInn?60:40,shut:inInn?0:780},v:inInn?1.15:.62*open}
   }
  }
  const heard=!submerged?hearPlaces(p,g,{put,night,storm,open,land}):null
  if(heard&&!inInn)band=heard
  // Close to a band the ear follows the band, and the rain falls back behind it.
  if(heard?.near>.4)for(const k of ['rain','rain-water','squall','canopy'])if(plan[k])plan[k]*=1-.75*min(1,(heard.near-.4)*2.5)
  // Things that are only there some nights bring their own noise with them.
  if(!submerged){for(const [k,v,at] of g.haunts||[])put(k,v,at);g.galley?.noises(put);const tune=g.galley?.band();if(tune)band=tune}
  const fogged=g.fog?.inside||0
  if(fogged>.05){for(const k of ['birds','pines','canopy','gale','harbour','market'])if(plan[k])plan[k]*=1-.6*fogged;if(fogged>.7&&!submerged&&this.due('foghorn',now,34,80))s.emit('foghorn',{at:someone(p,500,1300,8),v:.8})}
  for(const player of g.players||[]){
   const boat=player.ship
   if(boat&&away(boat,p)<40)this.latch('ship'+(boat.uid??boat.id),boat.cabinOpen,boat.cabinMotion,boat)
  }
  for(const b of province?.builds||[]){
   const d=away(b,p)
   if(d>30)continue
   if(b.entry)this.latch('home'+b.id,b.entry.open,b.entry.motion,b)
   for(const slot in b.joinery){
    const part=b.joinery[slot]
    if(part.kind==='door')this.latch(b.id+'/'+slot,part.open,part.motion,b)
   }
   if(!b.done){if(d<22&&!b.short&&this.due('work',now,1.1,1.7))s.emit(b.count%3?'hammer':'saw',{v:.8,at:{x:b.x,y:(b.y||0)+1,z:b.z}})}
   else if(b.kind==='cottage')put('fire',home===b?.3:.16,{x:b.x,y:(b.y??p.y)+.6,z:b.z,r:9})
   else if(b.kind==='smithy')put('forge',.42,{x:b.x,y:(b.y??p.y)+1,z:b.z,r:20})
  }
  if(outdoors&&!hush)this.wild(p,now,{ship:afloat,town,day,night,rain,storm,wet})
  if(!ship&&own.worn?.head==='stoveHead'&&g.pace>.75&&!g.swim&&this.due('stove',now,2,3.6))s.emit('hiss',{v:.16})
  if(!ship&&g.pace>.3&&!g.swim&&this.due('cloth',now,2.4,6))s.emit('cloth',{v:.6})
  if(submerged&&this.due('breath',now,3,8))s.emit('bubbles',{v:.7})
  const drawn=!ship&&g.aim&&own.tool==='bow'
  if(drawn&&!this.nocked)s.emit('bow-draw')
  this.nocked=drawn

  const danger=ship?this.sea(g,ship,now):this.land(g,p,province,now,!!walker)
  this.moments(g,p,now,{ship,town,danger,rain,night,inInn})
  let mood=danger||(heard?.quiet?'none':ship&&storm>.55?'storm':inInn||band&&plan.tavern>.2?'none':town&&!ship?night>.45?'evening':'haven':
   night>.68?'night':ship&&!ship.yard?hulls[own.ship?.hull]?.steam?'steam':'sail':rain>.35?'rain':'calm')
  if(g.p.flight&&!danger)mood='fly'
  // Drawing a house has a tune of its own.
  if(g.mode==='survey'&&['calm','haven','evening','rain'].includes(mood))mood='build'
  // Somebody who has sat down has nothing to do, and needs a tune for it.
  if(g.resting&&!danger&&mood!=='none'&&mood!=='storm')mood='bench'
  // A fight is over when it has been quiet for a while.
  const fighting=fierce(mood)
  if(fighting)this.hold={mood,until:now+6}
  else if(this.hold.until>now)mood=this.hold.mood
  if(mood==='tension')this.wary={until:now+8}
  else if(!fighting&&this.wary?.until>now&&!(this.hold.until>now))mood='tension'
  return {plan,spots,mood,level:tunnel?.7:submerged?.5:1,cave:caveObj?(caveObj.approach?.echo?.wet??.45):tunnel?.34:inGreat&&!inGreat.open?inGreat.kind==='capital'?.2:.13:0,room:roofed?.08:0,outdoors,submerged,band}
 }

 // ---- Living things ------------------------------------------------------
 wild(p,now,{ship,town,day,rain,storm,wet}){
  const s=this.sound,calm=storm<.35&&rain<.5
  if(!calm)return
  if(day>.35){
   if(!ship&&this.due('songbird',now,4,15))s.emit('songbird',{v:town?.5:1,at:someone(p,10,34,9)})
   if((wet>.4||town)&&this.due('gull',now,town?6:14,town?22:60))s.emit('gull',{at:someone(p,16,90,24)})
  }
  if(wet>.6&&this.due('fish',now,18,70))s.emit('fish',{at:someone(p,8,30,0)})
 }

 // ---- On deck ------------------------------------------------------------
 helm(g,ship,put,now,{storm,rain,night,town}){
  const s=this.sound,q=g.p.ship,v=abs(ship.speed||0),speed=clamp(v/17),rush=clamp((v-15)/13),yard=ship.yard
  const L=(ship.length||16)*.5,yaw=ship.yaw||0,part=(x,z,y=1.5)=>({x:ship.x+x*cos(yaw)-z*sin(yaw),z:ship.z+x*sin(yaw)+z*cos(yaw),y})
  put('lap',.12*(1-speed)*(1-storm*.7)*this.loose);put('timbers',(.08+.14*speed+.2*storm)*(yard?.5:1))
  const h=hulls[q.hull],pitch=({elf:1.27,orc:.74,dwarf:.85,human:1})[h?.people]||1
  put('rigging',h?.oared?0:yard?.07:.08+.12*speed+.1*storm+.16*rush)
  // The rush along the side rises and falls with the actual heave.
  const surge=1+clamp(g.seaWave?.(ship.x,ship.z,g.clock)||0,-1,1)*.36
  put('bow',.1*Math.sqrt(speed)*(1-.35*speed)*surge);put('wash',(.13*speed*speed+.012*speed+.1*rush)*(.6+.4*surge))
  // A forge boat is heard before anything else on her is.
  const steam=!!hulls[q.hull]?.steam
  const plant=hulls[q.hull]?.plant
  if(steam&&!q.lost){
   const work=yard||q.anchor?0:clamp(v/10)
   put('steamer',yard?.05:.12+(plant==='tug'?.38:.2)*work)
   if(work>.04&&!q.lift&&plant!=='tug')put('paddles',(plant==='liner'?.58:.42)*work)
   if(plant&&work>.15&&this.due('relief',now,8,16))s.emit('valve',{v:.1+.16*work,rate:plant==='tug'?.82:.94,at:part(0,-L*.13,3)})
  }
  // The town you are leaving is not news to the lookout.
  if(yard){this.was=null;if(town)this.landfall=town.port.id;return}
  if(this.due('groan',now,5-3*max(speed*.6,storm),16-9*max(speed,storm)))s.emit('groan',{v:.6+.5*storm,rate:pitch,at:part(between(-2,2),between(-L,L)*.7,.4)})
  if(q.sail>0&&!h?.oared&&!steam&&!q.anchor&&speed<.14&&this.due('luff',now,5,13))s.emit('luff',{at:part(0,-L*.2,7)})
  if(speed>.1&&this.due('rope',now,9,26))s.emit('rope',{rate:pitch+.1*rush,at:part(between(-2,2),between(-L,L)*.5,3)})
  const was=this.was
  this.was={sail:q.sail,anchor:q.anchor,oars:!!q.oars,brace:q.brace>7,repair:q.repair>0,board:!!q.board,fire:q.fire>0,low:q.hp<this.full(q)*.35,
   order:q.order,ammo:q.ammo,left:q.ready?.left>g.w.time,right:q.ready?.right>g.w.time,pilot:q.pilot,aground:q.aground,stern:q.ready?.stern||0,
   crew:q.crew,victories:q.victories,known:q.known?.length,port:q.port,storm:storm>.5,night:night>.7}
  // Nobody gives orders on a ship that is going down.
  if(!was||q.lost||q.hp<=0)return
  const n=this.was,crew=(who,event,o)=>s.bark(who,event,{at:part(who==='topman'?.6:who==='gunner'?-1.4:1.2,who==='topman'?-L*.2:L*.35,who==='topman'?12:2.6),rank:2,...o})
  // A forge boat's orders go down to the engine by bell, and nobody hauls on anything.
  if(steam&&n.sail!==was.sail){
   for(let i=0;i<min(3,abs(n.sail-was.sail)+1);i++)s.emit('engine-bell',{delay:i*.24,at:part(0,L*.3,2)})
   if(n.sail&&!was.sail&&!n.anchor)s.emit(plant==='liner'?'steam-whistle':'tug-whistle',{rate:plant==='tug'?.78:1,delay:.9,at:part(0,-L*.1,6)})
  }else if(h?.oared){
   // On the skiff the same lever sets the stroke. There is no canvas.
   if(n.sail&&!was.sail&&!n.anchor&&!n.oars)crew('bosun','oars')
  }else if(n.sail!==was.sail){
   s.emit(n.sail>was.sail?'sail':'furl',{at:part(0,-L*.2,6)})
   if(n.sail&&!was.sail)s.emit('pipe',{v:.8,delay:.1,at:part(1,L*.4,2)})
   // Every recorded sail1 call orders a reduction. The pipe already
   // answers the first canvas being set from bare poles.
   if(!n.anchor&&(n.sail!==1||was.sail>1))crew('bosun','sail'+min(3,n.sail),{delay:.35})
  }
  if(n.anchor!==was.anchor&&!n.board&&!was.board&&q.hp>0){
   s.emit(n.anchor?'anchor-drop':'anchor-raise',{at:part(2,-L*.8,.6)})
   crew('bosun',n.anchor?'anchor':'weigh',{delay:.3})
   if(!n.anchor)s.emit('heave',{delay:1.4,v:.8,at:part(0,-L*.6,2)})
  }
  if(q.burst&&!this.hauling){
   if(steam)s.emit('valve',{at:part(0,-L*.1,3)})
   else{
    s.emit('heave',{v:.9,at:part(0,0,2)})
    if(!h?.oared){
     s.emit('sail',{delay:.25,at:part(0,-L*.2,6)})
     crew('bosun','burst',{delay:.1})
    }
   }
  }
  if(!q.burst&&this.hauling&&!steam&&(q.breath??1)<.06)crew('bosun','blown',{delay:.4})
  this.hauling=!!q.burst
  if(n.oars&&!was.oars&&!steam)crew('bosun',q.oars<0?'back':'oars')
  if(n.brace&&!was.brace)crew('bosun','brace',{rank:3})
  if(n.repair!==was.repair)crew('bosun',n.repair?'repair':'mended')
  if(n.board&&!was.board){crew('bosun','board',{rank:3});s.emit('cheer',{delay:.7,at:part(0,0,2)})}
  if(n.fire&&!was.fire)crew('bosun','fire',{rank:3})
  if(n.low&&!was.low)crew('bosun','bad',{delay:.6})
  if(n.aground&&!was.aground){s.emit('run-aground',{at:part(0,-L*.5,0)});crew('bosun','aground',{delay:.6,rank:3})}
  if(n.stern>was.stern+3)crew('bosun',{fog:'smoke',claw:'claw',keg:'keg'}[q.fit?.stern]||'smoke')
  if(n.ammo!==was.ammo)crew('gunner',n.ammo in {chain:1,grape:1,hot:1}?n.ammo:'round')
  if(n.order!==was.order&&n.order==='gun')crew('gunner','crew')
  if(this.sighted){
   if(was.left&&!n.left)crew('gunner','readyleft')
   if(was.right&&!n.right)crew('gunner','readyright')
  }
  if(n.pilot&&!was.pilot)crew('topman','course')
  if(!q.winterCamp&&n.storm!==was.storm)crew('topman',n.storm?'storm':'clear'),n.storm&&s.score.sting('st-dread',.7)
  if(n.night&&!was.night)crew('topman','night',{delay:3})
  if(town&&this.landfall!==town.port.id&&!this.sighted){
   this.landfall=town.port.id
   crew('topman','land',{delay:.8})
  }
  if(this.due('watchbell',now,150,300))s.emit('bell-ship',{at:part(0,L*.5,2)})
 }
 full(q){return this.best=max(this.best||0,q.hp)}
 sea(g,ship,now){
  const s=this.sound,q=g.p.ship,f=g.w.fleet,foes=(f?.enemies||[]).filter(e=>e.hp>0)
  if(ship.yard){this.sighted=0;this.fleet.clear();return null}
  let near=1e9,boss=false
  for(const e of foes){
   if(e.merchant||e.raidFit&&e.quiet)continue
   const d=away(e,ship),id=abs(e.id),at=e,old=this.fleet.get(e.id)
   // A passing smuggler gets the lookout's "Sail in sight!" alone.
   // A fight with another boat is no reason to call our hands to quarters.
   if(e.smuggler&&e.chasing!==q.id||e.warrant&&(e.quarry!==q.id||e.withdraw)){
    if(d<620&&!old)s.bark('topman',crewKey('enemy',0),{rank:2,v:.58,at:{x:ship.x,z:ship.z,y:13}})
    if(d<620||old)this.fleet.set(e.id,{passing:!old?.hailed,hailed:old?.hailed,x:e.x,z:e.z,y:4,company:e.company})
    continue
   }
   if(e.tactic==='Turning away')continue
   near=min(near,d)
   if(d<340&&(e.hull==='crown'||e.hull==='brig'||foes.length>2))boss=true
   // Roaming captains speak for their whole squadron.
   // A challenged captain already speaks through the ship’s hails.
   if(e.ruse||prizeWatch(e,g.w.time)){this.fleet.delete(e.id);continue}
   if(e.raidFit)continue
   // Only the flagship hails. Use the watch captain who demands
   // colours, never the raider who asks for cargo.
   const company=e.warrant?1:e.company
   this.fleet.set(e.id,{hp:e.hp,hailed:old?.hailed,tactic:e.tactic,x:e.x,z:e.z,y:4,company})
   if(!old&&d<620)s.bark('topman','enemy',{rank:2,at:{x:ship.x,z:ship.z,y:13}})
   if(d<430&&!old?.hailed&&(!e.warrant||!e.wing)){
    this.fleet.get(e.id).hailed=true
    s.emit('horn',{at:e,v:.9});s.emit('quarters',{delay:1.6})
    s.bark('captain','hail',{id:company??id,at,rank:2,delay:3.4,wait:4,r:620,turn:id})
   }
   if(old&&/Retreat/.test(e.tactic||'')&&!/Retreat/.test(old.tactic||''))s.bark('captain','flee',{id:e.company??id,at,rank:1})
  }
  for(const [id,e] of this.fleet)if(!foes.some(q=>q.id===id)){
   this.fleet.delete(id)
   if(!e.passing&&!foes.length&&!this.sunk&&!(f?.events||[]).some(e=>e.id===id&&(e.kind==='sink'||e.kind==='prize')))s.bark('topman','fled',{rank:2,at:{x:ship.x,z:ship.z,y:13}})
  }
  this.sighted=foes.length&&near<700?near:0
  if(this.sighted)s.warm('sea')
  // What happened on the water since the last look.
  const top=this.seen??f?.events?.at(-1)?.n??0,own=q.id,deck={x:ship.x,z:ship.z,y:2.6}
  this.seen=top
  for(const e of f?.events||[])if(e.n>this.seen){
   this.seen=e.n
   const foe=this.fleet.get(e.id)||foes.find(q=>q.id===e.id)
   if(e.kind==='gun'){
    if(e.id===own&&!e.i)s.bark('gunner',e.bank==='deck'?'deck':e.bank,{at:deck,rank:2,wait:0,turn:e.n})
    else if(e.id<0&&!e.i&&foe&&!foe.raidFit&&!foe.ruse&&away(e,ship)<260)s.bark('captain','fire',{id:foe.company??abs(e.id),at:foe,wait:0,turn:e.n})
   }else if(e.kind==='hit'&&e.by){if(e.by===own&&lot('good',e.n)<.4)s.bark('gunner','good',{at:deck,delay:.7,turn:e.n})
   }else if(e.kind==='hit'&&!e.beast){
    if(e.id===own){if(lot('hit',e.n)<.6)s.bark('bosun','hit',{at:deck,rank:2,delay:.5,turn:e.n});if(lot('mast',e.n)<.12)s.emit('mast-crack',{v:.6,delay:.2,at:deck})}
    else if(e.id<0&&foe){
     if(lot('good',e.n)<.55)s.bark('gunner','good',{at:deck,delay:.7,turn:e.n})
     else if(!foe.raidFit&&!foe.ruse&&away(foe,ship)<200)s.bark('captain','hurt',{id:foe.company??abs(e.id),at:foe,delay:.4,turn:e.n})
    }
   }else if(e.kind==='splash'&&e.id===own&&lot('miss',e.n)<.3)s.bark('gunner','miss',{at:deck,delay:.8,turn:e.n})
   else if((e.kind==='sink'||e.kind==='prize')&&e.id<0){
    this.sunk=now
    s.emit('mast-crack',{at:{x:e.x,z:e.z,y:5}});s.emit('cheer',{delay:1.2,at:deck})
    s.bark(e.kind==='prize'?'bosun':'topman',e.kind==='prize'?'won':'sunk',{at:deck,rank:3,delay:.9,turn:e.n})
    if(!e.captain&&lot('sunk',e.n)<.6)s.bark('captain','sunk',{turn:e.n,id:e.company??abs(e.id),at:{x:e.x,z:e.z,y:4},delay:.3})
    if(!foes.some(q=>q.id!==e.id))s.score.sting('st-victory',.85)
   }
  }
  if(this.sunk&&now-this.sunk>20)this.sunk=0
  return near<320?boss?'boss':'sea':near<760?'tension':null
 }
 shot(k,e,gain=1){
  const s=this.sound,ear=s.ear||e,at={x:e.x,y:e.y??1.6,z:e.z},d=away(at,ear),delay=min(1.6,d/340)
  if(e.proof){
   // The shore and deck renderers can both see one shot while boarding.
   if(e.n<=this.lastProof)return
   this.lastProof=e.n
   const key=k==='splash'?'ball-splash':d<135?'cannon-near':'cannon-far'
   s.emit(key,{at,delay,v:(s.talking?.24:.6)*gain})
  }else if(k==='cannon'){
   // Between eighty and two hundred metres one hears both the crack and the hills.
   const far=clamp((d-70)/140)
   if(far<1)s.emit('cannon-near',{v:gain*(1-.6*far),at,delay})
   if(far>.15)s.emit('cannon-far',{v:gain*far,at,delay:delay+.03})
  }else if(k==='splash')s.emit('ball-splash',{v:gain,at,delay})
  else s.emit(k==='splinter'?'hull-hit':k==='cast'?'bolt':k==='whistle'?'ball-by':k,{v:gain,at,delay})
  if(k==='whistle')s.emit('ball-splash',{v:.8*gain,at,delay:delay+.25})
 }

 // ---- On land ------------------------------------------------------------
 land(g,p,province,now,shore){
  const s=this.sound,own=g.p.id,foes=(province?.enemies||[]).filter(e=>!e.trainer&&!e.calm&&away(e,p)<70)
  let near=1e9,hunted=false
  if(foes.length&&!this.banditPrefetched){this.banditPrefetched=true;s.prefetchNearby?.({speakers:['bandit-1','bandit-2','bandit-3','bandit-4']})}
  // One of a camp says something now and then, as long as none of them is after
  // anybody. The clock says which of them.
  const idlers=new Map()
  for(const e of foes)if(e.group&&!idlers.has(e.group)){
   const all=(province.enemies||[]).filter(q=>q.group===e.group&&q.hp>0),turn=this.turn('camp'+e.group,g.w.time,27)
   idlers.set(e.group,turn===null||all.some(q=>q.target)?null:{turn,who:whose(all,q=>q.id,turn)})
  }
  for(const e of foes){
   const d=away(e,p),at=e,id=number(e.id),kind='bandit'
   const old=this.foes.get(e.id),now_={fled:e.fled,surrendered:e.surrendered,target:e.target,hp:e.hp,wind:e.wind,waits:e.waits,x:e.x,z:e.z}
   this.foes.set(e.id,now_)
   const local=speaks(e.people)||e.handler
   if(local&&old&&old.hp>0&&d<32){
    const event=e.hp<=0?'die':e.surrendered&&!old.surrendered?'surrender':e.fled&&!old.fled?'fear':
     e.hp<old.hp?'hurt':null
    if(event)s.bark(kind,event,{id,at,rank:2,turn:g.w.time,rest:event==='hurt'?4:8})
   }
   if(e.hp<=0)continue
   near=min(near,d)
   if(e.target===own)hunted=true
   if(!old)continue
   // A crew on its own deck has other things on its mind than the road.
   if(e.merchant){
    const by=e.kind==='captain'?'Master':'Sailor'
    if(!this.boarded||now>this.boarded+40){
     this.boarded=now
     s.bark('bandit-1','deck',{by,at,rank:3,wait:2,take:0})
    }else if(e.target===own&&old.target!==own)s.bark('bandit-4','deck',{by,at,rank:2,wait:.8,chance:.5})
    else if(e.hp<old.hp&&e.hp<34)s.bark('bandit-4','deckflee',{by,at,delay:.5,chance:.8})
    continue
   }
   if(e.sailor){
    if(e.kind==='captain'){if(old.waits&&!e.waits)s.bark('captain','deck',{id:e.captain??id,at,rank:3,wait:2});continue}
    if(!this.boarded||now>this.boarded+40){this.boarded=now;s.bark(kind,'deck',{id,at,rank:3,wait:2})}
    else if(e.target===own&&old.target!==own)s.bark(kind,'deck',{id,at,rank:2,wait:.8,chance:.5})
    else if(e.wind&&!old.wind&&e.target===own)s.bark(kind,'attack',{id,at,chance:.4,wait:0})
    if(e.hp<old.hp&&e.hp<34&&foes.filter(q=>q.hp>0).length<3)s.bark(kind,'deckflee',{id,at,delay:.5,chance:.8})
    continue
   }
   // One speaker for the whole encounter, even when the watch changes.
   const cry=(key,opts)=>{
    if(local){
     const bear=e.handler&&Object.values(province.tracks||{}).find(b=>b.den===e.handler&&b.hp>0&&away(e,b)<14)
     return s.bark(kind,bear&&key==='idle'?'bear':bear&&key==='spot'?'charge':key,{id,at,...opts})
    }
    const event=key==='spot'?'seen':key==='idle'&&opts.turn%2?'boast':key
    const voice=companyVoice(e.faction,event,id)
    if(voice)return s.bark(voice.who,voice.event,{by:factions[e.faction].name,id,at,...opts})
    return s.bark(kind,key,{id,at,...opts})
   }
   if(e.beast||e.fled||e.surrendered)continue
   if(e.target&&old.target!==e.target)cry('spot',{rank:e.target===own?2:1,wait:.8,turn:'at'+e.target})
   else if(e.wind&&!old.wind&&e.target)cry('attack',{chance:.5,wait:0,turn:Math.round(e.wind*10)})
   else if(d<30&&idlers.get(e.group)?.who===e&&e.act!=='sleep')cry('idle',{r:30,turn:idlers.get(e.group).turn})
   if(e.hp<old.hp&&foes.length>1&&e.hp<34&&!foes.some(q=>q!==e&&q.hp>0&&away(q,p)<24))s.bark(kind,'flee',{id,at,delay:.8,chance:.6,turn:'flee'+e.id})
  }
  for(const id of this.foes.keys())if(!foes.some(e=>e.id===id))this.foes.delete(id)
  if(near<44||armed(g.p))s.warm('fight')
  // The watch. Spoken lines come from the server and carry their own text.
  const j=province?.justice,voice=watchVoice[this.town?.port.id]
  let chased=false
  if(shore)for(const q of g.players||[]){
   const r=q.justice,at0=q.id===own?p:q.travel
   if(!r)continue
   if(q.id===own&&(r.level>0&&r.pursuit))chased=true
   const key='said'+q.id
   if(r.silence>g.w.time&&r.line&&this[key]!==r.line){
    this[key]=r.line
    if(at0&&away(at0,p)<18){
     const guard=(j?.guards||[]).filter(e=>!e.down).sort((a,b)=>away(a,at0)-away(b,at0))[0]
     const port=r.voicePort||q.district||r.port,near=guard&&away(guard,p)<45
     this.watchUntil=now+5
     const call=lawPart(port,r.line)
     s.say(call?.text||r.line,{voice:call?.voice||watchVoice[port]||watches[port]?.voice||voice,at:near?{x:guard.x,y:guard.y+1.6,z:guard.z}:null,rank:3,wait:2,group:'watch',subtitle:false})
     if(r.level>0&&!this.rang){this.rang=true;s.emit('bell-alarm',{delay:.4,at:someone(p,30,46,9)})}
    }
   }else if(!(r.silence>g.w.time))this[key]=null
   if(q.id===own&&!r.level)this.rang=false
   if(q.id===own&&(r.level||r.until>g.w.time))this.freed=now+60
  }
  for(const e of j?.guards||[]){
   const d=away(e,p),old=this.guards.get(e.id)
   this.guards.set(e.id,{wind:e.wind,hp:e.hp})
   if(d>40||e.down||!old)continue
   const kind=watchVoice[e.port]||watches[e.port]?.voice||voice,id=number(e.id)
   if(!e.target&&!chased&&d<9&&now>(this.watchUntil||0)&&now>(this.freed||0)&&this.due('patrol',now,36,65)){
    const people=e.people||watches[e.port]?.people||shores[e.port]?.people?.[0]
    if(speaks(people)){
     if(s.bark('watch','patrol',{id,at:e,people,r:22,rest:36}))this.watchUntil=now+6
     continue
    }
    const lines=s.voiceList?.barks?.[kind]?.patrol
    if(!lines)continue
    const said=this.patrol??=new Map()
    for(let take=0;take<lines.length;take++){
     const text=lines[take][2]
     if(said.get(text)>now)continue
     if(s.bark(kind,'patrol',{id,at:e,r:22,take})){said.set(text,now+210);this.watchUntil=now+6}
     break
    }
   }
  }
  // A watchman with his stick up is a fight as well, whoever began it.
  const struck=(j?.guards||[]).some(e=>!e.down&&e.target===own&&e.wind>g.w.time&&away(e,p)<9)
  const camp=near<13||hunted||struck,beast=camp?null:this.beasts(g,p,province,now)
  return camp?'skirmish':beast==='fight'?'beast':g.thief?.running?'chase':chased||near<36||beast?'tension':null
 }
 // What the woods are up to. A bear that has seen you is a held note; a bear
 // that is coming is a drum.
 beasts(g,p,province,now){
  const s=this.sound,own=g.p.id;let state=null
  for(const [id,e] of Object.entries(province?.tracks||{})){
   const old=this.game?.get(id),d=away(e,p);(this.game??=new Map()).set(id,{hp:e.hp,target:e.target})
   if(e.hp<=0){if(old?.hp>0&&old.target===own&&animalSpec(e.kind)?.warn&&d<40)s.score.sting('st-victory',.5);continue}
   if(e.target===own&&d<60)state='fight'
   else if(!state&&animalSpec(e.kind)?.warn&&e.target&&d<34)state='near'
  }
  if(this.game)for(const id of this.game.keys())if(!province?.tracks?.[id])this.game.delete(id)
  if(!state&&!p.deck&&!p.row&&g.wild?.fierce?.(p.x,p.z,30))state='near'
  if(state)s.warm('fight')
  return state
 }
 // What runs, winds, pumps and burns in the mines.
 underground(g,c,p,put,now){
  const st=g.w.province?.caves?.[c.id],clock=g.w.time,near=(x,z,r=50)=>hypot(x-p.x,z-p.z)<r
  for(const r of c.rails||[]){
   const q=cartPose(c,r,st);if(q.v>.25&&near(q.x,q.z,70))put('ride-board',min(.6,.12+q.v*.075),{x:q.x,y:q.y+.3,z:q.z,r:60})
  }
  for(const l of c.lifts||[]){
   const y=liftY(l,st),was=this.lifts?.[l.id];(this.lifts??={})[l.id]={y,at:now}
   if(was&&abs(was.y-y)>.004&&near(c.x+l.x,c.z+l.z))this.lifts[l.id].until=now+.5
   else if(was?.until)this.lifts[l.id].until=was.until
   if(this.lifts[l.id].until>now)put('mine-winch',.5,{x:c.x+l.x,y:c.y+y+2,z:c.z+l.z,r:46})
  }
  for(const q of c.pumps||[])if(st?.pumps?.[q.id])put('mine-pump',.46,{x:c.x+q.at[0],y:c.y+q.at[1]+.8,z:c.z+q.at[2],r:42})
  for(const d of c.doors||[])if(st?.fuses?.[d.id]>clock)put('mine-fuse',.5,{x:c.x+d.at[0],y:c.y+d.at[1]+.6,z:c.z+d.at[2],r:34})
  if((c.passages||[]).some(t=>t.timber)&&this.due('mine-timber',now,14,38))this.sound.emit('creak',{v:between(.35,.7),rate:between(.55,.72),at:{x:p.x+between(-9,9),y:(p.y||0)+2.4,z:p.z+between(-9,9)}})
 }
 blow(m){
  const s=this.sound,g=s.game
  if(!g||!s.master)return false
  const own=m.id===g.p.id,at=m.at||m.pos,me=g.walker||g.p.ship,heavy=/crush|heavy|smash/.test(m.move||m.kind),k=m.kind
  const foe=g.w.province?.enemies?.find(e=>e.id===m.enemy)
  const guard=g.walker&&g.w.province?.justice?.guards?.find(e=>e.id===m.enemy)
  const put=(key,v=1,o)=>s.emit(key,{v,at:at&&Number.isFinite(at.x)?{x:at.x,y:at.y,z:at.z}:undefined,...o})
  const cry=(event,o)=>{
   const e=foe||guard
   if(!e||guard||e.trainer)return
   const id=number(e.id)
   s.bark(foe?'bandit':watchVoice[guard.port]||'watch-fort',event,{id:number(e.id),at:e,wait:0,...o})
  }
  // One's own ball is heard to land before the server has said what it did. The
  // cry of whoever it hit comes with the answer.
  const thud=()=>{
   if(!m.wound?.ball){put('thump',1.25);put('flesh',1.35,{delay:.024});return}
   const {ball,hard,part}=m.wound
   // Close and dry for the shooter, at the target for everybody else.
   const place=own?{at:undefined}:{}
   put('cloth',1.7,{...place,rate:1.65})
   if(hard)put('thud',.62+.7*ball,{...place,rate:part==='head'?1.52:1.25-.22*ball,delay:.036})
  }
  if(m.early){if(k==='deflect')put('parry',.85);else thud();return true}
  const voice=m.wound?.voice
  if(voice){
   const beast={marshdrake:'slap',vesksnapper:'slap',barrowhound:'dog-whine',warbear:'huff',irontusk:'moose',redthroat:'dog-whine',wolf:'dog-whine',fox:'dog-whine',deer:'blow',bear:'huff',moose:'moose',hare:'dog-whine',raccoon:'dog-whine'}[voice]||fieldcraft[voice]?.alarm
   const key=beast||(m.fatal?'dying':m.wound.part==='chest'&&m.wound.hard?'winded':'pain')+'-'+voice
   put(key,1.16,{rate:beast&&['fox','hare','raccoon'].includes(voice)?1.48:1,r:60})
   if((m.gun||m.move==='shot')&&!m.told)thud()
  }
  if(m.pan){put('pan',.8);if(m.fatal)put('thump');return true}
  if(k==='dodge'){if(own)s.emit('cloth',{v:1.6}),s.emit('step-'+this.ground(),{v:1.2,delay:.12});return true}
  if(k==='bash'){if(own)s.emit('swing-heavy');return true}
  if(k==='arrow'){put('bow-loose',own?1:.9);if(!own&&m.hostile&&at&&away(at,me)<40)s.emit('arrow-by',{v:.7,delay:away(at,me)/46,at:someone(me,.8,1.6,1.5)});return true}
  if(k==='stick'){put(m.ground?'arrow-earth':'arrow-wood',m.ground?.9:1);return true}
  if(k==='miss'){put(heavy?'swing-heavy':'swing',1.2);return true}
  if(k==='evade'){s.emit('arrow-by',{v:.4});return true}
  if(m.master){
   put('parry',1.14,{rate:1.07})
   put('draw-point',.83,{delay:.068})
   put('thump',.95,{delay:.14})
   return true
  }
  if(m.finisher){
   if(m.finisher==='disarm')put('sword-drop',1,{delay:.14})
   else if(m.finisher==='gap')put('armor',.83,{rate:1.3})
   else put(m.finisher==='down'?'collapse':'thump',1.12,{delay:.13})
  }
  if(m.wood){put('arrow-wood',1.2);put('thump',.86,{delay:.018});return true}
  if(k==='deflect'||k==='parry'){if(!m.told)put('parry',k==='parry'?1.15:.85);return true}
  if(k==='block'){put('block');return true}
  if(k==='crack'){put('block',1.2);put('armor',.8,{delay:.03});return true}
  if(k==='hurt'){
   if(m.move!=='shot')put(m.move==='arrow'?'arrow-flesh':heavy?'thump':'flesh',own?1.15:.9)
   if(own&&g.p.armor)put('armor',.6)
   if(own&&g.p.worn?.head==='stoveHead')put('hiss',.26)
   return true
  }
  if(k==='ram'){put('thump',1.35);put('ride-bump',1);if(m.fatal)put('collapse',.9,{delay:.55});return true}
  // The rest are the player's own blows.
  if(k==='pierce'||k==='head'){if(!m.gun)put('arrow-flesh',k==='head'?1.2:1)}
  else if(k==='break'){put('thump',1.1);put('clash',.6,{delay:.04})}
  else if(own&&(g.p.tool==='axe'||g.p.tool==='boardingaxe')){
   put('thump',heavy?1.48:1.19,{rate:.82})
   put('cloth',1.5,{rate:1.36,delay:.016})
   if(guard||foe?.plate)put('armor',.76,{delay:.031})
  }else if(own&&g.p.tool==='knife'){
   put('cloth',1.45,{rate:1.7})
   put('thud',.66,{rate:1.55,delay:.012})
  }
  else{
   put('flesh',heavy?1.2:1)
   // Steel only rings on steel. Somebody in a shirt does not.
   if(foe&&/captain|vanguard|outrider/.test(foe.kind)||guard)put(heavy?'clash':'armor',heavy?.45:.6)
   else if(heavy||k==='counter'||k==='riposte')put('thump',.95,{delay:.015})
  }
  if(m.fatal){
   if(!voice)cry('die',{rank:2,chance:.85})
   const list=g.w.province.enemies||[]
   if(own&&foe?.group!=null&&!list.some(e=>e!==foe&&e.hp>0&&e.group===foe.group))s.emit('last-blow',{v:1})
   if(foe&&list.filter(e=>e.group===foe.group).length>1&&!list.some(e=>e!==foe&&e.hp>0&&away(e,me)<50))s.score.sting('st-victory',.5)
  }else if(!voice)cry('hurt',{chance:.5})
  return true
 }

 // ---- Streets and turning points -----------------------------------------
 folk(event,o={}){
  const s=this.sound,p=s.ear,town=this.town
  if(!p||!town)return false
  // Code that draws the crowd may name real people in game.folk = [{x,y,z}].
  const crowd=s.game?.folk?.length?s.game.folk:this.crowd(town)
  const by=crowd.map(q=>({q,d:away(q,p)})).filter(e=>e.d<17)
  const q=o.turn===undefined?by.sort((a,b)=>a.d-b.d)[Math.floor(random()*2)]:whose(by.filter(e=>e.d<14),e=>e.q.who?.key??e.q.voice??0,o.turn)
  return !!q&&s.bark('folk',event,{person:q.q.who,id:q.q.voice??Math.round(q.q.x*3+q.q.z*7),at:{x:q.q.x,y:(q.q.y||0)+1.5,z:q.q.z},...o})
 }
 crowd(town){
  if(this.crowded?.town!==town){
   const list=town.lots.filter(q=>q.type==='stall').map(q=>({...town.world(q.x,q.z),y:q.y}))
   const inn=town.lots.find(q=>q.room)
   if(inn)list.push({...town.world(inn.x+inn.room.host.x,inn.z+inn.room.host.z),y:inn.y})
   this.crowded={town,list}
  }
  return this.crowded.list
 }
 moments(g,p,now,{ship,town,danger,rain,night,inInn}){
  const s=this.sound,q=g.p
  // Named people greet whoever walks up to them.
  if(town&&!ship&&g.mode==='play'&&!danger&&!g.opening?.quiet){
   if(this.prefetchedPort!==town.port.id){
    this.prefetchedPort=town.port.id
    const book=cast[town.port.id],speakers=[],lines=[]
    for(const n of town.npc||[]){
     const role=book?.[n.role]
     if(role?.name)speakers.push(role.name)
     if(role?.say)lines.push({text:role.say,voice:role.name||'',priority:3})
    }
    if(watchVoice[town.port.id])speakers.push(watchVoice[town.port.id])
    speakers.push('folk-1','folk-2','folk-3')
    s.prefetchNearby?.({speakers,lines})
   }
   for(const n of town.npc){
    const d=away(n,p)
    if(d<22){
     const who=cast[town.port.id]?.[n.role]?.name
     if(who)s.prefetchNearby?.({speakers:[who]})
    }
    if(d>5.5||abs((n.y||0)-(p.y||0))>3||abs(wrap(angle(p,n)-(p.yaw||0)))>1.2)continue
    const who=cast[town.port.id]?.[n.role]?.name
    if(!who||this.greeted?.[who]>now-240)break
    ;(this.greeted??={})[who]=now;this.met??=new Set()
    // Nobody cries their wares over supper, or in the rain.
    const again=this.met.has(who)||n.role==='market'&&(night>.5||rain>.3||inInn)
    this.met.add(who)
    s.bark(who,again?'again':'meet',{at:{x:n.x,y:n.y+1.55,z:n.z},rank:2,r:38})
    break
   }
   const drawn=armed(q)&&!q.gear?.sheathed
   if(drawn&&!this.drawn&&this.folk('drawn',{rank:2,wait:.5}))this.drawn=true
   else if(!drawn&&this.drawn){this.drawn=false;this.folk('relief')}
   const street=this.turn('street'+town.port.id,g.w.time,31)
   if(!drawn&&street!==null){
    const talk=['greet','greet','talk']
    if(rain>.3)talk.push('rain','rain')
    if(night>.6)talk.push('night','night')
    if(g.w.time%2400<260||g.w.time%2400>2300)talk.push('morning','morning')
    if(p.y<3.2)talk.push('boat')
    this.folk(talk[Math.floor(lot('talk',town.port.id,street)*talk.length)],{turn:street})
   }
  }
  if(town?.port.id!==this.port){
   this.port=town?.port.id
   if(town&&this.port!==undefined&&this.started)s.emit('bell-town',{at:{...town.world(8,town.street),y:20},v:ship?.8:1})
  }
  // The mill watch rings twice when the wind begins blowing sparks
  // across the quay towards the mills. Give the vane some play before resetting.
  if(this.port==='powder'){
   const drift=sin(windAt(g.w.time).yaw-town.yaw)
   if(drift>.15&&this.millWind===false){
    for(const delay of [0,1.15])s.emit('bell-town',{at:powderSquare(town).bell,v:s.talking?.28:.66,delay})
   }
   if(Math.abs(drift)>.15)this.millWind=drift>0
  }else this.millWind=undefined
  const dark=night>.55
  if(this.dark!==undefined&&dark!==this.dark&&town)for(let i=0;i<3;i++)s.emit('bell-town',{delay:i*2.6,v:.8,at:{...town.world(8,town.street),y:20}})
  // The clock strikes at six, nine, twelve and three, so that nobody has to look up.
  const hours=(g.w.time%2400+620)/100%24,hour=Math.floor(hours)
  // After skipping time, don't ring a whole hour just before the next one.
  if(hours-hour<.04&&this.hour!==undefined&&hour!==this.hour&&hour%3===0&&hour>=6&&hour<=21&&town&&dark===this.dark)for(let i=0;i<((hour+11)%12)+1;i++)s.emit('bell-town',{delay:.4+i*1.7,v:.45,at:{...town.world(8,town.street),y:20}})
  this.hour=hour
  this.dark=dark
  const known=q.ship?.known?.length||0,down=q.hp<=0||q.dead
  if(this.started){
   if(known>this.known)s.score.sting('st-landfall')
   if(down&&!this.downed){s.score.sting('st-defeat');const e=g.w.province.enemies?.find(e=>e.hp>0&&e.target===q.id);if(e)s.bark('bandit','win',{id:number(e.id),at:e,delay:1.2,rank:2})}
  }
  this.known=known;this.downed=down;this.started=true
 }
 // ---- Keys asked for by older code ---------------------------------------
 ground(){
  const {walker,town,local,inInn,inHall,inGreat,home,chart,tunnel}=this.surface||{},p=walker
  if(!p)return 'grass'
  if(inInn||home)return 'board'
  if(inGreat)return inGreat.open&&inGreat.kind!=='forge'?'board':'stone'
  if(inHall)return inHall.kind==='glass'||inHall.kind==='scales'?'stone':'board'
  if(tunnel)return 'stone'
  if(town){
   const {x,z}=local
   if(town.decks.some(d=>/pier|knee|slip|trail/.test(d.type)&&abs(x-d.x)<d.w/2&&z<d.front&&z>d.back))return 'wood'
   if(town.reserved(p.x,p.z))return town.port.kind==='marsh'?'wood':/wood/.test(town.port.kind)?'gravel':'stone'
  }
  // On a floor of one's own it is whatever the floor was laid in.
  const under=p.y>.1&&this.sound?.game?.w?.province?.builds?.find(b=>b.kind==='deck'&&b.done&&abs(b.x-p.x)<=1.5&&abs(b.z-p.z)<=1.5&&abs(p.y-b.y)<.4);if(under)return under.block&&!under.joinery?.floor?'stone':'board'
  if(p.y<.6)return p.y<.28?'sand':'gravel'
  return walker&&p.y>2.4?'forest':'grass'
 }
 key(k,amount){
  const s=this.sound,g=s.game
  // A sale is answered by the person one is talking to.
  if((k==='coin'||k==='success'||k==='page'&&amount===undefined||k==='haul')&&s.partner&&s.page)setTimeout(()=>s.partner&&s.bark(s.partner,'deal',{rank:2}),650)
  if(k==='sheathe')return amount>.5?'draw':k
  if(k==='plop'&&g?.swimmer?.submerged)return 'bubbles'
  if(k==='splash'&&amount===.88)return 'plunge'
  if(!g||!(g.pace>.05)||g.swim||g.mode!=='play')return k
  if(k==='step')return 'step-'+this.ground()
  if(k==='wood'&&amount>.8){const at=this.ground();return 'step-'+(at==='grass'||at==='forest'?'wood':at)}
  if(k==='gravel'){const at=this.ground();return 'step-'+(at==='grass'||at==='forest'||at==='wood'?'gravel':at)}
  if(k==='splash'&&amount>.8)return 'step-shallow'
  return k
 }
}
