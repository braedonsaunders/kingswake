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
 if(id==='tongs'&&station==='trail'){
  const wing=post=>fleet.enemies.find(o=>o.hunt===id&&o.post===post&&o.hp>0)
  // Pincer's end of the actual spread. A missing wing leaves its
  // outer buoy on the normal station until the flagship goes down.
  const lead={...e,yaw:e.yaw||0}
  const a=wing(1)||offset(lead,-72,58),b=wing(2)||offset(lead,72,58)
  const dx=b.x-a.x,dz=b.z-a.z,yaw=Math.atan2(dz,dx)
  const d=Math.min(29,Math.hypot(dx,dz)*.4)
  return {x:a.x+d*Math.cos(yaw),z:a.z+d*Math.sin(yaw),yaw,r:16,name:step.label,kind:'reach',ship:e.hunt===id&&!e.post?e.id:null}
 }
 const astern=station==='trail'?56:station==='hook'||station==='shear'?10:station==='yoke'?6:0
 const q=offset({...e,yaw:e.yaw||0},station==='wash'?16:station==='yoke'?15:0,astern?astern+hulls[r.hull].L/2:0)
 return {...q,r:step.r,name:step.label,kind:'reach',yaw:e.yaw||0,ship:e.hunt===id&&!e.post?e.id:null}
}
export const hasPrint=(p,id)=>p.seaPrizes?.[id]===true||p.seaPrizes?.[id]==='cage'||p.seaFlags?.[id]!=null||p.jobs?.orders?.wakewrights?.prints?.[id]===true

// The six columns seen by the quartermaster are port to starboard.
export function balance(s){
 const hold=settle(s.lay,s.goods||{})
 const weight=hold.reduce((n,item,i)=>item?n+(i%across<across/2?-1:1)*item[1]*weightOf(item[0]):n,0)
 return Math.abs(weight)<.01?'Even Keel · Level':'Even Keel · '+(weight<0?'Port':'Starboard')+' heavy by '+Math.abs(weight).toFixed(1)
}
