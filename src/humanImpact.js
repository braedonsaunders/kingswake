// Take the pose from the last picture, before the crowd returns a coat
// to the pool or a driver leaves the seat. Only a hit needs this lookup.
import {Matrix4,Vector3} from 'three'

function find(scene,id){
 // Somebody drawn one at a time may have been put away earlier in this same
 // frame, because the lake already counts them out. They still stand as they fell.
 return seek(scene,id,'traverseVisible')||seek(scene,id,'traverse')
}
function seek(scene,id,walk){
 let live,crowd
 scene[walk](o=>{
  if(o.shotId===id&&o.shotBones&&!o.shotBones.fu1)live=o
  if(o.shotCrowd)for(let i=0;i<o.count;i++)if(o.shotIds[i]===id){
   const matrix=new Matrix4()
   o.getMatrixAt(i,matrix)
   crowd={mesh:o,i,person:o.shotPeople[i],matrix:matrix.premultiply(o.matrixWorld)}
   break
  }
 })
 return live?{live,matrix:live.matrixWorld}:crowd
}

const hits=new WeakMap()
export function hitPerson(scene,m,now,traffic){
 if(!m.wound?.ball||m.enemy==null||m.beast)return
 const seen=find(scene,m.enemy)
 if(!seen)return
 const {live,person,matrix}=seen,hit={...m.wound,at:0}
 const wagon=traffic?.find(v=>v.id===m.enemy||'road.'+v.id===live?.populationKey)
 const speed=wagon?.v||0
 let book=hits.get(scene)
 if(!book)hits.set(scene,book=new Map())
 book.set(m.enemy,{at:now,last:now,live,hit,x:matrix.elements[12],z:matrix.elements[14],
  vx:speed*Math.sin(wagon?.yaw||0),vz:-speed*Math.cos(wagon?.yaw||0)})
 if(person)person.shot={...hit,time:now}
}

// Keep the last stride. A boat already carries its passengers along.
export function strideAtHit(scene,now){
 const book=hits.get(scene)
 if(!book?.size)return
 for(const [id,h] of book){
  if(h.rest&&h.live.shotId===id)for(const [bone,pos,q] of h.rest){
   bone.position.copy(pos);bone.quaternion.copy(q)
  }
  if(now-h.at>1){book.delete(id);continue}
  if(h.live?.shotId!==id||now<=h.last)continue
  const e=h.live.matrixWorld.elements,dt=now-h.last
  const vx=(e[12]-h.x)/dt,vz=(e[14]-h.z)/dt
  if(Math.hypot(vx,vz)<22&&(now-h.at>.04||vx||vz)){h.vx=vx;h.vz=vz}
  h.x=e[12];h.z=e[14];h.last=now
 }
}

export function finishHits(scene,now){
 const book=hits.get(scene)
 if(!book?.size)return
 for(const [id,h] of book){
  const o=h.live
  if(!o?.takeShot||o.shotId!==id||!o.visible)continue
  const hit=h.hit,s=hit.side
  h.rest??=['hips','chest','head',...hit.part==='arm'?['arm'+s,'elbow'+s]:hit.part==='leg'?['thigh'+s,'calf'+s,'foot'+s]:[]].map(name=>{
   const b=o.shotBones[name]
   return [b,b.position.clone(),b.quaternion.clone()]
  })
  for(const [b,p,q] of h.rest){p.copy(b.position);q.copy(b.quaternion)}
  const e=o.matrixWorld.elements
  o.takeShot(hit,Math.max(.008,now-h.at),Math.atan2(e[8],e[10]))
 }
}

// Everything about somebody as they stand: their clothes, hat, size and joints.
// It is all copied, because the renderers may take this figure away, or give it
// to somebody else, before the body is built.
export function lastPose(scene,b){
 if(b.actor==null)return
 const seen=find(scene,b.actor)
 if(!seen)return
 const {live,person:q,mesh,i}=seen,matrix=seen.matrix.clone()
 const cloth=live?.children[0]?.material?.userData
 const motion=hits.get(scene)?.get(b.actor)||live?.stride
 hits.get(scene)?.delete(b.actor)
 const bones=live?.shotBones||mesh.shotCrowd(i,matrix)
 const position=new Vector3().setFromMatrixPosition(matrix)
 // No pose belonging to a later appearance of the same person.
 if(Math.hypot(position.x-b.x,position.z-b.z)>12&&!b.from)return
 const pose={}
 for(const [name,from] of Object.entries(bones))if(from?.matrixWorld)
  pose[name]={local:from.isBone?from.matrix.clone():null,world:from.matrixWorld.clone()}
 // In a crowd the hat is a thing of its own, and the size is kept by the person.
 const scale=new Vector3().setFromMatrixScale(matrix)
 const hatted=q?!!q.hat&&!q.flat&&!q.look.forgedHat:!!bones.head?.children.some(o=>o.visible&&o.release)
 return {motion,hatted,as:cloth?.kind||q?.kind,look:cloth?.look||q&&(q.hat&&!q.flat?{...q.look,hat:q.hat}:q.look),
  size:q?{girth:q.breadth,height:q.size}:{girth:scale.x,height:scale.y},
  put(who,base){
   const group=who.group
   base.clone().invert().multiply(matrix).decompose(group.position,group.quaternion,group.scale)
   for(const [name,to] of Object.entries(who.bones)){
    const from=pose[name]
    if(!from||!to.isBone)continue
    if(from.local){
     from.local.decompose(to.position,to.quaternion,to.scale)
    }else{
     const parent=pose[to.parent.name]?.world||matrix
     parent.clone().invert().multiply(from.world).decompose(to.position,to.quaternion,to.scale)
    }
   }
   if(live&&live!==group&&live.shotId===b.actor)live.visible=false
  }}
}
