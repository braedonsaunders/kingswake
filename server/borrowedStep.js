// The tape belongs to the feet. Never put it in the player save or on the wire.
import {distance} from '../shared/rules.js'
import {refuge} from '../shared/encounters.js'
const steps=new WeakMap(),paths=new WeakMap()
const {min,round}=Math

export function followStep(world,p){
 const q=p.travel,boat=q?.row&&world.w.province.skiffs?.[q.row],o=boat||q
 if(!q||q.aboard||q.rung||q.deck||q.ride||q.swim||q.cave||p.down||p.hp<=0||p.flight||p.soar||q.row&&!boat){
  steps.delete(p);return
 }
 const t=world.w.time
 let trail=steps.get(p),last=trail?.at(-1)
 if(!last||t-last.at>.24||last.row!==q.row||distance(last,o)>3)steps.set(p,trail=[])
 else if(t===last.at)return trail
 trail.push({at:t,x:o.x,y:o.y||0,z:o.z,yaw:o.yaw,row:q.row})
 if(trail.length>41)trail.shift()
 return trail
}
export function double(world,p,until){
 const trail=followStep(world,p)
 if(!trail)return false
 const w=world.w.province,start=world.w.time
 const f={k:'borrowedstep',id:++w.serial,by:p.id,start,land:start,until,...trail[0]}
 paths.set(f,trail.slice())
 ;(w.fields??=[]).push(f)
 return true
}
export function retrace(game,f){
 const trail=paths.get(f),t=game.w.time
 if(!trail||t>=f.until||!game.world.active.has(f.by)){f.spent=true;return}
 const k=min(trail.length-1,round((t-f.start)*10)),o=trail[k]
 f.pace=distance(o,trail[Math.max(0,k-1)])*10
 Object.assign(f,o)
}
// A committed blow already has a line. A fresh approach can be fooled.
export function decoy(game,e,r){
 const {fields,time}=game.w
 if(!fields?.length)return
 for(const f of fields)if(f.k==='borrowedstep'&&f.until>time&&distance(e,f)<r&&!refuge(game.world,f,!!f.row))return f
}
