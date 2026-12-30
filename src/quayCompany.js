import * as T from 'three'
import {quayWatch,quayLife} from '../shared/quayLife.js'
import {seeded} from '../shared/rules.js'
import {outfit} from './wardrobe.js'
import {makeDog} from './dog.js'

const {abs,min}=Math
const plans=new WeakMap()

function join(q,site,throng){
 if(q.as==='dog'){
  const dog=makeDog({name:'Wharf dog',coat:0xb06834,collar:0x983928,seed:7,size:.88})
  site.root.add(dog.group)
  return {dog,leave(){dog.group.removeFromParent();dog.dispose()}}
 }
 const rnd=seeded(q.seed),as=q.as,look=outfit(as,rnd)
 const size=as==='lad'?.74:.94+rnd()*.11
 const hat=as==='docker'&&q.seed%3?{name:'tuque',tint:q.seed%2?0x953b29:0x2e3946}:null
 const hand=throng.add({as,look,size,hat})
 hand.offset=rnd()*6
 return hand
}

// The skiffs pull against the wall. Lead each painter from its thwart
// through both moving hands, using the same baked poses as the crowd.
function painters(site,lines){
 const mesh=new T.InstancedMesh(new T.CylinderGeometry(.017,.017,1,5),new T.MeshStandardMaterial({color:0xb38d5e}),lines.length*2)
 mesh.frustumCulled=false;mesh.count=0
 site.root.add(mesh)
 const up=new T.Vector3(0,1,0),a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3(),m=new T.Object3D()
 function span(p,q){
  m.position.addVectors(p,q).multiplyScalar(.5)
  m.scale.y=d.subVectors(p,q).length()
  m.quaternion.setFromUnitVectors(up,d.normalize())
  m.updateMatrix()
  mesh.setMatrixAt(mesh.count++,m.matrix)
 }
 function draw(s,throng){
  mesh.count=0
  for(const q of lines){
   const w=q.hand
   if(!w||w.far>72||!throng.palm(w,1,a)||!throng.palm(w,-1,b))continue
   const c=Math.cos(w.a),n=Math.sin(w.a)
   for(const v of [a,b])v.set(w.x-s.x+c*v.x+n*v.z,w.y+v.y,w.z-s.z-n*v.x+c*v.z)
   span(q.tie,a)
   span(a,b)
  }
  mesh.visible=mesh.count>0
  if(mesh.visible)mesh.instanceMatrix.needsUpdate=true
 }
 return {draw,leave(){
  mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose()
 }}
}

export function passing(s,site,throng,chart,eye,time){
 let plan=plans.get(site)
 if(!plan){
  plan=quayWatch(s,site.shops)
  for(const q of plan)q.pose={}
  plan.lines=plan.filter(q=>q.tie)
  plans.set(site,plan)
 }
 for(const q of plan){
  const p=q.pose,dt=time-q.last
  // Spread the distant updates. The route itself always uses lake time,
  // even on the first frame after a player arrives by ferry.
  if(dt>=0&&dt<q.period&&abs(eye.x-q.ex)+abs(eye.z-q.ez)<4)continue
  const visible=quayLife(q,time,p),dx=p.x-eye.x,dz=p.z-eye.z,d=dx*dx+dz*dz
  q.ex=eye.x;q.ez=eye.z;q.last=time
  q.period=d<900?0:d<3600?1/24:1/12
  if(!visible||d>(q.job==='clerk'?42**2:145**2)){
   if(q.hand){q.hand.leave();site.people.delete(q.id);q.hand=null}
   q.period=.24+q.seed%11*.007
   continue
  }
  if(!q.hand){
   q.hand=join(q,site,throng)
   site.people.set(q.id,q.hand)
  }
  const {dog}=q.hand
  if(dog){
   dog.group.position.set(p.x-s.x,p.y,p.z-s.z)
   dog.group.rotation.y=p.a
   dog.update(time,min(.1,abs(dt)||.016),p.speed,{joy:1},Math.sqrt(d))
  }else{
   const y=q.road?chart.height(p.x,p.z)+.065:p.y
   q.hand.put(p.x,y,p.z,p.a,p.clip,p.run,p.prop)
  }
 }
 if(plan.lines.some(q=>q.hand)){
  if(!plan.ropes){
   plan.ropes=painters(site,plan.lines)
   site.people.set('painters',plan.ropes)
  }
  plan.ropes.draw(s,throng)
 }else if(plan.ropes){
  plan.ropes.leave();site.people.delete('painters');plan.ropes=null
 }
}
