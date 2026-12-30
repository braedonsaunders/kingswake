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
  }else if(e.special==='climber'){
   for(const x of [-.22,.22])box(0x9a6332,x,.46,.26,.05,2.25,.05)
   for(let i=0;i<7;i++)box(0xc89657,0,-.49+i*.31,.26,.46,.055,.055)
  }else if(e.special==='sapper'){
   put(new T.CylinderGeometry(.21,.21,.5,12),0xc1381c,0,.28,.25)
   for(const h of [.1,.47])put(new T.CylinderGeometry(.22,.22,.05,12),0x493c31,0,h,.25)
   box(0xffc353,0,.6,.25,.04,.16,.04)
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

// The board faces open water. These are the things the watch brings back,
// hung where the people coming off the boats will see them.
export function warningSign(m,o,ground){
 const f=factions[o.id],x=-1.32
 const wood=0x906134
 m.tube('oak',wood,[[x,-.45,0],[x,2.48,0]],.048,8)
 m.box('canvas',f.colour,x,1.52,.05,.48,.8,.026)
 m.box('canvas',f.trim,x,2.22,.05,.48,.075,.03)
 if(o.stage===0){
  m.box('canvas',0xe0c890,x,1.64,.07,.31,.39,.014)
  m.beam('brass',0x949599,[x,1.93,.08],[x+.08,2.1,.31],.058,.018)
  m.beam('oak',0x48342a,[x+.08,2.1,.31],[x+.13,2.2,.46],.046,.046)
 }else if(o.stage===1){
  m.round('oak',f.trim,x,1.38,.14,.35,.42,.066,12)
  m.round('brass',0x765735,x,1.38,.21,.12,.12,.08,10)
 }else if(o.stage===2){
  for(const k of [-1,1])m.beam('oak',wood,[x+.24*k,-.3,.76],[x+.24*k,2.4,.16],.055,.055)
  for(let j=0;j<8;j++)m.box('oak',wood,x,.18+j*.29,.66-j*.065,.55,.05,.055)
 }else if(o.stage===3){
  m.put('barrel',x,ground,.45,0,.86,0xa42b18)
  m.cord([[x,ground+.7,.45],[x,ground+.97,.45],[x+.21,ground+1,.5]],.017)
 }else if(o.stage===4){
  for(let i=0;i<5;i++)m.round('brass',0x29241d,x+.12*Math.sin(i*3),1.84+i*.07,.075,.04,.04,.038,8)
 }else{
  m.beam('oak',wood,[x-.45,2.46,0],[x+.45,2.46,0],.045,.045)
  for(let i=-3;i<=3;i++)m.box('canvas',i%2?f.colour:o.stage===5?0x30231c:f.trim,x+i*.1,2.25+.07*Math.sin(i),.03,.1,.42-.07*Math.sin(i),.04)
 }
}
