import * as T from 'three/webgpu'
import {brushAt,heading} from '../shared/rules.js'
import {square} from '../shared/lakeside.js'
import {eyes} from '../shared/posture.js'

// Foot collision tests the centre of the body. The whole near rectangle
// must fit, even when looking straight up or leaning off a ladder.
export function mineEye(chart,camera,q){
 const p=camera.position
 if(!q||q.cave||!chart.map?.has(square(p.x,p.z)))return false
 const ground=chart.source.height(p.x,p.z)
 const head=q.y+eyes(q)
 if(head>ground+1&&p.y>ground+1&&p.y>chart.height(p.x,p.z)+.55)return false
 const sample=(x,y,z)=>chart.density(x,y,z)
 const delta=Math.hypot(p.x-q.x,p.y-head,p.z-q.z)
 if(!q.swim&&delta>.12&&delta<12&&sample(q.x,head,q.z)>0){
  for(let d=.1;d<delta;d+=.1){
   const t=d/delta
   if(sample(q.x+(p.x-q.x)*t,head+(p.y-head)*t,q.z+(p.z-q.z)*t)<=0){
    p.set(q.x,head,q.z);break
   }
  }
 }
 let room=sample(p.x,p.y,p.z)
 // A fall, a vault or the end of a ladder can leave the smoothed eye on
 // the far side of a thin ceiling. Start again on the player's side.
 if(room<.08&&!q.swim){
  for(const h of [head,q.y+(head-q.y)*.68,q.y+.28]){
   const d=sample(q.x,h,q.z)
   if(d>room){p.set(q.x,h,q.z);room=d}
   if(room>.26)break
  }
 }
 const radius=Math.hypot(1,Math.tan(camera.fov*Math.PI/360)*Math.hypot(camera.aspect,1))
 camera.near=Math.min(camera.near,.07,.12/radius)
 // Surface nets round the corners of a stroke. Leave space for that
 // rounding as well as the near rectangle and the bob of a step.
 const margin=.25
 for(let i=0;i<5&&room<margin-.001;i++){
  const {x,y,z}=p,h=.07
  const a=sample(x+h,y,z)-sample(x-h,y,z)
  const b=sample(x,y+h,z)-sample(x,y-h,z)
  const c=sample(x,y,z+h)-sample(x,y,z-h)
  const k=Math.min(.3,margin-room)/(Math.hypot(a,b,c)||1)
  const d=sample(x+k*a,y+k*b,z+k*c)
  if(d<=room)break
  p.set(x+k*a,y+k*b,z+k*c);room=d
 }
 return p.y<ground-.2
}

// A view can only leave a tunnel through a cut that meets the original
// surface. Bound each possible opening, including cuts on a slope, then
// test the cone from the eye to that opening against intervening rock.
export function mineView(chart){
 const openings=new WeakMap(),look=new T.Frustum(),projection=new T.Matrix4(),point=new T.Vector3()
 let key,version,doors=[]
 const exit=e=>{
  if(openings.has(e))return openings.get(e)
  let low=chart.source.height(e.x,e.z),high=low
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,h=chart.source.height(e.x+e.r*Math.cos(a),e.z+e.r*Math.sin(a))
   low=Math.min(low,h);high=Math.max(high,h)
  }
  const lo=Math.max(low-.4,e.lo??e.y-e.r),hi=Math.min(high+.4,e.hi??e.y+e.r)
  const hole=lo>hi?null:new T.Sphere(new T.Vector3(e.x,(lo+hi)/2,e.z),Math.hypot(e.r,(hi-lo)/2)+.25)
  openings.set(e,hole)
  return hole
 }
 return camera=>{
  const p=camera.position,k=square(p.x,p.z)
  if(key!==k||version!==chart.version){
   key=k;version=chart.version;doors=[]
   const seen=new Set()
   for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
    const cuts=chart.map.get(square(p.x+i*16,p.z+j*16))
    if(cuts)for(const e of cuts){
     if(e.fill||seen.has(e))continue
     seen.add(e)
     // A longer passage can run out of this neighbourhood. Treat
     // its last cut as a possible way out until we walk closer.
     const far=Math.max(Math.abs(e.x-p.x),Math.abs(e.z-p.z))>=61
     const door=far?new T.Sphere(new T.Vector3(e.x,e.hi===undefined?e.y:(e.lo+e.hi)/2,e.z),e.hi===undefined?e.r:Math.hypot(e.r,(e.hi-e.lo)/2)):exit(e)
     if(door)doors.push(door)
    }
   }
  }
  camera.updateMatrixWorld()
  look.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem)
  for(const door of doors){
   if(!look.intersectsSphere(door)||p.distanceTo(door.center)>door.radius+36&&p.y< -40)continue
   const distance=p.distanceTo(door.center)
   if(distance<=door.radius)return false
   let shut=false
   for(let d=.45;d<distance;d+=.45){
    const t=d/distance,r=t*door.radius+.1
    if(r>1.3)break
    const {x,y,z}=point.lerpVectors(p,door.center,t)
    if(chart.density(x,y,z)<-r){shut=true;break}
   }
   if(!shut)return false
  }
  return true
 }
}

// Fit the cutting guide to the local tangent, even on a wall or the
// ceiling of an excavated room. Grade shows the final target plane.
export function gauge(scene,t){
 const group=new T.Group()
 group.userData.mineKeep=true
 const ring=new T.Mesh(new T.RingGeometry(.984,1,72),new T.MeshBasicMaterial({color:0xf6d897,transparent:true,opacity:.82,depthWrite:false,side:T.DoubleSide}))
 const ticks=new Float32Array(24*6)
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,k=i%6===0?.83:.93
  ticks.set([k*Math.sin(a),k*Math.cos(a),0,Math.sin(a),Math.cos(a),0],i*6)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(ticks,3))
 const arms=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xffeac2,transparent:true,opacity:.75,depthWrite:false}))
 const square=new T.LineLoop(new T.BufferGeometry().setFromPoints([[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>new T.Vector3(x,y,0))),arms.material)
 group.add(ring,arms,square)
 // From the ground to the height it is to have.
 const drop=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,1,0)]),new T.LineBasicMaterial({color:0x76ebe7,transparent:true,opacity:.7,depthTest:false}))
 drop.userData.mineKeep=true
 drop.visible=false;scene.add(drop)
 const normal=new T.Vector3(),unit=new T.Vector3(0,0,1)
 scene.add(group)
 return game=>{
  const {p}=game
  group.visible=drop.visible=false
  if(game.clean||game.mode!=='play'||p.tool!=='shovel'&&p.tool!=='drill'&&p.tool!=='pick'||game.swim)return
  const brush=brushAt(game.stroke,game.width)
  const grade=p.tool==='shovel'&&brush.level,shape=p.tool==='shovel'&&(brush.steps||brush.ramp||brush.shaft)
  if(p.tool==='pick'&&!game.digAt)return
  const hit=grade||shape?game.digAt:t.ray({x:p.x,y:p.y+1.4,z:p.z},heading(p.yaw,p.pitch),5.7)
  if(!hit)return
  const {x,y,z}=hit,d=.18
  normal.set(t.density(x+d,y,z)-t.density(x-d,y,z),t.density(x,y+d,z)-t.density(x,y-d,z),t.density(x,y,z+d)-t.density(x,y,z-d)).normalize()
  group.position.set(x,y,z)
  square.visible=!!hit.box
  ring.visible=arms.visible=!hit.box
  if(grade||shape){
   const at=grade?game.gradeAt?.()??p.y:hit.box?p.y:hit.y
   normal.set(-(hit.dx||0),1,-(hit.dz||0)).normalize();group.position.y=at
   if(Math.abs(at-y)>.06){drop.position.set(x,y,z);drop.scale.y=at-y;drop.visible=true}
  }
  group.position.addScaledVector(normal,.095)
  group.quaternion.setFromUnitVectors(unit,normal)
  group.scale.setScalar(hit.box||game.digAt?.r||brush.r)
  ring.material.color.setHex(game.digBlocked?0xff6e56:grade||shape?0x76ebe7:0xffda8d)
  if(hit.box)arms.material.color.copy(ring.material.color)
  else arms.material.color.setHex(0xffeac2)
  // A height below the ground is seen through it.
  ring.material.depthTest=arms.material.depthTest=!(grade||shape)
  group.visible=true
 }
}
