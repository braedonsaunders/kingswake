import {strokes} from '../shared/rules.js'
import {ladderPlan,trackPlan} from '../shared/mineWorks.js'
import {heading} from '../shared/rules.js'

// Keep the ordinary cycle in its old order. A second gesture follows
// the jobs of sinking a shaft and opening a gallery from its foot.
export function mineNext(brush){
 if(brush.shaft)return strokes.findIndex(s=>s.fit==='ladder')
 if(brush.fit==='ladder')return strokes.findIndex(s=>s.fit==='hoist')
 if(brush.fit==='hoist')return strokes.findIndex(s=>s.level)
 if(brush.level)return strokes.findIndex(s=>s.fit==='track')
 return strokes.findIndex(s=>s.shaft)
}

// The blueprint of the track: it starts where one looks, runs the way one
// faces plus whatever was turned by hand, and goes round the bends itself.
export function layTrack(chart){
 let key,next=0
 return (g,v,q)=>{
  const eye={x:q.x,y:q.y+1.5,z:q.z},dir=heading(q.yaw,q.pitch),hit=chart.ray(eye,dir,6.4)
  const flat=Math.hypot(dir.x,dir.z)||1,far=hit?Math.hypot(hit.x-q.x,hit.z-q.z):6,back=hit&&hit.y>q.y+.35?.75:0,d=Math.max(.2,Math.min(6,far)-back)
  const aim={x:Math.round((q.x+dir.x/flat*d)*20)/20,z:Math.round((q.z+dir.z/flat*d)*20)/20,yaw:Math.round((q.yaw+(g.trackTurn||0))*180/Math.PI)*Math.PI/180,most:g.trackMost}
  const at=[aim.x,aim.z,aim.yaw.toFixed(3),aim.most,q.y.toFixed(1),chart.version,v.mineRails?.length,v.mineProps?.length,v.builds.length,g.p.goods.wood,g.p.goods.ore].join('/')
  g.trackAim=aim
  if(key===at||g.clock<next)return g.trackPlan
  key=at;next=g.clock+.09
  const plan=trackPlan(chart,v,q,aim)
  if(typeof plan==='string')return g.trackPlan={error:plan,at:{x:aim.x,y:chart.floor(aim.x,q.y+.5,aim.z),z:aim.z,yaw:aim.yaw}}
  const {wood=0,ore=0}=g.p.goods,short=plan.wood>wood||plan.ore>ore
  return g.trackPlan={...plan,error:short?'Needs '+plan.wood+' timber and '+plan.ore+' iron':'',text:(plan.from?'Track goes on ':'')+plan.length+' m · '+plan.wood+' timber · '+plan.ore+' iron'}
 }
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
