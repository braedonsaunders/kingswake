import {absent,townKey} from '../shared/citizens.js'
import {townAt} from '../shared/lakeside.js'
import {reward as award} from './goods.js'
// A boat for a button. See shared/firstLight.js for the story.
import {gift,waiting,lotTalk} from '../shared/firstLight.js'
export function firstAction(world,p,a){
 if(!waiting(p)||!p.travel||p.district!=='west'||p.travel.swim||p.travel.row||p.travel.deck)return
 const q=p.travel,town=townAt(world.atlas,q.x,q.z),o=town?.npc.find(n=>n.role==='market')
 if(o&&absent(world.w,townKey('west',town.npc.indexOf(o))))return
 if(!o||Math.hypot(o.x-q.x,o.z-q.z)>5.5||Math.abs(o.y-q.y)>3)return
 const page=lotTalk.nodes[p.first.page||'first']
 if(a.op==='talk'){
  if(page.choices.some(c=>!c.lot&&c.to===a.page))p.first.page=a.page
  return
 }
 if(a.op!=='lot'||!page.choices.some(c=>c.lot))return
 if(p.first.owed){delete p.first.owed;delete p.first.page;delete p.first.visit}
 else p.first={s:1}
 // Signing for the boat also makes a captain eligible for bounties.
 // Give Osric and the deckhand time to finish before posting either one.
 const later=world.w.time+90
 p.lastNotice=Math.max(p.lastNotice||0,later)
 p.huntNotice=Math.max(p.huntNotice||0,later)
 p.first.welcomed=false
 award(world,p,gift)
 world.emit({type:'first',only:p.id,op:'lot',gift})
}

export function welcomeAboard(world,p){
 // A saved sailor already past the camp may have sailed for days.
 if(p.mate||!p.first||(p.first.welcomed??p.first.s!==1))return
 p.first.welcomed=true
 world.emit({type:'first',only:p.id,op:'aboard',lit:p.first.s>1})
}
