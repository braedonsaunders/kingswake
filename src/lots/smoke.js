import {inferno} from '../flames.js'
import {lotWorld} from '../../shared/lotPlan.js'

// One pool of the harbour's wind-driven woodsmoke for all distant
// stacks. Street-level fires belong to the individual house kits.
export function woodsmoke(root,profile){
 const stacks=new Map(),limit=256
 let mesh,dirty=false,x=Infinity,z=Infinity
 function change(view,sign){
  if(view.level==='shell')return
  for(const row of view.rows){
   const {lot,y}=row
   if(lot.seed%23!==0&&!(lot.kind==='smithy'&&lot.seed%3===1))continue
   if(sign<0){
    if(stacks.delete(row))dirty=true
    continue
   }
   const c=profile(lot).chimney
   if(!c)continue
   stacks.set(row,{...lotWorld(lot,c.x,c.z),y:y+c.y,w:lot.kind==='smithy'?.88:.54,phase:(lot.seed%79)/79})
   dirty=true
  }
 }
 function update(eye){
  if(!dirty&&Math.abs(x-eye.x)<60&&Math.abs(z-eye.z)<60)return
  x=eye.x;z=eye.z;dirty=false
  const near=[]
  for(const c of stacks.values()){
   c.d=(x-c.x)**2+(z-c.z)**2
   if(c.d<1250**2)near.push(c)
  }
  if(!near.length){if(mesh)mesh.visible=false;return}
  if(near.length>limit){near.sort((a,b)=>a.d-b.d);near.length=limit}
  if(!mesh){
   mesh=inferno(Array.from({length:limit},(_,i)=>{
    const c=near[i%near.length]
    return ['smoke',c.x,c.y,c.z,c.w,0]
   }),'ward stacks')
   mesh.material.uniforms.power.value=1
   mesh.frustumCulled=false
   root.add(mesh)
  }
  const g=mesh.geometry,{site,habit}=g.attributes,n=site.count/limit
  let j=0
  for(const c of near)for(let i=0;i<n;i++,j++){
   site.setXYZW(j,c.x,c.y,c.z,c.w)
   habit.setY(j,c.phase)
  }
  g.instanceCount=j;mesh.visible=true
  site.needsUpdate=habit.needsUpdate=true
 }
 function dispose(){stacks.clear();mesh?.removeFromParent();mesh?.geometry.dispose()}
 return {update,change,dispose}
}
