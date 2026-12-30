// Damage to scenery is cosmetic. The server sends the origin and bearing of
// an accepted stroke. Never use a client's picked mesh to award damage.
import * as T from 'three'
const glass=/pane|glass|stained/i,stone=/brick|stone|marble|pave|slate|iron/i
const ray=new T.Raycaster(),inv=new T.Matrix4(),local=new T.Ray(),sphere=new T.Sphere(),tmp=new T.Vector3()
const chip=new T.BoxGeometry(.024,.02,.11),wood=new T.MeshStandardMaterial({color:0xd19858}),pane=new T.MeshStandardMaterial({color:0xaceaff,metalness:.5}),grit=new T.MeshStandardMaterial({color:0x999388})
export function impacts(scene,g){
 const live=[],gone=new Map()
 function burst(point,material){
  while(live.length>=68)live.shift().o.removeFromParent()
  const n=material===pane?16:9
  for(let i=0;i<n;i++){
   const o=new T.Mesh(chip,material)
   o.position.copy(point);o.scale.set(.5+Math.random(),material===pane?.5:1,.34+Math.random());scene.add(o)
   const a=i*2.4
   live.push({o,t:0,x:Math.sin(a)*(1+i%3),y:1+Math.random()*2,z:Math.cos(a)*(1+i%3)})
  }
 }
 function strike(m){
  const {at,yaw,pitch,reach}=m,q=g.walker
  if(!q||Math.hypot(at.x-q.x,at.z-q.z)>reach+48)return 0
  ray.ray.origin.copy(at)
  ray.ray.direction.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))
  ray.near=.26;ray.far=reach
  let best=null
  const hit=(p,name,o,i)=>{
   const d=ray.ray.origin.distanceTo(p)
   if(d>ray.near&&d<ray.far){ray.far=d;best={p:p.clone(),name,o,i}}
  }
  const visit=o=>{
   if(!o.isMesh)return
   if(o.isGoods&&o.balls){
    local.copy(ray.ray).applyMatrix4(inv.copy(o.matrixWorld).invert())
    if(!local.intersectsSphere(o.boundingSphere))return
    for(let i=0;i<o.lods.length;i++){
     if(o.broken?.has(i))continue
     sphere.center.fromArray(o.balls,4*i);sphere.radius=o.balls[4*i+3]*.73
     if(sphere.radius<.06||!local.intersectSphere(sphere,tmp))continue
     hit(tmp.applyMatrix4(o.matrixWorld),o.names[i],o,i)
    }
   }else if(!o.isSkinnedMesh&&!o.isInstancedMesh&&!o.isBatchedMesh&&/^Port · (pane|glass|stained|brick|wood|oak|bark|lime|slate|iron|stone|marble|pave)/.test(o.material?.name)){
    const h=ray.intersectObject(o,false)[0]
    if(h)hit(h.point,o.material.name,o,h.faceIndex)
   }
  }
  scene.traverseVisible(visit)
  g.towns?.pick?.(visit)
  g.sites?.pick?.(visit)
  if(g.dogs?.startle(ray.ray,ray.far))return 0
  if(!best)return 0
  const {p,name,o,i}=best,isGlass=glass.test(name),hard=stone.test(name)
  burst(p,isGlass?pane:hard?grit:wood)
  g.sound.emit(isGlass?'shatter':hard?'thump':'splinter',{at:p,v:.85})
  if(o.isGoods&&/barrel|keg|jug|mug|bottle|urn|bucket/.test(name)){
   o.stageGoods?.item(i,false)
   o.broken??=new Map();o.broken.set(i,g.clock+150);gone.set(o,g.clock+150)
  }else if(isGlass&&o.geometry.index&&!o.geometry.userData.shared){
   // Paired triangles of this pane only. Rebuild when the district unloads.
   const index=o.geometry.index,a=6*Math.floor(i/2)
   for(let j=a+1;j<Math.min(a+6,index.count);j++)index.setX(j,index.getX(a))
   index.needsUpdate=true
   g.towns?.changed?.(o.geometry)
  }
  return ray.far
 }
 function update(dt){
  for(const [o,end] of gone){
   for(const [i,t] of o.broken)if(g.clock>=end||t<g.clock||!o.parent&&!o.stageGoods){
    o.stageGoods?.item(i,true)
    o.broken.delete(i)
   }
   if(!o.broken.size)gone.delete(o)
  }
  for(let i=live.length-1;i>=0;i--){
   const s=live[i],o=s.o
   s.t+=dt
   if(s.t>.53){live.splice(i,1);o.removeFromParent();continue}
   o.position.x+=s.x*dt;o.position.y+=(s.y-=dt*9.81)*dt;o.position.z+=s.z*dt
   o.rotation.set(s.t*12,s.t*9,s.t*13)
  }
 }
 return {strike,update}
}
