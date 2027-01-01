import {will} from '../shared/will.js'
import {throughCut,wakeAge,firstLight,awakening} from '../shared/spells.js'
import {roadThreat} from '../shared/marches.js'
import {cookFire} from '../shared/cookFire.js'

// Old hands may have crossed before the Cut had a voice. Make the
// decision just once, before a new character can leave Shanty Bay.
export function joinMagic(world,p,fresh){
 if(p.awakened==null){
  const q=p.travel||p.ship
  p.awakened=false
  if(!fresh&&(!p.shipless||p.jobs?.done?.['shanty.cut']||p.jobs?.open?.['shanty.cut']?.s>0||q?.x>-35430))p.wakeDue=true
 }
 if(p.breath!=null){
  p.will??=p.breath;delete p.breath
  world.msg('Your gifts now draw on Will. You kept what you had.','page',p.id)
 }
 if(p.wakeLeft!=null){p.waking=world.w.time+p.wakeLeft-awakening;delete p.wakeLeft}
}
export function leaveMagic(world,p){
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
  if(p.awakened)continue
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
  world.msg('The Cut is open. Your Will is yours again.','page',p.id)
 }
}
