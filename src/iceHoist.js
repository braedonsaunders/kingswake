import * as T from 'three'
import {iceBerth} from '../shared/iceBerth.js'
import {rigs} from '../shared/iceFleet.js'
import {tiers} from '../shared/ladder.js'
import {shop} from './carriages.js'
import {stowedSkiff} from './runnerSkiff.js'
import {towHut} from './iceHut.js'
const iron=0x24252a,oak=0x693a21,rope=0xcbaa76,brass=0xe5b45d
const cache=new Map()
function pack(load,b,key){
 if(cache.has(key))return cache.get(key).clone()
 const root=new T.Group(),r=rigs[load.kind]
 const boat=stowedSkiff(shop,load.tier,load.powder)
 root.add(boat)
 if(load.hut){
  const house=towHut(false,r)
  house.scale.multiply(new T.Vector3(.44,.51,.71))
  house.position.set(0,0,.33)
  root.add(house);boat.position.y=r.core?1.14:.48
 }
 const {box,rod,ring,pipe,finish}=shop(root)
 if(!r.engine){
  const n=load.tier,wood=tiers[n].wood.colour
  for(const s of [-1,1]){
   const x=s*.45
   rod(wood,[x,.87,.12-r.half],[x,.87,r.half-.12],.083,.049)
   rod(s===1?tiers[n].cloth.colour:0xe7c689,[x,1.06,.32-r.half],[x,1.06,r.half-.32],.136,.094)
   for(const d of [-.61,0,.61])ring(rope,x,1.06,d*r.half,.133,.017)
  }
 }
 for(const s of [-1,1]){
  box(oak,s*.47,.07,0,.105,.119,2*r.half)
  for(const z of [-.59*r.half,.59*r.half])pipe(rope,[[s*.49,.08,z],[s*.64,.62,z],[s*.54,1.19,z],[0,1.25,z]],.025)
 }
 finish()
 const bounds=new T.Box3().setFromObject(root,true),size=bounds.getSize(new T.Vector3())
 root.scale.set(b.width/size.x,b.height/size.y,b.length/size.z)
 const center=bounds.getCenter(new T.Vector3())
 root.position.set(-center.x,-bounds.min.y,-center.z).multiply(root.scale)
 const frame=new T.Group();frame.add(root)
 const tie=shop(frame)
 for(const s of [-1,1]){
  const x=b.width*.432
  const z=b.length*s*.27
  tie.pipe(rope,[[-x,.01,z],[-x,b.height*.9,z],[0,b.height+.02,z],[x,b.height*.9,z],[x,.01,z]],.033)
  tie.box(brass,x,b.height*.36,z,.075,.126,.094)
 }
 tie.finish();frame.traverse(o=>{if(o.geometry)o.geometry.userData.shared=true});cache.set(key,frame)
 return frame.clone()
}
// Pin the yard to an actual post. The two slings lift clear of the rail
// before swinging out, and only then pay out the fall onto the ice.
export function tackle(parent,hull){
 let current,frame,cargo,fall,jib,stay,b
 function link(group,color,r){
  const o=new T.Group(),a=shop(o)
  a.rod(color,[0,0,0],[0,1,0],r);a.finish();group.add(o)
  const d=new T.Vector3(),up=new T.Vector3(0,1,0)
  return (x,y,z,X,Y,Z)=>{
   o.position.set(x,y,z);d.set(X-x,Y-y,Z-z)
   o.scale.y=d.length();o.quaternion.setFromUnitVectors(up,d.normalize())
  }
 }
 return (s,d)=>{
  const load=s.iceLoad
  if(!load||d>220){
   if(frame)frame.visible=false
   return
  }
  const key=[hull,load.tier,load.side,+load.hut,+!!load.powder].join('/')
  if(current!==key){
   if(frame){
    frame.removeFromParent();cargo.removeFromParent()
    frame.traverse(o=>o.geometry?.dispose())
   }
   current=key;b=iceBerth(hull,load.kind,load.side)
   frame=new T.Group();frame.name='Ice tackle';parent.add(frame)
   cargo=pack(load,b,key);frame.add(cargo)
   const {rod,box,ring,finish}=shop(frame)
   if(b.head<b.top+.64){
    rod(iron,[0,b.head-.62,b.post],[0,b.top+.72,b.post],.127,.083)
    for(const h of [b.head-.54,b.head-.21,b.top+.62])ring(brass,0,h,b.post,.138,.029,2)
   }
   for(const k of [-1,1]){
    const z=b.z+k*b.length*.27
    rod(iron,[0,b.y-.23,b.post],[b.x,b.y-.09,z],.081)
    rod(oak,[0,b.y+.9,b.post],[b.x,b.y-.09,z],.057)
    box(oak,b.x,b.y-.067,z,b.width+.1,.13,.162)
    ring(brass,0,b.y+.1*k,b.post,.34,.044,2)
   }
   finish()
   fall=link(frame,rope,.033);jib=link(frame,oak,.094);stay=link(frame,iron,.031)
  }
  frame.visible=true
  const m=load.motion,t=m?(m.down?m.progress:1-m.progress):0
  const rise=Math.min(1,t*5),pay=Math.max(0,(t-.71)/.29)
  const k=Math.max(0,Math.min(1,(t-.2)/.51)),a=k*k*(3-2*k)
  const x=b.x+((m?.x??b.x)-b.x)*a,z=b.z+((m?.z??b.z)-b.z)*a
  const y=b.y+.63*rise-(b.y+.55)*pay
  cargo.position.set(x,y,z)
  jib(0,b.top-.92,b.post,x,b.top,z)
  stay(0,b.top+.63,b.post,x,b.top,z)
  fall(x,b.top,z,x,y+b.height,z)
 }
}
