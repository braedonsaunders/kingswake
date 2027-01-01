import {hutAt} from '../shared/iceRig.js'
import {awake} from '../shared/greatBeasts.js'
import {seasonAt} from '../shared/season.js'
import {chilled,coldFor,COLD} from '../shared/armour.js'
import {ILLS,warmAt} from '../shared/conditions.js'
import {guarded} from '../shared/medicine.js'
// What the lake does to a body besides knocking it down. Nothing here kills
// anybody: it takes them down to a floor, wears off by itself, and there is
// something in a bag or by a fire that puts it right at once.
const {min,max,round}=Math,two=v=>round(v*100)/100
// n: how bad, from 1 to 3 for a cut, and from 1 to 100 for the other two.
export function afflict(game,p,kind,n=1){
 if(!(p?.hp>0)||p.down||p.flight||!(n>0))return false
 if(kind==='cold'){p.chill=two(min(100,(p.chill||0)+n));return true}
 const ill=Object.hasOwn(ILLS,kind)&&ILLS[kind];if(!ill||guarded(p,kind))return false
 const ills=p.ills??={},was=ills[kind]||0;ills[kind]=two(min(ill.most,max(was,0)+n))
 if(!was)game.msg(ill.says,'hurt',p.id)
 return true
}
export function cure(p,...kinds){
 let any=false
 for(const k of kinds)if(k==='cold'){any||=p.chill>0;p.chill=0}else if(p.ills?.[k]){delete p.ills[k];any=true}
 return any
}
// Twice a second, for everybody who is awake. sec is how long it has been.
export function tickConditions(game,p,sec,clock){
 const w=game.w,q=p.travel
 if(p.hp<=0||p.down){if(p.ills)p.ills={};delete p.heal;return}
 if(!game.still?.has(p.id))for(const k in p.guards||{})if(!((p.guards[k]=two(p.guards[k]-sec))>0))delete p.guards[k]
 for(const k in p.ills||{}){
  const ill=ILLS[k];if(!ill){delete p.ills[k];continue}
  const n=p.ills[k],hurt=ill.hurt(n)*sec
  const hp=p.hp
  if(hp>ill.floor)p.hp=two(max(ill.floor,hp-hurt))
  // An old wound is not a new attack on a pair. Keep any hit already
  // taken this tick visible to the partner check.
  if(p.hp<hp)game.emit?.({type:'exchange',only:p.id,kind:k,n:two(hp-p.hp),fatal:p.hp<=0})
  const left=two(n-ill.fades*sec);if(left>0)p.ills[k]=left;else{delete p.ills[k];game.msg(ill.over,'page',p.id)}
 }
 if(p.heal){const n=min(p.heal.left,p.heal.rate*sec);p.hp=two(min(100,p.hp+n));p.heal.left=two(p.heal.left-n);if(!(p.heal.left>0)||p.hp>=100)delete p.heal}
 // Cold comes on over a minute or two and goes in a quarter of that.
 if(game.still?.has(p.id)||p.preview)return
 const at=q||p.ship,now=p.chill||0,was=chilled(p)
 const warm=!at||p.flight||p.soar||p.resting||awake(p,'stoneskin',w.time)||awake(p,'winterblood',w.time)||warmAt(w,p,game.atlas)
 const greased=guarded(p,'wet')
 if(warm&&now)p.chill=0
 if(!warm&&!greased&&w.yearStart!=null&&seasonAt(w).snow>.25&&(q?.swim||q?.wade>.45)){
  if(!p.wet&&q.swim){
   game.msg('Soaked. Swim back to the lip. A fire will dry you.','splutter',p.id)
   p.chill=Math.max(now,42)
  }
  p.wet=q.swim?66:Math.max(p.wet||0,32)
 }else if(p.wet)p.wet=max(0,p.wet-sec*(warm&&!hutAt(w.province,q)?7:1))
 if(warm){clock.coldWarned=false;return}
 const aim=coldFor(w.time,at,p,w)*((p.fed>w.time||guarded(p,'cold'))?.5:1)*(q?.swim&&greased?0:1)
 const level=p.chill||0
 const next=two(aim>level?min(aim,level+(q?.swim?1.4:p.wet?1.15:.7)*sec):max(aim,level-2.2*sec))
 if(next!==level)p.chill=next
 // Crossing the edge of the woods can put you just above and below
 // the threshold many times. Wait for a real warm spell before repeating.
 if(next<COLD-12)clock.coldWarned=false
 if(!was&&next>=COLD&&!clock.coldWarned&&(clock.cold??-1e9)<w.time-90){
  const first=clock.cold==null
  clock.cold=w.time;clock.coldWarned=true
  game.msg(first?'You are cold. Wounds close at half speed and your breath comes back more slowly  ·  Find a fire or a roof, eat something hot, or dress warmer':'Cold again  ·  Find a fire or a roof','cold',p.id)
 }
}
