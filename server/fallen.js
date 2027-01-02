import {learn,maxStamina} from '../shared/growth.js'
import {resetCombat} from './combat.js'
import {carry} from './marches.js'
import {hold,reach,call,arm,spent} from '../shared/fallen.js'
import {letGo} from '../shared/ladders.js'
import {correct} from './footsteps.js'

// Nobody who goes down within a shout of a friend has to be carried home by a
// stranger. They lie where they fell and keep an eye on the clock, and the
// friend gets there or does not. Alone, it is the ferryman, as it always was.
const {hypot,min,max}=Math
const deck=p=>p.travel.deck?.id||0
// On their feet, in the same place, and near enough to be shouted at.
const able=(o,p)=>o!==p&&o.hp>0&&!o.down&&!o.soar&&!o.flight&&!!o.travel&&!!p.travel&&deck(o)===deck(p)&&
 hypot(o.travel.x-p.travel.x,o.travel.z-p.travel.z)<call
// Thrown back to their own ship, or never across: she lies right there, and
// the lines are still fast. They can climb over again.
const alongside=(o,p)=>o!==p&&o.hp>0&&!o.down&&!o.soar&&!o.flight&&!o.travel&&!!p.travel?.deck?.hull&&o.ship===p.ship&&!!p.ship?.board
const far=(o,p)=>o.travel?hypot(o.travel.x-p.travel.x,o.travel.z-p.travel.z):call
const helper=(world,p)=>[...world.active.values()].filter(o=>able(o,p)||alongside(o,p)).sort((a,b)=>far(a,p)-far(b,p))[0]
// True if they are down and not gone.
export function goDown(world,p){
 if(!p||p.hp>0||p.down)return !!p?.down
 if(!helper(world,p))return false
 resetCombat(world.marches,p.travel)
 p.ills={};delete p.heal
 p.hp=0;p.guard=p.aim=false;p.stamina=maxStamina(p);p.down={at:world.w.time,until:world.w.time+hold,k:0,by:0};delete p.lifting
 if(letGo(p.travel))correct(world,p,{},'ladder')
 world.emit({type:'fallen',op:'down',id:p.id,name:p.name})
 return true
}
function carried(world,p){
 const aboard=!!p.travel?.deck?.hull
 delete p.down
 carry(world,p)
 for(const o of world.active.values())if(o!==p)world.msg(aboard?p.name+' was thrown back aboard '+p.ship.name:'The ferryman has taken '+p.name+' home','',o.id)
}
function up(world,p,by){
 delete p.down;p.hp=max(p.hp,spent);p.stamina=maxStamina(p)
 for(const o of new Set([p,p.travel]))if(o)o.safe=world.w.time+3
 world.emit({type:'fallen',op:'up',id:p.id,name:p.name,by:by?.id||0,helper:by?.name||''})
}
export function fallenAction(world,p,a){
 if(a.op==='yield'){if(p.down)carried(world,p);return}
 if(a.op==='stop'){delete p.lifting;return}
 if(a.op!=='lift'||p.down||p.hp<=0)return
 const o=world.active.get(a.id);if(o?.down&&close(o,p)){p.lifting={id:o.id,hp:p.hp};p.guard=p.aim=false}
}
const close=(o,p)=>able(p,o)&&hypot(o.travel.x-p.travel.x,o.travel.z-p.travel.z)<reach+.5&&Math.abs((o.travel.y||0)-(p.travel.y||0))<2
export function tickFallen(world){
 const now=world.w.time
 for(const p of world.active.values()){
  const l=p.lifting;if(!l)continue
  const o=world.active.get(l.id)
  // A blow sets them back a little. Finish the fight first, or finish this.
  if(!o?.down||!close(o,p)){delete p.lifting;continue}
  if(p.hp<l.hp-1)o.down.k=max(0,o.down.k-.09)
  l.hp=p.hp
 }
 for(const p of world.active.values()){
  const d=p.down;if(!d)continue
  if(p.hp>0){up(world,p);continue}
  const by=[...world.active.values()].filter(o=>o.lifting?.id===p.id)
  d.by=by[0]?.id||0
  if(by.length){
   d.k=Math.round(min(1,d.k+.1/arm*by.length)*1000)/1000;d.until+=.1
   if(d.k>=1){for(const o of by)delete o.lifting;up(world,p,by[0]);for(const o of by)learn(world,o,'restoration',arm,'revive:'+p.id);continue}
  }else if(d.k)d.k=max(0,Math.round((d.k-.01)*1000)/1000)
  // With nobody left standing there is nobody to wait for.
  if(!helper(world,p))d.until=min(d.until,now+3)
  if(now>d.until)carried(world,p)
 }
}
export const helpless=(p,a)=>!!p.down&&!['fallen','still'].includes(a.type)&&!(a.type==='expedition'&&a.op==='move')
