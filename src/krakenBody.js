// The Deep-Maw Kraken as it is drawn: a horned and warted head as big as a boat,
// going over into a mantle that lies out behind it like an upturned hull, eight
// thick arms with a web of skin between them rooted round the mouth, and the
// water it breaks. The arms go wherever the shared poses put them.
import * as T from 'three/webgpu'
import {attribute,uniform,positionLocal,normalLocal,vec3,mix,sin as nodeSin,cos as nodeCos} from 'three/tsl'
import {seeded} from '../shared/rules.js'
import {armPath,armCount,body,radius,points,gripOf,bulk,headTurn,heave} from '../shared/kraken.js'
import {toWorld} from '../shared/monsters.js'
import {hide,wet,limb,resample,smooth} from './monsterSkin.js'

const {sin,cos,PI,max,min,hypot,abs,atan2,exp,random,sign,floor}=Math
// A whole arm, root to tip, in metres: near enough to lay the hide out by.
const long=33
const back=new T.Color(0x3c1a24),flank=new T.Color(0x7a3530),belly=new T.Color(0xc99c8c),tipTint=new T.Color(0x24100f),gum=new T.Color(0x0c0204),flesh=new T.Color(0x47141a)
const eyeWays=[-1,1].map(side=>new T.Vector3(side*.64,.19,.74).normalize()),mouthWay=new T.Vector3(0,-.34,.94).normalize()
const bump=(x,at,wide)=>exp(-(((x-at)/wide)**2))
// Value noise in the round, so the hide has its lumps at the scale of a man.
function noise3(seed){
 const rand=seeded(seed),t=Float32Array.from({length:4096},rand)
 const at=(i,j,k)=>t[((i*73856093)^(j*19349663)^(k*83492791))&4095]
 return (x,y,z)=>{
  const i=floor(x),j=floor(y),k=floor(z),u=smooth(0,1,x-i),v=smooth(0,1,y-j),w=smooth(0,1,z-k),m=(a,b,t)=>a+(b-a)*t
  return m(m(m(at(i,j,k),at(i+1,j,k),u),m(at(i,j+1,k),at(i+1,j+1,k),u),v),m(m(at(i,j,k+1),at(i+1,j,k+1),u),m(at(i,j+1,k+1),at(i+1,j+1,k+1),u),v),w)
 }
}
const grain=noise3(77)
const fbm=(x,y,z)=>grain(x,y,z)*.6+grain(x*2.7+3,y*2.7,z*2.7)*.28+grain(x*7.1,y*7.1+9,z*7.1)*.12
// How far the mantle lies out behind, and how much of any part of the hide
// comes up with the head. The rest stays where it floats.
const stern=13
const raised=v=>smooth(-.55,-.05,v.z)*max(smooth(-.8,-.45,v.y),smooth(.35,.6,v.z)*smooth(-.97,-.8,v.y))
// Where the skin lies in the direction v from the middle of the head, and what
// colour it is there: rough, warted, netted with creases, folded at the neck.
function surface(v,point,tint){
 const aft=max(0,-v.z),behind=smooth(0,.35,aft),long=1+3*aft,round=hypot(v.x,v.y)||1e-6
 const wander=fbm(v.x*3,v.y*3,v.z*3)*7
 const neck=max(bump(aft,.13,.1),smooth(-.5,-.8,v.y)*smooth(-.3,.1,v.z))
 const lump=fbm(v.x*3.3,v.y*3.3,v.z*3.3*long)
 const wart=smooth(.58,.76,fbm(v.x*10+5,v.y*10,v.z*10*(1+2*aft)))
 const crease=smooth(.08,0,abs(fbm(v.x*6.5,v.y*6.5+2,v.z*6.5*(1+aft))-.5))
 let r=1+.13*(lump-.5)+.05*wart-.025*crease*(1-.8*behind)
 // Deep folds of loose flesh, and long wrinkles running down the mantle.
 r+=.12*(abs(sin((aft*3.2+v.y*1.6)*11+wander))-.6)*neck+.014*sin(atan2(v.y,v.x)*11+wander*.6)*behind
 // A knot of bone holds each eye, with a roll of hide round it and creases beyond.
 let socket=0
 for(const eye of eyeWays){
  const d=v.distanceTo(eye)
  r+=.14*bump(d,0,.4)+.07*bump(d,.38,.06)-.035*bump(d,.45,.028)+.035*bump(d,.52,.035)
  socket=max(socket,bump(d,.31,.07))
 }
 // A ridge over the crown and on down the mantle.
 r+=.09*bump(v.x,0,.09)*smooth(.35,.85,v.y/round)*(1-smooth(.2,.6,v.z))
 const drop=c=>2.1+2.5*smooth(0,-1,c)
 if(v.z>=0){
  point.set(v.x*r*3.05,v.y*r*(v.y>0?2.75:drop(v.y)),v.z*r*3)
  if(v.z>.35&&v.y<0)point.y-=smooth(.35,.9,v.z)*smooth(0,.6,-v.y)*.5
 }else{
  // Behind, it draws in at the neck, swells, and runs out to a blunt tail.
  const full=round**.72*(1+.2*bump(aft,.52,.24)-.1*bump(aft,.15,.07)),cx=v.x/round,cy=v.y/round
  point.set(cx*full*r*3.05,cy*full*r*(cy>0?2.75-.75*smooth(0,.45,aft):drop(cy)*(1-.45*smooth(0,.5,aft)))-1.5*aft*aft,-aft*(3+(stern-3)*smooth(0,.75,aft))*(1+(r-1)*.12))
 }
 // Below the water it spreads into the web the arms come out of.
 const skirt=1+.85*smooth(-.12,-.8,v.y)*(1-smooth(.45,.8,v.z))*(1-.6*behind)
 point.x*=skirt;point.z*=skirt
 const under=smooth(-.05,-.55,v.y)*(1-smooth(.4,.85,v.z)*.9)
 return tint.copy(back).lerp(flank,smooth(.34,.72,lump)*.95).lerp(belly,under*.7).lerp(belly,wart*.34)
  .lerp(tipTint,max(crease*(.8-.45*behind),socket*.85,neck*smooth(.5,.1,abs(sin((aft*3.2+v.y*1.6)*11+wander)))*.7))
}
// Which way the skin faces there.
const normalAt=(()=>{
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),one=new T.Vector3(),two=new T.Vector3(),way=new T.Vector3(),spare=new T.Color()
 return (v,out)=>{
  one.set(0,1,0).cross(v).normalize();two.crossVectors(v,one)
  surface(v,a,spare);surface(way.copy(v).addScaledVector(one,.02).normalize(),b,spare);surface(way.copy(v).addScaledVector(two,.02).normalize(),c,spare)
  return out.crossVectors(b.sub(a),c.sub(a)).normalize()
 }
})()
// How far the head is drawn in round the mouth: a funnel, not a hole.
// How far the head is drawn in round the mouth: a funnel, and deep.
const funnel=angle=>1.5*smooth(.56,.08,angle)
// The whole hide as one piece, drawn out from the mouth to the tail so that
// its one pinch is hidden in the maw.
function headShape(material,low){
 const rows=low?110:170,around=low?120:200,position=[],colour=[],uv=[],flex=[],index=[]
 const tint=new T.Color(),v=new T.Vector3(),q=new T.Vector3(),e1=new T.Vector3(1,0,0),e2=new T.Vector3().crossVectors(mouthWay,e1).normalize()
 for(let i=0;i<=rows;i++)for(let j=0;j<=around;j++){
  const angle=i/rows*PI,a=j/around*2*PI+PI/2
  v.copy(mouthWay).multiplyScalar(cos(angle)).addScaledVector(e1,sin(angle)*cos(a)).addScaledVector(e2,sin(angle)*sin(a)).normalize()
  surface(v,q,tint)
  // The maw is sunk into the head; the lips come down into it from the rim.
  q.addScaledVector(mouthWay,-funnel(angle));tint.lerp(gum,smooth(.4,.22,angle))
  const aft=max(0,-v.z)
  position.push(q.x,q.y,q.z);colour.push(tint.r,tint.g,tint.b);uv.push(j/around*14,angle*5+aft*aft*11)
  flex.push(raised(v),smooth(.15,.5,aft))
  if(i&&j){const k=i*(around+1)+j,p=k-around-1;index.push(p-1,k-1,p,p,k-1,k)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('color',new T.Float32BufferAttribute(colour,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('flex',new T.Float32BufferAttribute(flex,2));g.setIndex(index)
 g.computeVertexNormals()
 // No crease where the sheet meets itself.
 const n=g.attributes.normal,one=new T.Vector3(),two=new T.Vector3()
 for(let i=0;i<=rows;i++){
  const a=i*(around+1),b=a+around
  one.fromBufferAttribute(n,a).add(two.fromBufferAttribute(n,b)).normalize()
  n.setXYZ(a,one.x,one.y,one.z);n.setXYZ(b,one.x,one.y,one.z)
 }
 const mesh=new T.Mesh(g,material)
 mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.name='Kraken mantle'
 return mesh
}
// The hide again, for the one piece that bends: the front of it rears while the
// mantle lies on the water and breathes.
function bending(skin){
 const material=new T.MeshStandardNodeMaterial({vertexColors:true,map:skin.map,normalMap:skin.normalMap,normalScale:new T.Vector2(1.5,1.5),roughness:.34,metalness:0})
 const rise=uniform(0),pitch=uniform(0),breath=uniform(0),flex=attribute('flex','vec2'),p=positionLocal,c=nodeCos(pitch),s=nodeSin(pitch)
 const up=vec3(p.x,p.y.mul(c).sub(p.z.mul(s)).add(rise),p.y.mul(s).add(p.z.mul(c)))
 material.positionNode=mix(p,up,flex.x).add(normalLocal.mul(flex.y.mul(breath)))
 return {material,rise,pitch,breath}
}
// Horns of hide, each hooked back: two great ones over each eye, a crest down
// the crown and the mantle, and a scatter of lesser ones.
function hornShapes(material){
 const cone=new T.ConeGeometry(.5,1,12,8),p=cone.attributes.position,paint=new Float32Array(p.count*3),tint=new T.Color(),pale=new T.Color(0xa9806a)
 for(let i=0;i<p.count;i++){
  const y=p.getY(i)+.5,ridge=1+.14*sin(y*34+atan2(p.getZ(i),p.getX(i))*3)*(1-y)
  p.setXYZ(i,p.getX(i)*ridge,y,p.getZ(i)*ridge+y*y*.55)
  tint.copy(flank).lerp(tipTint,smooth(.1,.5,y)*.6).lerp(pale,smooth(.6,1,y));paint.set([tint.r,tint.g,tint.b],i*3)
 }
 cone.setAttribute('color',new T.BufferAttribute(paint,3));cone.computeVertexNormals()
 const rand=seeded(41),list=[],put=(x,y,z,high,wide)=>list.push({v:new T.Vector3(x,y,z).normalize(),high,wide})
 for(const side of [-1,1]){
  put(side*.6,.66,.46,1.7,.75);put(side*.74,.57,.3,1.15,.55);put(side*.47,.74,.52,.8,.42)
  put(side*.9,.34,.28,.6,.4)
 }
 for(let i=0;i<5;i++)put(0,.95-.02*i,.35-i*.17,.75-i*.04,.44)
 for(let i=0;i<9;i++)put((i%2?.07:-.07),.8-i*.02,-.3-i*.072,1.05-i*.075,.6-i*.035)
 while(list.length<96){
  const v=new T.Vector3(rand()*2-1,rand()*1.1-.15,rand()*2-1.2).normalize()
  if(v.angleTo(mouthWay)<.75||eyeWays.some(eye=>v.distanceTo(eye)<.5))continue
  list.push({v,high:.16+rand()*rand()*.4,wide:.16+rand()*.22})
 }
 const normal=new T.Vector3(),along=new T.Vector3(),side=new T.Vector3(),at=new T.Vector3(),spare=new T.Color(),matrix=new T.Matrix4(),scale=new T.Vector3()
 return [true,false].map(front=>{
  const mine=list.filter(o=>raised(o.v)>.5===front),m=new T.InstancedMesh(cone,material,mine.length)
  for(const [i,o] of mine.entries()){
   surface(o.v,at,spare);normalAt(o.v,normal)
   along.set(0,0,-1).addScaledVector(normal,normal.z).normalize();side.crossVectors(normal,along)
   at.addScaledVector(normal,-.08)
   matrix.makeBasis(side,normal,along).scale(scale.set(o.wide,o.high,o.wide)).setPosition(at)
   m.setMatrixAt(i,matrix)
  }
  m.castShadow=m.receiveShadow=true;m.frustumCulled=false
  return m
 })
}
// The eyes: wide, level and lidless, set into the hide so that only a narrow
// rim stands round each. Both are cut to the very curve of the head.
function eyeTexture(){
 const c=document.createElement('canvas');c.width=c.height=256
 const x=c.getContext('2d'),rand=seeded(31)
 x.fillStyle='#120803';x.fillRect(0,0,256,256)
 const iris=x.createRadialGradient(128,128,8,128,128,124)
 iris.addColorStop(0,'#ffe06a');iris.addColorStop(.5,'#eda318');iris.addColorStop(.82,'#9a3d08');iris.addColorStop(1,'#120803')
 x.fillStyle=iris;x.beginPath();x.arc(128,128,124,0,2*PI);x.fill()
 for(let i=0;i<300;i++){
  const a=rand()*2*PI,from=24+rand()*40,to=from+16+rand()*50
  x.strokeStyle=rand()<.5?'rgba(255,224,120,.34)':'rgba(90,26,4,.45)';x.lineWidth=.6+rand()*1.8
  x.beginPath();x.moveTo(128+cos(a)*from,128+sin(a)*from);x.lineTo(128+cos(a)*to,128+sin(a)*to);x.stroke()
 }
 // The pupil: one flat level slit, a little fuller at the ends.
 x.fillStyle='#030101';x.beginPath()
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
// One blade of the beak, pointing along +z from its hinge: tall, thin, hooked
// hard over toward the other, its horn ridged and paler along the edge.
function mandible(top,size,horn){
 const rows=40,around=40,position=[],colour=[],index=[],tint=new T.Color(),root=new T.Color(0x2e1808),point=new T.Color(0x040201),edge=new T.Color(0x3a2410)
 for(let i=0;i<=rows;i++){
  const s=i/rows,w=(.36*(1-s)**.75+.004)*size,h=(.56*(1-s)**.6+.006)*size
  const y=top*(.34-1.15*s**2.4)*size,z=s*1.35*size
  for(let j=0;j<=around;j++){
   const a=j/around*2*PI,c=cos(a),up=sin(a)*top
   const ridge=sin(s*46+sin(a*3)*1.5),k=1+.04*ridge*(1-s)
   position.push(c*w*(1-.45*max(0,-up))*k,y+top*h*up*(up>0?1+.4*(1-abs(c))**2:.4)*k,z)
   tint.copy(root).lerp(point,smooth(.1,.65,s)).lerp(edge,smooth(.5,.95,-up)*(1-s*.7))
   colour.push(tint.r,tint.g,tint.b)
   if(i&&j){const q=i*(around+1)+j,p=q-around-1;index.push(p-1,p,q-1,p,q,q-1)}
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('color',new T.Float32BufferAttribute(colour,3));g.setIndex(index);g.computeVertexNormals()
 const m=new T.Mesh(g,horn);m.castShadow=true
 return m
}
// The mouth: flesh that grows out of the skin of the head, folding down into a
// black pit round the two blades, with small suckers ringing them.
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
 // A point of the ring: t from the inmost edge to the rim, a round the mouth.
 function lip(t,a,gape,out){
  const inner=.05+gape*.3,angle=inner+(.52-inner)*t
  way.copy(mouthWay).multiplyScalar(cos(angle)).addScaledVector(e1,sin(angle)*cos(a)*1.16).addScaledVector(e2,sin(angle)*sin(a)*(.7+.26*gape)).normalize()
  surface(way,out,tint)
  // Ring inside ring of wet folds lying in the funnel. Shut, the inmost
  // curl up and over the blades.
  const rings=max(0,sin(t*PI*3.5+1.1*sin(a*5+1)+.5*sin(a*11)))**.5,creases=.5+.5*cos(a*19+sin(a*3)*2),fade=smooth(1,.72,t)
  out.addScaledVector(mouthWay,-funnel(way.angleTo(mouthWay))+1.15*(1-gape)*(1-t)**2)
  out.addScaledVector(way,.04+(.25*rings+.1*creases*(1-t*.5))*fade)
  tint.lerp(flesh,smooth(.8,.4,t)*(.4+.6*rings)).lerp(gum,smooth(.34,.02,t)).multiplyScalar(1-fade*(.6*(1-rings)+.2*(1-creases)))
 }
 const profile=[[0,.05],[.45,.08],[.66,.42],[.86,.5],[1.02,.28],[1,-.1]].map(([x,y])=>new T.Vector2(x,y))
 const cup=new T.LatheGeometry(profile,14),paint=new Float32Array(cup.attributes.position.count*3),shade=new T.Color()
 for(let i=0;i<cup.attributes.position.count;i++){
  const v=cup.attributes.position,d=hypot(v.getX(i),v.getZ(i))
  shade.set(d<.5?0x0d0204:d<.95?0x8a5450:0x3a1214);paint.set([shade.r,shade.g,shade.b],i*3)
 }
 cup.setAttribute('color',new T.BufferAttribute(paint,3))
 const count=34,suckers=new T.InstancedMesh(cup,new T.MeshStandardMaterial({vertexColors:true,roughness:.24,side:T.DoubleSide}),count),dummy=new T.Object3D(),axis=new T.Vector3(0,1,0),rand=seeded(23)
 const spots=Array.from({length:count},(_,i)=>({t:(i%2?.3:.14)+rand()*.06,a:i/count*2*PI+rand()*.1,size:(i%2?.15:.11)*(.8+rand()*.4)}))
 suckers.frustumCulled=false
 function shape(gape){
  for(let i=0;i<=deep;i++)for(let j=0;j<=around;j++){
   lip(i/deep,j/around*2*PI,gape,point)
   const k=(i*(around+1)+j)*3
   position[k]=point.x;position[k+1]=point.y;position[k+2]=point.z
   colour[k]=tint.r;colour[k+1]=tint.g;colour[k+2]=tint.b
  }
  geometry.attributes.position.needsUpdate=geometry.attributes.color.needsUpdate=true;geometry.computeVertexNormals()
  for(const [i,o] of spots.entries()){
   lip(o.t,o.a,gape,dummy.position)
   dummy.position.addScaledVector(mouthWay,.05)
   dummy.quaternion.setFromUnitVectors(axis,way.copy(centre).addScaledVector(mouthWay,.5).sub(dummy.position).normalize())
   dummy.scale.setScalar(o.size*(.5+.7*gape));dummy.updateMatrix();suckers.setMatrixAt(i,dummy.matrix)
  }
  suckers.instanceMatrix.needsUpdate=true
 }
 shape(0)
 const group=new T.Group()
 const lips=new T.Mesh(geometry,wet(skin,{side:T.DoubleSide,roughness:.46}));lips.castShadow=lips.receiveShadow=true;lips.frustumCulled=false;group.add(lips,suckers)
 const jaws=new T.Group();jaws.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),mouthWay);group.add(jaws)
 const horn=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.38,metalness:0,specularIntensity:.22,side:T.DoubleSide})
 const upper=mandible(1,1.15,horn),lower=mandible(-1,.95,horn);jaws.add(upper,lower)
 let open=0
 // The blades wait deep among the folds, come forward to be bared, and slide
 // past one another as they work.
 const set=(g,t)=>{
  const work=sin(t*10)*g
  upper.rotation.x=-.42*g+.14*work;lower.rotation.x=.5*g+.14*work
  upper.position.set(.09,.14+.06*work,.16*work);lower.position.set(-.09,-.24+.06*work,-.16*work)
  jaws.position.copy(centre).addScaledVector(mouthWay,-2.1+1.55*g)
 }
 set(0,0)
 return {group,
  gape(g,t){
   set(g,t)
   if(abs(g-open)>.015){open=g;shape(g)}
  }}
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
 // What rears is set on a joint of its own; the hide bends to match it.
 const hideSkin=bending(skin),front=new T.Group();head.add(headShape(hideSkin.material,low),front)
 const [brow,ridge]=hornShapes(wet(skin,{roughness:.4}));front.add(brow);head.add(ridge)
 // Each eye has its own picture, so each pupil can turn.
 const iris=eyeTexture()
 const eyes=eyeWays.map((dir,i)=>{
  const map=i?iris.clone():iris,{glass,rim,...eye}=eyeShapes(dir)
  const lamp=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.3,roughness:.06})
  const edge=new T.Mesh(rim,material);edge.castShadow=edge.receiveShadow=true
  front.add(new T.Mesh(glass,lamp),edge)
  return {...eye,map,lamp}
 })
 const mouth=mouthParts(skin);front.add(mouth.group)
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
  // The lake is asked only about what lies near its face: nothing else crosses
  // it, and asking is dear.
  const level=p=>p.y>3.5||p.y<-3.5?0:wave(p.x,p.z)
  let crossed=0,under=null,over=drawn.spine[0].y-level(drawn.spine[0])
  for(let j=2;j<rings;j+=2){
   const c=drawn.spine[j],r=drawn.frames[j].r,h=level(c)
   if(crossed<2&&over*(c.y-h)<0){
    crossed++
    water.froth(c.x,c.z,r*1.05,r*1.4+1.5,.85)
   }
   over=c.y-h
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
  // It looks at her out of one eye. The mantle stays on the water while the
  // front of it comes up.
  const rise=heave*b.r,pitch=-.1-.22*b.r+.03*sin(t*.8)
  head.position.copy(centre);head.position.y+=.6-rise
  head.rotation.set(0,smoothed.yaw+headTurn,.022*sin(t*.6),'YXZ')
  front.position.y=rise/bulk;front.rotation.x=pitch
  hideSkin.rise.value=rise/bulk;hideSkin.pitch.value=pitch;hideSkin.breath.value=.11*sin(t*1.25)
  head.visible=b.u>.01
  // The pupils stay on the ship.
  head.updateMatrixWorld()
  for(const e of eyes){
   e.lamp.emissiveIntensity=.28+.4*b.r
   front.worldToLocal(at.set(host.pose.x,3,host.pose.z)).sub(e.centre).normalize()
   e.map.offset.set(-max(-.12,min(.12,at.dot(e.along)*.2)),-max(-.1,min(.1,at.dot(e.up)*.2)))
  }
  // Open while it roars, and working a little the rest of the time.
  const shout=roar.age<roar.long?min(1,roar.age*5)*smooth(0,.5,roar.long-roar.age):0
  mouth.gape(min(1,shout*(.9+.1*sin(t*23))+.05*max(0,sin(t*.7))**6),t)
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
   water.shade(smoothed.x-ahead.x*14,smoothed.z-ahead.z*14,smoothed.x+ahead.x*1.5,smoothed.z+ahead.z*1.5,7,(surfacing?.35:.85)*smooth(-22,-6,b.y))
   if(surfacing){
    water.froth(smoothed.x,smoothed.z,5.6,10,.55+.35*b.r+(m.phase==='rise'?.3:0))
    // And along the mantle, where the water washes over it.
    const aft=smoothed.yaw+headTurn
    for(const [d,wide] of [[9,4.4],[16,2.6]])water.froth(smoothed.x-sin(aft)*d,smoothed.z-cos(aft)*d,wide,wide+3.5,.4+.12*sin(t*1.25+d))
    for(const phase of [0,.5]){
     const p=(t*.2+phase)%1
     water.ring(smoothed.x,smoothed.z,8+p*16,.8+p*1.6,(1-p)*(1-p)*(m.phase==='rise'?1.2:.6))
    }
   }
   if(m.phase==='rise')water.swell(smoothed.x,smoothed.z,11,.9*sin(PI*min(1,(t-m.at)/m.dur)))
   if(surfacing&&random()<dt*22*(b.r+.25)){at.set((random()-.5)*5,2+random()*.8,(random()-.7)*6).multiplyScalar(bulk).applyEuler(head.rotation).add(head.position);at.y+=rise;shed(at,1)}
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
   if(d.p.y>-5){d.v+=dt*9.8;d.p.y-=d.v*dt;if(d.p.y<1.6&&d.p.y<wave(d.p.x,d.p.z))d.p.y=-99}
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
  sunk(){head.visible=suckers.visible=false;for(const a of arms)a.mesh.visible=false;for(const w of webs)w.mesh.visible=false},
  hide(){root.visible=false;smoothed.x=null;for(const a of arms){a.act='idle';a.last=null;a.grip=0}for(const p of pieces.splice(0)){p.mesh.removeFromParent();p.mesh.geometry.dispose()}for(const d of fall)d.p.y=-99},
  // Where a thing is, for the sound of it.
  tip:i=>arms[i].spine[rings-1]}
}
