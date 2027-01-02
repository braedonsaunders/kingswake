import {willRegen,maxStamina,rally} from '../shared/growth.js'
import {ridgeDusk} from './duskWatch.js'
import {lanternLit} from '../shared/legendParts.js'
import {watchMill,handleMill,callRaft} from './millwright.js'
import {watchHaul,handleNet,throwLine,takeLine} from './lastHaul.js'
import {releaseNote} from './combat.js'
import {spreadWings} from './decks.js'
import {wingHunt} from '../shared/wingHunts.js'
import {wingFight,wingHit,foldWings} from './wingHunts.js'
import {floats} from '../shared/skiffs.js'
import {carry,carryHit} from './longCarry.js'
import {followStep,double} from './borrowedStep.js'
import {borrow,borrowerHit,roost,releaseShadow} from './borrower.js'
import {readJob} from '../shared/jobs.js'
import {hulls} from '../shared/navy.js'
import {enemyCast} from './magic.js'
import {casts,worldPose} from '../shared/population.js'
import {snare} from './rootSnare.js'
import {climb,quiet,web,pilgrims,apparitions,catchRoots} from './hollows.js'
import {issueGear,giveTrophies} from './workshop.js'
import {will,spend} from '../shared/will.js'
import {inPlace,answerBell,deepWatch,keepDeep,harpoon} from './deep.js'
import {melee as iron} from '../shared/weapons.js'
import {winterRefuge,fair,onSheet,winterWild,inBank,kingsTrack} from '../shared/winter.js'
import {weatherAt} from '../shared/skies.js'
import {iceHeight,bearingIce} from '../shared/ice.js'
import {isNight} from '../shared/talk.js'
import {denSeason,refuge} from '../shared/encounters.js'
import {challengeAt} from './encounters.js'
import {putFighter} from './jobs.js'
import {reward,pay} from './goods.js'
import {seasonAt} from '../shared/season.js'
import {rigOf} from '../shared/iceFleet.js'
import {windSeconds,knowsGift,hurtStage,companyHealth,overCrag,stockade,timber,wall,cut,wildGround,dens,gifts,remembered,awake} from '../shared/greatBeasts.js'
import {snapperReach,attacks,animalSpec} from '../shared/hunt.js'
import {distance} from '../shared/rules.js'
import {nearWarmFire} from '../shared/cookFire.js'
import {shelter} from '../shared/combat.js'
import {beside,hitBy,wounded} from './together.js'

const {min,max,atan2,cos,sin,round}=Math
const heading=(e,p)=>atan2(p.x-e.x,e.z-p.z)
const leader=(game,e)=>game.hunt.animals[e.group+'/0']
const fire=(game,p)=>p.tool==='lantern'||nearWarmFire(game.w,p)||game.w.fields?.some(f=>f.k==='firepot'&&f.land<=game.w.time&&f.until>game.w.time&&distance(f,p)<6)

export function wake(game,den,i,meeting,a=dens[den],group=meeting?.id||'den:'+den){
 const kind=i?'wolf':a.kind||den,s=animalSpec(kind),id=group+'/'+i
 const x=meeting?.x0??a.x+(i?sin(i*2)*6:0),z=meeting?.z0??a.z+(i?cos(i*2)*6:0)
 const e={id,index:i,den,group,kind,name:i?'Timber wolf':a.name,beast:true,scale:a.scale||1,
  hp:s.hp,maxHp:s.hp,x,z,y:a.ice?iceHeight:a.deep?-1.75:a.water?-.44:game.t.height(x,z),yaw:Math.PI,beat:0,speed:0,next:0,calmness:1,stage:0}
 if(den==='borrower')roost(game,e)
 if(a.bell)Object.assign(e,{y:-7,rung:game.w.time})
 if(a.wood){e.yaw=Math.PI/2;e.sit=!a.mark&&kind!=='entling'}
 if(a===cut&&(!game.w.quarry||game.w.quarry.spent))game.w.quarry={blocks:[]}
 const hurt=a.gift&&game.w.denWounds?.[id]
 if(hurt){
  Object.assign(e,hurt)
  for(const id of hitBy(hurt))wounded(e,id)
 }
 if(wingHunt(den))foldWings(game,e)
 if(a.handler&&!game.w.enemies.some(o=>o.handler===den)&&!(game.w.taken[group]>game.w.time)){
  putFighter(game.world,'bandit',{x:x-2,z,y:game.t.height(x-2,z)},group,1,{handler:den,name:'Bear handler'})
 }
 if(meeting){e.meeting=meeting.id;e.calm=true;e.yaw=meeting.yaw}
 game.hunt.animals[id]=game.w.tracks[id]=e
 game.hunt.herds.set(id,{...a,kind,x,z})
 return e
}

function clearDen(game,a){
 const near=p=>distance(p,a)<a.r+405
 return wildGround(game.w,a)&&!game.world.atlas.ports.some(near)&&
  !game.w.builds?.some(b=>['cottage','claim','harbour'].includes(b.kind)&&near(b))
}

export function surveyDens(game,players){
 const {hunt,w}=game,now=w.time
 if(w.barrow||w.floes?.length||hunt.onIce)surveyIce(game,players)
 for(const [kind,a] of Object.entries(dens)){
  if(a.ice)continue
  const id='den:'+kind+'/0',e=hunt.animals[id]
  // A dodge into deep water ends the attack, not the hunt. Swimmers
  // can keep an existing hatch in sight but cannot wake it offshore.
  const afloat=a===dens.lasthatch&&e||a===dens.longcarry&&e?.target
  const local=players.filter(q=>q.hp>0&&!q.down&&(!q.row&&(!q.swim||afloat)||a.water)&&!q.aboard&&!q.deck&&distance(q,a)<a.r+80)
  if(a.work){
   const visit=a===dens.lasthaul?watchHaul:watchMill
   visit(game,local,clearDen)
   continue
  }
  // A boat caught in the line turns the shell towards the rescuer.
  // Ordinary hunts and passing boats outside this rescue keep their rules.
  if(kind==='vesksnapper'&&e)e.punt=local.some(q=>{
   const book=game.world.active.get(q.id)?.jobs
   return book?.open?.['bell.shell']&&readJob('bell.shell',book)?.step?.den===kind
  })
  // A handler may outlive his bear. Leave him on the road until the party goes.
  if(a.handler&&!local.length&&w.enemies.some(o=>o.handler===kind))w.enemies=w.enemies.filter(o=>o.handler!==kind)
  if(!e&&(!local.length&&!a.deep||w.taken[id]>now))continue
  const dark=!a.dark||now%2400>1200&&now%2400<2280
  // A hunter following a specific collar can draw its owner out on
  // any dark night. The den, refuge rules and combat are unchanged.
  const tracked=a.rare&&dark&&local.some(q=>{
   const book=game.world.active.get(q.id)?.jobs
   return Object.keys(book?.open||{}).some(id=>readJob(id,book)?.step?.den===kind)
  })
  const watch=a===dens.borrower&&local.some(q=>ridgeDusk(game.world,game.world.active.get(q.id)))
  const season=(denSeason(game.t,a,now,game.world.w)||watch||tracked||(a===dens.borrower||a===dens.lasthatch||a.dawn||a.fog&&a.hollow)&&e?.target)&&!refuge(game.world,a,a.water)
  const wanted=a.deep?deepWatch(game,a,kind,e):season&&(!a.elder||clearDen(game,a))&&(!(a.wood||a.hollow)||wildGround(w,a))&&local.some(q=>{
   const gift=remembered(game.world.active.get(q.id),kind)
   return !gift||kind==='hollowking'&&!gift.antler
  })
  if(!e){
   if(!wanted)continue
   for(let i=0;i<=(a.pack||0);i++)if(!(w.taken['den:'+kind+'/'+i]>now))wake(game,kind,i)
  }else if(e.hp<=0?now>e.fell+(a.hollow?4:2):!wanted&&(a.deep||a.elder||a.hollow||a.wood||!e.target||!dark)){
   for(const o of Object.values(hunt.animals))if(o.group===e.group){
    delete hunt.animals[o.id];delete w.tracks[o.id];hunt.herds.delete(o.id)
   }
  }
 }
}

// Mark the hunter even when they took the last blow themselves. A companion
// can finish the fight while they are down, or on the walk back from shore.
export function bloodKill(game,e,p){
 const {world,w}=game,den=dens[e.den],key=den.gift
 if(!key)return
 if(e.den==='frostking')delete w.fracture
 if(e.hunters)w.taken['siege.home']=w.time+98
 if(den===cut)w.quarry.spent=true
 if(w.denWounds)delete w.denWounds[e.id]
 const who=world.active.get(p.id),ids=new Set([p.id,...hitBy(e)])
 if(who)for(const ally of beside(world,who,55,e))ids.add(ally.id)
 grantBlood(world,e.den,ids)
 // A slain wolf stays down on the walk back. A new company faces a full pack.
 for(let i=1;i<=den.pack;i++){
  const id=e.group+'/'+i,o=game.hunt.animals[id]
  delete w.taken[id]
  if(o?.hp>0)game.frighten(o,e)
 }
}
function grantBlood(world,kind,ids){
 const den=dens[kind],key=den.gift,w=world.w
 for(const id of ids){
  const o=world.active.get(id)
  const previous=remembered(o,kind)
  if(!o||previous&&!(key==='veilsight'&&!previous.antler))continue
  if(key==='rootsnare'){
   reward(world,o,{stave:2,ribs:2})
   world.msg('Two heartwood bow staves and two sets of living ribs.','success',id)
  }
  if(key==='veilsight'){
   issueGear(o,'spear',15);o.kingSpear=true
   world.msg('His old spear. With the antler charm, gifts cost a quarter less Will.','success',id)
  }
  if(den===cut){
   reward(world,o,{ore:8,bar:3,stone:12})
   world.msg('Good iron and twelve blocks of granite.','success',id)
  }
  ;(o.gifts??={})[key]={...previous,at:w.time,...key==='veilsight'?{antler:true}:{}}
  if(key==='windcall'){
   reward(world,o,{hawkfeather:18})
   world.msg('Long fletching. Make more at a weapons bench.','success',id)
  }
  if(key==='emberroar'){
   o.gear.furCoat=max(+o.gear.furCoat||0,10);o.gear.maul=max(+o.gear.maul||0,10)
   world.msg('A siege maul and a winter hide.','success',id)
  }
  if(key==='mistmire'){
   if(!o.ship.owned.includes('reedbark'))o.ship.owned.push('reedbark')
   world.msg('Reed-bark plating is ready at the shipyard.','build',id)
  }
  if(key==='deepcurrent'){
   o.gear.plates=Math.max(14,o.gear.plates||0)
   reward(world,o,{nsteel:4,bar:8})
   world.msg('He bows. Ancient ironwork lies on the step.','bell-ship',id)
  }
  if(key==='bloodcurrent'){
   o.gear.scalebuckler=Math.max(9,o.gear.scalebuckler||0)
   world.msg('Scale buckler and barbed heads. Your harpoon bites deeper.','success',id)
  }
  if(key==='winterblood'){
   o.gifts[key].stone='The Big Cut · An old key-stone. Seven notches. Six worn smooth, one fresh.'
   world.msg(o.gifts[key].stone,'page',id)
  }
  giveTrophies(o)
  o.blood=key;o.untilBlood=0;o.will=will(o).max
  world.msg(gifts[key].name+' wakes in your blood. '+gifts[key].line+' Trophy in Decor.','',id)
 }
}

function mist(w,q,radius,seconds,by){
 const fields=w.fields??=[]
 if(fields.length>=260)return
 fields.push({id:++w.serial,by,k:'smokepot',mist:radius,x:q.x,z:q.z,y:Math.max(0,q.y||0),land:w.time,until:w.time+seconds})
 return true
}
function roar(world,p,q){
 const game=world.marches,v=game.w,now=v.time
 const u=sin(q.yaw),z=-cos(q.yaw)
 const ahead=o=>distance(o,q)<=12&&(o.x-q.x)*u+(o.z-q.z)*z>=.61*distance(o,q)&&Math.abs((o.y??q.y)-q.y)<4
 world.emit({type:'shoreHit',sound:'bear',at:{x:q.x,y:q.y+1.5,z:q.z}})
 for(const e of [...v.enemies,...Object.values(game.hunt.animals)]){
  if(e.hp>0&&!e.contact&&!e.calm&&ahead(e))game.stun(e,now,2)
 }
 // Melt a short seam in the same sheet the seals breathe through.
 for(let i=5;i<=11;i+=2){
  const x=q.x+u*i,w=q.z+z*i
  if(bearingIce(game.t,x,w)&&winterWild(game.t,v,x,w,2)&&!Object.values(v.tracks).some(o=>o.kind==='underice'&&distance(o,{x,z:w})<3)){
   if([...world.active.values()].some(o=>o.travel&&distance(o.travel,{x,z:w})<2))continue
   ;(v.breathing??=[]).push({x,z:w,until:now+12,ember:true})
  }
 }
 for(const b of [...v.builds,...Object.values(v.logs||{})]){
  if(!ahead(b)||!['camp','torch','cordwood'].includes(b.kind)&&b.hits===undefined)continue
  if((v.fields??=[]).length>=260)break
  v.fields.push({id:++v.serial,by:p.id,k:'firepot',hearth:true,x:b.x,z:b.z,y:b.y+(b.kind==='torch'?1.4:0),land:now,until:now+32})
 }
 for(const o of [p,...beside(world,p,12,q)])if(o===p||o.travel&&ahead(o.travel))o.travel.kindled=now+20
}
const giftRate=p=>p.gifts?.veilsight?.antler?.75:1
export function bloodAction(world,p,a){
 const now=world.w.time,q=p.travel
 if(a.bell)return answerBell(world,p,wake)
 if(a.harpoon)return harpoon(world,p)
 if(!q&&!p.ship?.active||p.down||p.hp<=0||world.still.has(p.id))return
 if(a.line)return takeLine(world,p,a.line)
 if(a.net||a.mill){
  const work=a.net?handleNet:handleMill
  return work(world,p,a.net||a.mill,clearDen,(kind,ids)=>grantBlood(world,kind,ids))
 }
 if(a.choose){
  if(typeof a.choose!=='string'||!Object.hasOwn(gifts,a.choose)||!knowsGift(p,a.choose))return
  p.blood=a.choose;p.untilBlood=0
  return
 }
 if(!knowsGift(p,p.blood))return
 const gift=gifts[p.blood],rate=giftRate(p),cost=gift.cost*rate
 if(gift.tap){
  if(a.tap&&p.blood==='holdnote'&&p.note&&p.untilBlood>now)return releaseNote(world,p)
  if(!a.tap||will(p).now<cost)return
  if(gift.burst){
   const turn=p.blood==='hatchwing',wind=turn||p.blood==='windcall'
   const sail=wind&&(!q||q.aboard?p.ship:q.ride&&world.w.province.vehicles[q.ride])
   // Two hands can work the same sail. A lone hand can switch gifts
   // to add the other half without refreshing the first.
   const other=sail&&(turn?sail.fairWind:sail.turnWind)
   if(p.untilBlood>now||p.nextGift>now&&p.nextGift!==other)return
   const until=now+(wind&&(sail||!turn)?windSeconds(p):gift.burst)
   // The sea's gifts go into the ship under you, and want a rest after.
   if(p.blood==='tidegrip'){
    const s=p.ship
    if(!s?.active||q&&!q.aboard)return world.msg('Take it aboard your ship.','',p.id)
    s.steady=until
   }
   if(p.blood==='raftwood'&&!callRaft(world,p,until,clearDen))return world.msg('Face shallow, open water from a low bank away from homes and harbours.','',p.id)
   if(p.blood==='lifeline'&&!throwLine(world,p,until))return world.msg('Stand on firm ground and face a swimmer or a fallen friend within eighteen metres.','',p.id)
   if(p.blood==='holdnote'&&(!q||q.swim||q.deck||q.aboard))return
   if(turn&&!sail&&!p.gifts?.hatchwing)return world.msg('Hunt the Last Hatch to glide. You can already turn a sail’s wind.','',p.id)
   if(turn&&!sail&&!spreadWings(world,p,until))return world.msg('Jump first. Open your wings in the air.','',p.id)
   if(p.blood==='drykeel'){
    const v=world.w.province,s=q?.row&&v.skiffs?.[q.row]
    if(!s||q.seat||s.cave||s.tied||s.y||s.portage||!floats(world.atlas,v,s))return world.msg('Take the oars in open water first.','',p.id)
    s.portage={x:s.x,z:s.z,yaw:s.yaw,by:p.id,until}
   }
   if(p.blood==='borrowedstep'&&!double(world,p,until))return
   if(p.blood==='rootsnare'&&!snare(world,p,until))return world.msg('Look at soil or a foe standing on it.','',p.id)
   if(wind&&(sail||!turn)){
    if(sail?.racing||p.flight)return
    if(sail){
     const rig=rigOf(sail),h=hulls[sail.hull]
     if(rig?rig.engine:!h||h.oared||h.steam)return world.msg(gift.name+' needs a sail.','',p.id)
     const key=turn?'turnWind':'fairWind'
     if(sail[key]>now)return
     sail[key]=until
     if(!turn)sail.calm=a.calm===true
    }else if(!q||q.deck||q.swim||q.row||q.ride)return
    else q.sideWind=until
    const at=sail||q
    world.emit({type:'shoreHit',sound:'wings',at:{x:at.x,y:(at.y||0)+1.5,z:at.z}})
   }
   p.untilBlood=until;p.nextGift=p.blood==='tidegrip'?until+25:until
  }else{
   if(p.howl>now)return
   if(p.blood==='emberroar'){
    if(!q)return
    roar(world,p,q)
    p.bloodCall={key:p.blood,x:q.x,y:q.y,z:q.z,yaw:q.yaw,until:now+1.55}
   }else if(!mist(world.w.province,q||p.ship,25,20,p.id))return
   p.howl=now+55
  }
  spend(p,cost)
  return
 }
 if(a.howl){
  if(!q)return
  if(p.blood!=='packscent'||p.howl>now||!spend(p,30*rate))return
  p.howl=now+65
  p.bloodCall={key:p.blood,x:q.x,y:q.y,z:q.z,yaw:q.yaw,until:now+1.55}
  world.emit({type:'shoreHit',sound:'wolf',at:{x:q.x,y:q.y+1.35,z:q.z}})
  for(const e of Object.values(world.marches.hunt.animals)){
   if(e.hp>0&&(!e.den||e.index)&&distance(e,q)<32)world.marches.frighten(e,q)
  }
  for(const ally of [p,...beside(world,p,38,q)])ally.stamina=min(maxStamina(ally),ally.stamina+45)
  return
 }
 if(!a.hold){p.untilBlood=0;return}
 if(p.untilBlood>now+.45||will(p).now<cost)return
 p.untilBlood=now+.8
}
export function tickBlood(world){
 const camps=world.w.province?.encounters
 if(camps)for(const lines of [camps.lifelines,camps.rafts]){
  if(lines)for(const id in lines)if(lines[id].until<=world.w.time)delete lines[id]
 }
 const now=world.w.time
 for(const p of world.active.values()){
  if(p.bloodCall?.until<=now)delete p.bloodCall
  if(p.note&&(!awake(p,'holdnote',now)||!p.travel||p.down||p.note.until<=now))delete p.note
  if(p.blood==='hatchwing'&&p.untilBlood>now&&!p.travel?.fall&&
   !(p.ship?.turnWind>now||world.w.province.vehicles[p.travel?.ride]?.turnWind>now))p.untilBlood=0
  if(p.gifts?.borrowedstep)followStep(world,p)
  if(!p.blood&&!p.awakened)continue
  if(p.roots&&p.roots.until<=now)delete p.roots
  if(p.ship?.steady>now){p.ship.heel*=.7;p.ship.sway*=.8}
  if(!p.travel&&!p.ship?.active||p.down||p.hp<=0)p.untilBlood=0
  if(p.blood&&awake(p,p.blood,now)){
   if(gifts[p.blood].burst)continue
   if(!spend(p,gifts[p.blood].cost*.1*giftRate(p))||!p.will)p.untilBlood=0
  }else{
   const pool=will(p)
   if(pool.now>=pool.max){if(p.will>pool.max)p.will=pool.max;continue}
   const still=p.travel&&!(p.travel.moving>now-2)&&p.stamina>=maxStamina(p)-2
   const rate=p.resting?.6:still?.12:.05
   p.will=min(pool.max,pool.now+rate*willRegen(p)*rally(p,now)+(lanternLit(p)?.12:0)+(p.fed>now?.15:0)+(nearWarmFire(world.w.province,p.travel)?.3:0))
  }
 }
}

function circle(game,e,a,d,r,stride){
 const side=e.index%2?1:-1
 stride(game,e,a+side*(d<r-1?2.49:d>r+1?.63:1.59),e.index?.32:.26)
}
function focus(e,players,home){
 let foe,score=Infinity
 for(const p of players){
  const d=distance(e,p)
  if(d>home.r&&home!==dens.borrower||distance(p,home)>home.r)continue
  const back=cos(heading(p,e)-p.yaw)<-.27
  const rank=d-(back&&!e.index?7:0)-(e.target===p.id?3:0)
  if(rank<score){score=rank;foe=p}
 }
 return foe
}

// After a miss or a parry the hunter has one clean cut. Give a companion
// time to follow through, then the animal turns the wound away. A glancing
// cut still draws blood. No phase gates or regeneration between exchanges.
function turn(e,now){
 e.open=min(e.open,now+.5)
}
export function hideDamage(e,p,n,now,game,melee,kind){
 const h=dens[e.den]
 if(wingHunt(e.den))return wingHit(game,e,p,n)
 if(e.den==='longcarry')return carryHit(game,e,p,n,melee,kind)
 if(e.den==='borrower')return borrowerHit(e,p,n,now,melee,kind)
 if(melee&&(e.den==='frostking'||e.den==='icewight')&&awake(game.world.active.get(p.id),'winterblood',now)){
  delete game.w.fracture
  e.wind=e.launch=0;e.open=e.stun=now+1.8
  game.world.emit({type:'shoreHit',sound:'collapse',at:{x:e.x,y:e.y,z:e.z}})
  return round(n*1.8)
 }
 if(e.punt){
  // A turned shell sheds a blow. Take the flank or catch her jaws open.
  const side=Math.abs(sin(heading(e,p)-e.yaw))>.76
  return max(1,round(n*(side?.58:e.open>now?.38:e.wind?.16:.10)))
 }
 if(h.gift){
  const a=heading(e,p)-e.yaw,flank=Math.abs(sin(a))>.47
  const open=e.open>now
  if(h.deep){
   const ready=e.den!=='drowned'||inPlace(e,p)
   if(e.den==='drowned'&&open&&ready){
    if(e.flooded)e.dived=true
    else e.stood=true
   }
   return max(1,round(n*(e.caught>now?1.6:!open||!ready?.14:e.rolled>now?.38:1)))
  }
  const ranged=!melee&&kind!=='cover'&&kind!=='mend'&&p.tool!=='spear'
  const high=ranged&&p.y-e.y>1.65
  if(ranged&&(high||distance(p,e)>6)&&!e.flank&&!(e.hookAgain>now)){
   // Keep the firing position, not a live reference to the archer.
   e.flank={x:p.x,y:p.y,z:p.z,high}
  }
  let bite
  if(e.den==='sedgemaw'){
   const pry=melee&&(p.tool==='hammer'||p.tool==='maul')&&flank
   if(pry)e.open=now+1.7
   if(open&&kind==='pierce')turn(e,now)
   const blind=sin(a)<-.32
   if(ranged&&distance(e,p)>6&&!open)bite=blind?.17:.084
   else bite=pry?3.1:e.rolled>now?.33:e.bellow>now&&cos(a)>.5?1.65:blind?1.27:open?1:.084
  }else if(e.den==='quarrywarden'){
   const heavy=p.tool==='maul'||p.tool==='boardingaxe'||kind==='heavy'&&['sword','axe','pick','hammer','spear'].includes(p.tool)
   if(heavy&&(e.plates||0)<4){
    e.plates=(e.plates||0)+1;e.split=now
    game.world.emit({type:'shoreHit',sound:'block',at:{x:e.x,y:e.y+2,z:e.z}})
   }
   const seam=(e.plates||0)/4
   if(kind==='pierce'){delete e.bleed;return 1}
   bite=(open?.18+.33*seam:.024+.035*seam)*(e.dry>now?1.5:1)*(heavy?1:.47)
  }else if(e.den==='cinderback'){
   const cool=e.cooled>now
   if(kind!=='cover'&&cool&&(e.plates||0)<4&&!(e.split+.78>now)&&(melee||kind==='pierce'||kind==='head')){
    e.plates=(e.plates||0)+1;e.split=now
    game.world.emit({type:'shoreHit',sound:'block',at:{x:e.x,y:e.y+2,z:e.z}})
   }
   bite=e.caught>now?.48:open?.30+.023*(e.plates||0):flank?.075:.039
  }else if(e.den==='pineweaver'){
   if(melee&&e.heart==null&&quiet(e,p,game)&&distance(p,e)<4&&kind!=='pierce'){
    e.heart=now
    return max(269,round(n*2.15))
   }
   bite=open?.49:e.swung+1.4>now&&!(e.rolled>now)?.24:.069
  }else if(e.den==='galebreaker'){
   bite=e.pinned?(open?.32:.052):open?.18:.032
  }else if(e.den==='irontusk'){
   bite=e.caught>now?.94:open?.68:cos(a)<.52?.104:.041
  }else if(e.den==='redthroat'){
   // A starter blade can reach the throat too. Better steel still cuts deeper.
   bite=open?e.call+1.85>now?.6:.48:.071
   if(open&&melee)n=min(n*1.5,48+n*.16)
  }else if(e.den==='frostking'){
   bite=open?.30:.045
  }else if(e.den==='hollowking')bite=open?.31:flank?.08:.043
  if(open&&kind!=='cover'&&kind!=='mend'&&!h.water)turn(e,now)
  return max(1,round(n*bite))
 }
 if(e.hardened>now)return round(n*.46)
 if(melee&&e.den==='icewight'){
  return round(n*(iron(p.tool)||p.tool==='axe'||p.tool==='pick'?1.62:.56))
 }
 return n
}

function siege(game,e,players){
 const {world,w,t}=game,now=w.time
 if(!(e.check>now)){
  e.check=now+.5
  if(seasonAt(world.w).snow>.12||weatherAt(now,e.x,e.z).rain>.1||e.y<.24||
   w.fields?.some(f=>f.mist&&f.until>now&&distance(e,f)<f.mist))e.cooled=now+4
 }
 e.heat=e.wind&&e.move==='coalroar'?1+2.4*Math.max(0,1-(e.launch-now)/2.2):e.cooled>now?.04:.25+e.stage*.31
 const friend=players.find(o=>world.active.get(o.id)?.standing?.orc>=20&&distance(o,dens.cinderback)<55)
 if(!friend){delete e.hunters;return}
 const party=casts.find(c=>c.id==='siege')
 if(!e.hunters){
  e.hunters={}
  for(const p of party.people)e.hunters[p.id]={ready:now+1.8+p.side*.84}
 }
 if(!e.target)return
 for(const p of party.people){
  const h=e.hunters[p.id]
  if(h.ready>now||e.hp<=24)continue
  const o=worldPose(party,p,world.w,t)
  h.ready=now+5.8
  if(!o||o.clip!=='idle'||distance(o,e)>=26)continue
  game.hit(e,{...o,id:friend.id,tool:'bow'},13,'cover',{x:e.x,y:e.y+1.45,z:e.z})
 }
}

export function breakTimber(game,e){
 const {w,t,nodes}=game,now=w.time,dx=sin(e.yaw),dz=-cos(e.yaw)
 const x=e.x+dx*2.35,z=e.z+dz*2.35
 const fence=timber(w,x,z,.81)
 if(e.kind==='cinderback'){
  const spear=w.fields?.find(f=>f.k==='spear'&&f.land<=now&&!f.target&&!f.bent&&distance(f,{x,z})<1.65&&Math.abs(f.y-e.y)<1.8)
  if(spear){
   spear.bent=true;e.caught=now+3.9
   game.world.emit({type:'shoreHit',sound:'block',at:{x:spear.x,y:spear.y,z:spear.z}})
   return true
  }
  if(fence){w.felled[fence.id]=now+600;game.world.emit({type:'shoreHit',sound:'fall',at:{...fence,y:e.y}})}
  return false
 }
 const n=fence||nodes.find(o=>o.type==='pine'&&!w.felled[o.id]&&Math.abs(o.y-e.y)<1.8&&Math.abs(o.x-x)<1.3&&Math.abs(o.z-z)<1.3&&distance(o,{x,z})<1.03+o.radius)
 if(!n)return false
 const at={x:n.x,y:n.y??t.height(n.x,n.z),z:n.z}
 game.world.emit({type:'shoreHit',at,sound:'fall'})
 w.felled[n.id]=now+600
 delete w.damage[n.id]
 if(!fence){
  const x=n.x+dx*2.35,z=n.z+dz*2.35
  w.logs[n.id]={id:n.id,at:now,dx,dz,x,z,y:max(0,t.height(x,z)),hits:0,wood:6}
  if(n.radius<.21)return false
 }
 e.caught=now+3.65
 return true
}

function breakTime(e){
 switch(e.den){
  case 'redthroat':return e.beat%3===1?4.6:3.05
  case 'irontusk':return e.beat%4===0?3.65:2.23
  case 'quarrywarden':return e.move==='rockfall'?0:e.beat%3===1?4.86:3.12
  case 'galebreaker':return e.beat===1?0:e.beat%3===0?6.2:4.4
  case 'cinderback':return e.beat%4===1?6.1:4.9
  case 'hollowking':return e.move==='tines'?7:4.9
  case 'frostking':return e.stage?6.5:4.7
 }
 return 0
}
// Far sailors and the first person ashore see one circle.
function perch(game,e,players,home,now){
 if(e.told||e.pinned||e.flash||e.wind)return false
 const y=game.t.height(home.x,home.z)
 if(!players.some(p=>distance(p,home)<84)){
  Object.assign(e,overCrag(now,y))
  return true
 }
 if(e.phase==='fly'){
  const d=distance(e,home)
  if(d>.5)e.yaw=heading(e,home)
  e.x+=(home.x-e.x)*.12;e.z+=(home.z-e.z)*.12
  e.y=max(y,e.y-1.7)
  if(e.y>y||d>.5)return true
  Object.assign(e,{x:home.x,y,z:home.z,phase:'rest'})
 }
 return false
}

// The feet leave the stone on the call. The line of the dive locks
// while the talons are still high. Only the landing can do damage.
function stoop(game,e,p,refs,strike){
 const left=e.launch-game.w.time
 if(!e.aim||left>attacks.stoop.lock){
  e.yaw=heading(e,p)
  const run=min(27,max(0,distance(e,p)-3.69))
  e.aim={x:e.x,z:e.z,dx:sin(e.yaw)*run,dz:-cos(e.yaw)*run}
 }
 const k=max(0,1-max(0,left)/1.42)**1.55,a=e.aim
 e.x=a.x+k*a.dx;e.z=a.z+k*a.dz
 const ground=game.t.height(e.x,e.z)
 e.y=ground+min(1,(attacks.stoop.wind-left)/1.17)*(1-k)*8.2
 e.phase=left>0?'fly':'rest'
 if(left>0)return
 delete e.aim
 strike(game,e,p,refs)
}

// Movement, lock, hit tests, parries and recovery belong to the ordinary
// hunt. The den decides who has the next opening and how long to wait for it.
export function keepGround(game,e,players,refs,pack,{stride,strike,calm,finish}){
 if(!e.hp)return
 const now=game.w.time,home=e.meeting||dens[e.den].ice?game.hunt.herds.get(e.id):dens[e.den],chief=leader(game,e),s=animalSpec(e.kind)
 e.speed=0
 if((home.wood||home.hollow)&&!wildGround(game.w,home)){calm(e);return}
 if(home===cut&&game.w.fields?.some(f=>f.k==='firepot'&&f.land<=now&&f.until>now&&distance(e,f)<3.5&&Math.abs(e.y-f.y)<4))e.dry=now+16
 if(home===dens.galebreaker){
  if(perch(game,e,players,home,now))return
  if(e.phase==='fly'&&(!e.wind||e.stun>now||!players.some(q=>q.id===e.target&&distance(q,home)<=home.r))){
   const floor=game.t.height(e.x,e.z)
   calm(e)
   e.y=max(floor,e.y-1.46)
   if(e.y>floor)return
   e.phase='rest'
   game.emit({type:'shoreHit',sound:'stomp',at:{x:e.x,y:e.y,z:e.z}})
  }
  if(e.fromWind>now&&(!e.wind||e.stun>now))delete e.untilWind
 }
 if(e.den==='cinderback')siege(game,e,players)
 if(e.calm||e.stun>now)return
 if(home.deep)return keepDeep(game,e,home,refs,calm)
 if(home.ice){
  players=players.filter(q=>distance(e,q)<home.r+4&&iceHunter(game,q))
  if(e.den==='underice')return throughHole(game,e,players,refs,strike,calm)
  if(e.den==='icewight'||e.den==='icewolf'){
   const torch=players.find(q=>distance(e,q)<8&&fire(game,q))
   if(torch||fire(game,e)){
    calm(e);e.open=now+.72
    if(torch)stride(game,e,heading(torch,e),.21)
    return
   }
  }
 }
 if(e.den==='sedgemaw'){
  // Each wake has its own short memory. A second boat can draw
  // her off a drifting friend, but cannot redirect a committed bite.
  players=players.filter(q=>{
   const boat=game.w.skiffs?.[q.row]
   if(boat&&Math.abs(boat.v)>1.35&&distance(e,boat)<s.warn)boat.wakeUntil=now+4
   return !q.row||boat?.wakeUntil>now||e.wind&&e.target===q.id||e.flash>now-.9&&e.target===q.id
  })
 }
 if(home.water){
  const boat=game.w.skiffs?.[e.tow]
  if(boat&&!refuge(game.world,boat,true)&&e.pull>now&&distance(e,boat)<6){
   const a=heading(e,home)
   e.yaw=distance(e,home)>9?a:e.yaw
   stride(game,e,e.yaw,.22)
   return
  }
  if(e.tow){delete e.tow;e.next=now+5}
 }
 if(e.kind==='entling')return curious(game,e,players,home,stride)
 if(home.mark){
  const flame=game.w.fields?.find(f=>f.k==='firepot'&&f.land<=now&&f.until>now&&distance(f,home)<home.r)
  if(flame&&players.some(o=>o.id===flame.by)){e.angry=now+36;e.enemy=flame.by}
  if(!(e.angry>now)){
   calm(e)
   const visitor=focus(e,players,home)
   if(visitor&&distance(visitor,e)<8){e.yaw=heading(e,visitor);return}
   const a=now*.041+home.x
   const spot={x:home.x+8*sin(a),z:home.z+8*cos(a)}
   if(distance(spot,e)>1.2)stride(game,e,heading(e,spot),.069)
   return
  }
  players=players.filter(o=>o.id===e.enemy||hitBy(e).includes(o.id))
 }
 const spider=e.kind==='pineweaver',king=e.kind==='hollowking'
 if(spider)web(game,e,players)
 let pilgrim
 if(king&&!e.target){
  pilgrim=pilgrims(game,e,players)
  if(!pilgrim){
   const guest=focus(e,players,home)
   if(guest){
    e.yaw=heading(e,guest)
    if(distance(e,home)>4)stride(game,e,heading(e,home),.084)
    else if(distance(e,guest)>6.5&&distance(e,home)<3.5)stride(game,e,e.yaw,.072)
   }
   return
  }
 }
 const sleeping=e.kind==='barkback'&&!isNight(now)
 const p=pilgrim||(sleeping?null:e.wind?players.find(q=>q.id===e.target):focus(e,spider&&!e.target?players.filter(o=>!quiet(e,o,game)):players,home))
 if(spider)climb(game,e,p)
 if(e.index&&(!chief?.hp||e.flee>now)){
  if(distance(e,home)<home.r)stride(game,e,heading(chief||home,e),.61)
  return
 }
 // Break the archer's sight line even if the arrow came from beyond
 // the den. Circle a high rock before closing. Never cancel a tell.
 if(e.flank&&!e.wind&&!(e.open>now)){
  const shot=e.flank
  if(!shot.until){
   e.hookSide=-(e.hookSide||1)
   shot.until=now+3
   e.hookAgain=now+6
  }
  if(shot.until>now&&(shot.high||distance(e,shot)>4)){
   // Keep the rock between the ledge and the wound once out of sight.
   if(shot.high&&shot.until-now<2&&!refs.visible(game,e,shot))return
   const bend=shot.high?1.91:shot.until-now>1.5?1.39:.54
   const yaw=distance(e,home)>home.r-3?heading(e,home):heading(e,shot)+e.hookSide*bend
   if(stride(game,e,yaw,s.run*.1))return
  }
  delete e.flank
 }
 if(!p||refuge(game.world,p,home.water)||!home.water&&shelter(game.w,p)||distance(e,home)>home.r||distance(p,home)>home.r){
  delete e.castAround
  calm(e);e.calmness=1;e.wait=0
  if(wingHunt(e.den))return foldWings(game,e)
  if(home===dens.longcarry){delete e.aim;return}
  if(home===dens.borrower){releaseShadow(game,e);roost(game,e);return}
  if(home.hollow){delete e.mirrors;delete e.aim;e.stage=0}
  if(home.wood){
   e.sit=sleeping||distance(e,home)<1.6||!stride(game,e,heading(e,home),s.run*.1)
   delete e.aim
  }else if(distance(e,home)>2)stride(game,e,heading(e,home),.34)
  return
 }
 const d=distance(e,p),a=heading(e,p)
 if(!e.index){
  const n=players.filter(q=>distance(q,e)<30).length
  const full=home.gift?companyHealth(s.hp,n):round(s.hp*(1+.48*min(5,max(0,n-1))))
  if(full>e.maxHp){e.hp=round(full*e.hp/e.maxHp);e.maxHp=full}
 }
 if(e.index&&(fire(game,p)||fire(game,e))){
  calm(e);e.next=now+.8
  return circle(game,e,a,d,9,stride)
 }
 if(wingHunt(e.den)&&e.target)return wingFight(game,e,p,players,refs,finish)
 if(home===dens.longcarry&&e.target)return carry(game,e,p,players,refs,stride,finish)
 if(home===dens.borrower&&e.wind)return borrow(game,e,p,refs,finish)
 if(e.wind){
  if(e.move==='crosswind'){
   if(now>=e.launch){
    game.emit({type:'shoreHit',sound:'wings',at:{x:e.x,y:e.y+2,z:e.z}})
    finish(game,e,true)
   }
   return
  }
  if(e.move==='stoop')return stoop(game,e,p,refs,strike)
  if(e.move==='caststake')return moveStone(game,e,p,players,refs,finish)
  if(spider&&e.aim)return catchRoots(game,e,p,players,refs,finish,attacks[e.move])
  if(home===cut&&(e.move==='heave'||e.move==='rockfall'))return moveStone(game,e,p,players,refs,finish)
  return strike(game,e,p,refs)
 }
 if(e.open>now||e.swung+.45>now)return
 if(e.den==='sedgemaw'&&e.swung+4.52>now&&e.stage!==2){
  // Slip across the bow in the reeds. Once on the mud she has
  // nowhere to hide and wheels on the spot instead.
  const turn=distance(e,home)>home.r*.62?heading(e,home):a+(e.beat%2?1:-1)*1.94
  stride(game,e,turn,e.stage?.56:.36)
  return
 }
 if(!e.target){
  if(!pilgrim&&d>s.warn&&!(spider&&e.burn)&&!(home.wood&&e.flash>now)||e.index&&!chief.target||!e.meeting&&!challengeAt(game.world,p,e.group,!!home.gift||!!home.mark))return
  e.warn=now+(e.index?1.75:1.45)
  e.wait=now
  if(!e.index&&(!home.elder||!e.told)){
   game.msg(home.hint,'',p.id)
   if(home.elder)e.told=true
  }
 }
 e.target=p.id
 if(wingHunt(e.den))return wingFight(game,e,p,players,refs,finish)
 if(home===dens.longcarry)return carry(game,e,p,players,refs,stride,finish)
 if(spider)e.stage=e.burn||e.hp<e.maxHp*.48?2:1
 if(home.wood)e.sit=false
 // Break across the lantern once on first contact. Remember the direction
 // the hunter was looking so a player who hears the collar can turn in time.
 if(home===dens.barrowhound&&!e.meeting&&e.castAround!==false){
  if(!e.castAround&&d<5.8&&distance(p,home)<home.r-7){
   const side=sin(heading(p,e)-p.yaw)<0?1:-1
   e.castAround={until:now+3.6,yaw:p.yaw,side}
   game.emit({type:'shoreHit',sound:home.voice,at:{x:e.x,y:e.y,z:e.z}})
  }
  const arc=e.castAround
  if(arc){
   if(now<arc.until&&(d<4||cos(a-arc.yaw)<.91)&&distance(e,home)<home.r-1){
    const turn=Math.PI/2+max(-.55,min(1.13,(6-d)*.4))
    if(stride(game,e,a+arc.side*turn,s.run*.1))return
   }
   e.castAround=false
  }
 }
 if(e.warn>now){e.yaw=a;e.calmness=min(1,(e.warn-now)/1.45);return}
 e.warn=0;e.calmness=0
 if(e.den==='icewight'&&enemyCast(game,e,p,d,!fire(game,p)&&!fire(game,e))){e.yaw=a;return}
 if(!e.index&&!spider){
  const stage=hurtStage(e)
  if(e.den==='sedgemaw'&&stage>e.stage){
   e.stage=stage;e.bellow=e.open=e.next=now+3.6
   game.emit({type:'shoreHit',at:{x:e.x,y:1,z:e.z},sound:'huff'})
   return
  }
  const split=e.den==='frostking'&&stage===2&&now>e.call+28
  if(home.gift&&(stage>e.stage||split)&&!(e.call+5>now)){
   e.stage=stage
   if(e.den==='frostking'){
    e.call=now;e.gale=now+6;e.open=e.next=now+3.4;e.yaw=a
    game.w.fracture={x:p.x,z:p.z,r:2.25,at:Math.ceil(now+2.7),until:now+11}
    for(const q of players)if(distance(q,e)<46)game.msg('Ice splitting. Run clear of the cracks!','collapse',q.id)
    return
   }
   if(!home.pack){
    e.warn=now+1.28;e.next=e.warn;e.yaw=a
    game.emit({type:'shoreHit',sound:home.voice,at:{x:e.x,y:e.y+1,z:e.z}})
    return
   }
   e.call=now;e.open=now+1.85;e.next=now+3.1;e.yaw=a
   for(const o of pack)if(o.group===e.group&&o.index&&o.hp>0)o.next=now+o.index*.36
   return
  }
 }
 if(home===dens.borrower)return borrow(game,e,p,refs,finish)
 // Break contact after committing. A wound on the near side sends
 // the next pass the other way. Later passes come from farther round.
 if(home.gift&&!e.index&&!spider&&!home.water&&e.swung&&e.beat&&e.swung+breakTime(e)>now&&!(e.caught>now)){
  if(home===dens.galebreaker&&e.untilWind>now)return
  const turn=(e.wound?.side||1)*(e.beat%2?1:-1)
  const wide=king||e.kind==='irontusk'
  let yaw=a+turn*(d<(king&&e.stage===1?14:wide?9:6)?2.58:1.49)
  if(distance(e,home)>home.r*.62)yaw=heading(e,home)
  if(e.den==='cinderback'&&e.beat%4===1){
   const post=stockade.find(o=>!game.w.felled[o.id])
   if(post){
    if(distance(e,post)<3.8)return
    yaw=heading(e,post)
   }
  }
  if(home===cut)yaw=distance(e,home)>1?heading(e,home):a+turn*1.68
  stride(game,e,yaw,s.run*.1)
  return
 }
 const busy=refs.stance(game,p).pause>now||pack.some(o=>o!==e&&o.wind&&o.target===p.id)||game.w.enemies.some(o=>o.target===p.id&&o.wind)
 const face=cos(heading(p,e)-p.yaw)>-.25
 const waiting=home.pack&&!e.index&&face&&d>3&&now<(e.wait||0)+3.6-e.stage*.95
 if(spider&&p.bound>now)return
 // A wolf only darts in during the retreat. Give the leader time
 // to get back in, even when three wolves surround one hunter.
 const yieldTurn=e.index&&home.pack&&chief.target===p.id&&
  (!chief.swung||chief.wind||now>chief.swung+breakTime(chief)-1||pack.some(o=>o.index&&o.group===e.group&&o.swung>chief.swung))
 if(busy||waiting||now<e.next||yieldTurn){
  if(home===dens.galebreaker&&e.untilWind>now)return
  if(home.water||home.wood||spider)return
  if(king){
   if(d<10&&e.move==='tines')stride(game,e,a+Math.PI,.56)
   return
  }
  return circle(game,e,a,d,e.index?6:4.7,stride)
 }
 const bull=e.kind==='irontusk'
 if(bull&&e.stage&&e.beat%4===0&&d<5&&!(e.retreat<now)){
  e.retreat??=now+1
  if(stride(game,e,a+Math.PI,.37))return
 }
 delete e.retreat
 // Close on foot between springs instead of repeating the leap.
 const far=home.water&&p.row?e.kind==='vesksnapper'?snapperReach:3.94:2.58
 let move=e.index?'leap':bull||home.pack?home.moves[e.beat%4]:d>far?home.moves[0]:home.moves[1+e.beat%3]
 if(e.den==='cinderback'){
  const panel=stockade.find(o=>!game.w.felled[o.id]&&distance(o,e)<5.6)
  const step=e.beat%4
  if(panel&&step===1)move='caststake'
  else if(!step||e.stage===2&&step===3)move='breach'
  else if(step===2||e.stage===1&&step===1)move='coalroar'
  else move='clout'
  if(move==='caststake')e.stake=panel.id
 }
 if(home===dens.galebreaker){
  if(e.beat%(e.stage===2?3:4)===0)move='crosswind'
  else if(!e.pinned&&e.beat%4===1)move='stoop'
  else move=e.stage===1&&e.beat%4===1?'wingbeat':e.beat%2?'hookbill':'wingbeat'
  if(move==='stoop'&&d>29)return stride(game,e,a,.42)
 }
 if(spider){
  move=home.moves[e.beat%3]
  if(e.stage===2&&d>5&&move==='pendulum'&&d>13)return stride(game,e,a,e.burn?.82:.54)
 }
 if(king)move=e.beat%(e.stage===2?3:2)===1?'tines':'whitehart'
 if(e.den==='frostking')move=e.beat%(e.stage===2?3:2)===1?'hewer':'keel'
 if(home.mark)move=e.beat%2?'uproot':'bough'
 if(home===cut){
  const q=game.w.quarry
  const collapse=!q.fell&&(e.stage||q.blocks.length>=2)
  // Leave the cliff to round a block. Only retreat to pull a stone
  // while the hunter is visible from the lip.
  const throwing=d>5&&d<attacks.heave.reach&&!q.fell&&q.blocks.length<5&&
   refs.visible(game,{...e,x:home.x,z:home.z,y:game.t.height(home.x,home.z)},p)
  if((collapse||throwing)&&distance(e,home)>1.48&&d>4){
   return stride(game,e,heading(e,home),.165)
  }
  move=collapse&&distance(e,home)<1.5?'rockfall':throwing?'heave':e.beat%2?'quake':'scythe'
  if(move==='rockfall')e.yaw=-Math.PI/2
 }
 if(e.den==='sedgemaw'){
  // Short rushes through the lanes leave a trail to follow. On the
  // mud she holds her ground and sweeps the bank.
  if(!e.mistAt||now>e.mistAt+22){
   mist(game.w,e,19,15,e.id);e.mistAt=now
  }
  const pattern=[['mawsnap','broadtail','mawsnap'],['upwell','upwell','broadtail'],['broadtail','mawsnap','broadtail']][e.stage]
  move=pattern[e.beat%3]
  if(d>attacks[move].reach+(p.row?1.5:0)){
   const bend=e.stage===1&&d>12?.47*sin(e.beat*3+now):0
   return stride(game,e,a+bend,[.31,.58,.22][e.stage])
  }
  if(e.beat%4===3&&!(e.rolled>e.swung)&&!(e.bellow+6>now)){
   e.bellow=e.open=e.next=now+2.35
   game.emit({type:'shoreHit',at:{x:e.x,y:1,z:e.z},sound:'huff'})
   return
  }
 }
 const m=attacks[move]
 // Don't keep walking straight into the obstacle hiding a nearby
 // hunter. Follow its edge until the next tell has a clear line.
 if(home.gift&&!home.water&&!spider&&d<7&&!refs.visible(game,e,p)){
  return stride(game,e,a+(e.beat%2?1:-1)*1.82,s.run*.1)
 }
 if(!spider&&move!=='crosswind'&&move!=='stoop'&&move!=='rockfall'&&e.den!=='sedgemaw'&&(d>(e.index?4.4:m.speed?e.kind==='cinderback'?24:king?18:bull?16:9:home.water&&p.row?far:m.reach)||(!bull||!m.speed)&&!refs.visible(game,e,p))){
  return stride(game,e,a,min(s.run*.1,d*.24))
 }
 wounded(chief,p.id)
 if(move==='caststake')game.w.felled[e.stake]=now+600
 if(move!=='rockfall')e.yaw=a
 delete e.aim
 if(move==='pin'||move==='shroud')e.aim={x:p.x,y:game.t.height(p.x,p.z),z:p.z}
 if(move==='whitehart')apparitions(game,e,p)
 else if(king)delete e.mirrors
 e.move=move;e.beat++
 const wind=m.wind+(e.kind==='redthroat'&&move==='tear'?.45:0)
 e.launch=now+wind
 if(move==='crosswind'){
  e.windYaw=a;e.fromWind=e.launch;e.untilWind=e.launch+2.42
 }
 e.duration=wind+(m.speed?max(0,d-(home.water&&p.row?min(far,3.86):m.reach))/m.speed:0)
 e.wind=now+e.duration
 e.wait=e.wind
}

function iceHunter(game,q){
 const p=game.world.active.get(q.id)
 return p&&!p.preview&&!p.fishing?.ice&&!game.world.still.has(q.id)&&q.hp>0&&!q.down&&!(q.safe>game.w.time)&&
  onSheet(game.t,q)&&!inBank(game.w,q)&&!winterRefuge(game.t,game.world.w,q)&&distance(q,fair)>110&&winterWild(game.t,game.w,q.x,q.z)
}
function surveyIce(game,players){
 const {w,hunt,t}=game,now=w.time,site=w.barrow
 const feet=players.filter(q=>iceHunter(game,q))
 const wanted=site&&(feet.some(q=>distance(q,site)<132&&!remembered(game.world.active.get(q.id),'frostking'))||
  w.fracture&&players.some(q=>q.swim&&distance(q,site)<62))
 const nearby=[]
 for(const e of Object.values(hunt.animals))if(dens[e.den]?.ice){
  const home=hunt.herds.get(e.id)
  const keep=e.den==='frostking'?wanted&&distance(home,site)<1:
   (e.den!=='icewolf'||w.floes?.includes(home.floe))&&e.leave>now&&feet.some(q=>distance(q,e)<69)
  if((e.hp?keep:e.fell+2>now)&&winterWild(t,w,e.x,e.z,3)){nearby.push(e);continue}
  delete hunt.animals[e.id];delete w.tracks[e.id];hunt.herds.delete(e.id)
  if(!e.fell&&e.den!=='frostking')w.taken[e.id]=now+65
  if(e.den==='frostking'&&!feet.some(q=>distance(q,e)<64))delete w.fracture
 }
 if(wanted&&!hunt.animals[kingsTrack]&&!(w.taken[kingsTrack]>now))wake(game,'frostking',0,null,{...dens.frostking,...site})
 hunt.onIce=!!(site||nearby.length||w.floes?.length)
 for(const q of feet){
  if(site&&distance(q,site)<155||nearby.some(e=>distance(q,e)<88)||!winterWild(t,w,q.x,q.z,90))continue
  if(awake(game.world.active.get(q.id),'beastward',now))continue
  const floe=w.floes?.find(f=>distance(q,f)<32)
  const storm=weatherAt(now,q.x,q.z).storm
  if(!floe&&(!site||storm<.72&&t.height(q.x,q.z)>-9))continue
  if(nearby.length>=8||fire(game,q)||feet.some(p=>distance(p,q)<45&&p.tool==='lantern'))continue
  const den=floe?'icewolf':storm>.72?'icewight':'underice'
  const group='den:'+den+':'+q.id
  if(w.taken[group+'/0']>now)continue
  const d=den==='underice'?3:17,x=(floe||q).x+sin(q.yaw+.51)*d,z=(floe||q).z-cos(q.yaw+.51)*d
  if(!bearingIce(t,x,z)||!winterWild(t,w,x,z,50))continue
  const home={...dens[den],x,z,floe}
  const e=wake(game,den,0,null,home,group)
  if(floe){
   Object.assign(hunt.herds.get(e.id),{x:floe.x,z:floe.z})
   e.stun=now+9
   game.msg('Wolves on the far side of the fire.','wolf',q.id)
  }
  if(den==='underice'){
   e.submerged=true;e.target=q.id
   game.msg(home.hint,'slap',q.id)
  }
  e.leave=now+(floe?240:55);e.returnAfter=135
  nearby.push(e)
 }
}

// A hunter swims abreast of a traveller. It can only come through a hole
// it has had time to make. Once through, its feet are pinned to that spot.
function throughHole(game,e,players,refs,strike,calm){
 const now=game.w.time,p=players.find(q=>q.id===e.target)
 if(!p||distance(p,e)>22){calm(e);e.leave=now;return}
 if(!e.submerged){
  if(e.wind)return strike(game,e,p,refs)
  if(now>e.swung+3.8||!e.swung)e.leave=now
  return
 }
 const h=game.hunt.herds.get(e.id)
 if(!h.stop||distance(p,h.stop)>3.2)h.stop={x:p.x,z:p.z,at:now}
 if(h.hole&&distance(e,p)>2.45){
  h.stop={x:p.x,z:p.z,at:now}
  delete h.hole
 }
 if(!h.hole){
  const a=p.yaw+.72,x=p.x+sin(a)*2,z=p.z-cos(a)*2
  const k=min(1,1.3/(Math.hypot(e.x-x,e.z-z)||1))
  e.x+=(x-e.x)*k;e.z+=(z-e.z)*k;e.yaw=p.yaw
  if(now<h.stop.at+3||!winterWild(game.t,game.w,e.x,e.z,3)||!bearingIce(game.t,e.x,e.z)||game.t.height(e.x,e.z)>-8||
     [...game.world.active.values()].some(o=>o.travel&&distance(o.travel,e)<1.5))return
  const holes=game.w.breathing??=[]
  if(holes.length>=8)return
  h.hole={x:e.x,z:e.z,at:now,until:now+14}
  holes.push(h.hole)
  game.world.emit({type:'shoreHit',sound:'slap',at:{x:e.x,y:iceHeight,z:e.z}})
 }
 if(now<h.stop.at+5||now<h.hole.at+2||refs.stance(game,p).pause>now)return
 e.submerged=false;e.rise=now;e.yaw=heading(e,p);e.move='hookice'
 e.duration=attacks[e.move].wind;e.wind=e.launch=now+e.duration
 game.msg('A hand through the ice!','slap',p.id)
}

// Give up the aim well before the throw. A second hunter can see the
// same landing spot. Cover protects even a hunter within the impact radius.
function moveStone(game,e,p,players,refs,finish){
 const {w,t}=game,now=w.time,m=attacks[e.move],q=w.quarry,fall=e.move==='rockfall'
 if(!fall&&!e.aim){
  e.yaw=heading(e,p)
  if(e.wind-now<=m.lock)e.aim={x:p.x,z:p.z,y:t.height(p.x,p.z)}
 }
 if(now<e.wind)return
 const at=fall?{x:wall.x+6,z:wall.z}:e.aim
 let hit=false
 for(const o of players){
  const inside=fall?Math.abs(o.z-at.z)<5.6&&Math.abs(o.x-at.x)<6:distance(o,at)<2.17
  if(!inside||Math.abs(o.y-t.height(at.x,at.z))>2.6||!refs.visible(game,e,o))continue
  refs.defend(game,o,e,m.damage,'crush')
  refs.stance(game,o).pause=now+.7
  hit=true
 }
 if(fall){
  q.fell=now
  // Leave the middle open wide enough for his shoulders. An earlier
  // throw can already occupy one of the places the face breaks into.
  for(const [dx,dz] of [[5.3,-5],[7.1,-2.93],[5,2.73],[7.4,4.64],[9.67,3.1]]){
   const x=wall.x+dx,z=wall.z+dz
   if(q.blocks.every(b=>distance(b,{x,z})>2))q.blocks.push({x,y:t.height(x,z),z})
  }
 }else if(e.move==='heave'&&at.y>.2&&distance(at,e)>2.7)q.blocks.push(at)
 game.world.emit({type:'shoreHit',sound:'stomp',at:{...at,y:t.height(at.x,at.z)}})
 delete e.aim
 finish(game,e,hit)
}

// First look, then a dash to the pocket. Settle both sides at the same
// instant, even if the player goes home while the thief runs for cover.
function curious(game,e,players,home,stride){
 const now=game.w.time,p=focus(e,players,home)
 e.target=0
 if(e.mourn?.until>now){
  e.yaw=heading(e,e.mourn)
  if(distance(e,e.mourn)>1.24)stride(game,e,e.yaw,.21)
  else e.sit=true
  return
 }
 e.sit=false
 if(!p||distance(e,home)>home.r){
  if(distance(e,home)>2)stride(game,e,heading(e,home),.26)
  return
 }
 const a=heading(e,p),d=distance(e,p)
 if(e.flee>now||e.flash>now)return stride(game,e,a+Math.PI,.4)
 if(e.next>now){e.yaw=a;return}
 if(d>1.55){
  if(d>14)return
  return stride(game,e,a+sin(now*2+home.twig*2)*.55,min(.39,d*.097))
 }
 e.yaw=a
 const o=game.world.active.get(p.id)
 if(!o||game.world.still.has(o.id)||o.pocketsAt>now)return
 const take=['berries','peg','grain'].find(k=>o.goods[k]>1)
 const give=['resin','bark','heartwood'][home.twig]
 if(take)pay(o,{[take]:1})
 reward(game.world,o,{[give]:1})
 o.pocketsAt=now+85
 game.msg((take?'One '+({berries:'berry',peg:'pin',grain:'grain'})[take]+' gone. ':'')+'An entling left '+({resin:'amber resin',bark:'tough bark',heartwood:'living heartwood'})[give]+'.','chitter',p.id)
 e.flee=now+2.3;e.next=now+6
}
