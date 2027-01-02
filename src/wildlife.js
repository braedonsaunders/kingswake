import {zoneOf} from '../shared/duel.js'
import {spotting} from '../shared/life.js'
import {newGround} from './newGround.js'
import {teams} from '../shared/warAnimals.js'
import {fieldCalls} from './fieldCalls.js'
import {fieldcraft} from '../shared/fieldcraft.js'
import {marshLife} from './marshLife.js'
import {timberHound} from './dog.js'
import {dressPatrol,watchBird} from './workingBeasts.js'
import {watchMill} from './millwright.js'
import {watchNet} from './lastHaul.js'
import {wingHunt,hatchTime} from '../shared/wingHunts.js'
import {wingSigns} from './wingHunts.js'
import {prepareHatch} from './hatch.js'
import {carrySigns} from './longCarry.js'
import {haddo} from './haddo.js'
import {prepareCrag} from './crag.js'
import {prepareIron} from './cinder.js'
import {hollowSigns} from './hollows.js'
import {prepareIsland} from './sedge.js'
import {isCurtain} from './streamQueue.js'
import {saltRing,dressDeep,trimOf} from './drowned.js'
import {warmLayout} from './webgpu/warmLayout.js'
import {actorAction,actorStep} from './tread.js'
import {signs,baskingLog} from './animalTracks.js'
import {makeWildSigns} from './wildSigns.js'
import {packetThieves} from './packetThieves.js'
import {makeFisher} from './fishingBirds.js'
import {winterView} from './winter.js'
import {lichen,approachDens,callWood,burntWatch} from './greatBeasts.js'
import {overCrag,galeTrack,awake,dens,groves,wildGround} from '../shared/greatBeasts.js'
import {beastScale,attacks,bodyHeight,quarry} from '../shared/hunt.js'
import * as T from 'three'
import {flock} from './gulls.js'
import {instanced} from './props.js'
import {lotAt,lotEdge} from '../shared/farmland.js'
import {makeBeast,dressBeasts,warmEyes} from './beasts.js'
import {flies,floats,passage,passing} from '../shared/flush.js'
import {makeHeron,makeEagle,warmBirds} from './wildfowl.js'
import {herds,herdById,roam,perchHeight,herdSize,activeHerd,creatures,habitat,roomForAnimal} from '../shared/wildlife.js'
import {nearbyGrove} from '../shared/grove.js'
import {walled} from '../shared/sightline.js'
import {clearSight,visualHeight,pixelHeight} from '../shared/sight.js'
import {undergrowth,plant} from './undergrowth.js'
import {seasonAt} from '../shared/season.js'

const {sin,cos,hypot,atan2,min,max,abs,floor}=Math
const wrap=a=>atan2(sin(a),cos(a))
const birds={heron:550,eagle:700,osprey:400,cormorant:400}
const _v=new T.Vector3(),_p=new T.Vector3(),_d=new T.Vector3()
// The birds above the wake and in the furrows have no hunt tracks.
// Keep one pair in each place and use the same models as the harbour.
function followers(root,g,chart,country){
 const time={value:0},gulls=flock(2,time),place=new T.Object3D()
 gulls.mesh.boundingSphere=new T.Sphere(new T.Vector3(0,7,0),115)
 gulls.mesh.visible=false
 gulls.mesh.living.warm=true
 root.add(gulls.mesh)
 const came=newGround(country)
 let crows,field=null,behind=95,heading=0
 function furrow(q){
  if(field&&came()?.(field.x-3,field.z-3,6))field=null
  if(!country||field&&hypot(field.x-q.x,field.z-q.z)<64)return
  field=null
  // Pick a fixed patch within each square, well clear of the hedge.
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const x=(floor(q.x/54)+i+.31)*54,z=(floor(q.z/54)+j+.67)*54
   if(hypot(x-q.x,z-q.z)>51||lotAt(x,z).crop!==4||country.mix(x,z)[5]<.85||lotEdge(x,z)<9)continue
   if(groundClear(x,z)&&groundClear(x+2.3,z-1.2)){
    field={x,z,y:[chart.height(x,z),chart.height(x+2.3,z-1.2)]}
    if(!crows){crows=instanced('crow',2);root.add(crows)}
    return
   }
  }
 }
 function groundClear(x,z){
  return chart.height(x,z)>1&&!country.yard?.(x,z)&&country.nearWater(x,z)>3&&roomForAnimal(g.w.province.builds||[],x,z)
 }
 return (dt,q,scan,season)=>{
  const day=(g.day??1)>.2,ship=!g.walker&&g.p?.ship
  const moving=ship?.active&&!ship.anchor&&abs(ship.speed)>1&&day&&season.ice<.2
  if(scan&&day&&g.walker&&season.snow<.3)furrow(q)
  if(crows){
   crows.visible=!!(field&&day&&g.walker&&season.snow<.3)
   if(crows.visible){
    const {x,y,z}=field
    for(let i=0;i<2;i++){
     const a=g.clock*2.3+i*3.8
     place.position.set(x+i*2.3,y[i],z-i*1.2)
     place.rotation.set(-.47*max(0,sin(a*2))**3,i*2.7+.35*sin(a*.45),0,'YXZ')
     place.updateMatrix();crows.setMatrixAt(i,place.matrix)
    }
    crows.commit()
   }
  }
  // Approach from astern. On losing the wake, fall back out of sight.
  if(!ship?.active||hypot(ship.x-q.x,ship.z-q.z)>130)behind=95
  else behind=min(95,max(24,behind+dt*(moving?-8:6)))
  gulls.mesh.living.warm=!!ship?.active
  gulls.mesh.visible=behind<95
  if(!gulls.mesh.visible)return
  if(behind>92)heading=ship.yaw
  heading+=wrap(ship.yaw-heading)*min(1,dt*1.4)
  const u=sin(heading),v=cos(heading),clock=time.value=g.clock
  gulls.mesh.position.set(ship.x,0,ship.z)
  for(let i=0;i<2;i++){
   const t=clock*(.58+i*.09)+3.2*i,s=sin(t),c=cos(t)
   const along=behind+9*c+4*i,side=13*s
   const turn=atan2(7.6*c,(ship.speed||0)+5.2*s)
   gulls.place(i,side*v-along*u,6+1.8*sin(.73*t)+3*i,side*u+along*v,-heading-turn,.11*cos(.73*t),-.36*s,min(1,(95-behind)/24))
  }
  gulls.done()
 }
}

// These beasts finish their fall in place without a separate carcass.
const fallsInPlace=(kind,team)=>team==='hound'||team==='charger'||dens[kind]?.deep||dens[kind]?.hollow

// Puts the nearest animals on the ground and lets them notice you.
export function makeWildlife(scene,chart,g,quality,palette){
 if(g.p?.travel)approachDens(g.p.travel)
 const calls=fieldCalls(g)
 const live=new Map(),splash=(x,z,size)=>g.ripple?.(x,z,size),ground=(x,z)=>chart.height(x,z),limit=quality==='low'?12:26,seen=new Map()
 let frostCall=-1,nextScan=-1,scanned=false,near=[],builds=[],nextBleat=0,zoom=false
 g.crowns=new Set()
 const root=new T.Group();root.name='Wildlife';scene.add(root)
 const nets=watchNet(root,g,palette),mill=watchMill(root,g,chart,palette)
 const wings=wingSigns(root,chart,g,palette)
 const marsh=marshLife(root,chart,g)
 const crossing=carrySigns(root,chart,g,palette)
 const hollow=hollowSigns(root,chart,g,palette),ridge=haddo(root,chart,g,palette)
 const winter=winterView(root,chart,palette,g)
 const watch=burntWatch(root,chart,palette),rings=saltRing(root,palette,g)
 warmBirds(root,g.p?.ship?.active);warmEyes(root);prepareIsland(root);prepareIron(root);prepareCrag(root);prepareHatch(root)
 const prints=signs(root,chart),fieldSigns=makeWildSigns(root,chart,g),logs=new Map(),country=chart.source?.country||chart.country
 // Low omits the wake flock. A harbour still has gulls, so reserve
 // its pose alongside the other empty draws on a sailing start.
 if(quality==='low'&&g.p?.ship?.active){
  const {mesh}=flock(1,{value:0})
  mesh.visible=false;mesh.living.warm=true
  root.add(mesh)
 }
 const birdsAtWork=quality==='low'?null:followers(root,g,chart,country)
 // A basking log is often the first oak and moss outside town. Draw
 // neither surface, but prepare both with the real scene and lights.
 const sample=baskingLog(root,{x:0,z:0,log:{kind:'moss',y:0,yaw:0}},palette)
 for(const mesh of sample.children){
  mesh.geometry=mesh.geometry.clone()
  warmLayout(sample,mesh)
 }
 // Keep the survey nearest the eye first. A jump across several towns
 // must not do the whole new district (or obsolete work) in one frame.
 const jobs=new Map(),came=newGround(country,250,1200)
 let settling=false
 function renew(under){
  fieldSigns.renew(under)
  // A half-built herd must not publish old heights after the cache clears.
  for(const [key,p] of jobs)if(under(p.x-400,p.z-400,800))jobs.delete(key)
  for(const [id,log] of logs)if(under(log.position.x,log.position.z,0)){
   log.removeFromParent();logs.delete(id)
  }
  settling=true
 }
 let lastX,lastZ
 function defer(key,finish,x,z){
  if(!jobs.has(key))jobs.set(key,{finish,x,z})
 }
 function work(q){
  const until=performance.now()+2
  while(jobs.size){
   let best=Infinity,first
   for(const [key,p] of jobs){
    const d=(p.x-q.x)**2+(p.z-q.z)**2
    if(d<best){best=d;first=key}
   }
   if(!jobs.get(first).finish(until))break
   jobs.delete(first)
   if(performance.now()>=until)break
  }
 }
 function planAhead(q,radius){
  const dx=q.x-lastX,dz=q.z-lastZ,d=hypot(dx,dz)
  lastX=q.x;lastZ=q.z
  if(!(d>1))return
  const x=q.x+dx/d*140,z=q.z+dz/d*140
  const cell=v=>floor(v/560)
  for(let i=cell(x-radius);i<=cell(x+radius);i++)for(let j=cell(z-radius);j<=cell(z+radius);j++){
   if(i>=cell(q.x-radius)&&i<=cell(q.x+radius)&&j>=cell(q.z-radius)&&j<=cell(q.z+radius))continue
   herds(chart,(i+.5)*560,(j+.5)*560,0,defer)
  }
 }
 // Zero-alloc undergrowth height estimate matching woodlandFloor density.
 function brushAt(x,z,y,snow){
  if(!country||snow>.65)return 0
  let maxH=0
  for(let s=0;s<3;s++){
   const u=(((Math.imul(floor(x*2)+s*37,2654435761)^Math.imul(floor(z*2)-s*19,2246822519))>>>0)/4294967296)
   const v=(((Math.imul(floor(z*2)+s*53,2654435761)^Math.imul(floor(x*2)+s*11,2246822519))>>>0)/4294967296)
   const r=(((Math.imul(floor(x+z)+s*71,2654435761))>>>0)/4294967296)
   if(undergrowth(country,x,z,y,s===0,u,v,r)&&plant.high>maxH)maxH=plant.high
  }
  return maxH*(1-snow*.6)
 }
 function enter(h,k){
  let body
  if(!h.team&&birds[h.kind]){
   const fowl=h.fishing?makeFisher(h,{palette,g}):h.kind==='heron'?makeHeron(h,{chart,g,splash}):makeEagle(h,{chart,g,palette,splash})
   root.add(fowl.group);return {body:fowl,fowl,h,k,ox:0,oz:0,scare:0}
  }
  const kind=h.kind==='deer'?k?'doe':'buck':h.kind,scale=h.scale??beastScale(h,k)
  body=teams[h.team]?.air?watchBird(h.team,scale):h.team==='hound'?timberHound(scale):winter.fighter(kind)||makeBeast(kind,{crowns:g.crowns,seed:h.seed*10+k,scale,index:k,prey:k===0&&h.prey,close:quality!=='low'})
  if(!body)return null
  if(dens[kind]?.deep)dressDeep(body,palette)
  if(h.team)body.tack=dressPatrol(body,h.team)
  if(!h.passenger){body.group.shotBones=body.bones;body.group.shotId=h.id+'/'+k;body.group.shotAs={kind:h.kind,scale}}
  root.add(body.group)
  return {body,h,k,scale:body.group.scale.x,ox:0,oz:0,vx:0,vz:0,scare:0,yaw:null,pitch:0,y:null}
 }
 const drop=(id,a)=>{a.body.group.removeFromParent();a.body.dispose();live.delete(id)}
 // Never pop an animal out of view while the player can clearly see it.
 function inSight(a,q,camera,snow){
  if(!a.at||a.at.d>64||!a.body?.group?.visible)return false
  const vh=visualHeight(a.h.kind,beastScale(a.h,a.k))
  _v.set(a.at.x,a.at.y+vh*.6,a.at.z).project(camera)
  if(abs(_v.z)>1||abs(_v.x)>1.02||abs(_v.y)>1.02)return false
  return clearSight(chart,q.x,q.y,q.z,a.at.x,a.at.y,a.at.z,vh,g.w.province.felled,builds,brushAt,snow)
 }
 // The same skeleton as a browsing animal. Interpolate the last server
 // steps and play the anticipation, contact and follow-through locally.
 function tracked(a,e,clock,dt,q,camera,snow){
  const {body,h,k}=a,G=body.group,move=attacks[e.move]
  const alert=e.listen>clock,aim=!!(alert||e.target||e.flee>clock||e.flush),lag=1-Math.exp(-dt*(e.running?32:16))
  const at=g.w.province.tracks?.[G.shotId]===e?actorStep(a,e,g.w,G.shotId):e
  const {x,z}=at,d=hypot(x-q.x,z-q.z),deep=dens[e.den]?.deep,wet=deep||floats(h.kind)||dens[h.kind]?.water,aloft=e.phase==='fly'||e.phase==='land'
  const level=deep?e.y-(e.fell?max(0,clock-e.fell)**2*2.7:0):e.dip||h.sky||e.team&&aloft||h.kind==='galebreaker'||h.kind==='borrower'||wingHunt(h.kind)?at.y??e.y:h.kind==='pineweaver'||dens[e.den]?.ice||e.flush||e.passage||h.trunk||h.perch?e.y:wet?0:perchHeight(chart,h,x,z)
  const wave=wet&&!aloft?g.seaWave?.(x,z,clock)||0:0
  // Keep the back at the waterline. Only a rising strike carries the
  // shoulders through. A grounded pike rolls onto its flank instead.
  const jaw=e.den==='ironjaw'
  const heave=jaw&&e.move==='upstrike'&&e.swung&&!(e.caught>clock)?max(0,1-abs(clock-e.swung-.16)/.56):0
  const keel=h.kind==='borrower'&&e.fell?max(chart.height(x,z),level-4.9*max(0,clock-e.fell)**2):jaw?min(level,e.caught>clock?-.18:-.54+.94*heave):level
  const y=keel+wave-(e.tide||0)+(e.den==='sedgemaw'?(e.bellow>clock?-.76:e.target?e.stage===2?-.68:-.99:-1.545)+(e.move==='upwell'&&e.swung?.62*max(0,1-abs(clock-e.swung-.18)/.61):0):deep?0:h.kind==='marshdrake'?-.398+(e.running?.184:e.wind?.095:0):dens[h.kind]?.water?-.44:(h.kind==='muskrat'?-.127:h.kind==='beaver'?-.208:h.kind==='otter'?-.398:0)*(k===h.n&&h.brood?h.brood[2]:1))
  if(body.trim)body.trim.visible=d<(jaw?35:84)
  if(body.teeth)body.teeth.visible=d<24
  if(deep&&d<90){
   const dx=sin(e.yaw),dz=-cos(e.yaw)
   if(e.open>clock&&e.speed>1&&clock>(a.foam||0)){
    g.trails?.pass(e.id,x,z,e.yaw,9,11,2.1)
    if(!jaw)for(const side of [-1,1])g.ripple?.(x+dx*3-dz*side,z+dz*3+dx*side,1.16,{wet:1.35})
    a.foam=clock+.085
   }
   if(e.wind&&clock>(a.crest||0)){
    if(e.den==='drowned')g.ripple?.(e.mark.x,e.mark.z,3.3,{wet:1.4})
    const u=min(5,hypot(e.x-e.mark.x,e.z-e.mark.z))
    g.ripple?.(x+u*dx,z+u*dz,3.6,{wet:1.6})
    g.trails?.pass(e.id,x,z,e.yaw,8,9,2.4)
    a.crest=clock+.09
   }
   if(e.swung&&a.broke!==e.swung&&clock-e.swung<.45){
    a.broke=e.swung
    for(let i=-4;i<=4;i+=2)splash(x+i*dx,z+i*dz,2.3)
    if(d<12)g.shake?.(.25)
   }
  }
  if(e.phase!==a.phase&&(wet||e.dip)){
   const landed=a.phase==='land'
   a.phase=e.phase
   if(landed||['dive','rise','dash'].includes(e.phase)){
    splash(x,z,1.25);g.sound?.near(e.phase==='dash'?'wings':h.kind==='beaver'?'slap':'plop',{x,y:0,z},q)
   }
  }
  if(e.flush&&!e.flush.paddle&&flies(h.kind)&&a.flight!==e.flush.at){
   a.flight=e.flush.at
   g.sound?.near(wet&&h.kind!=='swan'?'duck':'wings',{x,y,z},q)
  }
  if(wet&&e.speed>.18&&!aloft&&y>-.52&&d<70&&clock>=(a.wake||0)){
   splash(x,z,e.phase==='dash'?.64:.25);a.wake=clock+(e.phase==='dash'?.11:.65)
  }
  if(!k&&h.kind==='canadaGoose'&&d<100&&g.mode==='play'&&!(frostCall>clock)){
    g.note?.('Geese heading south. The shallows will freeze soon. Check the winter racks.')
    frostCall=clock+2400*19
  }
  calls(a,e,clock,q,x,y,z,d,snow)
  a.yaw=at.angle??e.yaw
  const u=sin(a.yaw)*.55,v=cos(a.yaw)*.55
  const targetPitch=h.sky?e.pitch||0:h.kind==='rattlesnake'?0:h.kind==='borrower'&&e.phase==='perch'&&level>ground(x,z)+.6?0:jaw?.205*heave:dens[e.den]?.ice||body.bones?.arm1?0:h.trunk?(e.climb<0?-1.35:1.32):wet||aloft||h.log||h.perch?0:max(-.5,min(.5,atan2(ground(x+u,z-v)-ground(x-u,z+v),1.1)))
  a.pitch+=(targetPitch-a.pitch)*min(1,dt*8)
  const fraction=t=>min(1,max(0,t)),warning=!!e.warn
  const wind=e.wind?fraction(1-(e.launch-clock)/move.wind):0
  if((h.kind==='marshdrake'||e.den==='sedgemaw')&&d<38&&e.hp>0&&(e.wind||warning||e.running)&&clock>=(a.boil||0)){
   a.boil=clock+.137
   const f=sin(a.yaw),back=cos(a.yaw)
   for(const k of [-.48,.65,1.38])g.ripple?.(x+k*f,z-k*back,k>1?1.02:1.45,{shade:true})
   for(const side of [-1,1]){
    const k=1.22+.52*sin(clock*9+side),drift=side*(.39+.15*cos(clock*17))
    g.ripple?.(x+k*f+drift*back,z-k*back+drift*f,.43+.097*sin(clock*26),{bubbles:true})
   }
  }
  const {swung}=actorAction(a,e,clock)
  const swing=swung?fraction(1-(clock-swung)/.48):0
  const flinch=fraction(((e.flash||0)-clock)/.26),fall=e.fell?fraction((clock-e.fell)/(h.kind==='hollowking'?2.55:.64)):0
  // In the glass the horizon is further off. Feather the outer range
  // by the bird's position, including its whole arc away from the flock.
  if(wet){
   const size=min(1,max(0,((g.scope?.on?740:390)-d)/85))
   G.scale.setScalar(a.scale*size)
   if(!size){G.visible=false;a.at={x,y,z,d};return}
  }
  if(h.kind==='canadaGoose')G.scale.setScalar(a.scale*(e.appear??1))
  G.visible=wet||aloft||!!h.trunk||!!h.perch||roomForAnimal(builds,x,z)
  if(h.kind==='pineweaver'&&!e.target&&!e.fell&&d>14)G.visible=false
  const hit=e.wound,jolt=flinch*(hit?.hard?.26:.13)
  a.y=a.y==null||abs(a.y-y)>4?y:a.y+(y-a.y)*lag
  G.position.set(x,a.y,z)
  const rise=h.kind==='marshdrake'&&e.wind?.175*wind:0
  G.rotation.set(a.pitch+rise+(e.bellow>clock?.14:0),-a.yaw,(e.bank||0)+jolt*(hit?.side||0),'YXZ')
  if(e.kind==='cinderback'){
   a.heat=fall?0:e.heat??.38
   a.cooled=!fall&&e.cooled>clock
  }
  const bear=e.kind==='bear'||e.kind==='warbear'||e.kind==='cinderback',rear=e.kind==='pineweaver'&&e.wind?sin(Math.PI*wind*.85):bear?(warning?1:e.move==='maul'||e.move==='coalroar'?wind:0):0
  const pounce=e.pounce&&e.stalk?sin(Math.PI*fraction((clock-e.pounce)/.48)):0
  body.update(clock+k*3,dt,at.speed??e.speed,{
   stage:e.stage,angry:!!e.target,shed:e.shed?fraction((clock-e.shed)/4.6):0,
   dusk:e.den==='lasthatch'?fraction((250-abs(hatchTime(g.w)))/132):0,
   loose:e.loose&&clock-e.loose,secondBow:e.secondBow&&clock-e.secondBow,lineSide:e.crossing===7?-1:1,
   ground,floor:(h.kind==='borrower'||h.kind==='longcarry'||wingHunt(h.kind))&&!aloft&&level<ground(x,z)+.6?ground:null,watch:e.kind==='pineweaver'?sin(atan2(q.x-x,z-q.z)-a.yaw):0,sit:e.sit,cooled:a.cooled,heat:a.heat,dry:e.dry>clock,plates:e.plates,caught:e.caught>clock,call:e.call?fraction(1-(clock-e.call)/1.9):0,rear,tuck:e.tuck,beat:h.sky||e.flush||e.passage||h.perch?e.beat:0,air:aloft,spread:e.move==='castbranch'&&e.wind?.57*sin(wind*Math.PI):0,dive:h.kind==='galebreaker'?aloft&&e.move==='stoop'&&e.launch-clock<1.48:e.phase==='dive'?fraction(-level*2):0,rise:e.phase==='rise'?fraction(-level*2):0,swim:wet?1:0,graze:e.feeding>clock?.97:e.stalk?.38:e.bow&&clock-e.bow<3?sin(Math.PI*(clock-e.bow)/3):aim?0:e.rest,up:aim&&!warning?.72:0,wind,swing:pounce||swing,move:pounce?'leap':move?.pose||e.move,zone:zoneOf(e),side:zoneOf(e)==='left'?-1:zoneOf(e)==='right'?1:e.beat%2?1:-1,
   run:e.running?fraction((clock-e.running+.1)/.28):pounce,flinch,fall,part:hit?.part,
   tired:deep&&fall?fall:e.open>clock?fraction((e.open-clock)*2):0,alert:warning||alert?1:0,forage:aim?0:e.forage||0
  },d,e)
  body.tack?.(d)
  if(e.den)callWood(g,a,e,q)
  if((e.kind==='galebreaker'||e.kind==='borrower')&&d<46){
   if(aloft&&!a.flying)g.sound?.near('wings',{x,y,z},q)
   if(!aloft&&a.flying)g.sound?.near('stomp',{x,y,z},q)
   if(!aloft&&e.speed&&clock>=(a.plant||0)){
    a.plant=clock+.39
    g.sound?.near('stomp',{x,y,z},q,.53)
   }
   a.flying=aloft
  }
  const cue=warning?e.warn:e.wind
  if(cue&&cue!==a.cue&&d<36){
   a.cue=cue
   const key=warning?(bear?'huff':dens[e.kind]?.voice||fieldcraft[e.kind]?.alarm||e.kind):move.sound
   if(e.move!=='whitehart'&&(!warning||e.kind!=='wolf'||!k))g.sound?.near(key,{x,y:y+.9,z},q)
  }
  if(e.kind!=='hollowking'&&d<22&&e.running&&clock>(a.foot||0)){
   a.foot=clock+(e.kind==='wolf'?.16:.22)
   g.sound?.near(wet?'splash':e.kind==='wolf'?'step-grass':'stomp',{x,y,z},q,.86)
  }
  if(d<22&&e.fell&&!a.thud&&e.kind!=='hollowking'){
   a.thud=true;g.sound?.near('thud',{x,y,z},q,min(1,bodyHeight(e)))
  }
  a.scare=0;a.ox=a.oz=a.vx=a.vz=0
  a.at={x,y:a.y,z,d,speed:e.speed,height:bodyHeight(e)}
  if(!e.team&&!e.den&&!e.submerged&&e.hp>0&&a.y>-.5&&e.phase!=='below'&&body.mesh.visible&&G.visible)spot(h,k,x,a.y,z,d,camera,dt,snow)
 }
 const painted=new Map(),stories=new Map()
 function markTrees(q,v){
  for(const [id,h] of Object.entries(groves)){
   const near=hypot(q.x-h.x,q.z-h.z)<112&&wildGround(v,h)&&!v.felled[h.mark]
   let g=painted.get(id)
   if(near&&!g){
    const n=nearbyGrove(chart.source||chart,h.x,h.z,26).find(n=>n.id===h.mark)
    if(!n)continue
    g=lichen(n,palette)
    painted.set(id,g);root.add(g)
   }
   if(g)g.visible=near
  }
 }
 const supper=packetThieves(g,enter)
 let clock=null
 return {live,
  // Prime one herd cell at a time before the first scan, the same as
  // when we look ahead of a moving player.
  *survey(q){
   approachDens(q)
   const r=passing(g.w,g.w.province.taken||{})?1700:g.scope?.on?1020:710
   for(let i=floor((q.x-r)/560);i<=floor((q.x+r)/560);i++)for(let j=floor((q.z-r)/560);j<=floor((q.z+r)/560);j++){
    herds(chart,(i+.5)*560,(j+.5)*560,0)
    yield
   }
  },
  // Whether anything that bites is about, within r metres.
  fierce(x,z,r){for(const a of live.values())if(quarry[a.h?.kind]?.warn&&a.at&&!a.scare&&hypot(a.at.x-x,a.at.z-z)<r)return true;return false},
  offer(q,add){
   marsh.offer(q,add)
   fieldSigns.offer(q,add,live,prints.near())
   for(const [id,h] of Object.entries(groves)){
    const v=g.w.province,e=v.tracks?.['den:'+id+'/0']
    if(!e||e.hp<=0||e.target||e.angry>g.w.time)continue
    if(hypot(e.x-q.x,e.z-q.z)<7)add(.96,e,{text:'Listen to '+h.name,go:()=>{
     const i=stories.get(id)||0
     g.places.say(h.name,h.lines[i],{now:true,reading:true,time:6,kind:'Ent'})
     stories.set(id,(i+1)%h.lines.length)
    }})
    const mark=painted.get(id)
    if(mark?.visible&&hypot(mark.position.x-q.x,mark.position.z-q.z)<4)
     add(.92,mark.position,{soft:true,text:'Read the gold rings',go:()=>g.note('Under the care of '+h.name+'. Spare this tree. Keep fire away.')})
   }
  },
  update(dt,camera){
   const w=g.w.time,{tracks={},taken={}}=g.w.province,season=seasonAt(g.w),snow=season.snow
   clock=w
   supper(w,dt)
   const q=camera.position,me=g.walker,far=me?230:430
   const peak=dens.galebreaker
   const range=hypot(q.x-peak.x,q.z-peak.z)
   const high=range<3210&&!tracks[galeTrack]&&!(taken[galeTrack]>w)&&!g.p?.gifts?.windcall&&
    (!me||me.swim||me.row||me.deck||range>110)&&wildGround(g.w.province,peak)
   const under=came()
   if(under)renew(under)
   const scan=g.clock>nextScan||zoom!==!!g.scope?.on
   crossing(q,g.w.province,w)
   nets(q,g.w.province,w)
   mill(q,g.w.province,w,dt)
   wings(q,g.w.province,w,snow)
   marsh.update(q)
   rings(q,g.w.province)
   watch(q,g.w.province,w)
   hollow(q,g.w.province,w,dt);ridge(q,g.w.province,w,dt)
   winter(q,snow,dt)
   birdsAtWork?.(dt,q,scan,season)
   if(scan){
    approachDens(q)
    if(!isCurtain())for(const kind of ['drowned','ironjaw']){
     const a=dens[kind]
     if(hypot(q.x-a.x,q.z-a.z)<620)trimOf(kind,palette)
    }
    markTrees(q,g.w.province)
    zoom=!!g.scope?.on
    nextScan=g.clock+.7
    const crossing=passing(g.w,taken)
    const radius=crossing?1700:zoom?1020:710
    for(const [key,p] of jobs)if(abs(p.x-q.x)>radius+420||abs(p.z-q.z)>radius+420)jobs.delete(key)
    near=herds(chart,q.x,q.z,radius,g.mode==='loading'?null:defer)
    // The arrival camera sweeps back across the pier. It says nothing
    // about where the player will walk after skipping the shot.
    planAhead(g.opening?.active&&me?me:q,radius)
    if(settling){
     const byId=new Map(near.map(h=>[h.id,h]))
     for(const a of live.values()){
      const h=byId.get(a.h.id)
      if(h&&h.kind===a.h.kind)a.h=h
     }
     settling=jobs.size>0
    }
    builds=(g.w.province.builds||[]).filter(b=>abs(b.x-q.x)<far+125&&abs(b.z-q.z)<far+125)
    const want=[],keep=new Set(),banks=new Set()
    for(const h of near){
     const out=!activeHerd(h,g.w),water=floats(h.kind)
     const gap=hypot(h.x-q.x,h.z-q.z)
     // A skein stays together even when the ground animal budget is full.
     if(h.sky){
      if(out)continue
      const at=roam(chart,h,0,clock)
      if(hypot(at.x-q.x,at.z-q.z)>(zoom?700:310))continue
      for(let k=0;k<herdSize(h,g.w);k++){
       const id=h.id+'/'+k
       if(taken[id]>w)continue
       keep.add(id)
       if(!live.has(id))live.set(id,enter(h,k))
      }
      continue
     }
     if(birds[h.kind]){
      const id=h.id+'/0'
      if((!out||tracks[id])&&!(taken[id]>w)&&gap<birds[h.kind]){
       keep.add(id)
       if(!live.has(id))live.set(id,enter(h,0))
      }
      continue
     }
     if(h.log&&gap<150){
      banks.add(h.id)
      if(!logs.has(h.id))logs.set(h.id,baskingLog(root,h,palette))
     }
     if(gap>(water?crossing?1700:1010:h.woods?(g.scope?.on?700:168):far+(h.local?24:85)))continue
     for(let k=0;k<herdSize(h,g.w);k++){
      const id=h.id+'/'+k,e=tracks[id]
      if(!e&&(out||taken[id]>w))continue
      if(water){
       if(!e&&gap>(zoom?815:465)){
        if(!crossing||!flies(h.kind))continue
        const at=passage(chart,h,k,roam(chart,h,k,clock),g.w,taken[id])
        if(!at||hypot(at.x-q.x,at.z-q.z)>(zoom?815:465))continue
       }
       keep.add(id)
       if(!live.has(id)){const a=enter(h,k);if(a)live.set(id,a)}
       continue
      }
      const p=e||roam(chart,h,k,clock)
      const d=hypot(p.x-q.x,p.z-q.z)
      if(h.trunk||h.perch||roomForAnimal(builds,p.x,p.z))want.push([e?.target&&d<38?d-100:d,h,k])
     }
    }
    // At sea there is no server actor until somebody steps ashore.
    // Keep the same skeleton when the shared hunt takes over.
    if(high){
     keep.add(galeTrack)
     if(!live.has(galeTrack)){
      const a=enter({id:'den:galebreaker',den:'galebreaker',kind:'galebreaker',scale:1,seed:1},0)
      if(a)live.set(galeTrack,a)
     }
    }
    // A boat can follow a diving loon over several cell boundaries.
    for(const id in tracks){
     const e=tracks[id]
     if(g.mode==='loading'&&dens[e.den]?.ice||keep.has(id)||e.hp<=0&&!(live.has(id)&&fallsInPlace(e.den,e.team)))continue
     if(dens[e.den]?.deep&&isCurtain())continue
     if((e.team||e.den||e.jobSpawn||e.testing)&&hypot(e.x-q.x,e.z-q.z)<(id===galeTrack?3210:far+40)){
      keep.add(id)
      if(!live.has(id)){const k=e.index||0,a=enter({id:e.group,team:e.team,den:e.den,scale:e.scale,kind:e.kind,x:e.x,z:e.z,r:30,n:k+1,seed:k+1},k);if(a){a.prints=[{x:e.x,z:e.z,yaw:e.yaw||0}];a.side=1;live.set(id,a)}}
      continue
     }
     if(!floats(e.kind)||hypot(e.x-q.x,e.z-q.z)>(zoom?815:465))continue
     keep.add(id)
     if(!live.has(id)){
      const h=herdById(chart,e.group),a=h&&enter(h,e.index)
      if(a)live.set(id,a)
     }
    }
    for(const [id,log] of logs)if(!banks.has(id)){log.removeFromParent();logs.delete(id)}
    want.sort((a,b)=>a[0]-b[0])
    let n=0
    for(const [d,h,k] of want){
     if(d>far&&!g.scope?.on)break
     if(n++>=limit&&d>105&&!tracks[h.id+'/'+k])continue
     const id=h.id+'/'+k;keep.add(id)
     if(!live.has(id)){
      // Avoid popping a newly-entered animal right in front of the player at close range.
      if(scanned&&d<20&&!tracks[id]){
       const p=roam(chart,h,k,clock),ay=p.y??perchHeight(chart,h,p.x,p.z)
       if(clearSight(chart,q.x,q.y,q.z,p.x,ay,p.z,visualHeight(h.kind,beastScale(h,k)),g.w.province.felled,builds,brushAt,snow))continue
      }
      const a=enter(h,k);if(a)live.set(id,a)
     }
    }
    for(const [id,a] of live)if(!keep.has(id)&&a.scare<=0&&!inSight(a,q,camera,snow))drop(id,a)
    scanned=true
   }
   if(jobs.size)work(q)
   prints(live,q,clock,snow)
   fieldSigns.update(q,clock,defer)
   for(const [id,a] of live){
    if(a.h.brood&&a.k>=herdSize(a.h,g.w)){drop(id,a);continue}
    if(a.h.kind==='loon'&&season.ice>0){a.body.group.visible=false;a.at=null;continue}
    if(id===galeTrack&&high){
     const flight=overCrag(w,chart.height(peak.x,peak.z))
     tracked(a,{...flight,id,kind:'galebreaker',den:'galebreaker',hp:peak.quarry.hp,beast:true,scale:1},clock,dt,q,camera,snow)
     continue
    }
    if((a.h.den||a.h.team)&&!tracks[id]||tracks[id]?.fell!=null&&!fallsInPlace(a.h.kind,a.h.team)){drop(id,a);continue}
    if(!a.fowl&&tracks[id]){tracked(a,tracks[id],clock,dt,q,camera,snow);continue}
    if(taken[id]>w){drop(id,a);continue}
    const {h,k,body}=a,p=tracks[id]||roam(chart,h,k,clock),kind=creatures[h.kind]
    if(!activeHerd(h,g.w)&&!tracks[id]&&!floats(h.kind)){if(!inSight(a,q,camera,snow))drop(id,a);continue}
    if(quarry[h.kind]&&!a.fowl){
     if(!floats(h.kind)&&!habitat(chart,h,p.x,p.z)){body.group.visible=false;a.at=null;continue}
     const crossing=passage(chart,h,k,p,g.w,taken[id])
     tracked(a,{...crossing||p,kind:h.kind,scale:beastScale(h,k),beast:true,hp:quarry[h.kind].hp},clock,dt,q,camera,snow)
     continue
    }
    if(!a.fowl&&!roomForAnimal(builds,p.x,p.z)){body.group.visible=false;a.at=null;continue}
    body.group.visible=true
    let x=p.x,z=p.z,speed=p.speed,yaw=p.yaw
    // How close is anybody?
    let foe=null,gap=1e9
    const look=o=>{if(!o)return;const d=hypot(o.x-x,o.z-z);if(d<gap){gap=d;foe=o}}
    let closest
    for(const player of g.players){
     if(player.guards?.beasts>0||awake(player,'beastward',w))continue
     const prev=foe
     look(player.travel||(player.ship?.active&&player.ship))
     if(foe!==prev)closest=player
    }
    const loud=1.25
    // The pebble hums to them. So does a lute, if it is not the reel.
    if(a.fowl){
     const e=a.fowl.tend(p,foe,gap,(kind.shy||12)*loud,clock,dt,q,ground);a.at=e
     if(!e.hidden&&h.fishing)calls(a,e,clock,q,e.x,e.y,e.z,e.d,snow)
     if(!e.hidden)spot(h,k,e.x,e.y-.3,e.z,e.d,camera,dt,snow)
     continue
    }
    const shy=kind.shy*loud*(closest?.keeps?.includes('chord')?.45:1)*(closest?.tuneEnd>g.w.time&&closest.tune!=='tune-reel'?.4:1)
    if(h.kind==='sheep'&&gap<58&&clock>=nextBleat){
     nextBleat=clock+12+13*((h.seed+k*.17)%1)
     g.sound?.near('baa',{x,y:ground(x,z)+.85,z},q)
    }
    // Sheep have no combat track. Yield from the shared grazing mark,
    // so walking into the field late needs no accumulated flight timer.
    a.scare=0
    if(foe&&gap<shy){
     const k=min(5,shy-gap)/max(.8,gap),dx=(x-foe.x)*k,dz=(z-foe.z)*k
     if(habitat(chart,h,x+dx,z+dz)&&roomForAnimal(builds,x+dx,z+dz)){
      x+=dx;z+=dz;yaw=atan2(dx,-dz);a.scare=1
     }
    }
    // Round the trees, not through them.
    if(!kind.wet&&hypot(x-q.x,z-q.z)<80){
     if(!a.trees||clock>a.look){a.look=clock+1.2+h.seed;a.trees=nearbyGrove(chart.source||chart,x,z,9).filter(n=>n.type==='tree'&&!g.w.province.felled?.[n.id])}
     let px=0,pz=0
     for(const n of a.trees){const dx=x-n.x,dz=z-n.z,d=hypot(dx,dz)||.01,r=(n.r||.45)+(h.kind==='moose'||h.kind==='bear'?.8:.42);if(d<r){px+=dx/d*(r-d);pz+=dz/d*(r-d)}}
     if(habitat(chart,h,x+px,z+pz)&&roomForAnimal(builds,x+px,z+pz)){x+=px;z+=pz}
    }
    if(!habitat(chart,h,x,z)){body.group.visible=false;a.at=null;continue}
    if(a.at&&dt>.0001&&dt<.2){
     const dx=x-a.at.x,dz=z-a.at.z
     speed=min(body.way?.run||3,hypot(dx,dz)/(dt+(a.skip||0)))
     if(speed>.07)yaw=atan2(dx,-dz)
    }
    a.yaw=a.yaw===null?yaw:a.yaw+wrap(yaw-a.yaw)*min(1,dt*(a.scare>0?6:3))
    const G=body.group,d=hypot(x-q.x,z-q.z),bed=chart.height(x,z)
    a.y=bed
    if(d<70){const f=chart.height(x+sin(a.yaw)*.8,z-cos(a.yaw)*.8),b=chart.height(x-sin(a.yaw)*.8,z+cos(a.yaw)*.8);a.pitch+=(max(-.5,min(.5,atan2(f-b,1.6)))-a.pitch)*min(1,dt*6)}
    G.position.set(x,bed,z);G.rotation.set(a.pitch,-a.yaw,0,'YXZ')
    if(d>90&&(a.skip=(a.skip||0)+dt)<.06&&a.at)continue
    const rest=a.scare>0?0:p.rest,bearing=foe?wrap(atan2(foe.x-x,z-foe.z)-a.yaw):0,aware=gap<shy*2.4&&abs(bearing)<2
    body.update(clock+k*3,a.skip&&d>90?a.skip:dt,speed,{graze:!aware&&rest*(sin(clock*.23+h.seed*20+k)>-.3?1:0),look:aware?max(-1,min(1,bearing/1.1)):0,up:aware?.3:0},d)
    a.skip=0
    a.at={x,y:a.y,z,d,speed}
    if(body.mesh?.visible!==false)spot(h,k,x,a.y,z,d,camera,dt,snow)
   }
  }
 }
 // Seen properly: on screen, recognisable size, unobstructed by terrain/walls/brush, held ~1 s, never during a fight.
 function spot(h,k,x,y,z,d,camera,dt,snow){
  if(['menu','loading','dialog'].includes(g.mode)||g.opening?.quiet||g.fight||g.wounds?.on||g.mode==='nav'&&g.helm?.combat)return
  const at=g.walker||g.p?.ship
  if(at&&g.w?.province?.enemies?.some(e=>e.hp>0&&!e.calm&&e.target===g.p?.id&&hypot(e.x-at.x,e.z-at.z)<48))return
  const scope=!!g.scope?.on
  if(g.p.beasts?.includes(h.kind)||d>(scope?700:88)*spotting(g.p))return
  const vh=visualHeight(h.kind,beastScale(h,k))
  const px=pixelHeight(vh,d,camera.fov||68,typeof window!=='undefined'?window.innerHeight||1080:1080)
  if(px*spotting(g.p)<(scope?14:20))return
  _v.set(x,y+vh*.55,z)
  _p.copy(_v).project(camera)
  if(_p.z<0||_p.z>1||abs(_p.x)>(scope?.25:.78)||abs(_p.y)>.8)return
  const q=camera.position
  _d.copy(_v).sub(q);const dist=_d.length()
  if(dist>.5&&chart.ray?.(q,_d,dist-.35))return
  const town=g.townAt?.()
  if(town&&walled(town,q,_v))return
  if(!clearSight(chart,q.x,q.y,q.z,x,y,z,vh,g.w.province.felled,builds,scope?null:brushAt,snow))return
  // Members of the same flock count only once in a frame.
  const prev=seen.get(h.kind)
  if(prev?.at===g.clock)return
  const t=(prev&&g.clock-prev.at<.26&&g.clock>prev.at?prev.t:0)+dt
  seen.set(h.kind,{t,at:g.clock})
  if(t>=1&&t-dt<1)g.report?.('spot',{herd:h.id,scope});else if(t>3.5)seen.delete(h.kind)
 }
}
export {dressBeasts}
