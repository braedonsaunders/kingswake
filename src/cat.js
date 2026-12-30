import {markings} from './webgpu/livingBatches.js'
import {uniform,vec3,mix,smoothstep as ramp,varying,positionGeometry} from 'three/tsl'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import book from './wildCast.js'
import {coatOf,beast,another,makeBeast} from './beasts.js'
const {sin,cos,abs,min,max,PI,exp}=Math,soft=T.MathUtils.smoothstep
const coats=[
 [0x948574,0x483a2e,0x9da542], // mackerel
 [0x282326,0x201d1d,0xcb9139],
 [0x483c37,0xa36a40,0xa89556],
 [0xf0e8da,0x64646a,0x8aa963],
 [0xdf964d,0xac5421,0xc48a3b]
]
const J=book.wolf.joints,tail=Object.keys(J).indexOf('tail0')
const skins=new Map()
// Keep the scan, weights and paws. Pull in the ruff, narrow the chest and
// tuck the belly. The muzzle and brush end inside the new skull and tail.
function shape(src){
 const g=src.clone(),{position:p,skinIndex:b,skinWeight:weights}=g.attributes
 // At the hock the scan weights some of the brush to the rear foot.
 // Follow its rear outline below the rump, clear of the other leg.
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const head=soft(-z,.24,.43)*soft(y,.52,.7),f=head*.4636,Z=z+.36
  ;[x,z]=[x*cos(f)-Z*sin(f)-head*.0246,x*sin(f)+Z*cos(f)-.36]
  const face=soft(-z,.28,.45)*soft(y,.55,.7)
  const leg=1-soft(y,.25,.54),axis=Math.sign(x)*(z>0?.117:.083)
  x-=.24*(x-axis)*leg
  x*=.88-.14*soft(-z,.03,.24)*soft(y,.4,.6)
  y-=.012*soft(y,.26,.43)*(1-soft(y,.45,.6))*(1-soft(abs(z-.09),.05,.24))
  x*=1-.58*face;y+=(.785-y)*.87*face;z+=(-.432-z)*.87*face
  if((x<.012&&y<.49&&z>.508-.06*soft(y,.18,.36))||b.getX(i)===tail||b.getX(i)===tail+1){
   b.setXYZW(i,0,0,0,0);weights.setXYZW(i,1,0,0,0)
   const w=1-soft(y,.49,.6)
   x*=1-.96*w;z+=(.434-z)*w;y+=(.592-y)*w
  }
  p.setXYZ(i,x,y,z)
 }
 const arch=p.clone()
 for(let i=0;i<p.count;i++){
  const z=p.getZ(i),y=p.getY(i)
  arch.setY(i,y+.172*soft(y,.33,.65)*exp(-(((z-.11)/.24)**2)))
 }
 g.morphAttributes.position=[arch]
 return g
}
let levels
export function catCoat(id){
 const source=coatOf('wolf'),m=another({material:source}),[base,mark]=coats[id]
 m.map=source.map;m.normalMap=source.normalMap;m.normalScale.set(.27,-.27)
 const baseFur=uniform(new T.Color(base)),points=uniform(new T.Color(mark)),coat=uniform(id)
 m.kw={key:'cat',markings:markings(baseFur,points,coat),colour:({colour})=>{
  const p=varying(positionGeometry),x=p.x.abs(),y=p.y,z=p.z,lum=colour.dot(vec3(.3,.55,.15))
  const hair=p.x.mul(430).add(y.mul(260),z.mul(88).sin().mul(3)).sin().add(y.mul(855).add(p.x.mul(580),z.mul(170).sin()).sin())
  const face=ramp(.35,.47,z.negate()).mul(ramp(.59,.68,y))
  const fleck=z.mul(48).add(y.mul(28).sin()).sin().mul(.5).add(y.mul(79).add(p.x.mul(47).sin()).sin().mul(.35),hair.mul(.16))
  const flank=z.mul(73).add(y.mul(19).add(z.mul(11)).sin().mul(1.9),fleck.mul(1.3)).sin()
  const brow=x.mul(157).add(y.sub(.8).mul(17),fleck).cos()
  const stripes=mix(mix(y.mul(85).add(fleck).cos(),flank,ramp(.28,.53,y)),mix(y.mul(148).add(x.mul(53),fleck).sin(),brow,ramp(.79,.84,y)),face)
  const tabby=ramp(.15,.95,stripes).mul(.74)
  const patch=ramp(.27,.84,z.mul(16).add(x.mul(14),fleck.mul(.52)).sin().mul(y.mul(15).add(p.x.mul(21)).cos()).add(fleck.mul(.37),p.x,hair.mul(.06)))
  const back=ramp(.48,.6,y.add(fleck.mul(.05),z.mul(23).add(p.x.mul(15)).sin().mul(.12))).mul(tabby.mul(.22).oneMinus())
  const mask=coat.equal(2).select(patch,coat.equal(3).select(back,tabby))
  const bib=ramp(.025,.067,y.add(fleck.mul(.009))).oneMinus().max(ramp(.22,.32,z.negate()).mul(ramp(.7,.764,y.add(fleck.mul(.008))).oneMinus(),ramp(.055,.115,x).oneMinus()))
  const tone=mix(mix(baseFur,points,mask),vec3(.83,.74,.61),coat.equal(1).or(coat.equal(2)).select(0,bib))
  return tone.mul(ramp(.018,.36,lum).mul(.38).add(.71,hair.mul(.056)))
 }}
 return m
}
// Section through the chin, whisker pads, cheekbones and crown. The ears
// have a folded outer rim and a recessed, downy inside.
const nap=new T.MeshStandardMaterial({vertexColors:true,roughness:.87,side:T.DoubleSide})
nap.kw={key:'cat nap',colour:({colour})=>{
 const p=varying(positionGeometry),x=p.x.abs(),y=p.y,z=p.z
 const h=y.mul(614).add(x.mul(430),z.mul(300),p.x.mul(302).add(y.mul(527)).sin().mul(2)).sin()
 const f=y.mul(773).add(x.mul(623),z.mul(211),z.mul(808).sin()).sin()
 return colour.mul(h.mul(.088).add(.9,f.mul(.094)))
}}
const glass=new T.MeshStandardMaterial({vertexColors:true,roughness:.24})
function features(id){
 const [base,mark,iris]=coats[id],light=id===1?0x494345:id===2?0xad8769:0xf3e5ce
 const parts=[],col=new T.Color()
 function add(g,paint){
  g.deleteAttribute('uv')
  const p=g.attributes.position,colour=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   col.setHex(typeof paint==='function'?paint(x,y,z):paint).multiplyScalar(1+.1*sin(893*x+781*y+168*z)).toArray(colour,i*3)
  }
  g.setAttribute('color',new T.BufferAttribute(colour,3))
  parts.push(g)
 }
 const finish=()=>mergeGeometries(parts.splice(0))
 function oval(x,y,z,w,h,d,c,roll=0,turn=0){
  add(new T.SphereGeometry(1,16,10).scale(w,h,d).rotateZ(roll).rotateY(turn).translate(x,y,z),c)
 }
 function loft(rows,n,at,paint){
  const v=[],ix=[]
  const sections=[]
  // Round the brow and cheek between the measured sections.
  for(let j=1;j<rows.length;j++)for(let k=0;k<3;k++){
   const t=k/3
   sections.push(rows[j].map((c,h)=>{
    const a=rows[max(0,j-2)][h],b=rows[j-1][h],d=rows[min(rows.length-1,j+1)][h]
    return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
   }))
  }
  sections.push(rows.at(-1))
  for(let j=0;j<sections.length;j++)for(let i=0;i<n;i++){
   const t=i*2*PI/n,p=j*n+i,q=j*n+(i+1)%n
   v.push(...at(...sections[j],sin(t),cos(t)))
   if(j)ix.push(p-n,q-n,p,p,q-n,q)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals()
  add(g,paint)
 }
 const line=(points,r,c)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),8,r,5),c)
 loft([[-.114,.008,-.119,.012],[-.104,.043,-.103,.071],[-.085,.071,-.069,.125],[-.061,.107,-.043,.157],[-.036,.124,-.034,.166],[-.009,.126,-.029,.16],[.016,.121,-.03,.152],[.045,.117,-.029,.14],[.077,.103,-.028,.119],[.096,.077,-.022,.094],[.109,.043,-.023,.056],[.112,.001,-.03,.001]],56,
  (y,w,z,d,s,c)=>[w*s,y,z+d*c+.013*max(0,-c)*exp(-(((abs(w*s)-.057)/.036)**2+(y/.031)**2))],
  (x,y,z)=>{
   if(id===2){
    const w=sin(19*x+22*z+sin(41*y))+sin(37*z-16*y)+.32*sin(341*x-185*y)
    return y<-.067&&z<-.14?light:w>.36?mark:base
   }
   if(id===3)return y>-.037&&abs(x)>.017+.13*y?mark:base
   if(y<-.073||y<-.032&&abs(x)<.065&&z<-.17)return light
   if(abs(x)>.04&&abs(y-(abs(x)-.055)*.28)<.019&&z<-.109)return mark
   const stray=.22*sin(702*y+313*x)+.3*sin(438*x-279*z)
   return y>.025+.012*stray&&cos(abs(x)*154+3*sin(14*y)+z*24+stray)>.52||abs(x)>.077&&y<.016&&cos(168*y-abs(x)*54+z*33+stray)>.54?mark:base
  })
 const ink=0x161215
 for(const s of [-1,1]){
  loft([[.047,.086,.054,.055],[.076,.094,.057,.046],[.104,.104,.048,.033],[.136,.113,.031,.022],[.16,.121,.015,.011],[.169,.123,.003,.004]],32,
   (y,x,w,d,u,v)=>[s*(x+w*u),y,-.04+.32*w*u+d*v+(v<0?.032*v*v*(1-(y-.047)/.137):0)],
   (x,y,z)=>y>.162||abs(x)>.146?mark:z<-.041+.3*(abs(x)-.1)&&y>.08?(abs(x)<.087?light:0x955f50):id===3?mark:base)
  for(let i=0;i<7;i++)line([[s*(.064+.005*i),.075,-.092],[s*(.077+.005*i),.096,-.079],[s*(.102+.004*i),.12+i*.004,-.059]],.0013,light)
  oval(s*.023,-.053,-.186,.036,.024,.025,light,s*.14)
  for(let j=0;j<5;j++){
   const y=-.036-j*.006
   line([[s*.039,y,-.204],[s*.095,y+.016-j*.002,-.226],[s*(.187+j*.01),y+.018-j*.011,-.218+j*.012]],.00086,0xe2d4b8)
   oval(s*(.031+.013*(j%2)),y,-.209+.002*(j%2),.0016,.0013,.0016,mark)
  }
  line([[0,-.069,-.203],[s*.022,-.076,-.2],[s*.046,-.071,-.193]],.002,ink)
 }
 oval(0,-.083,-.172,.04,.017,.027,light)
 loft([[-.044,.003],[-.036,.012],[-.029,.017],[-.026,.012],[-.025,.001]],14,(y,w,u,v)=>[w*u,y,-.206+.009*v],id===1?ink:0x8d5149)
 line([[0,-.04,-.212],[0,-.053,-.209],[0,-.069,-.203]],.002,ink)
 const head=finish()
 for(const s of [-1,1]){
  oval(.054*s,.002,-.161,.031,.021,.011,ink,s*.26,-s*.52)
  oval(.055*s,.002,-.163,.025,.016,.012,iris,s*.25,-s*.52)
  oval(.059*s,.002,-.173,.005,.015,.003,0x080707,0,-s*.52)
  oval(.061*s-.005,.01,-.177,.003,.002,.002,0xffffef)
 }
 return {head,eyes:finish()}
}
// One continuous taper, parallel rings following the bend from the rump
// to the twitch at the end. Only the centre line changes with the pose.
function brush(id){
 const [base,mark]=coats[id],rows=32,sides=10,g=new T.BufferGeometry(),idx=[],rgb=[]
 const a=new T.Color(base),b=new T.Color(mark),colour=new T.Color()
 for(let i=0;i<=rows;i++){
  colour.copy(a).lerp(b,i>28?1:(id===2?.42:.72)*soft(cos(i*1.27+.5*sin(i*.46)),-.24,.7))
  for(let j=0;j<sides;j++){
   const u=i*sides+j,v=i*sides+(j+1)%sides
   rgb.push(...colour.toArray())
   if(i)idx.push(u-sides,v-sides,u,u,v-sides,v)
  }
 }
 const pos=new T.BufferAttribute(new Float32Array(rgb.length),3),normal=new T.BufferAttribute(new Float32Array(rgb.length),3)
 g.setAttribute('position',pos);g.setAttribute('normal',normal);g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx)
 const m=new T.Mesh(g,nap),points=Array.from({length:6},()=>new T.Vector3()),line=new T.CatmullRomCurve3(points,false,'catmullrom'),p=new T.Vector3(),along=p.clone(),up=p.clone(),side=p.clone(),n=p.clone()
 m.frustumCulled=false;m.castShadow=true
 function curl(hips,t,sit,lie,arch,walk){
  const [root,hock,bend,mid,toe,tip]=points
  root.set(-.014,-.036,.076).applyQuaternion(hips.quaternion).add(hips.position)
  const rest=min(1,sit+lie),free=1-rest,upward=.867+.08*sin(t*2)-.31*walk+.09*arch
  hock.set(-.074,max(.07,root.y+.09*free-.1*rest),root.z+.134)
  bend.set(-.206+.15*free,.085+free*(.77-.28*walk),.49+.21*free)
  mid.set(-.224+.16*free,.045+free*upward,.19+.57*free)
  toe.set(-.208+.16*free,.039+free*(upward+.137),-.23+.95*free)
  tip.set(.097-.105*free+.038*sin(t*2.1),.039+free*(upward+.18)+.025*max(0,sin(t*3)),-.36+.974*free)
  for(let i=1;i<6;i++){
   const v=points[i]
   v.x+=free*(.04+.13*sin(t*2.3-i*.38))*i/5
   v.z+=lie*(.05*i)+sit*.005*i
  }
  up.set(1,0,0)
  for(let i=0;i<=rows;i++){
   const k=i===rows?1:i===rows-1?.989:i===rows-2?.972:i/(rows-1),r=(.039-.013*k+.012*arch)*Math.sqrt(1-soft(k,.975,1)**2)
   line.getPoint(k,p);line.getTangent(k,along)
   side.crossVectors(along,up).normalize();up.crossVectors(side,along).normalize()
   for(let j=0;j<sides;j++){
    const angle=j*2*PI/sides,h=i*sides+j
    n.copy(up).multiplyScalar(cos(angle)).addScaledVector(side,sin(angle))
    normal.setXYZ(h,n.x,n.y,n.z);pos.setXYZ(h,p.x+n.x*r,p.y+n.y*r,p.z+n.z*r)
   }
  }
  pos.needsUpdate=normal.needsUpdate=true
 }
 return {m,curl}
}
const pace={walk:.55,run:3.8,swing:.436,roll:.028}
export function makeCat(id){
 const b=makeBeast('wolf',{scale:.41,seed:id*.17,pace}),{mesh,group,bones:B}=b
 if(!skins.has(id))skins.set(id,{...features(id),coat:catCoat(id)})
 const skin=skins.get(id),head=new T.Mesh(skin.head,nap),eyes=new T.Mesh(skin.eyes,glass),tailHair=brush(id)
 group.name='Cat';mesh.material=skin.coat
 B.head.add(head,eyes);mesh.add(tailHair.m)
 head.castShadow=false
 const mood={}
 function pose(t,dt,speed,want,d){
  for(const s of [-1,1]){const u=B['bu'+s];u.position.y=J[u.name][2]-J.hips[2];u.position.z=J[u.name][3]-J.hips[3]}
  b.update(t,dt,speed,{look:want.look},d)
  if(!mesh.visible)return
  levels??=beast('wolf').levels.map(shape)
  mesh.geometry=levels[d<8?0:d<21?1:2]
  const approach=(k,v)=>mood[k]=(mood[k]??v)+(v-(mood[k]??v))*(1-exp(-dt*9))
  const sit=approach('sit',+!!(want.sit||want.wash)),wash=approach('wash',+!!want.wash),side=approach('side',+!!want.side)
  const lie=approach('lie',+!!want.loaf)+side,arch=approach('arch',+!!want.arch),stretch=approach('stretch',+!!want.stretch)
  const lick=wash*(.5+.5*sin(7*t)),jump=want.jump||0,lean=want.lean||0
  if(!mesh.morphTargetInfluences)mesh.updateMorphTargets()
  mesh.morphTargetInfluences[0]=arch
  eyes.scale.y=1-.85*max(lean,lie,lick,t%4.2<.12?1:0)
  B.hips.position.y+=-.43*sit-.381*lie-.111*side-.028*arch
  B.hips.rotation.x+=.75*sit-.48*stretch-.35*jump+.04*arch
  B.hips.rotation.z+=1.48*side
  B.chest.rotation.x+=.07*sit-.16*arch-.25*stretch
  B.neck.rotation.x+=-.51*sit-.29*lie+.54*stretch-.26*arch-.2*wash+.19*lean
  B.head.rotation.x+=-.29*sit+.4*lie+.25*stretch+.29*arch-.31*lick+.1*lean+.21*jump
  B.head.rotation.y+=.28*wash+.37*side
  B.head.rotation.z+=lean*(.2+.1*sin(4*t))+.13*wash
  for(const s of [-1,1]){
   const paw=s===1?wash:0
   B['fu'+s].rotation.z+=.09*paw
   const thigh=B['bu'+s],lift=(s===1?.089:.096)*sit
   thigh.position.y+=.73*lift
   thigh.position.z-=.68*lift
   B['bu'+s].rotation.x+=1.26*sit+1.17*lie+.35*stretch-.2*arch-.7*jump
   B['bu'+s].rotation.z+=s*(.2*sit+.28*lie)
   B['bl'+s].rotation.x-=1.03*sit+1.84*lie-(s===1?.1:.2)*stretch
   B['bf'+s].rotation.x+=.05*sit+1.94*lie-.4*stretch
   B['fu'+s].rotation.x+=-.8*sit+1.1*side-.88*(lie-side)+1.5*stretch+.19*arch+.67*paw+.91*jump
   B['fl'+s].rotation.x+=.27*side+2.22*(lie-side)+.45*stretch+1.92*paw
   B['ff'+s].rotation.x+=-.94*paw-.65*side+.97*(lie-side)-.48*stretch
  }
  tailHair.curl(B.hips,t,sit,lie,arch,min(speed,1))
 }
 return {group,mesh,bones:B,pose,dispose(){tailHair.m.geometry.dispose();b.dispose()}}
}
