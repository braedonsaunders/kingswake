import {rank} from './growth.js'
import {shopPoint} from './shops.js'
import {byRoad} from './marches.js'

import {portFinds} from './dives.js'
const diveFor={dues:'crown',seal:'saint',chest:'drift',pearl:'oak'}
export function townSite(step,d,w){
 const [port,kind]=step.site.split('.')
 if(step.local)return {...d.world(...step.local),r:step.r,name:step.label,area:d.port.name}
 const id=diveFor[step.options?.[0]?.need]
 if(id&&!w?.salvage?.[id]){
  const {x,z,label}=portFinds.find(q=>q.id===id)
  return {x,z,r:2,name:label,area:d.port.name,dive:true}
 }
 const shop=d.shops.find(l=>l.shop.kind===kind)
 if(shop){
  if(step.mould!=null){
   const x=(step.mould-2)*1.36,z=shop.d/2+5.65
   const q=shopPoint(shop,x,z),centre=shopPoint(shop,0,z)
   return {...d.world(q.x,q.z),bench:d.world(centre.x,centre.z),y:d.level(centre.x,centre.z),a:shop.a-d.yaw,name:step.label,area:d.port.name,r:1.22}
  }
  const q=shopPoint(shop,0,shop.d/2+.64)
  return {...d.world(q.x,q.z),name:step.label,area:d.port.name,r:2.4}
 }
 const inn=d.lots.find(l=>l.room)
 const at=kind==='road'?byRoad.get('road-'+port):kind==='pier'?d.spawn:kind==='inn'&&inn&&d.world(inn.x,inn.z)
 if(!at)return null
 return {x:at.x,z:at.z,name:step.label,area:d.port.name,r:kind==='road'?12:5,kind:'choose'}
}

export const progressOf=p=>({
 victory:p.ship?.victories||0,logging:p.jobs?.logging||0,mining:p.jobs?.mining||0,
 landed:p.angling?.landed||0,released:p.angling?.released||0
})
const tasks={victory:'Defeat a hostile ship at sea',logging:'Split a fresh trunk',mining:'Mine stone or dig with a spade',landed:'Land a fresh fish',released:'Release a fresh catch'}
const tools={lantern:'lantern',pick:'pick',hammer:'mallet',shovel:'spade'}
export function choiceBlock(w,p,entry,option){
 const {need}=option,site=entry.step.site
 if(site?.endsWith('.road')){
  const camp=w.province.encounters?.['road-'+site.split('.')[0]]
  if(!camp?.cleared&&!camp?.retired)return 'Clear the camp first.'
 }
 if(!need)return ''
 if(need==='sailing'&&rank(p,'sailing')<3)return 'Reach Sailing 3'
 if(need.startsWith('road-')){
  const camp=w.province.encounters?.[need]
  if(!camp?.cleared&&!camp?.retired)return 'Clear '+byRoad.get(need).name
 }
 if(need==='dues'&&!w.salvage?.crown)return 'Dive for the iron strongbox off High-Anchor'
 if(need==='seal'&&!w.salvage?.saint)return 'Lift the pilgrim seal off Sturgeon’s Gate'
 if(need==='chest'&&!w.salvage?.drift)return 'Dive for the shipwright’s chest off Lungehold'
 if(need==='pearl'&&!w.salvage?.oak)return 'Gather the amber pearl off Sylhaven'
 if(need==='stars'&&!p.jobs?.done?.['town-star'])return 'Follow the nine stars to Hammer Point'
 if(tools[need]&&p.tool!==need)return 'Equip your '+tools[need]
 if((need==='climb'||need==='hands')&&p.tool!=='hands')return 'Free both hands'
 if(need==='climb'&&(p.travel?.steps||0)<55)return 'Walk another '+Math.ceil(55-(p.travel?.steps||0))+' m'
 if(need==='record'&&!p.justice?.record)return 'Only for those with a watch record'
 if(need==='hungry'&&p.food>=45)return 'Come back hungry'
 if(tasks[need]&&progressOf(p)[need]<=(entry.record.base?.[need]||0))return tasks[need]
 if(need==='twoFinds'||need==='threeFinds'){
  const n=need==='twoFinds'?2:3,found=Object.keys(w.salvage||{}).length
  if(found<n)return 'Dive for treasure at the buoys · '+found+' / '+n+' recovered'
 }
 return ''
}
