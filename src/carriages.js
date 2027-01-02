import {rigs} from '../shared/iceFleet.js'
import {skiff} from './runnerSkiff.js'
import {makePerson} from './people.js'
import {dressed as uniform} from './figures.js'
import {fitTeam} from './workingBeasts.js'
import {absent,reactionAt} from '../shared/citizens.js'
import {reactFigure} from './reactFigure.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {reek} from './reek.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {forgeWagon} from './forgeWagon.js'
import {makeBeast} from './beasts.js'
import {carry} from './optics.js'
import {machines,seats} from '../shared/transport.js'
import {dressed,eldest,same} from './dress.js'
import {fits,ride,sit,take,dressHorse,harnessPoint} from './rides.js'
const {sin,cos,PI,abs}=Math
const oak=0x874123,wood=0x552b1a,hide=0x482019,iron=0x24252a,brass=0xe5b45d,rim=0xa15224
const body=new T.MeshStandardMaterial({vertexColors:true,roughness:.67})
const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.55})
const vector=(x,y,z)=>new T.Vector3(x,y,z)
// Batch the coachbuilder's work by surface. Wheels, shafts and engine
// each have their own pivots, shared by all copies of a particular model.
export function shop(parent){
 const groups=[[],[]]
 function put(g,c,x,y,z,rot){
  const a=g.index?g.toNonIndexed():g
  if(rot)a.applyQuaternion(rot)
  a.translate(x,y,z)
  const n=a.attributes.position.count,col=new T.Color(c),rgb=new Float32Array(n*3)
  // The spaces under the planks and hoops catch little sky.
  const pos=a.attributes.position
  for(let i=0;i<n;i++){
   const l=parent.name==='Forge'?Math.min(1,.53+pos.getY(i)*.37)*(.93+.07*Math.sin(pos.getX(i)*47+pos.getZ(i)*37)):1
   rgb[3*i]=col.r*l;rgb[3*i+1]=col.g*l;rgb[3*i+2]=col.b*l
  }
  a.setAttribute('color',new T.BufferAttribute(rgb,3))
  groups[+(c===brass||c===iron||c===rim)].push(a)
 }
 function box(c,x,y,z,w,h,d,angle=0){put(new T.BoxGeometry(w,h,d).rotateX(angle),c,x,y,z)}
 function shaped(c,x,y,z,w,h,d,r){
  put(new RoundedBoxGeometry(w,h,d,3,r),c,x,y,z)
 }
 function pipe(c,points,r){
  const curve=new T.CatmullRomCurve3(points.map(p=>vector(...p)))
  put(new T.TubeGeometry(curve,points.length*3,r,7),c,0,0,0)
 }
 function oval(c,x,y,z,w,h,d){put(new T.SphereGeometry(1,20,12).scale(w,h,d),c,x,y,z)}
 function rod(c,a,b,r,s=r,n=10){
  const v=vector(...b).sub(vector(...a)),m=vector(...b).lerp(vector(...a),.5)
  put(new T.CylinderGeometry(s,r,v.length(),n),c,m.x,m.y,m.z,new T.Quaternion().setFromUnitVectors(vector(0,1,0),v.normalize()))
 }
 function ring(c,x,y,z,r,d,axis=0){
  const g=new T.TorusGeometry(r,d,7,40)
  if(axis===1)g.rotateY(PI/2)
  if(axis===2)g.rotateX(PI/2)
  put(g,c,x,y,z)
 }
 function finish(){
  groups.forEach((g,i)=>{
   if(!g.length)return
   const m=new T.Mesh(mergeGeometries(g),i?metal:body)
   m.castShadow=m.receiveShadow=true
   parent.add(m)
  })
 }
 return {box,oval,rod,ring,finish,pipe,shaped}
}
const models=new Map()
// Exhaust puffs expand and drift back along the slipstream.
function exhaust(root,x,y,z){
 // The same turbulent, soft-edged billboards as the tugs. Leave
 // steam at the world position of the vent while the engine turns away.
 const n=40,{mesh,habit,site,m}=reek(n)
 const from=new T.Vector3(),now=new T.Vector3(),trail=[],life=.86
 m.uniforms.nearFade.value=5.7
 mesh.matrixAutoUpdate=false;mesh.matrixWorldAutoUpdate=false
 root.add(mesh)
 let at=0,serial=0
 return {update(t,speed,wind){
  if(!speed&&!trail.length){mesh.visible=false;at=0;return false}
  root.updateMatrixWorld()
  now.set(x,y,z).applyMatrix4(root.matrixWorld)
  if(!at||t-at>.24){at=t-.025;from.copy(now)}
  if(speed>.1){
   const prev=at
   while(at+.023<=t){
    at+=.023
    const q=from.clone().lerp(now,(at-prev)/(t-prev))
    trail.push({q,t:at,id:serial++})
   }
  }else at=t
  from.copy(now)
  while(trail.length&&(t-trail[0].t>=life||trail.length>n))trail.shift()
  mesh.visible=!!trail.length;mesh.geometry.instanceCount=trail.length
  for(let i=0;i<trail.length;i++){
   const o=trail[i],a=(t-o.t)/life,b=o.id*2.4,r=.128+.59*a
   const drift=wind?wind.speed*.33*a:0
   site.setXYZW(i,o.q.x+a*(.43+.16*sin(b))+drift*sin(wind?.yaw||0),o.q.y+(wind?.44:1.22)*a+.1*a*sin(b*3),o.q.z+a*(.2+.17*cos(b))-drift*cos(wind?.yaw||0),r)
   habit.setXYZ(i,.32+.66*a,(o.id*.618)%1,.34*(1-a)**1.55)
  }
  habit.needsUpdate=site.needsUpdate=true
  return mesh.visible
 },dispose(){m.dispose();mesh.geometry.dispose()}}
}
const leather=new T.CylinderGeometry(.0085,.0085,1,6)
const reinMat=new T.MeshStandardMaterial({color:hide})
const start=vector(),end=vector(),a=vector(),b=vector(),up=vector(0,1,0),joint=new T.Object3D()
const hame=vector(),pad=vector()
function rein(root,lines,s,animal,hand,over){
 root.worldToLocal(animal.bones.head.localToWorld(start.set(s*.082,-.193,animal.kind==='buck'?-.137:-.31)))
 root.worldToLocal(hand.localToWorld(end.set(0,-.083,0)))
 if(over){
  root.worldToLocal(harnessPoint(animal,hame,s*.27,1.723,-.358))
  root.worldToLocal(harnessPoint(animal,pad,s*.133,1.601,.062))
 }
 a.copy(start)
 for(let j=0;j<5;j++){
  const t=(j+1)/5
  if(over){
   if(j<2){b.lerpVectors(start,hame,(j+1)/2);if(!j)b.x+=s*.056}
   else if(j===2)b.copy(pad)
   else if(j===3){
    b.lerpVectors(pad,end,T.MathUtils.clamp((over[2]-pad.z)/(end.z-pad.z),0,1))
    b.y=Math.max(over[1],b.y-.018)
   }else b.copy(end)
  }else{
   b.lerpVectors(start,end,t)
   b.y-=.063*sin(t*PI);b.x+=s*.154*sin(t*PI)
  }
  joint.position.lerpVectors(a,b,.5)
  joint.scale.set(1,b.distanceTo(a),1)
  joint.quaternion.setFromUnitVectors(up,a.subVectors(b,a).normalize())
  joint.updateMatrix()
  lines.setMatrixAt((s===1?5:0)+j,joint.matrix)
  a.copy(b)
 }
 lines.instanceMatrix.needsUpdate=true
}
// Keep the sockets fixed on the turning axle. The shafts rise and sway
// from there to the tugs, with the traces going back to the two hooks.
const tug=vector(),shift=vector()
function draw(team,animal,shafts,traces,o,swing){
 const {hook:[x,y,z],horse,pivot}=shafts
 team.worldToLocal(harnessPoint(animal,tug,0,1.01,.06))
 shift.set(0,1.01,horse+.06-pivot)
 const length=shift.z
 shift.subVectors(tug,shift).divideScalar(length)
 o.matrixAutoUpdate=false
 o.matrix.makeTranslation(0,0,pivot).multiply(joint.matrix.makeRotationY(swing))
 o.matrix.multiply(joint.matrix.set(1,0,shift.x,0,0,1,shift.y,0,0,0,1+shift.z,0,0,0,0,1))
 o.matrixWorldNeedsUpdate=true
 for(const s of [-1,1]){
  team.worldToLocal(harnessPoint(animal,a,s*.352,.975,.54))
  b.set(s*x,y,z-pivot).addScaledVector(shift,z-pivot)
  joint.position.lerpVectors(a,b,.5)
  joint.scale.set(1.65,b.distanceTo(a),1.65)
  joint.quaternion.setFromUnitVectors(up,a.subVectors(b,a).normalize())
  joint.updateMatrix();traces.setMatrixAt((s+1)/2,joint.matrix)
 }
 traces.instanceMatrix.needsUpdate=true
}
// The wheel hubs lift onto oak knees with a continuous iron shoe.
function runners(wheels){
 const root=new T.Group(),{rod,pipe,ring,box,finish}=shop(root)
 root.name='Sleigh runners'
 for(const side of [-1,1]){
  const [front,back]=wheels.filter(w=>w[3]===side).map(([x,y,z])=>({x,y,z}))
  const x=front.x,f=front.z,r=back.z
  const rail=[[x,.53,f-.68],[x,.49,f-.81],[x,.26,f-.69],[x,.085,f-.38],[x,.079,f],[x,.079,r],[x,.084,r+.36],[x,.17,r+.52]]
  pipe(oak,rail,.066)
  pipe(iron,rail.map(([x,y,z])=>[x,y-.058,z]),.02)
  for(const p of [front,back]){
   for(const k of [-1,1])rod(wood,[x,.1,p.z+k*.25],[x,p.y,p.z],.062,.048)
   box(iron,x,.133,p.z,.15,.046,.55)
   ring(brass,x+side*.064,p.y,p.z,.078,.016,1)
   rod(iron,[x*.8,p.y,p.z],[x+side*.1,p.y,p.z],.073)
  }
  rod(iron,[x,.11,f+.24],[x*.47,r],.022)
  rod(brass,[x,.53,f-.68],[x,front.y,f],.021)
 }
 finish()
 root.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false})
 return root
}
// Everything that goes on land. The machine is a model (rides.js), and this is
// what moves about it: wheels, shafts, the horse and whoever has the reins.
export function coach(kind,look,tier){
 const runner=rigs[kind],rig=runner&&skiff(shop,tier)
 const horse=kind==='horse',wagon=kind==='wagon',spec=runner?{hip:[0,runner.seat,runner.helmZ??.18],thigh:1.4,calf:-.97,helm:[0,runner.seat+.217,(runner.helmZ??.18)-.417]}:fits[kind]
 const mount=horse&&look?.mount==='buck'?'buck':kind==='buggy'&&look?.mount==='moose'?'moose':null
 const root=new T.Group(),animal=wagon||runner?null:makeBeast(mount||'horse',{scale:mount==='buck'?1.34:mount==='moose'?.88:1})
 const get=(k,f)=>{if(!models.has(k))models.set(k,f());return models.get(k).clone()}
 if(rig)root.add(rig.root)
 const base=horse||runner?null:ride(kind,wagon?far=>forgeWagon(shop,spec,far):null);if(base)root.add(base.root)
 let tack,lines,traces,sled
 // The team stands on the front axle and swings round with it.
 const team=new T.Group(),hitch=horse?0:spec.shafts?spec.shafts.horse-spec.shafts.pivot:0
 if(animal){
  root.add(team);team.position.z=spec?.shafts?.pivot||0;team.updateMatrix();team.matrixAutoUpdate=false
  tack=mount?fitTeam(animal,root):dressHorse(animal,horse)
  animal.group.position.z=hitch;animal.group.updateMatrix();animal.group.matrixAutoUpdate=false;team.add(animal.group)
  if(!horse){
   traces=new T.InstancedMesh(leather,reinMat,2);traces.frustumCulled=false;traces.matrixAutoUpdate=false;team.add(traces)
  }
  lines=new T.InstancedMesh(leather,reinMat,10);lines.frustumCulled=false;lines.matrixAutoUpdate=false;lines.visible=false;lines.matrixWorldAutoUpdate=false;root.add(lines)
 }
 // Passengers share the exact chassis transform, including the springs.
 const places=seats[kind]?.map(hip=>({hip}))
 function passengers(list,t,id,inside){
  if(!places)return
  for(const [i,seat] of places.entries()){
   const p=list.find(p=>!p.soar&&p.travel?.ride===id&&p.travel.passenger===i+1)
   const original=p&&eldest(list,p)
   if(p?.id!==seat.id||p&&!same(seat.model,p,original,runner)){
    seat.model?.hat?.release?.()
    seat.model?.group.removeFromParent()
    seat.id=p?.id;seat.model=null
    if(p){
     const model=seat.model=dressed(p,original,null,runner)
     model.group.name='passenger-'+p.id
     root.add(model.group)
     carry(model.group,.32,1.87,.44,.28)
    }
    still=0;root.matrixWorldAutoUpdate=true
   }
   if(!p)continue
   still=0;root.matrixWorldAutoUpdate=true
   const model=seat.model
   if(p.roadKey){
    p.model=model;model.group.shotId=p.roadKey
    model.group.visible=!absent(p.lake,p.roadKey)
   }
   model.update(t,0,0,false,{...p,tool:'hands',travel:null})
   sit(model,seat.hip,{first:inside===p.id,thigh:spec.thigh,calf:spec.calf,roll:leaning})
   for(const s of [-1,1])take(model,s,[seat.hip[0]+s*.135,seat.hip[1]+.14,seat.hip[2]-.26],[0,-.35,-1])
   if(p.roadKey)reactFigure(model,reactionAt(p.lake,p.roadKey))
  }
 }
 const steam=wagon?exhaust(root,...spec.vent):rig?.vent?exhaust(root,...rig.vent):null,spun=[0,0,0,0],names=['wheel_fl','wheel_fr','wheel_rl','wheel_rr']
 const axle=spec?.wheels&&spec.wheels[2][2]-spec.wheels[0][2]
 const seat=vector(),rise=vector()
 let person,steering=0,leaning=0,still=0,lastSwing=NaN
 let lx=NaN,ly=NaN,lz=NaN,lrx=NaN,lry=NaN,lrz=NaN
 function update(p,t,dt,v,d,day,first,players,wind){
  const speed=abs(v.v),stride=sin(t*10)*Math.min(1,speed*.16)
  const steaming=steam?.update(t,(runner?runner.core||v.fuel>0:p)?Math.max(.4,speed):0,wind)
  steering+=((v.steer||0)-steering)*(1-Math.exp(-dt*17))
  if(abs(steering)<1e-5&&!(v.steer||0))steering=0
  const swing=wagon?0:-.8*steering
  if(rig)rig.trim(v,t,wind,steering,dt)
  let dirty=runner||!!p||!!steaming||speed>.01||abs(steering)>1e-4||!!(horse&&v.air)||!!places?.some(s=>s.model)
  if(root.position.x!==lx||root.position.y!==ly||root.position.z!==lz||root.rotation.x!==lrx||root.rotation.y!==lry||root.rotation.z!==lrz){
   lx=root.position.x;ly=root.position.y;lz=root.position.z;lrx=root.rotation.x;lry=root.rotation.y;lrz=root.rotation.z
   dirty=true
  }
  let stepped=false
  if(animal){
   if(!horse&&swing!==lastSwing){team.rotation.y=swing;team.updateMatrix();lastSwing=swing;dirty=true}
   const resting=horse&&!p&&v.care&&day<.3&&speed<.01&&!v.coming&&!v.nuzzle
   stepped=animal.update(t,dt,v.v,{sleep:resting?.58:0,graze:v.grazing?.8:v.nuzzle?.19:0,look:resting?0:v.nuzzle?sin(t*1.4)*.21:speed<.1&&abs(v.turn||0)<.1?sin(t*.53)*.47:-steering*.32,air:horse&&v.air,turn:v.turn},d)!==false
   if(stepped)dirty=true
   if(tack(d))dirty=true
   const showLines=!!p
   if(lines.visible!==showLines){lines.visible=showLines;lines.matrixWorldAutoUpdate=showLines;dirty=true}
  }
  if(base){
   const baseChanged=base.near(d,day<.42&&d<90)
   if(baseChanged)dirty=true
   if(machines[kind].team&&v.onIce&&!sled){sled=get(kind+' runners',()=>runners(spec.wheels));root.add(sled);dirty=true}
   if(sled){
    const onIce=!!v.onIce
    if(sled.visible!==onIce){sled.visible=onIce;sled.matrixWorldAutoUpdate=onIce;dirty=true}
   }
   if(dirty||stepped||baseChanged)base.turn('shafts',o=>draw(team,animal,spec.shafts,traces,o,swing))
   for(const [i,[x,y,,side]] of spec.wheels.entries()){
    const front=i<2,path=1-side*abs(x)*Math.tan(steering)/axle
    const angle=!front?0:wagon?Math.atan2(Math.tan(steering),path):-swing
    if(front||!v.locked)spun[i]=(spun[i]-v.v*dt*path*(v.spin&&!front?1+v.spin*1.5:1)/(y*cos(angle)))%(2*PI)
    const vis=!sled?.visible,wy=y+(v.wheels?.[i]?.drop||0),rz=v.broken&&i===3?.32:0
    // Each wheel goes up and down with its own bit of road.
    base.turn(names[i],o=>{
     if(o.visible!==vis||o.position.y!==wy||o.rotation.x!==spun[i]||o.rotation.y!==-angle||o.rotation.z!==rz){
      o.visible=vis;o.matrixWorldAutoUpdate=vis;o.position.y=wy;o.rotation.set(spun[i],-angle,rz,'YXZ');dirty=true
     }
    })
   }
   if(spec.helm)base.turn('helm',o=>{const ry=-steering*.91;if(o.rotation.y!==ry){o.rotation.y=ry;dirty=true}})
  }
  const original=players&&p&&eldest(players,p)
  if(person&&(!p||players&&!same(person,p,original,runner))){person.hat?.release?.();person.group.removeFromParent();person=null;dirty=true}
  if(!p){
   // Parked vehicles whose pose and horse bones did not change skip matrix walks.
   still=dirty?0:still+1
   root.matrixWorldAutoUpdate=still<2
   return
  }
  still=0;root.matrixWorldAutoUpdate=true
  if(!person){
   if(p.watch){
    person=makePerson('settler','guard')
    person.hat=uniform(person.group,'guard',p.watch)
   }else person=dressed(p,!!original,null,runner)
   root.add(person.group)
  }
  person.update(t,0,0,false,{...p,tool:'hands',travel:null})
  const b=person.bones;leaning+=((horse?-steering*.064:-(v.turn||0)*speed*.012)-leaning)*(1-Math.exp(-dt*6))
  if(horse){
   // In the saddle: wherever it is just now, and a little forward at a gallop.
   const h=animal.bones.hips;h.updateMatrix();seat.set(0,(mount?1.24:1.74)-animal.rest.y,(mount?.105:.17)-animal.rest.z).applyMatrix4(h.matrix)
   if(mount)seat.multiplyScalar(1.34)
   rise.copy(seat)
  }
  if(runner)leaning=(v.hike||0)*.42
  sit(person,horse?[seat.x,seat.y,seat.z]:spec.hip,horse?{first,thigh:.62,calf:-.84,apart:.66,lean:animal.bones.hips.rotation.x,roll:animal.bones.hips.rotation.z}:{first,thigh:spec.thigh,calf:spec.calf,roll:leaning})
  b.chest.rotation.x=(horse?-.13-.014*speed:-.03)-.04*stride*(horse?1:.4);b.head.rotation.x=.09
  if(horse||runner)b.chest.rotation.z+=leaning
  if(wagon||runner){
   // The hands follow the crossbar about its vertical pin.
   const [x,y,z]=spec.helm,a=-steering*(runner?1:.91)
   for(const s of [-1,1])take(person,s,[x+.163*s*cos(a),y,z-.163*s*sin(a)],[0,-.35,-1])
  }else for(const s of [-1,1]){
   const at=horse?[s*.1,rise.y+.22,rise.z-.42]:spec.hands[(s+1)/2]
   if(horse){b['calf'+s].rotation.z=-s*.28;b['foot'+s].rotation.z=-s*.32}
   if(mount==='buck'&&s===1)at.splice(0,3,.57,rise.y+.39,-.19)
   take(person,s,at,[0,-.1,-1]);person.grasp(s,1)
   rein(root,lines,s,animal,b['hand'+(mount==='buck'?-1:s)],spec?.over)
  }
  tack?.perch?.(person,t)
 }
 return {root,animal,update,passengers,get rider(){return person},
  gather(){if(animal&&person)for(const s of [-1,1])rein(root,lines,s,animal,person.bones['hand'+(mount==='buck'?-1:s)],spec?.over)},
  dispose(){tack?.dispose?.();person?.hat?.release?.();for(const seat of places||[])seat.model?.hat?.release?.();base?.dispose();steam?.dispose();animal?.dispose();lines?.dispose();traces?.dispose();root.removeFromParent()}}
}
