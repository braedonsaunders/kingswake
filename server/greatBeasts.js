import {dens,gifts,remembered,awake} from '../shared/greatBeasts.js'
import {attacks,animalSpec} from '../shared/hunt.js'
import {distance} from '../shared/rules.js'
import {nearWarmFire} from '../shared/cookFire.js'
import {shelter} from '../shared/combat.js'
import {beside,hitBy,wounded} from './together.js'

const {min,max,atan2,cos,sin,round}=Math
const heading=(e,p)=>atan2(p.x-e.x,e.z-p.z)
const leader=(game,e)=>game.hunt.animals[e.group+'/0']
const fire=(game,p)=>p.tool==='lantern'||nearWarmFire(game.w,p)||game.w.fields?.some(f=>f.k==='firepot'&&f.land<=game.w.time&&f.until>game.w.time&&distance(f,p)<6)

function wake(game,den,i){
 const a=dens[den],kind=i?'wolf':den,s=animalSpec(kind),group='den:'+den,id=group+'/'+i
 const x=a.x+(i?sin(i*2)*6:0),z=a.z+(i?cos(i*2)*6:0)
 const e={id,index:i,den,group,kind,name:i?'Timber wolf':a.name,beast:true,scale:1,
  hp:s.hp,maxHp:s.hp,x,z,y:game.t.height(x,z),yaw:Math.PI,beat:0,speed:0,next:0,calmness:1,stage:0}
 game.hunt.animals[id]=game.w.tracks[id]=e
 game.hunt.herds.set(id,{...a,kind})
 return e
}

export function surveyDens(game,players){
 const {hunt,w}=game,now=w.time
 for(const [kind,a] of Object.entries(dens)){
  const id='den:'+kind+'/0',e=hunt.animals[id]
  if(!e&&w.taken[id]>now)continue
  const local=players.filter(q=>distance(q,a)<a.r+80)
  const dark=!a.dark||now%2400>1200&&now%2400<2280
  const wanted=dark&&local.some(q=>!remembered(game.world.active.get(q.id),kind))
  if(!e){
   if(!wanted)continue
   for(let i=0;i<=(a.pack||0);i++)wake(game,kind,i)
  }else if(e.hp<=0?now>e.fell+2:!wanted&&(!e.target||!dark)){
   for(const o of Object.values(hunt.animals))if(o.den===kind){
    delete hunt.animals[o.id];delete w.tracks[o.id];hunt.herds.delete(o.id)
   }
  }
 }
}

// Mark the hunter even when they took the last blow themselves. A companion
// can finish the fight while they are down, or on the walk back from shore.
export function bloodKill(game,e,p){
 const {world,w}=game,den=dens[e.den],key=den.gift
 const who=world.active.get(p.id),ids=new Set([p.id,...hitBy(e)])
 if(who)for(const ally of beside(world,who,55,e))ids.add(ally.id)
 for(const id of ids){
  const o=world.active.get(id)
  if(!o||remembered(o,e.den))continue
  ;(o.gifts??={})[key]={at:w.time}
  o.blood=key;o.untilBlood=0;o.breath=100
  world.msg(gifts[key].name+' wakes in your blood. '+gifts[key].line,'',id)
 }
 for(const o of Object.values(game.hunt.animals))if(o.group===e.group&&o.index)game.frighten(o,e)
}

export function bloodAction(world,p,a){
 const now=world.w.time,q=p.travel
 if(!q||p.down||p.hp<=0||world.still.has(p.id))return
 if(a.choose){
  if(typeof a.choose!=='string'||!Object.hasOwn(gifts,a.choose)||!p.gifts?.[a.choose])return
  p.blood=a.choose;p.untilBlood=0
  return
 }
 if(!p.gifts?.[p.blood])return
 if(a.howl){
  if(p.blood!=='packscent'||p.howl>now||p.breath<30)return
  p.howl=now+65;p.breath-=30
  for(const e of Object.values(world.marches.hunt.animals)){
   if(e.hp>0&&(!e.den||e.index)&&distance(e,q)<32)world.marches.frighten(e,q)
  }
  for(const ally of [p,...beside(world,p,38,q)])ally.stamina=min(100,ally.stamina+45)
  return
 }
 if(!a.hold){p.untilBlood=0;return}
 if(p.untilBlood>now+.45||p.breath<gifts[p.blood].cost)return
 p.untilBlood=now+.8
}
export function tickBlood(world){
 const now=world.w.time
 for(const p of world.active.values()){
  if(!p.blood)continue
  if(!p.travel||p.down||p.hp<=0)p.untilBlood=0
  if(awake(p,p.blood,now)){
   p.breath=max(0,p.breath-gifts[p.blood].cost*.1)
   if(!p.breath)p.untilBlood=0
  }else if(p.breath<100){
   const still=p.resting||p.travel&&!(p.travel.moving>now-2)&&p.stamina>=98
   p.breath=min(100,p.breath+(p.resting?.6:still?.12:0)+(p.fed>now?.15:0))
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
  if(d>home.r||distance(p,home)>home.r)continue
  const back=cos(heading(p,e)-p.yaw)<-.27
  const rank=d-(back&&!e.index?7:0)-(e.target===p.id?3:0)
  if(rank<score){score=rank;foe=p}
 }
 return foe
}

// Movement, lock, hit tests, parries and recovery belong to the ordinary
// hunt. The den decides who has the next opening and how long to wait for it.
export function keepGround(game,e,players,refs,pack,{stride,strike,calm}){
 if(!e.hp)return
 const now=game.w.time,home=dens[e.den],chief=leader(game,e),s=animalSpec(e.kind)
 e.speed=0
 if(e.stun>now)return
 const p=e.wind?players.find(q=>q.id===e.target):focus(e,players,home)
 if(e.index&&(!chief?.hp||e.flee>now)){
  if(distance(e,home)<home.r)stride(game,e,heading(chief||home,e),.61)
  return
 }
 if(!p||shelter(game.w,p)||distance(e,home)>home.r||distance(p,home)>home.r){
  calm(e);e.calmness=1;e.wait=0
  if(distance(e,home)>2)stride(game,e,heading(e,home),.34)
  return
 }
 const d=distance(e,p),a=heading(e,p)
 if(!e.index){
  const n=players.filter(q=>distance(q,e)<30).length
  const full=round(s.hp*(1+.48*min(5,max(0,n-1))))
  if(full>e.maxHp){e.hp=round(full*e.hp/e.maxHp);e.maxHp=full}
 }
 if(e.index&&(fire(game,p)||fire(game,e))){
  calm(e);e.next=now+.8
  return circle(game,e,a,d,9,stride)
 }
 if(e.wind)return strike(game,e,p,refs)
 if(e.open>now||e.swung+.45>now)return
 if(!e.target){
  if(d>s.warn||e.index&&!chief.target)return
  e.warn=now+(e.index?1.75:1.45)
  e.wait=now
  if(!e.index)game.msg(home.hint,'',p.id)
 }
 e.target=p.id
 if(e.warn>now){e.yaw=a;e.calmness=min(1,(e.warn-now)/1.45);return}
 e.warn=0;e.calmness=0
 if(!e.index){
  const stage=e.hp<=.31*e.maxHp?2:e.hp<=.66*e.maxHp?1:0
  if(stage>e.stage&&!(e.call+5>now)){
   e.stage=stage;e.call=now;e.open=e.next=now+1.85;e.yaw=a
   for(const o of pack)if(o.group===e.group&&o.index&&o.hp>0)o.next=now+o.index*.36
   return
  }
 }
 const busy=refs.stance(game,p).pause>now||pack.some(o=>o!==e&&o.wind&&o.target===p.id)||game.w.enemies.some(o=>o.target===p.id&&o.wind)
 const face=cos(heading(p,e)-p.yaw)>-.25
 const waiting=!e.index&&face&&d>3&&now<(e.wait||0)+3.6-e.stage*.95
 if(busy||waiting||now<e.next||e.index&&chief.target===p.id&&!chief.stage&&now<chief.next+.3){
  return circle(game,e,a,d,e.index?6:4.7,stride)
 }
 const move=e.index?'leap':d>2.58?home.moves[0]:home.moves[1+e.beat%3],m=attacks[move]
 if(d>(e.index?4.4:m.speed?9:m.reach)||!refs.visible(game,e,p)){
  return stride(game,e,a,min(s.run*.1,d*.24))
 }
 wounded(chief,p.id)
 e.yaw=a;e.move=move;e.beat++
 e.launch=now+m.wind
 e.duration=m.wind+(m.speed?max(0,d-m.reach)/m.speed:0)
 e.wind=now+e.duration
 e.wait=e.wind
}
