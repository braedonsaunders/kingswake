import {chapter,nearReeds,ends,lesson,ferry} from '../shared/reeds.js'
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
export function claimed(world,h){
 const v=world.w.province
 return v.holds.some(o=>o.owner===h.owner&&v.hearths[o.id]?.reeds)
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
 if(!r||r.step!==a.step||p.down||p.hp<=0||!nearReeds(r,p.travel))return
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
