import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {makeBeast} from './beasts.js'
import {machines} from '../shared/transport.js'
import {dressed} from './dress.js'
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
 return {box,oval,rod,ring,finish}
}
const models=new Map()
function chassis(kind){
 const root=new T.Group(),{box,oval,rod,ring,finish}=shop(root)
 const car=kind==='car',coach=kind==='carriage',tone=car?paint:coach?0x6d2020:0x273247
 const seat=machines[kind].seat,z=coach?-.66:car?-.05:0
 const back=coach?1.49:car?1.37:1,front=car?-1.26:coach?-1.24:-.88
 box(wood,0,.55,(front+back)/2,1.34,.13,back-front)
 box(tone,0,.74,.12,1.35,.31,back*1.5)
 for(const side of [-1,1]){
  for(const y of [.63,.84])box(brass,.68*side,y,.12,.024,.021,back*1.5)
  for(const x of [-.65,.65])rod(iron,[x,.5,front],[x,.5,back],.05)
  const x=side*.68
  rod(brass,[x,.8,z-.33],[x,seat+.1,z-.33],.026)
  rod(brass,[x,seat+.1,z-.33],[x,seat+.1,z+.27],.027)
  box(hide,x,seat+.135,z,.11,.053,.51)
  box(iron,side*.75,.4,z-.41,.25,.055,.52)
  const lamp=car?front:z-.61
  rod(iron,[x,.59,lamp],[x,1.02,lamp],.029)
  rod(brass,[x,1.04,lamp],[x,1.04,lamp-.2],.145,.124)
  oval(0xffdfa0,x,1.04,lamp-.204,.118,.119,.02)
  ring(brass,x,1.04,lamp-.226,.12,.013)
  if(!car){
   const u=side*.48
   rod(oak,[x,.62,z-.18],[u,1.02,z-2.75],.052,.034)
   rod(brass,[u,.995,z-2.61],[u,1.025,z-2.8],.046)
  }
 }
 box(tone,0,seat-.15,z,1.36,.32,.62)
 box(hide,0,seat,z,1.36,.115,.55)
 box(hide,0,seat+.16,z+.286,1.32,.43,.12)
 for(let j=-4;j<=4;j++)oval(0x783823,j*.139,seat+.22,z+.25,.082,.208,.065)
 if(car){
  box(paint,0,.935,-.92,1.12,.62,.85)
  box(iron,0,.925,-1.357,1.01,.52,.07)
  for(let j=-10;j<=10;j++)box(brass,j*.046,.93,-1.4,.015,.48,.03)
  for(const side of [-1,1]){
   box(brass,side*.535,.94,-1.368,.06,.61,.045)
   box(paint,side*.84,.99,.91,.31,.06,.99)
   for(let j=0;j<7;j++)box(iron,side*.563,1.02,-.63-j*.083,.012,.21,.034)
  }
  rod(brass,[0,.68,-.43],[0,1.24,-.39],.041)
  ring(wood,0,1.24,-.39,.21,.022,2)
  for(let i=0;i<4;i++)rod(brass,[0,1.24,-.39],[sin(i*PI/2)*.202,1.24,-.39+cos(i*PI/2)*.202],.011)
  rod(rim,[-.64,1,.875],[.64,1,.875],.396,.396,28)
  for(const s of [-1,1]){
   ring(brass,s*.5,1,.875,.396,.022,1)
   rod(iron,[s*.67,1,.875],[s*.64,1,.875],.36,.36,20)
   ring(brass,s*.675,1,.875,.331,.021,1)
   rod(brass,[s*.54,1.225,.54],[s*.52,1.43,.89],.035)
   rod(brass,[s*.52,1.43,.89],[s*.28,1.43,.89],.035)
  }
  rod(iron,[.31,1.24,.94],[.31,1.96,.94],.119,.079)
  rod(brass,[.31,1.96,.94],[.31,2.12,.94],.084,.142)
  ring(brass,.31,1.67,.94,.1,.019,2)
  oval(brass,-.25,1.36,.91,.147,.179,.15)
 }else if(coach){
  box(tone,0,1.37,.73,1.47,1.08,1.45)
  for(const s of [-1,1]){
   for(const y of [1.21,1.68,1.89,2.49])box(brass,s*.74,y,.73,.04,.037,1.48)
   for(const u of [0,.73,1.46])box(wood,s*.717,2.16,u,.071,.76,.071)
   for(let j=0;j<3;j++)box(wood,s*.76,.74+j*.151,.69,.055,.13,1.3)
   box(tone,0,2.16,1.425,1.43,.68,.07)
   ring(brass,s*.756,1.45,.74,.16,.018,1)
  }
  oval(iron,0,2.55,.72,.991,.17,1.075)
  box(wood,0,2.69,.72,1.23,.04,1.06)
  for(const x of [-.32,.32]){box(oak,x,2.86,.72,.58,.31,.74);box(iron,x,2.86,.72,.08,.32,.76)}
 }else{
  box(wood,0,.986,.744,1.06,.33,.45)
  for(const x of [-.36,.36])box(brass,x,.986,.744,.044,.348,.475)
 }
 for(const i of [-1,1]){
  const u=i<0?front+.28:back-.32,r=car?.395:i<0?.464:.58
  rod(iron,[-.9,r,u],[.9,r,u],.068)
  for(const s of [-1,1]){
   const wh=new T.Group()
   wh.position.set(s*.863,r,u);wh.name='wheel';wh.userData={r,front:i<0}
   const b=shop(wh)
   for(let j=0;j<14;j++){
    const c=cos(j*PI/7),l=sin(j*PI/7)
    b.rod(car?brass:oak,[0,0,0],[0,c*(r-.038),l*(r-.038)],.025,.016,7)
   }
   b.ring(iron,0,0,0,r-.032,car?.062:.034,1)
   b.ring(wood,s*.016,0,0,r-.072,.036,1)
   b.ring(brass,s*.05,0,0,r-.073,.008,1)
   b.rod(wood,[-.11,0,0],[.11,0,0],.086)
   b.oval(brass,.114*s,0,0,.058,.068,.068);b.finish();root.add(wh)
  }
 }
 finish()
 return root
}
function saddle(ride){
 const root=new T.Group(),{box,oval,rod,ring,finish}=shop(root)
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
   box(0x763929,x,1.27,.1,.052,.46,.8)
   box(brass,x*1.09,1.07,.1,.016,.022,.78)
   rod(hide,[x,1.53,.05],[x*1.18,.86,-.12],.033)
   ring(brass,x*1.17,.85,-.12,.086,.014)
   box(wood,x,1.29,.49,.2,.34,.33)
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
const steamBall=new T.IcosahedronGeometry(1,1)
export function exhaust(root,x,y,z){
 const puffs=Array.from({length:7},()=>{
  const puff=new T.Mesh(steamBall,new T.MeshBasicMaterial({color:0xe8e8df,transparent:true,opacity:.15,depthWrite:false}))
  root.add(puff);return puff
 })
 return {update(t,speed){
  for(let i=0;i<puffs.length;i++){
   const a=(t*1.33+i/puffs.length)%1,p=puffs[i]
   p.visible=speed>.15
   p.position.set(x+.16*a*sin(i*6.45+t),y+.94*a,z+a*speed*.43)
   p.scale.setScalar(.08+.39*a)
   p.material.opacity=.34*(1-a)**2
  }
 },dispose(){for(const puff of puffs)puff.material.dispose()}}
}
const leather=new T.CylinderGeometry(.016,.016,1,6)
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
// One draw for both rows of dust. Particles expand from the rear wheels
// and the heels, with a shorter drift for a horse at a trot.
function trail(root,kind,hitch){
 const material=new T.MeshBasicMaterial({color:0xc6a16c,transparent:true,opacity:.19,depthWrite:false})
 const dust=new T.InstancedMesh(steamBall,material,18)
 root.add(dust);dust.frustumCulled=false
 return {update(t,speed,dry){
  dust.visible=dry&&speed>2.8
  if(!dust.visible)return
  for(let i=0;i<18;i++){
   const hooves=kind==='horse'||kind!=='car'&&i%3===0
   const age=(t*1.81+i*.618)%1,r=.32*sin(age*PI)
   joint.position.set((i%2?1:-1)*((hooves?.15:.84)+age*.31),r*.72+.19*age,(hooves?hitch+.67:machines[kind].back-.25)+age*speed*.5)
   joint.scale.set(r,r*.74,r*1.86)
   joint.quaternion.identity();joint.updateMatrix();dust.setMatrixAt(i,joint.matrix)
  }
  dust.instanceMatrix.needsUpdate=true
 },dispose(){dust.dispose();material.dispose()}}
}
export function coach(kind){
 const horse=kind==='horse',car=kind==='car',coach=kind==='carriage',m=machines[kind]
 const root=new T.Group(),animal=car?null:makeBeast('horse')
 const get=(k,f)=>{if(!models.has(k))models.set(k,f());return models.get(k).clone()}
 const base=horse?null:get(kind,()=>chassis(kind))
 if(base)root.add(base)
 const wheels=base?.children.filter(o=>o.name==='wheel')||[]
 let tack,lines
 const hitch=horse?0:coach?-2.64:-2.15
 if(animal){
  tack=get(horse?'saddle':'harness',()=>saddle(horse));root.add(tack)
  animal.group.position.z=hitch;root.add(animal.group)
  const bridle=get('bridle',()=>{
   const root=new T.Group(),{ring,rod,finish}=shop(root)
   rod(iron,[-.126,-.315,-.272],[.126,-.315,-.272],.014)
   for(const side of [-1,1]){
    ring(brass,side*.126,-.315,-.272,.042,.009,1)
    rod(hide,[side*.126,-.315,-.272],[side*.148,.046,.025],.016)
   }
   finish();return root
  })
  animal.bones.head.add(bridle)
  lines=new T.InstancedMesh(leather,reinMat,10);lines.frustumCulled=false;root.add(lines)
 }
 const steam=car?exhaust(root,.31,2.13,.94):null
 const dust=trail(root,kind,hitch)
 let person
 function update(p,t,dt,v,d,dry){
  const speed=abs(v.v),stride=sin(t*10)*Math.min(1,speed*.16)
  steam?.update(t,speed)
  dust.update(t,speed,dry&&d<45&&v.v>0)
  if(animal){
   animal.update(t,dt,speed,{look:speed<.1?sin(t*.53)*.47:0},d)
   tack.position.set(0,animal.bones.hips.position.y-1.1945,hitch)
   tack.rotation.z=animal.bones.hips.rotation.z
   lines.visible=!!p
  }
  for(const w of wheels){w.rotation.x-=v.v*dt/w.userData.r;if(w.userData.front)w.rotation.y=-.27*v.turn}
  if(person&&!p){person.group.removeFromParent();person=null}
  if(!p)return
  if(!person){person=dressed(p,false);root.add(person.group)}
  person.update(t,0,0,false,{...p,tool:'hands',travel:null})
  const b=person.bones,seat=m.seat+(horse?tack.position.y+.04:0)
  person.group.position.set(0,seat+.118-.93*person.size,horse?.09:coach?-.66:car?-.05:0)
  b.chest.rotation.x=-.13-.04*stride-.014*speed;b.head.rotation.x=.09
  for(const s of [-1,1]){
   b['thigh'+s].rotation.set(horse?.73:1.48,0,s*(horse?.66:.17))
   b['calf'+s].rotation.x=horse?-.87:-1.31
   b['foot'+s].rotation.x=.03
   person.hold(s,vector(s*(car?.18:.127),1.23,horse?-.384:-.43),vector(0,0,-1))
   if(animal)rein(root,lines,s,animal.bones.head,b['hand'+s])
  }
 }
 return {root,update,dispose(){steam?.dispose();animal?.dispose();lines?.dispose();dust.dispose();root.removeFromParent()}}
}
