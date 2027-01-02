import {learn,maxHealth,maxStamina,perk} from '../shared/growth.js'
import {fightRates} from '../shared/fighting.js'
import {opponent,bleed,open,spoil,wind,spark,interruptFoe} from './fighting.js'
import {passage} from './factions.js'
import {stringers} from '../shared/resources.js'
import {cure} from './conditions.js'
import {touchWork} from './tideWork.js'
import {lightShadow} from './borrower.js'
import {stitchAction,openHand} from './stitches.js'
import {form,grip,tend,takeWatch,lightRange,pinRange} from './lessons.js'
import {bearingIce} from '../shared/ice.js'
import {lessonCast} from './jobs.js'
import {sitesNear,toWorld} from '../shared/sites.js'
import {walled} from '../shared/sightline.js'
import {refuge} from '../shared/encounters.js'
import {will,spend} from '../shared/will.js'
import {caveById} from '../shared/caves/index.js'
import {caveState} from './caves.js'
import {isNight} from '../shared/talk.js'
import {weatherAt,DAY} from '../shared/skies.js'
import {spellBook as spells,learned,castBlock,casting,practised,casterOf,throughCut,wakeAge,firstLight,awakening} from '../shared/spells.js'
import {obstacle} from '../shared/cover.js'
import {seaAt} from '../shared/seaState.js'
import {bell} from '../shared/greatBeasts.js'
import {flameOf} from '../shared/torches.js'
import {townAt} from '../shared/lakeside.js'
import {dogAt,walkDog} from '../shared/dogWalk.js'
import {dogs} from '../shared/dogs.js'

export function joinMagic(world,p){
 const turn=p.jobs?.open?.['tide.plait']
 if(turn&&turn.s>0&&turn.s<4){turn.s=0;p.jobs.rev++}
 delete p.relief;delete p.offerHand;delete p.cold;delete p.earthPin;delete p.braced;delete p.hushed;delete p.gutter;delete p.surplus;delete p.watchUntil
 delete p.cast;delete p.rod;delete p.candlewake
 if(p.wakeLeft!=null){p.waking=world.w.time+p.wakeLeft-awakening;delete p.wakeLeft}
}
export function leaveMagic(world,p){
 openHand(world,p);delete p.offerHand;delete p.cold;delete p.earthPin;delete p.braced;delete p.hushed;delete p.gutter;delete p.surplus;delete p.watchUntil
 delete p.cast;delete p.rod;delete p.candlewake
 if(p.waking!=null){p.wakeLeft=awakening-wakeAge(p,world.w.time);delete p.waking}
}
function canWake(world,p){
 const {w,atlas}=world,q=p.travel,v=w.province
 const boat=q?.row?v.skiffs?.[q.row]:!q||q.deck||q.aboard?p.ship?.active&&p.ship:null
 return !!(boat&&throughCut(boat)&&atlas.water(boat.x,boat.z))
}
export function tickMagic(world){
 const t=world.w.time
 for(const f of world.w.province.fields||[])if(f.coal&&f.until>t&&t>=f.land+.6)springCoal(world,f,t)
 for(const p of world.active.values()){
  if(p.wisp?.until<=t)delete p.wisp
  if(p.candlewake)leaveLamp(world,p,t)
  if(p.rod<=t)delete p.rod
  takeWatch(world,p,t)
  if(p.awakened){
   tend(world,p)
   const c=p.cast
   if(!c)continue
   const shield=c.focus==='staff'&&!practised(p)&&p.guard
   if(shield||!ready(world,p)||p.hp<c.hp||p.stagger>t){
    delete p.cast
    if(!p.down&&p.hp>0)world.msg(spells[c.key].name+' interrupted · '+(shield?'Lower your shield.':p.hp<c.hp?'You took a hit.':'Steady yourself.'),'',p.id)
    continue
   }
   if(c.release<=t+.001){
    delete p.cast
    release(world,p,c)
   }
   continue
  }
  if(p.down||p.hp<=0||world.still.has(p.id)){
   if(p.waking!=null)p.waking+=.1
   continue
  }
  if(p.waking==null){
   if(!canWake(world,p))continue
   p.waking=t
  }
  const age=wakeAge(p,t)
  if(age>=firstLight&&!p.wisp)p.wisp={until:t+50}
  if(age<awakening)continue
  p.awakened=true;p.will=will(p).max;p.spell='light';delete p.waking
  world.msg('Will powers your spells. Hold R or LB to choose. Press / or hold RB to cast.','page',p.id)
 }
}


const {sin,cos,min,max,hypot}=Math
const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const point=(q,h=0)=>({x:q.x,y:q.y+h,z:q.z})
const ready=(world,p)=>p.awakened&&p.hp>0&&!p.down&&!p.flight&&!p.soar&&!world.still.has(p.id)&&p.travel&&!p.travel.rung&&!p.travel.swim&&!p.doing&&!p.resting
export function magicAction(world,p,a){
 const t=world.w.time
 const fail=text=>world.msg(text,'',p.id)
 if(!p.awakened||p.down||p.hp<=0)return
 if(p.cast)return fail('Finish casting '+spells[p.cast.key].name+' first.')
 if(!ready(world,p))return fail(castBlock(p,t)||'Find your footing before casting.')
 if(p.travel.ride&&world.w.province.vehicles?.[p.travel.ride]?.kind!=='horse')return fail('Step off to cast.')
 if(a.stitch)return stitchAction(world,p,a)
 if(a.choose){
  if(typeof a.choose!=='string'||!learned(p,a.choose))return fail('Return to the lesson or choose a spell you know.')
  const f=a.focus
  if(f!=='hand'&&(!(f==='wand'||f==='staff')||!p.gear[f]))return fail('Take up that focus first.')
  p.spell=a.choose;p.focus=f
  return
 }
 const blocked=castBlock(p,t,world.w.province.fields||[])
 if(blocked)return fail(blocked)
 if(world.cool.get(p.id)>t)return fail('Finish your swing before casting.')
 if(world.w.province.fields?.length>=(p.spell==='fork'?299:300))return fail('Too many spells and traps here. Wait a moment.')
 const key=p.spell,s=spells[key],power=casting(p,key)
 if(key==='kiln'&&!dryFoot(world,p.travel))return world.msg('Stand on dry ground to lay a coal.','',p.id)
 if(!spend(p,power.cost))return world.msg('You need '+power.cost+' Will.','',p.id)
 p.cast={key,...power,start:t,release:t+s.wind,hp:p.hp}
 if(Number.isFinite(a.yaw)&&Number.isFinite(a.pitch))Object.assign(p.cast,{yaw:a.yaw,pitch:max(-1.45,min(1.45,a.pitch))})
 world.cool.set(p.id,t+s.wind+.25)
 p.nextCast=t+s.wind+.6
}
function alteration(world,p,key,at){
 learn(world,p,'restoration',fightRates.work,key+':'+Math.floor(at.x/35)+':'+Math.floor(at.z/35))
}
function release(world,p,c){
 const game=world.marches,q=p.travel,t=world.w.time,a=spells[c.key],h=q.ride?2.35:1.52
 const {yaw,pitch}=q.ride&&c.yaw!=null?c:q
 const pos=point(q,h),v={x:sin(yaw)*cos(pitch),y:sin(pitch),z:-cos(yaw)*cos(pitch)}
 if(game.w.fields?.length>=(c.key==='fork'?299:300)){
  p.will=min(will(p).max,will(p).now+c.cost)
  return world.msg('Too many spells and traps here. Will returned.','',p.id)
 }
 if(a.base)return furtherCast(world,p,c,pos,v,a)
 if(c.key==='mend'){
  restore(world,p,pos,v,c)
  const stone=grip(world,p,pos,v)
  if(stone)lessonCast(world,p,c.key,stone)
  return
 }
 if(!a.speed){
  const serial=game.w.serial,outline=p.outline,sounding=p.sounding
  form(world,p,c.key,pos,v)
  if(game.w.serial!==serial||p.outline!==outline||p.sounding!==sounding)alteration(world,p,c.key,pos)
  return
 }
 if(c.key==='light'&&pitch<-.82){if(!p.wisp&&(q.cave||isNight(t)))alteration(world,p,'light',q);lightShadow(game,q,q);p.wisp={until:t+65};lessonCast(world,p,'carry');return}
 const range=c.key==='light'?lightRange(p,pos,v,world.atlas,a.range):c.key==='bolt'?pinRange(p,pos,v,a.range,t):a.range
 for(const k of ['x','y','z'])v[k]*=a.speed
 launchSpell(game,q,c.key,pos,v,range/a.speed,c.force)
}
// Secondary effects cannot choose a bystander, a protected animal or a company at peace.
export function spellBystander(game,p,e){
 if(e.contact)return !game.world.watch.contacts.get(e.id)?.t.foe
 if(e.roadParty||e.friend||e.ally||e.calm||e.surrendered||e.fled||e.placeAnimal||e.tame||e.spar)return true
 if(e.team)return true
 return !!(e.faction&&p&&passage(game.world,game.world?.active?.get(p.id)||p,e.faction))
}
export function launchSpell(game,source,key,pos,v,life,damage,spread=false){
 const {w,combat}=game,fields=w.fields??=[]
 if(fields.length>=300)return
 const f={spell:key,k:'spell',by:source.id,id:++w.serial,pos,v,life,start:w.time,land:w.time+life,until:w.time+life+.86,...pos}
 fields.push(f)
 combat.shots.push({id:++combat.serial,source,pos,v,life,damage,t:0,spell:f,spread})
 return f
}
// The district also knows which side of a town house has a door.
export function spellStop(game,a,b){
 const hit=obstacle(game,a,b),end=hit||b
 const town=game.t.nearest&&townAt(game.t,a.x,a.z)
 if(walled(town,a,end))return {...point(a),what:'w'}
 return hit
}
function pitchPot(game,at){
 for(const site of sitesNear(at.x,at.z)){
  if(hypot(site.x-at.x,site.z-at.z)>site.r)continue
  for(const o of site.settle?.props||[])if(o.type==='pitchpot'){
   const q={...toWorld(site,o.x,o.z),y:site.y+.63}
   if(distance(q,at)<1.25)return q
  }
 }
}
function restore(world,p,pos,v,c){
 const {marches:game,w}=world,q=p.travel,land=w.province,t=w.time
 let best=spells.mend.range,target=p,at=pos,pet
 const offer=(who,o,type)=>{
  const r=distance(pos,o),dot=(o.x-pos.x)*v.x+(o.y-pos.y)*v.y+(o.z-pos.z)*v.z
  if(r>best||dot<0||r*r-dot*dot>(.6+.055*r)**2||spellStop(game,pos,o))return
  best=r;target=who;at=o;pet=type
 }
 for(const o of world.active.values())if(o!==p&&o.travel&&o.hp>0&&!o.down)offer(o,point(o.travel,1.22))
 if(c.key==='wash'){
  const helped=cure(target,'poison','bleeding','cold')
  if(helped)learn(world,p,'restoration',fightRates.mend,'wash:'+target.id)
  world.msg(helped?'Clean water · '+target.name:'No wound to wash.','page',p.id)
  return mark(game,q,'mend',at,pos,2.4,{to:target.id})
 }
 for(const horse of Object.values(land.vehicles||{}))if(horse.kind==='horse')offer(horse,point(horse,1.27),'horse')
 const d=townAt(world.atlas,q.x,q.z)
 if(d&&dogs[d.port.id]){
  const leg=land.justice.dogs?.[d.port.id],a=dogAt(d,leg,t),o=d.world(a.x,a.z)
  offer(leg,{...o,y:world.atlas.height(o.x,o.z)+.51},'dog')
 }
 if(pet==='dog')walkDog(d,land.justice,t,[],p)
 else if(pet==='horse'){target.restored=t+30}
 else{
  const missing=max(0,maxHealth(target)-target.hp-(target.heal?.left||0))
  const spare=target===p?max(0,c.force-missing):0
  const kinds=[]
  if(perk(p,'mendClot'))kinds.push('bleeding')
  if(perk(p,'mendClean'))kinds.push('poison')
  if(perk(p,'mendWarm'))kinds.push('cold')
  const helped=cure(target,...kinds)
  if(missing||helped)learn(world,p,'restoration',fightRates.mend,'mend:'+target.id)
  if(perk(p,'mendWard')){target.guards??={};target.guards.bleeding=max(target.guards.bleeding||0,15)}
  if(perk(p,'mendWake'))target.stagger=0
  if(perk(p,'mendLight'))target.wisp={until:max(target.wisp?.until||0,t+35)}
  const first=perk(p,'mendQuick')?min(missing,10):0
  target.hp+=first
  if(target!==p&&missing&&perk(p,'mendEcho'))p.hp=min(maxHealth(p),p.hp+min(missing,9))
  if(spare)p.surplus={left:spare,until:t+8}
  target.heal={rate:max(target.heal?.rate||0,c.force/4),left:(target.heal?.left||0)+c.force-spare-first}
  target.stamina=perk(p,'mendDeep')?maxStamina(target):min(maxStamina(target),(target.stamina??0)+c.force)
 }
 ;(land.fields??=[]).push({...at,id:++land.serial,k:'spell',spell:'mend',pos,by:p.id,to:pet?undefined:target.id,start:t,land:t,until:t+2.4})
}
function wet(e,t){return e.splashedUntil>t||e.swim||e.wade>.1||e.wet>0||e.y<=.04}
export function groundArc(game,q,from){
 const p=game.world.active.get(q.id),now=game.w.time
 if(!(p?.gutter?.until>now)||p.worn?.shield!==p.gutter.key||!q.guard)return false
 const stance=game.combat.stances.get(q.id)
 const x=from.x-q.x,z=from.z-q.z
 if(!(stance?.guardAt>=now-.55)||x*sin(q.yaw)-z*cos(q.yaw)<hypot(x,z)*.45)return false
 delete p.gutter
 game.emit({type:'shoreHit',sound:'block',at:point(q,.12)})
 return true
}
export function spellHit(game,shot,at,e,targets,defend){
 const {w}=game,t=w.time,f=shot.spell,key=f.spell,p=shot.source
 Object.assign(f,point(at),{land:t,until:t+.92})
 if(p.wild){
  const receiver=e&&game.world.active.get(e.id)
  if(receiver?.rod>t){
   delete receiver.rod
   receiver.will=min(will(receiver).max,will(receiver).now+45)
   mark(game,e,'bolt',at,point(e,1.65),.86)
   game.msg('Lightning Rod · Spell caught','page',e.id)
   return
  }
  if(e&&key==='bolt'&&wet(e,t)&&groundArc(game,e,shot.pos))return
  if(e&&!refuge(game.world,e,true))defend(game,e,p,shot.damage,'arrow',shot.pos)
  return
 }
 const caster=game.world.active.get(p.id)
 if(key==='light'){
  if(caster){
   if(!caster.wisp&&p.cave&&at.what!=='w')alteration(game.world,caster,'light',at)
   lightShadow(game,at,p)
  }
  if(caster){caster.wisp={until:t+65,at:point(at,.27)};lessonCast(game.world,caster,key,at)}
  return
 }
 if(f.road){
  if(at.y<=.13&&game.t.water(at.x,at.z))icePath(game,p,shot.pos,at)
  else game.msg('Aim at open water.','',p.id)
  return
 }
 if(e&&shot.spread&&spellBystander(game,p,e))return
 touchWork(game,p,f,at)
 const water=at.y<=.13&&game.t.water(at.x,at.z)
 if(water)f.water=true
 if(key==='fire'){
  if(!e&&!water)f.scorch=true
  const tar=!e&&pitchPot(game,at)
  if(tar)w.fields.push({...tar,id:++w.serial,k:'firepot',by:p.id,hearth:true,land:t,until:t+32})
  else if(water||(at.what==='t'||at.what==='w')&&weatherAt(t,at.x,at.z).rain>.3)f.steam=true
  else{
   if(e?.kind==='quarrywarden')e.dry=t+16
   if(e?.kind==='barkback')e.bleed={burn:true,by:p.id,until:t+5,at:t+1,n:7}
   if(!e&&at.y-game.t.height(at.x,at.z)<2.8)game.ignite(game,at,p.id,true)
  }
 }
 if(key==='frost'){
  if(e?.den==='icewight'){e.hardened=t+9;e.hp=min(e.maxHp,e.hp+20);return}
  if(e)e.slow=t+5
  if(e?.den==='cinderback')e.cooled=t+5
  for(const b of w.fields)if(b.k==='firepot'&&distance(b,at)<3.5){
   const stop=spellStop(game,shot.pos,point(b,.28))
   if(!stop||b.hearth&&distance(stop,b)<1.25)b.until=t
  }
  if(water)freeze(game,at,f)
 }
 if(key==='frost'&&caster&&water){
  if(f.plate)alteration(game.world,caster,'ice',at)
  if(f.plate||bearingIce(game.world.atlas,at.x,at.z))lessonCast(game.world,caster,key,at)
  else game.msg('Wait for calm water clear of boats.','',p.id)
 }
 if(key==='bolt'&&!f.arcs){
  if(distance(at,bell)<3||w.fields.some(b=>b.k==='tripbell'&&distance(at,b)<3))game.world.emit({type:'shoreHit',sound:'bell-ship',at})
  const conducts=o=>wet(o,t)||perk(caster,'spellArc')&&(o.plate||o.kind==='vanguard'||o.kind==='captain')
  if(water||e&&conducts(e)){
   const used=new Set([e])
   let prev=at
   for(let i=0;i<3;i++){
    let to,d=6
    for(const b of targets){
     if(used.has(b)||b.contact||!b.wild&&!b.beast||!conducts(b)||b.hp<=0||spellBystander(game,p,b))continue
     const q=point(b,.78),gap=distance(q,prev)
     if(gap<d&&!spellStop(game,prev,q)){to=b;d=gap}
    }
    if(!to)break
    used.add(to);prev=point(to,.78);(f.arcs??=[]).push(prev)
    const hp=to.hp,trained=caster&&opponent(game,p,to)
    game.hit(to,p,Math.round(shot.damage*.6),'pierce',prev)
    if(trained&&to.hp<hp)learn(game.world,caster,'combatMagic',fightRates.cast/3,'spell:'+to.id)
   }
  }
  if(e&&['captain','vanguard','mauler'].includes(e.kind))game.stun(e,t,2)
 }
 const cave=caveById.get(p.cave)
 if(cave&&key!=='bolt')for(const l of cave.lamps||[]){
  if(l.kind==='crystal'||l.kind==='foxfire')continue
  const q={x:cave.x+l.at[0],y:cave.y+l.at[1]+.56,z:cave.z+l.at[2]}
  if(distance(at,q)<2.2&&!spellStop(game,shot.pos,q))caveState(game.world,cave.id).lamps[l.id]=key==='fire'?t+DAY:0
 }
 if(key!=='bolt')for(const b of game.buildsAt?.(at.x,at.z)||w.builds){
  if(!b.done||!['camp','torch'].includes(b.kind)||distance(b.kind==='torch'?flameOf(b):b,at)>2.45)continue
  const q=b.kind==='torch'?flameOf(b):point(b,.5)
  if(!spellStop(game,shot.pos,q))b.doused=key==='frost'?t+18:0
 }
 if(!e)return
 const hp=e.hp,trained=caster&&opponent(game,p,e),wasOpen=e.open>t
 game.hit(e,p,shot.damage,'pierce',e.contact||e.roadParty||e.kind==='borrower'?{...at,spell:key}:at,.09)
 if(!trained||e.hp>=hp)return
 learn(game.world,caster,'combatMagic',fightRates.cast,'spell:'+e.id)
 if(wasOpen&&perk(caster,'spellBreath'))wind(caster,18)
 const state=game.combat?.stances.get(caster.id)
 if(key==='fire'){
  if(e.hp<=0&&perk(caster,'spellCoal'))spark(caster,12)
  if(e.rimeUntil>t&&perk(caster,'spellSteam')){
   f.steam=true
   open(e,t)
   if(perk(caster,'spellBreak'))bleed(caster,e,t,5,6)
   e.rimeUntil=e.slow=0
  }
  if(perk(caster,'spellEmber'))spoil(e,t)
  if(perk(caster,'spellWake'))bleed(caster,e,t,3,3,true)
 }else if(key==='frost'){
  e.rimeUntil=t+5
  if(perk(caster,'spellWake'))spoil(e,t)
  if(wet(e,t)&&perk(caster,'spellRime'))open(e,t)
  if(state&&perk(caster,'spellSnow'))state.freeLight=t+2
  if(e.bleed?.burn&&perk(caster,'spellQuench')){delete e.bleed;interruptFoe(e,t,game.stun)}
 }else if(key==='bolt'){
  if(wet(e,t)&&perk(caster,'spellWake'))open(e,t)
  if(e.rimeUntil>t&&perk(caster,'spellGlass'))interruptFoe(e,t,game.stun)
  if(state&&perk(caster,'spellFlash'))state.dodgeReady=t
 }
}

// Aim once. A sidestep after the tell is enough even on a slow crossing.
export function enemyCast(game,e,p,d,clear){
 const spec=casterOf(e)
 if(!spec)return false
 const now=game.w.time,c=e.casting
 if(c){
  if(!clear||c.who!==p.id||e.hp<c.hp||e.stun>now||now>c.release+.16||
   refuge(game.world,p,true)||refuge(game.world,e,true)){
   delete e.casting
   return false
  }
  if(now+.001<c.release)return true
  delete e.casting
  const v={},speed=spells[c.key].speed/distance(c.pos,c.at)
  for(const k of ['x','y','z'])v[k]=(c.at[k]-c.pos[k])*speed
  launchSpell(game,{...point(e),wild:true,id:e.id,group:e.group},c.key,c.pos,v,28/spells[c.key].speed,16)
  e.open=now+.6;e.next=now+1.6
  return true
 }
 if(!clear||d<5||d>21||e.next>now||e.nextSpell>now||e.open>now||
  refuge(game.world,p,true)||refuge(game.world,e,true))return false
 const pos=point(e,1.48),at=point(p,1.02)
 if(spellStop(game,pos,at))return false
 e.casting={key:spec.key,pos,at,who:p.id,start:now,release:now+1.5,hp:e.hp}
 if(!e.nextSpell)game.msg(spells[spec.key].name+' · Step aside or guard.','',p.id)
 e.nextSpell=now+11
 game.emit({type:'shoreHit',at:pos,sound:'hiss'})
 return true
}


// All the later gestures leave ordinary spell fields. The same clock,
// clipping, field budget and expiry apply to both people on the shore.
function mark(game,q,spell,at,pos,life,extra){
 const w=game.w,t=w.time,fields=w.fields??=[]
 if(fields.length>=300)return
 const f={k:'spell',id:++w.serial,by:q.id,spell,...point(at),pos,v:{x:0,y:0,z:0},start:t,land:t,until:t+life,...extra}
 fields.push(f)
 return f
}
function freeze(game,at,f){
 const w=game.w,t=w.time
 if(seaAt(at.x,at.z,t).height<.55&&!throughCut(at)){
  // Leave water beside the hull even with a very short cast.
  let radius=2.45
  for(const boat of Object.values(w.skiffs||{})){
   const dx=at.x-boat.x,dz=at.z-boat.z,s=sin(boat.yaw),c=cos(boat.yaw)
   const along=max(0,Math.abs(dx*s-dz*c)-1.44)
   radius=min(radius,(hypot(along,dx*c+dz*s)-.88)*.84)
  }
  if(radius>.36){f.plate=radius;f.until=t+9;f.y=.075}
 }
}
function icePath(game,q,pos,end){
 const dx=end.x-pos.x,dz=end.z-pos.z,count=Math.ceil(hypot(dx,dz)/3.25)||1
 let laid=0
 for(let i=1;i<=count;i++){
  const at={x:pos.x+dx*i/count,z:pos.z+dz*i/count,y:.075}
  if(!game.t.water(at.x,at.z)){if(laid)break;continue}
  const f={};freeze(game,at,f)
  if(!f.plate)break
  if(!mark(game,q,'frost',at,pos,15,{plate:f.plate,water:true}))break
  laid++
 }
 if(laid)alteration(game.world,game.world.active.get(q.id),'road',end)
 if(!laid)game.msg('Wait for calm water clear of boats.','',q.id)
}
const foe=(game,q,e)=>e.wild&&!e.contact&&e.hp>0&&!spellBystander(game,q,e)
function springCoal(world,f,t){
 const p=world.active.get(f.by),q=p?.travel,game=world.marches
 if(!q||p.down||p.hp<=0||distance(f,q)>60){f.until=t;return}
 for(const e of game.w.enemies){
  if(!foe(game,q,e)||distance(e,f)>3.8)continue
  const at=point(e,.85)
  if(spellStop(game,f,at))continue
  const damage=f.coal
  delete f.coal
  f.pos=point(f)
  spellHit(game,{spell:f,source:q,pos:f.pos,damage},at,e,[])
  return
 }
}
function leaveLamp(world,p,t){
 const a=p.candlewake,q=p.travel
 if(!q||p.down||a.until<=t||!a.left){delete p.candlewake;return}
 if(a.last&&distance(a.last,q)<3.5)return
 a.last=point(q)
 mark(world.marches,q,'light',point(q,.92),a.last,35,{lamp:true})
 a.left--
}
const dryFoot=({atlas},q)=>!q.swim&&!q.row&&!q.deck&&!q.ride&&!q.aboard&&!(q.wade>.1)&&!atlas.water(q.x,q.z)
function furtherCast(world,p,c,pos,v,a){
 const game=world.marches,q=p.travel,t=world.w.time
 if(c.key==='wash')return restore(world,p,pos,v,c)
 if(c.key==='fork'){
  for(const side of [-.17,.17]){
   const speed=spells.fire.speed
   const d={x:speed*(v.x*cos(side)-v.z*sin(side)),z:speed*(v.x*sin(side)+v.z*cos(side)),y:speed*v.y}
   launchSpell(game,q,'fire',pos,d,a.range/speed,c.force,true)
  }
 }else if(c.key==='road'){
  const r=spells.frost.speed
  const f=launchSpell(game,q,'frost',pos,{x:v.x*r,y:v.y*r,z:v.z*r},a.range/r,0)
  if(f)f.road=true
 }else if(c.key==='kiln'){
  const at=point(q,.36)
  if(!dryFoot(world,q))return world.msg('Stand on dry ground to lay a coal.','',p.id)
  for(const f of game.w.fields||[])if(f.coal&&f.by===p.id)f.until=t
  mark(game,q,'fire',at,pos,20,{coal:c.force})
 }else if(c.key==='rod'){
  p.rod=t+8
  world.msg('Lightning Rod · Eight seconds','page',p.id)
 }else if(c.key==='trail'){
  p.candlewake={left:10,until:t+a.range}
  leaveLamp(world,p,t)
 }else if(c.key==='glint'){
  let seam,d=Infinity
  for(const l of stringers){
   const gap=hypot(l.x-q.x,l.z-q.z)
   if(gap<d){d=gap;seam=l}
  }
  const dx=(seam.x-q.x)/(d||1),dz=(seam.z-q.z)/(d||1)
  for(let i=1;i<=5;i++){
   const r=min(d,i*i*.45),at={x:q.x+dx*r,z:q.z+dz*r,y:pos.y-.55+.08*i}
   if(spellStop(game,pos,at))break
   mark(game,q,'light',at,pos,16,{lamp:true})
   if(r===d)break
  }
  world.msg(seam.name+' · '+Math.round(d)+' m · '+(Math.round(Math.atan2(dx,-dz)*180/Math.PI)+360)%360+'°','page',p.id)
 }else if(c.key==='share'){
  const hurt=[]
  for(const o of world.active.values()){
   if(!o.travel||o.down||o.hp<=0||o.hp>=maxHealth(o))continue
   const at=point(o.travel,1.2)
   if(distance(at,pos)<=a.range&&(o===p||!spellStop(game,pos,at)))hurt.push({o,at})
  }
  if(!hurt.length)return world.msg('No one here needs mending.','',p.id)
  if(hurt.some(({o})=>o.hp+(o.heal?.left||0)<maxHealth(o)))alteration(world,p,'share',pos)
  for(const {o,at} of hurt){
   const n=c.force/hurt.length
   o.heal={rate:max(o.heal?.rate||0,n/4),left:(o.heal?.left||0)+n}
   mark(game,q,'mend',at,pos,2.4,{to:o.id})
  }
 }else{
  const frost=c.key==='cuff',arcs=[]
  const catches=at=>{
   const d=distance(pos,at)
   if(d>a.range||frost&&(at.x-pos.x)*v.x+(at.y-pos.y)*v.y+(at.z-pos.z)*v.z<d*.53)return false
   return !spellStop(game,pos,at)
  }
  if(frost)for(const f of game.w.fields||[])if((f.k==='firepot'||f.coal)&&catches(point(f,.22)))f.until=t
  for(const e of game.w.enemies){
   if(!foe(game,q,e))continue
   const at=point(e,.9)
   if(!catches(at))continue
   if(opponent(game,q,e)&&(frost?e.den!=='icewight'&&!(e.slow>t):e.casting||e.wind))learn(world,p,'combatMagic',fightRates.cast,'spell:'+e.id)
   if(frost){
    if(e.den==='icewight')continue
    e.slow=t+8
    if(e.den==='cinderback')e.cooled=t+8
    mark(game,q,'frost',at,pos,1)
   }else{
    delete e.casting
    game.stun(e,t,1.9)
    arcs.push(at)
   }
  }
  mark(game,q,a.base,point(q,.45),pos,1,{arcs})
 }
}
