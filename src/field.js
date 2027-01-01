import * as T from 'three'
import {weaponHand} from './armsHands.js'
import {throwVelocity,trapSite,isThrown,trap} from '../shared/weapons.js'
import {arc,gravity} from '../shared/combat.js'
import {distance} from '../shared/rules.js'
import {SMOKE,GLOW} from './vapour.js'

export function fieldView(scene,game,puff){
 const objects=new Map(),forward=new T.Vector3(0,0,-1),dir=new T.Vector3()
 const dots=new T.InstancedMesh(new T.SphereGeometry(.031,6,4),new T.MeshBasicMaterial({color:0xffdea9}),24)
 dots.frustumCulled=false;dots.visible=false;scene.add(dots)
 const mat=new T.Matrix4(),ghost=new T.MeshBasicMaterial({color:0xffda90,opacity:.41,transparent:true,depthWrite:false})
 let preview
 function aim(p){
  const k=p.tool,show=!p.deck&&!p.row&&!game.swim&&game.mode==='play'&&!game.quick?.active&&
    (isThrown(k)&&p.goods[k]>0||k==='spear'&&p.guard)
  dots.visible=false
  if(preview&&(!show||preview.name!==k)){scene.remove(preview);preview=null}
  if(!show)return
  if(trap(k)){
   if(!preview){
    preview=weaponHand(k)
    // A glow distinguishes the placement guide from the working trap.
    preview.traverse(o=>{if(o.isMesh){o.castShadow=false;o.material=ghost}})
    scene.add(preview)
   }
   const {x,z}=trapSite(p),y=game.t.height(x,z)
   preview.visible=y>.02&&Math.abs(y-p.y)<1.45
   preview.position.set(x,y+.025,z);preview.rotation.y=-p.yaw
   return
  }
  dots.visible=true;dots.count=0
  const v=throwVelocity(k,p.yaw,p.pitch),origin={x:p.x,y:p.y+1.48,z:p.z}
  for(let i=1;i<=24;i++){
   const {x,y,z}=arc(origin,v,i*.07)
   if(y<game.t.height(x,z))break
   dots.setMatrixAt(dots.count++,mat.makeTranslation(x,y,z))
  }
  dots.instanceMatrix.needsUpdate=true
 }
 return dt=>{
  const {w,p}=game
  aim(p)
  for(const o of objects.values())o.visible=false
  for(const f of w.fields||[]){
   if(f.spell||distance(p,f)>68)continue
   if(f.k==='borrowedstep'){
    if(f.until>w.time&&Math.random()<dt*17){
     const a=game.clock*12,u=Math.sin(a)*(f.row?1.85:.17),v=Math.cos(a)*(f.row?.56:.14)
     const x=Math.sin(f.yaw),z=-Math.cos(f.yaw)
     puff(SMOKE,f.x+x*u+z*v,f.row?.36:f.y+.76+.57*Math.sin(a*.29),f.z+z*u-x*v,
      [-x*.28,.37,-z*.28],[.009,.007,.017],f.row?.51:.32,.69,{alpha:.41,grow:1.73,drag:.86})
    }
    continue
   }
   const flying=f.land>w.time&&f.from,smoke=f.k==='smokepot',fire=f.k==='firepot'
   if(!flying&&(smoke||fire)){
    if(w.time>=f.until)continue
    const wave=f.id*3+game.clock*10
    if(Math.random()<dt*19){
     const dx=Math.sin(wave),dz=Math.cos(wave)
     if(f.mist){
      const radius=f.mist*Math.sqrt(Math.random())
      puff(SMOKE,f.x+dx*radius,f.y+.62,f.z+dz*radius,[.32,.08,dz*.18],[.63,.69,.68],3.65,6.2,{alpha:.47,grow:1.24,drag:.66})
     }else if(smoke)puff(SMOKE,f.x+dx*1.5,f.y+.76,f.z+dz*1.5,[dx,1.3,dz],[.49,.5,.47],3.7,1.86,{alpha:.86,grow:1.8,drag:.55})
     else{
      puff(GLOW,f.x+dx*1.3,f.y+.18,f.z+dz*1.3,[0,1.9,0],[2,.48,.06],1,.52,{grow:.17})
      puff(SMOKE,f.x+dx,f.y+.63,f.z+dz,[0,2.8,0],[.19,.17,.16],.68,1.4,{alpha:.4})
     }
    }
    continue
   }
   let o=objects.get(f.id)
   if(!o){o=weaponHand(f.k);objects.set(f.id,o);scene.add(o)}
   o.visible=true
   if(flying){
    const t=Math.max(0,w.time-f.start)
    o.position.copy(arc(f.from,f.v,t));dir.copy(f.v);dir.y-=gravity*t
    o.quaternion.setFromUnitVectors(forward,dir.normalize())
    if(f.k!=='spear')o.rotateX(t*17)
   }else{
    const stake=f.k==='spear',blade=f.k==='throwknife'
    o.position.set(f.x,f.y+(stake?.89:blade?.21:trap(f.k)?.02:.06),f.z)
    o.rotation.set(stake?-1.15:blade?-1.32:0,-(f.yaw||0),0,'YXZ')
    if(f.k==='grenade'||f.catch||((stake||blade)&&p.id===f.by&&distance(f,p)<12)){
     if(Math.random()<dt*6)puff(GLOW,f.x,o.position.y+.24,f.z,[0,.33,0],[1,.69,.24],.34,.34,{alpha:.77,grow:.24})
    }
   }
  }
  for(const [id,o] of objects)if(!o.visible){scene.remove(o);objects.delete(id)}
 }
}
