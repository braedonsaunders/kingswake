// Draw from the same plans as the forts, squares and causeways at the lake.
// No terrain is raised to meet a wall. Each short bay has a buried foot.
import {shores} from '../../shared/harbors.js'
import {crew} from '../peoples/index.js'
import {standard,copper} from '../peoples/dwarfStone.js'
import {prop} from '../portsQuay.js'
import {sides,oak} from '../portsMason.js'
import {profile} from './kits/profile.js'
import {belfry} from './kits/belfry.js'

const hands=new Map()
function works(city){
 if(!hands.has(city))hands.set(city,crew({port:shores[city],level:0})({type:'gate'}))
 return hands.get(city)
}
export function drawCivic(b,o,stage){
 const {x,z,w,h,kind,city}=o
 const [own,style]=works(city)
 const l=o.colour?{...style,dye:o.colour}:style
 const seed=Math.abs(Math.round(x*23+z*7919))
 b.style=l.style
 if(kind==='wall'){
  // The dwarf harbour wall carries five standards on each long span.
  // Here the slope divides a span into many short courses.
  if(!stage){
   b.box('granite',l.rock,0,-3,0,w,3.03,1.51)
   own.wall(b,{w:w+.015,h,d:1.5,seed},l,0)
  }else if(l.style.id==='dwarf'){
   for(const f of sides){
    const m=b.at(0,0,0,f<0?Math.PI:0)
    m.box('brass',copper,0,h-.63,.7,w,.16,.22)
    if(seed%4===1)standard(m.at(0,h-.68,1.13),1.51,4.7,l.dye)
   }
  }else own.wall(b,{w,h,d:1.5,seed},l,stage)
 }else if(kind==='arch'){
  const opening=w-2.5
  if(!stage)for(const f of sides)b.box('granite',l.rock,f*(w/2-.625),-3,0,1.25,3.02,3.4)
  const p={type:'gate',x:0,z:0,w,h,d:3.4,opening,seed,style:'castle'}
  own.gate(b,p,l,stage)
  if(stage)own.gate(b,p,l,2)
 }else if(kind==='bastion'){
  own.tower(b,w/2,h,'lantern',{...l,level:()=>b.y},stage,-4)
 }else if(kind==='well'){
  if(!stage)b.round('stone',l.rock,0,-.84,0,1.6,.86,1.61,16)
  else prop(b,{type:'well',seed},l,1)
 }else if(kind==='stall'){
  const p={type:'stall',trader:o.trader,seed,a:o.yaw}
  if(!stage){
   b.box('oak',oak,0,-.37,.87,3.4,.47,.54)
   prop(b,p,l,1)
  }else prop(b,p,l,2)
 }else if(kind==='lamp'){
  b.box('stone',l.rock,0,-.54,0,.62,.55,.62)
  prop(b,{type:'lamp',standard:true,flag:o.flag,shade:seed%2,x:-1,z:0,seed},l,1)
 }
}

// Mill and bell chambers rise from the actual ridge, so that changing the
// body of a house cannot leave the tower floating or bury its clock.
export function landmark(m,q,near){
 if(q.seat){belfry(m,q,!near);return}
 const {l,ridge,eave}=profile(q),y=ridge+5
 m.style=l.style
 m.facets('granite',l.rock,0,eave,0,2.93,y-eave+1.95,2.17,12)
 m.facets('slate',l.roof,0,y+1.94,0,2.84,3.66,.22,12)
 m.facets('brass',copper,0,y+5.47,0,.32,1.15,.03,8)
 m.box('oak',oak,0,y-.52,2.17,1.36,1.32,1.1)
 for(const h of [-3.55,-3.23,1.81])m.facets('oak',l.dye,0,y+h,0,h>0?2.41:2.74,.22,undefined,12)
 if(near)for(let i=0;i<8;i++){
  const r=m.at(0,y,0,i*Math.PI/4)
  r.beam('oak',oak,[0,-3.4,2.6],[0,1.8,2.2],.17)
  if(i)r.box('lit',0xe9ae63,0,-1.56,2.4,.43,1.03,.14)
 }
 return y
}
