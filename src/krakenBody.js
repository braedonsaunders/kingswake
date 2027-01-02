// The Deep-Maw Kraken as it is drawn: one body with a web of skin between eight
// thick arms, a head as big as a boat with wide cold eyes and a black beak, and the
// water it breaks. The arms go wherever the shared poses put them.
import * as T from 'three/webgpu'
import {seeded} from '../shared/rules.js'
import {armPath,armCount,body,radius,points,gripOf,bulk} from '../shared/kraken.js'
import {toWorld} from '../shared/monsters.js'
import {hide,wet,limb,resample,smooth} from './monsterSkin.js'

const {sin,cos,PI,max,min,hypot,abs,atan2,exp,random,sign}=Math
// A whole arm, root to tip, in metres: near enough to lay the hide out by.
const long=33
const back=new T.Color(0x3c1a24),flank=new T.Color(0x6c2f38),belly=new T.Color(0xc99c8c),tipTint=new T.Color(0x2a0f1b),gum=new T.Color(0x22070c),flesh=new T.Color(0x76293a)

const eyeWays=[-1,1].map(side=>new T.Vector3(side*.64,.19,.74).normalize()),mouthWay=new T.Vector3(0,-.34,.94).normalize()
const knots=(()=>{const rand=seeded(5);return Array.from({length:70},()=>new T.Vector3(rand()*2-1,rand()*1.4-.4,rand()*2-1).normalize()).filter(k=>eyeWays.every(eye=>k.distanceTo(eye)>.48))})()
// Where the head's skin lies in the direction v, and what colour it is there.
function surface(v,point,tint){
 const aft=max(0,-v.z),fore=max(0,v.z)
 let r=1
 // Folds run back along the mantle, and warts stand on them.
 r+=.035*sin(atan2(v.y,v.x)*13+v.z*5)*smooth(.1,.8,aft)
 r+=.022*sin(v.z*31+v.x*4)*smooth(.2,.9,aft)
 // Nothing stands up between the eyes: it has no brow to frown with.
 const brow=smooth(.05,.35,v.z)*smooth(-.25,0,v.y)*(1-smooth(.5,.75,abs(v.x)))
 for(const k of knots){const d=v.distanceToSquared(k);if(d<.03)r+=.07*(1-d/.03)**2*(1-brow)}
 let socket=0
 for(const eye of eyeWays)socket=max(socket,exp(-(((v.distanceTo(eye)-.31)/.09)**2)))
 r+=.1*exp(-((v.x/.09)**2))*smooth(.2,.9,v.y)*smooth(.1,-.4,v.z)
 point.set(v.x*r*3.05*(1-.5*aft*aft),v.y*r*(v.y>0?2.75:2.1)+aft*aft*2.3,v.z*r*(v.z>0?3:5.6))
 if(fore>.35&&v.y<0)point.y-=smooth(.35,.9,fore)*smooth(0,.6,-v.y)*.7
 // Pale underneath, but dark about the mouth.
 const under=smooth(.05,-.55,v.y)*(1-smooth(.4,.85,v.z)*.9),mottle=.5+.5*sin(v.x*9+sin(v.z*7)*2)*sin(v.z*11+v.y*5)
 return tint.copy(back).lerp(flank,mottle*.8*(1-brow*.6)).lerp(belly,under*.85).lerp(tipTint,socket*.8)
}
function coloured(g,paint){
 g.setAttribute('color',new T.BufferAttribute(paint,3));g.computeVertexNormals()
 return g
}
// How far the head is drawn in round the mouth: a funnel, not a hole.
const funnel=angle=>1.2*smooth(.56,.1,angle)
function headShape(skin){
 const g=new T.SphereGeometry(1,96,72),p=g.attributes.position,colour=new Float32Array(p.count*3),tint=new T.Color(),v=new T.Vector3(),q=new T.Vector3()
 for(let i=0;i<p.count;i++){
  surface(v.fromBufferAttribute(p,i).normalize(),q,tint)
  const angle=v.angleTo(mouthWay)
  q.addScaledVector(mouthWay,-funnel(angle));tint.lerp(flesh,smooth(.44,.22,angle))
  p.setXYZ(i,q.x,q.y,q.z);colour.set([tint.r,tint.g,tint.b],i*3)
 }
 const uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*8,uv.getY(i)*5)
 const mesh=new T.Mesh(coloured(g,colour),wet(skin))
 mesh.castShadow=mesh.receiveShadow=true;mesh.name='Kraken mantle'
 return mesh
}
// The eyes: wide, level and lidless, set into the hide so that only a narrow
// rim stands round each. Both are cut to the very curve of the head.
function eyeTexture(){
 const c=document.createElement('canvas');c.width=c.height=256
 const x=c.getContext('2d'),rand=seeded(31)
 x.fillStyle='#0b0d09';x.fillRect(0,0,256,256)
 const iris=x.createRadialGradient(128,128,8,128,128,124)
 iris.addColorStop(0,'#b4bca4');iris.addColorStop(.55,'#808a70');iris.addColorStop(.84,'#3a4436');iris.addColorStop(1,'#0b0d09')
 x.fillStyle=iris;x.beginPath();x.arc(128,128,124,0,2*PI);x.fill()
 for(let i=0;i<300;i++){
  const a=rand()*2*PI,from=24+rand()*40,to=from+16+rand()*50
  x.strokeStyle=rand()<.5?'rgba(206,218,190,.24)':'rgba(18,26,20,.45)';x.lineWidth=.6+rand()*1.8
  x.beginPath();x.moveTo(128+cos(a)*from,128+sin(a)*from);x.lineTo(128+cos(a)*to,128+sin(a)*to);x.stroke()
 }
 // The pupil: one flat level slit, a little fuller at the ends.
 x.fillStyle='#010201';x.beginPath()
 x.moveTo(40,115);x.quadraticCurveTo(128,123,216,115);x.quadraticCurveTo(232,128,216,141)
 x.quadraticCurveTo(128,133,40,141);x.quadraticCurveTo(24,128,40,115);x.fill()
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 return t
}
// The glass of one eye and the rim round it, in the head's own measure.
function eyeShapes(dir){
 const along=new T.Vector3(0,1,0).cross(dir).normalize().applyAxisAngle(dir,.12*sign(dir.x)),up=new T.Vector3().crossVectors(dir,along)
 const way=new T.Vector3(),normal=new T.Vector3(),tint=new T.Color()
 // x and y run from -1 to 1 across the eye; out is how far off the skin.
 const at=(x,y,out,point)=>{
  way.copy(dir).addScaledVector(along,x*.33).addScaledVector(up,y*.17).normalize()
  surface(way,point,tint)
  return point.addScaledVector(normal.set(point.x/9.3,point.y/7.6,point.z/9).normalize(),out)
 }
 const sheet=(rings,ring,paint)=>{
  const around=64,position=[],uv=[],colour=[],index=[],point=new T.Vector3()
  for(let i=0;i<=rings;i++)for(let j=0;j<=around;j++){
   const a=j/around*2*PI,[r,out]=ring(i),x=cos(a)*r,y=sin(a)*r
   at(x,y,out,point);position.push(point.x,point.y,point.z);uv.push(.5+x/2,.5+y/2)
   if(paint){paint(i,tint);colour.push(tint.r,tint.g,tint.b)}
   if(i&&j){const k=i*(around+1)+j,p=k-around-1;index.push(p-1,k-1,p,p,k-1,k)}
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index)
  if(paint)g.setAttribute('color',new T.Float32BufferAttribute(colour,3))
  g.computeVertexNormals()
  return g
 }
 const profile=[[.97,.03],[1.02,.08],[1.08,.085],[1.15,.05],[1.25,0]]
 return {
  glass:sheet(12,i=>{const r=i/12;return [r,.035+.05*(1-r*r)]}),
  rim:sheet(profile.length-1,i=>profile[i],(i,tint)=>{const far=i/(profile.length-1);tint.lerpColors(tipTint,back,smooth(.1,.75,far))}),
  centre:at(0,0,0,new T.Vector3()),along,up
 }
}
// One jaw of the beak, pointing along +z from its hinge. It has a keel down
// its back and hooks hard over toward the other, and its horn is pitted and
// ridged with age.
function mandible(top,size,horn){
 const rows=36,around=44,position=[],colour=[],index=[],tint=new T.Color(),root=new T.Color(0x1a0d06),point=new T.Color(0x030201),scar=new T.Color(0x2a180d)
 for(let i=0;i<=rows;i++){
  const s=i/rows,w=(.66*(1-s)**.9+.006)*size,h=(.46*(1-s)**.7+.006)*size
  const y=top*(.3-1.05*s**2.6)*size,z=s*1.15*size
  for(let j=0;j<=around;j++){
   const a=j/around*2*PI,c=cos(a),up=sin(a)*top
   const grain=sin(a*17+sin(s*31)*2)*sin(s*53+a*5),ridge=sin(s*40+sin(a*3)*1.5)
   const k=1+(.035*grain+.022*ridge)*(1-s*.7)
   position.push(c*w*abs(c)**.25*k,y+top*h*up*(up>0?1+.5*(1-abs(c))**2:.25)*k,z);tint.copy(root).lerp(point,smooth(.05,.6,s)).lerp(scar,max(0,grain*ridge)*.5*(1-s))
   colour.push(tint.r,tint.g,tint.b)
   if(i&&j){const q=i*(around+1)+j,p=q-around-1;index.push(p-1,p,q-1,p,q,q-1)}
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('color',new T.Float32BufferAttribute(colour,3));g.setIndex(index);g.computeVertexNormals()
 const m=new T.Mesh(g,horn);m.castShadow=true
 return m
}
// The mouth: flesh that grows out of the skin of the head, folding in round the
// beak, so there is nowhere to see a join.
function mouthParts(skin){
 const around=96,deep=22,e1=new T.Vector3(1,0,0),e2=new T.Vector3().crossVectors(mouthWay,e1).normalize()
 const way=new T.Vector3(),point=new T.Vector3(),tint=new T.Color(),centre=new T.Vector3()
 surface(mouthWay,centre,tint)
 const position=new Float32Array((around+1)*(deep+1)*3),colour=new Float32Array(position.length),uv=[],index=[]
 const geometry=new T.BufferGeometry()
 for(let i=0;i<=deep;i++)for(let j=0;j<=around;j++){
  uv.push(j/around*6,i/deep*1.5)
  if(i&&j){const k=i*(around+1)+j,p=k-around-1;index.push(p-1,k-1,p,p,k-1,k)}
 }
 geometry.setAttribute('position',new T.BufferAttribute(position,3).setUsage(T.DynamicDrawUsage))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setAttribute('color',new T.BufferAttribute(colour,3));geometry.setIndex(index)
 function shape(gape){
  for(let i=0;i<=deep;i++)for(let j=0;j<=around;j++){
   const t=i/deep,a=j/around*2*PI,inner=.015+gape*.31,angle=inner+(.52-inner)*t
   way.copy(mouthWay).multiplyScalar(cos(angle)).addScaledVector(e1,sin(angle)*cos(a)*1.16).addScaledVector(e2,sin(angle)*sin(a)*(.66+.28*gape)).normalize()
   surface(way,point,tint)
   // Ring inside ring of wet folds lying in the funnel. Shut, the inmost
   // curl up and over the beak.
   const rings=max(0,sin(t*PI*3.5+1.1*sin(a*5+1)+.5*sin(a*11)))**.5,creases=.5+.5*cos(a*19+sin(a*3)*2),fade=smooth(1,.7,t)
   point.addScaledVector(mouthWay,-funnel(way.angleTo(mouthWay))+.95*(1-gape)*(1-t)**2)
   point.addScaledVector(way,.03+(.28*rings+.1*creases*(1-t*.5))*fade)
   const k=(i*(around+1)+j)*3
   position[k]=point.x;position[k+1]=point.y;position[k+2]=point.z
   tint.lerp(flesh,smooth(.72,.35,t)*(.35+.65*rings)).lerp(gum,smooth(.5,.05,t)*(1-gape)).multiplyScalar(1-fade*(.6*(1-rings)+.2*(1-creases)))
   colour[k]=tint.r;colour[k+1]=tint.g;colour[k+2]=tint.b
  }
  geometry.attributes.position.needsUpdate=true;geometry.computeVertexNormals()
 }
 shape(0)
 const group=new T.Group()
 const lips=new T.Mesh(geometry,wet(skin,{side:T.DoubleSide}));lips.castShadow=lips.receiveShadow=true;lips.frustumCulled=false;group.add(lips)
 const jaws=new T.Group();jaws.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),mouthWay);group.add(jaws)
 const horn=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.6,metalness:0,specularIntensity:.12,side:T.DoubleSide})
 const upper=mandible(1,1.1,horn),lower=mandible(-1,.8,horn);upper.position.y=.12;lower.position.y=-.23;jaws.add(upper,lower)
 let open=0
 // The beak waits deep among the folds and comes forward to be bared.
 const set=g=>{upper.rotation.x=-.55*g;lower.rotation.x=.6*g;jaws.position.copy(centre).addScaledVector(mouthWay,-1.8+1.3*g)}
 set(0)
 return {group,
  gape(g){
   set(g)
   if(abs(g-open)>.015){open=g;shape(g)}
  }}
}
// The thick of the body under the head, swelling out where each arm leaves it.
const face=.95,ways=Array.from({length:armCount},(_,i)=>face+(i+.5)/armCount*2*(PI-face))
const girth=[[1.4,2.2],[.5,4.1],[-.8,5.5],[-2.6,6.3],[-5,6],[-8.5,4.4],[-12,1.4]]
function trunkShape(skin){
 const around=96,position=[],colour=[],uv=[],index=[],tint=new T.Color()
 const rows=girth.length*8-7
 for(let i=0;i<rows;i++){
  const k=min(girth.length-2,(i/8)|0),f=i/8-k,[y0,r0]=girth[k],[y1,r1]=girth[k+1],y=y0+(y1-y0)*f,r=r0+(r1-r0)*f
  for(let j=0;j<=around;j++){
   // d is measured from the side that faces her, which is left clear for the mouth.
   const d=j/around*2*PI
   let swell=0
   for(const w of ways)swell=max(swell,exp(-((atan2(sin(d-w),cos(d-w))/.2)**2)))
   const fore=max(0,cos(d)),R=r*(1+.24*swell*smooth(1.4,-2,y))*(1-.54*fore**3*smooth(-5,-.5,y))*(1+.02*sin(d*13+y*1.7)+.008*sin(d*29-y*3)+.05*sin(y*4.6+sin(d*5)*1.6)*fore+.035*max(0,sin(d*23+sin(y*2.3)*2))**3)
   position.push(-sin(d)*R,y,cos(d)*R)
   tint.copy(back).lerp(flank,.5+.5*sin(d*7+sin(y*2))*sin(y*1.7+d*5)).lerp(tipTint,(1-swell)*.25+fore**4*.3)
   colour.push(tint.r,tint.g,tint.b);uv.push(j/around*14,y*.45)
   if(i&&j){const q=i*(around+1)+j,p=q-around-1;index.push(p-1,p,q-1,p,q,q-1)}
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index)
 const m=new T.Mesh(coloured(g,new Float32Array(colour)),wet(skin,{side:T.DoubleSide}))
 m.castShadow=m.receiveShadow=true;m.name='Kraken body'
 return m
}
// Skin stretched between two arms from the root outward, sagging and scalloped.
const rows=12,across=10
function webShape(material){
 const n=(rows+1)*(across+1),position=new Float32Array(n*3),colour=new Float32Array(n*3),uv=new Float32Array(n*2),index=[],tint=new T.Color()
 for(let i=0;i<=rows;i++)for(let j=0;j<=across;j++){
  const k=i*(across+1)+j,v=j/across,edge=sin(PI*v)
  tint.copy(back).lerp(flank,.45+.4*sin(i*1.7+j*2.3)*sin(i*.9-j)).lerp(belly,edge*.28).lerp(tipTint,(i/rows)**3*.6)
  colour.set([tint.r,tint.g,tint.b],k*3);uv.set([v*3,i/rows*3],k*2)
  if(i&&j){const p=k-across-1;index.push(p-1,k-1,p,p,k-1,k)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(position,3).setUsage(T.DynamicDrawUsage))
 g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(colour,3));g.setIndex(index)
 const mesh=new T.Mesh(g,material);mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true
 const a=new T.Vector3(),b=new T.Vector3()
 // A and B are the two arms' spines; reach is how far out the skin goes.
 return {mesh,shape(A,B,centre,reach){
  const last=A.length-1
  for(let i=0;i<=rows;i++)for(let j=0;j<=across;j++){
   const v=j/across,edge=sin(PI*v),u=.05+i/rows*(reach-.05)*(1-.4*edge),at=u*last,f=at-(at|0),k=at|0
   a.lerpVectors(A[k],A[min(last,k+1)],f);b.lerpVectors(B[k],B[min(last,k+1)],f)
   a.lerp(b,v)
   b.subVectors(centre,a).setY(0).normalize()
   a.addScaledVector(b,edge*(.3+1.6*u));a.y-=edge*(.15+1.5*u)+.08*sin(i*2+j*3)*edge
   a.toArray(position,(i*(across+1)+j)*3)
  }
  g.attributes.position.needsUpdate=true;g.computeVertexNormals()
 }}
}
export function makeKraken(scene,{quality,wave,wash}){
 const low=quality==='low'
 const skin=hide(911,low?256:512),material=wet(skin)
 const rings=low?104:168,around=low?14:20,cups=low?26:44
 const root=new T.Group();root.name='Deep-Maw Kraken';scene.add(root)
 // Head: its own group, turned to face the ship it has come for.
 const head=new T.Group();head.scale.setScalar(bulk);root.add(head)
 head.add(headShape(skin))
 const trunk=trunkShape(skin);root.add(trunk)
 // Each eye has its own picture, so each pupil can turn.
 const iris=eyeTexture()
 const eyes=eyeWays.map((dir,i)=>{
  const map=i?iris.clone():iris,{glass,rim,...eye}=eyeShapes(dir)
  const lamp=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.1,roughness:.06})
  const edge=new T.Mesh(rim,material);edge.castShadow=edge.receiveShadow=true
  head.add(new T.Mesh(glass,lamp),edge)
  return {...eye,map,lamp}
 })
 const mouth=mouthParts(skin);head.add(mouth.group)
 // Arms.
 const shade=(c,u,a)=>{
  const k=cos(a),mottle=.5+.5*sin(u*71+a*2)*sin(u*29-a*4)
  c.copy(back).lerp(flank,mottle*.85).lerp(belly,smooth(-.15,-.8,k)).lerp(tipTint,smooth(.72,1,u)*.7)
 }
 const arms=Array.from({length:armCount},(_,id)=>{
  const l=limb(material,rings,around,shade,u=>radius(u,{thick:id%2?1:.86}),long)
  l.mesh.name='Kraken arm '+id;root.add(l.mesh)
  return {...l,spine:Array.from({length:rings},()=>new T.Vector3()),local:Array.from({length:points},()=>new T.Vector3()),act:'idle',last:null,out:false,grip:0,hug:null}
 })
 const webbing=wet(skin,{side:T.DoubleSide,roughness:.5})
 const webs=Array.from({length:armCount-1},()=>{const w=webShape(webbing);root.add(w.mesh);return w})
 // Suckers: soft pale cups with a dark mouth, two rows down each belly.
 const profile=[[0,.1],[.38,.12],[.56,.36],[.76,.52],[.94,.42],[1.04,.18],[.98,-.16]].map(([x,y])=>new T.Vector2(x,y))
 const cupShape=new T.LatheGeometry(profile,low?9:14),cupPaint=new Float32Array(cupShape.attributes.position.count*3),cupTint=new T.Color()
 for(let i=0;i<cupShape.attributes.position.count;i++){
  const v=cupShape.attributes.position,d=hypot(v.getX(i),v.getZ(i))
  cupTint.set(d<.4?0x6b333b:d<.9?0xae877c:0x855650);cupPaint.set([cupTint.r,cupTint.g,cupTint.b],i*3)
 }
 cupShape.setAttribute('color',new T.BufferAttribute(cupPaint,3))
 const suckers=new T.InstancedMesh(cupShape,new T.MeshStandardMaterial({vertexColors:true,roughness:.55,side:T.DoubleSide}),armCount*cups*2)
 suckers.frustumCulled=false;suckers.receiveShadow=true;suckers.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(suckers)
 // The outer part of an arm that has been cut off, falling.
 const pieces=[]
 function sever(arm){
  const piece=limb(material,40,14,(c,u,a)=>shade(c,.4+u*.6,a),u=>radius(.4+u*.6,arm.thick),long*.6)
  const spine=Array.from({length:40},(_,i)=>arm.spine[Math.round(rings*.4+i/39*(rings*.6-1))].clone())
  const middle=spine.reduce((s,q)=>s.add(q),new T.Vector3()).divideScalar(spine.length)
  root.add(piece.mesh)
  pieces.push({...piece,spine,middle,age:0,vy:3,drift:new T.Vector3((random()-.5)*5,0,(random()-.5)*5),wet:false})
 }
 // Water running off whatever has just come up, in strings.
 const dropCount=low?300:1100
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,6,5),new T.MeshStandardMaterial({color:0xdcebee,roughness:.08,metalness:.1,transparent:true,opacity:.4,depthWrite:false}),dropCount)
 drops.frustumCulled=false;drops.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(drops)
 const fall=Array.from({length:dropCount},()=>({p:new T.Vector3(0,-99,0),v:0,s:0}))
 let nextDrop=0
 const shed=(p,spread=.5)=>{const d=fall[nextDrop++%dropCount];d.p.copy(p);d.p.x+=(random()-.5)*spread;d.p.z+=(random()-.5)*spread;d.v=random()*.8;d.s=.016+random()*.03}
 const dummy=new T.Object3D(),out=new T.Vector3(),axis=new T.Vector3(0,1,0),up=new T.Vector3(),hint=new T.Vector3(),centre=new T.Vector3(),at=new T.Vector3()
 // From her frame to the lake. What lies near the planks rides with them,
 // roll and all; what is well off her stays level with the water.
 function place(s,hull,q,target){
  const w=toWorld(s,q.x,q.z),near=hull?.root?1-smooth(1,7,hypot(max(0,abs(q.x)-hull.beam/2),max(0,abs(q.z)-hull.length/2))):0
  target.set(w.x,q.y,w.z)
  if(near>0){at.set(q.x,q.y,q.z).applyMatrix4(hull.root.matrixWorld);target.lerp(at,near)}
  return target
 }
 const smoothed={x:null,z:0,yaw:0}
 const roar={age:9,long:0}
 let age=0
 // Where an arm goes through the skin of the lake, and what lies below it.
 function stir(drawn,water){
  let crossed=0,under=null
  for(let j=2;j<rings;j+=1){
   const a=drawn.spine[j-1],c=drawn.spine[j],r=drawn.frames[j].r,h=wave(c.x,c.z)
   if(crossed<2&&(a.y-wave(a.x,a.z))*(c.y-h)<0){
    crossed++
    water.froth(c.x,c.z,r*1.05,r*1.4+1.5,.85)
   }
   if(j%8===0){
    const deep=h-c.y
    if(deep>.4&&under)water.shade(under.x,under.z,c.x,c.z,r*1.5+.4,min(.62,deep)*exp(-deep/9))
    under=c
   }
  }
 }
 // frames(id) gives her pose and her model. t runs on the lake's clock.
 function draw(m,frames,t,dt){
  root.visible=suckers.visible=true
  const host=frames(m.ship)
  if(!host)return null
  const b=body(m,host.pose,t),w=toWorld(host.pose,b.x,b.z),toward=atan2(host.pose.x-w.x,host.pose.z-w.z)
  if(smoothed.x==null||hypot(w.x-smoothed.x,w.z-smoothed.z)>25){smoothed.x=w.x;smoothed.z=w.z;smoothed.yaw=toward;age=0}
  age+=dt;roar.age+=dt
  const k=1-exp(-dt*8)
  smoothed.x+=(w.x-smoothed.x)*k;smoothed.z+=(w.z-smoothed.z)*k
  smoothed.yaw+=atan2(sin(toward-smoothed.yaw),cos(toward-smoothed.yaw))*(1-exp(-dt*2))
  const shift={x:smoothed.x-w.x,z:smoothed.z-w.z}
  centre.set(smoothed.x,b.y,smoothed.z)
  head.position.copy(centre);head.position.y+=.6
  head.rotation.set(-.12-.2*b.r+.03*sin(t*.8),smoothed.yaw,.022*sin(t*.6),'YXZ')
  head.visible=trunk.visible=b.u>.01
  // Its shoulders stay low when the head comes up out of them.
  trunk.position.copy(centre);trunk.position.y-=2.7*b.r;trunk.rotation.y=smoothed.yaw
  // The pupils stay on the ship.
  head.updateMatrixWorld()
  for(const e of eyes){
   e.lamp.emissiveIntensity=.09+.17*b.r
   head.worldToLocal(at.set(host.pose.x,3,host.pose.z)).sub(e.centre).normalize()
   e.map.offset.set(-max(-.12,min(.12,at.dot(e.along)*.2)),-max(-.1,min(.1,at.dot(e.up)*.2)))
  }
  // Open while it roars, and working a little the rest of the time.
  const shout=roar.age<roar.long?min(1,roar.age*5)*smooth(0,.5,roar.long-roar.age):0
  mouth.gape(min(1,shout*(.9+.1*sin(t*23))+.05*max(0,sin(t*.7))**6))
  let n=0
  const water=wash()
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
   drawn.out=!gone&&arm.act!=='cut'
   if(gone){for(let j=0;j<cups*2;j++){dummy.scale.setScalar(0);dummy.updateMatrix();suckers.setMatrixAt(n++,dummy.matrix)}continue}
   resample(drawn.local,drawn.spine)
   // The back of the arm faces away from the body where it leaves it, and
   // rolls over to put its belly to whatever it lies against.
   up.subVectors(drawn.spine[0],centre).setY(0).normalize().addScaledVector(axis,.35)
   const grip=gripOf(frame.pose,arm,t,m)
   drawn.grip+=((grip?1:0)-drawn.grip)*(1-exp(-dt*7))
   if(grip)drawn.hug=grip
   const hug=drawn.hug,mast=hug?.mast&&toWorld(frame.pose,hug.mast.x,hug.mast.z)
   const held=j=>hug?drawn.grip*smooth(hug.from-.1,hug.from+.06,j/(rings-1)):0
   drawn.shape(drawn.spine,up,drawn.grip>.01&&((j,back)=>{
    const h=held(j)
    if(h<=0)return
    if(mast)hint.set(drawn.spine[j].x-mast.x,0,drawn.spine[j].z-mast.z).normalize()
    else hint.copy(axis)
    back.lerp(hint,h)
   }))
   for(let j=0;j<cups;j++){
    const u=.08+.89*j/cups,ring=Math.round(u*(rings-1)),f=drawn.frames[ring],flat=held(ring)
    for(const s of [-1,1]){
     const a=PI+s*.36
     out.copy(f.n).multiplyScalar(cos(a)).addScaledVector(f.b,sin(a))
     dummy.position.copy(f.p).addScaledVector(out,f.r*(.94-.07*flat)).addScaledVector(f.t,s*.12*f.r)
     dummy.quaternion.setFromUnitVectors(axis,out)
     // Pressed to the wood a cup spreads and flattens.
     const size=f.r*(arm.act==='cut'&&u>.38?0:.29)
     dummy.scale.set(size*(1+.3*flat),size*(1-.62*flat),size*(1+.3*flat));dummy.updateMatrix()
     suckers.setMatrixAt(n++,dummy.matrix)
    }
   }
   stir(drawn,water)
   // Just up, it streams; later it only drips.
   const pouring=age<9||arm.back&&t-arm.t0<6?6:.35
   for(let j=8;j<rings;j+=4){
    const c=drawn.spine[j]
    if(c.y>.6&&random()<dt*.5*pouring)shed(c,drawn.frames[j].r*1.6)
   }
  }
  suckers.instanceMatrix.needsUpdate=true
  for(const [i,web] of webs.entries()){
   const one=arms[i],two=arms[i+1]
   web.mesh.visible=head.visible&&one.mesh.visible&&two.mesh.visible
   if(web.mesh.visible)web.shape(one.spine,two.spine,centre,one.out&&two.out?.38:.16)
  }
  if(head.visible){
   // The body's own churn, the swell it pushes up, and rings running out.
   const ahead={x:sin(smoothed.yaw),z:cos(smoothed.yaw)},surfacing=b.y>-5
   water.shade(smoothed.x-ahead.x*6,smoothed.z-ahead.z*6,smoothed.x+ahead.x*1.5,smoothed.z+ahead.z*1.5,7,(surfacing?.35:.85)*smooth(-22,-6,b.y))
   if(surfacing){
    water.froth(smoothed.x,smoothed.z,5.6,10,.55+.35*b.r+(m.phase==='rise'?.3:0))
    for(const phase of [0,.5]){
     const p=(t*.2+phase)%1
     water.ring(smoothed.x,smoothed.z,8+p*16,.8+p*1.6,(1-p)*(1-p)*(m.phase==='rise'?1.2:.6))
    }
   }
   if(m.phase==='rise')water.swell(smoothed.x,smoothed.z,11,.9*sin(PI*min(1,(t-m.at)/m.dur)))
   if(surfacing&&random()<dt*22*(b.r+.25)){at.set((random()-.5)*5,2+random()*.8,(random()-.7)*6).multiplyScalar(bulk).applyEuler(head.rotation).add(head.position);shed(at,1)}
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
    if(!p.wet){q.x+=sin(p.age*17+j*.3)*.05;q.z+=cos(p.age*14+j*.22)*.05}
   }
   p.middle.add(move)
   if(!p.wet&&p.middle.y<wave(p.middle.x,p.middle.z)){p.wet=true;p.splashed=p.age;p.drift.multiplyScalar(.2);p.vy*=.15;return_.push(p.middle.clone())}
   if(p.wet&&p.age-p.splashed<4)wash().froth(p.middle.x,p.middle.z,2,5.5,1-(p.age-p.splashed)/4)
   p.shape(p.spine,axis)
   if(p.age>9){p.mesh.removeFromParent();p.mesh.geometry.dispose();pieces.splice(i,1)}
  }
  let m=0
  for(const d of fall){
   if(d.p.y>-5){d.v+=dt*9.8;d.p.y-=d.v*dt;if(d.p.y<wave(d.p.x,d.p.z))d.p.y=-99}
   dummy.position.copy(d.p);dummy.quaternion.identity();dummy.scale.set(d.s,d.s*(1.6+min(3.5,d.v*.5)),d.s);if(d.p.y<-5)dummy.scale.setScalar(0);dummy.updateMatrix()
   drops.setMatrixAt(m++,dummy.matrix)
  }
  drops.instanceMatrix.needsUpdate=true
  return return_.splice(0)
 }
 const return_=[]
 // An eye that would sit inside an arm is pushed out to its skin.
 function clear(eye){
  for(let pass=0;pass<2;pass++)for(const a of arms)if(a.mesh.visible)for(const f of a.frames){
   const room=f.r+.35,d=eye.distanceTo(f.p)
   if(d<room&&d>.01)eye.addScaledVector(out.subVectors(eye,f.p),(room-d)/d)
  }
 }
 return {root,draw,settle,clear,
  // Its mouth stands open for as long as the sound lasts.
  roar(seconds=1.8){roar.age=0;roar.long=seconds},
  // It has gone under. What was cut from it is still falling.
  sunk(){head.visible=trunk.visible=suckers.visible=false;for(const a of arms)a.mesh.visible=false;for(const w of webs)w.mesh.visible=false},
  hide(){root.visible=false;smoothed.x=null;for(const a of arms){a.act='idle';a.last=null;a.grip=0}for(const p of pieces.splice(0)){p.mesh.removeFromParent();p.mesh.geometry.dispose()}for(const d of fall)d.p.y=-99},
  // Where a thing is, for the sound of it.
  tip:i=>arms[i].spine[rings-1]}
}
