import {siteById,toWorld} from '../shared/sites.js'
import {bearingIce} from '../shared/ice.js'
import {learned,spellBook} from '../shared/spells.js'
import {openHand} from './stitches.js'
import {lessonCast} from './jobs.js'
import {spellStop} from './magic.js'

const {hypot}=Math
const atHand=q=>({x:q.x,y:q.y+1.24,z:q.z})
const gap=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const ahead=(p,v,n)=>({x:p.x+n*v.x,y:p.y+n*v.y,z:p.z+n*v.z})
function facing(pos,v,o,r){
 const d=(o.x-pos.x)*v.x+(o.y-pos.y)*v.y+(o.z-pos.z)*v.z
 return d>0&&d<10&&gap(ahead(pos,v,d),o)<r
}
export function grip(world,p,pos,v){
 const site=siteById.get('still-pool')
 const at={...toWorld(site,0,-2.46),y:site.y+1.03}
 if(!p.jobs?.done?.['tide.crossing']||!facing(pos,v,at,1.08)||gap(pos,at)>5)return
 const hit=spellStop(world.marches,pos,at)
 if(!hit||gap(hit,at)<.7)return at
}
function friend(world,p){
 return p?.travel&&p.hp>0&&!p.down&&!p.travel.row&&!p.travel.ride&&!p.travel.swim&&!p.flight&&!world.still.has(p.id)&&!(p.stagger>world.w.time)
}
export function tend(world,p){
 const t=world.w.time,r=p.relief
 if(p.wisp?.tucked&&(p.wisp.tucked<=t||p.worn?.cloak!=='cloak'))delete p.wisp.tucked
 if(p.cold?.until<=t)delete p.cold
 if(p.outline?.until<=t)delete p.outline
 if(p.sounding?.until<=t)delete p.sounding
 if(p.offerHand<=t)delete p.offerHand
 if(p.spell&&Object.hasOwn(spellBook,p.spell)&&!learned(p,p.spell))p.spell='light'
 if(!r)return
 const o=world.active.get(r.other)
 if(r.until<=t||!friend(world,p)||p.hp<r.hp||
  (r.stone?gap(r.stone,atHand(p.travel))>5:!friend(world,o)||o.relief?.other!==p.id||gap(p.travel,o.travel)>9||spellStop(world.marches,atHand(p.travel),atHand(o.travel))))openHand(world,p)
}
function relief(world,p,pos,v){
 const t=world.w.time,until=t+12,stone=grip(world,p,pos,v)
 if(!friend(world,p)||p.relief)return
 delete p.offerHand
 if(stone){
  p.relief={stone,until,hp:p.hp}
  lessonCast(world,p,'relief',stone)
  return
 }
 if(p.jobs?.done?.['tide.stop']){
  for(const o of world.active.values()){
   if(o===p||!friend(world,o)||o.relief||!(o.offerHand>t)||gap(p.travel,o.travel)>9)continue
   const hand=atHand(o.travel)
   if(!facing(pos,v,hand,.88)||spellStop(world.marches,pos,hand))continue
   delete o.offerHand
   p.relief={other:o.id,until,carry:true,hp:p.hp}
   o.relief={other:p.id,until,hp:o.hp}
   for(const a of [p,o])world.msg('Relief · Open your hand on the wheel to stop.','page',a.id)
   return
  }
 }
 world.msg('Aim at an offered hand or the open grip.','',p.id)
}
// Stop at the first wall, lake surface or patch of ground. A borrowed
// outline stays there, even after the thing in front of it has moved.
export function form(world,p,key,pos,v){
 if(!learned(p,key))return
 if(key==='relief')return relief(world,p,pos,v)
 const chart=world.atlas,t=world.w.time
 let at=pos
 for(let i=1;i<=spellBook[key].range*4;i++){
  const q=ahead(pos,v,i*.25),hit=spellStop(world.marches,at,q)
  at=hit||q
  if(hit||at.y<=Math.max(0,chart.height(at.x,at.z)))break
 }
 if(key==='borrow'){
  const house=siteById.get('still-pool'),shirt={...toWorld(house,-.89,6.6),y:house.y+2.19}
  if(p.jobs.open['tide.wash']?.s===0&&facing(pos,v,shirt,.83)&&gap(pos,shirt)<gap(pos,at)+.85)at=shirt
  p.outline={...at,y:at.y+.12,until:t+45,yaw:p.travel.yaw}
 }else{
  if(at.y>.18||!chart.water(at.x,at.z))return world.msg('Aim down at open water or ice.','',p.id)
  const depth=-chart.height(at.x,at.z)
  let shelf
  for(let i=1;i<25&&!shelf;i++)for(let j=0;j<16;j++){
   const q={x:at.x+i*Math.sin(j*Math.PI/8),z:at.z+i*Math.cos(j*Math.PI/8)}
   q.y=chart.height(q.x,q.z)
   if(q.y>=-.38&&q.y<.7){shelf=q;break}
  }
  p.sounding={...at,y:0,depth,shelf,until:t+15}
  world.msg((bearingIce(chart,at.x,at.z)?'Under ice · ':'')+depth.toFixed(1)+' m down'+(shelf?' · Shelf '+Math.ceil(hypot(at.x-shelf.x,at.z-shelf.z))+' m':' · No shelf near'),'page',p.id)
 }
 lessonCast(world,p,key,at)
}
