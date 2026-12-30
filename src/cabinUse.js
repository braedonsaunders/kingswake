import {sternWindow,railReady} from '../shared/railFishing.js'
import {moving} from '../shared/swing.js'
import {sight,seesPiece} from './fixtureSight.js'
import {belowActivities,nearKeepsake,cabinOf,cabinBase,cabinPiece,cabinUse,inRoom,shipLocal} from '../shared/cabins.js'
import {furniture} from '../shared/workshop.js'
import {nearby} from '../shared/goods.js'

const names={open:'Open cabin door',close:'Close cabin door',bunk:'Sleep until morning',hold:'Open cargo hold'}
export const localPlayer=p=>p?.travel?shipLocal(p.ship,p.travel):p?.deckhand
export function shipWorkshop(g,q=localPlayer(g.p),f){
 const s=g.p.ship
 if(!inRoom(s,q))return false
 const b=cabinBase(s,q)
 if(!b.span){g.note('This cabin has no spare floor space.');return true}
 const show=()=>g.workshop.open(b,f)
 if(g.mode==='nav')g.aside(()=>{g.navPaused=true;show()})
 else show()
 return true
}
export function cabinOffer(g,q){
 const s=g.p.ship,a=nearKeepsake(s,q)
 if(a&&sight(q,a,a.y,a.r,a.h,a.r))return {text:a.text,go:()=>g.report('cabin',{op:'keepsake'})}
 for(const o of belowActivities(s,q)){
  if(sight(q,o,o.y,o.r,o.h,o.depth))return {text:o.text,go:()=>g.report('cabin',{op:o.op,place:o.place})}
 }
 if(s.active&&sternWindow(s,q)&&railReady(g.p)){
  const c=cabinOf(s.hull)
  if(Math.cos(q.yaw)<-.68&&sight(q,{x:0,z:c.end},c.floor+1.09,c.wide-.13,c.ceiling-c.floor-1.17,.12)){
   return {text:'Fish from the stern',go:()=>g.angling.enter(s.yaw+q.yaw)}
  }
 }
 const op=cabinUse(s,q)
 if(!op)return
 const f=op==='piece'?cabinPiece(s,q):null,c=cabinOf(s.hull)
 if(f&&!seesPiece(q,f,cabinBase(s,q).y))return
 if(op==='bunk'&&!sight(q,c.bed,c.floor,.5,.83,1))return
 if(op==='hold'&&!sight(q,c.box,c.floor,.56,.8,.4))return
 if((op==='open'||op==='close')&&(moving(s.cabinOpen,s.cabinMotion)||!sight(q,c,c.sill,c.w,1.93,.16)))return
 return {text:f?'Use '+furniture[f.kind].name:names[op],go:()=>{
  if(f)return shipWorkshop(g,q,f)
  if(op==='hold'){
   const hold=nearby(g.w,g.p).find(c=>c.at==='hold')
   if(!hold)return g.note('Only the captain can open the hold.')
   if(g.mode==='nav')return g.aside(()=>{g.navPaused=true;g.inventory.open(hold)})
   return g.inventory.open(hold)
  }
  g.report('cabin',{op})
 }}
}
