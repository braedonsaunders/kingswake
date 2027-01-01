import {rigs} from '../shared/iceFleet.js'
import {boltOfCloth} from './runnerSkiff.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {warmLayout} from './webgpu/warmLayout.js'
import * as T from 'three'
import {shop} from './carriages.js'

// A folding windbreak, open towards the line. All dimensions are
// measured from the angler's feet. The hole faces local -Z.
let pattern
export function iceHut(){
 if(pattern)return pattern.clone()
 const root=pattern=new T.Group(),{box,rod,ring,pipe,finish}=shop(root)
 root.name='Ice fishing shelter'
 const ash=0xa36939,oak=0x583624,rope=0xcbaa76,iron=0x24252a,red=0x922e1e,cream=0xf0d5a2,snow=0xe2edf2
 const peak=2.64,eaves=2.03,pitch=Math.atan2(peak-eaves,1.31)
 for(const side of [-1,1]){
  const x=side*1.21
  for(const z of [-1.04,.86]){
   rod(ash,[x,0,z],[x,eaves+.04,z],.051)
   rod(oak,[x,eaves,z],[0,peak,z],.044)
   for(let i=0;i<3;i++)ring(rope,x,1.93+i*.023,z,.051,.013,2)
   rod(rope,[x,1.79,z],[x*1.43,.09,z*1.29],.009)
   rod(oak,[x*1.41,-.01,z*1.29],[x*1.44,.23,z*1.29],.036)
  }
  box(ash,x,eaves,0,.084,.074,2.47)
  box(red,x,.78,.06,.026,1.51,1.68)
  box(cream,x,1.39,.06,.034,.084,1.66)
  box(oak,x,.11,.06,.092,.13,1.83)
  const roof=new T.Group(),r=shop(roof)
  r.box(red,0,0,0,1.49,.031,2.4)
  r.box(snow,0,.033,.019,1.44,.034,2.3)
  for(const z of [-1.18,1.18])r.box(cream,0,-.019,z,1.51,.065,.051)
  r.finish()
  roof.position.set(.655*side,(peak+eaves)/2,-.08)
  roof.rotation.z=-side*pitch;root.add(roof)
 }
 box(ash,0,peak,-.08,.08,.078,2.53)
 box(red,0,1.03,.84,2.4,2.02,.03)
 box(cream,0,1.39,.86,2.4,.084,.017)
 for(const x of [-1.15,0,1.15])box(ash,x,1.01,.88,.055,2,.034)
 for(let i=0;i<3;i++)box(ash,0,.4,.29+i*.13,1.47,.06,.125)
 for(const x of [-.59,.59])box(oak,x,.185,.43,.14,.37,.32)
 // Fishing pail and a short-handled ice scoop.
 rod(0x49585b,[.71,.03,-.84],[.71,.42,-.84],.167,.211,18)
 rod(0x172d31,[.71,.419,-.84],[.71,.428,-.84],.196,.196,18)
 ring(iron,.71,.42,-.84,.21,.015,2)
 pipe(iron,[[.5,.41,-.84],[.71,.6,-.84],[.92,.41,-.84]],.009)
 rod(ash,[-.78,.05,-.58],[-.55,.05,-1.12],.021)
 ring(iron,-.51,.04,-1.22,.122,.018,2)
 hole(root,ring)
 finish()
 return root
}
function hole(root,ring){
 // Blue-black water, thin inner wall, and a rough collar of ice chips.
 const water=new T.Mesh(new T.CircleGeometry(.438,48),new T.MeshBasicMaterial({color:0x0e282d}))
 water.rotation.x=-Math.PI/2;water.position.set(0,.011,-1.45);root.add(water)
 ring(0x36454b,0,.012,-1.45,.437,.016,2)
 // A single sloping bank of slush, with a cylindrical wet inner
 // face. Vary the outer width independently of the height of the lip.
 const pos=[],rgb=[],index=[]
 for(let i=0;i<96;i++){
  const a=i*Math.PI/48,c=Math.cos(a),s=Math.sin(a)
  const h=.045+.012*Math.sin(5*a)+.009*Math.cos(11*a)+.006*Math.cos(25*a)
  const w=.12+.042*Math.cos(4*a)+.016*Math.sin(13*a)+.01*Math.cos(21*a)
  for(const [r,y,t] of [[.428,.005,.17],[.429,h*.7,.39],[.442,h,.79],[.445+w*.36,h*1.13,.93],[.45+w,-.004,.86]]){
   pos.push(r*c,y,r*s-1.45)
   rgb.push(.91*t,.95*t,t)
  }
  for(let j=0;j<4;j++){
   const l=i*5+j,r=(i+1)%96*5+j
   index.push(l,r,l+1,r,r+1,l+1)
  }
 }
 const rim=new T.BufferGeometry()
 rim.setIndex(index)
 rim.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 rim.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 rim.computeVertexNormals()
 const lip=new T.Mesh(rim,new T.MeshLambertMaterial({vertexColors:true}))
 lip.receiveShadow=true;root.add(lip)
}

// The same hole stays open between two people, just clear of the end of
// the bunk. The canvas comes off the hoops and wraps the load for towing.
const {sin,cos,PI,abs,exp}=Math
const raised=new Map(),packed=new Map()
const lightCloth=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
const sailcloth=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.91})
const snow=0xc9d9e2,pine=0x995b32,tar=0x412921,iron=0x24252a,rope=0xceac7c,brass=0xe5b45d
function tent(r,bay=0){
 const root=new T.Group(),b=shop(root),{box,pipe,ring,rod}=b
 const panels=[],lit=[]
 const timber=r.first>1,lined=r.first>=7
 // Light falls off towards the hem. Doubled cloth along hems and panel
 // joints and shadows behind the ribs break the silhouette at night.
 function panel(at,roof=false){
  const g=boltOfCloth(36,26,at,(u,v,[x,y,z])=>{
   const band=!roof&&(y<.31||abs(y-1.52)<.1||y>1.89)
   return roof?snow:band?(lined?0x19434a:0x872e25):lined?0xbc9257:0xd5aa73
  })
  const glow=g.clone(),{color,position:p}=glow.attributes
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const hot=exp(-.48*((x+.99)**2+(z+1.32)**2+2.5*(y-1.24)**2))
   const stove=exp(-.54*((x-.76)**2+(z+1.3)**2+3*(y-.65)**2))
   const back=exp(-.76*((y-1.06)**2+(z-.73)**2*.55))
   const k=(.11+1.62*hot+.87*stove+.43*back)*(.93+.07*sin(x*19+z*23))*(.35+.65*Math.min(1,y*2))
   const hem=y<.31||abs(y-1.52)<.1||y>1.89
   const seam=abs(sin((z+1.8)*PI/.9))<.14&&abs(x)>1.25||abs(sin((x+1.4)*PI/.7))<.1&&abs(z)>1.72
   const col=roof?new T.Color(0x5d7690).multiplyScalar(.36+.14*cos(x*7)):new T.Color(hem?0xb23d18:0xffa34c).multiplyScalar(k*(seam?.5:1))
   color.setXYZ(i,col.r,col.g,col.b)
  }
  panels.push(g);lit.push(glow)
 }
 const ridge=x=>2.53-.42*abs(x)
 const wave=(u,v)=>sin(v*PI)*(.024*sin(u*8*PI)+.008*sin(u*62+v*2))
 for(const s of [-1,1]){
  const joined=r.core&&Math.abs(bay+s)<2
  if(!joined){
  if(r.engine){
   for(const z of [-1.7,-.72,.72,1.7]){
    box(iron,s*1.46,1,z,.053,1.9,.101)
    for(const y of [.21,.67,1.6,1.9])rod(brass,[s*1.48,y,z],[s*1.51,y,z],.022)
   }
   for(const y of [1.23,1.76])box(tar,s*1.45,y,0,.09,.069,1.44)
   for(const z of [-.29,.29])box(brass,s*1.44,1.5,z,.038,.49,.042)
  }
  if(lined)for(let j=-4;j<=4;j++){
   const z=j*.37
   b.shaped(0x997556,s*1.34,.69,z,.115,1.04,.356,.053)
   for(const y of [.4,.74,1.04])rod(brass,[s*1.27,y,z],[s*1.29,y,z],.018)
  }
  if(timber)for(let j=0;j<23;j++){
   const z=(j-11)*.156
   const height=Math.abs(z)<.65?1.15:1.88
   box(j%2?pine:0x754022,s*1.422,.09+height/2,z,.046,height,.15)
   if(height<1.2)box(pine,s*1.422,1.87,z,.046,.24,.15)
   for(const y of [.21,1.1])rod(iron,[s*1.45,y,z],[s*1.457,y,z],.013)
  }
  panel((u,v)=>[s*(timber?1.385:1.395+wave(u,v)),.09+1.91*v,(u-.5)*3.6])
  }else{
   // Wide openings between the three bays under a shared roof seam.
   for(const k of [-1,1])box(tar,s*1.394,1,k*1.33,.054,1.94,.94)
  }
  panel((u,v)=>[1.54*s*u,ridge(1.54*u)+.08-.055*sin(PI*u)+.014*cos(v*PI*8),(v-.5)*3.94],true)
  for(const z of [-1.8,-.9,0,.9,1.8]){
   const x=s*1.405
   if(!joined||abs(z)>.8)rod(pine,[x,.09,z],[x,1.998,z],.037)
   rod(tar,[x,2,z],[0,2.57,z],.042)
   for(let i=0;i<3;i++)ring(rope,x,1.88+i*.025,z,.049,.011,2)
   if(abs(z)<1.7)continue
   rod(iron,[x,.31,z],[x*1.06,.03,z*1.065],.04)
   ring(brass,x*1.06,.058,z*1.065,.076,.015,2)
   rod(iron,[x*1.06,.035,z*1.065],[x*1.06,.19,z*1.065],.023)
   pipe(rope,[[x,1.86,z],[x*1.012,1.06,z*1.02],[x*1.06,.17,z*1.065]],.013)
  }
  // Split entrance with both leaves tied back.
  if(!bay){
  panel((u,v)=>[s*(.55+.85*u-.15*sin(PI*v)*(1-u)),.09+v*1.88,1.8+wave(u,v)])
  pipe(0x923423,[[s*.55,.1,1.8],[s*.4,1,1.8],[s*.55,1.97,1.8]],.043)
  pipe(rope,[[s*.38,.99,1.85],[s*.59,1.03,1.91],[s*.72,.88,1.86]],.015)
  }else panel((u,v)=>[s*1.4*u,.09+v*1.88,1.8])
  for(const z of [-1.825,1.825]){
   panel((u,v)=>[s*1.4*u,1.97+v*(.61-.58*u),z])
   rod(pine,[0,2.58,z],[1.49*s,1.973,z],.042)
  }
  rod(tar,[s*1.4,2,-1.94],[s*1.4,2,1.94],.045)
  rod(pine,[s*1.37,.102,-1.85],[s*1.37,.102,1.85],.073)
 }
 panel((u,v)=>[(u-.5)*2.8,.09+v*1.88,-1.8+wave(u,v)])
 rod(pine,[0,2.56,-2],[0,2.56,2],.054)
 rod(tar,[-1.4,1.986,1.812],[1.4,1.986,1.812],.047)
 if(!bay){
 // Insulated flue guard round the range pipe.
 for(const [lo,hi,r,c] of [[.56,2.85,.087,iron],[2.17,2.38,.155,tar],[2.8,2.87,.13,iron],[2.87,2.94,.072,brass]])rod(c,[.93,lo,-1.52],[.93,hi,-1.52],r)
 rod(iron,[.93,2.94,-1.52],[.93,3.05,-1.52],.183,.03,12)
 }
 for(let i=-7;i<=7;i++){
  const x=i*.18
  for(const [lo,hi] of !bay&&abs(x-.12)<.63?[[-1.75,-1.13],[.07,1.75]]:[[-1.75,1.75]])
   box(i%2?pine:0x85441e,x,.016,(lo+hi)/2,.176,.034,hi-lo)
 }
 const collar=new T.Group(),lip=shop(collar)
 collar.name='Hatch';hole(collar,lip.ring);lip.finish()
 collar.position.set(.12,.004,.92);collar.scale.set(.78,1,1);if(!bay)root.add(collar)
 // A short dipper and the spare cross pin hang from the last hoop.
 rod(pine,[1.31,1.61,1.13],[1.29,.99,1.29],.022)
 ring(iron,1.29,.91,1.31,.1,.012,1)
 b.finish()
 for(const [list,mat,name] of [[panels,sailcloth,'day'],[lit,lightCloth,'night']]){
  const m=new T.Mesh(mergeGeometries(list),mat);m.name=name;m.castShadow=m.receiveShadow=true;root.add(m)
 }
 return root
}
function folded(r){
 const pin=-(r.hz+1.35)*1.8/r.hz
 const root=new T.Group(),{pipe,rod,box,shaped,ring,finish}=shop(root)
 for(const s of [-1,1]){
  const x=s*1.06
  pipe(pine,[[x,.34,-1.8],[x,.14,-1.63],[x,.083,-1.2],[x,.083,1.57],[x,.18,1.8]],.075)
  pipe(iron,[[x,.27,-1.8],[x,.07,-1.63],[x,.027,-1.2],[x,.027,1.57],[x,.11,1.8]],.026)
  rod(pine,[x,.25,-1.57],[0,.27,pin],.049)
  for(const z of [-1.4,-.55,.6,1.4])box(tar,x,.188,z,.18,.17,.12)
 }
 ring(iron,0,.27,pin,.055,.016,2)
 for(let i=-6;i<=6;i++)box(i%2?pine:tar,i*.211,.247,0,.202,.069,3.5)
 // Stack the numbered floor leaves on edge. Hinge straps and the rolled
 // flap identify the door even under the ropes. Nest the flue beside it.
 for(let i=0;i<4;i++)box(i%2?pine:0xb47a43,0,.322+i*.061,0,2.68,.055,3.51)
 shaped(0x87432b,0,.595,0,2.58,.16,3.35,.07)
 shaped(0xb77447,-.25,.746,-.15,1.98,.206,2.94,.09)
 for(const side of [-1,1]){
  box(tar,-.41+side*.57,.865,0,.063,.065,2.27)
  box(tar,-.41,.865,side*1.12,1.2,.065,.062)
  rod(0x923423,[-.41+side*.47,.876,-1.07],[-.41+side*.47,.876,1.07],.044)
  for(const z of [-.84,.84])box(brass,-.41+side*.49,.904,z,.24,.016,.059)
 }
 box(r.first>1?pine:0xd8aa74,-.41,.861,0,.87,.034,2.13)
 ring(brass,-.11,.9,.22,.075,.012,2)
 rod(iron,[.48,.807,-1.54],[.48,.807,1.54],.116)
 for(const z of [-1.48,-.74,.74,1.48])ring(brass,.48,.807,z,.115,.012)
 for(let i=0;i<5;i++)rod(i%2?pine:tar,[.84+i*.09,.758,-1.8],[.84+i*.09,.758,1.8],.046)
 for(const z of [-1.23,-.52,.52,1.23])pipe(rope,[[-1.29,.24,z],[-1.3,.64,z],[-1.12,.91,z],[.62,.92,z],[1.24,.82,z],[1.32,.26,z]],.018)
 finish();return root
}
export function towHut(open,r=rigs.runner){
 const cache=open?raised:packed
 if(!cache.has(r)){
  const root=open?tent(r):folded(r)
  const span=r.core?1.5:r.hx
  root.scale.set(span/1.4,1,r.hz/1.8)
  if(r.core){
   for(const side of [-1,1]){
    if(open){
     const bay=tent(r,side);bay.position.x=side*2.8;root.add(bay)
    }else{
     const stack=folded(r)
     stack.position.y=side===1?.84:1.31
     stack.scale.set(.96,.56,.95)
     root.add(stack)
    }
   }
  }
  if(open){
   const collar=root.getObjectByName('Hatch')
   collar.position.z=.92*1.8/r.hz
   collar.position.x=.12*1.4/span;collar.scale.x*=1.4/span
   collar.scale.z=1.8/r.hz
  }
  cache.set(r,root)
 }
 return cache.get(r).clone()
}
export function warmHut(scene){
 const materials=new Set()
 for(const type of [true,false])towHut(type).traverse(o=>{
  if(!o.isMesh||materials.has(o.material))return
  materials.add(o.material)
  const sample=new T.Mesh(o.geometry.clone(),o.material)
  sample.castShadow=sample.receiveShadow=true;warmLayout(scene,sample)
 })
}
