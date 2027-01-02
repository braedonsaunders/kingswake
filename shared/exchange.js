import {attacks} from './hunt.js'
import {guns} from './arms.js'
import {heavy} from './heavy.js'
const sides=['ahead','front right','right','back right','behind','back left','left','front left']
export function incoming(p,e,move,blocked=0){
 const angle=Math.atan2(e.x-p.x,p.z-e.z)-(p.yaw||0)
 const weapon=move==='shot'?guns[e.gun]?.name||'Gun':move==='arrow'?'Bow':move==='shove'?'Shove':e.beast?attacks[move]?.label||attacks[e.move]?.label||'Strike':
  e.kind==='mauler'?'Warhammer':e.danger==='marksman'?'Cutlass':e.leader&&e.kind==='vanguard'&&!e.danger?'Refitted cutlass':heavy[e.danger]?.title||(move==='knife'?'Knife':'Cutlass')
 return {who:e.name||e.kind,weapon,side:sides[Math.round(angle*4/Math.PI)&7],blocked}
}
