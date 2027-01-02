import {blockShare,blockWidth} from '../shared/armour.js'
import {costs} from '../shared/combat.js'
import {canGuard,perfectWindow,giantBlow} from '../shared/duel.js'

// The coloured arc, edge glint and watch tag all open on the same
// beat. A blow from behind cannot meet the blade.
export function parryCue(p,move,left,angle,e){
 return left>0&&!giantBlow(p,e)&&left<=perfectWindow(p)&&move!=='shot'&&move!=='crosswind'&&move!=='tines'&&move!=='arrest'&&canGuard(p.tool)&&
  p.stamina>=costs.block*blockShare(p)&&Math.cos(angle)>.12-blockWidth(p)
}

// Time in contact, depth in the hand and turn at the wrist. The axe lodges. A knife goes in and draws out
// along its own line. A sword carries on across the body.
const edges={
 sword:{stop:.046,back:.18,turn:.094},
 knife:{stop:.024,back:.21,turn:.025},
 boardingaxe:{stop:.082,back:.36,turn:.146},
 axe:{stop:.075,back:.33,turn:.124}
}
export function edgeContact(tool,kind){
 const edge=edges[tool]
 if(!edge)return
 if(kind==='heavy'||kind==='deflect')return {...edge,stop:edge.stop*(kind==='heavy'?1.24:.64)}
 if(kind==='cut'||kind==='counter'||kind==='break'||kind==='riposte')return edge
}

// Only retard the part of a swing still to come. In particular a late
// reply must never wind an edge backwards to the point where it landed.
export function heldStroke(progress,period,age,stop){
 if(age<=0||!stop||progress>=1)return progress
 const then=progress-age/period
 if(then<=0)return progress
 const tail=1-then,delay=Math.min(stop/period,tail*.48)
 const u=Math.max(0,(progress-then-delay)/(tail-delay))
 return then+u*tail
}
