import {touchWork} from './tideWork.js'
import {lightShadow} from './borrower.js'
import {stitchAction,openHand} from './stitches.js'
import {form,grip,tend,takeWatch,lightRange,pinRange} from './lessons.js'
import {bearingIce} from '../shared/ice.js'
import {lessonCast} from './jobs.js'
import {sitesNear,siteBlocked,toWorld} from '../shared/sites.js'
import {walled} from '../shared/sightline.js'
import {refuge} from '../shared/encounters.js'
import {will,spend} from '../shared/will.js'
import {caveById} from '../shared/caves/index.js'
import {caveState} from './caves.js'
import {weatherAt,DAY} from '../shared/skies.js'
import {spellBook as spells,learned,grades,forceLine,casting,practised,casterOf,throughCut,wakeAge,firstLight,awakening} from '../shared/spells.js'
import {roadThreat} from '../shared/marches.js'
import {cookFire} from '../shared/cookFire.js'
import {obstacle} from '../shared/cover.js'
import {seaAt} from '../shared/seaState.js'
import {bell} from '../shared/greatBeasts.js'
import {flameOf} from '../shared/torches.js'
import {townAt} from '../shared/lakeside.js'
import {dogAt,walkDog} from '../shared/dogWalk.js'
import {dogs} from '../shared/dogs.js'

// Old hands may have crossed before the Cut had a voice. Make the
// decision just once, before a new character can leave Shanty Bay.
export function joinMagic(world,p,fresh){
 const turn=p.jobs?.open?.['tide.plait']
 if(turn&&turn.s>0&&turn.s<4){turn.s=0;p.jobs.rev++}
 delete p.relief;delete p.offerHand;delete p.cold;delete p.earthPin;delete p.braced;delete p.hushed;delete p.gutter;delete p.surplus;delete p.watchUntil
 if(p.awakened==null){
  const q=p.travel||p.ship
  p.awakened=false
  if(!fresh&&(!p.shipless||p.jobs?.done?.['shanty.cut']||p.jobs?.open?.['shanty.cut']?.s>0||q?.x>-35430))p.wakeDue=true
 }
 if(p.breath!=null){
  p.will??=p.breath;delete p.breath
  p.willNotice=true
 }
 delete p.cast
 if(p.wakeLeft!=null){p.waking=world.w.time+p.wakeLeft-awakening;delete p.wakeLeft}
}
export function leaveMagic(world,p){
 openHand(world,p);delete p.offerHand;delete p.cold;delete p.earthPin;delete p.braced;delete p.hushed;delete p.gutter;delete p.surplus;delete p.watchUntil
 delete p.cast
 if(p.waking!=null){p.wakeLeft=awakening-wakeAge(p,world.w.time);delete p.waking}
}
function canWake(world,p){
 const {w,atlas}=world,q=p.travel,v=w.province
 const boat=q?.row?v.skiffs?.[q.row]:!q||q.deck||q.aboard?p.ship?.active&&p.ship:null
 if(boat&&throughCut(boat)&&atlas.water(boat.x,boat.z))return true
 if(!p.wakeDue||world.beats%10||p.race||p.fightAt>w.time-12||p.justice?.pursuit||p.doing||p.flight)return false
 const at=boat||q
 if(!at||roadThreat(w,at,35))return false
 if(boat)return !boat.board&&!boat.fire&&!boat.racing&&!w.fleet.enemies.some(e=>e.hp>0&&Math.hypot(e.x-at.x,e.z-at.z)<150)
 if(!q||q.swim)return false
 const fire=cookFire(atlas,v,q)
 return fire?.build?.owner===p.id||fire?.base?.owner===p.id
}
export function tickMagic(world){
 const t=world.w.time
 for(const p of world.active.values()){
  if(p.wisp?.until<=t)delete p.wisp
  takeWatch(world,p,t)
  if(p.awakened){
   tend(world,p)
   const c=p.cast
   if(!c)continue
   if(c.focus==='staff'&&!practised(p)&&p.guard||!ready(world,p)||p.hp<c.hp||p.stagger>t){delete p.cast;continue}
   if(c.release<=t+.001){
    delete p.cast
    p.skills.magic=(p.skills.magic||0)+1
    if(grades.includes(p.skills.magic))world.msg(forceLine(p.skills.magic),'page',p.id)
    if(p.skills.magic===75)world.msg('You can steady a staff with one hand.','page',p.id)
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
   p.waking=t;delete p.wakeDue
  }
  const age=wakeAge(p,t)
  if(age>=firstLight&&!p.wisp)p.wisp={until:t+50}
  if(age<awakening)continue
  p.awakened=true;p.will=will(p).max;p.spell='light';delete p.waking
  world.msg('Your Will is yours again. Hold R or LB for spells.','page',p.id)
 }
}


const {sin,cos,min,max,hypot}=Math
const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const point=(q,h=0)=>({x:q.x,y:q.y+h,z:q.z})
const ready=(world,p)=>p.awakened&&p.hp>0&&!p.down&&!p.flight&&!p.soar&&!world.still.has(p.id)&&p.travel&&!p.travel.rung&&!p.travel.swim&&!p.doing&&!p.resting
export function magicAction(world,p,a){
 const t=world.w.time
 if(!ready(world,p)||p.cast)return
 if(p.travel.ride&&world.w.province.vehicles?.[p.travel.ride]?.kind!=='horse')return
 if(a.stitch)return stitchAction(world,p,a)
 if(a.choose){
  if(typeof a.choose!=='string'||!learned(p,a.choose))return
  const f=a.focus
  if(f!=='hand'&&(!(f==='wand'||f==='staff')||!p.gear[f]))return
  p.spell=a.choose;p.focus=f
  return
 }
 if(!learned(p,p.spell)||p.nextCast>t||p.stagger>t||p.reload||world.cool.get(p.id)>t)return
 const key=p.spell,s=spells[key],power=casting(p,key)
 if(power.focus==='staff'&&!practised(p)&&p.guard)return world.msg('Lower your shield to take the staff.','',p.id)
 if(!spend(p,power.cost))return world.msg('You need '+power.cost+' Will.','',p.id)
 p.cast={key,...power,start:t,release:t+s.wind,hp:p.hp}
 if(Number.isFinite(a.yaw)&&Number.isFinite(a.pitch))Object.assign(p.cast,{yaw:a.yaw,pitch:max(-1.45,min(1.45,a.pitch))})
 world.cool.set(p.id,t+s.wind+.25)
 p.nextCast=t+s.wind+.6
}
function release(world,p,c){
 const game=world.marches,q=p.travel,t=world.w.time,a=spells[c.key],h=q.ride?2.35:1.52
 const {yaw,pitch}=q.ride&&c.yaw!=null?c:q
 const pos=point(q,h),v={x:sin(yaw)*cos(pitch),y:sin(pitch),z:-cos(yaw)*cos(pitch)}
 if(c.key==='mend'){
  restore(world,p,pos,v,c)
  const stone=grip(world,p,pos,v)
  if(stone)lessonCast(world,p,c.key,stone)
  return
 }
 if(!a.speed)return form(world,p,c.key,pos,v)
 if(c.key==='light'&&pitch<-.82){lightShadow(game,q,q);p.wisp={until:t+65};lessonCast(world,p,'carry');return}
 const range=c.key==='light'?lightRange(p,pos,v,world.atlas,a.range):c.key==='bolt'?pinRange(p,pos,v,a.range,t):a.range
 for(const k of ['x','y','z'])v[k]*=a.speed
 launchSpell(game,q,c.key,pos,v,range/a.speed,c.force)
}
export function launchSpell(game,source,key,pos,v,life,damage){
 const {w,combat}=game,fields=w.fields??=[]
 if(fields.length>=300)return
 const f={spell:key,k:'spell',by:source.id,id:++w.serial,pos,v,life,start:w.time,land:w.time+life,until:w.time+life+.86,...pos}
 fields.push(f)
 combat.shots.push({id:++combat.serial,source,pos,v,life,damage,t:0,spell:f})
}
// The usual ground, trees and builds, plus the same doors and plank
// walls that stop talk. Stop at the near side of the first partition.
export function spellStop(game,a,b){
 const hit=obstacle(game,a,b),end=hit||b
 const town=game.t.nearest&&townAt(game.t,a.x,a.z)
 if(walled(town,a,end))return {...point(a),what:'w'}
 if(!sitesNear(a.x,a.z).length&&!sitesNear(end.x,end.z).length)return hit
 const n=Math.ceil(distance(a,end)/.2)
 for(let i=1;i<=n;i++){
  const u=i/n,x=a.x+(end.x-a.x)*u,y=a.y+(end.y-a.y)*u,z=a.z+(end.z-a.z)*u
  if(siteBlocked(x,y-.68,z,game.w.sites,true))return {x,y,z,what:'w'}
 }
 return hit
}
function pitchPot(game,at){
 for(const site of sitesNear(at.x,at.z)){
  if(site.gone||hypot(site.x-at.x,site.z-at.z)>site.r)continue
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
 for(const horse of Object.values(land.vehicles||{}))if(horse.kind==='horse')offer(horse,point(horse,1.27),'horse')
 const d=townAt(world.atlas,q.x,q.z)
 if(d&&dogs[d.port.id]){
  const leg=land.justice.dogs?.[d.port.id],a=dogAt(d,leg,t),o=d.world(a.x,a.z)
  offer(leg,{...o,y:world.atlas.height(o.x,o.z)+.51},'dog')
 }
 if(pet==='dog')walkDog(d,land.justice,t,[],p)
 else if(pet==='horse'){target.restored=t+30}
 else{
  const spare=target===p?max(0,c.force-max(0,100-p.hp-(p.heal?.left||0))):0
  if(spare)p.surplus={left:spare,until:t+8}
  target.heal={rate:max(target.heal?.rate||0,c.force/4),left:(target.heal?.left||0)+c.force-spare}
  target.stamina=min(100,target.stamina+c.force)
 }
 ;(land.fields??=[]).push({...at,id:++land.serial,k:'spell',spell:'mend',pos,by:p.id,to:pet?undefined:target.id,start:t,land:t,until:t+2.4})
}
function wet(e){return e.swim||e.wade>.1||e.wet>0||e.y<=.04}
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
  if(e&&key==='bolt'&&wet(e)&&groundArc(game,e,shot.pos))return
  if(e&&!refuge(game.world,e,true))defend(game,e,p,shot.damage,'arrow',shot.pos)
  return
 }
 const caster=game.world.active.get(p.id)
 if(key==='light'){
  if(caster)lightShadow(game,at,p)
  if(caster){caster.wisp={until:t+65,at:point(at,.27)};lessonCast(game.world,caster,key,at)}
  return
 }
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
  if(water&&seaAt(at.x,at.z,t).height<.55&&!throughCut(at)){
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
 if(key==='frost'&&caster&&water){
  if(f.plate||bearingIce(game.world.atlas,at.x,at.z))lessonCast(game.world,caster,key,at)
  else if(caster.jobs?.open?.['tide.thumb'])game.msg('Wait for calm water clear of boats.','',p.id)
 }
 if(key==='bolt'&&!f.arcs){
  if(distance(at,bell)<3||w.fields.some(b=>b.k==='tripbell'&&distance(at,b)<3))game.world.emit({type:'shoreHit',sound:'bell-ship',at})
  if(water||e&&wet(e)){
   const used=new Set([e])
   let prev=at
   for(let i=0;i<3;i++){
    let to,d=6
    for(const b of targets){
     if(used.has(b)||b.contact||!b.wild&&!b.beast||!wet(b)||b.hp<=0||b.spar)continue
     const q=point(b,.78),gap=distance(q,prev)
     if(gap<d&&!spellStop(game,prev,q)){to=b;d=gap}
    }
    if(!to)break
    used.add(to);prev=point(to,.78);(f.arcs??=[]).push(prev)
    game.hit(to,p,Math.round(shot.damage*.6),'pierce',prev)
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
 if(e)game.hit(e,p,shot.damage,'pierce',e.kind==='borrower'?{...at,spell:key}:at,.09)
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
