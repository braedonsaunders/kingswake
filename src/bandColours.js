import * as T from 'three'
import {factions} from '../shared/factions.js'
import {facesFor} from './kinds.js'

// One stencil on the standard, the warrant and the flags at home.
const marks={
 bars:'M-92 -80H92M-92 0H92M-92 80H92',
 pine:'M0 130V-125M-66 -35L0 -125L66 -35M-90 35L0 -55L90 35M-118 104L0 14L118 104',
 ring:'M-95 0A95 95 0 1 0 95 0A95 95 0 1 0 -95 0M0 -144V-58M0 58V144',
 cross:'M-98 -106L98 106M98 -106L-98 106',
 wing:'M-133 -37Q-52 -39 0 47Q52 -39 133 -37L0 91Z'
}
export const hex=n=>'#'+n.toString(16).padStart(6,'0')
export const crest=f=>`<svg width="28" height="35" viewBox="-170 -185 340 400" style="vertical-align:middle" aria-hidden="true"><path fill="${hex(f.colour)}" d="M-168 -184H168V160L0 212L-168 160Z"/><path fill="none" stroke="${hex(f.trim)}" stroke-width="34" stroke-linejoin="round" d="${marks[f.mark]}"/></svg>`
export function stencil(g,f){
 g.strokeStyle=hex(f.trim);g.lineWidth=33
 g.stroke(new Path2D(marks[f.mark]))
}
export function livery(e,kind){
 const f=factions[e.faction]
 if(!f)return
 const special=e.special==='medic',pool=facesFor(kind)
 return {top:special?0xe6dbc3:f.colour,second:special?0xe6dbc3:f.colour,bottom:0x42372f,
  face:pool[(e.chief?f.x*f.x:e.id)%pool.length],...e.chief&&{hair:f.hair,skin:f.skin}}
}

// The pack and horn go on the same bone as the captain’s cuirass.
const kits=new Map()
export function kit(a,e){
 const chest=a.group.getObjectByName('chest')
 if(!chest||!e.special)return
 let model=kits.get(e.special)
 if(!model){
  model=new T.Group()
  const put=(geo,color,x,y,z)=>{
   const m=new T.Mesh(geo,new T.MeshStandardMaterial({color}))
   m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;model.add(m)
   return m
  }
  const box=(c,x,y,z,w,h,d)=>put(new T.BoxGeometry(w,h,d),c,x,y,z)
  if(e.special==='medic'){
   box(0xeddbb6,0,.26,.22,.43,.43,.19)
   for(const side of [-1,1])box(0x79472b,side*.16,.26,.22,.04,.45,.2)
   box(0x21584a,0,.26,.32,.24,.07,.012)
   box(0x21584a,0,.26,.32,.07,.24,.012)
  }else if(e.special==='bugler'){
   put(new T.TorusGeometry(.16,.032,8,18),0xe6ae4d,.03,.27,.22)
   put(new T.CylinderGeometry(.15,.028,.52,14),0xe6ae4d,.21,.49,.21).rotation.z=-.44
   put(new T.CylinderGeometry(.125,.125,.01,14),0x4a321d,.322,.728,.21).rotation.z=-.44
  }
  kits.set(e.special,model)
 }
 const gear=model.clone()
 chest.add(gear)
 a.signal=actor=>{
  gear.visible=!actor.spent
  gear.rotation.z=actor.working?-.5:0
  gear.position.y=actor.working?.19:0
 }
}
