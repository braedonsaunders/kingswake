import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {reek} from './reek.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {paintCar} from './dealers.js'
import {makeBeast} from './beasts.js'
import {machines} from '../shared/transport.js'
import {dressed} from './dress.js'
import {fits,ride,sit,take} from './rides.js'
const {sin,cos,PI,abs}=Math
const oak=0x874123,wood=0x552b1a,hide=0x482019,iron=0x24252a,brass=0xe5b45d,paint=0x164340,rim=0xa15224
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
  for(let i=0;i<n;i++)col.toArray(rgb,3*i)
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
function saddle(ride){
 const root=new T.Group(),{box,oval,rod,ring,finish,shaped,pipe}=shop(root)
 for(const side of [-1,1]){
  const x=side*.354
  rod(hide,[0,1.52,-.28],[x,1.22,-.28],.05)
  rod(hide,[x,1.22,-.28],[x*.74,.92,-.28],.046)
  if(!ride){
   rod(hide,[side*.15,1.53,-.59],[side*.337,1.16,-.68],.071)
   rod(wood,[side*.337,1.16,-.68],[side*.31,.92,-.51],.063)
   rod(hide,[side*.31,.92,-.51],[0,.89,-.38],.054)
   rod(hide,[x,1.22,-.28],[side*.41,1.12,.67],.036)
   ring(brass,side*.38,1.18,-.63,.076,.017,1)
   ring(brass,side*.398,1.12,.49,.058,.012,1)
  }
  if(ride){
   shaped(0x772d26,x,1.285,.095,.059,.444,.77,.029)
   for(const u of [-.23,.407])rod(brass,[x*1.095,1.072,u],[x*1.095,1.486,u],.008)
   pipe(hide,[[x*.45,1.58,.28],[x*.95,1.4,.214],[x*1.08,1.11,.039],[x*.85,.94,-.077]],.026)
   box(brass,x*1.09,1.07,.1,.016,.022,.78)
   rod(hide,[x,1.53,.05],[x*1.18,.86,-.12],.033)
   ring(brass,x*1.17,.85,-.12,.086,.014)
   shaped(wood,x,1.264,.49,.19,.34,.306,.07)
   shaped(0x713822,1.115*x,1.328,.49,.135,.21,.33,.058)
   for(const u of [.411,.566]){
    box(hide,1.307*x,1.251,u,.021,.244,.041)
    box(brass,1.34*x,1.213,u,.022,.039,.048)
   }
  }
 }
 if(ride){
  oval(hide,0,1.525,.105,.373,.122,.41)
  oval(wood,0,1.596,.39,.332,.149,.105)
  rod(0x405444,[-.43,1.55,.58],[.43,1.55,.58],.116)
  for(const x of [-.25,.25])ring(hide,x,1.55,.58,.119,.018,1)
 }
 finish()
 return root
}
// Exhaust puffs expand and drift back along the slipstream.
export function exhaust(root,x,y,z){
 // The same turbulent, soft-edged billboards as the steamers. Leave
 // steam at the world position of the vent while the engine turns away.
 const light={value:1},n=40,{mesh,habit,site,m}=reek({day:light},n)
 const from=new T.Vector3(),now=new T.Vector3(),trail=[],life=.86
 m.uniforms.nearFade.value=5.7
 root.add(mesh)
 let at=0,serial=0
 return {update(t,speed,day=1){
  light.value=day
  if(!speed&&!trail.length){mesh.visible=false;at=0;return}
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
   site.setXYZW(i,o.q.x+a*(.43+.16*sin(b)),o.q.y+1.22*a+.1*a*sin(b*3),o.q.z+a*(.2+.17*cos(b)),r)
   habit.setXYZ(i,.32+.66*a,(o.id*.618)%1,.34*(1-a)**1.55)
  }
  habit.needsUpdate=site.needsUpdate=true
 },dispose(){m.dispose();mesh.geometry.dispose()}}
}
const leather=new T.CylinderGeometry(.0085,.0085,1,6)
const reinMat=new T.MeshStandardMaterial({color:hide})
const start=vector(),end=vector(),a=vector(),b=vector(),up=vector(0,1,0),joint=new T.Object3D()
function rein(root,lines,s,head,hand){
 root.worldToLocal(head.localToWorld(start.set(s*.126,-.315,-.272)))
 root.worldToLocal(hand.localToWorld(end.set(0,-.044,0)))
 a.copy(start)
 for(let j=0;j<5;j++){
  const t=(j+1)/5
  b.lerpVectors(start,end,t)
  b.y-=.063*sin(t*PI)
  b.x+=s*(end.z-start.z>2?.313:.154)*sin(t*PI)
  joint.position.lerpVectors(a,b,.5)
  joint.scale.y=b.distanceTo(a)
  joint.quaternion.setFromUnitVectors(up,a.subVectors(b,a).normalize())
  joint.updateMatrix()
  lines.setMatrixAt((s===1?5:0)+j,joint.matrix)
  a.copy(b)
 }
 lines.instanceMatrix.needsUpdate=true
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
  rod(iron,[x,.11,f+.24],[x,.47,r],.022)
  rod(brass,[x,.53,f-.68],[x,front.y,f],.021)
 }
 finish()
 return root
}
// Everything that goes on land. The machine is a model (rides.js), and this is
// what moves about it: wheels, shafts, the horse and whoever has the reins.
export function coach(kind,look){
 const horse=kind==='horse',car=kind==='car',spec=fits[kind]
 const root=new T.Group(),animal=car?null:makeBeast('horse')
 const get=(k,f)=>{if(!models.has(k))models.set(k,f());return models.get(k).clone()}
 const base=horse?null:ride(kind,look?.paint?o=>paintCar(o,look.paint):null);if(base)root.add(base.root)
 let tack,lines,sled
 // The team stands on the front axle and swings round with it.
 const team=new T.Group(),hitch=horse?0:spec.shafts?spec.shafts.horse-spec.shafts.pivot:0
 if(animal){
  root.add(team);team.position.z=spec?.shafts?.pivot||0
  // Whatever is strapped to the back goes where the back goes.
  tack=get(horse?'saddle':'harness',()=>saddle(horse));tack.position.copy(animal.rest).negate();animal.bones.hips.add(tack)
  animal.group.position.z=hitch;team.add(animal.group)
  const bridle=get('bridle',()=>{
   const root=new T.Group(),{ring,rod,pipe,finish}=shop(root)
   rod(iron,[-.126,-.315,-.272],[.126,-.315,-.272],.014)
   for(const side of [-1,1]){
    ring(brass,side*.126,-.315,-.272,.042,.009,1)
    pipe(hide,[[side*.126,-.315,-.272],[side*.149,-.129,-.066],[side*.165,-.074,.042],[side*.112,.105,.062],[0,.132,.061]],.015)
    pipe(hide,[[side*.126,-.315,-.272],[side*.09,-.236,-.292],[0,-.219,-.322]],.016)
    ring(brass,side*.165,-.074,.042,.033,.007,1)
    rod(brass,[side*.158,-.131,-.059],[side*.163,-.11,-.035],.019)
   }
   finish();return root
  })
  animal.bones.head.add(bridle)
  lines=new T.InstancedMesh(leather,reinMat,10);lines.frustumCulled=false;root.add(lines)
 }
 const steam=car?exhaust(root,...spec.vent):null,spun=[0,0,0,0],names=['wheel_fl','wheel_fr','wheel_rl','wheel_rr']
 const axle=spec?.wheels&&spec.wheels[2][2]-spec.wheels[0][2]
 const seat=vector(),rise=vector()
 let person,steering=0,leaning=0
 function update(p,t,dt,v,d,day,first){
  const speed=abs(v.v),stride=sin(t*10)*Math.min(1,speed*.16)
  steam?.update(t,p?Math.max(.4,speed):0,day)
  steering+=((v.steer||0)-steering)*(1-Math.exp(-dt*17))
  const swing=car?0:-.8*steering
  if(animal){
   if(!horse)team.rotation.y=swing
   animal.update(t,dt,v.v,{look:speed<.1&&abs(v.turn||0)<.1?sin(t*.53)*.47:-steering*.32,air:horse&&v.air,turn:v.turn},d)
   lines.visible=!!p
  }
  if(base){
   base.near(d,p&&day<.42?1:0)
   if(machines[kind].team&&v.onIce&&!sled){sled=get(kind+' runners',()=>runners(spec.wheels));root.add(sled)}
   if(sled)sled.visible=!!v.onIce
   base.turn('shafts',o=>{o.rotation.y=swing})
   for(const [i,[x,y,,side]] of spec.wheels.entries()){
    const front=i<2,path=1-side*abs(x)*Math.tan(steering)/axle
    const angle=!front?0:car?Math.atan2(Math.tan(steering),path):-swing
    spun[i]=(spun[i]-v.v*dt*path*(v.spin&&!front?1+v.spin*1.5:1)/(y*cos(angle)))%(2*PI)
    // Each wheel goes up and down with its own bit of road.
    base.turn(names[i],o=>{o.visible=!sled?.visible;o.position.y=y+(v.wheels?.[i]?.drop||0);o.rotation.set(spun[i],-angle,0,'YXZ')})
   }
   if(spec.helm)base.turn('helm',o=>{o.rotation.y=-steering*2.6})
  }
  if(person&&!p){person.group.removeFromParent();person=null}
  if(!p)return
  if(!person){person=dressed(p,false);root.add(person.group)}
  person.update(t,0,0,false,{...p,tool:'hands',travel:null})
  const b=person.bones;leaning+=((horse?-steering*.064:-(v.turn||0)*speed*.012)-leaning)*(1-Math.exp(-dt*6))
  if(horse){
   // In the saddle: wherever it is just now, and a little forward at a gallop.
   const h=animal.bones.hips;h.updateMatrix();seat.set(0,1.71-animal.rest.y,.12-animal.rest.z).applyMatrix4(h.matrix);rise.copy(seat)
  }
  sit(person,horse?[seat.x,seat.y,seat.z]:spec.hip,horse?{first,thigh:.73,calf:-.87,apart:.66,lean:-.16*Math.min(1,speed*.1)+.5*animal.bones.hips.rotation.x,roll:.6*animal.bones.hips.rotation.z+leaning}:{first,thigh:spec.thigh,calf:spec.calf,roll:leaning})
  b.chest.rotation.x=(horse?-.13-.014*speed:-.03)-.04*stride*(horse?1:.4);b.head.rotation.x=.09
  if(car){
   // Hands stay on the rim and go round with it as far as an arm will.
   const {at,tilt,r}=spec.helm,a=Math.max(-1.1,Math.min(1.1,steering*2.6))
   for(const s of [-1,1]){const u=s*PI/2-.32*s+a,x=sin(u)*r,f=cos(u)*r;take(person,s,[at[0]+x,at[1]+f*sin(tilt)+.012,at[2]-f*cos(tilt)+.02],[0,-.35,-1])}
  }else for(const s of [-1,1]){
   const at=horse?[s*.1,rise.y+.22,rise.z-.42]:spec.hands[(s+1)/2]
   take(person,s,at,[0,-.1,-1]);rein(root,lines,s,animal.bones.head,b['hand'+s])
  }
 }
 return {root,update,dispose(){base?.dispose();steam?.dispose();animal?.dispose();lines?.dispose();root.removeFromParent()}}
}
