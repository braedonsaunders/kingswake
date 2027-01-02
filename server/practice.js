import {shopAt} from '../shared/shops.js'
import {bayLesson} from '../shared/start.js'
// A practice partner only exists while the person taking the lesson
// is here. Use the normal tells, contact, guard and counter, with no
// injury, experience, bounty, dropped goods or alarm.
import {townAt,walkable} from '../shared/lakeside.js'
import {windUp} from '../shared/combat.js'
import {canGuard} from '../shared/duel.js'
import {distance} from '../shared/rules.js'
import {inArc} from './sword.js'
import {sparring} from '../shared/citizens.js'
import {peopleNear} from './citizens.js'

const lesson=(game,p,lesson)=>game.emit({type:'combat',kind:'lesson',id:p.id,lesson,only:p.id})
export function endPractice(game,p,done=false){
 if(!p.practice)return
 const e=game.w.enemies.find(e=>e.id===p.practice&&e.trainer===p.id)
 if(e){e.hp=e.wind=0;if(e.stand)delete game.w.sparring?.[e.stand]}
 p.practice=undefined
 const actor=game.world?.active.get(p.id)
 if(actor)actor.practiceEnd=game.w.time+1
 const s=game.combat.stances.get(p.id)
 if(s)s.riposte=0
 lesson(game,p,done?'done':'leave')
}
// The watchman who was asked is the one who steps out.
function watchman(game,actor,{stand,name}){
 if(typeof stand!=='string'||stand.length>80||!actor.travel)return
 if(sparring(game.world.w,stand))return {stand}
 const t=peopleNear(game.world,actor.travel,8).find(t=>t.key===stand)
 if(!t||t.as!=='guard'&&t.role!=='guard')return
 return {stand,as:t.as,name:t.name||(/^[\p{L} '’.-]{2,40}$/u.test(name)?name:'Town watch')}
}
export function practice(game,p,visible,ask={}){
 if(p.practice)return endPractice(game,p)
 const {w,t}=game,actor=game.world?.active.get(p.id)
 const town=actor&&townAt(t,p.x,p.z),bay=!town&&!!actor&&bayLesson(actor,p)
 if(!town&&!bay||p.deck||p.row||p.cave||p.rung||p.swim||p.spar||actor.justice?.level||!canGuard(p.tool)||town&&shopAt(town,p))
  return game.msg('Stand outside in town with a hand weapon or empty hands.','',p.id)
 // Whose lesson it is. There is only one of anybody, so while they are showing
 // one player, the next has to watch and wait.
 const tutor=bay?{name:'Annis Holt',as:'crone',stand:'shanty-bay.annis'}:watchman(game,actor,ask)
 if(tutor&&sparring(game.world.w,tutor.stand))return game.msg((bay?'Annis':'That watchman')+' is showing somebody else. Watch, and ask again when they finish.','',p.id)
 for(const turn of [0,.36,-.36,.74,-.74,1.4,-1.4,Math.PI]){
  const yaw=p.yaw+turn,d=p.tool==='hands'||p.tool==='knife'?1.24:1.82
  const q={x:p.x,y:p.y,z:p.z,yaw,steps:0}
  let free=true
  for(let i=1;i<=10;i++)if(!walkable(t,q,p.x+d*Math.sin(yaw)*i/10,p.z-d*Math.cos(yaw)*i/10,w)||q.swim){free=false;break}
  if(!free||Math.abs(q.y-p.y)>.6||!visible(game,p,q)||w.enemies.some(e=>e.hp>0&&distance(e,q)<.8)||
    [...game.active.values()].some(o=>distance(o,q)<.8))continue
  const id=++w.serial
  w.enemies.push({id,x:q.x,y:q.y,z:q.z,hp:100,kind:'outrider',name:'Fencing tutor',angle:Math.PI-yaw,
   walk:0,target:p.id,trainer:p.id,testing:true,next:w.time+1.5,until:w.time+120,wind:0,beat:0,zone:'right',
   // 'stand' is whose place the partner takes, so nobody sees them twice.
   ...tutor})
  if(tutor)(w.sparring??={})[tutor.stand]=true
  p.practice=id
  return lesson(game,p,'guard')
 }
 game.msg('Leave room in front of you to practise.','',p.id)
}
export function teach(game,e,visible,defend){
 const p=game.active.get(e.trainer),now=game.w.time
 if(!p||p.practice!==e.id){e.hp=0;if(e.stand)delete game.w.sparring?.[e.stand];return}
 if(p.down||p.deck||p.row||p.spar||!canGuard(p.tool)||now>e.until||distance(e,p)>6||game.away?.(p))return endPractice(game,p)
 if(e.stun>now||e.next>now)return
 const d=distance(e,p)
 if(e.wind){
  if(now<e.wind)return
  e.wind=0;e.swung=now;e.next=now+1.55
  if(d<2.42&&inArc(e,p)&&visible(game,e,p))defend(game,p,e,0,e.move)
 }else if(d<2.3&&visible(game,e,p)){
  e.angle=Math.atan2(e.x-p.x,e.z-p.z)
  windUp(e,['cut','crush','return','thrust'][e.beat%4],now)
  e.wind=now+(e.duration=1.15)
 }
}
export function practiceGuard(game,p,e,result,master){
 if(master)return endPractice(game,p,true)
 if(result==='parry')e.stun=e.open=game.w.time+1.22
 lesson(game,p,result==='parry'?'reply':'guard')
}
