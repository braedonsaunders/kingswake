import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {reek} from './reek.js'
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
function chassis(kind){
 const root=new T.Group(),{box,oval,rod,ring,finish,shaped,pipe}=shop(root)
 const car=kind==='car',coach=kind==='carriage',tone=car?paint:coach?0x6d2020:0x273247
 const seat=machines[kind].seat,z=coach?-.66:car?-.05:0
 const back=coach?1.49:car?1.37:1,front=car?-1.26:coach?-1.24:-.88
 box(wood,0,.55,(front+back)/2,1.34,.13,back-front)
 shaped(tone,0,.74,.12,1.35,.31,back*1.5,.081)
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
 shaped(hide,0,seat,z,1.36,.115,.55,.055)
 shaped(hide,0,seat+.16,z+.286,1.32,.43,.12,.057)
 for(let j=-4;j<=4;j++)oval(0x783823,j*.139,seat+.22,z+.25,.082,.208,.065)
 if(car){
  shaped(paint,0,.935,-.92,1.12,.62,.85,.154)
  // A rolled bonnet, radiator cap and a guard around the boiler.
  for(const x of [-.37,.37])pipe(brass,[[x,1.245,-.52],[x,1.251,-1.15],[x,1.21,-1.294],[x,1.085,-1.342]],.012)
  rod(brass,[0,1.21,-1.237],[0,1.33,-1.237],.044)
  oval(brass,0,1.335,-1.237,.081,.015,.053)
  shaped(iron,0,.49,-1.508,1.68,.092,.093,.037)
  for(const side of [-1,1]){
   const x=side*.631
   pipe(brass,[[x,.45,-1.23],[x,.49,-1.51],[x,.55,-1.51]],.023)
   shaped(wood,.827*side,.388,0,.306,.058,1.31,.025)
   for(let i=0;i<4;i++)box(brass,side*(.7+.078*i),.423,0,.012,.011,1.255)
   pipe(iron,[[x,1.17,.68],[x,1.48,.91],[x,1.37,1.24],[x,.9,1.36],[x,.56,1.32]],.022)
   for(const y of [.71,.84,1.13])pipe(brass,[[x*.76,y,1.169],[x*.65,y,1.319],[-x*.65,y,1.319],[-x*.76,y,1.169]],.016)
   for(let i=0;i<10;i++)oval(brass,side*.687,.76,-.7+i*.15,.013,.013,.013)
  }
  // Water gauge, pressure dial and two oilers on the dash.
  shaped(wood,0,1.028,-.49,1.17,.319,.089,.041)
  for(let i=-1;i<=1;i++){
   const x=i*.217,r=i===0?.095:.066
   rod(brass,[x,1.083,-.46],[x,1.083,-.426],r,r,20)
   rod(0xe6c993,[x,1.083,-.425],[x,1.083,-.42],r*.82,r*.82,20)
   rod(iron,[x,1.083,-.417],[x-.027,1.083+r*.5,-.417],.005)
  }
  box(iron,0,.925,-1.357,1.01,.52,.07)
  for(let j=-10;j<=10;j++)box(brass,j*.046,.93,-1.4,.015,.48,.03)
  for(const side of [-1,1]){
   box(brass,side*.535,.94,-1.368,.06,.61,.045)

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
  shaped(tone,0,1.37,.73,1.47,1.08,1.45,.112)
  shaped(wood,0,2.16,1.425,1.43,.68,.07,.034)
  for(let j=0;j<8;j++)box(j%2?0x74231f:0x68201b,0,1.044+j*.1,1.463,1.24,.09,.022)
  for(const x of [-.53,.53]){
   rod(brass,[x,1,1.47],[x,2.46,1.47],.022)
   rod(iron,[x,1.98,1.504],[x,2.19,1.504],.089)
   rod(0xb64325,[x,2.001,1.516],[x,2.165,1.516],.076)
  }
  for(let i=-1;i<=1;i++)box(brass,.114*i,1.47,1.49,.021,.34,.018)
  ring(brass,0,1.47,1.5,.23,.018)
  for(const s of [-1,1]){
   for(const y of [1.21,1.68,1.89,2.49])box(brass,s*.74,y,.73,.04,.037,1.48)
   for(const u of [0,.73,1.46])box(wood,s*.717,2.16,u,.071,.76,.071)
   for(let j=0;j<3;j++)box(wood,s*.76,.74+j*.151,.69,.055,.13,1.3)
   for(const z of [.077,.14,.2,1.23,1.29,1.36])oval(0x63352b,s*.732,2.16,z,.058,.32,.041)
   for(const y of [1.02,1.78,2.46])rod(wood,[s*.77,y,.04],[s*.77,y,1.426],.029)
   for(const i of [-1,1])rod(brass,[s*.778,1.025,.708+i*.38],[s*.778,1.78,.708+i*.38],.016)
   box(brass,s*.804,1.62,.99,.046,.026,.118)
   box(iron,s*.857,.62,.74,.35,.061,.71)
   ring(brass,s*.756,1.45,.74,.16,.018,1)
  }
  oval(iron,0,2.55,.72,.991,.17,1.075)
  box(wood,0,2.69,.72,1.23,.04,1.06)
  for(const x of [-.32,.32]){shaped(hide,x,2.86,.72,.58,.31,.74,.05);for(const d of [-.183,.183]){box(wood,x+d,2.86,.72,.054,.319,.75);box(brass,x+d,2.87,1.1,.061,.056,.015)}}
 }else{
  shaped(wood,0,.986,.744,1.06,.33,.45,.06)
  rod(0x435445,[-.5,1.27,.756],[.5,1.27,.756],.129,.129,20)
  for(const side of [-1,1]){
   ring(hide,.342*side,1.27,.756,.128,.019,1)
   pipe(brass,[[side*.681,.9,.9],[side*.681,1.27,.61],[side*.681,1.29,.14],[side*.681,1.15,-.23]],.017)
  }
  for(const x of [-.36,.36])box(brass,x,.986,.744,.044,.348,.475)
 }
 for(const i of [-1,1]){
  const u=i<0?front+.28:back-.32,r=car?.395:i<0?.464:.58
  rod(iron,[-.9,r,u],[.9,r,u],.068)
  for(const side of [-1,1]){
   // Leaf springs, hangers and arched wings, clear of the steering hubs.
   const x=side*.581
   for(let l=0;l<3;l++)pipe(iron,[[x,.558+l*.017,u-.405],[x,r+.045*l,u],[x,.558+l*.017,u+.405]],.018)
   if(car){
    for(let j=0;j<=13;j++){
     const a=(j-6.5)*.158
     box(paint,.857*side,r+.53*cos(a),u+.53*sin(a),.397,.048,.093,a)
     rod(brass,[side*1.055,r+.538*cos(a-.085),u+.538*sin(a-.085)],[side*1.055,r+.538*cos(a+.085),u+.538*sin(a+.085)],.012)
    }
   }
  }
  for(const s of [-1,1]){
   const wh=new T.Group()
   wh.position.set(s*.863,r,u);wh.name='wheel';wh.userData={r,front:i<0,side:s}
   // Local X is the axle after steering around the upright kingpin.
   wh.rotation.order='YXZ'
   const b=shop(wh)
   for(let j=0;j<14;j++){
    const c=cos(j*PI/7),l=sin(j*PI/7)
    b.rod(car?brass:oak,[0,0,0],[0,c*(r-.038),l*(r-.038)],.025,.016,7)
   }
   b.ring(car?0x17181a:iron,0,0,0,r-(car?.055:.032),car?.056:.034,1)
   b.ring(brass,s*.046,0,0,r-.098,.012,1)
   for(let k=0;k<7;k++)b.oval(brass,s*.111,.064*cos(k*2*PI/7),.064*sin(k*2*PI/7),.013,.012,.012)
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
const steamBall=new T.IcosahedronGeometry(1,1)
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
// The wheel hubs lift onto oak knees with a continuous iron shoe.
function runners(wheels){
 const root=new T.Group(),{rod,pipe,ring,box,finish}=shop(root)
 root.name='Sleigh runners'
 for(const side of [-1,1]){
  const [front,back]=wheels.filter(w=>w.userData.side===side).map(w=>w.position)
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
export function coach(kind){
 const horse=kind==='horse',car=kind==='car',coach=kind==='carriage',m=machines[kind]
 const root=new T.Group(),animal=car?null:makeBeast('horse')
 const get=(k,f)=>{if(!models.has(k))models.set(k,f());return models.get(k).clone()}
 const base=horse?null:get(kind,()=>chassis(kind))
 if(base)root.add(base)
 const wheels=base?.children.filter(o=>o.name==='wheel')||[]
 let tack,lines,sled
 const hitch=horse?0:coach?-2.64:-2.15
 if(animal){
  tack=get(horse?'saddle':'harness',()=>saddle(horse));root.add(tack)
  animal.group.position.z=hitch;root.add(animal.group)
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
 const steam=car?exhaust(root,.31,2.13,.94):null
 const dust=trail(root,kind,hitch)
 let person,steering=0
 function update(p,t,dt,v,d,dry,day){
  const speed=abs(v.v),stride=sin(t*10)*Math.min(1,speed*.16)
  steam?.update(t,speed,day)
  steering+=((v.steer||0)-steering)*(1-Math.exp(-dt*17))
  dust.update(t,speed,dry&&d<45&&v.v>0)
  if(animal){
   animal.update(t,dt,speed,{look:speed<.1?sin(t*.53)*.47:-steering*.32},d)
   tack.position.set(0,animal.bones.hips.position.y-1.1945,hitch)
   tack.rotation.z=animal.bones.hips.rotation.z
   lines.visible=!!p
  }
  if(m.team&&v.onIce&&!sled){
   sled=get(kind+' runners',()=>runners(wheels));root.add(sled)
  }
  if(sled)sled.visible=!!v.onIce
  for(const w of wheels){
   w.visible=!sled?.visible
   if(!w.visible)continue
   const {r,side,front}=w.userData
   const axle=car?2.03:coach?2.13:1.28
   const path=1-side*.863*Math.tan(steering)/axle
   const angle=front?Math.atan2(Math.tan(steering),path):0
   w.rotation.set((w.rotation.x-v.v*dt*path/(r*cos(angle)))%(2*PI),-angle,0,'YXZ')
  }
  if(person&&!p){person.group.removeFromParent();person=null}
  if(!p)return
  if(!person){person=dressed(p,false);root.add(person.group)}
  person.update(t,0,0,false,{...p,tool:'hands',travel:null})
  const b=person.bones,seat=m.seat+(horse?tack.position.y+.04:0)
  person.group.position.set(0,seat+.118-.93*person.size,horse?.09:coach?-.66:car?-.05:0)
  person.group.rotation.z=horse?tack.rotation.z*.62-steering*.064:-steering*.075
  person.group.rotation.x=horse?-.13*Math.min(1,speed*.14)+.028*stride:car?-.06:0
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
