import {strokes} from '../shared/rules.js'
import {ladderPlan,trackPlan,trackSection,propPlan,liftAt} from '../shared/mineWorks.js'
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
export function layMine(chart){
 let key,next=0
 const names={wood:'timber',ore:'iron',tools:'tool'}
 const cost=c=>Object.keys(names).filter(k=>c[k]).map(k=>c[k]+' '+names[k]).join(' · ')
 const short=(g,c)=>Object.keys(names).some(k=>(c[k]||0)>(g.p.goods[k]||0))?'Needs '+cost(c):''
 return (g,v,q,brush)=>{
  const mode=brush.fit||brush.water
  const eye={x:q.x,y:q.y+1.5,z:q.z},dir=heading(q.yaw,q.pitch),hit=chart.ray(eye,dir,6.4)
  const flat=Math.hypot(dir.x,dir.z)||1,far=hit?Math.hypot(hit.x-q.x,hit.z-q.z):6,back=hit&&hit.y>q.y+.35?mode==='prop'?.35:.75:0,d=Math.max(.2,Math.min(6,far)-back)
  const aim={x:Math.round((q.x+dir.x/flat*d)*20)/20,z:Math.round((q.z+dir.z/flat*d)*20)/20,yaw:Math.round((q.yaw+(g.trackTurn||0))*180/Math.PI)*Math.PI/180,turn:Math.round((g.trackTurn||0)*1000)/1000,most:g.trackMost??trackSection}
  const at=[mode,aim.x,aim.z,aim.yaw.toFixed(3),aim.turn,aim.most,v.mineRails?.reduce((n,t)=>n+t.length,0),q.x.toFixed(1),q.y.toFixed(1),q.z.toFixed(1),chart.version,v.mineRails?.length,v.mineProps?.length,v.shafts?.length,liftAt(v,q)?.hoist,v.mine?.pumps?.length,v.builds.length,...['wood','ore','tools'].map(k=>g.p.goods[k])].join('/')
  g.trackAim=aim
  if(key===at||g.clock<next)return g.trackPlan
  key=at;next=g.clock+.09
  return g.trackPlan=mode==='track'?track(g,v,q,aim):fitting(g,v,q,mode,aim)
 }
 function track(g,v,q,aim){
  const plan=trackPlan(chart,v,q,aim)
  if(typeof plan==='string')return {track:true,error:plan,at:{x:aim.x,y:chart.floor(aim.x,q.y+.5,aim.z),z:aim.z,yaw:aim.yaw}}
  return {...plan,track:true,error:short(g,plan),text:(plan.from?'Next section · ':'')+plan.length+' m · '+cost(plan)}
 }
 // Boxes: where the middle is, how big, and which way it is turned.
 function fitting(g,v,q,mode,aim){
  const front={x:q.x+Math.sin(q.yaw)*1.24,z:q.z-Math.cos(q.yaw)*1.24},boxes=[]
  const box=(x,y,z,w,h,d,yaw=0)=>boxes.push([x,y,z,w,h,d,yaw]),plan=(c,error,name='')=>({boxes,error:error||short(g,c),text:(name?name+' · ':'')+cost(c)})
  if(mode==='prop'){
   const p=propPlan(chart,v,q,aim)
   box(p.x,p.y+p.h/2,p.z,.2,p.h,.2);box(p.x,p.y+p.h-.1,p.z,.95,.16,.24,q.yaw);box(p.x,p.y+.05,p.z,.42,.1,.42)
   return plan({wood:2},p.error,'Prop '+p.h.toFixed(1)+' m')
  }
  if(mode==='ladder'){
   const p=ladderPlan(chart,v,q)
   if(typeof p==='string'){box(front.x,q.y+1.2,front.z,.5,2.4,.05,q.yaw);return plan({},p)}
   const {x,z,y0,yaw}=p.next,y1=Math.min(p.next.y1+.9,y0+40),c=Math.cos(yaw),s=Math.sin(yaw)
   for(const f of [-.24,.24])box(x+c*f,(y0+y1)/2,z+s*f,.07,y1-y0,.07,yaw)
   for(let y=y0+.3;y<y1&&boxes.length<118;y+=.34)box(x,y,z,.44,.045,.045,yaw)
   return plan({wood:p.wood},'',Math.round(p.next.y1-y0)+' m')
  }
  if(mode==='hoist'){
   const l=liftAt(v,q),c={wood:5,ore:3,tools:1},x=l?.x??front.x,z=l?.z??front.z,y=l?.y0??q.y,yaw=l?.yaw??q.yaw
   box(x,y+.06,z,1.1,.12,1.1,yaw);for(const a of [-.5,.5])for(const b of [-.5,.5])box(x+Math.cos(yaw)*a-Math.sin(yaw)*b,y+1.05,z+Math.sin(yaw)*a+Math.cos(yaw)*b,.06,2,.06,yaw)
   return plan(c,!l?'Face the foot of a shaft ladder':l.hoist?'There is a lift here already':'')
  }
  if(mode==='seal'){
   const l=v.mine?.leaks?.find(l=>!l.sealed&&!l.closed&&Math.hypot(l.x-q.x,l.y-q.y-1,l.z-q.z)<5)
   if(!l)return plan({},'Stand within 5 m of a leak')
   box(l.x,l.y,l.z,1.5,1.5,.12,q.yaw);return plan({wood:3})
  }
  const pump=v.mine?.pumps?.find(p=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)<2.4)
  if(pump&&mode==='pump')return {boxes,error:'',text:'Hold to pump'}
  const o=pump||{...front,y:chart.floor(front.x,q.y,front.z),yaw:q.yaw}
  box(o.x,o.y+.45,o.z,.5,.9,.5,o.yaw)
  if(mode==='steam')box(o.x-.48*Math.cos(o.yaw),o.y+1,o.z-.48*Math.sin(o.yaw),.36,.933,.933,o.yaw)
  else box(o.x-.22*Math.cos(o.yaw),o.y+1.17,o.z-.22*Math.sin(o.yaw),1.02,.09,.12,o.yaw)
  return plan(mode==='steam'?{ore:4,tools:1}:{wood:2,ore:1},mode==='steam'?!pump?'Fit a hand pump first':pump.steam?'Bucket chain running':'':!v.mine?'No leak here':'')
 }
}

export function measureMine(chart){
 // The full 300 m climb must not be traced again on every frame.
 let key,until,quote
 return (v,q,fit,now)=>{
  const at=[fit,chart.version,Math.round(q.yaw*2/Math.PI)&3,q.x.toFixed(2),q.y.toFixed(2),q.z.toFixed(2),v.shafts?.length,v.mineRails?.length].join('/')
  if(key===at&&now<until)return quote
  until=now+.5;key=at
  const plan=fit==='ladder'?ladderPlan(chart,v,q):trackPlan(chart,v,q,{x:q.x,z:q.z,yaw:q.yaw,most:trackSection})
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
