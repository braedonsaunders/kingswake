import {strokes} from '../shared/rules.js'
import {ladderPlan,trackPlan} from '../shared/mineWorks.js'

// Keep the ordinary cycle in its old order. A second gesture follows
// the jobs of sinking a shaft and opening a gallery from its foot.
export function mineNext(brush){
 if(brush.shaft)return strokes.findIndex(s=>s.fit==='ladder')
 if(brush.fit==='ladder')return strokes.findIndex(s=>s.fit==='hoist')
 if(brush.fit==='hoist')return strokes.findIndex(s=>s.level)
 if(brush.level)return strokes.findIndex(s=>s.fit==='track')
 return strokes.findIndex(s=>s.shaft)
}

export function measureMine(chart){
 // The full 300 m climb must not be traced again on every frame.
 let key,until,quote
 return (v,q,fit,now)=>{
  const at=[fit,chart.version,Math.round(q.yaw*2/Math.PI)&3,q.x.toFixed(2),q.y.toFixed(2),q.z.toFixed(2),v.shafts?.length,v.mineRails?.length].join('/')
  if(key===at&&now<until)return quote
  until=now+.5;key=at
  const plan=fit==='ladder'?ladderPlan(chart,v,q):trackPlan(chart,v,q)
  if(typeof plan==='string')return quote=plan
  const length=plan.length??Math.round(plan.next.y1-plan.next.y0)
  return quote=length+' m · '+plan.wood+' timber'+(plan.ore?' · '+plan.ore+' iron':'')
 }
}

export function lakeDepth(y){
 return Math.abs(y).toFixed(1)+' m '+(y<0?'below':'above')+' lake'
}

export function cartWork(t){
 const stage=t.crew?.stage
 if(!stage)return ''
 if(stage==='cage')return 'Miner in lift'
 if(stage==='pick')return 'Miner at work'
 if(stage==='cart')return t.freight?.loaded?'Ore returning':'Miner aboard'
 return 'Miner on foot'
}
