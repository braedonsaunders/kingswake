import {travelPractice} from './concealment.js'
import {learn,rank,perk,maxHealth,hardy} from '../shared/growth.js'
import {lifeRate} from '../shared/life.js'
import {nearWarmFire} from '../shared/cookFire.js'
import {hutAt} from '../shared/iceRig.js'
import {carry} from './marches.js'
import {awake} from '../shared/greatBeasts.js'
import {seasonAt} from '../shared/season.js'
import {inRoom,inEngine,shipLocal} from '../shared/cabins.js'
import {coldSnap,frostLine} from '../shared/winter.js'
import {chilled,coldFor,COLD,winterProof,wearing} from '../shared/armour.js'
import {ILLS,warmAt} from '../shared/conditions.js'
import {guarded} from '../shared/medicine.js'
// What the lake does to a body besides knocking it down. Nothing here kills
// anybody: it takes them down to a floor, wears off by itself, and there is
// something in a bag or by a fire that puts it right at once.
const {min,max,round}=Math,two=v=>round(v*100)/100
// n: how bad, from 1 to 3 for a cut, and from 1 to 100 for the other two.
export function afflict(game,p,kind,n=1){
 if(!(p?.hp>0)||p.down||p.flight||!(n>0))return false
 if(kind==='cold'){if(winterProof(p))return false;p.chill=two(min(100,(p.chill||0)+n));return true}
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
 travelPractice(game,p,clock,sec)
 if(!game.still?.has(p.id))for(const k in p.guards||{})if(!((p.guards[k]=two(p.guards[k]-sec))>0))delete p.guards[k]
 for(const k in p.ills||{}){
  const ill=ILLS[k];if(!ill){delete p.ills[k];continue}
  const n=p.ills[k],hurt=ill.hurt(n)*sec
  const hp=p.hp
  if(hp>ill.floor)p.hp=two(max(ill.floor,hp-hurt))
  // Let a poisoned caster finish washing it out. A weapon hit still
  // breaks concentration, even if it lands on this very tick.
  if(p.cast?.key==='wash'&&p.hp<hp)p.cast.hp=two(p.cast.hp-(hp-p.hp))
  // An old wound is not a new attack on a pair. Keep any hit already
  // taken this tick visible to the partner check.
  if(p.hp<hp)game.emit?.({type:'exchange',only:p.id,kind:k,n:two(hp-p.hp),fatal:p.hp<=0})
  const left=two(n-ill.fades*sec);if(left>0)p.ills[k]=left;else{delete p.ills[k];game.msg(ill.over,'page',p.id)}
 }
 if(p.heal){const n=min(p.heal.left,p.heal.rate*sec);p.hp=two(min(maxHealth(p),p.hp+n));p.heal.left=two(p.heal.left-n);if(!(p.heal.left>0)||p.hp>=maxHealth(p))delete p.heal}
 // Cold comes on over a minute or two and goes in a quarter of that.
 if(game.still?.has(p.id)||p.preview||game.helms?.get(p.id)?.paused)return
 const at=q||p.ship,now=p.chill||0,was=chilled(p)
 const snap=coldSnap(w),deck=q?.aboard&&p.ship?shipLocal(p.ship,q):!q?game.helms?.get(p.id)?.deck:null
 const lined=(!snap||snap.warning)&&q&&!q.swim&&!q.wade&&p.worn?.body&&p.stitches?.[p.worn.body]==='lining'
 const warm=lined||!at||!!snap&&p.wrapped===snap.id||winterProof(p)||p.flight||p.soar||p.resting||awake(p,'stoneskin',w.time)||awake(p,'winterblood',w.time)||warmAt(w,p,game.atlas)||!!deck&&(inRoom(p.ship,deck)||inEngine(p.ship,deck))
 const greased=guarded(p,'wet')
 if(warm&&now)p.chill=0
 if(warm&&p.wet&&perk(p,'dryTinder')&&nearWarmFire(w.province,q))p.wet=0
 if(warm&&now>=COLD)learn(game,p,'survival',45,'returnToWarmth')
 if(!warm&&!greased&&w.yearStart!=null&&seasonAt(w).snow>.25&&(q?.swim||q?.wade>.45&&!perk(p,'reedBed'))){
  if(!p.wet&&q.swim){
   game.msg('Soaked. Swim back to the lip. A fire will dry you.','splutter',p.id)
   p.chill=Math.max(now,42)
  }
  p.wet=q.swim?66:Math.max(p.wet||0,32)
 }else if(p.wet)p.wet=max(0,p.wet-sec*(1+lifeRate.dry*(rank(p,'survival')-1))*(warm&&(!hutAt(w.province,q)||hutAt(w.province,q).heated)?7:1))
 if(!snap)delete p.wrapped
 if(!snap||snap.warning||warm){delete p.exposure;delete clock.lastWarning}
 if(snap){
  const stage=!snap.warning?'now':snap.elapsed>=-60?'last':snap.elapsed>=-300?'soon':'first'
  if(clock.snap!==snap.id||clock.stage!==stage){
   clock.snap=snap.id;clock.stage=stage
   const warning=stage==='first'?'Smoke stands straight. ':stage==='now'?'Cold snap. ':''
   game.msg(warning+frostLine(w)+' · A roof, a tent or a fire will keep you warm.','knock',p.id)
  }
 }
 if(snap?.warning&&q&&!warm&&!q.swim&&!q.row&&w.time>=(clock.crack||0)){
  clock.crack=w.time+110+p.id%23
  game.emit?.({type:'shoreHit',only:p.id,sound:'split',at:{x:q.x+10,y:q.y+2,z:q.z+4}})
 }
 if(warm){clock.coldWarned=false;return}
 if(snap&&!snap.warning){
  if(exposed(game,p,clock,snap,sec))return
 }
 // A stubborn body feels the cold later, and not so deep.
 const tough=hardy(p),aim=coldFor(w.time,at,p,w)*((p.fed>w.time||guarded(p,'cold'))?.5:1)*(q?.swim&&greased?0:1)*(.6+.4*tough)
 const level=p.chill||0
 const target=snap&&!snap.warning?100:aim
 const next=two(target>level?min(target,level+(q?.swim?1.4:p.wet?1.15:.7)*tough*sec):max(target,level-2.2*sec))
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

// Exposure is time actually spent outside. A raised book, a disconnect
// or a sleeping companion can never spend somebody else's minutes.
function exposed(game,p,clock,snap,sec){
 const dry=180+Math.min(90,wearing(p).warm)+2*(45+snap.celsius)
 const limit=(p.wet||p.travel?.swim?120:dry)/hardy(p)
 p.exposure=(p.exposure||0)+sec/limit
 const left=Math.ceil((1-p.exposure)*limit)
 const stage=left<=30?2:left<=90?1:0
 if(stage!==clock.lastWarning){
  clock.lastWarning=stage
  game.msg(snap.celsius+' °C · '+left+' s to shelter. A hut, a roof or a fire.','cold',p.id)
 }
 if(p.exposure<1)return false
 p.chill=p.wet=0
 delete p.exposure
 const q=p.travel
 if(q&&!q.ride&&!q.row&&!q.deck&&!q.rung&&!q.aboard&&!q.gang&&!p.fishing){
  const {hp,food,ills,heal}=p
  p.fellBy='the cold'
  carry(game,p)
  Object.assign(p,{hp,food,ills,heal})
  game.msg('Too cold to walk. The watch has carried you in.','fire',p.id)
 }else{
  // Keep a passenger with the party. Take the way off a single-handed
  // ship before the watch brings a brazier and wraps the helmsman.
  if(!q&&p.ship?.active&&p.ship.id===p.id&&!p.ship.pilotage&&!p.ship.board){
   Object.assign(p.ship,{anchor:true,pilot:false,passage:false,speed:0,turn:0,sail:0,oars:0})
  }
  game.msg('The watch wraps you in a hot blanket. You are safe for this freeze.','fire',p.id)
 }
 p.wrapped=snap.id
 return true
}
