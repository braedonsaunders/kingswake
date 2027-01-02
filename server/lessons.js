import {maxHealth} from '../shared/growth.js'
import {bronzeHand} from '../shared/stillPool.js'
import {castWork} from './tideWork.js'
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
// The kettle and the last rib are smaller than a walking solid. Shorten
// the shot only when its actual trajectory reaches one. A nearer wall,
// creature or the surface of the water still wins in the projectile tick.
export function pinRange(p,pos,v,range,t){
 const pin=p.earthPin
 if(!(pin?.until>t))return range
 const d=(pin.x-pos.x)*v.x+(pin.y-pos.y)*v.y+(pin.z-pos.z)*v.z
 return d>0&&d<range&&gap(ahead(pos,v,d),pin)<.58?d:range
}
export function lightRange(p,pos,v,chart,range){
 const book=p.jobs?.open
 const goal=book?.['tide.linen']?.s===5?['still-pool',4.4,6.6,2.2]:book?.['tide.kettle']?.s===0?['reef-salvagers',3,1,.58]:book?.['tide.thumb']?.s===0?['stop-barge-keel',0,24,.81]:null
 if(!goal)return range
 const [id,x,z,h]=goal,q=toWorld(siteById.get(id),x,z)
 if(hypot(q.x-pos.x,q.z-pos.z)>10)return range
 q.y=(id==='still-pool'?siteById.get(id).y:chart.height(q.x,q.z))+h
 return facing(pos,v,q,.65)?gap(pos,q):range
}
export function grip(world,p,pos,v){
 const last=p.jobs?.open?.['tide.plait']
 if(last&&last.s<4){
  const hand={...bronzeHand}
  if(facing(pos,v,hand,.88)&&gap(pos,hand)<5&&!spellStop(world.marches,pos,hand))return hand
 }
 const site=siteById.get('still-pool')
 const at={...toWorld(site,0,-2.46),y:site.y+1.03}
 if(!p.jobs?.done?.['tide.crossing']||!facing(pos,v,at,1.08)||gap(pos,at)>5)return
 const hit=spellStop(world.marches,pos,at)
 if(!hit||gap(hit,at)<.7)return at
}
function friend(world,p){
 return p?.travel&&p.hp>0&&!p.down&&!p.travel.row&&!p.travel.ride&&!p.travel.swim&&!p.flight&&!world.still.has(p.id)&&!(p.stagger>world.w.time)
}
export function takeWatch(world,p,t){
 if(p.travel&&(p.hp<maxHealth(p)||p.watchUntil>t))for(const f of world.w.province.fields||[]){
  if(f.spell!=='watch'||f.until<=t||f.land+.6>t)continue
  if(gap(f,p.travel)>1.65){if(f.by===p.id)f.away=true;continue}
  if(p.hp>=maxHealth(p)||!friend(world,p))continue
  if(f.by===p.id&&!f.away)continue
  p.heal={rate:Math.max(6,p.heal?.rate||0),left:(p.heal?.left||0)+f.left}
  f.until=t
  break
 }
}
export function tend(world,p){
 const t=world.w.time,r=p.relief
 if(p.wisp?.tucked&&(p.wisp.tucked<=t||p.worn?.cloak!=='cloak'))delete p.wisp.tucked
 if(p.gutter&&(p.gutter.until<=t||p.worn?.shield!==p.gutter.key))delete p.gutter
 if(p.watchUntil<=t)delete p.watchUntil
 if(p.surplus?.until<=t)delete p.surplus
 const turn=p.jobs?.open?.['tide.plait']
 // A shelved job can outlive a grasp. Come back to a live palm.
 if(turn&&turn.s>0&&turn.s<4&&!r?.last){turn.s=0;p.jobs.rev++}
 if(turn?.s===1&&r?.last&&r.until-t<5&&friend(world,p)){
  p.hp=Math.max(1,p.hp-9)
  world.msg('The stone burns. Step back and take Relief again.','fall',p.id)
  openHand(world,p)
  return
 }
 if(p.cold?.until<=t)delete p.cold
 if(p.outline?.until<=t)delete p.outline
 if(p.sounding?.until<=t)delete p.sounding
 if(p.offerHand<=t)delete p.offerHand
 if(p.spell&&Object.hasOwn(spellBook,p.spell)&&!learned(p,p.spell))p.spell='light'
 if(p.earthPin?.until<=t)delete p.earthPin
 if(p.braced&&(p.braced.until<=t||p.worn?.body!==p.braced.key))delete p.braced
 if(p.hushed){
  const h=p.hushed,near=p.travel&&Math.hypot(p.travel.x-h.x,p.travel.z-h.z)<3.45
  if(h.until<=t||p.hp<h.hp||!friend(world,p))delete p.hushed
  else if(h.inside&&!near){
   if(p.jobs?.open?.['tide.here']?.s===1)lessonCast(world,p,'listen',h)
   delete p.hushed
  }
  else if(near)h.inside=true
 }
 if(!r)return
 const o=world.active.get(r.other)
 if(r.until<=t||!friend(world,p)||p.hp<r.hp||
  (r.stone?gap(r.stone,atHand(p.travel))>5:!friend(world,o)||o.relief?.other!==p.id||gap(p.travel,o.travel)>9||spellStop(world.marches,atHand(p.travel),atHand(o.travel))))openHand(world,p)
}
function relief(world,p,pos,v){
 const t=world.w.time,until=t+12,stone=grip(world,p,pos,v)
 if(!friend(world,p)||p.relief)return world.msg('Stand on foot with a free hand for Relief.','',p.id)
 delete p.offerHand
 if(stone){
  p.relief={stone,until,hp:p.hp,last:stone.x===bronzeHand.x&&stone.z===bronzeHand.z}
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
 if(!learned(p,key))return world.msg('Return to the lesson to use this spell.','',p.id)
 if(key==='relief')return relief(world,p,pos,v)
 const chart=world.atlas,t=world.w.time
 const water=v.y<0&&pos.y>0?-pos.y/v.y:Infinity
 const range=spellBook[key].range,end=ahead(pos,v,Math.min(water,range))
 const hit=spellStop(world.marches,pos,end)
 const land=hit||water<=range&&chart.water(end.x,end.z)
 let at=hit||end
 if(key!=='borrow'&&key!=='sound')return castWork(world,p,key,pos,v,land,at)
 if(key==='borrow'){
  const house=siteById.get('still-pool'),shirt={...toWorld(house,-.89,6.6),y:house.y+2.19}
  const pinned=p.jobs.open['tide.wash']?.s===0&&facing(pos,v,shirt,.83)&&gap(pos,shirt)<gap(pos,at)+.85
  if(pinned)at=shirt
  if(!pinned&&!land)return world.msg('Aim at something that can hold a shadow.','',p.id)
  const yaw=p.travel.yaw
  const trace=[]
  if(!pinned){
   // Trace the receiving surface at release. On a moving object its
   // impression stays behind. On a bank the line follows the old slope.
   const flat=at.y<=Math.max(0,chart.height(at.x,at.z))+.2
   for(let i=0;i<=12;i++){
    const a=i*Math.PI/6,r=.61*Math.cos(a),h=.83*Math.sin(a)
    const q={x:at.x+r*Math.cos(yaw),y:at.y+h,z:at.z+r*Math.sin(yaw)}
    if(flat){
     q.x+=h*Math.sin(yaw);q.z-=h*Math.cos(yaw)
     q.y=Math.max(0,chart.height(q.x,q.z))+.055
    }else{
     const end=ahead(q,v,.6)
     Object.assign(q,spellStop(world.marches,ahead(q,v,-.63),end)||q)
     q.x-=v.x*.06;q.z-=v.z*.06
    }
    trace.push(q)
   }
  }
  p.outline={...at,y:at.y+.12,until:t+45,trace}
 }else{
  if(!land||at.y>.18||!chart.water(at.x,at.z))return world.msg('Aim down at open water or ice.','',p.id)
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
