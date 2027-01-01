import {tiers} from '../shared/ladder.js'
import {Color} from 'three'

// The original textures, surface hooks and shader keys stay in place.
// Cache uniform values per source material. Never recolour a neighbour.
const colours=new WeakMap(),bases=new WeakMap()
export function finishGear(group,key,tier){
 const part=tiers[tier]?.[key==='bow'||key==='targe'?'wood':key==='cloth'?'cloth':'metal']
 if(!part||group.userData.finish===part.key)return group
 group.userData.finish=part.key
 if(group.fitTier){group.fitTier(tier);return group}
 group.traverse(o=>{
  if(!o.isMesh||!o.material?.color)return
  const m=bases.get(o.material)||o.material
  if(!colours.has(m))colours.set(m,new Map())
  const list=colours.get(m)
  if(!list.has(part)){
   const copy=m.clone()
   // Atlas hooks capture the source maps, so all finishes of this
   // source can use the same program and material references.
   if(m.kw)copy.kw={...m.kw,shared:true,key:m.kw.key+' finish '+m.id}
   copy.color.multiply(new Color(part.colour).multiplyScalar(1.6).lerp(new Color(0xffffff),.18))
   if(m.kw?.key==='gun')copy.color.multiplyScalar(2.1)
   copy.roughness=part.roughness
   bases.set(copy,m);list.set(part,copy)
  }
  o.material=list.get(part)
 })
 return group
}
