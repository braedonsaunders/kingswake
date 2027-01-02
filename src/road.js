import {nearbyGround} from '../shared/lakeside.js'
import {dressAs} from './folk.js'
import {newGround} from './newGround.js'
import {campBlade} from '../shared/weapons.js'
import {regionTier,tierOf} from '../shared/ladder.js'
import {prepareHand} from './armsHands.js'
import {sendRaven} from './workingBeasts.js'
import {wingPose,silhouette,wyvern} from './wingPose.js'
import {single} from './props.js'
import {seeded} from '../shared/rules.js'
import {riverChain} from './camps.js'
import {livery,kit,wrap} from './bandColours.js'
import {blaze,burning} from './flames.js'
import {dogOf} from '../shared/dogs.js'
import {makeDog} from './dog.js'
import {impacts} from './impacts.js'
import * as T from 'three'
import {actorAction,actorStep,actorTime} from './tread.js'
import {camps as marches,byRoad} from '../shared/marches.js'
import {looksLike} from '../shared/raids.js'
import {distance} from '../shared/rules.js'
import {makeCombat,dodgeStep} from './combat.js'
import {canGuard} from '../shared/duel.js'
import {outfitCaptain} from './heavy.js'
import {heavy,signature} from '../shared/heavy.js'
import {outfit} from './wardrobe.js'
import {makePerson} from './people.js'
import {dressArmour} from './armourFit.js'
import {uniformOf} from '../shared/armourRack.js'
import {wear,master,dressed,dresses} from './figures.js'
import {shouldered} from './throng.js'
import {errand} from './errands.js'
import {deckStand,deckStandYaw,deckGrade} from './deckPeople.js'

const {sin,PI}=Math
const colours={
 gate:{hair:0x655142,top:0x9d2f24,bottom:0x372d2a,second:0xc69140,skin:1},
 keep:{hair:0xcfbd9d,top:0x214a52,bottom:0x202534,second:0xc7b58c,skin:2}
}
// Warm handheld brass camp lantern for night sentries only (never a daytime torch).
let lanternModel
function attachLantern(a){
 if(!lanternModel){
  lanternModel=new T.Group()
  const brass=new T.MeshStandardMaterial({color:0x6e5530,metalness:.55,roughness:.45})
  const glass=new T.MeshStandardMaterial({color:0xffe4a0,emissive:0xff9a36,emissiveIntensity:1.8,roughness:.25})
  const cap=new T.Mesh(new T.CylinderGeometry(.06,.095,.05,8),brass);cap.position.y=-.08
  const base=new T.Mesh(new T.CylinderGeometry(.085,.09,.04,8),brass);base.position.y=-.27
  const globe=new T.Mesh(new T.CylinderGeometry(.062,.058,.16,8),glass);globe.position.y=-.175
  const bail=new T.Mesh(new T.TorusGeometry(.055,.01,6,12,PI),brass);bail.position.y=-.04
  lanternModel.add(cap,base,globe,bail,burning(blaze(0,-.19,0,.14,.22,{n:2,halo:1.35})))
 }
 const hand=a.group.getObjectByName('hand1')
 if(hand){
  a.lamp=new T.Group();a.lamp.add(lanternModel.clone());a.lamp.visible=false;hand.add(a.lamp)
 }
}
// Lay a sleeping outlaw flat on their straw tick (zero head/weapon clipping through tent canvas).
function poseSleep(a,t){
 const b=a.bones
 if(!b?.hips)return
 const s=sin(t*1.1+a.group.shotId)
 b.hips.position.set(0,.28,.08)
 b.hips.rotation.set(PI/2-.02,0,0)
 b.chest.rotation.set(.02+.014*s,0,0)
 b.head.rotation.set(.12,.45,0)
 for(const [i,f] of [-1,1].entries()){
  b['thigh'+f].rotation.set(.1+.14*i,0,(i?1:-1)*.05)
  b['calf'+f].rotation.x=-.2-.18*i
  b['foot'+f].rotation.x=-.5
 }
 b['arm-1'].rotation.set(.25,0,-.12);b['elbow-1'].rotation.set(1.35,-.9,0)
 b.arm1.rotation.set(.1,0,.14);b.elbow1.rotation.set(.3,0,0)
 a.grasp(-1,.25);a.grasp(1,.25)
}
// Seated pose with upper-body work (cleaning a gun/blade on a crate/log).
function poseClean(a,lug,t){
 lug.do('mend',1,t,{since:t})
 const b=a.bones
 if(!b?.hips)return
 b.hips.position.y-=.42
 for(const f of [-1,1]){
  b['thigh'+f].rotation.x=1.45
  b['calf'+f].rotation.x=-1.5
  b['foot'+f].rotation.x=.05
 }
}
function applyCampAct(a,e,t){
 if(e.beast||e.fall!=null||e.target||e.wind||!e.act||e.act==='walk'||e.act==='wake')return
 if(e.act==='sleep'){poseSleep(a,t);return}
 a.lug??=errand(a.group)
 const o={since:t,first:e.index%2===0}
 if(e.act==='cook'){a.lug.do('stir',1,t,o);return}
 if(e.act==='eat'||e.act==='cards'){a.lug.do('dine',1,t,o);return}
 if(e.act==='clean'){poseClean(a,a.lug,t);return}
 if(e.act==='chop'){a.lug.do('chop',1,t,o);return}
 if(e.act==='quarrel'){
  const myTurn=(Math.floor(t/3.4)+e.index)%2===0
  a.lug.do(myTurn?'shout':'chat',1,t,{...o,first:myTurn})
  return
 }
 if(e.act==='water'){a.lug.do(e.walk>.05?'pail':'draw',1,t,o);return}
 if(e.act==='warm'){a.lug.do('warm',1,t,o);return}
 if(e.act==='sentry'&&!(e.walk>.05)){a.lug.do('watch',1,t,o);return}
 if(e.act==='warn'){a.lug.do('shout',1,t,{...o,first:true});return}
 if(e.act==='surrender'){a.lug.do('surrender',1,t,o);return}
 if(e.act==='bound'){a.lug.do('crouch',1,t,o);return}
}

// A captured uniform at each stronghold. Leave the captain's breakable
// armour and the specialists' packs alone. Explicit equipment wins.
const spoils={'den-mouth':'lakeguard','den-depot':'stove','den-wreck':'storm'}
export function roadFighter(e){
 if(e.beast)return makeDog({...dogOf('thorn'),name:e.name,size:1.08})
 // Somebody out of the town who has stepped out to spar, in their own clothes.
 const own=e.trainer&&dresses.get(e.stand)
 if(own){
  const a=master(makePerson(e.kind,own.as),e.id)
  dressed(a.group,own.as,own.look,e.name)
  return a
 }
 if(e.trainer&&e.as){
  const a=master(makePerson(e.kind,e.as),e.id)
  dressAs(a.group,e.as,e.name)
  return a
 }
 if(e.sailor&&e.as&&!e.danger&&!e.people){
  const a=master(makePerson(e.kind,e.as),e.id)
  if(e.worn)dressArmour(a,e)
  return a
 }
 const as=e.sailor&&e.as?e.as:e.chief&&e.faction==='pines'?'captain':heavy[e.danger]?.as
 const a=makePerson(e.kind,as,false,e.danger||e.leader?signature(e.kind,e.danger):e.weapon,e.tier)
 if(e.handler)return wear(a,e.id,outfit(a.group.children[0].material.userData.kind,()=>.43,'orc'))
 if(!e.danger&&!e.special&&!e.worn&&e.index===3&&Object.hasOwn(spoils,e.group)){
  const kind=a.group.children[0].material.userData.kind
  wear(a,e.id,livery(e,kind))
  dressArmour(a,uniformOf(spoils[e.group],e.tier||2))
  return a
 }
 if(e.sailor&&e.danger&&e.people==='human')outfitCaptain(a,e,as)
 else if(e.people)wear(a,e.id,{...outfit(a.group.children[0].material.userData.kind,seeded(e.keel!=null?740+e.index:e.id),e.people),pinions:e.people==='krell'})
 else if(e.danger)outfitCaptain(a,e,as)
 else if(e.faction){
  const kind=a.group.children[0].material.userData.kind
  // Grubb comes to the landing in person, even on his first polite visit.
  const look=e.boss&&e.faction==='grubb'?{...e,chief:true}:e
  wrap(a,look,dressed(a.group,kind,livery(look,kind)))
 }else wear(a,e.id,colours[e.command]||e.boss&&looksLike)
 if(e.special)kit(a,e)
 if(e.worn)dressArmour(a,e)
 return a
}

// Smoke is visible from the helm. The travellers belong to the verge cast.
function aftermath(scene,chart,g){
 const came=newGround((chart.source||chart).country)
 let smoke,until
 return eye=>{
  const {quarrel:o,time}=g.w
  if(until!==o?.until||smoke&&came()?.(smoke.position.x,smoke.position.z,0)){
   if(smoke){smoke.removeFromParent();smoke.geometry.dispose();smoke=null}
   until=o?.until
  }
  if(!o?.camp||o.until<=time)return
  const c=byRoad.get(o.camp)
  if(o.kind==='fight'&&!smoke&&distance(c,eye)<1400){
   smoke=burning([['smoke',0,2,0,8,.08],['smoke',2,3,1,5,.15]])
   smoke.position.set(c.x,chart.height(c.x,c.z),c.z)
   scene.add(smoke)
  }
 }
}

export function road(scene,chart,g){
 const footing=g.fightFloor={
  grade:(deck,out)=>deckGrade(g,deck,out),
  height:(x,z,y)=>y==null?chart.height(x,z):nearbyGround(chart,{y},x,z,g.w.province)
 }
 const news=aftermath(scene,chart,g)
 const sluice=marches.find(c=>c.kind==='mouth'),chain=riverChain(scene,sluice)
 const actors=new Map(),debris=impacts(scene,g)
 const stones=new Map()
 const light=new T.PointLight(0xff943a,0,6,1.6)
 scene.add(light)
 // Strike timing, ballistic effects and camera work, in the travel frame.
 const lens=Object.create(g)
 lens.t=chart;lens.camps=marches;lens.debris=debris.strike
 for(const k of ['lesson','dodge','recoil','bash','replyUntil','feedback','drawWeight','reduceCombat','rockDust','coldMist']){
  Object.defineProperty(lens,k,{get:()=>g[k],set:value=>{g[k]=value}})
 }
 function sync(){
  lens.p={...g.p,...g.walker}
  lens.swim=g.walker?.swim
  lens.w={enemies:[],traffic:g.w.traffic,...g.w.province,time:g.w.time,stamp:g.w.stamp}
  lens.actorTime=actorTime(g.w)
 }
 // Who is out there, for the blows to land on; and one taken off our hands.
 const live=[]
 lens.fighters=()=>g.watchmen?.length?live.concat(g.watchmen):live
 // Other players cut with the same edge as a foe, and leave the same trace.
 const friends=[]
 lens.friends=()=>{
  friends.length=0
  for(const [id,who] of g.crewFigures||[]){
   const at=g.swings?.[id],tool=at!=null&&g.clock-at<.3&&who.group.visible&&g.players.find(o=>o.id===id)?.tool
   if(tool&&tool!=='hands'&&canGuard(tool))friends.push([{id:'p'+id,swung:g.w.time},who])
  }
  return friends
 }
 lens.uncast=id=>{const a=actors.get(id);actors.delete(id);return a}
 g.actorOf=id=>actors.get(id)
 // Cut owned patterns and the arms of the next camp in the same
 // background queue as the guns, before a fighter comes into view.
 let combat,scout=0
 function update(dt,camera){
  if((scout-=dt)<=0){
   scout=1
   for(const k in g.p.gear)if(g.p.gear[k])prepareHand(k,tierOf(g.p,k))
   const at=g.walker||camera.position
   for(const c of marches)if(distance(c,at)<360){
    const t=regionTier(c.x,c.z)
    for(const [i,k] of c.members.entries())prepareHand(k==='mauler'?'maul':campBlade(k,t,i),t)
   }
  }
  for(const e of g.w.province.enemies||[]){
   const stone=e.shadow?.stone
   if(!stone||e.shadow.phase!=='warn')continue
   let rock=stones.get(e.id)
   if(!rock){
    rock=new T.Mesh(new T.IcosahedronGeometry(.12),new T.MeshStandardMaterial({color:0x736862}))
    scene.add(rock);stones.set(e.id,rock)
   }
   const t=Math.max(0,g.w.time-e.shadow.at)
   rock.position.set(stone.x+stone.dx*t,stone.y-4.905*t*t,stone.z+stone.dz*t)
  }
  for(const [id,rock] of stones)if(!g.w.province.enemies.some(e=>e.id===id&&e.shadow?.phase==='warn'&&e.shadow.stone)){
   rock.removeFromParent();rock.geometry.dispose();rock.material.dispose();stones.delete(id)
  }
  news(camera.position)
  chain(camera.position,g.w.province?.encounters?.[sluice.id])
  debris.update(dt)
  // From the helm, a friend over the rail can be watched but not helped.
  const p=g.walker||g.mode==='nav'&&(g.p.ship?.board?.foot||g.w.province.enemies?.some(e=>e.flight||e.shadow||e.group?.startsWith?.('haven-')&&distance(e,camera.position)<90))&&camera.position
  if(!p){
   light.intensity=0
   if(actors.size){
    for(const a of actors.values()){scene.remove(a.group);a.dispose?.()}
    actors.clear()
   }
   return
  }
  sync()
  if(g.walker)combat??=makeCombat(scene,lens)
  const seen=new Set();live.length=0;let fresh=0
  for(const e of lens.w.enemies||[]){
   const range=distance(e,p)
   if(e.hp<=0||range>(e.flight?1550:75))continue
   seen.add(e.id)
   let a=actors.get(e.id)
   const far=!e.wyvern&&!!e.flight&&range>(a?.far?82:96)
   if(a&&far!==!!a.far){
    scene.remove(a.group);a.dispose?.();actors.delete(e.id);a=null
   }
   if(!a){
    // In the middle of a jump, one new face at a time.
    if(g.vault&&fresh++)continue
    // Their clothes are known a frame after they leave their place.
    if(e.trainer&&e.stand&&!dresses.has(e.stand)&&g.w.time<e.until-119)continue
    a=e.wyvern?wyvern():far?silhouette():roadFighter(e)
    a.group.shotId=e.id;actors.set(e.id,a);scene.add(a.group)
    a.group.position.set(e.x,e.y,e.z)
    a.group.rotation.y=e.angle
   }
   a.armour?.(e,g.clock)
   a.signal?.(e,g.clock)
   // On a moving floor only the footsteps interpolate. The hull carries
   // them through this frame's roll and yaw, even when no new step has arrived.
   const at=actorStep(a,e.deck||e,g.w,e.id)
   if(e.deck){
    deckStand(g,e.deck,at.x,at.y,at.z,a.group.position)
    a.group.rotation.y=deckStandYaw(g,e.deck,at.angle??e.angle)
    g.population?.track('boarder.'+e.id,{key:'boarder.'+e.id,as:e.as||e.kind,role:e.kind,foe:true,deck:e.deck},a.group,a.group.position.x,a.group.position.y,a.group.position.z,a.group.rotation.y,e.act||'idle')
   }else{
    a.group.position.copy(at)
    a.group.rotation.y=at.angle??e.angle
   }
   if(e.wyvern){a.soar(e,dt,g.w.time,range);continue}
   if(a.far){wingPose(a,e,dt,g.w.time);continue}
   if(e.shadow?.fish){
    if(!a.fish){a.fish=single('trout');a.group.add(a.fish)}
    a.fish.visible=e.shadow.phase==='take'||e.taken==='fish'
    if(e.taken==='fish')a.fish.position.set(0,.12,-.15)
    else{
     a.fish.position.copy(e.shadow.fish)
     a.group.worldToLocal(a.fish.position)
    }
   }
   // What somebody is making off with.
   if(!e.load!==!a.sack){if(e.load){a.sack=shouldered();const b=a.group.getObjectByName('chest');a.sack&&b?.add(a.sack);a.lug??=errand(a.group)}else{a.sack.removeFromParent();a.sack=null}}
   // Night-only handheld sentry lantern (hidden by day and in combat).
   const showLamp=!!e.lamp&&!e.target&&!e.wind&&!e.beast&&e.fall==null
   if(showLamp&&!a.lamp)attachLantern(a)
   if(a.lamp)a.lamp.visible=showLamp
   const action=actorAction(a,e,g.w.time)
   const cut=Math.max(0,1-(g.w.time-(action.swung??-5))/.52)
   if(e.beast)a.update(g.w.time,dt,at.speed,{bow:e.wind?1:0,lie:e.stun>g.w.time?.6:0},distance(e,p))
   else a.update(g.w.time,e.act==='sleep'||e.flight&&e.flight.pose!=='run'?0:Math.min(1,at.speed*.32),cut?1-cut:0,e.guard,a.startleUntil>g.clock&&!e.wind?{...action,startled:true}:action,g.w.time,footing,e.deck?at:null)
   applyCampAct(a,e,g.clock)
   if(e.people==='krell'){
    wingPose(a,e,dt,g.w.time)
    if(e.home&&!e.shadow)sendRaven(a,e,g.w.time,dt)
   }
   if(a.sack&&!e.fall){a.grasp(1,.2);a.lug.do('sling',1,g.clock,{since:g.clock})}
   if(a.lamp?.visible)a.lamp.parent.getWorldQuaternion(a.lamp.quaternion).invert()
   live.push([e,a])
  }
  for(const [id,a] of actors)if(!seen.has(id)){scene.remove(a.group);a.dispose?.();actors.delete(id)}
  light.intensity=0
  for(const c of marches){
   if(distance(p,c)>44||lens.w.encounters?.[c.id]?.cleared)continue
   light.position.set(c.x,chart.height(c.x,c.z)+1.1,c.z)
   light.intensity=5+.58*Math.sin(g.clock*15);break
  }
  if(g.walker)combat.update(dt,camera)
 }
 return {update,event(m){
  if(m.kind==='surface'){
   if(m.id===g.p.id&&g.p.tool==='sword'&&g.swing&&g.cut)g.cut.missed=g.clock
   return debris.strike(m)
  }
  if(m.kind==='dodge'&&m.id===g.p.id&&g.p.tool==='sword'){g.swing=0;g.lunge=null;g.cut=null}
  if(g.walker&&combat){sync();combat.event(m)}},step(x,z){
  if(!combat)return [x,z]
  return dodgeStep(lens,x,z)
 }}
}
