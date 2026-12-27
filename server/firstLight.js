// A boat for a button. See shared/firstLight.js for the story.
import {gift} from '../shared/firstLight.js'
export function firstAction(world,p,a){
 if(a.op!=='lot'||p.first?.s!==0||!p.travel||p.district!=='west')return
 p.first={s:1};for(const k in gift)world.w.stock[k]+=gift[k]
 world.emit({type:'first',only:p.id,op:'lot',gift})
}
