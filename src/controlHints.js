import {isGun} from '../shared/arms.js'
import {melee,isThrown,trap} from '../shared/weapons.js'

// Keep an eight-second window per action, even if a tool is put away and
// immediately drawn again. Menus and the actual interaction prompt are separate.
const clocks=new WeakMap()
export function hints(g,id,list){
 const mode=g.options?.controlHints||'brief'
 if(mode==='off'||g.waking||g.opening?.active||g.wounds?.busy?.())return []
 if(!list.length)return []
 if(mode!=='always'){
  let seen=clocks.get(g)
  if(!seen)clocks.set(g,seen=new Map())
  if(!seen.has(id))seen.set(id,g.clock)
  if(g.clock-seen.get(id)>=8)return []
 }
 const keys=new Set(),words=new Set(),result=[]
 for(const h of list){
  if(!h||keys.has(h[0])||words.has(h[1]))continue
  keys.add(h[0]);words.add(h[1]);result.push(h)
  if(result.length===2)break
 }
 return result
}
export function footHints(g,button){
 const p=g.p,t=p.tool,q=g.walker,controller=!!button
 if(!q||q.ride||q.swim||q.row||g.mode!=='play'||g.scope?.on)return []
 const key=(name,literal)=>controller?button(name):literal
 if(t==='shovel'&&g.earthTools)return []
 // Let the water introduce fishing. Use the same brief controls and
 // mapped wheel button as the rest of the walk, away from the opening.
 if(t==='hands'&&p.gear?.rod&&p.angling&&p.waking==null&&!g.opening?.active&&!g.angling?.active&&!g.fight&&!p.justice?.pursuit&&
    !q.rung&&!q.deck&&!q.gang&&!q.aboard&&q.y<2.6&&g.shore?.height?.(q.x+8*Math.sin(q.yaw),q.z-8*Math.cos(q.yaw))<-.45){
  const fish=hints(g,(controller?'pad/':'keys/')+'bank',[[key('wheel','K'),controller?'Hold for Fish':'Fish from here']])
  if(fish.length)return fish
 }
 const attack=t==='axe'?'Chop':t==='pick'?'Mine':t==='hammer'?'Build':t==='drill'?'Bore':t==='shovel'?'Dig':isGun(t)?'Fire':isThrown(t)?(trap(t)?'Place':'Throw'):t==='bow'?'Shoot':melee(t)?'Strike':''
 const other=t==='shovel'?'Fill':isGun(t)||t==='bow'||(isThrown(t)&&!trap(t))?'Aim':melee(t)?'Guard':''
 const rows=attack?[[key('attack','Click'),attack],other&&[key('guard','Right click'),other]]:[[key('wheel','H'),controller?'Hold for wheel':'Controls'],[key('book','I'),'Inventory']]
 return hints(g,(controller?'pad/':'keys/')+t,rows)
}
