import {bronzeHand,poolPoint} from '../shared/stillPool.js'
// Permanent fittings are small enough to aim between. The ray first stops
// against ordinary scenery. No spell can choose the ring behind a wall.
import {siteById,toWorld} from '../shared/sites.js'
import {isNight} from '../shared/talk.js'
import {bearingIce} from '../shared/ice.js'
import {throughCut} from '../shared/spells.js'
import {obscured} from './field.js'
import {spellStop} from './magic.js'
import {lessonCast} from './jobs.js'

const {sin,cos,hypot,max,min,abs,PI}=Math
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const within=(a,b,r)=>abs(a.x-b.x)<r&&abs(a.z-b.z)<r&&dist(a,b)<r
const bank={x:1480,z:5616},nail={x:-20511,z:-7411}
const tower=['inland-light',1.32,-1.55,20.93,.94]
const fixtures={
 watch:[[null,24204,-3290,.25,1.25,0]],
 homeward:[tower],
 unclasp:[['stop-barge-keel',8,29,1.12,1.2,0],['still-pool',-51,-41.62,1.99,.78,0]],
 ember:[tower,['herbarium-camp',4,0,.94,.88],['the-warm-rock',3.2,7.8,.31,1.45],[null,nail.x,nail.z,.76,1.07]],
 hush:[['stop-barge-keel',8,24,.52,1.4,0],['listening-stone',2,3,.56,.77],['stop-stump-organ',4.45,12.6,.71,.89]],
 pin:[['still-pool',-51,-41.62,1.28,.8,0],[null,nail.x,nail.z,.76,.8],['still-pool',8,-7.7,1.34,.55,'floor']],
 run:[['still-pool',10,-7.7,1.34,.55,'floor']],
 breakwater:[[null,bank.x,bank.z,.06,1.91]]
}
function fitting(world,p,key,pos,v,length){
 for(const [id,x,z,h,r,base] of fixtures[key]||[]){
  const s=id&&siteById.get(id),q=s?toWorld(s,x,z):{x,z}
  if(hypot(q.x-pos.x,q.z-pos.z)>length+r||id==='still-pool'&&!p.jobs.done['tide.crossing'])continue
  q.y=(base==='floor'?s.y:base??world.atlas.height(q.x,q.z))+h
  const d=(q.x-pos.x)*v.x+(q.y-pos.y)*v.y+(q.z-pos.z)*v.z
  if(d<0||d>length+r||hypot(q.x-pos.x-d*v.x,q.y-pos.y-d*v.y,q.z-pos.z-d*v.z)>r)continue
  const hit=spellStop(world.marches,pos,q)
  if(!hit||dist(hit,q)<r)return q
 }
}
function field(world,p,key,at,seconds,extra={}){
 const w=world.w.province,t=world.w.time,fields=w.fields??=[]
 if(fields.length>=300)return
 const f={k:'spell',spell:key,by:p.id,id:++w.serial,...at,start:t,land:t,until:t+seconds,...extra}
 fields.push(f)
 return f
}
// Lace a single natural bank to a plate the caster actually made. Short,
// overlapping plates share the lake's normal footing and thaw calculation.
function anchor(world,p,at){
 const chart=world.atlas,w=world.w.province,t=world.w.time
 const sheet=w.fields?.find(f=>f.by===p.id&&f.spell==='frost'&&f.plate&&f.until>t&&within(at,f,f.plate+.24))
 if(!sheet)return bearingIce(chart,at.x,at.z)&&!w.fields?.some(f=>f.plate&&f.until>t&&within(at,f,f.plate+.24))
 if(sheet.laced||throughCut(sheet)||w.fields.length>292)return false
 for(let i=2;i<=6;i++)for(let j=0;j<16;j++){
  const a=j*PI/8,x=sheet.x+i*cos(a),z=sheet.z+i*sin(a),y=chart.height(x,z)
  if(y<0||y>.48)continue
  const path=[]
  for(let n=1;n<i;n++)path.push({x:sheet.x+n*cos(a),z:sheet.z+n*sin(a),y:.075})
  if(path.some(q=>throughCut(q)||Object.values(w.skiffs||{}).some(b=>hypot(b.x-q.x,b.z-q.z)<3)))continue
  sheet.until=t+24;sheet.laced=true
  for(const q of path)field(world,p,'hold',q,24,{plate:1.07})
  return true
 }
 return false
}
export function castWork(world,p,key,pos,v,land,end){
 const t=world.w.time,fix=fitting(world,p,key,pos,v,dist(pos,end))
 const at=fix||end,chart=world.atlas
 const fail=text=>world.msg(text,'',p.id)
 const fields=world.w.province.fields||[]
 if(key==='unclasp'){
  const q=p.travel
  if(q.bound>t){
   q.bound=q.hung=q.struggle=0
   return world.msg('Your hands are free.','rope',p.id)
  }
  const wire=fields.find(f=>f.spell==='run'&&f.until>t&&f.by===p.id&&(within(f,at,1)||within(f.pin,at,1)))
  if(wire){wire.until=t;return}
  if(!fix)return fail('Aim at the binding.')
  if(fix.x===bronzeHand.x&&fix.z===bronzeHand.z){
   if(!p.relief?.last||!p.earthPin||!within(fix,p.earthPin,1.5)||p.jobs.open['tide.plait']?.s!==2)return fail('Ground the ring first.')
   p.relief.open=true
  }else if(p.jobs.open['tide.tender']?.s!==3)return fail('The beds are free.')
  field(world,p,key,at,3)
  return lessonCast(world,p,key,at)
 }
 if(!fix&&!land)return fail('Aim at the ground or a fitting.')
 if(dist(at,pos)<.15)return fail('Step clear of the wall.')
 if(key==='watch'){
  const left=(p.heal?.left||0)+(p.surplus?.until>t?p.surplus.left:0)
  if(!left)return fail('Cast Weak Restoration on yourself first.')
  if(at.y<=0)return fail('Find dry ground.')
  if(!field(world,p,key,at,20,{left}))return
  p.watchUntil=t+20
  delete p.heal;delete p.surplus
 }else if(key==='shore'){
  const o=p.outline
  if(!(o?.until>t)||!o.trace?.length)return fail('Take a shadow with Borrowed Light first.')
  if(at.y>.18||!chart.water(at.x,at.z)||p.travel.wade>.15)return fail('Aim over water from the bank.')
  const s=sin(p.travel.yaw),c=cos(p.travel.yaw)
  const trace=o.trace.map(q=>{
   const x=(q.x-o.x)*c+(q.z-o.z)*s
   const y=o.y<.3?(q.x-o.x)*s-(q.z-o.z)*c:q.y-o.y
   return {x:at.x+x*c,y:at.y+1+y,z:at.z+x*s}
  })
  if(!field(world,p,key,at,20,{trace}))return
 }else if(key==='homeward'){
  const coal=fields.find(f=>f.spell==='ember'&&f.by===p.id&&f.until>t&&within(f,at,2))
  if(!coal)return fail('Bank an ember there first.')
  if(!field(world,p,key,at,2,{to:pos}))return
  coal.until=t
  const span=dist(pos,coal)
  for(const f of fields){
   if(f.k!=='firepot'||f.land>t||f.hearth||f.until<=t)continue
   if(dist(f,coal)+dist(f,pos)<span+.75){f.until=t;break}
  }
 }else if(key==='ember'){
  if(at.y<=0)return fail('Choose a dry footing.')
  const prior=world.w.province.fields?.find(f=>f.spell==='ember'&&f.by===p.id&&f.until>t)
  if(prior)prior.until=t
  if(!field(world,p,key,at,60))return
 }else if(key==='hold'){
  if(at.y>.18||!chart.water(at.x,at.z)||!anchor(world,p,at))return fail('Make fresh ice close to a low bank.')
 }else if(key==='hush'){
  if(p.jobs.open['tide.tender']?.s===1&&hypot(at.x+13600,at.z+2400)<5&&!isNight(t)){
   const bank=toWorld(siteById.get('stop-barge-keel'),8,14)
   bank.y=chart.height(bank.x,bank.z)+1.5
   if(!obscured(world.marches,bank,at))return fail('Screen the gangplank with smoke or come back after dark.')
  }
  p.hushed={...at,hp:p.hp,until:t+12,inside:hypot(p.travel.x-at.x,p.travel.z-at.z)<3.45}
 }else if(key==='pin'){
  if(at.y<=0||!fix&&at.what==='t')return fail('Set the pin on stone.')
  p.earthPin={...at,until:t+25}
 }else if(key==='run'){
  const a=p.earthPin
  if(!(a?.until>t)||dist(a,at)<.8||dist(a,at)>16)return fail('Set an Earth Pin nearby first.')
  const hit=spellStop(world.marches,{...a,y:a.y+.19},{...at,y:at.y+.19})
  if(hit&&dist(hit,at)>.45)return fail('Clear a line between the fittings.')
  if(p.jobs.open['tide.reed']?.s===1&&dist(a,{...poolPoint(8,-7.7),y:siteById.get('still-pool').y+1.34})>.8)
   return fail('Set the pin in the left ring first.')
  if(!field(world,p,key,at,8,{pin:a}))return
  delete p.earthPin
 }else if(key==='breakwater'){
  const wet=fix||at.y<=.2&&chart.water(at.x,at.z)||world.w.province.fields?.some(f=>f.plate&&f.until>t&&within(at,f,f.plate))
  if(!wet)return fail('Aim at water, ice or the wet bank.')
  if(!field(world,p,key,at,6,{yaw:p.travel.yaw}))return
 }else return
 lessonCast(world,p,key,at)
}
export function touchWork(game,p,f,at){
 const who=game.world.active.get(p.id),t=game.w.time
 if(!who)return
 if(f.spell==='fire'&&hypot(at.x-bank.x,at.z-bank.z)<4&&abs(at.y-game.t.height(at.x,at.z))<3){
  f.silk=true
  lessonCast(game.world,who,'fire',at)
 }
 const pin=who.earthPin
 if(f.spell!=='bolt'||!(pin?.until>t)||!within(at,pin,3))return
 const hit=spellStop(game,{...at,y:at.y+.21},{...pin,y:pin.y+.16})
 if(hit&&dist(hit,pin)>.6)return
 delete who.earthPin
 f.arcs=[pin]
 lessonCast(game.world,who,'ground',pin)
}
// Intersect a flying shaft or a sweep with the raised lip, ahead of its
// intended victim. A spent lip can never catch a second blow on this tick.
export function sheltered(game,a,b){
 const t=game.w.time
 for(const f of game.w.fields||[]){
  if(f.spell!=='breakwater'||f.until<=t)continue
  const s=sin(f.yaw),c=cos(f.yaw)
  const side=q=>(q.x-f.x)*c+(q.z-f.z)*s
  const front=q=>(q.x-f.x)*s-(q.z-f.z)*c+.17*side(q)**2
  const u=front(a),v=front(b)
  if(u*v>0||u===v)continue
  const k=u/(u-v),h=a.y+(b.y-a.y)*k-f.y
  if(h<-.13||h>1.94||abs(side(a)+(side(b)-side(a))*k)>1.82)continue
  f.until=t
  game.world.emit({type:'shoreHit',sound:'block',at:{x:f.x,y:f.y+1,z:f.z}})
  return true
 }
 return false
}
export function crossWire(game,e){
 const t=game.w.time
 for(const f of game.w.fields||[]){
  if(f.spell!=='run'||f.until<=t||!e.wild||e.hp<=0)continue
  const a=f.pin,x=f.x-a.x,z=f.z-a.z
  const k=max(0,min(1,((e.x-a.x)*x+(e.z-a.z)*z)/(x*x+z*z||1)))
  const h=a.y+(f.y-a.y)*k-e.y
  if(h<-.32||h>2.2||hypot(a.x+x*k-e.x,a.z+z*k-e.z)>.54)continue
  f.until=t
  e.slow=t+4
  game.world.emit({type:'shoreHit',sound:'bell-ship',at:{x:e.x,y:e.y+1,z:e.z}})
 }
}
