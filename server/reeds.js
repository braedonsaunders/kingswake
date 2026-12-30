import {vehicle,fitsOnLand,travelSeat} from '../shared/transport.js'
import {loadedTrunk} from '../shared/trunks.js'
import {roadThreat} from '../shared/marches.js'
import {pay,give} from './goods.js'
import {holdTool} from '../shared/kit.js'
import {chapter,nearReeds,ends,lesson,ferry,connection,ponyReturn,bond,hire,freight} from '../shared/reeds.js'
import {district} from '../shared/streets.js'
import {siteById,toWorld} from '../shared/sites.js'
import {reserveAt} from '../shared/reserves.js'
import {nearest,offset} from '../shared/navy.js'

// Leave the regular landing clear. Both ends of the boat need water
// and somebody on the bank must be able to reach over the gunwale.
function moor(chart,h,way){
 const land=way?.shore||h
 for(let d=3;d<=85;d+=2)for(let i=0;i<32;i++){
  const a=i*Math.PI/16,b={...offset({...land,yaw:a},0,-d),yaw:a+Math.PI/2}
  if(chart.height(b.x,b.z)>-.45||reserveAt(b.x,b.z))continue
  if(way?.p?.length&&Math.hypot(b.x-way.p.at(-2),b.z-way.p.at(-1))<6)continue
  const wet=k=>{const p=offset(b,0,k);return chart.height(p.x,p.z)<-.25&&!reserveAt(p.x,p.z)}
  if(!wet(2)||!wet(-2))continue
  for(let j=0;j<12;j++){
   const p=offset({...b,yaw:j*Math.PI/6},0,-3.8)
   if(chart.height(p.x,p.z)>.05&&!reserveAt(p.x,p.z))return b
  }
 }
}
// A second town can hear a different argument. There was only one boat.
export function claimed(world,h,offers=false){
 const v=world.w.province
 return v.holds.some(o=>o.owner===h.owner&&(v.hearths[o.id]?.reeds||offers&&v.hearths[o.id]?.matter?.id==='wreck'))
}
export function startReeds(world,c,choice){
 const {h,d}=c,chart=world.atlas,port=nearest(h,chart.ports||[])
 if(!port||claimed(world,h))return
 const boat=moor(chart,h,c.row())
 if(!boat)return
 const {x,z}=district(chart,port).spawn
 d.reeds={step:0,choice,boat:{...boat,name:'The boat in the reeds',reach:6},quay:{x,z,name:port.name+' pier',reach:8},
  school:{...toWorld(siteById.get('miss-pells-school'),-2,-.4),name:'Miss Pell’s School'},
  hives:{...toWorld(siteById.get('the-tuned-hives'),7.2,10.5),name:'The beekeeper’s bench'},
  fire:{x:h.x,z:h.z,name:'The town fire'}}
 return true
}
export function advanceReeds(world,c,p,a){
 const {d}=c,r=d.reeds,now=world.w.time
 if(!r||r.step!==a.step||p.down||p.hp<=0)return
 if(a.freight){
  const b=freight(r,world.atlas),q=p.travel
  if(!b||!q||q.swim||q.deck||q.aboard||Math.hypot(b.x-q.x,b.z-q.z)>=6)return
  r.bill=true
  r.text='One school boat, paid through. One pair of oars. One passenger, a small dog. The dog has signed for all three.'
  return {title:'Thornweir freight book',text:r.text}
 }
 if(!nearReeds(r,p.travel))return
 const {title}=chapter(r)
 if(r.step===5){
  if(a.end!==0&&a.end!==1)return
  r.end=a.end;r.step++;r.visits=0
  return {title,text:ends[a.end].text}
 }
 const text=[
  'Seven little cuts in the wood. Under the seat, a brass check for one passenger. '+r.quay.name+'.',
  'No. 7. Claire Roy, scholar. A. Roy, ferryman. Fare each way, one letter of the alphabet. The last entry is P.',
  'Anselme made the boat for his daughter. She taught him on the way to school. Then she went to Ottawa. He draws a Q on the rubbing and asks you to fetch her reply.',
  'A letter for the ferryman, in a wrapper that smells of honey. On the outside, a drawing of the plate. It has writing on both sides.',
  'On the back, in a very small hand, “Claire Roy, proprietor.” Inside the letter, one large Q. The tail runs clean off the paper.'
 ][r.step]
 r.step++
 r.text=text
 if(r.step===1)r.raised=now
 return {title,text}
}
export function eveningReeds(d){
 const r=d.reeds
 if(r?.end==null)return
 const line=(r.end?ferry:lesson)[r.visits]
 if(line)r.visits++
 return line
}

// The school pays the difference on an ordinary saddle horse. The
// deposit is exactly what a livery pays, wherever she is handed in.
export function schoolHorse(world,c,p,op){
 const {w,atlas}=world,r=c.d.reeds,q=p.travel,land=w.province
 if(!r||!q||q.ride||q.swim||q.deck||q.row||q.aboard||q.rung||q.gang||p.flight||p.soar||p.down||p.hp<=0||p.doing||roadThreat(w,q))return
 const tell=(text,sound='')=>world.msg(text,sound,p.id)
 if(op==='return-pony'){
  const v=land.vehicles?.[r.pony],who=ponyReturn(r,atlas,q)
  if(!v||v.owner!==p.id||!who||Math.hypot(v.x-q.x,v.z-q.z)>8)return
  if([...world.active.values()].some(o=>o.travel?.ride===v.id))return tell('Wait until the saddle is empty.')
  if(loadedTrunk(land,v))return tell('Empty the saddlebags first.')
  if(!give(p,{gold:bond}))return
  delete land.vehicles[v.id]
  if(land.trunks)delete land.trunks[v.id]
  delete r.pony
  tell(who+' takes the reins.  +'+bond+' crowns','coin')
  return true
 }
 const gate=connection(r,atlas)
 if(!gate||Math.hypot(q.x-gate.x,q.z-gate.z)>4||Math.abs(q.y-gate.y)>2)return
 if(p.gold<hire+bond)return tell('Bring '+(hire+bond)+' crowns. The beekeeper gives back '+bond+'.')
 const D=district(atlas,atlas.ports.find(o=>o.id==='thorn'))
 for(const x of [-2,2,-1,1,0]){
  const v=vehicle(w.serial+1,'horse',p.id,{...gate,...D.world(x,3)})
  if(!fitsOnLand(atlas,land,v,v,true)||[...world.active.values()].some(o=>o!==p&&o.travel&&Math.hypot(o.travel.x-v.x,o.travel.z-v.z)<1.8))continue
  if(!pay(p,{gold:hire+bond}))return
  v.name='Sorrel';v.cost=hire+bond;v.schoolHorse=true
  r.pony=++w.serial
  land.vehicles??={}
  land.vehicles[v.id]=v
  holdTool(p,'hands');p.guard=p.aim=false;p.travel=travelSeat(v)
  world.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:false})
  world.emit({type:'hold',id:c.h.id,op:'saddled',only:p.id})
  tell('Sorrel walks in town. The school is '+(Math.hypot(gate.x-r.school.x,gate.z-r.school.z)/1000).toFixed(1)+' km away. Return her here or at the hives for '+bond+' crowns.','coin')
  return true
 }
 tell('There is no room by the gate. Wait for the road to clear.')
}
