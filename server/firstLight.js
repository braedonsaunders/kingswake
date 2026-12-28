import {reward as award} from './goods.js'
// A boat for a button. See shared/firstLight.js for the story.
import {gift} from '../shared/firstLight.js'
export function firstAction(world,p,a){
 if(a.op!=='lot'||p.first?.s!==0||!p.travel||p.district!=='west')return
 p.first={s:1};award(world,p,gift)
 world.emit({type:'first',only:p.id,op:'lot',gift})
}
