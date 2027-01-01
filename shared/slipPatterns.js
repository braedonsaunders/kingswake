import {across,settle,weightOf} from './slots.js'
import {huntById,courseOf} from './patrols.js'
import {offset,hulls} from './navy.js'
import {patterns} from './longSlip.js'

// Lead vessels only. A drum from the escort would have the wrong pitch.
export function patternTarget(step,time,w){
 const {trace:id,station}=step,r=huntById.get(id),fleet=w?.fleet?.enemies?w.fleet:{enemies:[]}
 const wreck=fleet.wrecks?.find(q=>q.pattern===id&&q.until>time)
 if(wreck)return {x:wreck.x,z:wreck.z,r:30,wreck:true,name:'Inspect the exposed iron · '+patterns[id][1],kind:'reach'}
 const e=courseOf(fleet,r,time)
 const astern=station==='trail'?56:station==='hook'?10:0
 const q=offset({...e,yaw:e.yaw||0},station==='wash'?16:0,astern?astern+hulls[r.hull].L/2:0)
 return {...q,r:step.r,name:step.label,kind:'reach',yaw:e.yaw||0,ship:e.hunt===id&&!e.post?e.id:null}
}
export const hasPrint=(p,id)=>p.seaPrizes?.[id]===true||p.seaFlags?.[id]!=null||p.jobs?.orders?.wakewrights?.prints?.[id]===true

// The six columns seen by the quartermaster are port to starboard.
export function balance(s){
 const hold=settle(s.lay,s.goods||{})
 const weight=hold.reduce((n,item,i)=>item?n+(i%across<across/2?-1:1)*item[1]*weightOf(item[0]):n,0)
 return Math.abs(weight)<.01?'Even Keel · Level':'Even Keel · '+(weight<0?'Port':'Starboard')+' heavy by '+Math.abs(weight).toFixed(1)
}
