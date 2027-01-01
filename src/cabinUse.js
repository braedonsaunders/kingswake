import {sternWindow,railReady} from '../shared/railFishing.js'
import {moving} from '../shared/swing.js'
import {sight,seesPiece} from './fixtureSight.js'
import {offset} from '../shared/navy.js'
import {shipRoom} from '../shared/shipRooms.js'
import {ours} from '../shared/clans.js'
import {belowActivities,nearKeepsake,cabinOf,cabinPiece,cabinUse,shipLocal} from '../shared/cabins.js'
import {furniture,lockers,seats} from '../shared/workshop.js'
import {nearby} from '../shared/goods.js'

const names={open:'Open cabin door',close:'Close cabin door',bunk:'Sleep until morning',hold:'Open cargo hold'}
export const localPlayer=p=>p?.travel?shipLocal(p.ship,p.travel):p?.deckhand
export function shipWorkshop(g,q=localPlayer(g.p),f){
 const s=g.p.ship
 const b=shipRoom(s,q)
 if(!b)return false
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
 const b=shipRoom(s,q)
 const piece=b&&ours(s.id,g.p)&&b.furniture.length&&cabinPiece(s,q,b)
 const op=piece?'piece':cabinUse(s,q)
 if(!op)return
 const f=op==='piece'?piece:null,c=cabinOf(s.hull)
 if(op==='piece'&&(!f||!seesPiece(q,f,b.surface?.(f.z)??b.y)))return
 if(f){
  const act=op=>g.report('workshop',{op,base:b.id,id:f.id})
  if(seats.includes(f.kind))return {text:'Sit down',go:()=>s.active?act('sit'):g.sitting.sit({...offset(s,f.x,f.z),top:(b.surface?.(f.z)??b.y)+(f.rise||0)+.49,yaw:s.yaw+Math.PI-f.r*Math.PI/2})}
  if(['bed','cot'].includes(f.kind))return {text:'Sleep until morning',go:()=>act('sleep')}
  if(f.kind==='horn')return {text:'Sound the horn',go:()=>g.sound.play('horn',.9)}
  if(f.kind==='chart')return {text:'Read the chart',go:()=>g.mode==='nav'?g.shipChart():g.openBook('places')}
  if(lockers[f.kind]&&f.goods)return {text:'Open '+furniture[f.kind].name,go:()=>{
   const ref=nearby(g.w,g.p).find(o=>o.fitting?.id===f.id)
   if(!ref)return g.note('Step closer to the locker.')
   if(g.mode==='nav')return g.aside(()=>{g.navPaused=true;g.inventory.open(ref)})
   g.inventory.open(ref)
  }}
 }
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
