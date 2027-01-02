// Field marks, feeding and drying behaviour from the Cornell Lab.
// https://www.allaboutbirds.org/guide/Double-crested_Cormorant/lifehistory
// https://www.allaboutbirds.org/guide/Osprey/lifehistory
import {beastScale} from '../shared/hunt.js'
import * as T from 'three'
import {animalRig} from './beasts.js'
import {Mason} from './portsMason.js'
import {birdPath} from '../shared/fishingBirds.js'
export {nest,birdPath} from '../shared/fishingBirds.js'
const {sin,PI}=Math
let plain
export function fisher(palette,hunter){
 // The path uses positive Z. Turn the skin inside the path's carrier.
 const group=new T.Group(),rig=animalRig(hunter?'osprey':'cormorant')
 const {bones,mesh,p}=rig
 group.name=hunter?'Osprey':'Cormorant'
 rig.group.rotation.y=PI
 group.add(rig.group)
 let fish
 if(hunter){
  const m=new Mason()
  m.put('trout',0,-.235,.038,PI/2,.84)
  fish=m.finish(palette||{plain:plain??=new T.MeshStandardMaterial({vertexColors:true})})
  group.add(fish)
 }
 return {group,bones,mesh,dispose(){
  mesh.skeleton.dispose()
  fish?.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose()})
 },update(t,height,d=0){
  const s=birdPath(hunter,t,height)
  mesh.geometry=p.levels[d<14?0:d<49?1:2];mesh.visible=p.ready
  group.rotation.set(-s.pitch,s.yaw,hunter?.17*sin(t*.52):0,'YXZ')
  bones.head.rotation.set(-(hunter?.51:.12)-.14*sin(t*1.9),.25*sin(t*1.3),0)
  if(fish)fish.visible=s.fish
  for(const side of ['+','-']){
   const f=side==='+'?1:-1,wing=bones['wing'+side]
   const flap=s.beat*(.72*sin(t*14)+.13)
   wing.rotation.set(hunter?0:-.65*(1-s.beat),f*s.fold*1.49,-f*(flap+.08+.06*sin(t*1.1+f)),'YZX')
   wing.scale.x=1-.65*s.fold
  }
 }}
}
export function makeFisher(near,{palette,g}){
 const h=near.kind==='osprey',b=fisher(palette,h),group=new T.Group()
 if(!near.post&&!h){
  const rock=new Mason()
  rock.round('stone',0x7f7770,0,-.85,0,.83,.85,.26,7)
  rock.round('stone',0x605d5c,.52,-.7,.2,.59,.48,.27,6)
  const m=rock.finish(palette);m.position.set(near.x,near.y,near.z);group.add(m)
 }
 b.group.shotId=near.id+'/0';b.group.shotAs={kind:near.kind,scale:beastScale(near,0)}
 group.add(b.group)
 let last
 return {group,dispose(){b.group.removeFromParent();b.dispose();group.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose()})},
  tend(at,foe,gap,shy,t,dt,eye){
   const d=Math.hypot(at.x-eye.x,at.z-eye.z)
   b.update(t,near.y+.225,d);b.group.rotation.y+=near.yaw
   b.group.position.set(at.x,at.y+.12,at.z)
   if(last!=null&&t>last&&t-last<.4){
    const passed=u=>t%(h?36:47)>=u&&t%(h?36:47)<u+t-last
    if(passed(h?10.16:36.65)||!h&&passed(41)){
     g.ripple?.(at.x,at.z,h?1.6:.74);g.sound?.near('splash',at,eye,.47)
    }
    if(passed(h?10.8:33.4))g.sound?.near('wings',at,eye,.62)
   }
   last=t
   return {...at,d,hidden:at.y<-.4}
  }}
}
