import {drawBank} from './bank.js'
// Draw from the same plans as the forts, squares and causeways at the lake.
// No terrain is raised to meet a wall. Each short bay has a buried foot.
import {shores} from '../../shared/harbors.js'
import {crew,builders} from '../peoples/index.js'
import {standard,copper} from '../peoples/dwarfStone.js'
import {prop} from '../portsQuay.js'
import {banner,roof,flag} from '../portsStreet.js'
import {sides,oak,soot,brass,lime,navy,gilt} from '../portsMason.js'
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
 if(kind==='bank')return drawBank(b,o,stage,l,seed)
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
 }else if(kind==='cart'){
  if(!stage)prop(b.at(0,0,-.73),{type:'cart',seed},l,1)
 }else if(kind==='stall'){
  const p={type:'stall',trader:o.trader,seed,a:o.yaw}
  const cloth=[l.style.cloth,0xc29a62,0x5b7b74,0x994931,0xc4b595,0x576b82][o.trader%6]
  const stall=city==='crown'?{...l,style:{...l.style,cloth}}:l
  if(!stage){
   b.box('oak',oak,0,-.37,.87,3.4,.47,.54)
   prop(b,p,stall,1)
  }else prop(b,p,stall,2)
 }else if(kind==='lamp'){
  b.box('stone',l.rock,0,-.54,0,.62,.55,.62)
  prop(b,{type:'lamp',standard:true,flag:o.flag,shade:seed%2,x:-1,z:0,seed},l,1)
 }
}

// Two existing public buildings stand on opposite sides of the high street.
export const highMarket='L-242.181552469219535',chapel='L-242.232124933380754'

// Above the ridge, a buttressed stone stage carries the bell. Keep the
// familiar flared roof, open hanging chamber and pennant at both distances.
function wardTower(m,q,near,l,ridge,eave){
 const lift=q.seat==='Anchor Market'?14:8+q.seed%5
 const r=Math.min(2,q.w*.31,q.d*.29),h=lift+ridge-eave-.2
 const a=m.at(0,eave,q.d*.12)
 a.box('granite',l.rock,0,0,0,2*r,h,2*r)
 for(const y of [h-5.2,h-.52])a.box('stone',l.rock,0,y,0,r*2.26,.42,r*2.26)
 for(let i=0;i<4;i++){
  const side=a.at(0,0,0,i*Math.PI/2).at(0,0,r)
  side.box('stone',l.rock,r-.12,0,.1,.5,h,.53)
  for(const f of sides){
   side.box('oak',soot,.4*f,h-4.12,.03,.56,2.65,.09)
   side.box('lit',0xefbd71,.4*f,h-4,.09,.34,2.4,.05)
  }
  if(near)banner(side,0,h-5.16,.27,1.6,3.87,q.colour)
 }
 belfry(m.at(0,lift,0),q,!near)
}

// A long, glazed trading floor with a hipped lead cap and corner vanes.
function lantern(m,q,l,ridge,eave){
 const w=q.w*.78,d=q.d*.87,y=ridge+6
 m.box('granite',l.rock,0,eave,0,w,y-eave,d)
 for(const v of [y-.5,y+4.2])m.box('oak',soot,0,v,0,w+.6,.55,d+.6)
 for(let i=0;i<4;i++){
  const n=i%2?8:4,a=m.at(0,y,0,i*Math.PI/2),span=i%2?d:w
  const face=a.at(0,0,(i%2?w:d)/2)
  for(let k=0;k<n;k++){
   const x=span*((k+.5)/n-.5)
   face.box('lit',0xe4b374,x,0,0,span/n,4.2,.14)
   face.box('oak',soot,x-span/n/2,0,.06,.28,4.2,.28)
   face.box('oak',l.style.rim,x,2.9,.08,span/n,.16,.18)
   if(k%2)banner(face,x,-.42,.4,1.03,4.1,l.dye)
  }
 }
 roof(m,y+4.7,w+1.38,d+1.32,5.7,copper,3.1)
 for(const f of sides)flag(m,0,y+10.2,f*3,4.7,3.4,l.dye)
 const cup=m.at(0,y+9,0,Math.PI/8)
 cup.facets('marble',lime,0,0,0,1.84,3.2,1.64,8)
 cup.facets('oak',soot,0,3.12,0,2.19,.41,2.19,8)
 cup.facets('slate',copper,0,3.49,0,2.4,4.53,.22,8)
 cup.round('brass',gilt,0,7.76,0,.42,2.16,.02,8)
}

// The keep's round foot would otherwise run all the way to the ground
// through the nave. Both towers spring from the roof plate instead.
function twinSpires(m,q,l,ridge,eave,near){
 const {tower}=builders('human'),stone={...l,rich:true,rock:lime,roof:copper,dye:navy}
 for(const f of sides){
  const a=m.at(0,eave,q.d*.25*f)
  const h=ridge-eave+(f>0?29:17),r=3.55,w=r*1.6
  tower(a,r,h,'spire',stone,0,0)
  if(near)tower(a,r,h,'spire',stone,1,0)
  // The timber gallery and its posts carry the cap even from the lake.
  for(let i=0;i<4;i++){
   const side=a.at(0,0,0,i*Math.PI/2).at(0,0,w/2)
   side.box('oak',soot,w/2+.87,h-2.87,.87,.32,2.87,.32)
   side.box('marble',lime,w/2-.21,.9,.1,.68,h-4.1,.65)
   for(const y of [h-12,h-4.7]){
    side.box('marble',lime,0,y,.2,w+.68,.57,.77)
    side.box('brass',brass,0,y+.52,.57,w+.66,.12,.07)
   }
   for(const k of sides){
    const u=k*1.02
    side.box('oak',soot,u,h-11.4,.18,1.51,5.57,.21)
    side.panel('lit',0xffc56d,u,h-11.27,.31,1.11,5.31)
    side.box('oak',navy,u,h-11.27,.34,.15,5.31,.16)
    if(near)side.arch(u,h-5.86,.27,.73,.24,.35,lime)
   }
   banner(side,0,h-11.81,.68,2.3,Math.min(7,h-14),navy)
  }
 }
}

// Mill and bell chambers rise from the actual ridge, so that changing the
// body of a house cannot leave the tower floating or bury its clock.
export function landmark(m,q,near){
 const {l,ridge,eave}=profile(q),y=ridge+5
 m.style=l.style
 if(q.seat)return wardTower(m,q,near,l,ridge,eave)
 if(q.id===highMarket)return lantern(m,q,l,ridge,eave)
 if(q.id===chapel)return twinSpires(m,q,l,ridge,eave,near)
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
