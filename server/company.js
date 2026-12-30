import {tidy,signs,kept,pointed} from '../shared/company.js'
const {hypot}=Math
// Not more than a handful in a few seconds, from anybody.
function often(world,p,what,most,secs){
 const now=world.w.time,all=world.cool.get(what+p.id)||[],late=(Array.isArray(all)?all:[]).filter(t=>t>now-secs&&t<=now)
 if(late.length>=most)return true
 late.push(now);world.cool.set(what+p.id,late);return false
}
export function sayAction(world,p,a){
 const text=tidy(a.text);if(!text)return
 if(often(world,p,'say',5,6))return world.msg('Wait a few seconds before the next message','',p.id)
 world.said.push({id:p.id,name:p.name,text,at:Date.now()});if(world.said.length>kept)world.said.splice(0,world.said.length-kept)
 world.emit({type:'say',id:p.id,name:p.name,text})
}
export function pointAction(world,p,a){
 if(a.op==='off'){delete p.ping;return}
 const b=world.atlas.bounds;if(![a.x,a.z].every(Number.isFinite)||a.x<b.minX||a.x>b.maxX||a.z<b.minZ||a.z>b.maxZ)return
 if(often(world,p,'point',4,5))return
 const y=Math.max(0,world.atlas.height(a.x,a.z))
 p.ping={n:(p.ping?.n||0)+1,x:Math.round(a.x*10)/10,y:Math.round(y*10)/10,z:Math.round(a.z*10)/10,until:world.w.time+pointed}
 world.emit({type:'point',id:p.id})
}
export function signAction(world,p,a){
 const s=Object.hasOwn(signs,a.k)&&signs[a.k],q=p.soar?p.soar.air:p.travel
 if(!s||!q||q.swim||q.row||p.hp<=0||p.down||p.doing||p.flight||p.resting||p.lifting||p.justice?.boards)return
 if(often(world,p,'sign',4,5))return
 p.sign={k:a.k,n:(p.sign?.n||0)+1,...(p.soar?{}:{x:q.x,z:q.z}),until:world.w.time+s.secs}
 world.emit({type:'sign',id:p.id,k:a.k})
}
export function tickCompany(world){
 const now=world.w.time
 for(const p of world.active.values()){
  if(p.ping&&now>p.ping.until)delete p.ping
  const s=p.sign;if(!s)continue
  const q=p.soar?.air||p.travel;if(!q||now>s.until||p.down||p.hp<=0||p.doing||!p.soar&&(s.x===undefined||!q.deck&&hypot(q.x-s.x,q.z-s.z)>.5))delete p.sign
 }
}
