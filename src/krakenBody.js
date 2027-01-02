// The Deep-Maw Kraken as it is drawn: a head as long as a boat with lamp eyes
// and a black beak, and eight arms that go wherever the shared poses put them.
import * as T from 'three/webgpu'
import {seeded} from '../shared/rules.js'
import {armPath,armCount,body,radius,points} from '../shared/kraken.js'
import {toWorld} from '../shared/monsters.js'
import {hide,wet,limb,resample,foamTexture,smooth} from './monsterSkin.js'

const {sin,cos,PI,max,min,hypot,abs,atan2,random}=Math
const rings=56,around=16
const back=new T.Color(0x3c1a24),flank=new T.Color(0x6c2f38),belly=new T.Color(0xc99c8c),tipTint=new T.Color(0x2a0f1b)

function headShape(skin){
 const g=new T.SphereGeometry(1,96,72),p=g.attributes.position,rand=seeded(5)
 const colour=new Float32Array(p.count*3),tint=new T.Color(),v=new T.Vector3(),e=new T.Vector3()
 const eyes=[-1,1].map(side=>new T.Vector3(side*.69,.17,.7).normalize())
 const knots=Array.from({length:70},()=>new T.Vector3(rand()*2-1,rand()*1.4-.4,rand()*2-1).normalize())
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).normalize()
  const aft=max(0,-v.z),fore=max(0,v.z)
  let r=1
  // Folds run back along the mantle, and warts stand on them.
  r+=.035*sin(atan2(v.y,v.x)*13+v.z*5)*smooth(.1,.8,aft)
  r+=.022*sin(v.z*31+v.x*4)*smooth(.2,.9,aft)
  for(const k of knots){const d=v.distanceToSquared(k);if(d<.03)r+=.07*(1-d/.03)**2}
  let socket=0
  for(const eye of eyes){
   const d=v.distanceTo(eye)
   r+=.2*Math.exp(-(((d-.3)/.12)**2))*(v.y>eye.y-.05?1:.35)-.13*Math.exp(-((d/.19)**2))
   socket=max(socket,Math.exp(-(((d-.24)/.1)**2)))
  }
  // A ridge down the crown and two horns of hide above the eyes.
  r+=.12*Math.exp(-((v.x/.09)**2))*smooth(.2,.9,v.y)
  for(const side of [-1,1]){e.set(side*.56,.72,.4).normalize();r+=.34*Math.exp(-((v.distanceToSquared(e))/.012))}
  const x=v.x*r*3.05*(1-.5*aft*aft),y=v.y*r*(v.y>0?2.75:2.1)+aft*aft*2.3,z=v.z*r*(v.z>0?3:5.6)
  p.setXYZ(i,x,y-(fore>.35&&v.y<0?smooth(.35,.9,fore)*smooth(0,.6,-v.y)*.7:0),z)
  const under=smooth(.05,-.55,v.y),mottle=.5+.5*sin(v.x*9+sin(v.z*7)*2)*sin(v.z*11+v.y*5)
  tint.copy(back).lerp(flank,mottle*.8).lerp(belly,under*.85).lerp(tipTint,socket*.8)
  colour.set([tint.r,tint.g,tint.b],i*3)
 }
 g.setAttribute('color',new T.BufferAttribute(colour,3))
 g.computeVertexNormals()
 const uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*8,uv.getY(i)*5)
 const mesh=new T.Mesh(g,wet(skin))
 mesh.castShadow=mesh.receiveShadow=true;mesh.name='Kraken mantle'
 return {mesh,eyes}
}
function eyeTexture(){
 const c=document.createElement('canvas');c.width=512;c.height=256
 const x=c.getContext('2d'),rand=seeded(31)
 x.fillStyle='#2a140c';x.fillRect(0,0,512,256)
 // The sphere's own +z face sits a quarter of the way round.
 const cx=128,cy=128
 const iris=x.createRadialGradient(cx,cy,6,cx,cy,86)
 iris.addColorStop(0,'#ffe27a');iris.addColorStop(.45,'#e8a21e');iris.addColorStop(.82,'#8a3f0c');iris.addColorStop(1,'#1c0a05')
 x.fillStyle=iris;x.beginPath();x.arc(cx,cy,86,0,2*PI);x.fill()
 for(let i=0;i<240;i++){
  const a=rand()*2*PI,from=22+rand()*30,to=from+14+rand()*34
  x.strokeStyle=rand()<.5?'rgba(255,214,110,.35)':'rgba(70,22,6,.4)';x.lineWidth=.6+rand()*2
  x.beginPath();x.moveTo(cx+cos(a)*from,cy+sin(a)*from);x.lineTo(cx+cos(a)*to,cy+sin(a)*to);x.stroke()
 }
 // A flat slit, thickest at the ends.
 x.fillStyle='#050203';x.beginPath()
 x.moveTo(cx-60,cy-9);x.quadraticCurveTo(cx,cy+6,cx+60,cy-9);x.quadraticCurveTo(cx+70,cy+4,cx+56,cy+13)
 x.quadraticCurveTo(cx,cy+2,cx-56,cy+13);x.quadraticCurveTo(cx-70,cy+4,cx-60,cy-9);x.fill()
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 return t
}
function beak(){
 const group=new T.Group(),horn=new T.MeshStandardMaterial({color:0x1a100b,roughness:.16,metalness:.2})
 for(const [top,size] of [[1,1],[-1,.74]]){
  const g=new T.ConeGeometry(.8*size,2.35*size,24,18),p=g.attributes.position
  for(let i=0;i<p.count;i++){const t=(p.getY(i)/(2.35*size)+.5);p.setZ(i,p.getZ(i)*.72+top*t*t*t*1.4*size)}
  g.computeVertexNormals()
  const m=new T.Mesh(g,horn)
  // Points forward, the upper one hooked down over the lower.
  m.rotation.x=PI/2;m.position.set(0,top*.3,.6);group.add(m)
 }
 // The torn lips it stands in.
 const lips=new T.TorusGeometry(.98,.38,20,96),p=lips.attributes.position
 for(let i=0;i<p.count;i++){
  const a=atan2(p.getY(i),p.getX(i)),k=1+.07*sin(a*11+sin(a*3)*2)+.06*sin(a*23+1)+.04*sin(a*41)
  p.setXYZ(i,p.getX(i)*k*.95,p.getY(i)*k*.86,p.getZ(i)*(1+.5*sin(a*17+sin(a*5))))
 }
 lips.computeVertexNormals()
 const ring=new T.Mesh(lips,new T.MeshStandardMaterial({color:0x33101a,roughness:.36}))
 ring.position.z=-.08;group.add(ring)
 const throat=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshStandardMaterial({color:0x120305,roughness:.6}))
 throat.position.z=-.3;group.add(throat)
 return group
}
export function makeKraken(scene,{quality,wave}){
 const skin=hide(911,quality==='low'?256:512),material=wet(skin)
 // Performance shows fewer and rounder-cornered suckers. They are most of it.
 const cups=quality==='low'?18:30
 const root=new T.Group();root.name='Deep-Maw Kraken';scene.add(root)
 // Head: its own group, turned to face the ship it has come for.
 const head=new T.Group();root.add(head)
 const mantle=headShape(skin);head.add(mantle.mesh)
 // What it stands on when it lifts its head: the thick of the body, down
 // into the water.
 const stalk=new T.CylinderGeometry(1.9,2.9,6.5,64,16,true),at_=stalk.attributes.position,skinTint=new Float32Array(at_.count*3),tone=new T.Color()
 for(let i=0;i<at_.count;i++){
  const x=at_.getX(i),y=at_.getY(i),z=at_.getZ(i),a=atan2(z,x),k=1+.07*sin(a*9+y*1.3)+.04*sin(a*23-y*3)
  at_.setXYZ(i,x*k,y,z*k*1.15)
  tone.copy(back).lerp(flank,.5+.5*sin(a*7+sin(y*2))*sin(y*3+a*5)).lerp(belly,smooth(.5,1,sin(a))*.7);skinTint.set([tone.r,tone.g,tone.b],i*3)
 }
 const wrapped=stalk.attributes.uv
 for(let i=0;i<wrapped.count;i++)wrapped.setXY(i,wrapped.getX(i)*10,wrapped.getY(i)*5)
 stalk.setAttribute('color',new T.BufferAttribute(skinTint,3));stalk.computeVertexNormals()
 const neck=new T.Mesh(stalk,material);neck.position.set(0,-3.6,-.9);neck.castShadow=true;head.add(neck)
 const ball=new T.SphereGeometry(.82,40,28),iris=eyeTexture()
 const lamp=new T.MeshStandardMaterial({map:iris,emissiveMap:iris,emissive:0xffffff,emissiveIntensity:.35,roughness:.04})
 // A heavy lid drawn down toward the nose, so it scowls.
 const cap=new T.SphereGeometry(.9,40,14,0,2*PI,0,PI*.36),hideTint=new Float32Array(cap.attributes.position.count*3)
 for(let i=0;i<hideTint.length;i+=3)hideTint.set([back.r,back.g,back.b],i)
 cap.setAttribute('color',new T.BufferAttribute(hideTint,3))
 const eyes=mantle.eyes.map(dir=>{
  const eye=new T.Mesh(ball,lamp),lid=new T.Mesh(cap,material),side=Math.sign(dir.x)
  eye.position.set(dir.x*2.74,dir.y*2.75,dir.z*2.74);head.add(eye)
  lid.position.copy(eye.position);lid.rotation.set(.34,side*.68,side*.42,'YXZ');head.add(lid)
  eye.userData.side=side
  return eye
 })
 const mouth=beak();mouth.position.set(0,-.95,2.75);mouth.rotation.x=.3;mouth.scale.setScalar(1.1);head.add(mouth)
 // Arms.
 const shade=(c,u,a)=>{
  const k=cos(a),mottle=.5+.5*sin(u*71+a*2)*sin(u*29-a*4)
  c.copy(back).lerp(flank,mottle*.85).lerp(belly,smooth(-.15,-.8,k)).lerp(tipTint,smooth(.72,1,u)*.7)
 }
 const arms=Array.from({length:armCount},(_,id)=>{
  const l=limb(material,rings,around,shade,u=>radius(u,{thick:id%2?1:.86}))
  l.mesh.name='Kraken arm '+id;root.add(l.mesh)
  return {...l,spine:Array.from({length:rings},()=>new T.Vector3()),local:Array.from({length:points},()=>new T.Vector3()),act:'idle',last:null}
 })
 // Suckers: pale cups with a dark mouth, two rows down each belly.
 const profile=[[0,.16],[.36,.2],[.5,.5],[.74,.64],[.96,.48],[1.05,.1],[1,-.2]].map(([x,y])=>new T.Vector2(x,y))
 const cupShape=new T.LatheGeometry(profile,quality==='low'?9:14),cupPaint=new Float32Array(cupShape.attributes.position.count*3),cupTint=new T.Color()
 for(let i=0;i<cupShape.attributes.position.count;i++){
  const v=cupShape.attributes.position,d=hypot(v.getX(i),v.getZ(i))
  cupTint.set(d<.4?0x3f1821:d<.9?0xbd9183:0x86524f);cupPaint.set([cupTint.r,cupTint.g,cupTint.b],i*3)
 }
 cupShape.setAttribute('color',new T.BufferAttribute(cupPaint,3))
 const suckers=new T.InstancedMesh(cupShape,new T.MeshStandardMaterial({vertexColors:true,roughness:.42,side:T.DoubleSide}),armCount*cups*2)
 suckers.frustumCulled=false;suckers.receiveShadow=true;suckers.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(suckers)
 // The outer part of an arm that has been cut off, falling.
 const pieces=[]
 function sever(arm){
  const piece=limb(material,28,12,(c,u,a)=>shade(c,.4+u*.6,a),u=>radius(.4+u*.6,arm.thick))
  const spine=Array.from({length:28},(_,i)=>arm.spine[Math.round(rings*.4+i/27*(rings*.6-1))].clone())
  const middle=spine.reduce((s,q)=>s.add(q),new T.Vector3()).divideScalar(spine.length)
  root.add(piece.mesh)
  pieces.push({...piece,spine,middle,age:0,vy:2.5,drift:new T.Vector3((random()-.5)*4,0,(random()-.5)*4),wet:false})
 }
 // Foam where each limb goes into the water, and round the head.
 const foam=foamTexture(),flat=new T.PlaneGeometry(1,1).rotateX(-PI/2)
 const ring=()=>{
  const m=new T.Mesh(flat,new T.MeshStandardMaterial({map:foam,transparent:true,opacity:.55,depthWrite:false,roughness:.9,emissive:0x1a2220}))
  m.renderOrder=6;m.visible=false;root.add(m);return m
 }
 const rims=Array.from({length:armCount+1},ring)
 // Water running off whatever has just come up.
 const dropCount=quality==='low'?140:420
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,6,5),new T.MeshStandardMaterial({color:0xcfe4ea,roughness:.08,metalness:.2,transparent:true,opacity:.6}),dropCount)
 drops.frustumCulled=false;drops.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(drops)
 const fall=Array.from({length:dropCount},()=>({p:new T.Vector3(0,-99,0),v:0,s:0}))
 let nextDrop=0
 const shed=p=>{const d=fall[nextDrop++%dropCount];d.p.copy(p);d.p.x+=(random()-.5)*.5;d.p.z+=(random()-.5)*.5;d.v=random()*.4;d.s=.012+random()*.022}
 const dummy=new T.Object3D(),out=new T.Vector3(),axis=new T.Vector3(0,1,0),up=new T.Vector3(),centre=new T.Vector3(),at=new T.Vector3()
 // From her frame to the lake. What lies near the planks rides with them,
 // roll and all; what is well off her stays level with the water.
 function place(s,hull,q,target){
  const w=toWorld(s,q.x,q.z),near=hull?.root?1-smooth(1,7,hypot(max(0,abs(q.x)-hull.beam/2),max(0,abs(q.z)-hull.length/2))):0
  target.set(w.x,q.y,w.z)
  if(near>0){at.set(q.x,q.y,q.z).applyMatrix4(hull.root.matrixWorld);target.lerp(at,near)}
  return target
 }
 const smoothed={x:null,z:0,yaw:0}
 // frames(id) gives her pose and her model. t runs on the lake's clock.
 function draw(m,frames,t,dt){
  root.visible=suckers.visible=true
  const host=frames(m.ship)
  if(!host)return null
  const b=body(m,host.pose,t),w=toWorld(host.pose,b.x,b.z),face=atan2(host.pose.x-w.x,host.pose.z-w.z)
  if(smoothed.x==null||hypot(w.x-smoothed.x,w.z-smoothed.z)>25){smoothed.x=w.x;smoothed.z=w.z;smoothed.yaw=face}
  const k=1-Math.exp(-dt*8)
  smoothed.x+=(w.x-smoothed.x)*k;smoothed.z+=(w.z-smoothed.z)*k
  smoothed.yaw+=atan2(sin(face-smoothed.yaw),cos(face-smoothed.yaw))*(1-Math.exp(-dt*2))
  const shift={x:smoothed.x-w.x,z:smoothed.z-w.z}
  centre.set(smoothed.x,b.y,smoothed.z)
  head.position.copy(centre);head.position.y+=.35
  head.rotation.set(-.24-.26*b.r+.03*sin(t*.8),smoothed.yaw,.05*sin(t*.6),'YXZ')
  head.visible=b.u>.01
  lamp.emissiveIntensity=.24+.5*b.r+(m.phase==='signs'?0:.06*sin(t*2))
  for(const e of eyes)e.rotation.y=e.userData.side*.68+.1*sin(t*.37)
  mouth.children[0].position.y=.3+.4*b.r*(.6+.4*sin(t*7));mouth.children[1].position.y=-.3-.34*b.r*(.6+.4*sin(t*7))
  mouth.children[0].rotation.x=PI/2-.35*b.r;mouth.children[1].rotation.x=PI/2+.35*b.r
  let n=0
  for(const [i,drawn] of arms.entries()){
   const arm=m.arms[i]||{id:i,act:'idle',t0:m.at,ship:m.ship,side:m.side,lx:0,lz:0,thick:i%2?1:.86}
   const frame=frames(arm.ship)||host
   if(arm.act==='cut'&&drawn.act!=='cut'&&drawn.last!=null&&t-arm.t0<1)sever(drawn)
   drawn.act=arm.act;drawn.last=t;drawn.thick=arm
   const path=armPath(m,frame.pose,arm,t)
   for(let j=0;j<points;j++){
    place(frame.pose,frame,path[j],drawn.local[j])
    // Ease the root with the head so the two never part.
    const root_=1-j/(points-1);drawn.local[j].x+=shift.x*root_;drawn.local[j].z+=shift.z*root_
   }
   const gone=arm.act==='cut'&&t-arm.t0>6||b.u<.02
   drawn.mesh.visible=!gone
   const rim=rims[i]
   rim.visible=false
   if(gone){for(let j=0;j<cups*2;j++){dummy.scale.setScalar(0);dummy.updateMatrix();suckers.setMatrixAt(n++,dummy.matrix)}continue}
   resample(drawn.local,drawn.spine)
   // The back of the arm faces away from the body where it leaves it.
   up.subVectors(drawn.spine[0],centre).setY(0).normalize().addScaledVector(axis,.35)
   drawn.shape(drawn.spine,up)
   for(let j=0;j<cups;j++){
    const u=.1+.87*j/cups,f=drawn.frames[Math.round(u*(rings-1))]
    for(const s of [-1,1]){
     const a=PI+s*.36
     out.copy(f.n).multiplyScalar(cos(a)).addScaledVector(f.b,sin(a))
     dummy.position.copy(f.p).addScaledVector(out,f.r*.95).addScaledVector(f.t,s*.12*f.r)
     dummy.quaternion.setFromUnitVectors(axis,out)
     dummy.scale.setScalar(f.r*(arm.act==='cut'&&u>.38?0:.33));dummy.updateMatrix()
     suckers.setMatrixAt(n++,dummy.matrix)
    }
   }
   for(let j=1;j<rings;j++){
    const a=drawn.spine[j-1],c=drawn.spine[j]
    if(!rim.visible&&(a.y-wave(a.x,a.z))*(c.y-wave(c.x,c.z))<0){
     rim.visible=true
     const size=drawn.frames[j].r*6.5+1.2+.25*sin(t*3+i)
     rim.position.set(c.x,wave(c.x,c.z)+.07,c.z);rim.scale.set(size,1,size);rim.rotation.y=t*.15*(i%2?1:-1)+i
    }
    if(random()<dt*(j>rings*.25?.42:0)&&c.y>.6)shed(c)
   }
  }
  suckers.instanceMatrix.needsUpdate=true
  const rim=rims[armCount]
  rim.visible=head.visible&&b.y>-3.5
  if(rim.visible){
   const size=12+b.r*3+sin(t*1.7)
   rim.position.set(smoothed.x,wave(smoothed.x,smoothed.z)+.09,smoothed.z);rim.scale.set(size*.8,1,size);rim.rotation.y=smoothed.yaw
   if(random()<dt*14*(b.r+.2)){at.set((random()-.5)*5,2.2+random()*.8,(random()-.7)*6).applyEuler(head.rotation).add(head.position);shed(at)}
  }
  return {head:head.position,rear:b.r,arms}
 }
 function settle(dt){
  for(let i=pieces.length-1;i>=0;i--){
   const p=pieces[i];p.age+=dt
   p.vy-=dt*(p.wet?1.2:9.8)
   if(p.wet)p.vy=max(p.vy,-1.4)
   const move=at.set(p.drift.x*dt,p.vy*dt,p.drift.z*dt)
   for(const [j,q] of p.spine.entries()){
    q.add(move)
    if(!p.wet){q.x+=sin(p.age*17+j*.4)*.035;q.z+=cos(p.age*14+j*.3)*.035}
   }
   p.middle.add(move)
   if(!p.wet&&p.middle.y<wave(p.middle.x,p.middle.z)){p.wet=true;p.drift.multiplyScalar(.2);p.vy*=.15;return_.push(p.middle.clone())}
   p.shape(p.spine,axis)
   if(p.age>9){p.mesh.removeFromParent();p.mesh.geometry.dispose();pieces.splice(i,1)}
  }
  let m=0
  for(const d of fall){
   if(d.p.y>-5){d.v+=dt*9.8;d.p.y-=d.v*dt;if(d.p.y<wave(d.p.x,d.p.z))d.p.y=-99}
   dummy.position.copy(d.p);dummy.quaternion.identity();dummy.scale.set(d.s,d.s*(1+min(2.5,d.v*.5)),d.s);if(d.p.y<-5)dummy.scale.setScalar(0);dummy.updateMatrix()
   drops.setMatrixAt(m++,dummy.matrix)
  }
  drops.instanceMatrix.needsUpdate=true
  return return_.splice(0)
 }
 const return_=[]
 return {root,draw,settle,
  // It has gone under. What was cut from it is still falling.
  sunk(){head.visible=suckers.visible=false;for(const a of arms)a.mesh.visible=false;for(const r of rims)r.visible=false},
  hide(){root.visible=false;smoothed.x=null;for(const a of arms){a.act='idle';a.last=null}for(const p of pieces.splice(0)){p.mesh.removeFromParent();p.mesh.geometry.dispose()}for(const d of fall)d.p.y=-99},
  // Where a thing is, for the sound of it.
  tip:i=>arms[i].spine[rings-1]}
}
